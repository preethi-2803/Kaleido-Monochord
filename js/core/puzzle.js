/**
 * Exact string ratio puzzle engine for Kaleido Monochord.
 * Pure logic module (no DOM dependencies) evaluating shard division points
 * against exact harmonic ratios, tracking hold-to-lock progress, awarding
 * precision-scaled rewards, and managing level progression.
 */

import { clamp, evaluateAxisAlignment } from '../physics/physics.js';

const PROGRESS_STORAGE_KEY = 'kaleido_monochord_progress_v1';

export const PUZZLE_CONFIG = Object.freeze({
  lockTolerance: 0.020, // Normalized fraction of string length (±2%)
  perfectTolerance: 0.006, // Precision threshold for perfect bonus
  nearThreshold: 0.16, // Distance at which proximity glow & hint activate
  holdSeconds: 0.50, // Steady hold time required to lock a target
  holdDecayRate: 1.8, // Decay speed when sliding off target
  baseTargetReward: 100,
  perfectBonus: 50,
  axisAlignBonus: 100,
  levelClearBonus: 250,
  maxAccuracyBonus: 200,
  maxTimeBonus: 300,
  threeStarAccuracy: 0.90,
  twoStarAccuracy: 0.72,
});

/**
 * Progressive stained-glass harmonic puzzles with misaligned symmetry axes.
 * Every target uses an exact rational monochord division p = L_left / L_total.
 */
export const PUZZLE_LEVELS = Object.freeze([
  Object.freeze({
    id: 'lvl-1',
    name: 'Calm Symmetry',
    description: 'Move a shard onto String 3 at 1:1 and level the rose axis.',
    difficulty: 1,
    difficultyLabel: 'Calm',
    accentKey: 'emerald',
    roseLayout: 'calm',
    tideScale: 0.20,
    tidePeriodSeconds: 16.0,
    timeLimitSeconds: 90,
    parTimeSeconds: 25,
    lockTolerance: 0.022,
    holdSeconds: 0.48,
    guided: true,
    initialAxisOffsetDeg: 10,
    targetAxisAngleDeg: 0,
    targets: Object.freeze([
      Object.freeze({ id: 't1-1', stringId: 'str-3', stringKey: '3', targetP: 1 / 2, segRatio: '1:1', interval: 'Octave', pitchRatio: '2:1' }),
    ]),
  }),
  Object.freeze({
    id: 'lvl-2',
    name: 'Twin Resonance',
    description: 'Balance split-lane targets (S2 2:1 & S5 1:2) and align the axis before time runs out.',
    difficulty: 2,
    difficultyLabel: 'Steady',
    accentKey: 'sapphire',
    roseLayout: 'simple',
    splitLanes: true,
    tideScale: 0.72,
    tidePeriodSeconds: 12.5,
    timeLimitSeconds: 75,
    parTimeSeconds: 36,
    lockTolerance: 0.018,
    holdSeconds: 0.60,
    guided: false,
    initialAxisOffsetDeg: -20,
    targetAxisAngleDeg: 0,
    targets: Object.freeze([
      Object.freeze({ id: 't2-1', stringId: 'str-2', stringKey: '2', lane: 'upper', targetP: 2 / 3, segRatio: '2:1', interval: 'Fifth', pitchRatio: '3:2' }),
      Object.freeze({ id: 't2-2', stringId: 'str-5', stringKey: '5', lane: 'lower', targetP: 1 / 3, segRatio: '1:2', interval: 'Fifth', pitchRatio: '3:2' }),
    ]),
  }),
  Object.freeze({
    id: 'lvl-3',
    name: 'Reversing Tides',
    description: 'Time 3 ratio targets (S1 3:1, S3 4:1, S6 1:1) amid strong alternating tides and a moving shard.',
    difficulty: 3,
    difficultyLabel: 'Dynamic',
    accentKey: 'teal',
    roseLayout: 'ornate',
    tideScale: 1.05,
    tidePeriodSeconds: 9.2,
    timeLimitSeconds: 65,
    parTimeSeconds: 40,
    maxHazardHits: 5,
    lockTolerance: 0.016,
    holdSeconds: 0.70,
    movingShard: Object.freeze({
      enabled: true,
      speed: 0.58,
      radiusRatio: 0.052,
      amplitudeXRatio: 0.60,
      amplitudeYRatio: 0.36,
      knockStrength: 0.40,
    }),
    guided: false,
    initialAxisOffsetDeg: 26,
    targetAxisAngleDeg: 0,
    targets: Object.freeze([
      Object.freeze({ id: 't3-1', stringId: 'str-1', stringKey: '1', targetP: 3 / 4, segRatio: '3:1', interval: 'Fourth', pitchRatio: '4:3' }),
      Object.freeze({ id: 't3-2', stringId: 'str-3', stringKey: '3', targetP: 4 / 5, segRatio: '4:1', interval: 'Major 3rd', pitchRatio: '5:4' }),
      Object.freeze({ id: 't3-3', stringId: 'str-6', stringKey: '6', targetP: 1 / 2, segRatio: '1:1', interval: 'Octave', pitchRatio: '2:1' }),
    ]),
  }),
  Object.freeze({
    id: 'lvl-4',
    name: 'Broken Axis',
    description: 'Steer the severely broken -36° axis and lock 3 ratios around a complex trefoil shard.',
    difficulty: 4,
    difficultyLabel: 'Complex',
    accentKey: 'ruby',
    roseLayout: 'ornate',
    tideScale: 1.28,
    tidePeriodSeconds: 7.6,
    timeLimitSeconds: 56,
    parTimeSeconds: 38,
    maxHazardHits: 4,
    lockTolerance: 0.014,
    holdSeconds: 0.78,
    axisDriftRate: 0.028, // Gentle creep (~1.6°/s) while misaligned; stops once aligned
    movingShard: Object.freeze({
      enabled: true,
      pattern: 'rose3',
      speed: 0.74,
      radiusRatio: 0.054,
      amplitudeXRatio: 0.62,
      amplitudeYRatio: 0.62,
      knockStrength: 0.46,
    }),
    guided: false,
    initialAxisOffsetDeg: -36,
    targetAxisAngleDeg: 0,
    targets: Object.freeze([
      Object.freeze({ id: 't4-1', stringId: 'str-2', stringKey: '2', targetP: 3 / 5, segRatio: '3:2', interval: 'Major 6th', pitchRatio: '5:3' }),
      Object.freeze({ id: 't4-2', stringId: 'str-4', stringKey: '4', targetP: 1 / 4, segRatio: '1:3', interval: 'Fourth', pitchRatio: '4:3' }),
      Object.freeze({ id: 't4-3', stringId: 'str-5', stringKey: '5', targetP: 5 / 6, segRatio: '5:1', interval: 'Minor 3rd', pitchRatio: '6:5' }),
    ]),
  }),
  Object.freeze({
    id: 'lvl-5',
    name: 'Monochord Mastery',
    description: 'Master split lanes, reversing tides, +42° drifting axis, and a 4-lobe shard across 3 final ratios.',
    difficulty: 5,
    difficultyLabel: 'Master',
    accentKey: 'amber',
    roseLayout: 'ornate',
    splitLanes: true,
    tideScale: 1.48,
    tidePeriodSeconds: 6.4,
    timeLimitSeconds: 50,
    parTimeSeconds: 35,
    maxHazardHits: 3,
    lockTolerance: 0.012,
    holdSeconds: 0.84,
    axisDriftRate: 0.042,
    movingShard: Object.freeze({
      enabled: true,
      pattern: 'rose4',
      speed: 0.86,
      radiusRatio: 0.056,
      amplitudeXRatio: 0.64,
      amplitudeYRatio: 0.64,
      knockStrength: 0.50,
    }),
    guided: false,
    initialAxisOffsetDeg: 42,
    targetAxisAngleDeg: 0,
    targets: Object.freeze([
      Object.freeze({ id: 't5-1', stringId: 'str-1', stringKey: '1', lane: 'upper', targetP: 1 / 5, segRatio: '1:4', interval: 'Major 3rd', pitchRatio: '5:4' }),
      Object.freeze({ id: 't5-2', stringId: 'str-3', stringKey: '3', lane: 'upper', targetP: 2 / 5, segRatio: '2:3', interval: 'Major 6th', pitchRatio: '5:3' }),
      Object.freeze({ id: 't5-3', stringId: 'str-6', stringKey: '6', lane: 'lower', targetP: 3 / 5, segRatio: '3:2', interval: 'Major 6th', pitchRatio: '5:3' }),
    ]),
  }),
]);

export const CAMPAIGN_TIME_LIMIT_SECONDS = PUZZLE_LEVELS.reduce(
  (sum, lvl) => sum + (lvl.timeLimitSeconds ?? 0),
  0
);

/**
 * Evaluate the explicit win / lose outcome of the current level.
 * Priority: victory takes precedence if solved simultaneously on final frame.
 * @param {{
 *   levelSolved: boolean,
 *   allComplete: boolean,
 *   timeLimitSeconds: number | null,
 *   elapsedSeconds: number,
 *   hazardHits: number,
 *   maxHazardHits: number | null,
 * }} ctx
 * @returns {'playing' | 'victory' | 'grand_victory' | 'timeout' | 'shattered'}
 */
export function evaluateLevelOutcome(ctx) {
  if (ctx.levelSolved) {
    return ctx.allComplete ? 'grand_victory' : 'victory';
  }
  if (ctx.timeLimitSeconds !== null && ctx.elapsedSeconds >= ctx.timeLimitSeconds) {
    return 'timeout';
  }
  if (ctx.maxHazardHits !== null && ctx.hazardHits >= ctx.maxHazardHits) {
    return 'shattered';
  }
  return 'playing';
}

/**
 * Evaluate exact mathematical alignment of a division point p against a target ratio.
 * @param {number | null} divisionPoint
 * @param {number} targetP
 * @param {number} [tolerance]
 * @returns {{
 *   hasDivider: boolean,
 *   error: number,
 *   absError: number,
 *   centsOffset: number,
 *   accuracy: number,
 *   proximity: number,
 *   isAligned: boolean,
 *   isPerfect: boolean,
 *   direction: -1 | 0 | 1,
 * }}
 */
export function evaluateTargetRatio(
  divisionPoint,
  targetP,
  tolerance = PUZZLE_CONFIG.lockTolerance
) {
  if (divisionPoint === null || !Number.isFinite(divisionPoint)) {
    return {
      hasDivider: false,
      error: 0,
      absError: Infinity,
      centsOffset: 0,
      accuracy: 0,
      proximity: 0,
      isAligned: false,
      isPerfect: false,
      direction: 0,
    };
  }

  const safeP = clamp(divisionPoint, 0.01, 0.99);
  const error = safeP - targetP;
  const absError = Math.abs(error);

  const largerActual = Math.max(safeP, 1 - safeP);
  const largerTarget = Math.max(targetP, 1 - targetP);
  const centsOffset = 1200 * Math.log2(largerTarget / largerActual);

  const isAligned = absError <= tolerance;
  const isPerfect = absError <= PUZZLE_CONFIG.perfectTolerance;
  const accuracy = isAligned ? clamp(1 - absError / tolerance, 0, 1) : 0;
  const proximity = clamp(1 - absError / PUZZLE_CONFIG.nearThreshold, 0, 1);
  const direction = isAligned ? 0 : (error < 0 ? 1 : -1); // +1 means move right toward target

  return {
    hasDivider: true,
    error,
    absError,
    centsOffset,
    accuracy,
    proximity,
    isAligned,
    isPerfect,
    direction,
  };
}

/**
 * Compute reward points for locking a target based on exactness accuracy.
 * @param {number} accuracy
 * @param {boolean} isPerfect
 * @returns {number}
 */
export function calculateTargetReward(accuracy, isPerfect) {
  const precisionPoints = Math.round(accuracy * 50);
  return PUZZLE_CONFIG.baseTargetReward + precisionPoints + (isPerfect ? PUZZLE_CONFIG.perfectBonus : 0);
}

/**
 * Compute completion bonus points scaled by average accuracy and completion time.
 * Works consistently on both timed and untimed levels.
 * @param {{
 *   accuracy: number,
 *   elapsedSeconds: number | null,
 *   parTimeSeconds: number,
 *   timeLimitSeconds?: number | null,
 *   levelIndex: number,
 * }} ctx
 * @returns {{ clearBonus: number, accuracyBonus: number, timeBonus: number, totalBonus: number }}
 */
export function calculateCompletionBonus(ctx) {
  const safeAccuracy = clamp(Number.isFinite(ctx.accuracy) ? ctx.accuracy : 0, 0, 1);
  const clearBonus = PUZZLE_CONFIG.levelClearBonus * (ctx.levelIndex + 1);
  const accuracyBonus = Math.round(safeAccuracy * PUZZLE_CONFIG.maxAccuracyBonus);

  let timeBonus = 0;
  if (ctx.elapsedSeconds !== null && Number.isFinite(ctx.elapsedSeconds) && ctx.elapsedSeconds >= 0) {
    const par = Math.max(1, Number.isFinite(ctx.parTimeSeconds) ? ctx.parTimeSeconds : 30);
    const windowSec = ctx.timeLimitSeconds && ctx.timeLimitSeconds > 0
      ? ctx.timeLimitSeconds
      : par * 2;
    const timeRatio = clamp(1 - ctx.elapsedSeconds / windowSec, 0, 1);
    const speedMult = ctx.elapsedSeconds <= par ? 1.0 : 0.75;
    timeBonus = Math.round(timeRatio * PUZZLE_CONFIG.maxTimeBonus * speedMult);
  }

  return {
    clearBonus,
    accuracyBonus,
    timeBonus,
    totalBonus: clearBonus + accuracyBonus + timeBonus,
  };
}

/**
 * Compute earned star rating (1..3) from accuracy, completion time vs par, and hazard hits.
 * @param {{
 *   accuracy: number,
 *   elapsedSeconds: number | null,
 *   parTimeSeconds: number,
 *   hazardHits?: number,
 * }} ctx
 * @returns {1 | 2 | 3}
 */
export function calculateStarRating(ctx) {
  const safeAcc = clamp(Number.isFinite(ctx.accuracy) ? ctx.accuracy : 0, 0, 1);
  const hits = Number.isFinite(ctx.hazardHits) ? ctx.hazardHits : 0;
  const hasTime = ctx.elapsedSeconds !== null && Number.isFinite(ctx.elapsedSeconds) && ctx.elapsedSeconds >= 0;
  const withinPar = hasTime ? ctx.elapsedSeconds <= ctx.parTimeSeconds : true;

  if (safeAcc >= PUZZLE_CONFIG.threeStarAccuracy && withinPar && hits === 0) {
    return 3;
  }
  if (safeAcc >= PUZZLE_CONFIG.twoStarAccuracy || (hasTime && withinPar)) {
    return 2;
  }
  return 1;
}

/**
 * Stateful puzzle progression controller.
 */
export class PuzzleEngine {
  /**
   * @param {{ storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null }} [options]
   */
  constructor(options = {}) {
    this.storage = options.storage !== undefined
      ? options.storage
      : (typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null);

    this.levelIndex = 0;
    this.score = 0;
    this.levelRunScoreStart = 0;
    this.completedCount = 0;
    this.allComplete = false;
    this.levelSolved = false;
    this.celebrationTimer = 0;
    this.lastRewardMessage = '';
    this.lastRewardTimer = 0;

    // Progression & unlock tracking (Level 1 unlocked by default)
    this.highestUnlockedIndex = 0;
    this.levelCompleted = new Array(PUZZLE_LEVELS.length).fill(false);
    this.bestScores = new Array(PUZZLE_LEVELS.length).fill(0);
    this.bestStars = new Array(PUZZLE_LEVELS.length).fill(0);
    /** @type {Array<number | null>} */
    this.bestTimes = new Array(PUZZLE_LEVELS.length).fill(null);
    this.bestAccuracies = new Array(PUZZLE_LEVELS.length).fill(0);
    /** @type {null | {
     *   levelIndex: number,
     *   accuracy: number,
     *   accuracyPct: number,
     *   elapsedSeconds: number | null,
     *   parTimeSeconds: number,
     *   stars: 1 | 2 | 3,
     *   clearBonus: number,
     *   accuracyBonus: number,
     *   timeBonus: number,
     *   totalBonus: number,
     *   runScore: number,
     *   isNewBestScore: boolean,
     *   isNewBestStars: boolean,
     * }} */
    this.lastCompletionSummary = null;

    /** @type {Array<{
     *   id: string, stringId: string, stringKey: string, targetP: number,
     *   segRatio: string, interval: string, pitchRatio: string,
     *   lockProgress: number, locked: boolean, awarded: boolean,
     *   flash: number, rewardPoints: number,
     *   evaluation: ReturnType<typeof evaluateTargetRatio>,
     * }>} */
    this.targets = [];
    /** @type {{
     *   targetAngleRad: number,
     *   initialOffsetDeg: number,
     *   isAligned: boolean,
     *   awarded: boolean,
     *   errorDeg: number,
     *   absErrorDeg: number,
     *   accuracy: number,
     *   direction: -1 | 0 | 1,
     *   flash: number,
     * }} */
    this.axisChallenge = {
      targetAngleRad: 0,
      initialOffsetDeg: 0,
      isAligned: true,
      awarded: false,
      errorDeg: 0,
      absErrorDeg: 0,
      accuracy: 1,
      direction: 0,
      flash: 0,
    };

    this.loadProgress();
    this.loadLevel(0);
  }

  /**
   * Load persisted unlock progress safely (ignores missing/blocked storage).
   */
  loadProgress() {
    if (!this.storage) return;
    try {
      const raw = this.storage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Number.isInteger(parsed.highestUnlockedIndex)) {
        this.highestUnlockedIndex = clamp(parsed.highestUnlockedIndex, 0, PUZZLE_LEVELS.length - 1);
      }
      if (Array.isArray(parsed.levelCompleted)) {
        this.levelCompleted = PUZZLE_LEVELS.map((_, i) => Boolean(parsed.levelCompleted[i]));
      }
      if (Array.isArray(parsed.bestScores)) {
        this.bestScores = PUZZLE_LEVELS.map((_, i) => {
          const val = Number(parsed.bestScores[i]);
          return Number.isFinite(val) && val > 0 ? Math.round(val) : 0;
        });
      }
      if (Array.isArray(parsed.bestStars)) {
        this.bestStars = PUZZLE_LEVELS.map((_, i) => {
          const val = Number(parsed.bestStars[i]);
          return Number.isFinite(val) ? clamp(Math.floor(val), 0, 3) : 0;
        });
      }
      if (Array.isArray(parsed.bestTimes)) {
        this.bestTimes = PUZZLE_LEVELS.map((_, i) => {
          const rawVal = parsed.bestTimes[i];
          if (rawVal === null || rawVal === undefined) return null;
          const val = Number(rawVal);
          return Number.isFinite(val) && val > 0 ? Math.round(val * 10) / 10 : null;
        });
      }
      if (Array.isArray(parsed.bestAccuracies)) {
        this.bestAccuracies = PUZZLE_LEVELS.map((_, i) => {
          const val = Number(parsed.bestAccuracies[i]);
          return Number.isFinite(val) ? clamp(val, 0, 1) : 0;
        });
      }
    } catch {
      // Ignore storage access errors cleanly
    }
  }

  /**
   * Persist unlock progress safely.
   */
  saveProgress() {
    if (!this.storage) return;
    try {
      this.storage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify({
          highestUnlockedIndex: this.highestUnlockedIndex,
          levelCompleted: this.levelCompleted,
          bestScores: this.bestScores,
          bestStars: this.bestStars,
          bestTimes: this.bestTimes,
          bestAccuracies: this.bestAccuracies,
        })
      );
    } catch {
      // Ignore storage write errors cleanly
    }
  }

  /**
   * Check whether a given 0-based level index is currently unlocked.
   * @param {number} index
   * @returns {boolean}
   */
  isLevelUnlocked(index) {
    return Number.isInteger(index) &&
      index >= 0 &&
      index < PUZZLE_LEVELS.length &&
      index <= this.highestUnlockedIndex;
  }

  /**
   * Jump directly to a level only if it has been unlocked via progression.
   * @param {number} index
   * @returns {boolean} True if selected, false if locked/out of range
   */
  selectLevel(index) {
    if (!this.isLevelUnlocked(index)) return false;
    this.allComplete = false;
    this.loadLevel(index);
    return true;
  }

  /**
   * Build card metadata for all 5 levels to render the Level Selection Screen.
   */
  getLevelSummaryList() {
    return PUZZLE_LEVELS.map((level, index) => ({
      index,
      number: index + 1,
      id: level.id,
      name: level.name,
      description: level.description,
      difficulty: level.difficulty,
      difficultyLabel: level.difficultyLabel,
      accentKey: level.accentKey ?? 'amber',
      roseLayout: level.roseLayout ?? 'ornate',
      targetCount: level.targets.length,
      timeLimitSeconds: level.timeLimitSeconds ?? null,
      parTimeSeconds: level.parTimeSeconds ?? 30,
      splitLanes: Boolean(level.splitLanes),
      hasMovingShard: Boolean(level.movingShard?.enabled),
      hasAxisDrift: Boolean(level.axisDriftRate && level.axisDriftRate > 0),
      unlocked: this.isLevelUnlocked(index),
      completed: Boolean(this.levelCompleted[index]),
      bestScore: this.bestScores[index] ?? 0,
      bestStars: this.bestStars[index] ?? 0,
      bestTime: this.bestTimes[index] ?? null,
      bestAccuracy: this.bestAccuracies[index] ?? 0,
      isCurrent: index === this.levelIndex,
    }));
  }

  getUnlockedCount() {
    return Math.min(PUZZLE_LEVELS.length, this.highestUnlockedIndex + 1);
  }

  getCompletedCount() {
    let count = 0;
    for (const done of this.levelCompleted) {
      if (done) count += 1;
    }
    return count;
  }

  getTotalStars() {
    let sum = 0;
    for (const stars of this.bestStars) {
      sum += clamp(Math.floor(stars || 0), 0, 3);
    }
    return sum;
  }

  getMaxTotalStars() {
    return PUZZLE_LEVELS.length * 3;
  }

  getTotalBestScore() {
    let sum = 0;
    for (const s of this.bestScores) {
      sum += Number.isFinite(s) && s > 0 ? Math.round(s) : 0;
    }
    return sum;
  }

  /**
   * Clear all saved unlock progress back to Level 1 only.
   */
  resetProgress() {
    this.highestUnlockedIndex = 0;
    this.levelCompleted = new Array(PUZZLE_LEVELS.length).fill(false);
    this.bestScores = new Array(PUZZLE_LEVELS.length).fill(0);
    this.bestStars = new Array(PUZZLE_LEVELS.length).fill(0);
    this.bestTimes = new Array(PUZZLE_LEVELS.length).fill(null);
    this.bestAccuracies = new Array(PUZZLE_LEVELS.length).fill(0);
    this.lastCompletionSummary = null;
    if (this.storage) {
      try {
        this.storage.removeItem(PROGRESS_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    this.restartAll();
  }

  getParTimeSeconds() {
    return this.getCurrentLevel().parTimeSeconds ?? 30;
  }

  getInitialAxisAngleRad() {
    const deg = this.getCurrentLevel().initialAxisOffsetDeg ?? 0;
    return (deg * Math.PI) / 180;
  }

  /**
   * Rose-window visual layout preset for the current level ('calm', 'simple', or 'ornate').
   * @returns {'calm' | 'simple' | 'ornate'}
   */
  getRoseLayout() {
    return this.getCurrentLevel().roseLayout ?? 'ornate';
  }

  /**
   * Tide current intensity multiplier for the current level (calm on Level 1).
   * @returns {number}
   */
  getTideScale() {
    return this.getCurrentLevel().tideScale ?? 1.0;
  }

  /**
   * Optional per-level tide cycle period override (faster reversing tide on Level 2+).
   * @returns {number | null}
   */
  getTidePeriodSeconds() {
    return this.getCurrentLevel().tidePeriodSeconds ?? null;
  }

  /**
   * Optional maximum moving-shard collision hits allowed before failure (null = unlimited).
   * @returns {number | null}
   */
  getMaxHazardHits() {
    return this.getCurrentLevel().maxHazardHits ?? null;
  }

  /**
   * Optional countdown time limit in seconds (null for relaxed untimed levels).
   * @returns {number | null}
   */
  getTimeLimitSeconds() {
    return this.getCurrentLevel().timeLimitSeconds ?? null;
  }

  /**
   * Whether the current level renders the split upper/lower twin resonance lanes.
   * @returns {boolean}
   */
  hasSplitLanes() {
    return Boolean(this.getCurrentLevel().splitLanes);
  }

  /**
   * Active lock tolerance for the current level (tighter on harder levels).
   * @returns {number}
   */
  getLockTolerance() {
    return this.getCurrentLevel().lockTolerance ?? PUZZLE_CONFIG.lockTolerance;
  }

  /**
   * Active hold-to-lock duration for the current level (longer on harder levels).
   * @returns {number}
   */
  getHoldSeconds() {
    return this.getCurrentLevel().holdSeconds ?? PUZZLE_CONFIG.holdSeconds;
  }

  /**
   * Optional autonomous moving shard configuration for the current level.
   * @returns {object | null}
   */
  getMovingShardConfig() {
    return this.getCurrentLevel().movingShard ?? null;
  }

  /**
   * Optional gentle drift rate (rad/s) applied while the symmetry axis is misaligned.
   * @returns {number}
   */
  getAxisDriftRate() {
    return this.getCurrentLevel().axisDriftRate ?? 0;
  }

  /**
   * Produce step-by-step guided coaching text & cue target for Level 1 (or concise goal otherwise).
   * @returns {{
   *   step: number,
   *   totalSteps: number,
   *   text: string,
   *   cueTargetId: string | null,
   *   highlightAxisKnob: boolean,
   * }}
   */
  getGuidedHint() {
    const level = this.getCurrentLevel();
    if (this.levelSolved) {
      return {
        step: 3,
        totalSteps: 3,
        text: this.allComplete
          ? 'Grand Harmony achieved — click Replay to play again.'
          : `${level.name} complete! Press Enter or click Next.`,
        cueTargetId: null,
        highlightAxisKnob: false,
      };
    }

    if (!level.guided) {
      const remaining = this.targets.filter((t) => !t.locked).length;
      let text;
      if (remaining === 0 && !this.axisChallenge.isAligned) {
        text = this.targets.length === 2
          ? 'Both targets locked — align the rose axis to 0°!'
          : `All ${this.targets.length} targets locked — align the rose axis to 0°!`;
      } else if (level.splitLanes) {
        text = remaining === 2
          ? 'Split lanes · Lock upper S2 (2:1) & lower S5 (1:2) against the tide'
          : 'One lane locked — hold the opposite lane ratio steady!';
      } else if (level.movingShard?.pattern === 'rose4') {
        text = remaining > 0
          ? `Monochord Mastery · ${remaining} ratio${remaining > 1 ? 's' : ''} left — balance tides, axis & shard!`
          : `All final ratios locked — align the +${level.initialAxisOffsetDeg}° axis for mastery!`;
      } else if (level.movingShard?.pattern === 'rose3') {
        text = remaining > 0
          ? `Broken Axis · Align ${level.initialAxisOffsetDeg}° axis & lock ${remaining} ratio${remaining > 1 ? 's' : ''} (tight ${level.timeLimitSeconds}s limit)`
          : 'All ratios locked — repair the broken axis to 0°!';
      } else if (level.movingShard?.enabled) {
        text = remaining > 0
          ? `Reversing Tides · Lock ${remaining} remaining target${remaining > 1 ? 's' : ''} — watch the moving shard`
          : `All 3 ratios locked — align the +${level.initialAxisOffsetDeg}° axis to 0°!`;
      } else {
        text = level.description;
      }
      return {
        step: 0,
        totalSteps: 0,
        text,
        cueTargetId: this.targets.find((t) => !t.locked)?.id ?? null,
        highlightAxisKnob: !this.axisChallenge.isAligned && remaining === 0,
      };
    }

    // Guided 3-step onboarding flow for Level 1: Calm Symmetry
    const first = this.targets[0];
    if (first && !first.locked) {
      if (!first.evaluation.hasDivider) {
        return {
          step: 1,
          totalSteps: 3,
          text: `Step 1/3 · Drag Amber Prism or press S/Down onto String ${first.stringKey}`,
          cueTargetId: first.id,
          highlightAxisKnob: false,
        };
      }
      return {
        step: 2,
        totalSteps: 3,
        text: first.evaluation.isAligned
          ? `Step 2/3 · Hold steady to lock ${first.segRatio} (${first.interval})…`
          : `Step 2/3 · Slide along String ${first.stringKey} to the glowing ${first.segRatio} center notch`,
        cueTargetId: first.id,
        highlightAxisKnob: false,
      };
    }

    if (!this.axisChallenge.isAligned) {
      return {
        step: 3,
        totalSteps: 3,
        text: 'Step 3/3 · Press Z (or drag top rim knob) to align the axis to 0°',
        cueTargetId: null,
        highlightAxisKnob: true,
      };
    }

    return {
      step: 3,
      totalSteps: 3,
      text: 'Hold calm symmetry to complete Level 1…',
      cueTargetId: null,
      highlightAxisKnob: false,
    };
  }

  getCurrentLevel() {
    return PUZZLE_LEVELS[this.levelIndex];
  }

  getLevelCount() {
    return PUZZLE_LEVELS.length;
  }

  loadLevel(index) {
    this.levelIndex = clamp(index, 0, PUZZLE_LEVELS.length - 1);
    const level = PUZZLE_LEVELS[this.levelIndex];
    this.levelSolved = false;
    this.celebrationTimer = 0;
    this.levelRunScoreStart = this.score;
    this.lastCompletionSummary = null;

    const targetAngleRad = ((level.targetAxisAngleDeg ?? 0) * Math.PI) / 180;
    this.axisChallenge = {
      targetAngleRad,
      initialOffsetDeg: level.initialAxisOffsetDeg ?? 0,
      isAligned: false,
      awarded: false,
      errorDeg: level.initialAxisOffsetDeg ?? 0,
      absErrorDeg: Math.abs(level.initialAxisOffsetDeg ?? 0),
      accuracy: 0,
      direction: (level.initialAxisOffsetDeg ?? 0) > 0 ? -1 : 1,
      flash: 0,
    };

    this.targets = level.targets.map((def) => ({
      ...def,
      lockProgress: 0,
      locked: false,
      awarded: false,
      flash: 0,
      rewardPoints: 0,
      evaluation: evaluateTargetRatio(null, def.targetP),
    }));
  }

  /**
   * Advance puzzle state against monochord strings and optional symmetry axis state.
   * @param {import('../physics/physics.js').MonochordStringState[]} strings
   * @param {number} dtSeconds
   * @param {{ axisAngle: number, symmetryOrder: number } | null} [axisState]
   * @param {{ elapsedSeconds?: number, hazardHits?: number } | null} [runContext]
   * @returns {{
   *   lockedTargets: Array<{ target: object, points: number, isPerfect: boolean }>,
   *   axisJustAligned: boolean,
   *   levelJustSolved: boolean,
   *   levelBonus: number,
   *   completionSummary: typeof this.lastCompletionSummary,
   * }}
   */
  update(strings, dtSeconds, axisState = null, runContext = null) {
    const dt = Math.max(0, dtSeconds);
    const lockedTargets = [];
    let axisJustAligned = false;
    let levelJustSolved = false;
    let levelBonus = 0;
    let completionSummary = null;

    if (this.celebrationTimer > 0) {
      this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
    }
    if (this.lastRewardTimer > 0) {
      this.lastRewardTimer = Math.max(0, this.lastRewardTimer - dt);
    }

    this.axisChallenge.flash = this.axisChallenge.flash > 0.005
      ? this.axisChallenge.flash * Math.exp(-2.8 * dt)
      : 0;

    // Evaluate adjustable symmetry axis alignment if provided
    if (axisState) {
      const axisEval = evaluateAxisAlignment(
        axisState.axisAngle,
        this.axisChallenge.targetAngleRad,
        axisState.symmetryOrder
      );
      this.axisChallenge.isAligned = axisEval.isAligned;
      this.axisChallenge.errorDeg = axisEval.errorDeg;
      this.axisChallenge.absErrorDeg = axisEval.absErrorDeg;
      this.axisChallenge.accuracy = axisEval.accuracy;
      this.axisChallenge.direction = axisEval.direction;

      if (!this.levelSolved && axisEval.isAligned && !this.axisChallenge.awarded) {
        this.axisChallenge.awarded = true;
        this.axisChallenge.flash = 1.0;
        this.score += PUZZLE_CONFIG.axisAlignBonus;
        this.lastRewardMessage = `Axis Aligned! +${PUZZLE_CONFIG.axisAlignBonus}`;
        this.lastRewardTimer = 1.9;
        axisJustAligned = true;
      }
    } else {
      this.axisChallenge.isAligned = true;
    }

    const levelTolerance = this.getLockTolerance();
    const levelHoldSeconds = this.getHoldSeconds();

    for (const target of this.targets) {
      target.flash = target.flash > 0.005 ? target.flash * Math.exp(-2.6 * dt) : 0;

      const str = strings.find((s) => s.id === target.stringId);
      const evalResult = evaluateTargetRatio(
        str ? str.divisionPoint : null,
        target.targetP,
        levelTolerance
      );
      target.evaluation = evalResult;

      if (this.levelSolved) continue;

      if (evalResult.isAligned) {
        if (!target.locked) {
          target.lockProgress = clamp(
            target.lockProgress + dt / levelHoldSeconds,
            0,
            1
          );
          if (target.lockProgress >= 1) {
            target.locked = true;
            target.flash = 1.0;

            if (!target.awarded) {
              target.awarded = true;
              const pts = calculateTargetReward(evalResult.accuracy, evalResult.isPerfect);
              target.rewardPoints = pts;
              this.score += pts;
              this.lastRewardMessage = evalResult.isPerfect
                ? `Perfect ${target.segRatio}! +${pts}`
                : `Locked ${target.segRatio}! +${pts}`;
              this.lastRewardTimer = 2.0;
              lockedTargets.push({ target, points: pts, isPerfect: evalResult.isPerfect });
            }
          }
        }
      } else {
        target.locked = false;
        target.lockProgress = Math.max(
          0,
          target.lockProgress - dt * PUZZLE_CONFIG.holdDecayRate
        );
      }
    }

    const allTargetsLocked = this.targets.length > 0 && this.targets.every((t) => t.locked);
    if (!this.levelSolved && allTargetsLocked && this.axisChallenge.isAligned) {
      this.levelSolved = true;
      this.completedCount += 1;
      levelJustSolved = true;

      const accuracy = this.getAverageAccuracy();
      const parTimeSeconds = this.getParTimeSeconds();
      const timeLimitSeconds = this.getTimeLimitSeconds();
      const hasRunContext = runContext !== null && runContext !== undefined;
      const elapsedSeconds = hasRunContext && Number.isFinite(runContext.elapsedSeconds) && runContext.elapsedSeconds >= 0
        ? runContext.elapsedSeconds
        : null;
      const hazardHits = hasRunContext && Number.isFinite(runContext.hazardHits)
        ? Math.max(0, Math.floor(runContext.hazardHits))
        : 0;

      const breakdown = calculateCompletionBonus({
        accuracy,
        elapsedSeconds,
        parTimeSeconds,
        timeLimitSeconds,
        levelIndex: this.levelIndex,
      });

      const appliedAccuracyBonus = hasRunContext ? breakdown.accuracyBonus : 0;
      const appliedTimeBonus = hasRunContext ? breakdown.timeBonus : 0;
      levelBonus = breakdown.clearBonus + appliedAccuracyBonus + appliedTimeBonus;
      this.score += levelBonus;
      this.celebrationTimer = 2.2;

      const stars = calculateStarRating({
        accuracy,
        elapsedSeconds,
        parTimeSeconds,
        hazardHits,
      });

      // Mark completed, record best score/stars/time/accuracy, and unlock the next level
      this.levelCompleted[this.levelIndex] = true;
      const runPoints = Math.max(0, this.score - this.levelRunScoreStart);
      const isNewBestScore = runPoints > this.bestScores[this.levelIndex];
      if (isNewBestScore) {
        this.bestScores[this.levelIndex] = runPoints;
      }
      const isNewBestStars = stars > this.bestStars[this.levelIndex];
      if (isNewBestStars) {
        this.bestStars[this.levelIndex] = stars;
      }
      if (elapsedSeconds !== null) {
        const roundedTime = Math.round(elapsedSeconds * 10) / 10;
        const prevBestTime = this.bestTimes[this.levelIndex];
        if (prevBestTime === null || roundedTime < prevBestTime) {
          this.bestTimes[this.levelIndex] = roundedTime;
        }
      }
      if (accuracy > this.bestAccuracies[this.levelIndex]) {
        this.bestAccuracies[this.levelIndex] = accuracy;
      }
      if (this.levelIndex + 1 < PUZZLE_LEVELS.length && this.highestUnlockedIndex < this.levelIndex + 1) {
        this.highestUnlockedIndex = this.levelIndex + 1;
      }
      this.saveProgress();

      completionSummary = {
        levelIndex: this.levelIndex,
        accuracy,
        accuracyPct: Math.round(accuracy * 100),
        elapsedSeconds,
        parTimeSeconds,
        stars,
        clearBonus: breakdown.clearBonus,
        accuracyBonus: appliedAccuracyBonus,
        timeBonus: appliedTimeBonus,
        totalBonus: levelBonus,
        runScore: runPoints,
        isNewBestScore,
        isNewBestStars,
      };
      this.lastCompletionSummary = completionSummary;

      if (this.levelIndex >= PUZZLE_LEVELS.length - 1) {
        this.allComplete = true;
        this.lastRewardMessage = `Grand Harmony! ${'★'.repeat(stars)} +${levelBonus}`;
      } else {
        this.lastRewardMessage = `Solved! ${'★'.repeat(stars)} +${levelBonus}`;
      }
      this.lastRewardTimer = 3.2;
    }

    return { lockedTargets, axisJustAligned, levelJustSolved, levelBonus, completionSummary };
  }

  /**
   * Move to the next puzzle level (wraps around if restarting after completion).
   * @returns {boolean} True if advanced to a new level
   */
  nextLevel() {
    if (this.levelIndex < PUZZLE_LEVELS.length - 1) {
      this.loadLevel(this.levelIndex + 1);
      return true;
    }
    return false;
  }

  /**
   * Reset current level progress cleanly without wiping total score.
   */
  resetCurrentLevel() {
    this.loadLevel(this.levelIndex);
  }

  /**
   * Full campaign reset.
   */
  restartAll() {
    this.score = 0;
    this.completedCount = 0;
    this.allComplete = false;
    this.lastRewardMessage = '';
    this.lastRewardTimer = 0;
    this.loadLevel(0);
  }

  getLockedCount() {
    let count = 0;
    for (const t of this.targets) {
      if (t.locked) count += 1;
    }
    return count;
  }

  /**
   * Average accuracy (0..1) across targets currently aligned or locked.
   * @returns {number}
   */
  getAverageAccuracy() {
    let sum = 0;
    let count = 0;
    for (const t of this.targets) {
      if (t.locked) {
        sum += Math.max(t.evaluation.accuracy, 0.85);
        count += 1;
      } else if (t.evaluation.hasDivider) {
        sum += t.evaluation.proximity * 0.6;
        count += 1;
      }
    }
    return count > 0 ? sum / count : 0;
  }
}
