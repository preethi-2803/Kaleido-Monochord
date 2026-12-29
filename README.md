# Kaleido Monochord

Lightweight, zero-dependency HTML5 Canvas harmonic puzzle game set inside a Gothic stained glass rose window.

## 5-Level Campaign

| Level | Name | Rose Layout | Highlights |
| --- | --- | --- | --- |
| 1 | **Calm Symmetry** | Calm 6-petal | Guided 3-step onboarding, gentle `0.22×` tide, `S3 · 1:1`, `+10°` axis, untimed |
| 2 | **Twin Resonance** | Simple 8-petal | Split upper/lower lanes, 2 simultaneous Fifths, `12s` reversing tides, `-22°` axis, `45s` timer |
| 3 | **Reversing Tides** | Ornate 12-petal | 3 ratio targets, strong `8.5s` alternating tides (`1.32×`), `figure8` moving shard, `+27°` axis, `60s` timer |
| 4 | **Broken Axis** | Ornate 12-petal | 3 ratio targets, drifting `-37°` axis, `rose3` trefoil moving shard, `7.2s` tides, `50s` timer |
| 5 | **Monochord Mastery** | Ornate 12-petal | Split lanes + 3 final ratios, `6.5s` peak tides (`1.5×`), drifting `+42°` axis, `rose4` quatrefoil shard, `45s` timer |

## Running Locally

Because the project uses native ES modules (`<script type="module">`), serve it over HTTP rather than opening `index.html` directly via `file://`.

```bash
npx serve .
```

Then open the reported `http://localhost:...` URL in your browser.

## Controls

| Input | Action |
| --- | --- |
| Drag a shard | Move the shard and its kaleidoscopic reflections (crosses & divides monochord strings) |
| Click / pull / swipe a string | Pluck or bow monochord strings with multi-harmonic wave physics |
| Drag outer-rim knob or `Z` / `X` (`[` / `]`) | Rotate & align symmetry axes |
| Mouse wheel / `Shift` + Wheel | Rotate selected shard / symmetry axes |
| `WASD` or Arrow keys | Move selected shard smoothly |
| `Tab` / `E` / `Q` | Cycle active shard selection |
| `1`–`6` or `Space` | Pluck monochord string directly / nearest to selected shard |
| `T` or **Flood/Ebb** button | Manually flip reversing tide current |
| `M` or **Sym** button | Cycle mirror symmetry (`4×`, `6×`, `8×`, `12×`) |
| `P` / `Esc` or **Pause** button | Pause / Resume game |
| `R` or **Restart** button | Restart current puzzle |
| `Enter` or **Next / Replay** | Advance to next level or replay after mastery |
| `L` / `H` (`I`) | Toggle ambient stained glass shimmer / diagnostics drawer |
