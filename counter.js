// Lower-right counter in the CRYPTO LIVE bar: YouTube subscribers (rounded by YouTube) and
// Instagram followers (exact), alternating every 10 s. A rise flashes green with "+N".
// Keys come ONLY from the OBS URL (never stored in this public repo):
//   &ytkey=YOUTUBE_DATA_API_KEY        (optional &ythandle=@LegacyEarn_Crypto)
//   &igtoken=INSTAGRAM_ACCESS_TOKEN    (Instagram API with Instagram Login, long-lived token; refreshed here daily)
//   &cntdemo=1                         (demo numbers, for checking the look only)
// With no key/token the counter stays hidden. Needs <div id="cnt"> (obs.html).
(() => {
  "use strict";
  const q = new URLSearchParams(location.search);
  const el = document.getElementById("cnt");
  if (!el) return;

  const POLL_MS = 60 * 1000, ROTATE_MS = 10 * 1000, FLASH_MS = 4500;
  const demo = q.get("cntdemo") === "1";
  const ytKey = q.get("ytkey"), ytHandle = q.get("ythandle") || "@LegacyEarn_Crypto";
  const LS = "dcIgToken";
  const urlIg = q.get("igtoken");

  const SRC = {
    yt: { on: !!ytKey || demo, value: null, label: "YOUTUBE SUBSCRIBERS",
          icon: `<svg width="40" height="40" viewBox="0 0 24 24"><rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#FF0033"/><path d="M10 8.6v6.8l5.8-3.4Z" fill="#fff"/></svg>`,
          fmt: (n) => n < 1000 ? String(n) : new Intl.NumberFormat("en-US", { notation: "compact", maximumSignificantDigits: 3 }).format(n) },
    ig: { on: !!urlIg || demo, value: null, label: "INSTAGRAM FOLLOWERS",
          icon: `<svg width="40" height="40" viewBox="0 0 24 24"><defs><radialGradient id="cnt-ig" cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#fdf497"/><stop offset=".45" stop-color="#fd5949"/><stop offset=".6" stop-color="#d6249f"/><stop offset=".9" stop-color="#285AEB"/></radialGradient></defs><rect x="1" y="1" width="22" height="22" rx="6.5" fill="url(#cnt-ig)"/><rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.4" cy="7.6" r="1" fill="#fff"/></svg>`,
          fmt: (n) => n.toLocaleString("en-US") },
  };
  if (!SRC.yt.on && !SRC.ig.on) return;          // nothing configured: stay hidden

  el.innerHTML = `<span class="ic"></span><div class="col"><span class="nwrap"><span class="n"></span></span><span class="l"></span></div><span class="plus"></span>`;
  const ic = el.querySelector(".ic"), nwrap = el.querySelector(".nwrap"), lab = el.querySelector(".l"), plus = el.querySelector(".plus");
  let shown = null, flashTimer = null, flipping = false;

  // ---------- render ----------
  function setNumber(text, animate) {
    const old = nwrap.querySelector(".n:not(.gone)");
    if (old && old.textContent === text) return;
    const n = document.createElement("span");
    n.className = "n" + (animate && old ? " enter" : "");
    n.textContent = text;
    nwrap.appendChild(n);
    if (old) {
      if (animate) { old.classList.add("gone"); setTimeout(() => old.remove(), 450); } else old.remove();
    }
    void n.offsetWidth; n.classList.remove("enter");
  }
  function show(key, animate) {
    const s = SRC[key];
    if (!s || s.value == null) return false;
    if (shown !== key) {
      el.classList.add("flip"); flipping = true;
      setTimeout(() => {
        el.classList.remove("yt", "ig"); el.classList.add(key);
        ic.innerHTML = s.icon; lab.textContent = s.label; setNumber(SRC[key].fmt(SRC[key].value), false);
        el.classList.remove("flip"); flipping = false;
      }, shown ? 220 : 0);
      shown = key;
    } else if (!flipping) {
      setNumber(s.fmt(s.value), animate);
    }
    el.classList.add("ready");
    document.body.classList.add("cnt"); // make room in the bar only once a real number is there
    return true;
  }
  function flash(diff) {
    plus.textContent = "+" + diff.toLocaleString("en-US");
    el.classList.add("up");
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => el.classList.remove("up"), FLASH_MS);
  }
  function update(key, value) {
    if (!Number.isFinite(value)) return;
    const s = SRC[key], prev = s.value;
    s.value = value;
    if (prev != null && value > prev) {           // grew: jump to it and celebrate
      show(key, true);
      if (s.fmt(value) !== s.fmt(prev) || key === "ig") flash(value - prev);
    } else if (shown === key || shown == null) show(key, prev != null);
  }

  // ---------- data ----------
  async function loadYt() {
    try {
      const u = "https://www.googleapis.com/youtube/v3/channels?part=statistics&forHandle=" + encodeURIComponent(ytHandle) + "&key=" + encodeURIComponent(ytKey);
      const j = await (await fetch(u, { cache: "no-store" })).json();
      const st = j.items && j.items[0] && j.items[0].statistics;
      if (st && !st.hiddenSubscriberCount) update("yt", +st.subscriberCount);
      else console.log("[cnt] youtube:", j.error ? j.error.message : "no channel / hidden count");
    } catch (e) { console.log("[cnt] youtube:", e.message); }
  }
  // Instagram long-lived tokens last 60 days; refresh once a day (allowed after 24 h) and keep the newest here
  function igToken() {
    try {
      const s = JSON.parse(localStorage.getItem(LS) || "null");
      if (s && s.seed === urlIg && s.token) return s;   // same OBS token as when stored: use the refreshed one
    } catch {}
    return { seed: urlIg, token: urlIg, at: 0 };
  }
  async function refreshIg() {
    const t = igToken();
    if (Date.now() - (t.at || 0) < 24 * 3600e3 && t.at) return;
    try {
      const j = await (await fetch("https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=" + encodeURIComponent(t.token), { cache: "no-store" })).json();
      if (j.access_token) localStorage.setItem(LS, JSON.stringify({ seed: urlIg, token: j.access_token, at: Date.now() }));
      else if (!t.at) localStorage.setItem(LS, JSON.stringify({ ...t, at: Date.now() })); // too new to refresh yet: try tomorrow
    } catch (e) { console.log("[cnt] ig refresh:", e.message); }
  }
  async function loadIg() {
    try {
      const j = await (await fetch("https://graph.instagram.com/me?fields=followers_count&access_token=" + encodeURIComponent(igToken().token), { cache: "no-store" })).json();
      if (j.followers_count != null) update("ig", +j.followers_count);
      else console.log("[cnt] instagram:", j.error ? j.error.message : "no followers_count");
    } catch (e) { console.log("[cnt] instagram:", e.message); }
  }

  // ---------- start ----------
  const order = ["yt", "ig"].filter((k) => SRC[k].on);
  setInterval(() => {
    if (el.classList.contains("up")) return;      // let a +1 finish first
    const ready = order.filter((k) => SRC[k].value != null);
    if (ready.length > 1) show(ready[(ready.indexOf(shown) + 1) % ready.length], false);
  }, ROTATE_MS);

  if (demo) {
    update("yt", 12400); update("ig", 12438);
    setInterval(() => update("ig", SRC.ig.value + 1), 15000);
  } else {
    if (SRC.yt.on) { loadYt(); setInterval(loadYt, POLL_MS); }
    if (SRC.ig.on) { refreshIg().then(loadIg); setInterval(loadIg, POLL_MS); setInterval(refreshIg, 6 * 3600e3); }
  }
  window.__cnt = { SRC, get shown() { return shown; } };
})();
