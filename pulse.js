// "Market Pulse" for the webcam slot while the VDO.Ninja camera is off.
// 3 cards rotate every 10 s: BTC 24h chart, Fear & Greed gauge, market snapshot.
// All sources are free and keyless, and every one was checked to work from this page.
// Needs an element with id="pulse" (obs.html creates it inside #cam).
(() => {
  "use strict";
  const root = document.getElementById("pulse");
  if (!root) return;

  const ROTATE_MS = 10000;
  const D = {};                    // latest data
  const fmt = (n, d = 0) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

  // ---------- data ----------
  const get = async (url) => { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); };
  const BIN = "https://data-api.binance.vision/api/v3/";
  async function loadMarket() {   // every 60 s
    try {
      const [k, t, eb] = await Promise.all([
        get(BIN + "klines?symbol=BTCUSDT&interval=15m&limit=96"),
        get(BIN + "ticker/24hr?symbol=BTCUSDT"),
        get(BIN + "ticker/price?symbol=ETHBTC"),
      ]);
      D.closes = k.map((x) => +x[4]);
      D.last = +t.lastPrice; D.chg = +t.priceChangePercent; D.high = +t.highPrice; D.low = +t.lowPrice; D.vol = +t.quoteVolume;
      D.ethbtc = +eb.price;
    } catch (e) { console.log("[pulse] binance:", e.message); }
  }
  async function loadGlobal() {   // every 5 min
    try {
      const g = (await get("https://api.coingecko.com/api/v3/global")).data;
      D.dom = g.market_cap_percentage.btc; D.ethdom = g.market_cap_percentage.eth;
      D.mcap = g.total_market_cap.usd; D.mchg = g.market_cap_change_percentage_24h_usd;
    } catch (e) { console.log("[pulse] coingecko:", e.message); }
  }
  async function loadFng() {      // every 60 min (the index changes once a day)
    try {
      const f = (await get("https://api.alternative.me/fng/?limit=2")).data;
      D.fng = +f[0].value; D.fngTxt = f[0].value_classification; D.fngY = f[1] ? +f[1].value : null;
    } catch (e) { console.log("[pulse] fear&greed:", e.message); }
  }

  // ---------- cards ----------
  function chartCard() {
    if (!D.closes || !D.closes.length) return null;
    // use the price plates' live price when the price ticker is running, so both agree
    const live = window.__ticker && window.__ticker.state && window.__ticker.state.BTC.price;
    const last = live || D.last;
    const cl = D.closes.slice(); cl[cl.length - 1] = last;
    const W = 376, H = 132, mn = Math.min(...cl), mx = Math.max(...cl), span = (mx - mn) || 1;
    const pts = cl.map((v, i) => [i / (cl.length - 1) * W, 8 + (1 - (v - mn) / span) * (H - 16)]);
    const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const up = D.chg >= 0, col = up ? "#22C55E" : "#EF4444", end = pts[pts.length - 1];
    return `<div class="lab" style="color:#F7931A">₿ BITCOIN · 24H</div>
      <div class="row"><div class="big num">$${fmt(last)}</div><div class="pill ${up ? "pos" : "neg"}">${up ? "▲ +" : "▼ −"}${Math.abs(D.chg).toFixed(2)}%</div></div>
      <div class="hl">24H HIGH <b>$${fmt(D.high)}</b> &nbsp;·&nbsp; LOW <b>$${fmt(D.low)}</b></div>
      <div style="position:relative;margin-top:10px;height:${H + 18}px">
        <svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;overflow:visible">
          <defs><linearGradient id="pulseA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
          <path d="${line} L ${W} ${H} L 0 ${H} Z" fill="url(#pulseA)"/>
          <path d="${line}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px ${col})"/>
          <circle cx="${end[0]}" cy="${end[1]}" r="4.5" fill="${col}" stroke="#0A0B0D" stroke-width="2"/>
        </svg>
        <div class="axis"><span>24H AGO</span><span>12H</span><span>NOW</span></div>
      </div>`;
  }
  function fngCard() {
    if (D.fng == null) return null;
    const v = D.fng, R = 112, cx = 188, cy = 126;
    const seg = [["#EF4444", 0, 25], ["#F97316", 25, 45], ["#F5B731", 45, 55], ["#84CC16", 55, 75], ["#22C55E", 75, 100]];
    const pt = (val, r) => { const a = Math.PI * (1 - val / 100); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
    const arcs = seg.map(([c, a, b]) => { const [x1, y1] = pt(a + .8, R), [x2, y2] = pt(b - .8, R);
      return `<path d="M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".9"/>`; }).join("");
    const [nx, ny] = pt(v, R - 30);
    const col = v < 25 ? "#EF4444" : v < 45 ? "#F97316" : v < 55 ? "#F5B731" : v < 75 ? "#84CC16" : "#22C55E";
    return `<div class="lab" style="color:#F5B731;text-align:center">FEAR &amp; GREED INDEX</div>
      <div class="g"><svg width="376" height="140" style="margin-top:6px">${arcs}
        <line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="#F4F4F2" stroke-width="4" stroke-linecap="round" style="filter:drop-shadow(0 0 6px ${col})"/>
        <circle cx="${cx}" cy="${cy}" r="8" fill="#F4F4F2"/></svg>
        <div class="gnum" style="color:${col};text-shadow:0 0 22px ${col}88">${v}</div>
        <div class="gtxt" style="color:${col}">${String(D.fngTxt || "").toUpperCase()}</div>
        <div class="gy">${D.fngY != null ? "YESTERDAY " + D.fngY + " · " : ""}SOURCE ALTERNATIVE.ME</div></div>`;
  }
  function snapCard() {
    if (D.dom == null && D.ethbtc == null) return null;
    const rows = [];
    if (D.dom != null) rows.push(`<div class="r"><div class="t"><span class="k">BTC Dominance</span><span class="v num" style="color:#F7931A">${D.dom.toFixed(1)}%</span></div>
      <div class="bar"><i style="width:${D.dom}%;background:#F7931A"></i><i style="width:${D.ethdom || 0}%;background:#8C9EFF"></i></div></div>`);
    if (D.mcap != null) { const up = D.mchg >= 0;
      rows.push(`<div class="r"><div class="t"><span class="k">Total Crypto Market</span><span class="v num">$${(D.mcap / 1e12).toFixed(2)}T <span class="pill ${up ? "pos" : "neg"}" style="font-size:12px;padding:3px 8px">${up ? "▲ +" : "▼ −"}${Math.abs(D.mchg).toFixed(2)}%</span></span></div></div>`); }
    if (D.ethbtc != null) rows.push(`<div class="r"><div class="t"><span class="k">ETH / BTC</span><span class="v num" style="color:#8C9EFF">${D.ethbtc.toFixed(5)}</span></div></div>`);
    if (D.vol != null) rows.push(`<div class="r"><div class="t"><span class="k">BTC 24h Volume</span><span class="v num">$${(D.vol / 1e9).toFixed(2)}B</span></div></div>`);
    return `<div class="lab" style="color:#F5B731">MARKET SNAPSHOT</div><div class="s">${rows.join("")}</div>`;
  }
  const CARDS = [chartCard, fngCard, snapCard];

  // ---------- layout + rotation ----------
  root.innerHTML = `<div class="top"><div class="away"><i></i>HOST AWAY · MARKET LIVE</div><div class="dots">${CARDS.map(() => "<b></b>").join("")}</div></div>` +
    CARDS.map(() => `<div class="card"></div>`).join("") +
    `<div class="wait"><div class="t">DAILY CRYPTO</div><div class="s2">LOADING MARKET DATA…</div></div>`;
  const cardEls = [...root.querySelectorAll(".card")], dotEls = [...root.querySelectorAll(".dots b")], wait = root.querySelector(".wait");
  let cur = -1;

  function paint(i) { const html = CARDS[i](); if (html != null && cardEls[i].innerHTML !== html) cardEls[i].innerHTML = html; return html != null; }
  function show(next) {
    // skip cards that have no data yet
    for (let n = 0; n < CARDS.length; n++) {
      const i = (next + n) % CARDS.length;
      if (paint(i)) {
        cardEls.forEach((el, j) => el.classList.toggle("on", j === i));
        dotEls.forEach((el, j) => el.classList.toggle("on", j === i));
        wait.style.display = "none"; root.querySelector(".top").style.visibility = "visible";
        cur = i; return;
      }
    }
    wait.style.display = "flex"; root.querySelector(".top").style.visibility = "hidden";
  }
  root.querySelector(".top").style.visibility = "hidden";

  // keep the visible chart card's price fresh between rotations
  setInterval(() => { if (cur === 0) paint(0); }, 5000);
  setInterval(() => show(cur + 1), ROTATE_MS);

  Promise.all([loadMarket(), loadGlobal(), loadFng()]).then(() => show(0));
  setInterval(loadMarket, 60 * 1000);
  setInterval(loadGlobal, 5 * 60 * 1000);
  setInterval(loadFng, 60 * 60 * 1000);
  window.__pulse = { D, show, get current() { return cur; } };
})();
