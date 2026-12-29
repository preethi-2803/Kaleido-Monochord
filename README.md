# Kaleido Monochord

Lightweight, zero-dependency HTML5 Canvas harmonic puzzle game set inside a Gothic stained glass rose window. Built with native ES modules, procedural Web Audio synthesis, responsive desktop/mobile layouts, and persistent `localStorage` saves.

## 5-Level Campaign

| Level | Name | Rose Layout | Targets | Time / Par | Tide | Axis | Highlights |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Calm Symmetry** | Calm 6-petal | `S3 1:1` | `90s` / `25s` | `0.20×` (`16.0s`) | `+10°` | Guided 3-step onboarding, gentle tide |
| 2 | **Twin Resonance** | Simple 8-petal | `S2 2:1`, `S5 1:2` | `75s` / `36s` | `0.72×` (`12.5s`) | `-20°` | Split upper/lower lanes, simultaneous Fifths |
| 3 | **Reversing Tides** | Ornate 12-petal | `S1 3:1`, `S3 4:1`, `S6 1:1` | `65s` / `40s` | `1.05×` (`9.2s`) | `+26°` | `figure8` moving shard (`5` hits max) |
| 4 | **Broken Axis** | Ornate 12-petal | `S2 3:2`, `S4 1:3`, `S5 5:1` | `56s` / `38s` | `1.28×` (`7.6s`) | `-36°` | Drifting axis (`0.028 rad/s`), `rose3` shard (`4` hits max) |
| 5 | **Monochord Mastery** | Ornate 12-petal | `S1 1:4`, `S3 2:3`, `S6 3:2` | `50s` / `35s` | `1.48×` (`6.4s`) | `+42°` | Split lanes, drifting axis (`0.042 rad/s`), `rose4` shard (`3` hits max) |

Total campaign time limit: **`5:36` (`336s`)** across all 5 timed levels.

## Features

- **Stained glass rose window**: Offscreen-cached procedural cathedral glass with antique striations, air bubbles, carved stone grain, light shafts, pointer glow, and a 26-mote ambient particle pool.
- **Harmonic string physics**: 6 monochord strings with 4-mode Fourier plucked waves, swept zero-tunnel collisions, movable shard divider bridges, shard-to-shard overlap resolution with rim-pin protection, and 11 canonical `HARMONIC_DIVISIONS`.
- **Scoring, stars & persistence**: Accuracy bonus (`+0..200`), completion time bonus (`+0..300`), and 1–3 star ratings persisted across sessions (`kaleido_monochord_progress_v1`) alongside audio/display/gameplay preferences (`kaleido_monochord_settings_v1`).
- **Procedural Web Audio**: 5-voice Lydian ambient glass pad with pause ducking, Pythagorean divided-string pitch math, and interaction/outcome SFX.
- **Screens & accessibility**: Animated Main Menu, illustrated How to Play guide, Level Selection with progression locks & star records, grouped Settings screen (with Fullscreen, Reduced Motion, Tide Assist, Guide/Badge toggles, and Reset options), Pause modal, Victory & Failure overlays, safe-area insets, and full `prefers-reduced-motion` support.

## Running Locally

You can play immediately by **double-clicking `index.html`** in your browser (`file://`), thanks to the bundled zero-dependency `js/bundle.js` script — no server required!

Or optionally serve over HTTP:

```bash
npx serve .
```

Then open the reported `http://localhost:...` URL in your browser (desktop or mobile).

## Controls

| Input | Action |
| --- | --- |
| Drag / touch a shard | Move the shard and its kaleidoscopic reflections (divides monochord strings) |
| Click / tap / swipe a string | Pluck or bow strings with multi-harmonic wave physics |
| Drag outer-rim knob or `Z` / `X` (`[` / `]`) | Rotate & align symmetry axes |
| Mouse wheel / `Shift` + Wheel | Rotate selected shard / symmetry axes |
| `WASD` or Arrow keys | Move selected shard smoothly |
| `Tab` / `E` / `Q` | Cycle active shard selection |
| `1`–`6` or `Space` | Pluck string directly / nearest to selected shard |
| `T` or **Flood/Ebb** button | Manually flip reversing tide current |
| `M` or **Sym** button | Cycle mirror symmetry (`4×`, `6×`, `8×`, `12×`) |
| `G` or **Levels** button | Open / close Level Selection Screen |
| `V` or **Sound** button | Mute / unmute audio |
| `P` / `Esc` or **Pause** button | Pause / Resume (also closes open modals) |
| `R` or **Restart** button | Restart current puzzle (preserves symmetry preference) |
| `Enter` or **Next / Replay** | Advance to next level or replay campaign after mastery |
| `L` / `H` (`I`) | Toggle ambient light shimmer & particles / diagnostics drawer |

## Project Architecture

```text
index.html                  Single-screen app shell & accessible HUD/menu overlays
css/styles.css              Stained glass theme, responsive breakpoints & transitions
js/
├── main.js                 Bootstrap, ResizeObserver & teardown
├── config.js               Theme palette, geometry, physics & harmonic constants
├── assets/assets.js        Procedural glass & stone textures (128×128 cached)
├── audio/audio.js          Procedural Web Audio music pad & Pythagorean SFX
├── core/
│   ├── game.js             Controller, loop, idle-modal render skip & lifecycle
│   ├── puzzle.js           5-level engine, scoring, stars & progress persistence
│   └── settings.js         Persistent preferences manager
├── input/input.js          Unified mouse, keyboard & multi-touch pointer capture
├── physics/physics.js      Swept collisions, bridge division, tides & axes
├── render/
│   ├── roseWindow.js       Offscreen-cached rose artwork, lighting & motes
│   └── sceneRenderer.js    Strings, 4-facet crystal shards, badges & effects
└── ui/ui.js                DOM bindings for HUD, menus, modals & diagnostics
```
