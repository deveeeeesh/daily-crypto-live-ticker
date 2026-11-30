# Daily Crypto — live BTC / ETH price bar

OBS Browser Source overlay for the Daily Crypto 24/7 stream. It is a transparent 1920x1080 page that shows live BTC and ETH prices in USD with the 24h change.

- OBS: Browser Source → URL `https://deveeeeesh.github.io/daily-crypto-live-ticker/`, Width 1920, Height 1080, position 0,0, top layer.
- Data sources, tried in this order: Binance WebSocket, then Coinbase WebSocket, then CoinGecko every 30 s. It reconnects on its own.
- Test: `?demo=1` shows sample numbers for a layout check. `?source=coinbase` forces one feed.

## All in one (`obs.html`): use this in OBS
`https://deveeeeesh.github.io/daily-crypto-live-ticker/obs.html` as ONE Browser Source (1920x1080, position 0,0) on top of Webcam + Display Capture. No chroma key: the webcam (24,560 420x348) and display (460,100 1436x808) holes are transparent.
- Layers: `assets/overlay-bg.webp` (static still of the Remotion overlay, comp `DailyCryptoObs-overlay-news` with `staticBg`) -> CRYPTO LIVE messages (`slides.js`: one line at a time, slides in from the right, 5 s each, key words in gold; edit `LINES` there) -> price plates (`price.js/css`) -> news strip (`news.js/css`).
- Options: `?price=0`, `?news=0`, `?ticker=0`, `?preview=1` (grey labelled holes), `?demo=1`.
- **VDO.Ninja face cam** in the webcam slot: add `&vdo=STREAM_ID&vdopw=PASSWORD&vdoroom=ROOM` to the OBS link (and `&vdomute=1` to drop its audio). The page builds the view link (`solo`, `cleanoutput`, `cover`, `transparent`, `scale=100`) and puts it under the overlay frame. While the camera is off, the slot stays transparent, like a normal webcam hole. Never commit the ID or password: they live only in the OBS URL on the VPS.
- **LIVE SUBS frame (default):** a red frame in the lower-right of the CRYPTO LIVE bar ("▶ LIVE SUBS") with a transparent window at **x 1704, y 1016, 192×48**, cut out of the overlay image. Put an OBS **Window Capture** of your sub counter UNDER this Browser Source at that position and size (Bounding box: Scale to inner bounds, centred). `&subslot=0` turns the frame off and brings back the API counter below.
- **Subscriber / follower counter** (`counter.js`), lower right of the CRYPTO LIVE bar: YouTube subscribers (rounded by YouTube, e.g. 12.4K) and Instagram followers (exact) alternate every 10 s, and a rise flashes green with "+N". It is on only with `&subslot=0` and when the OBS link has `&ytkey=YOUTUBE_API_KEY` and/or `&igtoken=INSTAGRAM_TOKEN` (optional `&ythandle=@LegacyEarn_Crypto`). `&cntdemo=1` shows demo numbers. The Instagram token is refreshed daily in the page's storage. Never commit keys or tokens.
- `index.html` (price only) and `news.html` (news only) still work and share the same JS/CSS.
- To change the overlay look: re-render the still and replace `assets/overlay-bg.webp`. To change the bottom messages: edit `LINES` in `slides.js`.

## News strip (`news.html`)
Second OBS Browser Source: `https://deveeeeesh.github.io/daily-crypto-live-ticker/news.html` (1920x1080, position 0,0). It shows one BTC/ETH headline at a time on the golden-line lane, above the CRYPTO LIVE ticker. Each headline stays 8 s.
- A headline younger than 30 min gets a red BREAKING chip. A newly arrived headline flashes: red backdrop, gold sweep, "NEW".
- `.github/workflows/news.yml` runs `scripts/fetch-news.mjs` every 10 min. It reads Cointelegraph (BTC + ETH tags), Decrypt, The Block and Bitcoin Magazine RSS, keeps only BTC/ETH headlines (title, source, link, time; no article text), and commits `news.json` when there is something new.
- The page reads news.json every 2 min, from raw.githubusercontent.com first and then the Pages copy. It keeps the last list in localStorage, so the strip is never empty.
- Test: `?demo=1` (a breaking item arrives after 5 s), `?demo=flash`, `?demo=long`, `?hold=3000` (faster rotation), `?bg=...` (background image).

Fonts: Anton and Inter (SIL Open Font License).
