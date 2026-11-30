# Daily Crypto — live BTC / ETH price bar

OBS Browser Source overlay for the Daily Crypto 24/7 stream. It is a transparent 1920x1080 page that shows live BTC and ETH prices in USD with the 24h change.

- OBS: Browser Source → URL `https://deveeeeesh.github.io/daily-crypto-live-ticker/`, Width 1920, Height 1080, position 0,0, top layer.
- Data sources, tried in this order: Binance WebSocket, then Coinbase WebSocket, then CoinGecko every 30 s. It reconnects on its own.
- Test: `?demo=1` shows sample numbers for a layout check. `?source=coinbase` forces one feed.

## All in one (`obs.html`): use this in OBS
`https://deveeeeesh.github.io/daily-crypto-live-ticker/obs.html` as ONE Browser Source (1920x1080, position 0,0) on top of Webcam + Display Capture. No chroma key: the webcam (24,560 420x348) and display (460,100 1436x808) holes are transparent.
- Layers: `assets/overlay-bg.webp` (static still of the Remotion overlay, comp `DailyCryptoObs-overlay-news` with `staticBg`) -> CRYPTO LIVE text (`assets/ticker-strip.webp`, CSS scroll, 5537 px per 30 s) -> price plates (`price.js/css`) -> news strip (`news.js/css`).
- Options: `?price=0`, `?news=0`, `?ticker=0`, `?preview=1` (grey labelled holes), `?demo=1`.
- **VDO.Ninja face cam** in the webcam slot: add `&vdo=STREAM_ID&vdopw=PASSWORD&vdoroom=ROOM` to the OBS link (and `&vdomute=1` to drop its audio). The page builds the view link (`solo`, `cleanoutput`, `cover`, `transparent`, `scale=100`) and puts it under the overlay frame. While the camera is off, "Market Pulse" cards (`pulse.js/css`) rotate in the slot every 10 s: BTC 24h chart (Binance), Fear & Greed (alternative.me), market snapshot (CoinGecko + Binance). The camera video covers them as soon as it arrives. Never commit the ID or password: they live only in the OBS URL on the VPS.
- `index.html` (price only) and `news.html` (news only) still work and share the same JS/CSS.
- To change the overlay look or the ticker text: re-render the still / strip and replace the two files in `assets/`.

## News strip (`news.html`)
Second OBS Browser Source: `https://deveeeeesh.github.io/daily-crypto-live-ticker/news.html` (1920x1080, position 0,0). It shows one BTC/ETH headline at a time on the golden-line lane, above the CRYPTO LIVE ticker. Each headline stays 8 s.
- A headline younger than 30 min gets a red BREAKING chip. A newly arrived headline flashes: red backdrop, gold sweep, "NEW".
- `.github/workflows/news.yml` runs `scripts/fetch-news.mjs` every 10 min. It reads Cointelegraph (BTC + ETH tags), Decrypt, The Block and Bitcoin Magazine RSS, keeps only BTC/ETH headlines (title, source, link, time; no article text), and commits `news.json` when there is something new.
- The page reads news.json every 2 min, from raw.githubusercontent.com first and then the Pages copy. It keeps the last list in localStorage, so the strip is never empty.
- Test: `?demo=1` (a breaking item arrives after 5 s), `?demo=flash`, `?demo=long`, `?hold=3000` (faster rotation), `?bg=...` (background image).

Fonts: Anton and Inter (SIL Open Font License).
