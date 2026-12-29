/**
 * Foreground game scene renderer for Kaleido Monochord.
 * Draws the geometric symmetry guides, interactive monochord strings with brass
 * bridges, and movable stained-glass shards with N-fold kaleidoscopic reflections.
 */

import { ROSE_GEOMETRY, THEME } from '../config.js';
import {
  getChordHalfSpan,
  getShardSymmetryCopies,
  normalizedToCanvas,
} from '../physics/physics.js';

const TWO_PI = Math.PI * 2;
const STRING_SEGMENTS = 36;

export class SceneRenderer {
  /**
   * Render the full interactive foreground over the stained glass rose window.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {{ reducedMotion: boolean }} options
   */
  render(ctx, physics, options) {
    const { bounds } = physics;
    if (bounds.radius <= 0) return;

    ctx.save();
    this.drawReadabilityScrim(ctx, bounds);
    this.drawSymmetryGuides(ctx, bounds, physics.symmetryOrder);
    this.drawMonochordStrings(ctx, physics, options.reducedMotion);
    this.drawSymmetryShards(ctx, physics);
    ctx.restore();
  }

  /**
   * Very soft radial dimming wash inside the rose glass so strings and shards
   * read crisply without obscuring the stained glass pattern beneath.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   */
  drawReadabilityScrim(ctx, bounds) {
    const { centerX, centerY, radius } = bounds;
    const scrimR = radius * ROSE_GEOMETRY.outerBorderOuterRatio;

    const grad = ctx.createRadialGradient(centerX, centerY, radius * 0.08, centerX, centerY, scrimR);
    grad.addColorStop(0, 'rgba(6, 8, 16, 0.34)');
    grad.addColorStop(0.65, 'rgba(8, 10, 20, 0.24)');
    grad.addColorStop(1, 'rgba(8, 10, 20, 0.14)');

    ctx.beginPath();
    ctx.arc(centerX, centerY, scrimR, 0, TWO_PI);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  /**
   * Crisp geometric symmetry axes and shard boundary ring.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} symmetryOrder
   */
  drawSymmetryGuides(ctx, bounds, symmetryOrder) {
    const { centerX, centerY, radius } = bounds;
    const guideR = radius * ROSE_GEOMETRY.shardBoundaryRatio;

    ctx.save();

    // Subtle dashed radial axes matching current kaleidoscopic symmetry
    ctx.strokeStyle = THEME.symmetryAxis;
    ctx.lineWidth = Math.max(0.75, radius * 0.0028);
    ctx.setLineDash([4, 6]);

    const step = TWO_PI / symmetryOrder;
    for (let i = 0; i < symmetryOrder; i += 1) {
      const a = i * step - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(centerX + Math.cos(a) * guideR, centerY + Math.sin(a) * guideR);
      ctx.stroke();
    }

    // Subtle boundary circle indicating the shard movement arena
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(230, 194, 120, 0.22)';
    ctx.lineWidth = Math.max(0.9, radius * 0.003);
    ctx.beginPath();
    ctx.arc(centerX, centerY, guideR, 0, TWO_PI);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Render all six horizontal monochord strings, their vibrations, glow, and brass bridges.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {boolean} reducedMotion
   */
  drawMonochordStrings(ctx, physics, reducedMotion) {
    const { bounds, strings } = physics;
    const { centerX, centerY, radius } = bounds;

    for (const str of strings) {
      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      if (xHalfRatio <= 0.05) continue;

      const xStart = centerX - xHalfRatio * radius;
      const xEnd = centerX + xHalfRatio * radius;
      const yBase = centerY + str.yRatio * radius;
      const spanPx = xEnd - xStart;
      const tone = THEME.glass[str.colorKey] ?? THEME.glass.amber;

      const isActive = str.amplitude > 0.0005 || Math.abs(str.dragOffsetY) > 0.0005;
      const vibOffsetPx = reducedMotion
        ? 0
        : str.amplitude * radius * Math.sin(str.phase);
      const dragPx = str.dragOffsetY * radius;

      // Build smooth curved path for standing wave or drag pull
      const buildStringPath = () => {
        ctx.beginPath();
        for (let i = 0; i <= STRING_SEGMENTS; i += 1) {
          const t = i / STRING_SEGMENTS;
          const x = xStart + spanPx * t;
          const envelope = Math.sin(Math.PI * t);
          const waveY = vibOffsetPx * envelope;
          const bendY = dragPx * envelope;
          const y = yBase + waveY + bendY;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      };

      ctx.save();

      // Resonance glow halo behind vibrating or hovered string
      if (isActive || str.hovered || str.glow > 0.01) {
        const glowStrength = Math.max(str.glow, str.hovered ? 0.35 : 0);
        buildStringPath();
        ctx.strokeStyle = tone.core;
        ctx.globalAlpha = 0.25 + glowStrength * 0.45;
        ctx.lineWidth = Math.max(5, radius * (0.018 + glowStrength * 0.018));
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Subtle dark backing stroke for crisp contrast over bright stained glass
      buildStringPath();
      ctx.strokeStyle = 'rgba(7, 8, 14, 0.78)';
      ctx.lineWidth = Math.max(3.2, radius * 0.0105);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Core metallic/luminous monochord string
      buildStringPath();
      ctx.strokeStyle = isActive || str.hovered ? '#fff7e0' : tone.core;
      ctx.lineWidth = Math.max(1.5, radius * (str.hovered || isActive ? 0.0058 : 0.0044));
      ctx.stroke();

      // Secondary brass filament sheen when calm
      if (!isActive && !str.hovered) {
        ctx.strokeStyle = 'rgba(255, 244, 214, 0.45)';
        ctx.lineWidth = Math.max(0.7, radius * 0.0018);
        ctx.stroke();
      }

      // Brass tuning pegs / bridges anchoring both ends of the string
      const pegR = Math.max(3.2, radius * 0.0145);
      const ends = [xStart, xEnd];
      for (const px of ends) {
        const pegGrad = ctx.createRadialGradient(px - pegR * 0.25, yBase - pegR * 0.25, pegR * 0.1, px, yBase, pegR);
        pegGrad.addColorStop(0, '#fff2cb');
        pegGrad.addColorStop(0.55, THEME.brass);
        pegGrad.addColorStop(1, THEME.brassDark);

        ctx.beginPath();
        ctx.arc(px, yBase, pegR, 0, TWO_PI);
        ctx.fillStyle = pegGrad;
        ctx.fill();
        ctx.lineWidth = Math.max(1, radius * 0.0038);
        ctx.strokeStyle = THEME.leadCame;
        ctx.stroke();
      }

      // Discreet key hint label (1..6) on the left inner rim
      if (radius >= 95) {
        const fontSize = Math.max(9, Math.round(radius * 0.036));
        ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = str.hovered || isActive
          ? 'rgba(255, 244, 210, 0.92)'
          : 'rgba(235, 224, 198, 0.56)';
        ctx.fillText(str.key, xStart - pegR * 1.45, yBase);
      }

      ctx.restore();
    }
  }

  /**
   * Render movable symmetry shards and their N-fold kaleidoscopic mirror reflections.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawSymmetryShards(ctx, physics) {
    const { bounds, shards, symmetryOrder, selectedShardIndex } = physics;

    // 1. First pass: subtle geometric mandala polygon connecting selected shard mirrors
    const selected = shards[selectedShardIndex];
    if (selected) {
      const copies = getShardSymmetryCopies(selected, symmetryOrder);
      ctx.save();
      ctx.beginPath();
      copies.forEach((copy, idx) => {
        const pt = normalizedToCanvas(copy.xRatio, copy.yRatio, bounds);
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(242, 214, 148, 0.22)';
      ctx.lineWidth = Math.max(0.9, bounds.radius * 0.003);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Second pass: all symmetrical mirror reflections (behind primary interactive shards)
    shards.forEach((shard, shardIdx) => {
      const copies = getShardSymmetryCopies(shard, symmetryOrder);
      const isSelected = shardIdx === selectedShardIndex;
      for (const copy of copies) {
        if (copy.isPrimary) continue;
        const pos = normalizedToCanvas(copy.xRatio, copy.yRatio, bounds);
        this.drawShardFacet(ctx, pos.x, pos.y, shard.sizeRatio * bounds.radius, copy.rotation, shard.colorKey, {
          isPrimary: false,
          isSelected,
          isHovered: false,
          isDragging: false,
        });
      }
    });

    // 3. Third pass: primary movable control shards (crisp & prominent)
    shards.forEach((shard, shardIdx) => {
      const pos = normalizedToCanvas(shard.xRatio, shard.yRatio, bounds);
      const isSelected = shardIdx === selectedShardIndex;
      this.drawShardFacet(ctx, pos.x, pos.y, shard.sizeRatio * bounds.radius, shard.rotation, shard.colorKey, {
        isPrimary: true,
        isSelected,
        isHovered: shard.hovered,
        isDragging: shard.dragging,
      });
    });
  }

  /**
   * Draw an individual faceted diamond/prism stained-glass shard.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @param {number} sizePx
   * @param {number} rotation
   * @param {string} colorKey
   * @param {{ isPrimary: boolean, isSelected: boolean, isHovered: boolean, isDragging: boolean }} flags
   */
  drawShardFacet(ctx, x, y, sizePx, rotation, colorKey, flags) {
    const tone = THEME.glass[colorKey] ?? THEME.glass.amber;
    const h = sizePx * 1.18;
    const w = sizePx * 0.72;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    if (!flags.isPrimary) {
      ctx.globalAlpha = flags.isSelected ? 0.62 : 0.44;
    }

    // Subtle selection halo ring for the active control shard
    if (flags.isPrimary && (flags.isSelected || flags.isHovered || flags.isDragging)) {
      ctx.save();
      const ringR = sizePx * (flags.isDragging ? 1.48 : 1.34);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, TWO_PI);
      ctx.strokeStyle = flags.isDragging
        ? 'rgba(255, 238, 186, 0.92)'
        : flags.isSelected
          ? 'rgba(235, 200, 122, 0.76)'
          : 'rgba(255, 248, 224, 0.48)';
      ctx.lineWidth = Math.max(1.2, sizePx * 0.065);
      ctx.stroke();
      ctx.restore();
    }

    // Outer shadow behind primary shards so they float clearly above the strings
    if (flags.isPrimary) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
      ctx.shadowBlur = Math.max(8, sizePx * 0.35);
    }

    const grad = ctx.createLinearGradient(0, -h, 0, h);
    grad.addColorStop(0, '#fff7e2');
    grad.addColorStop(0.28, tone.core);
    grad.addColorStop(0.68, tone.mid);
    grad.addColorStop(1, tone.deep);

    // Kite / Gothic diamond silhouette
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, h);
    ctx.lineTo(-w, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Clear shadow before crisp lead linework & specular facets
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    ctx.lineWidth = Math.max(1.4, sizePx * (flags.isPrimary ? 0.095 : 0.07));
    ctx.strokeStyle = flags.isPrimary && flags.isSelected ? '#f5dca2' : THEME.leadCame;
    ctx.stroke();

    // Inner bevel facet lines for jewel cut depth
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(0, h);
    ctx.moveTo(-w, 0);
    ctx.lineTo(w, 0);
    ctx.lineWidth = Math.max(0.8, sizePx * 0.042);
    ctx.strokeStyle = 'rgba(9, 10, 16, 0.55)';
    ctx.stroke();

    // Crisp upper-left glass specular highlight
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.78);
    ctx.lineTo(-w * 0.42, -h * 0.06);
    ctx.lineTo(0, -h * 0.14);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 252, 240, 0.38)';
    ctx.fill();

    ctx.restore();
  }
}
