// CRYPTO LIVE bar: one message at a time ("option B"), instead of a continuous scroll.
// Each line slides in from the right, holds ~5 s with its key words in gold (one shine sweep),
// then slides out to the left. Icons are inline SVG (no emoji), so every machine shows the same thing.
// Preview/reference: remotion/src/DailyCryptoSlides.tsx. Needs <div id="tick"> (obs.html).
(() => {
  "use strict";
  const box = document.getElementById("tick");
  if (!box) return;

  const HOLD_MS = 5000;   // time per message
  const EXIT_LEAD = 400;  // the old line starts leaving this long before the next one enters

  const G = "#F5B731";
  const I = {
    live: `<circle cx="12" cy="12" r="10" fill="none" stroke="#EF4444" stroke-width="2" opacity=".5"/><circle cx="12" cy="12" r="6" fill="#EF4444"/>`,
    india: `<rect x="2" y="4" width="20" height="5.3" rx="1" fill="#FF9933"/><rect x="2" y="9.3" width="20" height="5.4" fill="#fff"/><rect x="2" y="14.7" width="20" height="5.3" rx="1" fill="#138808"/><circle cx="12" cy="12" r="2.1" fill="none" stroke="#000080" stroke-width="1"/>`,
    bell: `<path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6Zm-2.5 15a2.5 2.5 0 0 0 5 0" fill="${G}"/>`,
    academy: `<path d="M12 4 1.5 9 12 14l10.5-5L12 4Z" fill="${G}"/><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5L12 14l-6-2.5Z" fill="${G}" opacity=".75"/>`,
    news: `<rect x="3" y="4" width="18" height="16" rx="2.5" fill="none" stroke="${G}" stroke-width="2"/><path d="M7 9h10M7 12.5h10M7 16h6" stroke="${G}" stroke-width="2" stroke-linecap="round"/>`,
    chat: `<path d="M4 5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 17H10l-5 4v-4H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 5Z" fill="#8C9EFF"/>`,
    target: `<circle cx="12" cy="12" r="9" fill="none" stroke="#EF4444" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="#EF4444" stroke-width="2"/><circle cx="12" cy="12" r="1.8" fill="#EF4444"/>`,
    pin: `<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" fill="#EF4444"/>`,
    telegram: `<circle cx="12" cy="12" r="11" fill="#2AABEE"/><path d="M5.5 11.6 17 7.2c.5-.2 1 .1.8.9l-1.9 9c-.1.6-.5.8-1 .5l-2.9-2.1-1.4 1.3c-.2.2-.3.3-.6.3l.2-3 5.4-4.9c.2-.2 0-.3-.4-.1l-6.7 4.2-2.9-.9c-.6-.2-.6-.6.1-.9Z" fill="#fff"/>`,
    instagram: `<defs><radialGradient id="sl-ig" cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#fdf497"/><stop offset=".45" stop-color="#fd5949"/><stop offset=".6" stop-color="#d6249f"/><stop offset=".9" stop-color="#285AEB"/></radialGradient></defs><rect x="1" y="1" width="22" height="22" rx="6.5" fill="url(#sl-ig)"/><rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.4" cy="7.6" r="1" fill="#fff"/>`,
    camera: `<rect x="2" y="6" width="14" height="12" rx="2.5" fill="${G}"/><path d="m16 10.5 6-3.5v10l-6-3.5Z" fill="${G}" opacity=".8"/>`,
    trend: `<path d="M3 17 9 11l4 4 8-8" fill="none" stroke="#22C55E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 7h6v6" fill="none" stroke="#22C55E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    bolt: `<path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.8h-6.6L13.5 2Z" fill="#FFD60A"/>`,
    shield: `<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" fill="#22C55E" opacity=".9"/><path d="m8.5 12 2.4 2.4 4.6-4.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    warn: `<path d="M12 2.5 1.5 21h21L12 2.5Z" fill="#F5B731"/><path d="M12 9v5.5" stroke="#0A0B0D" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.3" fill="#0A0B0D"/>`,
  };

  // [icon, before, KEY WORDS (gold), after]. Edit here to change the messages.
  const LINES = [
    ["india", "HELP US BUILD ", "INDIA'S BIGGEST CRYPTO CHANNEL", " — SUBSCRIBE NOW"],
    ["live", "LIVE ", "BITCOIN & ETHEREUM", " PRICES — UPDATED EVERY SECOND"],
    ["chat", "ASK YOUR QUESTIONS IN ", "CHAT", " — WE READ EVERY MESSAGE"],
    ["target", "DROP YOUR ", "BTC PRICE PREDICTION", " FOR TODAY IN CHAT"],
    ["bolt", "TRADE ON ", "DELTA EXCHANGE INDIA", " — FIU-IND REGISTERED · LINK IN DESCRIPTION"],
    ["bell", "NEW HERE? ", "SUBSCRIBE", " — WE'RE LIVE 24/7, EVEN WHILE INDIA SLEEPS"],
    ["academy", "BY ", "LEGACY EARN", " — INDIA'S FIRST FREE STOCK MARKET ACADEMY"],
    ["news", "", "LATEST CRYPTO NEWS", " ON SCREEN — ALL DAY, EVERY DAY"],
    ["pin", "COMMENT ", "YOUR CITY", " — LET'S SEE WHERE INDIA WATCHES FROM"],
    ["telegram", "JOIN OUR ", "TELEGRAM", " FOR LIVE TRADE UPDATES"],
    ["instagram", "FOLLOW ", "@LEGACYEARN_OFFICIAL", " ON INSTAGRAM"],
    ["camera", "WE'RE CONTENT CREATORS — WATCH OUR ", "BEHIND-THE-SCENES", ""],
    ["trend", "", "DAILY TRADES", " — FOLLOW OUR TRADES LIVE"],
    ["shield", "", "MANAGE YOUR RISK", " — NEVER TRADE MORE THAN YOU CAN AFFORD TO LOSE"],
    ["warn", "NOT FINANCIAL ADVICE — ", "DO YOUR OWN RESEARCH", ""],
  ];
  // line 0 (India's biggest crypto channel) comes twice per cycle: at the start and in the middle
  const ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 0, 8, 9, 10, 11, 12, 13, 14];

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const make = ([icon, pre, key, post]) => {
    const el = document.createElement("div");
    el.className = "sl in";
    el.innerHTML = `<svg width="34" height="34" viewBox="0 0 24 24">${I[icon] || ""}</svg>` +
      `<div class="tx">${esc(pre)}<span class="key">${esc(key)}</span>${esc(post)}</div>`;
    return el;
  };

  let n = 0, cur = null;
  function next() {
    const old = cur;
    if (old) {
      old.classList.add("out");
      setTimeout(() => old.remove(), 700);
    }
    setTimeout(() => {
      cur = make(LINES[ORDER[n % ORDER.length]]);
      n++;
      box.appendChild(cur);
      const tx = cur.querySelector(".tx"), avail = box.clientWidth - 36 - 56;
      for (let fs = 40; fs > 30 && cur.scrollWidth > avail; fs--) tx.style.fontSize = (fs - 1) + "px"; // fit long lines
      void cur.offsetWidth;            // start the slide-in from the right
      cur.classList.remove("in");
    }, old ? EXIT_LEAD : 0);
  }
  const start = () => { next(); setInterval(next, HOLD_MS); };
  (document.fonts && document.fonts.load ? document.fonts.load('40px "Anton"') : Promise.resolve()).then(start, start);
  window.__slides = { LINES, ORDER, get index() { return n; } };
})();
