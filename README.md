# FREQUENCY 40.4: THE DEAD AIR ARCHIVE (`HAX-404`)

> **404 Hackathon (Transmission #002) Submission**  
> **World Chosen:** `FILE 04-A: Haunted` — *"The Last Transmission"*

---

## Project Story

When a visitor wanders onto any nonexistent route, **Frequency 40.4** drops them at the console of **HAX-404**, a vanished 1978 coastal weather and numbers station that went silent during a midnight storm. Rather than presenting a generic "Oops! Page Not Found" card, every broken pathname becomes a deterministic radio coordinate between `88.1` and `107.9 FM` (defaulting to `40.4 FM` on `/404`).

Sweeping the glass dial attenuates live Web Audio pink-noise static, clarifies a high-DPI `<canvas>` CRT waveform, and lets the visitor recover one of six original coastal broadcasts—while keeping clear escape routes (`← Back to Earth`, Levenshtein smart route suggestions, and 3-language wayfinding in `EN`, `ES`, and `JA`) visible at all times so nobody is ever stranded.

---

## Architecture & Cursed Side Quests

- **Zero-Dependency Stack:** Pure semantic HTML5, CSS3, ES6 JavaScript, Canvas 2D, Web Audio API, and a network-first Service Worker (`sw.js`).
- **True HTTP 404 Compliance:** `404.html` places `<base href="/">` first in `<head>` paired with relative `./style.css`, `./app.js`, and `./favicon.ico` links so arbitrary nested missing paths (`/sector-9/lost-ship`, `/a/b/c/missing`) return HTTP `404` for the document while loading all assets cleanly (`200 OK`).
- **All Six Cursed Side Quests Implemented:**
  1. **The guestbook of the lost:** Shared *Wayfarer Distress Logbook* persisted in `localStorage` where lost visitors stamp notes tagged with their broken URL and tuned frequency (visible on both `404.html` and `index.html`).
  2. **It knows the way back:** Multi-segment Levenshtein & synonym matcher comparing `window.location.pathname` against `/`, `/archive`, `/about`, and `/contact` (`Did you mean /about? [Jump to Signal ↗]`).
  3. **Sound, with a mute:** Live procedural Web Audio API synthesizer (Paul-Kellet pink-noise static, 58 Hz/116.5 Hz carrier hum, heterodyne tuning whistle, throttled mechanical dial clicks, and Morse sonar pings). Starts strictly muted with a persistent top-bar `[ SOUND: OFF / ON ]` toggle.
  4. **Works offline:** Network-first Service Worker (`sw.js`) preserves real server `404` statuses online, and when offline serves cached `index.html`, assets, and `404.html` with HTTP `404 Not Found`.
  5. **A secret for the curious:** Two discoverable layers—tune to `40.4 FM` or press **`S`** for the Classified Black-Box Distress Beacon (`AUX-404`), plus phantom echoes (`66.6`, `77.7`, `99.9 FM`) and a clickable loose bottom-right chassis screw (`3` clicks) revealing the Technician Calibration Panel.
  6. **Lost in three languages:** Top-bar **`EN | ES | JA`** wayfinding switcher (with locale auto-detection for Spanish and Japanese) translating 404 orientation, escape links, route recovery, and tuner controls.
- **Screenshot-Worthy & Shareable Recovery:** `0.8s` lock hold slams down a red ink stamp (`SIGNAL LOCKED — TRANSCRIPT RECOVERED`) and unlocks both **Copy Transmission Card** (clipboard) and **Save Signal Card (.PNG)** (client-side `960×540` Canvas 2D archival postcard export).
- **Accessibility & Reduced Motion:** Native `<input type="range" min="40.0" max="108.0" step="0.1">`, `ArrowLeft`/`ArrowRight` + `Shift+Arrow` tuning, `A`/`S`/`M`/`Esc` shortcuts, `#sr-announcer` (`aria-live="polite"`), WCAG AA+ contrast (`#0A0809`, `#F4EFE6`, `#D4A359`, `#D9383A`), `360px`–`1440px` responsive layout, and full `@media (prefers-reduced-motion)` + `matchMedia` support.

---

## Project Files

- `index.html` — Living Harbor Chart (landing station with `#archive`, `#about`, `#contact` sections, 6 deterministic sector links, edge-case test links, and synced Wayfarer Logbook).
- `404.html` — Main analog receiver experience (`<base href="/">` + relative `./` assets).
- `style.css` — Tactile coastal receiver styling, responsive breakpoints, and reduced-motion rules.
- `app.js` — FNV-1a hash engine, multi-segment Levenshtein recovery, i18n (`EN`/`ES`/`JA`), guestbook, PNG card exporter, oscilloscope renderer, and Web Audio synthesizer.
- `sw.js` — Network-first offline-capable Service Worker.
- `favicon.ico` — 32×32 static icon binary (paired with inline SVG data-URI favicon in HTML).
- `README.md` — Story, setup, HTTP 404 bench checks, credits, and AI disclosure.

---

## Local Run & True HTTP 404 Verification

Python's default `http.server` serves its built-in error text rather than `404.html`. Run either zero-dependency command below from this directory so missing routes return **true HTTP `404`** with `404.html`:

### Node.js Server

```bash
node -e "const http=require('http'),fs=require('fs'),path=require('path');const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.ico':'image/x-icon'};http.createServer((req,res)=>{const clean=decodeURIComponent((req.url||'/').split('?')[0]);const rel=clean==='/'?'index.html':clean.replace(/^\/+/,'');const full=path.resolve(process.cwd(),rel);if(full.startsWith(process.cwd())&&fs.existsSync(full)&&fs.statSync(full).isFile()){res.writeHead(200,{'Content-Type':types[path.extname(full)]||'application/octet-stream'});fs.createReadStream(full).pipe(res);}else{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(path.join(process.cwd(),'404.html')).pipe(res);}}).listen(4040,'127.0.0.1',()=>console.log('HAX-404 listening at http://127.0.0.1:4040'));"
```

### Python 3 Server

```bash
python -c "import http.server,os;
class H(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        p=self.translate_path(self.path)
        if os.path.isdir(p) and os.path.exists(os.path.join(p,'index.html')): p=os.path.join(p,'index.html')
        if os.path.isfile(p): return super().do_GET()
        self.send_response(404); self.send_header('Content-Type','text/html; charset=utf-8'); self.end_headers()
        with open('404.html','rb') as f: self.wfile.write(f.read())
http.server.ThreadingHTTPServer(('127.0.0.1',4040),H).serve_forever()"
```

### Bench Test (`curl -I`)

```bash
curl -I http://127.0.0.1:4040/                          # Expect 200 OK
curl -I http://127.0.0.1:4040/favicon.ico               # Expect 200 OK
curl -I http://127.0.0.1:4040/style.css                 # Expect 200 OK
curl -I http://127.0.0.1:4040/app.js                    # Expect 200 OK
curl -I http://127.0.0.1:4040/sw.js                     # Expect 200 OK
curl -I http://127.0.0.1:4040/sector-9/lost-ship        # Expect 404 Not Found
curl -I http://127.0.0.1:4040/a/b/c/missing             # Expect 404 Not Found
```

### Production Hosting Setup

Root deployments on **GitHub Pages**, **Cloudflare Pages**, **Vercel**, and **Netlify** serve `404.html` automatically with status `404` (avoid SPA catch-all `/* -> /index.html 200` rewrites).
- **Nginx:** `error_page 404 /404.html;`
- **Apache:** `ErrorDocument 404 /404.html`

---

## Judge Quick-Test Checklist

1. **6/6 Sector Exploration:** From `/`, click all six sector cards (`/sector-9/lost-ship`, `/cipher/night-shift`, `/deep-sea/repeater-7`, `/tidal-weir/k-12`, `/squall/barometer-zero`, `/cape-ashes/lighthouse`).
2. **Smart Route Recovery:** Visit `/abotu` or `/old/archve` and click `[Jump to Signal ↗]`.
3. **Easter Eggs:** Tune to `40.4 FM` or press **`S`** for the Distress Beacon; sweep past `66.6` / `77.7` / `99.9 FM` for phantom echoes; click the bottom-right chassis screw `3` times for the calibration panel.
4. **Side Quests:** Toggle **`EN | ES | JA`** in the top bar, stamp a message in the **Wayfarer Logbook**, export a **`.PNG` Signal Card**, toggle **`[ SOUND: ON ]`**, and test **DevTools Offline** mode (`sw.js`).
5. **Keyboard Controls:** `Tab` to slider (`←`/`→` for `0.1`, `Shift+←`/`→` for `1.0`), **`A`** Auto-Tune, **`S`** Distress Log, **`M`** Sound Mute/Unmute, **`Esc`** Close Drawers.

---

## Asset Credits & Honest AI Disclosure

- **Third-Party Libraries, Fonts, Audio, or External Images:** `None`. All visuals, typography stacks, icons (`favicon.ico` + inline SVG), procedural sound synthesis (Web Audio API), oscilloscope rendering (Canvas 2D), and PNG export are built natively with zero external assets.
- **AI Disclosure:** Built with assistance from **Google Antigravity (Gemini)** for architecture planning, HTML/CSS/JavaScript implementation, procedural Web Audio synthesis, broadcast copywriting, and automated local browser verification.
