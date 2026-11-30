// Lower-right chip of the CRYPTO LIVE bar: cycles the channel handles YouTube -> Twitch -> Kick.
// Hold time per platform: &hold=SECONDS in the OBS URL (default 6).
(() => {
  const el = document.getElementById("hnd");
  if (!el) return;
  const ic = el.querySelector(".ic"), lab = el.querySelector(".l"), name = el.querySelector(".n");
  const Y = '<svg width="34" height="34" viewBox="0 0 24 24"><rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#FF0033"/><path d="M10 8.6v6.8l5.8-3.4Z" fill="#fff"/></svg>';
  const T = '<svg width="34" height="34" viewBox="0 0 24 24"><path d="M4.2 2 2.5 6.2v14.2h4.9V23h2.7l2.6-2.6h4l5.3-5.3V2Z" fill="#9146FF"/><path d="M5 3.8h15.6v10.4l-3.2 3.2h-4.9l-2.7 2.7v-2.7H5Z" fill="#fff"/><path d="M10.4 7.3h1.9v5.4h-1.9Zm5 0h1.9v5.4h-1.9Z" fill="#9146FF"/></svg>';
  const K = '<svg width="34" height="34" viewBox="0 0 24 24"><rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#53FC18"/><path d="M6.5 5.5h3.6v4h1.6V7.7h1.8V5.9h3.9v4.5h-1.8v1.8h-1.8v.6h1.8v1.8h1.8v4.5h-3.9v-1.8h-1.8v-1.8h-1.6v4H6.5Z" fill="#0b0b0b"/></svg>';
  const P = [
    { c: "",   ic: Y, l: "YOUTUBE", n: "@LegacyEarn_Crypto" },
    { c: "tw", ic: T, l: "ALSO LIVE ON TWITCH", n: '<i>twitch.tv/</i>legacyearn' },
    { c: "kk", ic: K, l: "ALSO LIVE ON KICK", n: '<i>kick.com/</i>legacy-earn' },
  ];
  const hold = Math.max(2, Number(new URLSearchParams(location.search).get("hold")) || 6) * 1000;
  let i = (Number(new URLSearchParams(location.search).get("hstart")) || 0) % P.length;   // &hstart=1|2 for previews
  const set = (p) => { el.className = p.c; ic.innerHTML = p.ic; lab.textContent = p.l; name.innerHTML = p.n; };
  set(P[i]);
  setInterval(() => {
    el.classList.add("out");
    setTimeout(() => {
      i = (i + 1) % P.length;
      set(P[i]);
      el.classList.add("in");
      void el.offsetWidth;            // commit the start position, then slide up into place
      el.classList.remove("in");
    }, 330);
  }, hold);
})();
