/**
 * Foreground game scene renderer for Kaleido Monochord.
 * Draws geometric symmetry guides, interactive monochord strings with brass
 * bridges, movable stained-glass shards with N-fold kaleidoscopic reflections,
 * motion trails, drag tethers, string collision ripples, and rim impact arcs.
 */

import { INTERACTION_CONFIG, ROSE_GEOMETRY, THEME } from '../config.js';
import {
  clamp,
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
    this.drawSymmetryGuides(ctx, bounds, physics.symmetryOrder, physics.boundaryGlow);
    this.drawMonochordStrings(ctx, physics, options.reducedMotion);
    this.drawCollisionRipples(ctx, physics);
    this.drawShardTrails(ctx, physics);
    this.drawDragTether(ctx, physics);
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
   * Crisp geometric symmetry axes and shard boundary ring (pulses on rim collision).
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} symmetryOrder
   * @param {number} boundaryGlow
   */
  drawSymmetryGuides(ctx, bounds, symmetryOrder, boundaryGlow) {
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

    // Boundary circle indicating the shard movement arena (brightens softly on impact)
    ctx.setLineDash([]);
    const ringAlpha = 0.22 + clamp(boundaryGlow, 0, 1) * 0.52;
    ctx.strokeStyle = boundaryGlow > 0.05
      ? `rgba(255, 224, 152, ${ringAlpha.toFixed(3)})`
      : `rgba(230, 194, 120, ${ringAlpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(0.9, radius * (0.003 + boundaryGlow * 0.0045));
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

      const buildStringPath = () => {
        ctx.beginPath();
        for (let i = 0; i <= STRING_SEGMENTS; i += 1) {
          const t = i / STRING_SEGMENTS;
          const x = xStart + spanPx * t;
          const envelope = Math.sin(Math.PI * t);
          const y = yBase + (vibOffsetPx + dragPx) * envelope;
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
      for (const px of [xStart, xEnd]) {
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
   * Draw expanding resonance ripples for string collisions and bright arcs for rim bounces.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawCollisionRipples(ctx, physics) {
    const { bounds, ripples, symmetryOrder } = physics;
    if (ripples.length === 0) return;

    const rimRadiusPx = bounds.radius * ROSE_GEOMETRY.shardBoundaryRatio;

    ctx.save();
    for (const ripple of ripples) {
      const progress = clamp(ripple.age / ripple.duration, 0, 1);
      const fade = (1 - progress) * (1 - progress);
      const tone = THEME.glass[ripple.colorKey] ?? THEME.glass.amber;

      if (ripple.kind === 'boundary') {
        const copies = ripple.mirrored ? symmetryOrder : 1;
        const step = TWO_PI / copies;
        const arcHalf = 0.09 + progress * 0.14 * ripple.strength;

        for (let i = 0; i < copies; i += 1) {
          const angle = ripple.angleRadians + i * step;
          ctx.beginPath();
          ctx.arc(bounds.centerX, bounds.centerY, rimRadiusPx, angle - arcHalf, angle + arcHalf);
          ctx.strokeStyle = i === 0 ? '#fff2cb' : tone.core;
          ctx.globalAlpha = fade * (i === 0 ? 0.9 : 0.42);
          ctx.lineWidth = Math.max(2, bounds.radius * (0.018 - progress * 0.01));
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      } else {
        const copies = ripple.mirrored
          ? getShardSymmetryCopies({ xRatio: ripple.xRatio, yRatio: ripple.yRatio }, symmetryOrder)
          : [{ xRatio: ripple.xRatio, yRatio: ripple.yRatio, isPrimary: true }];

        const ringR = bounds.radius * (0.02 + progress * (0.11 + ripple.strength * 0.05));
        for (const copy of copies) {
          const pt = normalizedToCanvas(copy.xRatio, copy.yRatio, bounds);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, ringR, 0, TWO_PI);
          ctx.strokeStyle = copy.isPrimary ? '#fff6dc' : tone.core;
          ctx.globalAlpha = fade * (copy.isPrimary ? 0.85 : 0.34);
          ctx.lineWidth = Math.max(1.2, bounds.radius * (copy.isPrimary ? 0.0085 : 0.005));
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  /**
   * Draw sleek tapering stained-glass motion trails behind moving shards & their mirrors.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawShardTrails(ctx, physics) {
    const { bounds, shards, symmetryOrder } = physics;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const shard of shards) {
      if (shard.trail.length < 2) continue;

      const tone = THEME.glass[shard.colorKey] ?? THEME.glass.amber;
      const baseWidth = Math.max(2, shard.sizeRatio * bounds.radius * 0.42);

      // Symmetrical trail ribbons mirrored across all kaleidoscopic copies
      for (let i = 0; i < symmetryOrder; i += 1) {
        const angle = (i / symmetryOrder) * TWO_PI;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const isPrimary = i === 0;

        for (let t = 1; t < shard.trail.length; t += 1) {
          const p0 = shard.trail[t - 1];
          const p1 = shard.trail[t];
          const frac = t / shard.trail.length;
          const ageFade = clamp(1 - p1.age / 0.34, 0, 1);

          const x0 = bounds.centerX + (p0.xRatio * cos - p0.yRatio * sin) * bounds.radius;
          const y0 = bounds.centerY + (p0.xRatio * sin + p0.yRatio * cos) * bounds.radius;
          const x1 = bounds.centerX + (p1.xRatio * cos - p1.yRatio * sin) * bounds.radius;
          const y1 = bounds.centerY + (p1.xRatio * sin + p1.yRatio * cos) * bounds.radius;

          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.strokeStyle = isPrimary ? tone.core : tone.mid;
          ctx.globalAlpha = frac * ageFade * (isPrimary ? 0.52 : 0.24);
          ctx.lineWidth = Math.max(1, baseWidth * frac * (isPrimary ? 1 : 0.65));
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  /**
   * Draw a subtle dashed brass tether line when spring-dragging a shard with the mouse.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawDragTether(ctx, physics) {
    const { bounds, shards } = physics;
    const dragged = shards.find((s) => s.dragging);
    if (!dragged) return;

    const dist = Math.hypot(dragged.targetXRatio - dragged.xRatio, dragged.targetYRatio - dragged.yRatio);
    if (dist < 0.015) return;

    const from = normalizedToCanvas(dragged.xRatio, dragged.yRatio, bounds);
    const to = normalizedToCanvas(dragged.targetXRatio, dragged.targetYRatio, bounds);

    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = 'rgba(255, 232, 174, 0.55)';
    ctx.lineWidth = Math.max(1.1, bounds.radius * 0.0038);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 240, 200, 0.68)';
    ctx.beginPath();
    ctx.arc(to.x, to.y, Math.max(2.5, bounds.radius * 0.009), 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Render movable symmetry shards and their N-fold kaleidoscopic mirror reflections.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawSymmetryShards(ctx, physics) {
    const { bounds, shards, symmetryOrder, selectedShardIndex } = physics;

    // 1. Subtle geometric mandala polygon connecting selected shard mirrors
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
      const polyAlpha = selected.isMoving ? 0.36 : 0.22;
      ctx.strokeStyle = `rgba(242, 214, 148, ${polyAlpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(0.9, bounds.radius * (selected.isMoving ? 0.004 : 0.003));
      ctx.stroke();
      ctx.restore();
    }

    // 2. Symmetrical mirror reflections (behind primary interactive shards)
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
          isDragging: shard.dragging,
          isMoving: shard.isMoving,
          speedRatio: clamp(shard.speed / INTERACTION_CONFIG.shardMaxSpeed, 0, 1),
          hitFlash: shard.hitFlash,
          boundaryFlash: shard.boundaryFlash,
          vx: shard.vx,
          vy: shard.vy,
        });
      }
    });

    // 3. Primary movable control shards (crisp & prominent)
    shards.forEach((shard, shardIdx) => {
      const pos = normalizedToCanvas(shard.xRatio, shard.yRatio, bounds);
      const isSelected = shardIdx === selectedShardIndex;
      this.drawShardFacet(ctx, pos.x, pos.y, shard.sizeRatio * bounds.radius, shard.rotation, shard.colorKey, {
        isPrimary: true,
        isSelected,
        isHovered: shard.hovered,
        isDragging: shard.dragging,
        isMoving: shard.isMoving,
        speedRatio: clamp(shard.speed / INTERACTION_CONFIG.shardMaxSpeed, 0, 1),
        hitFlash: shard.hitFlash,
        boundaryFlash: shard.boundaryFlash,
        vx: shard.vx,
        vy: shard.vy,
      });
    });
  }

  /**
   * Draw an individual faceted diamond/prism stained-glass shard with motion/collision feedback.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @param {number} sizePx
   * @param {number} rotation
   * @param {string} colorKey
   * @param {{
   *   isPrimary: boolean,
   *   isSelected: boolean,
   *   isHovered: boolean,
   *   isDragging: boolean,
   *   isMoving: boolean,
   *   speedRatio: number,
   *   hitFlash: number,
   *   boundaryFlash: number,
   *   vx: number,
   *   vy: number,
   * }} flags
   */
  drawShardFacet(ctx, x, y, sizePx, rotation, colorKey, flags) {
    const tone = THEME.glass[colorKey] ?? THEME.glass.amber;
    const scaleBoost = flags.isPrimary ? 1 + flags.speedRatio * 0.06 + flags.hitFlash * 0.1 : 1;
    const h = sizePx * 1.18 * scaleBoost;
    const w = sizePx * 0.72 * scaleBoost;

    ctx.save();
    ctx.translate(x, y);

    // Velocity-based directional glow aura behind moving primary shard
    if (flags.isPrimary && (flags.isMoving || flags.hitFlash > 0.05 || flags.boundaryFlash > 0.05)) {
      const auraR = sizePx * (1.75 + flags.speedRatio * 0.45 + flags.hitFlash * 0.55);
      const aura = ctx.createRadialGradient(0, 0, sizePx * 0.15, 0, 0, auraR);
      const strength = clamp(0.18 + flags.speedRatio * 0.25 + flags.hitFlash * 0.4, 0, 0.75);
      aura.addColorStop(0, flags.hitFlash > 0.25
        ? `rgba(255, 245, 210, ${strength.toFixed(3)})`
        : tone.core);
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.globalAlpha = strength * 0.85;
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }

    // Subtle direction chevron pointing along movement vector on active primary shard
    if (flags.isPrimary && flags.speedRatio > 0.1) {
      const moveAngle = Math.atan2(flags.vy, flags.vx);
      const chevronR = sizePx * (1.58 + flags.speedRatio * 0.2);
      ctx.save();
      ctx.rotate(moveAngle);
      ctx.beginPath();
      ctx.moveTo(chevronR + sizePx * 0.22, 0);
      ctx.lineTo(chevronR - sizePx * 0.06, -sizePx * 0.18);
      ctx.lineTo(chevronR - sizePx * 0.06, sizePx * 0.18);
      ctx.closePath();
      ctx.fillStyle = `rgba(255, 240, 200, ${(0.3 + flags.speedRatio * 0.5).toFixed(3)})`;
      ctx.fill();
      ctx.restore();
    }

    ctx.rotate(rotation);

    if (!flags.isPrimary) {
      ctx.globalAlpha = clamp(
        (flags.isSelected ? 0.62 : 0.44) + flags.hitFlash * 0.28 + flags.speedRatio * 0.1,
        0,
        0.92
      );
    }

    // Selection / drag / rim-impact halo ring
    if (flags.isPrimary && (flags.isSelected || flags.isHovered || flags.isDragging || flags.hitFlash > 0.08)) {
      ctx.save();
      const ringR = sizePx * (flags.isDragging ? 1.48 : flags.isMoving ? 1.42 : 1.34);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, TWO_PI);
      ctx.strokeStyle = flags.boundaryFlash > 0.2
        ? `rgba(255, 168, 120, ${(0.65 + flags.boundaryFlash * 0.35).toFixed(3)})`
        : flags.isDragging || flags.hitFlash > 0.2
          ? 'rgba(255, 240, 192, 0.94)'
          : flags.isSelected
            ? 'rgba(235, 200, 122, 0.78)'
            : 'rgba(255, 248, 224, 0.48)';
      ctx.lineWidth = Math.max(1.2, sizePx * (0.065 + flags.hitFlash * 0.04));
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

    // Brief white-gold flash overlay on collision
    if (flags.hitFlash > 0.04) {
      ctx.save();
      ctx.globalAlpha = flags.hitFlash * (flags.isPrimary ? 0.58 : 0.36);
      ctx.fillStyle = '#fff9e6';
      ctx.fill();
      ctx.restore();
    }

    // Clear shadow before crisp lead linework & specular facets
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    ctx.lineWidth = Math.max(1.4, sizePx * (flags.isPrimary ? 0.095 : 0.07));
    ctx.strokeStyle = flags.isPrimary && (flags.isSelected || flags.hitFlash > 0.2)
      ? '#f5dca2'
      : THEME.leadCame;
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
    ctx.fillStyle = 'rgba(255, 252, 240, 0.42)';
    ctx.fill();

    ctx.restore();
  }
}
