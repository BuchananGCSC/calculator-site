# Two-Line Scientific Calculator

Static web app (no build step, no server, no accounts, no data collected).

- Open `index.html` from any HTTPS static host (GitHub Pages works as-is, including in a subfolder).
- Chrome/Edge: install icon in the address bar gives a standalone window that works offline.
- "Pop out" opens an always-on-top window (Chrome/Edge 116+); other browsers get a small popup window.
- Local test: `python -m http.server` in this folder, then open http://localhost:8000
- Updating: replace the files and commit. The service worker fetches fresh files when online; bump `calc-v2` in `sw.js` only if you rename or remove cached files.

## Side-panel extension (`extension/` folder)

1. Open `chrome://extensions`, turn on Developer mode, click **Load unpacked**, pick the `extension` folder.
2. Pin the extension, then click its toolbar icon to open the calculator in the side panel.

`extension/` holds its own copies of `index.html`, `style.css` and `app.js`. If you change those files in the main folder, copy them into `extension/` too (keep the extension's `index.html`, which drops the web-app manifest link). Then click the reload arrow on the extension's card in `chrome://extensions`.
