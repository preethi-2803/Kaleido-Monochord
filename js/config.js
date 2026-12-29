/**
 * Centralized configuration for Kaleido Monochord.
 * Keeps theme colors, rose window geometry ratios, and timing constants in one place.
 */

export const APP_CONFIG = Object.freeze({
  title: 'Kaleido Monochord',
  version: '0.1.0',
  maxDpr: 2,
  fixedDeltaSeconds: 1 / 60,
  maxFrameDeltaSeconds: 0.05,
});

/**
 * Stained glass cathedral color palette.
 * Jewel tones inspired by Gothic rose windows paired with deep stone & lead came.
 */
export const THEME = Object.freeze({
  obsidian: '#07080e',
  cathedralDark: '#0c0e17',
  stoneOuter: '#1b1d29',
  stoneMid: '#272a39',
  stoneHighlight: '#464a61',
  leadCame: '#090a10',
  leadSheen: '#232635',
  brassHairline: 'rgba(222, 187, 114, 0.34)',

  glass: Object.freeze({
    sapphire: Object.freeze({ core: '#6fa4ff', mid: '#2f5fd0', deep: '#132459' }),
    ruby: Object.freeze({ core: '#ff7d95', mid: '#c62f53', deep: '#4f0f24' }),
    amber: Object.freeze({ core: '#ffe08a', mid: '#d88c28', deep: '#5c3108' }),
    emerald: Object.freeze({ core: '#6ee7c8', mid: '#1f8e76', deep: '#0b3830' }),
    amethyst: Object.freeze({ core: '#c29bff', mid: '#7143c9', deep: '#2b1557' }),
    teal: Object.freeze({ core: '#6ce0f5', mid: '#1a88ab', deep: '#0b3145' }),
  }),

  petalOrder: Object.freeze([
    'sapphire',
    'ruby',
    'amber',
    'emerald',
    'amethyst',
    'teal',
  ]),
});

/**
 * Normalized radial ratios relative to the main rose window radius (R = 1.0).
 * Modifying these updates both rendering and coordinate helpers consistently.
 */
export const ROSE_GEOMETRY = Object.freeze({
  petals: 12,
  outerBorderSegments: 24,
  paddingFactor: 0.415, // Fraction of min(viewportWidth, viewportHeight) used as outer radius
  outerStoneRatio: 1.06,
  outerRimRatio: 0.99,
  outerBorderOuterRatio: 0.95,
  outerBorderInnerRatio: 0.84,
  petalOuterRatio: 0.82,
  petalInnerRatio: 0.50,
  medallionRingRatio: 0.43,
  medallionRadiusRatio: 0.068,
  innerRosetteOuterRatio: 0.34,
  innerRosetteInnerRatio: 0.16,
  oculusOuterRatio: 0.145,
  oculusInnerRatio: 0.088,
});

/**
 * Default shortcut bindings mapped to descriptive actions.
 * Gameplay actions can be added here when gameplay development begins.
 */
export const KEY_BINDINGS = Object.freeze({
  toggleInfo: Object.freeze(['KeyH', 'KeyI']),
  toggleLight: Object.freeze(['KeyL']),
  resetView: Object.freeze(['KeyR']),
});
