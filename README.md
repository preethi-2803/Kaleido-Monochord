# Kaleido Monochord

Lightweight, zero-dependency HTML5 Canvas architecture for **Kaleido Monochord**, themed around a Gothic stained glass rose window.

> **Status:** Initial scene & module architecture only. Gameplay logic is intentionally not implemented yet.

## Project Structure

```text
Kaleido Monochord/
├── index.html                 # Single-screen canvas host & overlay shell
├── css/
│   └── styles.css             # Responsive full-viewport cathedral & glass UI styles
└── js/
    ├── main.js                # Entry point, ResizeObserver / DPR sizing, teardown
    ├── config.js              # Theme palette, rose window geometry ratios, key bindings
    ├── core/
    │   └── game.js            # Scene/game controller & requestAnimationFrame loop
    ├── physics/
    │   └── physics.js         # Rose window bounds, polar/Cartesian helpers, fixed-step stub
    ├── render/
    │   └── roseWindow.js      # Procedural stained glass rose window renderer (cached offscreen)
    ├── ui/
    │   └── ui.js              # HUD buttons, collapsible diagnostics panel, live readouts
    ├── input/
    │   └── input.js           # Unified keyboard & mouse input manager
    └── assets/
        └── assets.js          # Procedural glass/stone textures & future asset loader scaffold
```

## Running Locally

Because the project uses native ES modules (`<script type="module">`), serve it over HTTP rather than opening `index.html` directly via `file://`.

Example with Node.js:

```bash
npx serve .
```

Or with Python:

```bash
python -m http.server 8000
```

Then open the reported `http://localhost:...` URL in your browser.

## Scene Controls (No Gameplay Yet)

| Input | Action |
| --- | --- |
| Mouse move | Moves subtle ambient light illumination across the rose glass |
| `L` or **Light** button | Toggles ambient stained glass light shimmer |
| `H` / `I` or **Info** button | Toggles viewport, DPR, FPS, and input readout panel |
| `R` | Resets pointer highlight & world clock |
