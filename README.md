# Sidharth Pancholi — personal research site

Static site for GitHub Pages: no build step, no libraries.

- `index.html` — page structure
- `assets/style.css` — design
- `assets/main.js` — animations and the live, in-browser classical algorithms:
  OCT ILM/RPE layer detection, fundus vessel enhancement, DR bright-lesion candidates
- `assets/data.js` — **edit this to update content**: publications, patents, talks, own PCB photos, image credits

## Adding content
- **Patents**: add `{ y, t, no, url }` to `patents` — the section appears by itself.
- **Lectures / online classes**: add `{ y, t, where, url }` to `talks`.
- **Own PCB photos**: put files in `assets/pcb/` and add `{ src: "assets/pcb/eeg-v2.jpg", t: "8-ch EEG front end", note: "ADS1299 · 4-layer" }` to `pcbs`. They show first in the Hardware gallery.

## Images
Medical images are openly licensed (Wikimedia Commons) and credited in the footer. No patient or employer data.

## Preview locally
    python3 -m http.server 8731   # then open http://127.0.0.1:8731
