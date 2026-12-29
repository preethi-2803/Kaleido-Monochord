/**
 * Procedural stained glass rose window renderer.
 * Bakes the intricate static window geometry to an offscreen canvas on resize
 * so every animation frame remains lightweight and crisp on high-DPI displays.
 */

import { ROSE_GEOMETRY, THEME } from '../config.js';

const TWO_PI = Math.PI * 2;
const AMBIENT_PARTICLE_COUNT = 26;

/**
 * Generate a deterministic fixed pool of subtle drifting stained-glass dust motes.
 * Zero allocations during animation frames.
 */
function createAmbientParticles() {
  let state = 13379;
  const rand = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
  const palette = ['#ffe7a8', '#8adcf8', '#c8a8ff', '#ffd0d8', '#98f5d2'];
  const list = [];
  for (let i = 0; i < AMBIENT_PARTICLE_COUNT; i += 1) {
    list.push({
      baseAngle: rand() * TWO_PI,
      radiusNorm: 0.14 + rand() * 0.92,
      sizePx: 0.9 + rand() * 1.9,
      driftSpeed: 0.028 + rand() * 0.055,
      bobAmp: 0.015 + rand() * 0.032,
      bobSpeed: 0.45 + rand() * 0.85,
      twinkleSpeed: 0.7 + rand() * 1.4,
      phase: rand() * TWO_PI,
      baseAlpha: 0.16 + rand() * 0.24,
      color: palette[i % palette.length],
    });
  }
  return list;
}

export class RoseWindowRenderer {
  /**
   * @param {import('../assets/assets.js').AssetManager} assets
   */
  constructor(assets) {
    this.assets = assets;
    /** @type {HTMLCanvasElement | null} */
    this.cacheCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    this.cacheWidth = 0;
    this.cacheHeight = 0;
    this.cacheDpr = 1;
    /** @type {'calm' | 'simple' | 'ornate'} */
    this.layout = 'ornate';
    this.ambientParticles = createAmbientParticles();
  }

  /**
   * Set the rose window visual complexity preset ('calm', 'simple', or 'ornate').
   * @param {'calm' | 'simple' | 'ornate'} layout
   */
  setLayout(layout) {
    if (this.layout === layout) return;
    this.layout = layout;
    this.cacheWidth = 0; // Trigger clean rebake on next render
  }

  /**
   * Rebuild the cached rose window artwork when viewport size, DPR, or layout changes.
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} dpr
   * @param {'calm' | 'simple' | 'ornate'} [layout]
   */
  bake(bounds, dpr, layout = this.layout) {
    if (!this.cacheCanvas) return;

    this.layout = layout;
    this.cacheWidth = bounds.width;
    this.cacheHeight = bounds.height;
    this.cacheDpr = dpr;

    this.cacheCanvas.width = Math.max(1, Math.round(bounds.width * dpr));
    this.cacheCanvas.height = Math.max(1, Math.round(bounds.height * dpr));

    const ctx = this.cacheCanvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, bounds.width, bounds.height);

    this.drawBackdrop(ctx, bounds);
    this.drawStoneFrame(ctx, bounds);

    if (layout === 'calm') {
      // Minimal serene 6-petal stained glass layout for Level 1: Calm Symmetry
      this.drawSimpleBorderRing(ctx, bounds, 12);
      this.drawPetalRing(ctx, bounds, 6);
      this.drawDecorativeMonochordGuides(ctx, bounds);
      this.drawCentralOculus(ctx, bounds);
    } else if (layout === 'simple') {
      // Balanced intermediate layout for Level 2: Pythagorean Fifth
      this.drawSimpleBorderRing(ctx, bounds, 18);
      this.drawPetalRing(ctx, bounds, 8);
      this.drawMedallionRing(ctx, bounds);
      this.drawDecorativeMonochordGuides(ctx, bounds);
      this.drawCentralOculus(ctx, bounds);
    } else {
      // Full intricate 12-petal Gothic cathedral rose window
      this.drawOuterBorderRing(ctx, bounds);
      this.drawPetalRing(ctx, bounds, ROSE_GEOMETRY.petals);
      this.drawMedallionRing(ctx, bounds);
      this.drawInnerRosette(ctx, bounds);
      this.drawDecorativeMonochordGuides(ctx, bounds);
      this.drawCentralOculus(ctx, bounds);
    }

    this.drawGlassTextureOverlay(ctx, bounds);
    this.drawLeadRimFinish(ctx, bounds);
  }

  /**
   * Simpler serene border ring with softer sapphire/teal/amber alternation.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} count
   */
  drawSimpleBorderRing(ctx, bounds, count) {
    const { centerX, centerY, radius } = bounds;
    const step = TWO_PI / count;
    const rOuter = radius * ROSE_GEOMETRY.outerBorderOuterRatio;
    const rInner = radius * ROSE_GEOMETRY.outerBorderInnerRatio;
    const leadWidth = Math.max(1.4, radius * 0.0085);
    const calmPalette = ['sapphire', 'teal', 'emerald'];

    for (let i = 0; i < count; i += 1) {
      const a0 = i * step - Math.PI / 2;
      const a1 = a0 + step;
      const aMid = (a0 + a1) * 0.5;
      const tone = THEME.glass[calmPalette[i % calmPalette.length]];

      const gx = centerX + Math.cos(aMid) * ((rOuter + rInner) * 0.5);
      const gy = centerY + Math.sin(aMid) * ((rOuter + rInner) * 0.5);
      const grad = ctx.createRadialGradient(gx, gy, radius * 0.01, gx, gy, (rOuter - rInner) * 1.25);
      grad.addColorStop(0, tone.mid);
      grad.addColorStop(1, tone.deep);

      ctx.beginPath();
      ctx.arc(centerX, centerY, rOuter, a0, a1);
      ctx.arc(centerX, centerY, rInner, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = leadWidth;
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();
    }
  }

  /**
   * Render the cached rose window plus the optional subtle ambient light shimmer.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {{
   *   timeSeconds: number,
   *   dpr: number,
   *   lightEnabled: boolean,
   *   reducedMotion: boolean,
   *   pointer: import('../input/input.js').PointerState,
   * }} frame
   */
  render(ctx, bounds, frame) {
    if (
      this.cacheCanvas &&
      (this.cacheWidth !== bounds.width ||
        this.cacheHeight !== bounds.height ||
        this.cacheDpr !== frame.dpr)
    ) {
      this.bake(bounds, frame.dpr);
    }

    if (this.cacheCanvas) {
      ctx.drawImage(this.cacheCanvas, 0, 0, bounds.width, bounds.height);
    }

    if (frame.lightEnabled) {
      this.drawAmbientLight(
        ctx,
        bounds,
        frame.timeSeconds,
        frame.reducedMotion,
        frame.pointer,
        frame.harmonicEnergy ?? 0
      );
    }
  }

  /**
   * Cathedral stone background with subtle vignette and warm backlight halo.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawBackdrop(ctx, bounds) {
    const { width, height, centerX, centerY, radius } = bounds;

    // Base dark cathedral wall gradient
    const bgGrad = ctx.createRadialGradient(
      centerX,
      centerY,
      radius * 0.2,
      centerX,
      centerY,
      Math.max(width, height) * 0.78
    );
    bgGrad.addColorStop(0, '#181a2c');
    bgGrad.addColorStop(0.5, '#0d0f1a');
    bgGrad.addColorStop(1, THEME.obsidian);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle stone grain pattern
    const stoneTex = this.assets.getTexture('stoneGrain');
    if (stoneTex) {
      const pattern = ctx.createPattern(stoneTex, 'repeat');
      if (pattern) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    }

    // Soft architectural masonry lines radiating subtly around the window
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1;
    const archR = radius * ROSE_GEOMETRY.outerStoneRatio * 1.12;
    ctx.beginPath();
    ctx.arc(centerX, centerY, archR, 0, TWO_PI);
    ctx.stroke();

    // Subtle outer pointed arch suggestion (purely atmospheric)
    const archTop = centerY - radius * 1.24;
    ctx.beginPath();
    ctx.moveTo(centerX - radius * 1.18, height);
    ctx.lineTo(centerX - radius * 1.18, centerY);
    ctx.quadraticCurveTo(centerX - radius * 1.12, archTop + radius * 0.16, centerX, archTop);
    ctx.quadraticCurveTo(centerX + radius * 1.12, archTop + radius * 0.16, centerX + radius * 1.18, centerY);
    ctx.lineTo(centerX + radius * 1.18, height);
    ctx.stroke();
    ctx.restore();

    // Ambient colored glow cast behind the rose window onto the stone
    const halo = ctx.createRadialGradient(
      centerX,
      centerY,
      radius * 0.65,
      centerX,
      centerY,
      radius * 1.48
    );
    halo.addColorStop(0, 'rgba(94, 143, 255, 0.16)');
    halo.addColorStop(0.45, 'rgba(148, 86, 198, 0.08)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    // Subtle complementary sapphire/rose wall bounce pools framing the window
    const leftPool = ctx.createRadialGradient(
      centerX - radius * 0.85, centerY - radius * 0.25, 0,
      centerX - radius * 0.85, centerY - radius * 0.25, radius * 0.72
    );
    leftPool.addColorStop(0, 'rgba(64, 165, 232, 0.09)');
    leftPool.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = leftPool;
    ctx.fillRect(0, 0, width, height);

    const rightPool = ctx.createRadialGradient(
      centerX + radius * 0.85, centerY + radius * 0.25, 0,
      centerX + radius * 0.85, centerY + radius * 0.25, radius * 0.72
    );
    rightPool.addColorStop(0, 'rgba(232, 132, 94, 0.08)');
    rightPool.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rightPool;
    ctx.fillRect(0, 0, width, height);
  }

  /**
   * Carved circular stone frame encircling the stained glass rose window.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawStoneFrame(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const stoneOuter = radius * ROSE_GEOMETRY.outerStoneRatio;
    const rimRadius = radius * ROSE_GEOMETRY.outerRimRatio;

    ctx.save();

    // Drop shadow behind outer masonry wheel
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = Math.max(12, radius * 0.09);
    const frameGrad = ctx.createLinearGradient(
      centerX - stoneOuter,
      centerY - stoneOuter,
      centerX + stoneOuter,
      centerY + stoneOuter
    );
    frameGrad.addColorStop(0, THEME.stoneHighlight);
    frameGrad.addColorStop(0.45, THEME.stoneMid);
    frameGrad.addColorStop(1, THEME.stoneOuter);

    ctx.fillStyle = frameGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, stoneOuter, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    // Decorative carved stone bosses around the frame
    const bossCount = ROSE_GEOMETRY.outerBorderSegments;
    const bossRingR = (stoneOuter + rimRadius) * 0.5;
    const bossR = Math.max(1.5, radius * 0.011);
    for (let i = 0; i < bossCount; i += 1) {
      const a = (i / bossCount) * TWO_PI - Math.PI / 2;
      const bx = centerX + Math.cos(a) * bossRingR;
      const by = centerY + Math.sin(a) * bossRingR;
      ctx.fillStyle = 'rgba(215, 200, 170, 0.14)';
      ctx.beginPath();
      ctx.arc(bx, by, bossR, 0, TWO_PI);
      ctx.fill();
    }

    // Recessed dark aperture behind all glass
    ctx.fillStyle = THEME.leadCame;
    ctx.beginPath();
    ctx.arc(centerX, centerY, rimRadius, 0, TWO_PI);
    ctx.fill();

    // Subtle warm cathedral light bevel kissing the inner carved stone lip
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, rimRadius + Math.max(1.5, radius * 0.008), 0, TWO_PI);
    ctx.lineWidth = Math.max(1, radius * 0.0045);
    ctx.strokeStyle = 'rgba(242, 214, 152, 0.16)';
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Outer ring of 24 jewel-toned border glass facets.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawOuterBorderRing(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const count = ROSE_GEOMETRY.outerBorderSegments;
    const step = TWO_PI / count;
    const rOuter = radius * ROSE_GEOMETRY.outerBorderOuterRatio;
    const rInner = radius * ROSE_GEOMETRY.outerBorderInnerRatio;
    const leadWidth = Math.max(1.4, radius * 0.0085);

    for (let i = 0; i < count; i += 1) {
      const a0 = i * step - Math.PI / 2;
      const a1 = a0 + step;
      const aMid = (a0 + a1) * 0.5;
      const colorName = THEME.petalOrder[i % THEME.petalOrder.length];
      const tone = THEME.glass[colorName];

      const gx = centerX + Math.cos(aMid) * ((rOuter + rInner) * 0.5);
      const gy = centerY + Math.sin(aMid) * ((rOuter + rInner) * 0.5);
      const grad = ctx.createRadialGradient(gx, gy, radius * 0.005, gx, gy, (rOuter - rInner) * 1.15);
      grad.addColorStop(0, tone.core);
      grad.addColorStop(0.55, tone.mid);
      grad.addColorStop(1, tone.deep);

      ctx.beginPath();
      ctx.arc(centerX, centerY, rOuter, a0, a1);
      ctx.arc(centerX, centerY, rInner, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.lineWidth = leadWidth;
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Tiny inner diamond jewel dot
      const dotR = Math.max(1.5, radius * 0.014);
      ctx.beginPath();
      ctx.arc(gx, gy, dotR, 0, TWO_PI);
      ctx.fillStyle = 'rgba(255, 245, 220, 0.24)';
      ctx.fill();
      ctx.lineWidth = Math.max(0.8, leadWidth * 0.6);
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();
    }
  }

  /**
   * Primary ring of pointed Gothic trefoil petals (supports configurable calm/simple/ornate count).
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} [petalCount]
   */
  drawPetalRing(ctx, bounds, petalCount = ROSE_GEOMETRY.petals) {
    const { centerX, centerY, radius } = bounds;
    const count = petalCount;
    const step = TWO_PI / count;
    const rOuter = radius * ROSE_GEOMETRY.petalOuterRatio;
    const rInner = radius * ROSE_GEOMETRY.petalInnerRatio;
    const leadWidth = Math.max(1.8, radius * 0.012);

    // Interstitial dark-blue & violet spandrel glass between petals
    const spandrelOuter = radius * ROSE_GEOMETRY.outerBorderInnerRatio;
    ctx.beginPath();
    ctx.arc(centerX, centerY, spandrelOuter, 0, TWO_PI);
    ctx.arc(centerX, centerY, rInner * 0.94, 0, TWO_PI, true);
    ctx.fillStyle = '#121830';
    ctx.fill();

    for (let i = 0; i < count; i += 1) {
      const aMid = i * step - Math.PI / 2;
      const colorName = THEME.petalOrder[i % THEME.petalOrder.length];
      const tone = THEME.glass[colorName];
      const altColorName = THEME.petalOrder[(i + 2) % THEME.petalOrder.length];
      const altTone = THEME.glass[altColorName];

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(aMid);

      const halfAngleBase = Math.min(0.28, step * 0.42);
      const halfAngleBelly = Math.min(0.30, step * 0.45);
      const halfWidthBase = Math.sin(halfAngleBase) * rInner * 0.92;
      const halfWidthBelly = Math.sin(halfAngleBelly) * rOuter * 0.84;
      const yMid = (rInner + rOuter) * 0.52;

      // Pointed Gothic lancet petal silhouette
      const buildPetalPath = () => {
        ctx.beginPath();
        ctx.moveTo(0, rOuter);
        ctx.bezierCurveTo(
          halfWidthBelly,
          rOuter * 0.93,
          halfWidthBelly * 1.04,
          yMid * 0.98,
          halfWidthBase,
          rInner
        );
        ctx.quadraticCurveTo(0, rInner * 0.92, -halfWidthBase, rInner);
        ctx.bezierCurveTo(
          -halfWidthBelly * 1.04,
          yMid * 0.98,
          -halfWidthBelly,
          rOuter * 0.93,
          0,
          rOuter
        );
        ctx.closePath();
      };

      const petalGrad = ctx.createRadialGradient(
        0,
        yMid * 1.03,
        radius * 0.01,
        0,
        yMid,
        (rOuter - rInner) * 0.92
      );
      petalGrad.addColorStop(0, tone.core);
      petalGrad.addColorStop(0.45, tone.mid);
      petalGrad.addColorStop(1, tone.deep);

      buildPetalPath();
      ctx.fillStyle = petalGrad;
      ctx.fill();
      ctx.lineWidth = leadWidth;
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Inner jewel trefoil foil inside each petal
      const crownY = rOuter * 0.86;
      const foilR = Math.max(3, radius * 0.044);
      const foilGrad = ctx.createRadialGradient(0, crownY, foilR * 0.1, 0, crownY, foilR);
      foilGrad.addColorStop(0, '#fff3cf');
      foilGrad.addColorStop(0.45, altTone.core);
      foilGrad.addColorStop(1, altTone.deep);

      ctx.beginPath();
      ctx.arc(0, crownY, foilR, 0, TWO_PI);
      ctx.fillStyle = foilGrad;
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, leadWidth * 0.72);
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Center vertical mullion rib splitting each petal symmetrically
      ctx.beginPath();
      ctx.moveTo(0, rInner * 0.95);
      ctx.lineTo(0, crownY - foilR);
      ctx.lineWidth = Math.max(1.1, leadWidth * 0.55);
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Two symmetrical upper cusp arcs
      ctx.beginPath();
      ctx.moveTo(0, crownY - foilR);
      ctx.quadraticCurveTo(halfWidthBelly * 0.55, yMid * 0.96, halfWidthBase * 0.78, rInner * 1.05);
      ctx.moveTo(0, crownY - foilR);
      ctx.quadraticCurveTo(-halfWidthBelly * 0.55, yMid * 0.96, -halfWidthBase * 0.78, rInner * 1.05);
      ctx.stroke();

      // Subtle inner specular highlight along top edge of petal
      ctx.beginPath();
      ctx.moveTo(-halfWidthBelly * 0.25, rOuter * 0.95);
      ctx.quadraticCurveTo(0, rOuter * 0.985, halfWidthBelly * 0.25, rOuter * 0.95);
      ctx.lineWidth = Math.max(0.8, radius * 0.003);
      ctx.strokeStyle = 'rgba(255, 248, 224, 0.42)';
      ctx.stroke();

      // Delicate side bevel sheen catching cathedral backlighting
      ctx.beginPath();
      ctx.moveTo(halfWidthBelly * 0.88, rOuter * 0.89);
      ctx.quadraticCurveTo(halfWidthBelly * 0.92, yMid * 0.98, halfWidthBase * 0.86, rInner * 1.06);
      ctx.lineWidth = Math.max(0.7, radius * 0.0024);
      ctx.strokeStyle = 'rgba(255, 245, 214, 0.18)';
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Intermediate ring of 12 circular medallions.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawMedallionRing(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const count = ROSE_GEOMETRY.petals;
    const step = TWO_PI / count;
    const ringR = radius * ROSE_GEOMETRY.medallionRingRatio;
    const medR = radius * ROSE_GEOMETRY.medallionRadiusRatio;
    const leadWidth = Math.max(1.5, radius * 0.0095);

    // Backing ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, ringR + medR * 1.15, 0, TWO_PI);
    ctx.arc(centerX, centerY, ringR - medR * 1.15, 0, TWO_PI, true);
    ctx.fillStyle = '#0e1120';
    ctx.fill();

    for (let i = 0; i < count; i += 1) {
      // Offset by half-step so medallions sit visually between the outer petals
      const a = (i + 0.5) * step - Math.PI / 2;
      const mx = centerX + Math.cos(a) * ringR;
      const my = centerY + Math.sin(a) * ringR;
      const colorName = THEME.petalOrder[(i + 3) % THEME.petalOrder.length];
      const tone = THEME.glass[colorName];

      const grad = ctx.createRadialGradient(mx, my, medR * 0.1, mx, my, medR);
      grad.addColorStop(0, '#fff4d6');
      grad.addColorStop(0.32, tone.core);
      grad.addColorStop(0.75, tone.mid);
      grad.addColorStop(1, tone.deep);

      ctx.beginPath();
      ctx.arc(mx, my, medR, 0, TWO_PI);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = leadWidth;
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Tiny inner star/crosshair came inside each medallion
      ctx.beginPath();
      ctx.arc(mx, my, medR * 0.42, 0, TWO_PI);
      ctx.lineWidth = Math.max(0.9, leadWidth * 0.55);
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();
    }
  }

  /**
   * Inner kaleidoscopic rosette of 12 radiating diamond/kite panes.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawInnerRosette(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const count = ROSE_GEOMETRY.petals;
    const step = TWO_PI / count;
    const rOuter = radius * ROSE_GEOMETRY.innerRosetteOuterRatio;
    const rInner = radius * ROSE_GEOMETRY.innerRosetteInnerRatio;
    const leadWidth = Math.max(1.4, radius * 0.0085);

    for (let i = 0; i < count; i += 1) {
      const a0 = i * step - Math.PI / 2;
      const a1 = a0 + step;
      const aMid = (a0 + a1) * 0.5;
      const colorName = THEME.petalOrder[(i + 1) % THEME.petalOrder.length];
      const tone = THEME.glass[colorName];

      const pInner = { x: centerX + Math.cos(aMid) * rInner, y: centerY + Math.sin(aMid) * rInner };
      const pLeft = { x: centerX + Math.cos(a0) * ((rInner + rOuter) * 0.54), y: centerY + Math.sin(a0) * ((rInner + rOuter) * 0.54) };
      const pOuter = { x: centerX + Math.cos(aMid) * rOuter, y: centerY + Math.sin(aMid) * rOuter };
      const pRight = { x: centerX + Math.cos(a1) * ((rInner + rOuter) * 0.54), y: centerY + Math.sin(a1) * ((rInner + rOuter) * 0.54) };

      const grad = ctx.createLinearGradient(pInner.x, pInner.y, pOuter.x, pOuter.y);
      grad.addColorStop(0, tone.core);
      grad.addColorStop(0.55, tone.mid);
      grad.addColorStop(1, tone.deep);

      ctx.beginPath();
      ctx.moveTo(pInner.x, pInner.y);
      ctx.lineTo(pLeft.x, pLeft.y);
      ctx.lineTo(pOuter.x, pOuter.y);
      ctx.lineTo(pRight.x, pRight.y);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = leadWidth;
      ctx.strokeStyle = THEME.leadCame;
      ctx.stroke();

      // Secondary amber/teal triangular wedges filling both outer corners symmetrically
      const gapTone = i % 2 === 0 ? THEME.glass.amber : THEME.glass.teal;
      const corners = [
        { side: pLeft, angle: a0 },
        { side: pRight, angle: a1 },
      ];
      for (const { side, angle } of corners) {
        const cornerX = centerX + Math.cos(angle) * rOuter;
        const cornerY = centerY + Math.sin(angle) * rOuter;
        const gapGrad = ctx.createRadialGradient(
          centerX + Math.cos(angle) * (rOuter * 0.85),
          centerY + Math.sin(angle) * (rOuter * 0.85),
          1,
          centerX + Math.cos(angle) * (rOuter * 0.85),
          centerY + Math.sin(angle) * (rOuter * 0.85),
          radius * 0.08
        );
        gapGrad.addColorStop(0, gapTone.core);
        gapGrad.addColorStop(1, gapTone.deep);

        ctx.beginPath();
        ctx.moveTo(side.x, side.y);
        ctx.lineTo(pOuter.x, pOuter.y);
        ctx.lineTo(cornerX, cornerY);
        ctx.closePath();
        ctx.fillStyle = gapGrad;
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  /**
   * Subtle decorative hairline brass arcs evoking the "Monochord" motif.
   * Purely visual framing — no interactive/gameplay strings yet.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawDecorativeMonochordGuides(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;

    ctx.save();
    ctx.strokeStyle = THEME.brassHairline;
    ctx.lineWidth = Math.max(0.75, radius * 0.0028);

    const ringRatios = [
      ROSE_GEOMETRY.outerBorderInnerRatio,
      ROSE_GEOMETRY.petalInnerRatio,
      ROSE_GEOMETRY.innerRosetteOuterRatio,
    ];

    for (const ratio of ringRatios) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * ratio, 0, TWO_PI);
      ctx.stroke();
    }

    // Horizontal decorative hairline reference across outer stone edge ticks
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * TWO_PI;
      const r0 = radius * ROSE_GEOMETRY.outerBorderOuterRatio;
      const r1 = radius * ROSE_GEOMETRY.outerRimRatio;
      ctx.beginPath();
      ctx.moveTo(centerX + Math.cos(a) * r0, centerY + Math.sin(a) * r0);
      ctx.lineTo(centerX + Math.cos(a) * r1, centerY + Math.sin(a) * r1);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Radiant central amber-gold oculus medallion.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawCentralOculus(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const outerR = radius * ROSE_GEOMETRY.oculusOuterRatio;
    const innerR = radius * ROSE_GEOMETRY.oculusInnerRatio;
    const leadWidth = Math.max(1.8, radius * 0.011);

    // Outer deep ruby collar
    const collarGrad = ctx.createRadialGradient(centerX, centerY, innerR, centerX, centerY, outerR);
    collarGrad.addColorStop(0, THEME.glass.ruby.core);
    collarGrad.addColorStop(0.65, THEME.glass.ruby.mid);
    collarGrad.addColorStop(1, THEME.glass.ruby.deep);

    ctx.beginPath();
    ctx.arc(centerX, centerY, outerR, 0, TWO_PI);
    ctx.fillStyle = collarGrad;
    ctx.fill();
    ctx.lineWidth = leadWidth;
    ctx.strokeStyle = THEME.leadCame;
    ctx.stroke();

    // Inner luminous amber sun core
    const coreGrad = ctx.createRadialGradient(
      centerX - innerR * 0.18,
      centerY - innerR * 0.2,
      innerR * 0.06,
      centerX,
      centerY,
      innerR
    );
    coreGrad.addColorStop(0, '#fff9e6');
    coreGrad.addColorStop(0.35, THEME.glass.amber.core);
    coreGrad.addColorStop(0.75, THEME.glass.amber.mid);
    coreGrad.addColorStop(1, THEME.glass.amber.deep);

    ctx.beginPath();
    ctx.arc(centerX, centerY, innerR, 0, TWO_PI);
    ctx.fillStyle = coreGrad;
    ctx.fill();
    ctx.lineWidth = leadWidth * 0.9;
    ctx.strokeStyle = THEME.leadCame;
    ctx.stroke();

    // Delicate 6-point compass motif inside the oculus
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.56)';
    ctx.lineWidth = Math.max(0.8, radius * 0.003);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * TWO_PI;
      ctx.beginPath();
      ctx.moveTo(centerX + Math.cos(a) * (innerR * 0.22), centerY + Math.sin(a) * (innerR * 0.22));
      ctx.lineTo(centerX + Math.cos(a) * (innerR * 0.88), centerY + Math.sin(a) * (innerR * 0.88));
      ctx.stroke();
    }
    // Inner golden filigree ring & upper specular glass crescent
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerR * 0.54, 0, TWO_PI);
    ctx.strokeStyle = 'rgba(255, 236, 178, 0.42)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, innerR * 0.78, Math.PI * 1.12, Math.PI * 1.72);
    ctx.lineWidth = Math.max(1.1, radius * 0.0046);
    ctx.strokeStyle = 'rgba(255, 252, 238, 0.45)';
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Apply subtle mottled cathedral glass texture + recessed inner shadow bevel
   * strictly clipped to the rose circle.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawGlassTextureOverlay(ctx, bounds) {
    const glassTex = this.assets.getTexture('glassGrain');
    const clipR = bounds.radius * ROSE_GEOMETRY.outerBorderOuterRatio;

    ctx.save();
    ctx.beginPath();
    ctx.arc(bounds.centerX, bounds.centerY, clipR, 0, TWO_PI);
    ctx.clip();

    if (glassTex) {
      const pattern = ctx.createPattern(glassTex, 'repeat');
      if (pattern) {
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = 0.58;
        ctx.fillStyle = pattern;
        ctx.fillRect(
          bounds.centerX - bounds.radius,
          bounds.centerY - bounds.radius,
          bounds.radius * 2,
          bounds.radius * 2
        );
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
    }

    // Recessed perimeter vignette lending rich domed glass depth across all layouts
    const depthVignette = ctx.createRadialGradient(
      bounds.centerX,
      bounds.centerY,
      clipR * 0.58,
      bounds.centerX,
      bounds.centerY,
      clipR
    );
    depthVignette.addColorStop(0, 'rgba(255, 248, 224, 0.04)');
    depthVignette.addColorStop(0.75, 'rgba(0, 0, 0, 0)');
    depthVignette.addColorStop(1, 'rgba(6, 8, 16, 0.34)');
    ctx.fillStyle = depthVignette;
    ctx.fillRect(
      bounds.centerX - bounds.radius,
      bounds.centerY - bounds.radius,
      bounds.radius * 2,
      bounds.radius * 2
    );

    ctx.restore();
  }

  /**
   * Final dark lead perimeter ring & metallic bevel to anchor the window in the stone frame.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawLeadRimFinish(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const rimRadius = radius * ROSE_GEOMETRY.outerRimRatio;
    const borderOuter = radius * ROSE_GEOMETRY.outerBorderOuterRatio;

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, rimRadius, 0, TWO_PI);
    ctx.lineWidth = Math.max(2.5, radius * 0.015);
    ctx.strokeStyle = THEME.leadCame;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, borderOuter, 0, TWO_PI);
    ctx.lineWidth = Math.max(1.2, radius * 0.006);
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.16)';
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Gentle additive light shimmer & pointer-following cathedral glow.
   * Respects `prefers-reduced-motion` by holding still unless pointer moves.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} timeSeconds
   * @param {boolean} reducedMotion
   * @param {import('../input/input.js').PointerState} pointer
   */
  drawAmbientLight(ctx, bounds, timeSeconds, reducedMotion, pointer, harmonicEnergy = 0) {
    const { centerX, centerY, radius } = bounds;
    const glassRadius = radius * ROSE_GEOMETRY.outerBorderOuterRatio;
    const energy = Math.min(1, Math.max(0, harmonicEnergy));

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, glassRadius, 0, TWO_PI);
    ctx.clip();
    ctx.globalCompositeOperation = 'screen';

    // Breathing cathedral sunlight across central oculus, blooming with harmonic energy
    const pulse = (reducedMotion ? 0.18 : 0.16 + Math.sin(timeSeconds * 0.75) * 0.05) + energy * 0.22;
    const centerGlow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * (0.62 + energy * 0.22));
    centerGlow.addColorStop(0, `rgba(255, 228, 162, ${pulse.toFixed(3)})`);
    centerGlow.addColorStop(0.5, `rgba(110, 165, 255, ${(pulse * 0.38).toFixed(3)})`);
    centerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = centerGlow;
    ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

    // Subtle dual-drifting stained glass caustic beams
    if (!reducedMotion) {
      const driftAngle = timeSeconds * 0.14;
      const beamX = centerX + Math.cos(driftAngle) * radius * 0.28;
      const beamY = centerY + Math.sin(driftAngle * 0.8) * radius * 0.24;
      const beamGrad = ctx.createRadialGradient(beamX, beamY, 0, beamX, beamY, radius * 0.65);
      beamGrad.addColorStop(0, `rgba(255, 240, 210, ${(0.09 + energy * 0.08).toFixed(3)})`);
      beamGrad.addColorStop(0.6, `rgba(130, 185, 255, ${(0.04 + energy * 0.05).toFixed(3)})`);
      beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

      // Counter-drifting cool sapphire caustic reflection
      const caustX = centerX - Math.cos(driftAngle * 1.1) * radius * 0.32;
      const caustY = centerY + Math.cos(driftAngle * 0.65) * radius * 0.26;
      const caustGrad = ctx.createRadialGradient(caustX, caustY, 0, caustX, caustY, radius * 0.48);
      caustGrad.addColorStop(0, `rgba(120, 224, 245, ${(0.06 + energy * 0.09).toFixed(3)})`);
      caustGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = caustGrad;
      ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

      // Slowly rotating subtle stained-glass light shafts (god rays)
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(timeSeconds * 0.032);
      const rayAlpha = 0.032 + energy * 0.042;
      ctx.fillStyle = `rgba(255, 242, 206, ${rayAlpha.toFixed(3)})`;
      for (let i = 0; i < 4; i += 1) {
        const a = (i / 4) * TWO_PI;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.09) * glassRadius, Math.sin(a - 0.09) * glassRadius);
        ctx.lineTo(Math.cos(a + 0.09) * glassRadius, Math.sin(a + 0.09) * glassRadius);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Soft pointer-reactive glass illumination (purely atmospheric hover light)
    if (pointer.inside) {
      const pGlow = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        radius * 0.36
      );
      const strength = pointer.primaryDown ? 0.26 : 0.16;
      pGlow.addColorStop(0, `rgba(255, 244, 210, ${strength})`);
      pGlow.addColorStop(0.45, `rgba(145, 195, 255, ${(strength * 0.42).toFixed(3)})`);
      pGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pGlow;
      ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
    }

    ctx.restore();

    // Subtle drifting background stained-glass dust motes across the window
    this.drawAmbientParticles(ctx, bounds, timeSeconds, reducedMotion, energy);
  }

  /**
   * Render a fixed pool of gentle floating cathedral light/dust motes.
   * Calm & atmospheric, reacting softly to harmonic string energy.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} timeSeconds
   * @param {boolean} reducedMotion
   * @param {number} harmonicEnergy
   */
  drawAmbientParticles(ctx, bounds, timeSeconds, reducedMotion, harmonicEnergy = 0) {
    const { centerX, centerY, radius } = bounds;
    const t = reducedMotion ? 0 : timeSeconds;
    const energyBoost = Math.min(1, Math.max(0, harmonicEnergy)) * 0.24;

    ctx.save();
    for (const p of this.ambientParticles) {
      const angle = p.baseAngle + t * p.driftSpeed;
      const dist = radius * (p.radiusNorm + (reducedMotion ? 0 : Math.sin(t * p.bobSpeed + p.phase) * p.bobAmp));
      const x = centerX + Math.cos(angle) * dist;
      const y = centerY + Math.sin(angle) * dist;
      const twinkle = reducedMotion ? 0.65 : 0.55 + 0.45 * Math.sin(t * p.twinkleSpeed + p.phase);
      const alpha = Math.min(0.68, (p.baseAlpha + energyBoost) * twinkle);
      const r = p.sizePx * (1 + energyBoost * 0.6);

      // Soft halo around each mote
      ctx.globalAlpha = alpha * 0.35;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.5, 0, TWO_PI);
      ctx.fill();

      // Crisp luminous core
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();
  }

  destroy() {
    this.cacheCanvas = null;
  }
}
