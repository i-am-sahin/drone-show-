# Drone Show

A modular, zero-build static web app that transforms a portrait photo into an animated night-sky drone light show with fireworks, a procedural city skyline, and synthesized Web Audio sound effects.

## Project Structure

```text
drone-show/
├── index.html                  # Semantic stage & SVG control bar
├── assets/
│   └── portrait.jpg            # Default portrait loaded automatically on open
├── styles/
│   ├── base.css                # Viewport lock, canvas stage & CSS variables
│   ├── sky-overlay.css         # Drop/upload prompt & drag-active styling
│   └── toolbar.css             # Floating glassmorphic pill toolbar
└── js/
    ├── config.js               # URL query parameters, palettes & defaults
    ├── skyBackdrop.js          # Section 1: Deep night sky, stars & purple horizon glow
    ├── skyline.js              # Section 2: Procedural city skyline & twinkling windows
    ├── portraitSampler.js      # Section 3: Client-side image-to-drone stippler
    ├── fontGlyphs.js           # Section 4: 4x6 geometric polyline drone banner font
    ├── droneFormation.js       # Drone launch physics, hover drift & LED shimmer
    ├── fireworks.js            # Section 5: Rockets, radial spark bursts & sky flashes
    ├── audioEngine.js          # Synthesized Web Audio firework launches & booms
    ├── controlsUI.js           # Section 6: Toolbar auto-hide, drag/drop, replay & PNG export
    └── main.js                 # Main loop orchestrating every section
```

## Customization via URL

- `?name=YOURNAME` — Change the lower-sky drone text banner (default: `DRONE SHOW`). Use `?name=none` to hide the text banner.
- `?drones=3000` — Adjust total drone count (`400`–`7000`, default: `3400`).

## Hosting & Local Preview

Because the app uses native ES modules and reads pixel data from `assets/portrait.jpg`, serve the `drone-show/` folder over HTTP/HTTPS (do not open directly via `file://`):

- **Static hosts:** Upload/deploy the `drone-show/` folder directly to Vercel, Netlify, GitHub Pages, or Cloudflare Pages.
- **Local preview:**
  ```bash
  cd drone-show
  python3 -m http.server 8767
  ```
  Then open `http://localhost:8767`.
