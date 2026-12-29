/**
 * Core game / scene controller module for Kaleido Monochord.
 * Coordinates state, lifecycle hooks, keyboard/mouse interactions, and rendering
 * across the stained glass rose window, monochord strings, and symmetry shards.
 */

import { APP_CONFIG, AXIS_CONFIG, INTERACTION_CONFIG } from '../config.js';
import { AssetManager } from '../assets/assets.js';
import { PhysicsWorld, clamp, getChordHalfSpan } from '../physics/physics.js';
import { InputManager } from '../input/input.js';
import { UIManager } from '../ui/ui.js';
import { RoseWindowRenderer } from '../render/roseWindow.js';
import { SceneRenderer } from '../render/sceneRenderer.js';
import { PuzzleEngine, evaluateLevelOutcome } from './puzzle.js';
import { AudioManager } from '../audio/audio.js';
import { SettingsManager } from './settings.js';

/**
 * Valid high-level application modes.
 * @enum {string}
 */
export const GAME_MODES = Object.freeze({
  BOOTING: 'Booting',
  MENU: 'Menu',
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  LEVEL_SELECT: 'Levels',
  VICTORY: 'Victory',
  FAILURE: 'Failed',
});

export class KaleidoGame {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas rendering context.');
    }
    this.ctx = context;

    this.mode = GAME_MODES.BOOTING;
    this.menuOpen = true;
    this.howtoOpen = false;
    this.howtoReturnScreen = 'menu';
    this.settingsOpen = false;
    this.settingsReturnScreen = 'menu';
    this.levelsReturnScreen = 'menu';
    this.paused = false;
    this.levelSelectOpen = false;
    this.timedOut = false;
    /** @type {'none' | 'victory' | 'grand_victory' | 'timeout' | 'shattered'} */
    this.outcome = 'none';
    this.levelTimerSeconds = 0;
    this.lightEnabled = true;
    this.infoOpen = false;
    this.dpr = 1;
    this.width = 1;
    this.height = 1;

    this.running = false;
    this.rafId = 0;
    this.lastTimestamp = 0;
    this.fpsSmoothed = 0;

    // Interactive pointer state
    this.draggedShardIndex = -1;
    this.dragOffsetX = 0;
    this.dragOffsetY = 0;
    /** @type {string | null} */
    this.draggedStringId = null;
    this.lastStatusText = '';
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.needsStaticRedraw = true;

    this.reducedMotionMedia =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    this.reducedMotion = Boolean(this.reducedMotionMedia?.matches);

    // Core subsystems
    this.assets = new AssetManager();
    this.settings = new SettingsManager();
    this.audio = new AudioManager();
    this.physics = new PhysicsWorld();

    // Hydrate saved settings into runtime state on startup
    const saved = this.settings.getAll();
    this.lightEnabled = saved.ambientLight;
    this.audio.setMuted(saved.muted);
    this.audio.setMusicVolume(saved.musicVolume);
    this.audio.setSfxVolume(saved.sfxVolume);
    this.physics.symmetryOrder = saved.symmetryOrder;
    this.osReducedMotion = this.reducedMotion;
    this.reducedMotion = this.osReducedMotion || saved.reducedMotion;
    this.puzzle = new PuzzleEngine();
    this.roseRenderer = new RoseWindowRenderer(this.assets);
    this.sceneRenderer = new SceneRenderer();
    this.input = new InputManager(this.canvas, {
      onAction: (action) => this.handleAction(action),
      onPointerDown: (pointer) => this.handlePointerDown(pointer),
      onPointerMove: (pointer) => this.handlePointerMove(pointer),
      onPointerUp: () => this.handlePointerUp(),
      onWheel: (deltaY, _pointer, shiftKey) => this.handleWheel(deltaY, shiftKey),
      getBounds: () => this.physics.bounds,
    });
    this.ui = new UIManager({
      onToggleLight: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleLight(); },
      onToggleInfo: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleInfo(); },
      onToggleMute: () => this.toggleMute(),
      onMusicVolume: (val) => {
        this.audio.unlock();
        this.audio.setMusicVolume(val);
        this.settings.set('musicVolume', this.audio.musicVolume);
        this.syncAudioUi();
      },
      onSfxVolume: (val) => {
        this.audio.unlock();
        this.audio.setSfxVolume(val);
        this.settings.set('sfxVolume', this.audio.sfxVolume);
        this.syncAudioUi();
      },
      onToggleFullscreen: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleFullscreen(); },
      onToggleReducedMotion: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleReducedMotion(); },
      onToggleGuides: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleSettingFlag('showGuides'); },
      onToggleBadges: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleSettingFlag('showRatioBadges'); },
      onToggleTideAssist: () => { this.audio.unlock(); this.audio.playButtonClick(); this.toggleTideAssist(); },
      onChangeDefaultSymmetry: (order) => { this.audio.unlock(); this.audio.playButtonClick(); this.setDefaultSymmetry(order); },
      onResetSettings: () => { this.audio.unlock(); this.audio.playButtonClick(); this.resetAllSettings(); },
      onMenuPlay: () => { this.audio.unlock(); this.audio.playButtonClick(); this.startPlayFromMenu(); },
      onReturnToMenu: () => { this.audio.unlock(); this.audio.playButtonClick(); this.openMainMenu(); },
      onOpenHowTo: () => { this.audio.unlock(); this.audio.playButtonClick(); this.openHowTo(); },
      onCloseHowTo: () => { this.audio.unlock(); this.audio.playButtonClick(); this.closeHowTo(); },
      onOpenSettings: () => { this.audio.unlock(); this.audio.playButtonClick(); this.openSettings(); },
      onCloseSettings: () => { this.audio.unlock(); this.audio.playButtonClick(); this.closeSettings(); },
      onResetProgress: () => { this.audio.unlock(); this.audio.playButtonClick(); this.resetAllProgress(); },
      onTogglePause: () => { this.audio.unlock(); this.audio.playButtonClick(); this.togglePause(); },
      onOpenLevels: () => { this.audio.unlock(); this.audio.playButtonClick(); this.openLevelSelect(); },
      onCloseLevels: () => { this.audio.unlock(); this.audio.playButtonClick(); this.closeLevelSelect(); },
      onSelectLevel: (idx) => { this.audio.unlock(); this.audio.playButtonClick(); this.selectLevel(idx); },
      onFlipTide: () => { this.audio.unlock(); this.flipTide(); },
      onCycleSymmetry: () => { this.audio.unlock(); this.audio.playButtonClick(); this.cycleSymmetry(); },
      onReset: () => { this.audio.unlock(); this.audio.playButtonClick(); this.resetScene(); },
      onRestartAll: () => { this.audio.unlock(); this.audio.playButtonClick(); this.restartCampaign(); },
      onNextPuzzle: () => { this.audio.unlock(); this.audio.playButtonClick(); this.advancePuzzle(); },
    });

    this.handleMotionChange = (event) => {
      this.osReducedMotion = Boolean(event.matches);
      this.reducedMotion = this.osReducedMotion || this.settings.getAll().reducedMotion;
    };
    this.reducedMotionMedia?.addEventListener?.('change', this.handleMotionChange);
    this.handleFullscreenChange = () => this.syncSettingsUi();
    document.addEventListener?.('fullscreenchange', this.handleFullscreenChange);
    this.handleOrientationResize = () => this.resize();
    window.addEventListener?.('orientationchange', this.handleOrientationResize);
  }

  /**
   * Load assets, initialize scene bounds, and enter Active mode.
   * @returns {Promise<void>}
   */
  applyLevelEnvironment() {
    const assistFactor = this.settings.getAll().tideAssist ? 0.5 : 1.0;
    this.physics.setAxisAngle(this.puzzle.getInitialAxisAngleRad());
    this.physics.setTideScale(this.puzzle.getTideScale() * assistFactor);
    this.physics.setTidePeriod(this.puzzle.getTidePeriodSeconds());
    this.physics.setMovingShardConfig(this.puzzle.getMovingShardConfig());
    this.roseRenderer.bake(this.physics.bounds, this.dpr, this.puzzle.getRoseLayout());
  }

  getTimerDisplaySeconds() {
    const limit = this.puzzle.getTimeLimitSeconds();
    if (limit === null) return this.levelTimerSeconds;
    return Math.max(0, limit - this.levelTimerSeconds);
  }

  isTimerUrgent() {
    const limit = this.puzzle.getTimeLimitSeconds();
    return limit !== null && !this.puzzle.levelSolved && this.getTimerDisplaySeconds() <= 10;
  }

  async init() {
    await this.assets.load();
    this.resize();
    this.applyLevelEnvironment();
    // Present the ornate stained glass rose window animated behind the Main Menu
    this.roseRenderer.bake(this.physics.bounds, this.dpr, 'ornate');
    this.menuOpen = true;
    this.mode = GAME_MODES.MENU;
    this.syncUiLabels();
    this.startLoop();
  }

  /**
   * Resize backing canvas buffer cleanly for responsive layout & DPR crispness.
   */
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width || window.innerWidth));
    const height = Math.max(1, Math.round(rect.height || window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, APP_CONFIG.maxDpr);

    this.width = width;
    this.height = height;
    this.dpr = dpr;

    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bounds = this.physics.setViewport(width, height);
    this.roseRenderer.bake(bounds, dpr);
    this.needsStaticRedraw = true;
  }

  /**
   * Handle named keyboard actions emitted by InputManager.
   * @param {string} action
   */
  handleAction(action) {
    this.audio.unlock();
    switch (action) {
      case 'toggleInfo':
        this.toggleInfo();
        break;
      case 'toggleMute':
        this.toggleMute();
        break;
      case 'togglePause':
        if (this.howtoOpen) {
          this.closeHowTo();
        } else if (this.settingsOpen) {
          this.closeSettings();
        } else if (this.levelSelectOpen) {
          this.closeLevelSelect();
        } else if (!this.menuOpen && this.outcome === 'none') {
          this.togglePause();
        }
        break;
      case 'toggleLevels':
        if (this.howtoOpen || this.settingsOpen) break;
        this.toggleLevelSelect();
        break;
      case 'toggleLight':
        this.toggleLight();
        break;
      case 'flipTide':
        if (!this.isInputBlocked()) this.flipTide();
        break;
      case 'cycleSymmetry':
        if (!this.isInputBlocked()) this.cycleSymmetry();
        break;
      case 'cycleShardNext':
        if (!this.isInputBlocked()) {
          this.physics.cycleSelectedShard(1);
          this.syncUiLabels();
        }
        break;
      case 'cycleShardPrev':
        if (!this.isInputBlocked()) {
          this.physics.cycleSelectedShard(-1);
          this.syncUiLabels();
        }
        break;
      case 'pluckActive':
        if (!this.isInputBlocked()) {
          const struck = this.physics.pluckNearestToSelectedShard();
          if (struck) this.audio.playStringPluck(struck.ratio, struck.divisionPoint, 0.9, 'whole');
        }
        break;
      case 'nextPuzzle':
        if (this.menuOpen || this.howtoOpen || this.settingsOpen || this.levelSelectOpen) break;
        if (this.outcome === 'timeout' || this.outcome === 'shattered') {
          this.resetScene();
        } else if (!this.paused && this.puzzle.levelSolved) {
          this.advancePuzzle();
        }
        break;
      case 'resetView':
        if (this.menuOpen || this.howtoOpen || this.settingsOpen || this.levelSelectOpen) break;
        this.resetScene();
        break;
      case 'pluck1':
      case 'pluck2':
      case 'pluck3':
      case 'pluck4':
      case 'pluck5':
      case 'pluck6': {
        if (!this.isInputBlocked()) {
          const index = Number(action.slice(-1)) - 1;
          const struck = this.physics.pluckString(index, 0.92, 0);
          if (struck) this.audio.playStringPluck(struck.ratio, struck.divisionPoint, 0.92, 'whole');
        }
        break;
      }
      default:
        break;
    }
  }

  /**
   * Pointer down: grab a symmetry shard if hit, otherwise grab/pluck a monochord string.
   * @param {import('../input/input.js').PointerState} pointer
   */
  isInputBlocked() {
    return this.menuOpen || this.howtoOpen || this.settingsOpen || this.paused || this.outcome !== 'none' || this.levelSelectOpen;
  }

  handlePointerDown(pointer) {
    this.audio.unlock();
    if (this.isInputBlocked() || !pointer.primaryDown) return;

    const touchScale = pointer.pointerType === 'touch' ? 1.48 : 1;

    // 1. Grab the outer-rim axis rotation handle first if clicked / tapped
    if (this.physics.hitTestAxisHandle(pointer.xRatio, pointer.yRatio, touchScale)) {
      this.physics.axisHandleDragging = true;
      this.audio.playShardGrab();
      this.updateCursor(pointer);
      return;
    }

    const shardIdx = this.physics.hitTestShard(pointer.xRatio, pointer.yRatio, touchScale);
    if (shardIdx !== -1) {
      this.draggedShardIndex = shardIdx;
      const shard = this.physics.shards[shardIdx];
      this.dragOffsetX = shard.xRatio - pointer.xRatio;
      this.dragOffsetY = shard.yRatio - pointer.yRatio;
      this.physics.beginShardDrag(
        shardIdx,
        pointer.xRatio + this.dragOffsetX,
        pointer.yRatio + this.dragOffsetY
      );
      this.audio.playShardGrab();
      this.updateCursor(pointer);
      this.syncUiLabels();
      return;
    }

    const hitString = this.physics.hitTestString(pointer.xRatio, pointer.yRatio, touchScale);
    if (hitString) {
      this.draggedStringId = hitString.id;
      const { xHalfRatio } = getChordHalfSpan(hitString.yRatio);
      const normX = xHalfRatio > 0 ? clamp(pointer.xRatio / xHalfRatio, -0.92, 0.92) : 0;
      const pluckT = (normX + 1) * 0.5;
      hitString.dragPosT = pluckT;
      this.physics.pluckString(hitString.id, 0.85, normX);
      const seg = hitString.divisionPoint !== null
        ? (pluckT < hitString.divisionPoint ? 'left' : 'right')
        : 'whole';
      this.audio.playStringPluck(hitString.ratio, hitString.divisionPoint, 0.85, seg);
      hitString.dragOffsetY = clamp(
        pointer.yRatio - hitString.yRatio,
        -INTERACTION_CONFIG.stringMaxAmplitudeRatio,
        INTERACTION_CONFIG.stringMaxAmplitudeRatio
      );
      this.updateCursor(pointer);
    }
  }

  /**
   * Pointer move: drag active shard, bow active string, or strum across strings.
   * @param {import('../input/input.js').PointerState} pointer
   */
  handlePointerMove(pointer) {
    if (this.isInputBlocked()) return;
    if (this.physics.axisHandleDragging) {
      const angle = Math.atan2(pointer.yRatio, pointer.xRatio) + Math.PI / 2;
      this.physics.setAxisAngle(angle);
      this.updateCursor(pointer);
      return;
    }

    if (this.draggedShardIndex !== -1) {
      this.physics.setShardDragTarget(
        this.draggedShardIndex,
        pointer.xRatio + this.dragOffsetX,
        pointer.yRatio + this.dragOffsetY
      );
      this.updateCursor(pointer);
      return;
    }

    if (this.draggedStringId) {
      const str = this.physics.strings.find((s) => s.id === this.draggedStringId);
      if (str) {
        const { xHalfRatio } = getChordHalfSpan(str.yRatio);
        const normX = xHalfRatio > 0 ? clamp(pointer.xRatio / xHalfRatio, -0.92, 0.92) : 0;
        str.dragPosT = (normX + 1) * 0.5;
        const delta = pointer.yRatio - str.yRatio;
        const maxPull = INTERACTION_CONFIG.stringMaxAmplitudeRatio * 1.15;
        if (Math.abs(delta) > maxPull * 1.45) {
          this.physics.pluckString(str.id, 1.0, normX);
          this.draggedStringId = null;
        } else {
          str.dragOffsetY = clamp(delta, -maxPull, maxPull);
        }
      }
      this.updateCursor(pointer);
      return;
    }

    // Gentle strum when dragging mouse across strings outside a shard
    if (pointer.primaryDown && pointer.inside) {
      for (const str of this.physics.strings) {
        const crossedUp = pointer.prevYRatio > str.yRatio && pointer.yRatio <= str.yRatio;
        const crossedDown = pointer.prevYRatio < str.yRatio && pointer.yRatio >= str.yRatio;
        if (crossedUp || crossedDown) {
          const { xHalfRatio } = getChordHalfSpan(str.yRatio);
          if (Math.abs(pointer.xRatio) <= xHalfRatio) {
            const normX = xHalfRatio > 0 ? pointer.xRatio / xHalfRatio : 0;
            this.physics.pluckString(str.id, 0.85, normX);
          }
        }
      }
    }

    this.physics.updateHover(pointer.xRatio, pointer.yRatio, pointer.inside);
    this.updateCursor(pointer);
  }

  /**
   * Pointer up: drop any dragged shard or release any bowed monochord string.
   */
  handlePointerUp() {
    if (this.physics.axisHandleDragging) {
      this.physics.axisHandleDragging = false;
    }

    if (this.draggedShardIndex !== -1) {
      this.physics.endShardDrag(this.draggedShardIndex);
      this.draggedShardIndex = -1;
      this.audio.playShardDrop();
    }

    if (this.draggedStringId) {
      const str = this.physics.strings.find((s) => s.id === this.draggedStringId);
      if (str && Math.abs(str.dragOffsetY) > 0.002) {
        const strength = clamp(
          Math.abs(str.dragOffsetY) / INTERACTION_CONFIG.stringMaxAmplitudeRatio,
          0.35,
          1.15
        );
        this.physics.pluckString(str.id, strength, str.pluckPointX);
      } else if (str) {
        str.dragOffsetY = 0;
      }
      this.draggedStringId = null;
    }

    this.updateCursor(this.input.pointer);
  }

  /**
   * Mouse wheel rotates the selected shard; Shift+Wheel rotates symmetry axes.
   * @param {number} deltaY
   * @param {boolean} [shiftKey]
   */
  handleWheel(deltaY, shiftKey = false) {
    if (this.isInputBlocked() || deltaY === 0) return;
    const dir = deltaY > 0 ? 1 : -1;
    if (shiftKey) {
      this.physics.rotateAxesBy(dir * AXIS_CONFIG.wheelRotateStep);
    } else {
      this.physics.rotateSelectedShard(dir * INTERACTION_CONFIG.shardRotationWheelStep);
    }
  }

  /**
   * Update cursor hint to communicate axis rotation, shard grabbing, and string plucking.
   * @param {import('../input/input.js').PointerState} pointer
   */
  updateCursor(pointer) {
    if (this.physics.axisHandleDragging || this.draggedShardIndex !== -1) {
      this.canvas.style.cursor = 'grabbing';
      return;
    }
    if (this.draggedStringId) {
      this.canvas.style.cursor = 'ns-resize';
      return;
    }
    if (pointer.inside) {
      if (this.physics.axisHandleHovered || this.physics.shards.some((s) => s.hovered)) {
        this.canvas.style.cursor = 'grab';
        return;
      }
      if (this.physics.strings.some((s) => s.hovered)) {
        this.canvas.style.cursor = 'pointer';
        return;
      }
    }
    this.canvas.style.cursor = 'crosshair';
  }

  toggleLight() {
    this.lightEnabled = !this.lightEnabled;
    this.settings.set('ambientLight', this.lightEnabled);
    this.syncUiLabels();
  }

  toggleMute() {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    this.settings.set('muted', muted);
    this.syncAudioUi();
  }

  toggleReducedMotion() {
    const next = !this.settings.getAll().reducedMotion;
    this.settings.set('reducedMotion', next);
    this.reducedMotion = this.osReducedMotion || next;
    this.syncSettingsUi();
  }

  toggleSettingFlag(key) {
    const cur = this.settings.getAll()[key];
    this.settings.set(key, !cur);
    this.syncUiLabels();
  }

  toggleTideAssist() {
    const next = !this.settings.getAll().tideAssist;
    this.settings.set('tideAssist', next);
    const assistFactor = next ? 0.5 : 1.0;
    this.physics.setTideScale(this.puzzle.getTideScale() * assistFactor);
    this.syncUiLabels();
  }

  setDefaultSymmetry(order) {
    this.settings.set('symmetryOrder', order);
    this.physics.symmetryOrder = this.settings.getAll().symmetryOrder;
    this.physics.updateShardAxisValidity();
    this.syncUiLabels();
  }

  toggleFullscreen() {
    const el = document.documentElement;
    if (typeof document.fullscreenElement === 'undefined' || !el?.requestFullscreen) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      el.requestFullscreen().catch(() => {});
    }
  }

  resetAllSettings() {
    const defaults = this.settings.resetDefaults();
    this.lightEnabled = defaults.ambientLight;
    this.reducedMotion = this.osReducedMotion || defaults.reducedMotion;
    this.audio.setMuted(defaults.muted);
    this.audio.setMusicVolume(defaults.musicVolume);
    this.audio.setSfxVolume(defaults.sfxVolume);
    this.physics.symmetryOrder = defaults.symmetryOrder;
    this.physics.setTideScale(this.puzzle.getTideScale());
    this.physics.updateShardAxisValidity();
    this.syncUiLabels();
  }

  syncSettingsUi() {
    const s = this.settings.getAll();
    const fullscreenSupported = Boolean(document.documentElement?.requestFullscreen);
    const isFullscreen = Boolean(document.fullscreenElement);
    this.ui.setSettingsState({
      ambientLight: s.ambientLight,
      reducedMotion: s.reducedMotion,
      symmetryOrder: s.symmetryOrder,
      showGuides: s.showGuides,
      showRatioBadges: s.showRatioBadges,
      tideAssist: s.tideAssist,
      isFullscreen,
      fullscreenSupported,
    });
  }

  syncAudioUi() {
    this.ui.setAudioState({
      muted: this.audio.muted,
      musicVolume: this.audio.musicVolume,
      sfxVolume: this.audio.sfxVolume,
      status: this.audio.getStatus(),
    });
  }

  toggleInfo() {
    this.infoOpen = !this.infoOpen;
    this.ui.setInfoOpen(this.infoOpen);
  }

  cycleSymmetry() {
    this.physics.cycleSymmetryOrder();
    this.syncUiLabels();
  }

  flipTide() {
    const next = this.physics.flipTide();
    this.audio.playTideFlip(next);
    this.syncUiLabels();
  }

  openMainMenu() {
    this.menuOpen = true;
    this.howtoOpen = false;
    this.settingsOpen = false;
    this.levelSelectOpen = false;
    this.paused = false;
    this.mode = GAME_MODES.MENU;
    this.handlePointerUp();
    this.physics.setKeyboardMoveVector(0, 0);
    this.physics.setAxisRotateInput(0);
    this.roseRenderer.bake(this.physics.bounds, this.dpr, 'ornate');
    this.syncUiLabels();
  }

  startPlayFromMenu() {
    this.menuOpen = false;
    this.howtoOpen = false;
    this.settingsOpen = false;
    this.levelSelectOpen = false;
    this.paused = false;
    this.timedOut = false;
    this.outcome = 'none';
    this.mode = GAME_MODES.ACTIVE;
    this.applyLevelEnvironment();
    this.syncUiLabels();
  }

  openHowTo() {
    this.howtoReturnScreen = this.menuOpen ? 'menu' : (this.paused ? 'paused' : 'active');
    this.howtoOpen = true;
    this.settingsOpen = false;
    this.syncUiLabels();
  }

  closeHowTo() {
    this.howtoOpen = false;
    if (this.howtoReturnScreen === 'menu') {
      this.menuOpen = true;
      this.mode = GAME_MODES.MENU;
    } else if (this.howtoReturnScreen === 'paused') {
      this.paused = true;
      this.mode = GAME_MODES.PAUSED;
    } else {
      this.mode = GAME_MODES.ACTIVE;
    }
    this.syncUiLabels();
  }

  openSettings() {
    this.settingsReturnScreen = this.menuOpen ? 'menu' : (this.paused ? 'paused' : 'active');
    this.settingsOpen = true;
    this.howtoOpen = false;
    this.syncUiLabels();
  }

  closeSettings() {
    this.settingsOpen = false;
    if (this.settingsReturnScreen === 'menu') {
      this.menuOpen = true;
      this.mode = GAME_MODES.MENU;
    } else if (this.settingsReturnScreen === 'paused') {
      this.paused = true;
      this.mode = GAME_MODES.PAUSED;
    } else {
      this.mode = GAME_MODES.ACTIVE;
    }
    this.syncUiLabels();
  }

  resetAllProgress() {
    this.puzzle.resetProgress();
    this.levelTimerSeconds = 0;
    this.outcome = 'none';
    this.timedOut = false;
    this.draggedShardIndex = -1;
    this.draggedStringId = null;
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.lastStatusText = '';
    this.input.resetPointer();
    this.physics.reset();
    this.physics.symmetryOrder = this.settings.getAll().symmetryOrder;
    this.applyLevelEnvironment();
    this.syncUiLabels();
  }

  openLevelSelect() {
    this.levelsReturnScreen = this.menuOpen
      ? 'menu'
      : this.paused
        ? 'paused'
        : this.outcome === 'victory' || this.outcome === 'grand_victory'
          ? 'victory'
          : this.outcome === 'timeout' || this.outcome === 'shattered'
            ? 'failure'
            : 'active';
    this.menuOpen = false;
    this.howtoOpen = false;
    this.settingsOpen = false;
    this.levelSelectOpen = true;
    this.paused = false;
    this.mode = GAME_MODES.LEVEL_SELECT;
    this.handlePointerUp();
    this.physics.setKeyboardMoveVector(0, 0);
    this.physics.setAxisRotateInput(0);
    this.syncUiLabels();
  }

  closeLevelSelect() {
    this.levelSelectOpen = false;
    if (this.levelsReturnScreen === 'menu') {
      this.menuOpen = true;
      this.mode = GAME_MODES.MENU;
    } else if (this.levelsReturnScreen === 'paused' && this.outcome === 'none') {
      this.paused = true;
      this.mode = GAME_MODES.PAUSED;
    } else if (this.outcome === 'victory' || this.outcome === 'grand_victory') {
      this.mode = GAME_MODES.VICTORY;
    } else if (this.outcome === 'timeout' || this.outcome === 'shattered') {
      this.mode = GAME_MODES.FAILURE;
    } else {
      this.mode = GAME_MODES.ACTIVE;
    }
    this.syncUiLabels();
  }

  toggleLevelSelect() {
    if (this.levelSelectOpen) this.closeLevelSelect();
    else this.openLevelSelect();
  }

  selectLevel(index) {
    if (!this.puzzle.selectLevel(index)) return false;
    this.menuOpen = false;
    this.howtoOpen = false;
    this.settingsOpen = false;
    this.levelSelectOpen = false;
    this.paused = false;
    this.timedOut = false;
    this.outcome = 'none';
    this.mode = GAME_MODES.ACTIVE;
    this.levelTimerSeconds = 0;
    this.draggedShardIndex = -1;
    this.draggedStringId = null;
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.lastStatusText = '';
    this.input.resetPointer();
    this.physics.resetEntities();
    this.applyLevelEnvironment();
    this.syncUiLabels();
    return true;
  }

  togglePause() {
    if (this.menuOpen || this.howtoOpen || this.settingsOpen || this.outcome !== 'none' || this.levelSelectOpen) return;
    this.paused = !this.paused;
    this.mode = this.paused ? GAME_MODES.PAUSED : GAME_MODES.ACTIVE;
    if (this.paused) {
      this.handlePointerUp();
      this.physics.setKeyboardMoveVector(0, 0);
      this.physics.setAxisRotateInput(0);
    }
    this.syncUiLabels();
  }

  resetScene() {
    this.paused = false;
    this.levelSelectOpen = false;
    this.timedOut = false;
    this.outcome = 'none';
    this.mode = GAME_MODES.ACTIVE;
    this.levelTimerSeconds = 0;
    this.draggedShardIndex = -1;
    this.draggedStringId = null;
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.lastStatusText = '';
    this.input.resetPointer();
    this.physics.reset();
    this.physics.symmetryOrder = this.settings.getAll().symmetryOrder;
    // Always retry the current level (Replay Campaign handles restarting from Level 1)
    this.puzzle.allComplete = false;
    this.puzzle.resetCurrentLevel();
    this.applyLevelEnvironment();
    this.syncUiLabels();
  }

  restartCampaign() {
    this.paused = false;
    this.levelSelectOpen = false;
    this.timedOut = false;
    this.outcome = 'none';
    this.mode = GAME_MODES.ACTIVE;
    this.levelTimerSeconds = 0;
    this.draggedShardIndex = -1;
    this.draggedStringId = null;
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.lastStatusText = '';
    this.input.resetPointer();
    this.physics.reset();
    this.physics.symmetryOrder = this.settings.getAll().symmetryOrder;
    this.puzzle.restartAll();
    this.applyLevelEnvironment();
    this.syncUiLabels();
  }

  advancePuzzle() {
    this.paused = false;
    this.levelSelectOpen = false;
    this.timedOut = false;
    this.outcome = 'none';
    this.mode = GAME_MODES.ACTIVE;
    this.levelTimerSeconds = 0;
    this.draggedShardIndex = -1;
    this.draggedStringId = null;
    this.lastCollisionSeen = 0;
    this.lastHazardSeen = 0;
    this.lastStatusText = '';
    this.input.resetPointer();
    if (this.puzzle.allComplete) {
      this.puzzle.restartAll();
      this.physics.reset();
      this.physics.symmetryOrder = this.settings.getAll().symmetryOrder;
    } else {
      this.puzzle.nextLevel();
      this.physics.resetEntities();
    }
    this.applyLevelEnvironment();
    this.syncUiLabels();
  }

  computeProgressRatio() {
    const totalGoals = this.puzzle.targets.length + 1; // targets + symmetry axis
    if (totalGoals <= 0) return 0;
    let done = this.puzzle.axisChallenge.isAligned ? 1 : 0;
    for (const target of this.puzzle.targets) {
      done += target.locked ? 1 : target.lockProgress * 0.85;
    }
    return Math.min(1, Math.max(0, done / totalGoals));
  }

  syncUiLabels() {
    const selected = this.physics.getSelectedShard();
    const level = this.puzzle.getCurrentLevel();
    const progressPct = Math.round(this.computeProgressRatio() * 100);
    this.ui.setLightEnabled(this.lightEnabled);
    this.ui.setInfoOpen(this.infoOpen);
    this.syncAudioUi();
    this.syncSettingsUi();
    this.audio.setDucked(this.paused || this.levelSelectOpen);
    this.ui.setScreenVisibility({
      showMenu: this.menuOpen && !this.howtoOpen && !this.settingsOpen && !this.levelSelectOpen,
      showHowTo: this.howtoOpen,
      showSettings: this.settingsOpen,
    });
    this.ui.setMenuProgress(
      this.puzzle.getCompletedCount(),
      this.puzzle.getLevelCount(),
      this.puzzle.getTotalStars(),
      this.puzzle.getMaxTotalStars(),
      this.puzzle.getTotalBestScore()
    );
    this.ui.setLevelSelectOpen(
      this.levelSelectOpen,
      this.puzzle.getLevelSummaryList(),
      this.puzzle.getUnlockedCount(),
      {
        totalStars: this.puzzle.getTotalStars(),
        maxTotalStars: this.puzzle.getMaxTotalStars(),
        totalBestScore: this.puzzle.getTotalBestScore(),
      }
    );
    this.ui.setIntegrity(this.physics.hazardHitCount, this.puzzle.getMaxHazardHits());
    const hideOverlays = this.menuOpen || this.howtoOpen || this.settingsOpen || this.levelSelectOpen;
    const summary = this.puzzle.lastCompletionSummary;
    this.ui.setOutcomeScreen(hideOverlays ? 'none' : this.outcome, {
      levelLabel: `Level ${this.puzzle.levelIndex + 1} · ${level.name}`,
      timerSeconds: this.levelTimerSeconds,
      accuracyPct: summary ? summary.accuracyPct : Math.round(this.puzzle.getAverageAccuracy() * 100),
      score: summary ? summary.runScore : this.puzzle.score,
      bestScore: this.puzzle.bestScores[this.puzzle.levelIndex] ?? 0,
      progressPct,
      lockedText: `${this.puzzle.getLockedCount()} / ${this.puzzle.targets.length}`,
      stars: summary ? summary.stars : 0,
      accuracyBonus: summary ? summary.accuracyBonus : 0,
      timeBonus: summary ? summary.timeBonus : 0,
      isNewBestScore: summary ? summary.isNewBestScore : false,
    });
    this.ui.setPaused(!hideOverlays && this.outcome === 'none' && this.paused, {
      mode: 'pause',
      levelLabel: `${this.puzzle.levelIndex + 1}/${this.puzzle.getLevelCount()} · ${level.name}`,
      timerSeconds: this.getTimerDisplaySeconds(),
      progressPct,
      score: this.puzzle.score,
      tideState: this.physics.tideState,
      tideStrength: this.physics.tideStrength,
    });
    this.ui.setSymmetryOrder(this.physics.symmetryOrder);
    this.ui.setTideState(this.physics.tideState, this.physics.tideStrength);
    this.ui.setPuzzleHeader({
      index: this.puzzle.levelIndex + 1,
      total: this.puzzle.getLevelCount(),
      name: level.name,
      score: this.puzzle.score,
      timerSeconds: this.getTimerDisplaySeconds(),
      timerUrgent: this.isTimerUrgent(),
      progressPct,
      targets: this.puzzle.targets,
      axisChallenge: this.puzzle.axisChallenge,
      solved: this.puzzle.levelSolved,
      allComplete: this.puzzle.allComplete,
    });
    this.ui.setGuideHint(this.puzzle.getGuidedHint().text);
    const shardName = selected ? selected.name : 'None';
    const nextStatus = this.timedOut
      ? 'Time Up · Press R or Try Again'
      : this.paused
        ? 'Paused · Press P or Resume'
        : `${shardName} · ${level.name}`;
    this.lastStatusText = nextStatus;
    this.ui.setStatus(nextStatus);
    this.needsStaticRedraw = true;
  }

  startLoop() {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();

    const tick = (timestamp) => {
      if (!this.running) return;

      const rawDt = Math.max(0, (timestamp - this.lastTimestamp) / 1000);
      this.lastTimestamp = timestamp;

      if (rawDt > 0) {
        const instantFps = 1 / rawDt;
        this.fpsSmoothed = this.fpsSmoothed === 0
          ? instantFps
          : this.fpsSmoothed * 0.9 + instantFps * 0.1;
      }

      this.update(rawDt, timestamp);
      // Skip redundant 60fps canvas redraws while paused or viewing static Level Select modal (saves mobile GPU/battery)
      const isIdleModal = (this.paused || this.levelSelectOpen) && !this.needsStaticRedraw;
      if (!isIdleModal) {
        this.render();
        this.needsStaticRedraw = false;
      }
      this.input.endFrame();

      this.rafId = window.requestAnimationFrame(tick);
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  /**
   * Per-frame logic update: applies continuous keyboard movement, steps physics, refreshes HUD.
   * @param {number} dtSeconds
   * @param {number} timestampMs
   */
  update(dtSeconds, timestampMs) {
    const clampedDt = clamp(dtSeconds, 0, APP_CONFIG.maxFrameDeltaSeconds);

    // While on Main Menu, gently animate the stained-glass backdrop clock without advancing puzzle timer
    if (this.menuOpen || this.howtoOpen || this.settingsOpen) {
      this.physics.elapsed += clampedDt;
      this.physics.updateTideState(clampedDt);
      return;
    }

    // When level select, paused, or finished (victory/failure), freeze simulation & timer
    if (this.levelSelectOpen || this.outcome === 'timeout' || this.outcome === 'shattered') return;
    if (this.paused) {
      const level = this.puzzle.getCurrentLevel();
      const progressPct = Math.round(this.computeProgressRatio() * 100);
      this.ui.setPaused(true, {
        mode: 'pause',
        levelLabel: `${this.puzzle.levelIndex + 1}/${this.puzzle.getLevelCount()} · ${level.name}`,
        timerSeconds: this.getTimerDisplaySeconds(),
        progressPct,
        score: this.puzzle.score,
        tideState: this.physics.tideState,
        tideStrength: this.physics.tideStrength,
      });
      return;
    }

    // Advance puzzle timer while actively playing
    if (!this.puzzle.levelSolved) {
      this.levelTimerSeconds += clampedDt;
    }

    // Apply smooth velocity-based keyboard movement & axis rotation vectors
    if (this.draggedShardIndex === -1 && !this.physics.axisHandleDragging) {
      const move = this.input.getMoveVector();
      this.physics.setKeyboardMoveVector(move.x, move.y);
      this.physics.setAxisRotateInput(this.input.getAxisRotateInput());
    } else {
      this.physics.setKeyboardMoveVector(0, 0);
      this.physics.setAxisRotateInput(0);
    }

    // Gentle pre-lock axis drift on Broken Axis while user is not actively rotating it
    const driftRate = this.puzzle.getAxisDriftRate();
    if (
      driftRate > 0 &&
      !this.puzzle.axisChallenge.isAligned &&
      !this.puzzle.levelSolved &&
      !this.physics.axisHandleDragging &&
      this.input.getAxisRotateInput() === 0
    ) {
      const dir = this.puzzle.axisChallenge.errorDeg >= 0 ? 1 : -1;
      this.physics.rotateAxesBy(dir * driftRate * clampedDt);
    }

    this.physics.step(clampedDt);

    // Advance exact ratio & symmetry axis puzzle evaluation with live run context for scoring & stars
    const puzzleEvents = this.puzzle.update(
      this.physics.strings,
      clampedDt,
      {
        axisAngle: this.physics.axisAngle,
        symmetryOrder: this.physics.symmetryOrder,
      },
      {
        elapsedSeconds: this.levelTimerSeconds,
        hazardHits: this.physics.hazardHitCount,
      }
    );

    // Play rate-limited sound effects for shard movement & collisions
    const movingShard = this.physics.getSelectedShard();
    if (movingShard?.isMoving) {
      this.audio.playShardSlide(clamp(movingShard.speed / INTERACTION_CONFIG.shardMaxSpeed, 0, 1));
    }
    if (this.physics.hazardHitCount > this.lastHazardSeen) {
      this.lastHazardSeen = this.physics.hazardHitCount;
      this.audio.playHazardHit();
    } else if (this.physics.collisionCount > this.lastCollisionSeen) {
      const latest = this.physics.recentCollisions[this.physics.recentCollisions.length - 1];
      this.lastCollisionSeen = this.physics.collisionCount;
      if (latest?.kind === 'boundary') {
        this.audio.playRimBump(latest.impactSpeed);
      } else if (latest?.kind === 'string') {
        const s = this.physics.strings.find((st) => st.id === latest.stringId);
        if (s) this.audio.playStringPluck(s.ratio, s.divisionPoint, clamp(latest.impactSpeed, 0.3, 0.9), 'whole');
      }
    }

    if (puzzleEvents.axisJustAligned) {
      this.audio.playAxisAlign();
      this.physics.ripples.push({
        kind: 'ratio',
        xRatio: 0,
        yRatio: 0,
        angleRadians: 0,
        colorKey: 'emerald',
        age: 0,
        duration: 1.0,
        strength: 1.15,
        mirrored: false,
      });
    }
    for (const { target, isPerfect } of puzzleEvents.lockedTargets) {
      this.audio.playRatioLock(isPerfect);
      const str = this.physics.strings.find((s) => s.id === target.stringId);
      if (str) {
        const { xHalfRatio } = getChordHalfSpan(str.yRatio);
        const normX = target.targetP * 2 - 1;
        this.physics.pluckString(str.id, isPerfect ? 1.1 : 0.95, normX, { bothSegments: true });
        this.physics.ripples.push({
          kind: 'ratio',
          xRatio: -xHalfRatio + target.targetP * (2 * xHalfRatio),
          yRatio: str.yRatio,
          angleRadians: 0,
          colorKey: 'emerald',
          age: 0,
          duration: 0.9,
          strength: isPerfect ? 1.25 : 1.0,
          mirrored: true,
        });
      }
    }

    if (puzzleEvents.levelJustSolved) {
      // Celebratory harmonic cascade across all 6 monochord strings
      this.physics.strings.forEach((s, idx) => {
        this.physics.pluckString(s.id, 0.85 + (idx % 2) * 0.12, 0, { bothSegments: s.divisionPoint !== null });
      });
      this.physics.ripples.push({
        kind: 'ratio',
        xRatio: 0,
        yRatio: 0,
        angleRadians: 0,
        colorKey: 'emerald',
        age: 0,
        duration: 1.35,
        strength: 1.4,
        mirrored: false,
      });
    }

    // Evaluate explicit win / lose outcome cleanly every frame
    const nextOutcome = evaluateLevelOutcome({
      levelSolved: this.puzzle.levelSolved,
      allComplete: this.puzzle.allComplete,
      timeLimitSeconds: this.puzzle.getTimeLimitSeconds(),
      elapsedSeconds: this.levelTimerSeconds,
      hazardHits: this.physics.hazardHitCount,
      maxHazardHits: this.puzzle.getMaxHazardHits(),
    });

    if (nextOutcome !== 'playing' && this.outcome === 'none') {
      this.outcome = nextOutcome;
      if (nextOutcome === 'timeout' || nextOutcome === 'shattered') {
        this.timedOut = nextOutcome === 'timeout';
        this.mode = GAME_MODES.FAILURE;
        this.audio.playFailure();
        this.handlePointerUp();
        this.physics.setKeyboardMoveVector(0, 0);
        this.physics.setAxisRotateInput(0);
      } else {
        this.mode = GAME_MODES.VICTORY;
        this.audio.playVictory(nextOutcome === 'grand_victory');
      }
      this.syncUiLabels();
    }

    this.ui.setIntegrity(this.physics.hazardHitCount, this.puzzle.getMaxHazardHits());

    const level = this.puzzle.getCurrentLevel();
    const progressPct = Math.round(this.computeProgressRatio() * 100);
    this.ui.setPuzzleHeader({
      index: this.puzzle.levelIndex + 1,
      total: this.puzzle.getLevelCount(),
      name: level.name,
      score: this.puzzle.score,
      timerSeconds: this.getTimerDisplaySeconds(),
      timerUrgent: this.isTimerUrgent(),
      progressPct,
      targets: this.puzzle.targets,
      axisChallenge: this.puzzle.axisChallenge,
      solved: this.puzzle.levelSolved,
      allComplete: this.puzzle.allComplete,
    });

    const selected = this.physics.getSelectedShard();
    const dividedStr = selected?.dividingStringId
      ? this.physics.strings.find((s) => s.id === selected.dividingStringId)
      : this.physics.strings.find((s) => s.divisionPoint !== null);
    const activeRatio = dividedStr?.detectedRatio ?? null;
    const recentHit =
      this.physics.elapsed - this.physics.lastCollisionTimestamp < INTERACTION_CONFIG.feedbackHoldSeconds;

    let statusText;
    if (this.puzzle.lastRewardTimer > 0 && this.puzzle.lastRewardMessage) {
      statusText = this.puzzle.levelSolved
        ? `${this.puzzle.lastRewardMessage} · Press Enter`
        : this.puzzle.lastRewardMessage;
    } else if (this.puzzle.levelSolved) {
      statusText = this.puzzle.allComplete
        ? 'All puzzles solved · Click Replay'
        : 'Solved! Click Next or press Enter';
    } else if (dividedStr && activeRatio?.isExact) {
      statusText = `Exact ${activeRatio.segRatio} · ${activeRatio.interval} (${activeRatio.pitchRatio})`;
    } else if (recentHit) {
      statusText = `Hit · ${this.physics.lastCollisionLabel}`;
    } else if (dividedStr && activeRatio) {
      statusText = `Dividing ${dividedStr.label} · ${activeRatio.segRatio}`;
    } else if (selected?.isMoving) {
      statusText = `Moving ${selected.name} · ${this.physics.symmetryOrder}×`;
    } else {
      statusText = `${selected ? selected.name : 'None'} · ${level.name}`;
    }

    if (statusText !== this.lastStatusText) {
      this.lastStatusText = statusText;
      this.ui.setStatus(statusText);
    }

    this.ui.setTideState(this.physics.tideState, this.physics.tideStrength);
    this.ui.setGuideHint(this.puzzle.getGuidedHint().text);

    const tidePct = Math.round(Math.abs(this.physics.tideStrength) * 100);
    const tideLabel = this.physics.tideState === 'flood'
      ? `Flood → ${tidePct}%`
      : this.physics.tideState === 'ebb'
        ? `← Ebb ${tidePct}%`
        : 'Slack';

    const axisLabel = this.puzzle.axisChallenge.isAligned
      ? 'Aligned'
      : `${this.puzzle.axisChallenge.errorDeg > 0 ? '+' : ''}${Math.round(this.puzzle.axisChallenge.errorDeg)}°`;

    this.ui.update(timestampMs, {
      mode: this.mode,
      width: this.width,
      height: this.height,
      dpr: this.dpr,
      fps: this.fpsSmoothed,
      puzzleLabel: `${this.puzzle.levelIndex + 1}/${this.puzzle.getLevelCount()} · ${level.name}`,
      score: this.puzzle.score,
      targetsLocked: `${this.puzzle.getLockedCount()} / ${this.puzzle.targets.length}`,
      accuracy: `${Math.round(this.puzzle.getAverageAccuracy() * 100)}%`,
      axisLabel,
      tideLabel,
      symmetryOrder: this.physics.symmetryOrder,
      selectedShard: selected ? selected.name : 'None',
      shardSpeed: selected ? selected.speed : 0,
      lastHit: this.physics.lastCollisionLabel,
      collisionCount: this.physics.collisionCount,
      dividedStrings: this.physics.getDividedStringCount(),
      detectedRatio: activeRatio
        ? (activeRatio.isExact ? `${activeRatio.segRatio} (${activeRatio.interval})` : activeRatio.segRatio)
        : '—',
      activeStrings: this.physics.getActiveStringCount(),
      totalStrings: this.physics.strings.length,
      input: this.input.getSnapshot(),
    });
  }

  /**
   * Render stained glass background first, then foreground monochord strings & shards.
   */
  render() {
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.roseRenderer.render(this.ctx, this.physics.bounds, {
      timeSeconds: this.physics.elapsed,
      dpr: this.dpr,
      lightEnabled: this.lightEnabled,
      reducedMotion: this.reducedMotion,
      pointer: this.input.pointer,
      harmonicEnergy: this.menuOpen ? 0.35 + Math.sin(this.physics.elapsed * 0.9) * 0.14 : this.physics.getTotalHarmonicEnergy(),
    });
    if (!this.menuOpen && !this.howtoOpen && !this.settingsOpen) {
      const s = this.settings.getAll();
      this.sceneRenderer.render(this.ctx, this.physics, {
        reducedMotion: this.reducedMotion,
        puzzle: this.puzzle,
        showGuides: s.showGuides,
        showRatioBadges: s.showRatioBadges,
      });
    }
  }

  stopLoop() {
    this.running = false;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  destroy() {
    this.stopLoop();
    this.reducedMotionMedia?.removeEventListener?.('change', this.handleMotionChange);
    document.removeEventListener?.('fullscreenchange', this.handleFullscreenChange);
    window.removeEventListener?.('orientationchange', this.handleOrientationResize);
    this.input.destroy();
    this.ui.destroy();
    this.audio.destroy();
    this.roseRenderer.destroy();
    this.assets.destroy();
  }
}
