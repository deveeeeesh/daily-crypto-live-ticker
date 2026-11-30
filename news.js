(() => {
  "use strict";
  const params = new URLSearchParams(location.search);

  const HOLD_MS = +(params.get("hold") || 8000);   // time each headline stays on screen
  const FLASH_HOLD_MS = HOLD_MS + 4000;             // a new (breaking) headline stays longer
  const BREAKING_MIN = 30;                          // headlines younger than this get the BREAKING chip
  const POLL_MS = 120000;                           // check for new headlines every 2 min
  const MAX_FLASH_PER_POLL = 3;
  const FALLBACK = [ // shown only if there is no news at all
    "Ask your questions in chat", "Live Bitcoin & Ethereum prices, 24/7", "Trade updates on Telegram",
  ];
  const onPages = location.hostname.endsWith("github.io");
  const SOURCES = onPages
    ? ["https://raw.githubusercontent.com/deveeeeesh/daily-crypto-live-ticker/main/news.json", "news.json"]
    : ["news.json"];

  const band = document.getElementById("band"), bar = document.querySelector("#timer i");
  const LS_SEEN = "dcNewsSeen", LS_CACHE = "dcNewsCache";
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  let list = load(LS_CACHE, []);          // newest first
  let seen = new Set(load(LS_SEEN, []));
  const firstRunEver = seen.size === 0;
  const flashQueue = [];
  let idx = 0, current = null, shownAt = 0, holdTimer = null;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ageMin = (it) => (Date.now() - Date.parse(it.published)) / 60000;
  function ago(it) {
    const m = Math.max(0, Math.round(ageMin(it)));
    if (m < 2) return "just now";
    if (m < 60) return m + "m ago";
    const h = Math.round(m / 60);
    return h < 48 ? h + "h ago" : Math.round(h / 24) + "d ago";
  }

  function slideHTML(it, isFlash) {
    if (it.fallback) {
      return `<span class="chip news"><span class="dot"></span>DAILY CRYPTO</span><span class="hl">${esc(it.title)}</span>`;
    }
    const brk = isFlash || ageMin(it) < BREAKING_MIN;
    const coins = (it.coins || []).map((c) => `<span class="coin ${c}">${c}</span>`).join("");
    const count = isFlash ? `<span class="count new">NEW</span>` : `<span class="count">${(list.indexOf(it) + 1)} / ${list.length}</span>`;
    return `<span class="chip ${brk ? "brk" : "news"}"><span class="dot"></span>${brk ? "BREAKING" : "CRYPTO NEWS"}</span>${coins}` +
           `<span class="hl">${esc(it.title)}</span><span class="meta">· ${esc(it.source)} · ${ago(it)}</span>${count}`;
  }

  // shrink long headlines (26px down to 20px) before falling back to "…"
  function fit(slide) {
    const hl = slide.querySelector(".hl");
    for (let size = 26; size >= 20 && hl.scrollWidth > hl.clientWidth; size--) hl.style.fontSize = size + "px";
  }

  function show(it, isFlash) {
    const old = band.querySelector(".slide:not(.leave)");
    if (old) { old.classList.add("leave"); setTimeout(() => old.remove(), 500); }
    const s = document.createElement("div");
    s.className = "slide enter";
    s.innerHTML = slideHTML(it, isFlash);
    band.appendChild(s);
    fit(s);
    requestAnimationFrame(() => requestAnimationFrame(() => s.classList.remove("enter")));
    band.classList.toggle("flash", isFlash);
    band.classList.add("ready");

    const hold = isFlash ? FLASH_HOLD_MS : HOLD_MS;
    bar.style.transition = "none"; bar.style.transform = "scaleX(0)";
    void bar.offsetWidth;
    bar.style.transition = `transform ${hold}ms linear`; bar.style.transform = "scaleX(1)";

    current = it; shownAt = Date.now();
    clearTimeout(holdTimer);
    holdTimer = setTimeout(nextSlide, hold);
  }

  function nextSlide() {
    if (flashQueue.length) return show(flashQueue.shift(), true);
    if (!list.length) {
      const f = FALLBACK[idx++ % FALLBACK.length];
      return show({ title: f, fallback: true }, false);
    }
    if (idx >= list.length) idx = 0;
    show(list[idx++], false);
  }

  function ingest(items) {
    if (!Array.isArray(items) || !items.length) return;
    items = items.slice().sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
    const fresh = items.filter((it) => !seen.has(it.id));
    for (const it of items) seen.add(it.id);
    save(LS_SEEN, [...seen].slice(-400));
    const wasEmpty = !list.length;
    list = items; save(LS_CACHE, list);
    // keep the rotation going from where it was, in the new order
    const at = current ? list.findIndex((it) => it.id === current.id) : -1;
    idx = at >= 0 ? at + 1 : Math.min(idx, list.length);

    if (!firstRunEver || !wasEmpty) {
      // new headlines that are still recent get flashed (newest first, max 3)
      const flashes = fresh.filter((it) => ageMin(it) < BREAKING_MIN * 4).slice(0, MAX_FLASH_PER_POLL);
      flashQueue.push(...flashes);
      // cut in right away if the current headline has had at least 3 s
      if (flashes.length && current && !band.classList.contains("flash") && Date.now() - shownAt > 3000) nextSlide();
    }
    if (!current) nextSlide();
  }

  async function poll() {
    for (const base of SOURCES) {
      try {
        const r = await fetch(base + (base.includes("?") ? "&" : "?") + "t=" + Date.now(), { cache: "no-store" });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json();
        ingest(j.items);
        return;
      } catch (e) { console.log("[news] " + base + " failed: " + e.message); }
    }
    if (!current) nextSlide(); // nothing loaded: show cached list or fallback lines
  }

  window.__news = { get list() { return list; }, get current() { return current; }, flashQueue, ingest };

  // ---------- demo / test modes ----------
  const demo = params.get("demo");
  if (demo) {
    const t = (min) => new Date(Date.now() - min * 60000).toISOString();
    const sample = [
      { id: "d1", title: "Bitcoin ETFs near $5B in record monthly outflows amid AI stock rout", source: "Cointelegraph", published: t(74), coins: ["BTC"] },
      { id: "d2", title: "Ethereum Foundation doubles protocol security team ahead of overhaul", source: "Cointelegraph", published: t(95), coins: ["ETH"] },
      { id: "d3", title: "Bitcoin, ether get CFTC staff nod for expense requirements, Ethereum Foundation doubles security team, and more updates from the week", source: "The Block", published: t(300), coins: ["BTC", "ETH"] },
    ];
    seen = new Set(sample.map((s) => s.id)); list = [];
    document.fonts.ready.then(() => {
      ingest(sample);
      const breaking = { id: "d9", title: "Bitcoin reclaims $60K as ETF inflows return", source: "Decrypt", published: t(3), coins: ["BTC"] };
      if (demo === "flash") { ingest([breaking, ...sample]); nextSlide(); }
      else if (demo === "long") show(list.find((s) => s.id === "d3"), false);
      else setTimeout(() => ingest([breaking, ...sample]), 5000);
    });
    return;
  }

  document.fonts.ready.then(() => {
    if (list.length) nextSlide(); // start from cache instantly, refresh below
    poll();
    setInterval(poll, POLL_MS);
  });
})();
