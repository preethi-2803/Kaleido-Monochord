# Kaleido Monochord

Lightweight, zero-dependency HTML5 Canvas scene for **Kaleido Monochord**, featuring a Gothic stained glass rose window, interactive monochord strings, and movable symmetry shards with live kaleidoscopic reflections.

## Project Structure

```text
Kaleido Monochord/
├── index.html                 # Single-screen canvas host & overlay shell
├── css/
│   └── styles.css             # Responsive full-viewport cathedral & glass UI styles
└── js/
    ├── main.js                # Entry point, ResizeObserver / DPR sizing, teardown
    ├── config.js              # Palette, geometry ratios, string tuning, shards, key bindings
    ├── core/
    │   └── game.js            # Scene controller, drag/pluck interaction, animation loop
    ├── physics/
    │   └── physics.js         # Coordinate math, damped string wave solver, shard clamping & symmetry
    ├── render/
    │   ├── roseWindow.js      # Cached procedural stained glass rose window background
    │   └── sceneRenderer.js   # Symmetry guides, monochord strings, brass bridges, mirrored shards
    ├── ui/
    │   └── ui.js              # HUD buttons, collapsible diagnostics panel, live readouts
    ├── input/
    │   └── input.js           # Unified keyboard & mouse/pointer input manager
    └── assets/
        └── assets.js          # Procedural glass/stone textures & future asset loader scaffold
```

## Running Locally

Because the project uses native ES modules (`<script type="module">`), serve it over HTTP rather than opening `index.html` directly via `file://`.

```bash
npx serve .
```

Then open the reported `http://localhost:...` URL in your browser.

## Controls

| Input | Action |
| --- | --- |
| Drag a shard | Move the shard and its symmetrical mirror reflections (crossing a string plucks it) |
| Click / pull / swipe a string | Pluck or bow monochord strings visually |
| Mouse wheel | Rotate the selected symmetry shard |
| `WASD` or Arrow keys | Move the selected symmetry shard smoothly |
| `Tab` / `E` / `Q` | Cycle active shard selection |
| `1`–`6` | Pluck monochord string by harmonic index |
| `Space` | Pluck the string nearest to the selected shard |
| `M` or **Sym** button | Cycle kaleidoscopic symmetry (`4×`, `6×`, `8×`, `12×`) |
| `L` or **Light** button | Toggle ambient stained glass light shimmer |
| `H` / `I` or **Info** button | Toggle live diagnostics & controls overlay |
| `R` or **Reset** button | Reset strings, shards, and symmetry order |
