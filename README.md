# Drone Show (React + Vite)

A modular React + Canvas drone light show web app that turns a portrait photo into an animated night-sky drone formation with fireworks, a layered city skyline, and synthesized Web Audio sound effects.

## Modular Structure

```text
drone-show/
├── index.html
├── package.json
├── vite.config.js                      # Configured with base: './' for static hosting
├── public/
│   └── assets/portrait.jpg             # Default portrait loaded automatically on open
└── src/
    ├── App.jsx                         # Top-level state, drag-drop & section composition
    ├── config/showConfig.js            # URL params (?name, ?drones, ?theme) & palettes
    ├── engine/
    │   ├── skyBackdrop.js              # Night sky, starfield & purple horizon glow
    │   ├── citySkyline.js              # Layered skyline silhouettes & window lights
    │   ├── portraitSampler.js          # Two-layer Floyd-Steinberg + contour stippler
    │   ├── fontGlyphs.js               # 4x6 geometric polyline drone banner font
    │   ├── droneSwarm.js               # Drone launch physics & LED sprite renderer
    │   ├── fireworksEngine.js          # Rockets, radial spark bursts & sky flashes
    │   └── audioEngine.js              # Web Audio procedural firework sounds
    ├── components/
    │   ├── DroneStageCanvas.jsx        # HiDPI responsive canvas stage
    │   ├── DropHintOverlay.jsx         # Drop / upload prompt overlay
    │   └── ControlToolbar.jsx          # Auto-hiding glassmorphic floating toolbar
    └── styles/                         # Modular base, overlay & toolbar stylesheets
```

## Customization via URL

- `?name=YOURNAME` — Change the lower-sky drone text banner (default: `DRONE SHOW`). Use `?name=none` to hide it.
- `?drones=5200` — Adjust total drone count (`600`–`8000`, default: `5200`).
- `?theme=gold` — Choose starting LED palette (`gold`, `natural`, or `aurora`).

## Development & Hosting

```bash
npm install
npm run dev       # Local dev server on http://localhost:8767
npm run build     # Production static bundle in dist/
```

Deploy `dist/` (or connect this repository directly with build command `npm run build` and output directory `dist`) to Vercel, Netlify, Cloudflare Pages, or GitHub Pages.
