/**
 * Foreground game scene renderer for Kaleido Monochord.
 * Draws geometric symmetry guides, realistic multi-harmonic vibrating monochord
 * strings (with divided segments, motion-blur envelopes, bridge nodes, harmonic
 * ratio ticks, and exact-ratio lock badges), movable stained-glass shards with
 * N-fold kaleidoscopic reflections, motion trails, and collision ripples.
 */

import { HARMONIC_DIVISIONS, INTERACTION_CONFIG, ROSE_GEOMETRY, THEME } from '../config.js';
import {
  clamp,
  getChordHalfSpan,
  getShardSymmetryCopies,
  normalizedToCanvas,
  sampleSegmentDisplacement,
} from '../physics/physics.js';

const TWO_PI = Math.PI * 2;
const SEGMENT_SAMPLES = 36;

/**
 * Gentle phase-offset breathing animation scalar (-1..1) for idle shards.
 * @param {number} elapsed
 * @param {number} index
 * @returns {number}
 */
function optionsPulse(elapsed, index) {
  return Math.sin(elapsed * 2.1 + index * 1.7);
}

export class SceneRenderer {
  /**
   * Render the full interactive foreground over the stained glass rose window.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {{ reducedMotion: boolean, puzzle?: import('../core/puzzle.js').PuzzleEngine | null }} options
   */
  render(ctx, physics, options) {
    const { bounds } = physics;
    if (bounds.radius <= 0) return;

    ctx.save();
    this.drawReadabilityScrim(ctx, bounds);
    if (options.puzzle?.hasSplitLanes()) {
      this.drawSplitLanes(ctx, physics, options.puzzle);
    }
    this.drawTideCurrents(ctx, physics);
    this.drawSymmetryGuides(ctx, physics, options.puzzle ?? null);
    if (options.puzzle?.celebrationTimer > 0) {
      this.drawCelebrationBloom(ctx, bounds, options.puzzle.celebrationTimer);
    }
    this.drawMonochordStrings(ctx, physics, options.reducedMotion);
    if (options.puzzle) {
      this.drawPuzzleTargets(ctx, physics, options.puzzle);
      if (options.showGuides !== false) {
        this.drawGuidedCue(ctx, physics, options.puzzle);
      }
    }
    this.drawCollisionRipples(ctx, physics);
    this.drawSparkles(ctx, physics);
    this.drawShardTrails(ctx, physics);
    this.drawInvalidAxisGuides(ctx, physics);
    this.drawDragTether(ctx, physics);
    if (physics.movingShard) {
      this.drawMovingShard(ctx, physics);
    }
    this.drawSymmetryShards(ctx, physics);
    this.drawAxisHandle(ctx, physics, options.puzzle ?? null);
    if (options.showRatioBadges !== false) {
      this.drawRatioBadges(ctx, physics);
    }
    this.drawTideIndicator(ctx, physics);
    ctx.restore();
  }

  /**
   * Draw split upper/lower twin resonance lanes with a central brass divider bar,
   * lane labels, and a harmonic link line connecting the two simultaneous targets.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {import('../core/puzzle.js').PuzzleEngine} puzzle
   */
  drawSplitLanes(ctx, physics, puzzle) {
    const { bounds, strings } = physics;
    const { centerX, centerY, radius } = bounds;
    const clipR = radius * ROSE_GEOMETRY.outerBorderInnerRatio;
    const spanR = radius * ROSE_GEOMETRY.chordSpanRatio;

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, clipR, 0, TWO_PI);
    ctx.clip();

    // Subtle complementary tint washes separating upper (teal-sapphire) and lower (amber-violet) lanes
    const upperGrad = ctx.createLinearGradient(centerX, centerY - clipR, centerX, centerY);
    upperGrad.addColorStop(0, 'rgba(64, 190, 232, 0.14)');
    upperGrad.addColorStop(1, 'rgba(64, 190, 232, 0.03)');
    ctx.fillStyle = upperGrad;
    ctx.fillRect(centerX - clipR, centerY - clipR, clipR * 2, clipR);

    const lowerGrad = ctx.createLinearGradient(centerX, centerY, centerX, centerY + clipR);
    lowerGrad.addColorStop(0, 'rgba(222, 162, 86, 0.03)');
    lowerGrad.addColorStop(1, 'rgba(182, 118, 224, 0.14)');
    ctx.fillStyle = lowerGrad;
    ctx.fillRect(centerX - clipR, centerY, clipR * 2, clipR);

    // Central horizontal brass split-lane divider
    const bothLocked = puzzle.targets.length >= 2 && puzzle.targets.every((t) => t.locked);
    ctx.beginPath();
    ctx.moveTo(centerX - spanR, centerY);
    ctx.lineTo(centerX + spanR, centerY);
    ctx.strokeStyle = bothLocked
      ? 'rgba(116, 244, 198, 0.72)'
      : 'rgba(232, 196, 122, 0.44)';
    ctx.lineWidth = Math.max(1.2, radius * 0.005);
    ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Discreet lane tags near the inner left edge
    if (radius >= 120) {
      const fontSize = Math.max(8, Math.round(radius * 0.026));
      ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(130, 226, 245, 0.56)';
      ctx.fillText('UPPER LANE', centerX - spanR + 8, centerY - 6);
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(242, 206, 146, 0.56)';
      ctx.fillText('LOWER LANE', centerX - spanR + 8, centerY + 6);
    }

    // Twin resonance link connecting the active lane target beacons (2 or 3 targets)
    if (puzzle.targets.length >= 2) {
      const targetPoints = [];
      for (const t of puzzle.targets) {
        const str = strings.find((s) => s.id === t.stringId);
        if (!str) continue;
        const h = getChordHalfSpan(str.yRatio).xHalfRatio;
        targetPoints.push({
          x: centerX + (-h + t.targetP * 2 * h) * radius,
          y: centerY + str.yRatio * radius,
        });
      }
      if (targetPoints.length >= 2) {
        ctx.beginPath();
        targetPoints.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        if (targetPoints.length >= 3) ctx.closePath();
        if (bothLocked) {
          ctx.strokeStyle = 'rgba(116, 244, 198, 0.78)';
          ctx.lineWidth = Math.max(2, radius * 0.008);
        } else {
          ctx.setLineDash([4, 6]);
          ctx.strokeStyle = 'rgba(242, 212, 138, 0.30)';
          ctx.lineWidth = Math.max(1.1, radius * 0.0038);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    ctx.restore();
  }

  /**
   * Render luminous reversing ebb (← violet-sapphire) and flood (→ aqua-teal)
   * current ribbons with subtle directional arrowheads clipped to the rose glass.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawTideCurrents(ctx, physics) {
    const { bounds, tideParticles, tideStrength, tideState } = physics;
    const mag = Math.abs(tideStrength);
    if (mag < 0.04 || tideParticles.length === 0) return;

    const { centerX, centerY, radius } = bounds;
    const clipR = radius * ROSE_GEOMETRY.outerBorderInnerRatio;
    const isFlood = tideState === 'flood';
    const dir = tideStrength >= 0 ? 1 : -1;
    const baseRgb = isFlood ? '94, 230, 245' : '164, 140, 255';

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, clipR, 0, TWO_PI);
    ctx.clip();

    // Very soft directional tint wash across the upstream side of the glass
    const wash = ctx.createLinearGradient(
      centerX - dir * clipR,
      centerY,
      centerX + dir * clipR,
      centerY
    );
    wash.addColorStop(0, `rgba(${baseRgb}, ${(mag * 0.10).toFixed(3)})`);
    wash.addColorStop(0.5, `rgba(${baseRgb}, ${(mag * 0.035).toFixed(3)})`);
    wash.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(centerX - clipR, centerY - clipR, clipR * 2, clipR * 2);

    ctx.lineCap = 'round';
    tideParticles.forEach((p, idx) => {
      const px = centerX + p.xRatio * radius;
      const py = centerY + p.yRatio * radius;
      const halfLen = (p.lengthRatio * (0.45 + mag * 0.75) * radius) * 0.5;
      const xTail = px - dir * halfLen;
      const xHead = px + dir * halfLen;

      const grad = ctx.createLinearGradient(xTail, py, xHead, py);
      const peakAlpha = p.alpha * mag * 0.42;
      grad.addColorStop(0, `rgba(${baseRgb}, 0)`);
      grad.addColorStop(0.7, `rgba(${baseRgb}, ${peakAlpha.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${baseRgb}, ${(peakAlpha * 1.15).toFixed(3)})`);

      ctx.beginPath();
      ctx.moveTo(xTail, py);
      ctx.lineTo(xHead, py);
      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(1.1, radius * 0.0052);
      ctx.stroke();

      // Subtle arrowhead chevron on every 3rd ribbon so direction reads instantaneously
      if (idx % 3 === 0) {
        const chev = Math.max(3, radius * 0.015);
        ctx.beginPath();
        ctx.moveTo(xHead - dir * chev, py - chev * 0.55);
        ctx.lineTo(xHead, py);
        ctx.lineTo(xHead - dir * chev, py + chev * 0.55);
        ctx.strokeStyle = `rgba(${baseRgb}, ${(peakAlpha * 1.1).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.0, radius * 0.004);
        ctx.stroke();
      }
    });

    ctx.restore();
  }

  /**
   * Compact gilded tide compass gauge inside the lower inner rim showing
   * current state (FLOOD → / ← EBB / SLACK) and live strength bar.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawTideIndicator(ctx, physics) {
    const { bounds, tideStrength, tideState } = physics;
    const { centerX, centerY, radius } = bounds;
    if (radius < 110) return;

    const mag = clamp(Math.abs(tideStrength), 0, 1);
    const pct = Math.round(mag * 100);
    const y = centerY + radius * 0.70;
    const pillW = Math.max(118, radius * 0.48);
    const pillH = Math.max(20, radius * 0.088);
    const r = pillH * 0.5;
    const xL = centerX - pillW * 0.5;
    const xR = centerX + pillW * 0.5;

    const isFlood = tideState === 'flood';
    const isEbb = tideState === 'ebb';
    const accent = isFlood ? '#6eeaf5' : isEbb ? '#b6a3ff' : '#e0c588';
    const label = isFlood
      ? `FLOOD → ${pct}%`
      : isEbb
        ? `← EBB ${pct}%`
        : '· SLACK ·';

    ctx.save();
    // Rounded backing pill
    ctx.beginPath();
    ctx.moveTo(xL + r, y - r);
    ctx.lineTo(xR - r, y - r);
    ctx.arc(xR - r, y, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(xL + r, y + r);
    ctx.arc(xL + r, y, r, Math.PI / 2, Math.PI * 1.5);
    ctx.closePath();

    ctx.fillStyle = 'rgba(10, 13, 24, 0.80)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = isFlood
      ? 'rgba(94, 230, 245, 0.48)'
      : isEbb
        ? 'rgba(164, 140, 255, 0.48)'
        : 'rgba(219, 185, 118, 0.34)';
    ctx.stroke();

    // Subtle internal bidirectional strength bar along bottom edge of pill
    const barHalf = (pillW - pillH * 0.9) * 0.5;
    const barY = y + r * 0.56;
    ctx.beginPath();
    ctx.moveTo(centerX - barHalf, barY);
    ctx.lineTo(centerX + barHalf, barY);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();

    if (mag > 0.02) {
      ctx.beginPath();
      ctx.moveTo(centerX, barY);
      ctx.lineTo(centerX + tideStrength * barHalf, barY);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    const fontSize = Math.max(9, Math.round(radius * 0.032));
    ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent;
    ctx.fillText(label, centerX, y - r * 0.16);
    ctx.restore();
  }

  /**
   * Soft radiant emerald-gold cathedral bloom when a puzzle is solved.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').RoseBounds} bounds
   * @param {number} timer
   */
  drawCelebrationBloom(ctx, bounds, timer) {
    const strength = clamp(timer / 2.2, 0, 1);
    const { centerX, centerY, radius } = bounds;
    const bloomR = radius * (0.45 + (1 - strength) * 0.65);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const grad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, bloomR);
    grad.addColorStop(0, `rgba(255, 236, 168, ${(strength * 0.34).toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(74, 214, 168, ${(strength * 0.22).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, bloomR, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draw target ratio beacons, radial hold-to-lock progress rings, directional
   * alignment arrows, and locked emerald reward badges on puzzle target strings.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {import('../core/puzzle.js').PuzzleEngine} puzzle
   */
  drawPuzzleTargets(ctx, physics, puzzle) {
    const { bounds, strings } = physics;
    const { centerX, centerY, radius } = bounds;
    if (radius < 70) return;

    const fontSize = Math.max(9, Math.round(radius * 0.032));

    ctx.save();
    for (const target of puzzle.targets) {
      const str = strings.find((s) => s.id === target.stringId);
      if (!str) continue;

      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      const xStart = centerX - xHalfRatio * radius;
      const spanPx = 2 * xHalfRatio * radius;
      const tx = xStart + spanPx * target.targetP;
      const ty = centerY + str.yRatio * radius;
      const evalRes = target.evaluation;

      const beaconR = Math.max(10, radius * 0.042);

      // Horizontal guidance line from active shard bridge to target when off-target
      if (evalRes.hasDivider && str.divisionPoint !== null && !target.locked) {
        const bx = xStart + spanPx * str.divisionPoint;
        if (Math.abs(tx - bx) > 6) {
          ctx.save();
          ctx.setLineDash([3, 4]);
          ctx.strokeStyle = evalRes.isAligned
            ? 'rgba(110, 231, 190, 0.85)'
            : `rgba(255, 224, 134, ${(0.28 + evalRes.proximity * 0.45).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.2, radius * 0.0042);
          ctx.beginPath();
          ctx.moveTo(bx, ty);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Soft ambient target halo
      const haloR = beaconR * (target.locked ? 2.1 + target.flash * 0.8 : 1.55 + evalRes.proximity * 0.45);
      const halo = ctx.createRadialGradient(tx, ty, beaconR * 0.2, tx, ty, haloR);
      if (target.locked) {
        halo.addColorStop(0, `rgba(92, 232, 184, ${(0.42 + target.flash * 0.4).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        const alpha = 0.22 + evalRes.proximity * 0.34;
        halo.addColorStop(0, `rgba(255, 214, 118, ${alpha.toFixed(3)})`);
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(tx, ty, haloR, 0, TWO_PI);
      ctx.fill();

      // Base dashed target ring
      ctx.save();
      ctx.beginPath();
      ctx.arc(tx, ty, beaconR, 0, TWO_PI);
      ctx.strokeStyle = target.locked
        ? 'rgba(110, 238, 194, 0.92)'
        : evalRes.isAligned
          ? 'rgba(255, 238, 168, 0.95)'
          : 'rgba(255, 218, 134, 0.56)';
      ctx.lineWidth = Math.max(1.5, radius * 0.005);
      if (!target.locked) ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.restore();

      // Radial hold-to-lock progress arc (fills clockwise from top)
      if (target.lockProgress > 0.01) {
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + TWO_PI * clamp(target.lockProgress, 0, 1);
        ctx.beginPath();
        ctx.arc(tx, ty, beaconR + Math.max(3, radius * 0.01), startAngle, endAngle);
        ctx.strokeStyle = target.locked ? '#6ef2c4' : '#ffe899';
        ctx.lineWidth = Math.max(2.6, radius * 0.0095);
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Inner hollow target diamond reticle
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(Math.PI / 4);
      const dSize = beaconR * 0.56;
      ctx.strokeStyle = target.locked ? '#eafff6' : 'rgba(255, 238, 188, 0.85)';
      ctx.lineWidth = Math.max(1.2, radius * 0.0042);
      ctx.strokeRect(-dSize, -dSize, dSize * 2, dSize * 2);
      ctx.restore();

      // Discreet compact target label pill below the beacon
      const arrow = evalRes.hasDivider && !target.locked && evalRes.direction !== 0
        ? (evalRes.direction > 0 ? ' →' : ' ←')
        : '';
      const text = target.locked
        ? `✓ ${target.segRatio}`
        : `${target.segRatio}${arrow}`;

      const pillH = Math.round(fontSize * 1.55);
      const pillW = Math.max(pillH * 1.8, text.length * fontSize * 0.68 + 12);
      const halfW = pillW * 0.5;
      const py = Math.min(bounds.height - pillH - 12, ty + beaconR + Math.max(12, radius * 0.048));
      const px = clamp(tx, halfW + 10, bounds.width - halfW - 10);
      const r = pillH * 0.5;

      ctx.beginPath();
      ctx.moveTo(px - halfW + r, py - r);
      ctx.lineTo(px + halfW - r, py - r);
      ctx.arc(px + halfW - r, py, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(px - halfW + r, py + r);
      ctx.arc(px - halfW + r, py, r, Math.PI / 2, Math.PI * 1.5);
      ctx.closePath();

      ctx.fillStyle = target.locked ? 'rgba(12, 42, 34, 0.90)' : 'rgba(22, 18, 12, 0.82)';
      ctx.fill();
      ctx.lineWidth = target.locked ? 1.4 : 1;
      ctx.strokeStyle = target.locked
        ? 'rgba(104, 238, 192, 0.85)'
        : 'rgba(235, 202, 128, 0.55)';
      ctx.stroke();

      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = target.locked ? '#b9ffe4' : '#ffe9b2';
      ctx.fillText(text, px, py + 0.5);
    }

    ctx.restore();
  }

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
   * Draw adjustable symmetry axes (rotated by physics.axisAngle), ghost target
   * reference rays when misaligned, and the boundary ring.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {import('../core/puzzle.js').PuzzleEngine | null} puzzle
   */
  drawSymmetryGuides(ctx, physics, puzzle) {
    const { bounds, symmetryOrder, boundaryGlow, axisAngle } = physics;
    const { centerX, centerY, radius } = bounds;
    const guideR = radius * ROSE_GEOMETRY.shardBoundaryRatio;
    const axisChallenge = puzzle?.axisChallenge ?? null;
    const isAligned = axisChallenge ? axisChallenge.isAligned : true;
    const step = TWO_PI / symmetryOrder;

    ctx.save();

    // Faint emerald ghost reference axes at target angle when puzzle axis is misaligned
    if (axisChallenge && !isAligned) {
      ctx.save();
      ctx.strokeStyle = 'rgba(104, 238, 192, 0.28)';
      ctx.lineWidth = Math.max(1.0, radius * 0.0036);
      ctx.setLineDash([2, 6]);
      for (let i = 0; i < symmetryOrder; i += 1) {
        const a = -Math.PI / 2 + axisChallenge.targetAngleRad + i * step;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + Math.cos(a) * guideR, centerY + Math.sin(a) * guideR);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Active adjustable symmetry axes (emerald-gold when aligned, amber-coral when misaligned)
    const flash = axisChallenge?.flash ?? 0;
    ctx.strokeStyle = isAligned
      ? `rgba(116, 238, 194, ${(0.28 + flash * 0.45).toFixed(3)})`
      : 'rgba(255, 134, 118, 0.34)';
    ctx.lineWidth = Math.max(0.85, radius * (isAligned ? 0.0036 + flash * 0.003 : 0.0034));
    ctx.setLineDash(isAligned ? [6, 5] : [4, 5]);

    for (let i = 0; i < symmetryOrder; i += 1) {
      const a = -Math.PI / 2 + axisAngle + i * step;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(centerX + Math.cos(a) * guideR, centerY + Math.sin(a) * guideR);
      ctx.stroke();
    }

    // Highlight primary axis ray subtly so rotation angle reads cleanly
    const primaryA = -Math.PI / 2 + axisAngle;
    ctx.setLineDash([]);
    ctx.strokeStyle = isAligned
      ? 'rgba(142, 248, 210, 0.52)'
      : 'rgba(255, 168, 132, 0.58)';
    ctx.lineWidth = Math.max(1.2, radius * 0.0046);
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + Math.cos(primaryA) * guideR, centerY + Math.sin(primaryA) * guideR);
    ctx.stroke();

    // Circular boundary track ring (pulses on rim collision)
    const ringAlpha = 0.22 + clamp(boundaryGlow, 0, 1) * 0.52;
    ctx.strokeStyle = boundaryGlow > 0.05
      ? `rgba(255, 224, 152, ${ringAlpha.toFixed(3)})`
      : isAligned
        ? `rgba(182, 232, 200, ${ringAlpha.toFixed(3)})`
        : `rgba(235, 186, 134, ${ringAlpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(0.9, radius * (0.003 + boundaryGlow * 0.0045));
    ctx.beginPath();
    ctx.arc(centerX, centerY, guideR, 0, TWO_PI);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draw a gentle guided path arrow from the selected shard to the active target
   * beacon during onboarding (Level 1: Calm Symmetry).
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {import('../core/puzzle.js').PuzzleEngine} puzzle
   */
  drawGuidedCue(ctx, physics, puzzle) {
    const hint = puzzle.getGuidedHint();
    if (!hint.cueTargetId || !puzzle.getCurrentLevel().guided) return;

    const target = puzzle.targets.find((t) => t.id === hint.cueTargetId);
    const shard = physics.getSelectedShard();
    if (!target || !shard || target.locked) return;

    const str = physics.strings.find((s) => s.id === target.stringId);
    if (!str) return;

    const { bounds } = physics;
    const { xHalfRatio } = getChordHalfSpan(str.yRatio);
    const targetX = -xHalfRatio + target.targetP * (2 * xHalfRatio);
    const targetY = str.yRatio;

    const dist = Math.hypot(targetX - shard.xRatio, targetY - shard.yRatio);
    if (dist < 0.05) return;

    const from = normalizedToCanvas(shard.xRatio, shard.yRatio, bounds);
    const to = normalizedToCanvas(targetX, targetY, bounds);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy);
    if (len < 24) return;

    const ux = dx / len;
    const uy = dy / len;
    const startX = from.x + ux * (shard.sizeRatio * bounds.radius * 1.45);
    const startY = from.y + uy * (shard.sizeRatio * bounds.radius * 1.45);
    const endX = to.x - ux * Math.max(16, bounds.radius * 0.068);
    const endY = to.y - uy * Math.max(16, bounds.radius * 0.068);

    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = 'rgba(255, 226, 148, 0.52)';
    ctx.lineWidth = Math.max(1.3, bounds.radius * 0.0046);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Small arrowhead pointing toward the guided target
    ctx.setLineDash([]);
    const head = Math.max(6, bounds.radius * 0.022);
    const angle = Math.atan2(uy, ux);
    ctx.translate(endX, endY);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-head, -head * 0.52);
    ctx.lineTo(-head, head * 0.52);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 226, 148, 0.72)';
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draw subtle dotted perpendicular lines from off-axis (invalid) shards
   * to the nearest valid symmetry axis ray.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawInvalidAxisGuides(ctx, physics) {
    const { bounds, shards } = physics;
    ctx.save();
    ctx.setLineDash([2, 4]);
    ctx.lineWidth = Math.max(0.9, bounds.radius * 0.003);

    for (const shard of shards) {
      if (shard.axisValid || !shard.axisAlignment) continue;
      const from = normalizedToCanvas(shard.xRatio, shard.yRatio, bounds);
      const to = normalizedToCanvas(
        shard.axisAlignment.closestXRatio,
        shard.axisAlignment.closestYRatio,
        bounds
      );
      ctx.strokeStyle = 'rgba(255, 118, 128, 0.50)';
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Render the interactive outer-rim axis rotation handle & compact angle readout pill.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   * @param {import('../core/puzzle.js').PuzzleEngine | null} puzzle
   */
  drawAxisHandle(ctx, physics, puzzle) {
    const { bounds, axisHandleHovered, axisHandleDragging } = physics;
    const { radius } = bounds;
    if (radius < 85) return;

    const handlePos = physics.getAxisHandlePosition();
    const pt = normalizedToCanvas(handlePos.xRatio, handlePos.yRatio, bounds);
    const axisChallenge = puzzle?.axisChallenge ?? null;
    const isAligned = axisChallenge ? axisChallenge.isAligned : true;
    const knobR = Math.max(6, radius * (axisHandleDragging ? 0.032 : axisHandleHovered ? 0.029 : 0.024));

    ctx.save();
    ctx.translate(pt.x, pt.y);

    // Outer grab aura
    if (axisHandleHovered || axisHandleDragging || !isAligned) {
      const auraR = knobR * (axisHandleDragging ? 2.1 : 1.7);
      const aura = ctx.createRadialGradient(0, 0, knobR * 0.2, 0, 0, auraR);
      aura.addColorStop(0, isAligned
        ? 'rgba(110, 238, 192, 0.48)'
        : 'rgba(255, 152, 116, 0.48)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, TWO_PI);
      ctx.fill();
    }

    // Rotate diamond knob tangentially to the rim
    ctx.rotate(physics.axisAngle + Math.PI / 4);
    ctx.fillStyle = isAligned ? '#7ff2c6' : '#ffab85';
    ctx.fillRect(-knobR * 0.65, -knobR * 0.65, knobR * 1.3, knobR * 1.3);
    ctx.lineWidth = Math.max(1.2, radius * 0.0042);
    ctx.strokeStyle = '#090a10';
    ctx.stroke();
    ctx.restore();

    // Compact angle badge next to knob showing live offset / alignment check
    const errDeg = axisChallenge ? Math.round(axisChallenge.errorDeg) : Math.round((physics.axisAngle * 180) / Math.PI);
    const arrow = axisChallenge && !isAligned
      ? (axisChallenge.direction < 0 ? ' ↺' : ' ↻')
      : '';
    const text = isAligned
      ? '✓ 0°'
      : `${errDeg > 0 ? '+' : ''}${errDeg}°${arrow}`;

    const fontSize = Math.max(9, Math.round(radius * 0.032));
    const pillH = Math.round(fontSize * 1.5);
    const pillW = Math.max(pillH * 1.8, text.length * fontSize * 0.66 + 12);
    const halfW = pillW * 0.5;
    const bx = clamp(pt.x, halfW + 10, bounds.width - halfW - 10);
    const by = clamp(pt.y - knobR - pillH * 0.72, pillH + 10, bounds.height - pillH - 10);
    const r = pillH * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx - halfW + r, by - r);
    ctx.lineTo(bx + halfW - r, by - r);
    ctx.arc(bx + halfW - r, by, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(bx - halfW + r, by + r);
    ctx.arc(bx - halfW + r, by, r, Math.PI / 2, Math.PI * 1.5);
    ctx.closePath();

    ctx.fillStyle = isAligned ? 'rgba(12, 42, 34, 0.90)' : 'rgba(42, 20, 18, 0.88)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = isAligned
      ? 'rgba(110, 238, 192, 0.85)'
      : 'rgba(255, 146, 122, 0.80)';
    ctx.stroke();

    ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isAligned ? '#bfffdf' : '#ffd2c2';
    ctx.fillText(text, bx, by + 0.5);
    ctx.restore();
  }

  /**
   * Render all six monochord strings with realistic multi-harmonic motion,
   * ghost envelopes, divided segments, harmonic ratio ticks, and brass bridges.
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
      const spanPx = xEnd - xStart;
      const yBase = centerY + str.yRatio * radius;
      const tone = THEME.glass[str.colorKey] ?? THEME.glass.amber;
      const isDivided = str.divisionPoint !== null;
      const isRatioLocked = Boolean(str.detectedRatio?.isExact);

      ctx.save();

      // Subtle harmonic notch ticks along a divided string so players can aim ratios cleanly
      if (isDivided) {
        const tickHalf = Math.max(3.5, radius * 0.018);
        for (const div of HARMONIC_DIVISIONS) {
          const tx = xStart + spanPx * div.p;
          const isMatched = isRatioLocked && Math.abs(str.detectedRatio.targetP - div.p) < 0.001;
          ctx.beginPath();
          ctx.moveTo(tx, yBase - (isMatched ? tickHalf * 1.45 : tickHalf));
          ctx.lineTo(tx, yBase + (isMatched ? tickHalf * 1.45 : tickHalf));
          ctx.strokeStyle = isMatched
            ? 'rgba(255, 228, 148, 0.92)'
            : 'rgba(235, 214, 168, 0.24)';
          ctx.lineWidth = Math.max(0.8, radius * (isMatched ? 0.006 : 0.0028));
          ctx.stroke();
        }
      }

      // Draw either two independent vibrating segments or one undivided whole string
      if (isDivided) {
        const bridgeX = xStart + spanPx * str.divisionPoint;
        const leftColor = isRatioLocked ? '#ffe8a8' : tone.core;
        const rightColor = isRatioLocked ? '#ffd078' : THEME.glass.amber.core;

        this.drawStringSegment(ctx, xStart, bridgeX, yBase, str.leftSegment, {
          radius,
          color: leftColor,
          hovered: str.hovered,
          reducedMotion,
          dragPx: 0,
          dragLocalT: 0.5,
          ratioLockFlash: str.ratioLockFlash,
          tideSkew: physics.tideStrength,
        });

        this.drawStringSegment(ctx, bridgeX, xEnd, yBase, str.rightSegment, {
          radius,
          color: rightColor,
          hovered: str.hovered,
          reducedMotion,
          dragPx: 0,
          dragLocalT: 0.5,
          ratioLockFlash: str.ratioLockFlash,
          tideSkew: physics.tideStrength,
        });

        // Crisp gilded divider node / movable bridge pin on the string
        const nodeR = Math.max(4, radius * (isRatioLocked ? 0.019 : 0.0155));
        ctx.save();
        ctx.translate(bridgeX, yBase);
        if (isRatioLocked || str.ratioLockFlash > 0.04) {
          const haloR = nodeR * (2.0 + str.ratioLockFlash * 1.1);
          const halo = ctx.createRadialGradient(0, 0, nodeR * 0.2, 0, 0, haloR);
          halo.addColorStop(0, `rgba(255, 232, 152, ${(0.45 + str.ratioLockFlash * 0.45).toFixed(3)})`);
          halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, haloR, 0, TWO_PI);
          ctx.fill();
        }
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = isRatioLocked ? '#fff2c4' : THEME.brass;
        ctx.fillRect(-nodeR * 0.65, -nodeR * 0.65, nodeR * 1.3, nodeR * 1.3);
        ctx.lineWidth = Math.max(1.1, radius * 0.004);
        ctx.strokeStyle = THEME.leadCame;
        ctx.stroke();
        ctx.restore();
      } else {
        this.drawStringSegment(ctx, xStart, xEnd, yBase, str.wholeSegment, {
          radius,
          color: tone.core,
          hovered: str.hovered,
          reducedMotion,
          dragPx: str.dragOffsetY * radius,
          dragLocalT: str.dragPosT,
          ratioLockFlash: 0,
          tideSkew: physics.tideStrength,
        });
      }

      // Fixed brass tuning pegs / bridges at both window rim endpoints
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
        const isActive = str.amplitude > 0.0005 || isDivided;
        ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = str.hovered || isActive
          ? 'rgba(255, 244, 210, 0.94)'
          : 'rgba(235, 224, 198, 0.56)';
        ctx.fillText(str.key, xStart - pegR * 1.45, yBase);
      }

      ctx.restore();
    }
  }

  /**
   * Draw one physical vibrating string segment with motion-blur envelope ghosts,
   * resonance glow, crisp dark backing stroke, and multi-harmonic core curve.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x0
   * @param {number} x1
   * @param {number} yBase
   * @param {import('../physics/physics.js').StringSegmentState} seg
   * @param {{
   *   radius: number,
   *   color: string,
   *   hovered: boolean,
   *   reducedMotion: boolean,
   *   dragPx: number,
   *   dragLocalT: number,
   *   ratioLockFlash: number,
   *   tideSkew: number,
   * }} opts
   */
  drawStringSegment(ctx, x0, x1, yBase, seg, opts) {
    const span = x1 - x0;
    if (span <= 2) return;

    const { radius, color, hovered, reducedMotion, dragPx, dragLocalT, ratioLockFlash, tideSkew } = opts;
    const isVibrating = seg.peakEnvelope > 0.0004 || Math.abs(dragPx) > 0.25;

    // Triangular bow-pull curve helper when dragging a string directly
    const sampleDragY = (u) => {
      if (Math.abs(dragPx) <= 0.25) return 0;
      const p = clamp(dragLocalT, 0.08, 0.92);
      return u <= p ? dragPx * (u / p) : dragPx * ((1 - u) / (1 - p));
    };

    const traceLivePath = () => {
      ctx.beginPath();
      if (!isVibrating || (reducedMotion && Math.abs(dragPx) <= 0.25)) {
        // Fast 2-point straight chord when string is calm (skips 36 trig samples per pass)
        ctx.moveTo(x0, yBase);
        ctx.lineTo(x1, yBase);
        return;
      }
      for (let i = 0; i <= SEGMENT_SAMPLES; i += 1) {
        const u = i / SEGMENT_SAMPLES;
        const x = x0 + span * u;
        const wavePx = reducedMotion ? 0 : sampleSegmentDisplacement(seg, u, tideSkew) * radius;
        const y = yBase + wavePx + sampleDragY(u);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    };

    // Realistic vibrating motion-blur envelope (subtle upper & lower humming ghost curves)
    if (!reducedMotion && seg.peakEnvelope > 0.0012) {
      const envPx = seg.peakEnvelope * radius;
      const ghostAlpha = clamp(envPx / (radius * 0.065), 0.06, 0.34);

      for (const sign of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i <= 24; i += 1) {
          const u = i / 24;
          const x = x0 + span * u;
          const y = yBase + sign * envPx * Math.sin(Math.PI * u) * 0.92;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = color;
        ctx.globalAlpha = ghostAlpha;
        ctx.lineWidth = Math.max(1.4, radius * 0.006);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Multi-layered resonance glow behind vibrating / hovered / ratio-locked segment
    if (isVibrating || hovered || seg.glow > 0.01 || ratioLockFlash > 0.02) {
      const glowStrength = Math.max(seg.glow, hovered ? 0.38 : 0, ratioLockFlash * 0.9);
      const glowColor = ratioLockFlash > 0.2 ? '#ffe59c' : color;
      traceLivePath();
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.lineCap = 'round';
      // Wide soft atmospheric bloom halo
      ctx.strokeStyle = glowColor;
      ctx.globalAlpha = 0.14 + glowStrength * 0.26;
      ctx.lineWidth = Math.max(9, radius * (0.028 + glowStrength * 0.028));
      ctx.stroke();
      // Tighter luminous inner halo
      ctx.globalAlpha = 0.26 + glowStrength * 0.44;
      ctx.lineWidth = Math.max(4.8, radius * (0.015 + glowStrength * 0.018));
      ctx.stroke();
      ctx.restore();
    }

    // Dark backing stroke for crisp contrast over stained glass panes
    traceLivePath();
    ctx.strokeStyle = 'rgba(7, 8, 14, 0.82)';
    ctx.lineWidth = Math.max(3.1, radius * 0.0102);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Primary luminous core string
    traceLivePath();
    ctx.strokeStyle = isVibrating || hovered || ratioLockFlash > 0.15 ? '#fff8e4' : color;
    ctx.lineWidth = Math.max(1.5, radius * (isVibrating || hovered ? 0.0056 : 0.0044));
    ctx.stroke();

    // Crisp hot specular inner filament along vibrating / hovered strings
    if (isVibrating || hovered || ratioLockFlash > 0.15) {
      traceLivePath();
      ctx.strokeStyle = 'rgba(255, 255, 250, 0.72)';
      ctx.lineWidth = Math.max(0.75, radius * 0.0021);
      ctx.stroke();
    }

    // Soft glowing glass caustic bloom & traveling shimmer bead along vibrating segments
    if (isVibrating && !reducedMotion) {
      const causticAlpha = clamp(seg.glow * 0.24, 0, 0.24);
      if (causticAlpha > 0.02) {
        const midX = (x0 + x1) * 0.5;
        const cGrad = ctx.createRadialGradient(midX, yBase, 0, midX, yBase, span * 0.45);
        cGrad.addColorStop(0, color);
        cGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.save();
        ctx.globalAlpha = causticAlpha;
        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.arc(midX, yBase, span * 0.45, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      }

      const beadU = 0.5 + 0.44 * Math.sin(seg.modes[0].phase * 0.35);
      const beadX = x0 + span * beadU;
      const beadY = yBase + sampleSegmentDisplacement(seg, beadU, tideSkew) * radius;
      ctx.beginPath();
      ctx.arc(beadX, beadY, Math.max(2, radius * (0.008 + seg.glow * 0.006)), 0, TWO_PI);
      ctx.fillStyle = '#fff9e6';
      ctx.globalAlpha = clamp(0.35 + seg.glow * 0.55, 0, 0.9);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Fine metallic filament sheen when calm
    if (!isVibrating && !hovered) {
      ctx.strokeStyle = 'rgba(255, 244, 214, 0.45)';
      ctx.lineWidth = Math.max(0.7, radius * 0.0018);
      ctx.stroke();
    }
  }

  /**
   * Render glowing stained-glass sparkle motes spawned on locks, hits, and bounces.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawSparkles(ctx, physics) {
    const { bounds, sparkles } = physics;
    if (!sparkles || sparkles.length === 0) return;

    ctx.save();
    for (const sp of sparkles) {
      const progress = clamp(sp.age / sp.duration, 0, 1);
      const fade = (1 - progress) * (1 - progress);
      const pt = normalizedToCanvas(sp.xRatio, sp.yRatio, bounds);
      const r = Math.max(1.2, sp.sizeRatio * bounds.radius * (1.2 - progress * 0.6));
      const tone = THEME.glass[sp.colorKey] ?? THEME.glass.amber;

      ctx.globalAlpha = fade * 0.9;
      ctx.fillStyle = progress < 0.3 ? '#fff9e6' : tone.core;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Draw expanding resonance ripples for string hits, boundary bounces, and exact ratio locks.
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
        const isRatio = ripple.kind === 'ratio';
        const copies = ripple.mirrored
          ? getShardSymmetryCopies({ xRatio: ripple.xRatio, yRatio: ripple.yRatio }, symmetryOrder)
          : [{ xRatio: ripple.xRatio, yRatio: ripple.yRatio, isPrimary: true }];

        const maxExpand = isRatio ? 0.18 : 0.11 + ripple.strength * 0.05;
        const ringR = bounds.radius * (0.02 + progress * maxExpand);

        for (const copy of copies) {
          const pt = normalizedToCanvas(copy.xRatio, copy.yRatio, bounds);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, ringR, 0, TWO_PI);
          ctx.strokeStyle = isRatio
            ? (copy.isPrimary ? '#ffeaa8' : '#e6b85c')
            : (copy.isPrimary ? '#fff6dc' : tone.core);
          ctx.globalAlpha = fade * (copy.isPrimary ? (isRatio ? 0.95 : 0.85) : 0.34);
          ctx.lineWidth = Math.max(1.2, bounds.radius * (copy.isPrimary ? (isRatio ? 0.011 : 0.0085) : 0.005));
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  drawShardTrails(ctx, physics) {
    const { bounds, shards, symmetryOrder } = physics;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const shard of shards) {
      if (shard.trail.length < 2) continue;

      const tone = THEME.glass[shard.colorKey] ?? THEME.glass.amber;
      const baseWidth = Math.max(2, shard.sizeRatio * bounds.radius * 0.42);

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
   * Render the autonomous moving shard drifter (Level 3: Reversing Tides)
   * along with its faint figure-8 path preview, trailing ribbon, and collision pulse.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawMovingShard(ctx, physics) {
    const ms = physics.movingShard;
    if (!ms) return;
    const { bounds } = physics;
    const { centerX, centerY, radius } = bounds;

    // 1. Faint dashed orbit preview (figure-8 or 3-lobe rose curve) so players can time holds fairly
    ctx.save();
    ctx.beginPath();
    const samples = ms.pattern === 'rose4' ? 128 : ms.pattern === 'rose3' ? 96 : 64;
    for (let i = 0; i <= samples; i += 1) {
      const a = (i / samples) * TWO_PI;
      const pt = physics.sampleMovingShardPath(a, ms);
      const px = centerX + pt.xRatio * radius;
      const py = centerY + pt.yRatio * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.setLineDash([3, 8]);
    ctx.strokeStyle = 'rgba(222, 118, 168, 0.24)';
    ctx.lineWidth = Math.max(0.9, radius * 0.003);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Tapering motion trail
    if (ms.trail.length >= 2) {
      ctx.lineCap = 'round';
      for (let i = 1; i < ms.trail.length; i += 1) {
        const p0 = ms.trail[i - 1];
        const p1 = ms.trail[i];
        const frac = i / ms.trail.length;
        const fade = clamp(1 - p1.age / 0.42, 0, 1);
        ctx.beginPath();
        ctx.moveTo(centerX + p0.xRatio * radius, centerY + p0.yRatio * radius);
        ctx.lineTo(centerX + p1.xRatio * radius, centerY + p1.yRatio * radius);
        ctx.strokeStyle = 'rgba(235, 116, 174, 0.6)';
        ctx.globalAlpha = frac * fade * 0.52;
        ctx.lineWidth = Math.max(1.2, ms.radiusRatio * radius * 0.55 * frac);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 3. Rotating prismatic ruby-violet star shard
    const sx = centerX + ms.xRatio * radius;
    const sy = centerY + ms.yRatio * radius;
    const r = Math.max(6, ms.radiusRatio * radius);

    // Soft danger halo
    const auraR = r * (2.0 + ms.flash * 0.9);
    const aura = ctx.createRadialGradient(sx, sy, r * 0.15, sx, sy, auraR);
    aura.addColorStop(0, `rgba(255, 112, 152, ${(0.42 + ms.flash * 0.45).toFixed(3)})`);
    aura.addColorStop(0.55, `rgba(148, 86, 224, ${(0.18 + ms.flash * 0.25).toFixed(3)})`);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(sx, sy, auraR, 0, TWO_PI);
    ctx.fill();

    // Overlapping counter-rotated squares forming an 8-point prism
    ctx.translate(sx, sy);
    for (const offset of [0, Math.PI / 4]) {
      ctx.save();
      ctx.rotate(ms.rotation + offset);
      const s = r * (offset === 0 ? 0.92 : 0.78);
      ctx.fillStyle = ms.flash > 0.2
        ? '#ffe8f0'
        : offset === 0
          ? '#e85d8e'
          : '#9b6bff';
      ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.lineWidth = Math.max(1.1, radius * 0.004);
      ctx.strokeStyle = '#090a10';
      ctx.strokeRect(-s, -s, s * 2, s * 2);
      ctx.restore();
    }

    // Inner bright core jewel
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, TWO_PI);
    ctx.fillStyle = '#fff2f7';
    ctx.fill();

    ctx.restore();
  }

  drawSymmetryShards(ctx, physics) {
    const { bounds, shards, symmetryOrder, selectedShardIndex } = physics;
    // Compute N-fold reflected copies ONCE per shard and reuse across polygon & draw passes
    const copiesPerShard = new Array(shards.length);
    for (let i = 0; i < shards.length; i += 1) {
      copiesPerShard[i] = getShardSymmetryCopies(shards[i], symmetryOrder);
    }

    const selected = shards[selectedShardIndex];
    const selectedCopies = copiesPerShard[selectedShardIndex];
    if (selected && selectedCopies) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < selectedCopies.length; i += 1) {
        const copy = selectedCopies[i];
        const pt = normalizedToCanvas(copy.xRatio, copy.yRatio, bounds);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      const polyAlpha = selected.isMoving ? 0.36 : 0.22;
      ctx.strokeStyle = `rgba(242, 214, 148, ${polyAlpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(0.9, bounds.radius * (selected.isMoving ? 0.004 : 0.003));
      ctx.stroke();
      ctx.restore();
    }

    for (let shardIdx = 0; shardIdx < shards.length; shardIdx += 1) {
      const shard = shards[shardIdx];
      const copies = copiesPerShard[shardIdx];
      const isSelected = shardIdx === selectedShardIndex;
      const idleBreath = optionsPulse(physics.elapsed, shardIdx);
      const speedRatio = clamp(shard.speed / INTERACTION_CONFIG.shardMaxSpeed, 0, 1);
      const sizePx = shard.sizeRatio * bounds.radius;
      const isDividing = shard.dividingStringId !== null;
      for (let c = 0; c < copies.length; c += 1) {
        const copy = copies[c];
        if (copy.isPrimary) continue;
        const pos = normalizedToCanvas(copy.xRatio, copy.yRatio, bounds);
        this.drawShardFacet(ctx, pos.x, pos.y, sizePx, copy.rotation, shard.colorKey, {
          isPrimary: false,
          isSelected,
          isHovered: false,
          isDragging: shard.dragging,
          isMoving: shard.isMoving,
          isDividing,
          axisValid: shard.axisValid,
          speedRatio,
          idlePulse: idleBreath,
          hitFlash: shard.hitFlash,
          boundaryFlash: shard.boundaryFlash,
          vx: shard.vx,
          vy: shard.vy,
        });
      }
    }

    for (let shardIdx = 0; shardIdx < shards.length; shardIdx += 1) {
      const shard = shards[shardIdx];
      const pos = normalizedToCanvas(shard.xRatio, shard.yRatio, bounds);
      const isSelected = shardIdx === selectedShardIndex;
      this.drawShardFacet(ctx, pos.x, pos.y, shard.sizeRatio * bounds.radius, shard.rotation, shard.colorKey, {
        isPrimary: true,
        isSelected,
        isHovered: shard.hovered,
        isDragging: shard.dragging,
        isMoving: shard.isMoving,
        isDividing: shard.dividingStringId !== null,
        axisValid: shard.axisValid,
        speedRatio: clamp(shard.speed / INTERACTION_CONFIG.shardMaxSpeed, 0, 1),
        idlePulse: optionsPulse(physics.elapsed, shardIdx),
        hitFlash: shard.hitFlash,
        boundaryFlash: shard.boundaryFlash,
        vx: shard.vx,
        vy: shard.vy,
      });
    }
  }

  /**
   * Draw clean floating ratio badges above divided monochord strings.
   * Gold highlight badge when locked on an exact harmonic ratio.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../physics/physics.js').PhysicsWorld} physics
   */
  drawRatioBadges(ctx, physics) {
    const { bounds, strings } = physics;
    const { centerX, centerY, radius } = bounds;
    if (radius < 100) return;

    const fontSize = Math.max(10, Math.round(radius * 0.036));
    const padX = Math.max(6, fontSize * 0.6);
    const pillH = Math.round(fontSize * 1.65);

    ctx.save();
    ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const str of strings) {
      if (str.divisionPoint === null || !str.detectedRatio) continue;
      const { xHalfRatio } = getChordHalfSpan(str.yRatio);
      const xStart = centerX - xHalfRatio * radius;
      const bridgeX = xStart + (2 * xHalfRatio * radius) * str.divisionPoint;
      const yBase = centerY + str.yRatio * radius;
      const ratio = str.detectedRatio;

      const label = ratio.isExact
        ? `${ratio.segRatio} · ${ratio.interval} (${ratio.pitchRatio})`
        : `${ratio.segRatio} · ${ratio.pitchRatio}`;

      const pillW = Math.max(pillH * 2, label.length * fontSize * 0.64 + padX * 2);
      const halfW = pillW * 0.5;
      const bx = clamp(bridgeX, halfW + 12, bounds.width - halfW - 12);
      const by = Math.max(pillH + 12, yBase - Math.max(24, radius * 0.11));
      const r = pillH * 0.5;

      // Rounded pill silhouette using pure arc/line segments for wide compatibility
      const xL = bx - halfW;
      const xR = bx + halfW;
      const yT = by - r;
      const yB = by + r;

      ctx.beginPath();
      ctx.moveTo(xL + r, yT);
      ctx.lineTo(xR - r, yT);
      ctx.arc(xR - r, by, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(xL + r, yB);
      ctx.arc(xL + r, by, r, Math.PI / 2, Math.PI * 1.5);
      ctx.closePath();

      ctx.fillStyle = ratio.isExact
        ? 'rgba(34, 26, 12, 0.90)'
        : 'rgba(11, 14, 24, 0.82)';
      ctx.fill();

      ctx.lineWidth = ratio.isExact ? 1.5 : 1;
      ctx.strokeStyle = ratio.isExact
        ? `rgba(255, 224, 134, ${(0.78 + str.ratioLockFlash * 0.22).toFixed(3)})`
        : 'rgba(219, 185, 118, 0.36)';
      ctx.stroke();

      ctx.fillStyle = ratio.isExact ? '#ffefc0' : '#d6ceb8';
      ctx.fillText(label, bx, by + 0.5);
    }

    ctx.restore();
  }

  drawShardFacet(ctx, x, y, sizePx, rotation, colorKey, flags) {
    const tone = THEME.glass[colorKey] ?? THEME.glass.amber;
    const breath = flags.idlePulse ?? 0;
    // Supple squash & stretch proportional to speed, plus gentle idle breathing pulse
    const stretch = 1 + flags.speedRatio * 0.14 + flags.hitFlash * 0.12 + breath * 0.03;
    const squash = 1 - flags.speedRatio * 0.06 + flags.hitFlash * 0.06 + breath * 0.03;
    const h = sizePx * 1.18 * stretch;
    const w = sizePx * 0.72 * squash;

    ctx.save();
    ctx.translate(x, y);

    if (flags.isPrimary && (flags.isSelected || flags.isMoving || flags.hitFlash > 0.05 || flags.boundaryFlash > 0.05 || flags.isDividing)) {
      const auraR = sizePx * (1.72 + flags.speedRatio * 0.45 + flags.hitFlash * 0.55 + (flags.isSelected ? 0.14 : 0));
      const aura = ctx.createRadialGradient(0, 0, sizePx * 0.15, 0, 0, auraR);
      const strength = clamp(
        (flags.isSelected ? 0.18 : 0.12) + flags.speedRatio * 0.24 + flags.hitFlash * 0.4 + (flags.isDividing ? 0.16 : 0),
        0,
        0.78
      );
      aura.addColorStop(0, flags.hitFlash > 0.25 || flags.isDividing
        ? `rgba(255, 242, 200, ${strength.toFixed(3)})`
        : tone.core);
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = strength * 0.88;
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }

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

    if (flags.isPrimary) {
      ctx.save();
      const ringR = sizePx * (flags.isDragging ? 1.48 : flags.isMoving ? 1.42 : 1.34);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, TWO_PI);

      // Clear valid (emerald) vs invalid (coral-ruby dashed) position highlight
      if (flags.boundaryFlash > 0.2) {
        ctx.strokeStyle = `rgba(255, 168, 120, ${(0.65 + flags.boundaryFlash * 0.35).toFixed(3)})`;
      } else if (flags.isDividing || flags.axisValid) {
        ctx.strokeStyle = flags.isSelected || flags.isDragging || flags.hitFlash > 0.2
          ? 'rgba(116, 244, 198, 0.94)'
          : 'rgba(92, 224, 178, 0.62)';
      } else {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = flags.isSelected || flags.isDragging
          ? 'rgba(255, 118, 130, 0.90)'
          : 'rgba(255, 118, 130, 0.56)';
      }

      ctx.lineWidth = Math.max(1.2, sizePx * (flags.isSelected ? 0.08 : 0.06));
      ctx.stroke();
      ctx.restore();
    }

    // Fast translucent drop-shadow diamond (avoids expensive CPU shadowBlur convolution on mobile)
    if (flags.isPrimary) {
      ctx.beginPath();
      ctx.moveTo(0, -h + 3);
      ctx.lineTo(w + 2, 3);
      ctx.lineTo(0, h + 3);
      ctx.lineTo(-w - 2, 3);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.fill();
    }

    const grad = ctx.createLinearGradient(0, -h, 0, h);
    grad.addColorStop(0, '#fff7e2');
    grad.addColorStop(0.28, tone.core);
    grad.addColorStop(0.68, tone.mid);
    grad.addColorStop(1, tone.deep);

    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, h);
    ctx.lineTo(-w, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    if (flags.hitFlash > 0.04) {
      ctx.save();
      ctx.globalAlpha = flags.hitFlash * (flags.isPrimary ? 0.58 : 0.36);
      ctx.fillStyle = '#fff9e6';
      ctx.fill();
      ctx.restore();
    }

    // Four-facet cut stained-glass jewel shading for rich crystal depth
    // Upper-left (brightest key light)
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(0, 0);
    ctx.lineTo(-w, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 250, 232, 0.36)';
    ctx.fill();

    // Upper-right (soft secondary highlight)
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 244, 212, 0.14)';
    ctx.fill();

    // Lower-right (deep beveled shadow facet)
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(8, 10, 20, 0.28)';
    ctx.fill();

    // Lower-left (subtle cool shadow bevel)
    ctx.beginPath();
    ctx.moveTo(-w, 0);
    ctx.lineTo(0, 0);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(12, 16, 30, 0.14)';
    ctx.fill();

    // Re-trace outer diamond outline for lead came
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, h);
    ctx.lineTo(-w, 0);
    ctx.closePath();

    ctx.lineWidth = Math.max(1.4, sizePx * (flags.isPrimary ? 0.095 : 0.07));
    ctx.strokeStyle = flags.isPrimary && (flags.isSelected || flags.isDividing || flags.hitFlash > 0.2)
      ? '#f5dca2'
      : THEME.leadCame;
    ctx.stroke();

    // Fine internal facet came ribs
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(0, h);
    ctx.moveTo(-w, 0);
    ctx.lineTo(w, 0);
    ctx.lineWidth = Math.max(0.8, sizePx * 0.042);
    ctx.strokeStyle = 'rgba(9, 10, 16, 0.52)';
    ctx.stroke();

    // Crisp specular ridge highlight along upper-left crystal facet
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.80);
    ctx.lineTo(-w * 0.44, -h * 0.07);
    ctx.lineTo(0, -h * 0.15);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 253, 244, 0.52)';
    ctx.fill();

    // Tiny apex star-glint on primary active / dividing / selected shards
    if (flags.isPrimary && (flags.isSelected || flags.isDividing || flags.isHovered || flags.hitFlash > 0.15)) {
      const glintR = Math.max(1.8, sizePx * (0.20 + Math.max(0, breath) * 0.04));
      ctx.save();
      ctx.translate(0, -h * 0.72);
      ctx.strokeStyle = 'rgba(255, 252, 236, 0.92)';
      ctx.lineWidth = Math.max(0.9, sizePx * 0.048);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-glintR, 0);
      ctx.lineTo(glintR, 0);
      ctx.moveTo(0, -glintR);
      ctx.lineTo(0, glintR);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
}
