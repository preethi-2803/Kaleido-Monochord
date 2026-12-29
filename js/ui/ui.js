/**
 * Polished UI / HUD controller module for Kaleido Monochord.
 * Owns DOM bindings for target ratio chips, live timer, progress bar, tide pill,
 * pause/restart buttons, pause overlay modal, and throttled diagnostics drawer.
 */

/**
 * Format elapsed seconds as zero-padded MM:SS.
 * @param {number} seconds
 * @returns {string}
 */
export function formatTimer(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export class UIManager {
  /**
   * @param {{
   *   onToggleLight?: () => void,
   *   onToggleInfo?: () => void,
   *   onToggleMute?: () => void,
   *   onMusicVolume?: (value: number) => void,
   *   onSfxVolume?: (value: number) => void,
   *   onTogglePause?: () => void,
   *   onMenuPlay?: () => void,
   *   onReturnToMenu?: () => void,
   *   onOpenHowTo?: () => void,
   *   onCloseHowTo?: () => void,
   *   onOpenSettings?: () => void,
   *   onCloseSettings?: () => void,
   *   onToggleFullscreen?: () => void,
   *   onToggleReducedMotion?: () => void,
   *   onToggleGuides?: () => void,
   *   onToggleBadges?: () => void,
   *   onToggleTideAssist?: () => void,
   *   onChangeDefaultSymmetry?: (order: number) => void,
   *   onResetSettings?: () => void,
   *   onResetProgress?: () => void,
   *   onOpenLevels?: () => void,
   *   onCloseLevels?: () => void,
   *   onSelectLevel?: (index: number) => void,
   *   onFlipTide?: () => void,
   *   onCycleSymmetry?: () => void,
   *   onReset?: () => void,
   *   onRestartAll?: () => void,
   *   onNextPuzzle?: () => void,
   * }} [callbacks]
   */
  constructor(callbacks = {}) {
    this.onToggleLight = callbacks.onToggleLight ?? (() => {});
    this.onToggleInfo = callbacks.onToggleInfo ?? (() => {});
    this.onToggleMute = callbacks.onToggleMute ?? (() => {});
    this.onMusicVolume = callbacks.onMusicVolume ?? (() => {});
    this.onSfxVolume = callbacks.onSfxVolume ?? (() => {});
    this.onTogglePause = callbacks.onTogglePause ?? (() => {});
    this.onMenuPlay = callbacks.onMenuPlay ?? (() => {});
    this.onReturnToMenu = callbacks.onReturnToMenu ?? (() => {});
    this.onOpenHowTo = callbacks.onOpenHowTo ?? (() => {});
    this.onCloseHowTo = callbacks.onCloseHowTo ?? (() => {});
    this.onOpenSettings = callbacks.onOpenSettings ?? (() => {});
    this.onCloseSettings = callbacks.onCloseSettings ?? (() => {});
    this.onToggleFullscreen = callbacks.onToggleFullscreen ?? (() => {});
    this.onToggleReducedMotion = callbacks.onToggleReducedMotion ?? (() => {});
    this.onToggleGuides = callbacks.onToggleGuides ?? (() => {});
    this.onToggleBadges = callbacks.onToggleBadges ?? (() => {});
    this.onToggleTideAssist = callbacks.onToggleTideAssist ?? (() => {});
    this.onChangeDefaultSymmetry = callbacks.onChangeDefaultSymmetry ?? (() => {});
    this.onResetSettings = callbacks.onResetSettings ?? (() => {});
    this.onResetProgress = callbacks.onResetProgress ?? (() => {});
    this.onOpenLevels = callbacks.onOpenLevels ?? (() => {});
    this.onCloseLevels = callbacks.onCloseLevels ?? (() => {});
    this.onSelectLevel = callbacks.onSelectLevel ?? (() => {});
    this.onFlipTide = callbacks.onFlipTide ?? (() => {});
    this.onCycleSymmetry = callbacks.onCycleSymmetry ?? (() => {});
    this.onReset = callbacks.onReset ?? (() => {});
    this.onRestartAll = callbacks.onRestartAll ?? (() => {});
    this.onNextPuzzle = callbacks.onNextPuzzle ?? (() => {});

    this.elements = {
      uiRoot: document.getElementById('ui-root'),
      btnNext: document.getElementById('btn-next'),
      btnLevels: document.getElementById('btn-levels'),
      btnTide: document.getElementById('btn-tide'),
      btnPause: document.getElementById('btn-pause'),
      btnReset: document.getElementById('btn-reset'),
      btnSymmetry: document.getElementById('btn-symmetry'),
      btnMute: document.getElementById('btn-mute'),
      btnShimmer: document.getElementById('btn-shimmer'),
      btnInfo: document.getElementById('btn-info'),
      sliderMusic: document.getElementById('slider-music'),
      sliderSfx: document.getElementById('slider-sfx'),
      infoAudio: document.getElementById('info-audio'),

      // Main menu, How to Play & Settings overlays
      mainMenuOverlay: document.getElementById('main-menu-overlay'),
      menuProgress: document.getElementById('menu-progress'),
      btnMenuPlay: document.getElementById('btn-menu-play'),
      btnMenuLevels: document.getElementById('btn-menu-levels'),
      btnMenuHowTo: document.getElementById('btn-menu-howto'),
      btnMenuSettings: document.getElementById('btn-menu-settings'),

      howtoOverlay: document.getElementById('howto-overlay'),
      btnHowToPlay: document.getElementById('btn-howto-play'),
      btnHowToLevels: document.getElementById('btn-howto-levels'),
      btnHowToBack: document.getElementById('btn-howto-back'),

      settingsOverlay: document.getElementById('settings-overlay'),
      btnSettingsMute: document.getElementById('btn-settings-mute'),
      labelSettingsMusic: document.getElementById('label-settings-music'),
      labelSettingsSfx: document.getElementById('label-settings-sfx'),
      sliderSettingsMusic: document.getElementById('slider-settings-music'),
      sliderSettingsSfx: document.getElementById('slider-settings-sfx'),
      btnSettingsFullscreen: document.getElementById('btn-settings-fullscreen'),
      btnSettingsLight: document.getElementById('btn-settings-light'),
      btnSettingsMotion: document.getElementById('btn-settings-motion'),
      selectSettingsSymmetry: document.getElementById('select-settings-symmetry'),
      btnSettingsGuides: document.getElementById('btn-settings-guides'),
      btnSettingsBadges: document.getElementById('btn-settings-badges'),
      btnSettingsTideAssist: document.getElementById('btn-settings-tide-assist'),
      btnSettingsResetDefaults: document.getElementById('btn-settings-reset-defaults'),
      btnSettingsResetProgress: document.getElementById('btn-settings-reset-progress'),
      btnSettingsBack: document.getElementById('btn-settings-back'),

      // Level selection screen modal
      levelSelectOverlay: document.getElementById('level-select-overlay'),
      levelSelectProgress: document.getElementById('level-select-progress'),
      levelGrid: document.getElementById('level-grid'),
      btnLevelsClose: document.getElementById('btn-levels-close'),
      btnLevelsContinue: document.getElementById('btn-levels-continue'),
      btnLevelsStart1: document.getElementById('btn-levels-start-1'),
      btnLevelsMenu: document.getElementById('btn-levels-menu'),
      btnPauseLevels: document.getElementById('btn-pause-levels'),

      // Top mission strip
      puzzleBadge: document.getElementById('puzzle-badge'),
      puzzleName: document.getElementById('puzzle-name'),
      puzzleTimer: document.getElementById('puzzle-timer'),
      puzzleIntegrity: document.getElementById('puzzle-integrity'),
      puzzleProgressFill: document.getElementById('puzzle-progress-fill'),
      puzzleProgressText: document.getElementById('puzzle-progress-text'),
      puzzleScore: document.getElementById('puzzle-score'),

      // Victory overlay screen
      victoryOverlay: document.getElementById('victory-overlay'),
      victoryBadge: document.getElementById('victory-badge'),
      victoryTitle: document.getElementById('victory-title'),
      victorySubtitle: document.getElementById('victory-subtitle'),
      victoryStars: document.getElementById('victory-stars'),
      victoryNewBest: document.getElementById('victory-new-best'),
      victoryTime: document.getElementById('victory-time'),
      victoryAccuracy: document.getElementById('victory-accuracy'),
      victoryAccuracyBonus: document.getElementById('victory-accuracy-bonus'),
      victoryTimeBonus: document.getElementById('victory-time-bonus'),
      victoryScore: document.getElementById('victory-score'),
      victoryBest: document.getElementById('victory-best'),
      btnVictoryNext: document.getElementById('btn-victory-next'),
      btnVictoryRetry: document.getElementById('btn-victory-retry'),
      btnVictoryLevels: document.getElementById('btn-victory-levels'),
      btnVictoryMenu: document.getElementById('btn-victory-menu'),

      // Failure overlay screen
      failureOverlay: document.getElementById('failure-overlay'),
      failureBadge: document.getElementById('failure-badge'),
      failureTitle: document.getElementById('failure-title'),
      failureSubtitle: document.getElementById('failure-subtitle'),
      failureReason: document.getElementById('failure-reason'),
      failureProgress: document.getElementById('failure-progress'),
      failureLocked: document.getElementById('failure-locked'),
      failureScore: document.getElementById('failure-score'),
      btnFailureRetry: document.getElementById('btn-failure-retry'),
      btnFailureLevels: document.getElementById('btn-failure-levels'),
      btnFailureMenu: document.getElementById('btn-failure-menu'),

      // Bottom target ratio chips & guided hint pill
      targetChips: document.getElementById('target-chips'),
      guidePill: document.getElementById('guide-pill'),

      // Pause / Timeout overlay modal
      pauseOverlay: document.getElementById('pause-overlay'),
      pauseTitle: document.getElementById('pause-title'),
      pauseLevel: document.getElementById('pause-level'),
      pauseTimer: document.getElementById('pause-timer'),
      pauseProgress: document.getElementById('pause-progress'),
      pauseScore: document.getElementById('pause-score'),
      pauseTide: document.getElementById('pause-tide'),
      btnResume: document.getElementById('btn-resume'),
      btnPauseRestart: document.getElementById('btn-pause-restart'),
      btnPauseHowTo: document.getElementById('btn-pause-howto'),
      btnPauseSettings: document.getElementById('btn-pause-settings'),
      btnPauseMenu: document.getElementById('btn-pause-menu'),

      // Info drawer
      infoPanel: document.getElementById('hud-info-panel'),
      infoMode: document.getElementById('info-mode'),
      infoPuzzle: document.getElementById('info-puzzle'),
      infoScore: document.getElementById('info-score'),
      infoTargets: document.getElementById('info-targets'),
      infoAccuracy: document.getElementById('info-accuracy'),
      infoAxis: document.getElementById('info-axis'),
      infoTide: document.getElementById('info-tide'),
      infoSymmetry: document.getElementById('info-symmetry'),
      infoShard: document.getElementById('info-shard'),
      infoSpeed: document.getElementById('info-speed'),
      infoLastHit: document.getElementById('info-last-hit'),
      infoCollisions: document.getElementById('info-collisions'),
      infoRatio: document.getElementById('info-ratio'),
      infoDivided: document.getElementById('info-divided'),
      infoStrings: document.getElementById('info-strings'),
      infoViewport: document.getElementById('info-viewport'),
      infoDpr: document.getElementById('info-dpr'),
      infoFps: document.getElementById('info-fps'),
      infoPointer: document.getElementById('info-pointer'),
      infoPolar: document.getElementById('info-polar'),
      infoKeys: document.getElementById('info-keys'),

      statusText: document.getElementById('status-text'),
      statusDot: document.getElementById('status-dot'),
    };

    /** @type {boolean} */
    this.infoOpen = false;
    /** @type {number} */
    this.lastHudRefresh = 0;
    /** @type {string} */
    this.lastPuzzleSig = '';
    /** @type {string} */
    this.lastTimerText = '';
    /** @type {string} */
    this.lastProgressSig = '';
    /** @type {string} */
    this.lastChipsSig = '';
    /** @type {string} */
    this.lastTideSig = '';
    /** @type {string} */
    this.lastPauseSig = '';
    /** @type {string} */
    this.lastGuideText = '';
    /** @type {string} */
    this.lastLevelSelectSig = '';
    /** @type {string} */
    this.lastOutcomeSig = '';
    /** @type {string} */
    this.lastIntegritySig = '';
    /** @type {string} */
    this.lastAudioSig = '';

    this.handleNextClick = () => this.onNextPuzzle();
    this.handleMenuPlayClick = () => this.onMenuPlay();
    this.handleReturnToMenuClick = () => this.onReturnToMenu();
    this.handleOpenHowToClick = () => this.onOpenHowTo();
    this.handleCloseHowToClick = () => this.onCloseHowTo();
    this.handleOpenSettingsClick = () => this.onOpenSettings();
    this.handleCloseSettingsClick = () => this.onCloseSettings();
    this.handleFullscreenClick = () => this.onToggleFullscreen();
    this.handleMotionClick = () => this.onToggleReducedMotion();
    this.handleGuidesClick = () => this.onToggleGuides();
    this.handleBadgesClick = () => this.onToggleBadges();
    this.handleTideAssistClick = () => this.onToggleTideAssist();
    this.handleSymmetrySelect = (e) => {
      const val = Number(e?.target?.value ?? 6);
      this.onChangeDefaultSymmetry(val);
    };
    this.handleResetDefaultsClick = () => this.onResetSettings();
    this.handleResetProgressClick = () => this.onResetProgress();
    this.handleMuteClick = () => this.onToggleMute();
    this.handleMusicInput = (e) => {
      const val = Number(e?.target?.value ?? 0.38);
      this.onMusicVolume(val);
    };
    this.handleSfxInput = (e) => {
      const val = Number(e?.target?.value ?? 0.72);
      this.onSfxVolume(val);
    };
    this.handleOpenLevelsClick = () => this.onOpenLevels();
    this.handleCloseLevelsClick = () => this.onCloseLevels();
    this.handleStartLevel1Click = () => this.onSelectLevel(0);
    this.handleTideClick = () => this.onFlipTide();
    this.handlePauseClick = () => this.onTogglePause();
    this.handleSymmetryClick = () => this.onCycleSymmetry();
    this.handleResetClick = () => this.onReset();
    this.handleRestartAllClick = () => this.onRestartAll();
    this.handleLightClick = () => this.onToggleLight();
    this.handleInfoClick = () => this.onToggleInfo();

    this.elements.btnNext?.addEventListener('click', this.handleNextClick);
    this.elements.btnMenuPlay?.addEventListener('click', this.handleMenuPlayClick);
    this.elements.btnMenuLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnMenuHowTo?.addEventListener('click', this.handleOpenHowToClick);
    this.elements.btnMenuSettings?.addEventListener('click', this.handleOpenSettingsClick);
    this.elements.btnHowToPlay?.addEventListener('click', this.handleMenuPlayClick);
    this.elements.btnHowToLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnHowToBack?.addEventListener('click', this.handleCloseHowToClick);
    this.elements.btnSettingsMute?.addEventListener('click', this.handleMuteClick);
    this.elements.sliderSettingsMusic?.addEventListener('input', this.handleMusicInput);
    this.elements.sliderSettingsSfx?.addEventListener('input', this.handleSfxInput);
    this.elements.btnSettingsFullscreen?.addEventListener('click', this.handleFullscreenClick);
    this.elements.btnSettingsLight?.addEventListener('click', this.handleLightClick);
    this.elements.btnSettingsMotion?.addEventListener('click', this.handleMotionClick);
    this.elements.selectSettingsSymmetry?.addEventListener('change', this.handleSymmetrySelect);
    this.elements.btnSettingsGuides?.addEventListener('click', this.handleGuidesClick);
    this.elements.btnSettingsBadges?.addEventListener('click', this.handleBadgesClick);
    this.elements.btnSettingsTideAssist?.addEventListener('click', this.handleTideAssistClick);
    this.elements.btnSettingsResetDefaults?.addEventListener('click', this.handleResetDefaultsClick);
    this.elements.btnSettingsResetProgress?.addEventListener('click', this.handleResetProgressClick);
    this.elements.btnSettingsBack?.addEventListener('click', this.handleCloseSettingsClick);
    this.elements.btnVictoryNext?.addEventListener('click', this.handleNextClick);
    this.elements.btnVictoryRetry?.addEventListener('click', this.handleResetClick);
    this.elements.btnVictoryLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnVictoryMenu?.addEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnFailureRetry?.addEventListener('click', this.handleResetClick);
    this.elements.btnFailureLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnFailureMenu?.addEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnLevelsClose?.addEventListener('click', this.handleCloseLevelsClick);
    this.elements.btnLevelsContinue?.addEventListener('click', this.handleCloseLevelsClick);
    this.elements.btnLevelsStart1?.addEventListener('click', this.handleStartLevel1Click);
    this.elements.btnLevelsMenu?.addEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnPauseLevels?.addEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnPauseHowTo?.addEventListener('click', this.handleOpenHowToClick);
    this.elements.btnPauseSettings?.addEventListener('click', this.handleOpenSettingsClick);
    this.elements.btnPauseMenu?.addEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnTide?.addEventListener('click', this.handleTideClick);
    this.elements.btnPause?.addEventListener('click', this.handlePauseClick);
    this.elements.btnReset?.addEventListener('click', this.handleResetClick);
    this.elements.btnSymmetry?.addEventListener('click', this.handleSymmetryClick);
    this.elements.btnMute?.addEventListener('click', this.handleMuteClick);
    this.elements.sliderMusic?.addEventListener('input', this.handleMusicInput);
    this.elements.sliderSfx?.addEventListener('input', this.handleSfxInput);
    this.elements.btnShimmer?.addEventListener('click', this.handleLightClick);
    this.elements.btnInfo?.addEventListener('click', this.handleInfoClick);
    this.elements.btnResume?.addEventListener('click', this.handlePauseClick);
    this.elements.btnPauseRestart?.addEventListener('click', this.handleResetClick);
  }

  /**
   * Toggle Main Menu, How to Play, and Settings screen visibility cleanly.
   * @param {{ showMenu: boolean, showHowTo: boolean, showSettings: boolean }} screens
   */
  setScreenVisibility(screens) {
    const anyMenuScreen = screens.showMenu || screens.showHowTo || screens.showSettings;
    if (this.elements.uiRoot) {
      this.elements.uiRoot.dataset.screen = anyMenuScreen ? 'menu' : 'active';
    }
    if (this.elements.mainMenuOverlay) {
      this.elements.mainMenuOverlay.hidden = !screens.showMenu;
    }
    if (this.elements.howtoOverlay) {
      this.elements.howtoOverlay.hidden = !screens.showHowTo;
    }
    if (this.elements.settingsOverlay) {
      this.elements.settingsOverlay.hidden = !screens.showSettings;
    }
  }

  /**
   * Sync display & gameplay options inside the Settings modal.
   * @param {{
   *   ambientLight: boolean,
   *   reducedMotion: boolean,
   *   symmetryOrder: number,
   *   showGuides: boolean,
   *   showRatioBadges: boolean,
   *   tideAssist: boolean,
   *   isFullscreen: boolean,
   *   fullscreenSupported: boolean,
   * }} opts
   */
  setSettingsState(opts) {
    if (this.elements.btnSettingsFullscreen) {
      this.elements.btnSettingsFullscreen.disabled = !opts.fullscreenSupported;
      this.elements.btnSettingsFullscreen.textContent = !opts.fullscreenSupported
        ? 'Unavailable'
        : opts.isFullscreen
          ? 'Exit'
          : 'Enter';
      this.elements.btnSettingsFullscreen.setAttribute('aria-pressed', String(opts.isFullscreen));
    }
    if (this.elements.btnSettingsMotion) {
      this.elements.btnSettingsMotion.textContent = opts.reducedMotion ? 'On' : 'Off';
      this.elements.btnSettingsMotion.setAttribute('aria-pressed', String(opts.reducedMotion));
    }
    if (this.elements.selectSettingsSymmetry) {
      this.elements.selectSettingsSymmetry.value = String(opts.symmetryOrder);
    }
    if (this.elements.btnSettingsGuides) {
      this.elements.btnSettingsGuides.textContent = opts.showGuides ? 'On' : 'Off';
      this.elements.btnSettingsGuides.setAttribute('aria-pressed', String(opts.showGuides));
    }
    if (this.elements.btnSettingsBadges) {
      this.elements.btnSettingsBadges.textContent = opts.showRatioBadges ? 'On' : 'Off';
      this.elements.btnSettingsBadges.setAttribute('aria-pressed', String(opts.showRatioBadges));
    }
    if (this.elements.btnSettingsTideAssist) {
      this.elements.btnSettingsTideAssist.textContent = opts.tideAssist ? 'On' : 'Off';
      this.elements.btnSettingsTideAssist.setAttribute('aria-pressed', String(opts.tideAssist));
    }
    this.setLightEnabled(opts.ambientLight);
  }

  /**
   * Sync audio mute button, volume sliders, and status indicator cleanly.
   * @param {{ muted: boolean, musicVolume: number, sfxVolume: number, status: string }} audio
   */
  setAudioState(audio) {
    const musicPct = Math.round(audio.musicVolume * 100);
    const sfxPct = Math.round(audio.sfxVolume * 100);
    const sig = `${audio.muted}:${musicPct}:${sfxPct}:${audio.status}`;
    if (sig === this.lastAudioSig) return;
    this.lastAudioSig = sig;

    if (this.elements.btnMute) {
      this.elements.btnMute.textContent = audio.muted ? 'Muted' : 'Sound';
      this.elements.btnMute.setAttribute('aria-pressed', String(!audio.muted));
    }
    if (this.elements.btnSettingsMute) {
      this.elements.btnSettingsMute.textContent = audio.muted ? 'Muted' : 'On';
      this.elements.btnSettingsMute.setAttribute('aria-pressed', String(!audio.muted));
    }
    if (this.elements.labelSettingsMusic) {
      this.elements.labelSettingsMusic.textContent = `${musicPct}%`;
    }
    if (this.elements.labelSettingsSfx) {
      this.elements.labelSettingsSfx.textContent = `${sfxPct}%`;
    }
    if (this.elements.sliderMusic) {
      this.elements.sliderMusic.value = String(audio.musicVolume);
    }
    if (this.elements.sliderSettingsMusic) {
      this.elements.sliderSettingsMusic.value = String(audio.musicVolume);
    }
    if (this.elements.sliderSfx) {
      this.elements.sliderSfx.value = String(audio.sfxVolume);
    }
    if (this.elements.sliderSettingsSfx) {
      this.elements.sliderSettingsSfx.value = String(audio.sfxVolume);
    }
    if (this.elements.infoAudio) {
      this.elements.infoAudio.textContent = audio.status;
    }
  }

  /**
   * Update harmony integrity pips in the top mission strip on levels with a moving hazard.
   * @param {number} hits
   * @param {number | null} maxHits
   */
  setIntegrity(hits, maxHits) {
    if (!this.elements.puzzleIntegrity) return;
    if (maxHits === null || maxHits <= 0) {
      if (this.lastIntegritySig !== 'hidden') {
        this.lastIntegritySig = 'hidden';
        this.elements.puzzleIntegrity.hidden = true;
      }
      return;
    }

    const remaining = Math.max(0, maxHits - hits);
    const sig = `${remaining}/${maxHits}`;
    if (sig === this.lastIntegritySig) return;
    this.lastIntegritySig = sig;

    this.elements.puzzleIntegrity.hidden = false;
    this.elements.puzzleIntegrity.textContent = `${'◆'.repeat(remaining)}${'◇'.repeat(maxHits - remaining)}`;
    this.elements.puzzleIntegrity.title = `Harmony integrity: ${remaining} of ${maxHits} remaining`;
  }

  /**
   * Update subtle saved-progress summary line on the Main Menu.
   * @param {number} completedCount
   * @param {number} totalLevels
   * @param {number} totalStars
   * @param {number} maxStars
   * @param {number} totalBestScore
   */
  setMenuProgress(completedCount, totalLevels, totalStars, maxStars, totalBestScore) {
    if (!this.elements.menuProgress) return;
    if (completedCount <= 0 && totalStars <= 0 && totalBestScore <= 0) {
      this.elements.menuProgress.hidden = true;
      return;
    }
    this.elements.menuProgress.hidden = false;
    this.elements.menuProgress.textContent =
      `★ ${totalStars}/${maxStars} · ${completedCount}/${totalLevels} Cleared · Best ${totalBestScore} pts`;
  }

  /**
   * Control dedicated Victory and Failure overlay screens cleanly.
   * @param {'none' | 'victory' | 'grand_victory' | 'timeout' | 'shattered'} outcome
   * @param {{
   *   levelLabel: string,
   *   timerSeconds: number,
   *   accuracyPct: number,
   *   score: number,
   *   bestScore: number,
   *   progressPct: number,
   *   lockedText: string,
   *   stars?: number,
   *   accuracyBonus?: number,
   *   timeBonus?: number,
   *   isNewBestScore?: boolean,
   * }} summary
   */
  setOutcomeScreen(outcome, summary) {
    const timerStr = formatTimer(summary.timerSeconds);
    const stars = Math.min(3, Math.max(0, Math.floor(summary.stars ?? 0)));
    const accBonus = Math.max(0, Math.round(summary.accuracyBonus ?? 0));
    const timeBonus = Math.max(0, Math.round(summary.timeBonus ?? 0));
    const isNewBest = Boolean(summary.isNewBestScore);
    const sig = `${outcome}:${summary.levelLabel}:${timerStr}:${summary.score}:${summary.bestScore}:${summary.progressPct}:${summary.lockedText}:${stars}:${accBonus}:${timeBonus}:${isNewBest}`;
    if (sig === this.lastOutcomeSig) return;
    this.lastOutcomeSig = sig;

    const showVictory = outcome === 'victory' || outcome === 'grand_victory';
    const showFailure = outcome === 'timeout' || outcome === 'shattered';

    if (this.elements.victoryOverlay) {
      this.elements.victoryOverlay.hidden = !showVictory;
    }
    if (this.elements.failureOverlay) {
      this.elements.failureOverlay.hidden = !showFailure;
    }

    if (showVictory) {
      const isGrand = outcome === 'grand_victory';
      if (this.elements.victoryBadge) {
        this.elements.victoryBadge.textContent = isGrand ? 'Campaign Complete' : 'Harmony Achieved';
      }
      if (this.elements.victoryTitle) {
        this.elements.victoryTitle.textContent = isGrand ? 'Grand Harmony' : 'Level Complete';
      }
      if (this.elements.victorySubtitle) this.elements.victorySubtitle.textContent = summary.levelLabel;
      if (this.elements.victoryStars) {
        const starText = stars > 0 ? `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` : '';
        this.elements.victoryStars.textContent = starText;
        this.elements.victoryStars.hidden = stars <= 0;
        this.elements.victoryStars.setAttribute('aria-label', `${stars} of 3 stars earned`);
      }
      if (this.elements.victoryNewBest) {
        this.elements.victoryNewBest.hidden = !isNewBest;
      }
      if (this.elements.victoryTime) this.elements.victoryTime.textContent = timerStr;
      if (this.elements.victoryAccuracy) this.elements.victoryAccuracy.textContent = `${summary.accuracyPct}%`;
      if (this.elements.victoryAccuracyBonus) this.elements.victoryAccuracyBonus.textContent = `+${accBonus} pts`;
      if (this.elements.victoryTimeBonus) this.elements.victoryTimeBonus.textContent = `+${timeBonus} pts`;
      if (this.elements.victoryScore) this.elements.victoryScore.textContent = `${summary.score} pts`;
      if (this.elements.victoryBest) this.elements.victoryBest.textContent = `${summary.bestScore} pts`;
      if (this.elements.btnVictoryNext) {
        this.elements.btnVictoryNext.textContent = isGrand ? 'Replay Campaign' : 'Next Level';
      }
    }

    if (showFailure) {
      const isTimeout = outcome === 'timeout';
      if (this.elements.failureBadge) {
        this.elements.failureBadge.textContent = isTimeout ? 'Time Expired' : 'Harmony Shattered';
      }
      if (this.elements.failureTitle) {
        this.elements.failureTitle.textContent = isTimeout ? 'Time Up' : 'Puzzle Failed';
      }
      if (this.elements.failureSubtitle) this.elements.failureSubtitle.textContent = summary.levelLabel;
      if (this.elements.failureReason) {
        this.elements.failureReason.textContent = isTimeout
          ? 'Countdown reached 00:00'
          : 'Too many moving shard impacts';
      }
      if (this.elements.failureProgress) this.elements.failureProgress.textContent = `${summary.progressPct}%`;
      if (this.elements.failureLocked) this.elements.failureLocked.textContent = summary.lockedText;
      if (this.elements.failureScore) this.elements.failureScore.textContent = `${summary.score} pts`;
    }
  }

  /**
   * Show or hide the polished Level Selection Screen and render all 5 level cards
   * with difficulty diamonds, earned stars, best time/accuracy, feature tags, unlock states, and best scores.
   * @param {boolean} open
   * @param {Array<{
   *   index: number, number: number, name: string, description: string,
   *   difficulty: number, difficultyLabel: string, accentKey: string,
   *   targetCount: number, timeLimitSeconds: number | null, splitLanes: boolean,
   *   hasMovingShard: boolean, hasAxisDrift: boolean,
   *   unlocked: boolean, completed: boolean, bestScore: number, isCurrent: boolean,
   *   bestStars?: number, bestTime?: number | null, bestAccuracy?: number,
   * }>} levels
   * @param {number} unlockedCount
   * @param {{ totalStars?: number, maxTotalStars?: number, totalBestScore?: number } | null} [totals]
   */
  setLevelSelectOpen(open, levels, unlockedCount, totals = null) {
    const tStars = totals?.totalStars ?? 0;
    const tMax = totals?.maxTotalStars ?? levels.length * 3;
    const tBest = totals?.totalBestScore ?? 0;
    const sig = `${open}:${unlockedCount}:${tStars}:${tBest}:${levels.map((l) => `${l.unlocked ? 1 : 0}${l.completed ? 1 : 0}${l.isCurrent ? 1 : 0}${l.bestScore}:${l.bestStars ?? 0}:${l.bestTime ?? ''}`).join('|')}`;
    if (sig === this.lastLevelSelectSig) return;
    this.lastLevelSelectSig = sig;

    if (this.elements.btnLevels) {
      this.elements.btnLevels.setAttribute('aria-pressed', String(open));
    }
    if (this.elements.levelSelectOverlay) {
      this.elements.levelSelectOverlay.hidden = !open;
    }
    if (!open) return;

    if (this.elements.levelSelectProgress) {
      if (totals) {
        this.elements.levelSelectProgress.textContent =
          `${unlockedCount} / ${levels.length} Unlocked · ★ ${tStars} / ${tMax} · ${tBest} pts`;
      } else {
        this.elements.levelSelectProgress.textContent = `${unlockedCount} / ${levels.length} Unlocked`;
      }
    }

    const grid = this.elements.levelGrid;
    if (!grid) return;
    grid.innerHTML = '';

    for (const lvl of levels) {
      const card = document.createElement('button');
      card.type = 'button';
      const classes = ['level-card'];
      if (lvl.unlocked) classes.push('unlocked');
      else classes.push('locked');
      if (lvl.completed) classes.push('completed');
      if (lvl.isCurrent) classes.push('current');
      card.className = classes.join(' ');
      card.dataset.accent = lvl.accentKey;
      card.dataset.levelIndex = String(lvl.index);
      card.disabled = !lvl.unlocked;
      card.setAttribute('aria-label', `Level ${lvl.number}: ${lvl.name}, ${lvl.difficultyLabel}, ${lvl.unlocked ? 'Unlocked' : 'Locked'}`);

      // Card header row: numeral + status pill
      const head = document.createElement('div');
      head.className = 'level-card-head';
      const num = document.createElement('span');
      num.className = 'level-num';
      num.textContent = String(lvl.number).padStart(2, '0');
      const status = document.createElement('span');
      status.className = 'level-status';
      status.textContent = lvl.completed
        ? `✓ ${lvl.bestScore} pts`
        : lvl.isCurrent
          ? 'Current'
          : lvl.unlocked
            ? 'Ready'
            : 'Locked';
      head.appendChild(num);
      head.appendChild(status);
      card.appendChild(head);

      // Level title
      const title = document.createElement('h3');
      title.className = 'level-card-title';
      title.textContent = lvl.name;
      card.appendChild(title);

      // Difficulty diamond pips + label
      const diffRow = document.createElement('div');
      diffRow.className = 'level-diff-row';
      const pips = document.createElement('span');
      pips.className = 'level-diff-pips';
      const filled = '◆'.repeat(lvl.difficulty);
      const empty = '◇'.repeat(Math.max(0, 5 - lvl.difficulty));
      pips.textContent = `${filled}${empty}`;
      const diffLabel = document.createElement('span');
      diffLabel.className = 'level-diff-label';
      diffLabel.textContent = lvl.difficultyLabel;
      diffRow.appendChild(pips);
      diffRow.appendChild(diffLabel);
      card.appendChild(diffRow);

      // Compact feature tags
      const tags = document.createElement('div');
      tags.className = 'level-tags';
      const tagTexts = [
        `${lvl.targetCount} Target${lvl.targetCount > 1 ? 's' : ''}`,
        lvl.timeLimitSeconds ? `${lvl.timeLimitSeconds}s` : 'Untimed',
      ];
      if (lvl.splitLanes) tagTexts.push('Split Lanes');
      if (lvl.hasMovingShard) tagTexts.push('Moving Shard');
      if (lvl.hasAxisDrift) tagTexts.push('Drifting Axis');
      for (const t of tagTexts) {
        const tag = document.createElement('span');
        tag.className = 'level-tag';
        tag.textContent = t;
        tags.appendChild(tag);
      }
      card.appendChild(tags);

      // Earned stars & personal best metadata
      const starRow = document.createElement('div');
      starRow.className = 'level-card-stars';
      const earnedStars = Math.min(3, Math.max(0, Math.floor(lvl.bestStars ?? 0)));
      const starsSpan = document.createElement('span');
      starsSpan.textContent = `${'★'.repeat(earnedStars)}${'☆'.repeat(3 - earnedStars)}`;
      starRow.appendChild(starsSpan);
      if (lvl.completed) {
        const metaParts = [];
        if (lvl.bestTime !== null && lvl.bestTime !== undefined) metaParts.push(`${lvl.bestTime.toFixed(1)}s`);
        if (lvl.bestAccuracy && lvl.bestAccuracy > 0) metaParts.push(`${Math.round(lvl.bestAccuracy * 100)}%`);
        if (metaParts.length > 0) {
          const metaSpan = document.createElement('span');
          metaSpan.className = 'level-card-meta';
          metaSpan.textContent = metaParts.join(' · ');
          starRow.appendChild(metaSpan);
        }
      }
      card.appendChild(starRow);

      // Footer cue
      const foot = document.createElement('span');
      foot.className = 'level-card-foot';
      foot.textContent = lvl.unlocked
        ? (lvl.completed ? 'Replay Level' : 'Play Level')
        : `Clear Level ${lvl.number - 1} to unlock`;
      card.appendChild(foot);

      if (lvl.unlocked) {
        card.addEventListener('click', () => this.onSelectLevel(lvl.index));
      }
      grid.appendChild(card);
    }
  }

  /**
   * Update pause overlay modal, pause button label, and status indicator dot.
   * @param {boolean} paused
   * @param {{
   *   levelLabel: string,
   *   timerSeconds: number,
   *   progressPct: number,
   *   score: number,
   *   tideState: string,
   *   tideStrength: number,
   * }} summary
   */
  setPaused(paused, summary) {
    const isTimeout = summary.mode === 'timeout';
    const timerStr = formatTimer(summary.timerSeconds);
    const tidePct = Math.round(Math.abs(summary.tideStrength) * 100);
    const tideText = summary.tideState === 'flood'
      ? `Flood → ${tidePct}%`
      : summary.tideState === 'ebb'
        ? `← Ebb ${tidePct}%`
        : 'Slack';
    const sig = `${paused}:${isTimeout}:${summary.levelLabel}:${timerStr}:${summary.progressPct}:${summary.score}:${tideText}`;
    if (sig === this.lastPauseSig) return;
    this.lastPauseSig = sig;

    if (this.elements.btnPause) {
      this.elements.btnPause.textContent = paused && !isTimeout ? 'Resume' : 'Pause';
      this.elements.btnPause.setAttribute('aria-pressed', String(paused && !isTimeout));
    }
    if (this.elements.pauseOverlay) {
      this.elements.pauseOverlay.hidden = !paused;
    }
    if (this.elements.pauseTitle) {
      this.elements.pauseTitle.textContent = isTimeout ? 'Time Up' : 'Paused';
    }
    if (this.elements.btnResume) {
      this.elements.btnResume.hidden = isTimeout;
    }
    if (this.elements.btnPauseRestart) {
      this.elements.btnPauseRestart.textContent = isTimeout ? 'Try Again' : 'Restart Puzzle';
      this.elements.btnPauseRestart.className = isTimeout ? 'hud-btn hud-btn-primary' : 'hud-btn';
    }
    if (this.elements.statusDot) {
      this.elements.statusDot.dataset.paused = String(paused);
    }
    if (paused) {
      if (this.elements.pauseLevel) this.elements.pauseLevel.textContent = summary.levelLabel;
      if (this.elements.pauseTimer) this.elements.pauseTimer.textContent = timerStr;
      if (this.elements.pauseProgress) this.elements.pauseProgress.textContent = `${summary.progressPct}%`;
      if (this.elements.pauseScore) this.elements.pauseScore.textContent = `${summary.score} pts`;
      if (this.elements.pauseTide) this.elements.pauseTide.textContent = tideText;
    }
  }

  /**
   * Update live tide button state, text, and percentage strength indicator.
   * @param {'flood' | 'ebb' | 'slack'} state
   * @param {number} strength
   */
  setTideState(state, strength) {
    const pct = Math.round(Math.abs(strength) * 100);
    const bucket = Math.round(pct / 5) * 5;
    const sig = `${state}:${bucket}`;
    if (!this.elements.btnTide || sig === this.lastTideSig) return;
    this.lastTideSig = sig;

    this.elements.btnTide.dataset.tide = state;
    this.elements.btnTide.textContent = state === 'flood'
      ? `Flood → ${pct}%`
      : state === 'ebb'
        ? `← Ebb ${pct}%`
        : 'Slack';
  }

  /**
   * Update mission strip (level, timer, progress bar, score) and bottom target ratio chips.
   * @param {{
   *   index: number,
   *   total: number,
   *   name: string,
   *   score: number,
   *   timerSeconds: number,
   *   progressPct: number,
   *   targets: Array<{ locked: boolean, segRatio: string, stringKey: string, interval: string, lockProgress: number }>,
   *   axisChallenge: { isAligned: boolean, errorDeg: number },
   *   solved: boolean,
   *   allComplete: boolean,
   * }} info
   */
  setPuzzleHeader(info) {
    // 1. Timer (updates only when whole second ticks or urgency changes)
    const timerText = formatTimer(info.timerSeconds);
    const urgent = Boolean(info.timerUrgent);
    const timerSig = `${timerText}:${urgent}`;
    if (timerSig !== this.lastTimerText && this.elements.puzzleTimer) {
      this.lastTimerText = timerSig;
      this.elements.puzzleTimer.textContent = timerText;
      this.elements.puzzleTimer.dataset.urgent = String(urgent);
    }

    // 2. Smooth progress bar & percentage text
    const progSig = `${info.progressPct}`;
    if (progSig !== this.lastProgressSig) {
      this.lastProgressSig = progSig;
      if (this.elements.puzzleProgressFill) {
        this.elements.puzzleProgressFill.style.width = `${info.progressPct}%`;
      }
      if (this.elements.puzzleProgressText) {
        this.elements.puzzleProgressText.textContent = `${info.progressPct}%`;
      }
    }

    // 3. Level badge, name, score, and Next/Replay button
    const headerSig = `${info.index}:${info.score}:${info.solved}:${info.allComplete}`;
    if (headerSig !== this.lastPuzzleSig) {
      this.lastPuzzleSig = headerSig;
      if (this.elements.puzzleBadge) {
        this.elements.puzzleBadge.textContent = `${info.index}/${info.total}`;
      }
      if (this.elements.puzzleName) {
        this.elements.puzzleName.textContent = info.allComplete ? 'Grand Harmony' : info.name;
      }
      if (this.elements.puzzleScore) {
        this.elements.puzzleScore.textContent = `${info.score} pts`;
      }
      if (this.elements.btnNext) {
        this.elements.btnNext.hidden = !info.solved;
        this.elements.btnNext.textContent = info.allComplete ? 'Replay' : 'Next';
      }
    }

    // 4. Target ratio chips + Axis alignment chip in bottom bar
    const axisDeg = Math.round(info.axisChallenge.errorDeg);
    const chipsSig = [
      info.targets.map((t) => `${t.stringKey}:${t.segRatio}:${t.locked ? 1 : 0}:${Math.round(t.lockProgress * 10)}`).join('|'),
      info.axisChallenge.isAligned ? 'A1' : `A0:${axisDeg}`,
    ].join('#');

    if (chipsSig !== this.lastChipsSig && this.elements.targetChips) {
      this.lastChipsSig = chipsSig;
      this.elements.targetChips.innerHTML = '';

      for (const target of info.targets) {
        const chip = document.createElement('span');
        const activeLock = !target.locked && target.lockProgress > 0.05;
        chip.className = target.locked
          ? 'ratio-chip locked'
          : activeLock
            ? 'ratio-chip locking'
            : 'ratio-chip';
        chip.textContent = target.locked
          ? `✓ S${target.stringKey} ${target.segRatio}`
          : `S${target.stringKey} ${target.segRatio}`;
        chip.title = `String ${target.stringKey}: ${target.segRatio} (${target.interval})`;
        this.elements.targetChips.appendChild(chip);
      }

      const axisChip = document.createElement('span');
      axisChip.className = info.axisChallenge.isAligned ? 'ratio-chip locked' : 'ratio-chip invalid';
      axisChip.textContent = info.axisChallenge.isAligned
        ? '✓ Axis 0°'
        : `Axis ${axisDeg > 0 ? '+' : ''}${axisDeg}°`;
      axisChip.title = 'Rotate outer-rim knob or press Z/X to align symmetry axes';
      this.elements.targetChips.appendChild(axisChip);
    }
  }

  /**
   * Update symmetry button label (e.g. "Sym 6×").
   * @param {number} order
   */
  setSymmetryOrder(order) {
    if (this.elements.btnSymmetry) {
      this.elements.btnSymmetry.textContent = `Sym ${order}×`;
    }
  }

  /**
   * Sync ambient light toggle button state.
   * @param {boolean} enabled
   */
  setLightEnabled(enabled) {
    if (this.elements.btnShimmer) {
      this.elements.btnShimmer.setAttribute('aria-pressed', String(enabled));
    }
    if (this.elements.btnSettingsLight) {
      this.elements.btnSettingsLight.textContent = enabled ? 'On' : 'Off';
      this.elements.btnSettingsLight.setAttribute('aria-pressed', String(enabled));
    }
  }

  /**
   * Sync visibility of the collapsible diagnostics panel.
   * @param {boolean} open
   */
  setInfoOpen(open) {
    this.infoOpen = open;
    if (this.elements.infoPanel) {
      this.elements.infoPanel.hidden = !open;
    }
    if (this.elements.btnInfo) {
      this.elements.btnInfo.setAttribute('aria-expanded', String(open));
    }
  }

  /**
   * Update the concise guided step / level hint banner cleanly when text changes.
   * @param {string} text
   */
  setGuideHint(text) {
    if (!this.elements.guidePill || text === this.lastGuideText) return;
    this.lastGuideText = text;
    this.elements.guidePill.textContent = text;
    this.elements.guidePill.hidden = !text;
  }

  /**
   * Update footer status line.
   * @param {string} text
   */
  setStatus(text) {
    if (this.elements.statusText) {
      this.elements.statusText.textContent = text;
    }
  }

  /**
   * Update live diagnostic values when the info panel is visible (throttled ~10 Hz).
   * @param {number} timestampMs
   * @param {Record<string, any>} state
   */
  update(timestampMs, state) {
    if (!this.infoOpen || timestampMs - this.lastHudRefresh < 100) return;
    this.lastHudRefresh = timestampMs;

    const { elements } = this;
    if (elements.infoMode) elements.infoMode.textContent = state.mode;
    if (elements.infoPuzzle) elements.infoPuzzle.textContent = state.puzzleLabel;
    if (elements.infoScore) elements.infoScore.textContent = `${state.score} pts`;
    if (elements.infoTargets) elements.infoTargets.textContent = state.targetsLocked;
    if (elements.infoAccuracy) elements.infoAccuracy.textContent = state.accuracy;
    if (elements.infoAxis) elements.infoAxis.textContent = state.axisLabel;
    if (elements.infoTide) elements.infoTide.textContent = state.tideLabel;
    if (elements.infoSymmetry) elements.infoSymmetry.textContent = `${state.symmetryOrder}-fold`;
    if (elements.infoShard) elements.infoShard.textContent = state.selectedShard;
    if (elements.infoSpeed) elements.infoSpeed.textContent = `${state.shardSpeed.toFixed(2)} R/s`;
    if (elements.infoLastHit) elements.infoLastHit.textContent = state.lastHit;
    if (elements.infoCollisions) elements.infoCollisions.textContent = String(state.collisionCount);
    if (elements.infoRatio) elements.infoRatio.textContent = state.detectedRatio;
    if (elements.infoDivided) elements.infoDivided.textContent = `${state.dividedStrings} / ${state.totalStrings}`;
    if (elements.infoStrings) {
      elements.infoStrings.textContent = `${state.activeStrings} / ${state.totalStrings} active`;
    }
    if (elements.infoViewport) {
      elements.infoViewport.textContent = `${Math.round(state.width)}×${Math.round(state.height)}`;
    }
    if (elements.infoDpr) elements.infoDpr.textContent = `${state.dpr.toFixed(2)}×`;
    if (elements.infoFps) elements.infoFps.textContent = state.fps > 0 ? `${Math.round(state.fps)} fps` : '—';

    const { pointer, activeKeys } = state.input;
    if (elements.infoPointer) {
      elements.infoPointer.textContent = pointer.inside
        ? `${Math.round(pointer.x)}, ${Math.round(pointer.y)}`
        : 'Outside';
    }
    if (elements.infoPolar) {
      elements.infoPolar.textContent = pointer.inside
        ? `${pointer.radiusNormalized.toFixed(2)}R, ${Math.round(pointer.angleDegrees)}°`
        : '—';
    }
    if (elements.infoKeys) {
      elements.infoKeys.textContent = activeKeys.length > 0
        ? activeKeys.slice(0, 3).map((code) => code.replace(/^Key|^Digit|^Arrow/, '')).join(', ')
        : 'None';
    }
  }

  destroy() {
    this.elements.btnNext?.removeEventListener('click', this.handleNextClick);
    this.elements.btnMenuPlay?.removeEventListener('click', this.handleMenuPlayClick);
    this.elements.btnMenuLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnMenuHowTo?.removeEventListener('click', this.handleOpenHowToClick);
    this.elements.btnMenuSettings?.removeEventListener('click', this.handleOpenSettingsClick);
    this.elements.btnHowToPlay?.removeEventListener('click', this.handleMenuPlayClick);
    this.elements.btnHowToLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnHowToBack?.removeEventListener('click', this.handleCloseHowToClick);
    this.elements.btnSettingsMute?.removeEventListener('click', this.handleMuteClick);
    this.elements.sliderSettingsMusic?.removeEventListener('input', this.handleMusicInput);
    this.elements.sliderSettingsSfx?.removeEventListener('input', this.handleSfxInput);
    this.elements.btnSettingsFullscreen?.removeEventListener('click', this.handleFullscreenClick);
    this.elements.btnSettingsLight?.removeEventListener('click', this.handleLightClick);
    this.elements.btnSettingsMotion?.removeEventListener('click', this.handleMotionClick);
    this.elements.selectSettingsSymmetry?.removeEventListener('change', this.handleSymmetrySelect);
    this.elements.btnSettingsGuides?.removeEventListener('click', this.handleGuidesClick);
    this.elements.btnSettingsBadges?.removeEventListener('click', this.handleBadgesClick);
    this.elements.btnSettingsTideAssist?.removeEventListener('click', this.handleTideAssistClick);
    this.elements.btnSettingsResetDefaults?.removeEventListener('click', this.handleResetDefaultsClick);
    this.elements.btnSettingsResetProgress?.removeEventListener('click', this.handleResetProgressClick);
    this.elements.btnSettingsBack?.removeEventListener('click', this.handleCloseSettingsClick);
    this.elements.btnVictoryNext?.removeEventListener('click', this.handleNextClick);
    this.elements.btnVictoryRetry?.removeEventListener('click', this.handleResetClick);
    this.elements.btnVictoryLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnVictoryMenu?.removeEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnFailureRetry?.removeEventListener('click', this.handleResetClick);
    this.elements.btnFailureLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnFailureMenu?.removeEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnLevelsClose?.removeEventListener('click', this.handleCloseLevelsClick);
    this.elements.btnLevelsContinue?.removeEventListener('click', this.handleCloseLevelsClick);
    this.elements.btnLevelsStart1?.removeEventListener('click', this.handleStartLevel1Click);
    this.elements.btnLevelsMenu?.removeEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnPauseLevels?.removeEventListener('click', this.handleOpenLevelsClick);
    this.elements.btnPauseHowTo?.removeEventListener('click', this.handleOpenHowToClick);
    this.elements.btnPauseSettings?.removeEventListener('click', this.handleOpenSettingsClick);
    this.elements.btnPauseMenu?.removeEventListener('click', this.handleReturnToMenuClick);
    this.elements.btnTide?.removeEventListener('click', this.handleTideClick);
    this.elements.btnPause?.removeEventListener('click', this.handlePauseClick);
    this.elements.btnReset?.removeEventListener('click', this.handleResetClick);
    this.elements.btnSymmetry?.removeEventListener('click', this.handleSymmetryClick);
    this.elements.btnMute?.removeEventListener('click', this.handleMuteClick);
    this.elements.sliderMusic?.removeEventListener('input', this.handleMusicInput);
    this.elements.sliderSfx?.removeEventListener('input', this.handleSfxInput);
    this.elements.btnShimmer?.removeEventListener('click', this.handleLightClick);
    this.elements.btnInfo?.removeEventListener('click', this.handleInfoClick);
    this.elements.btnResume?.removeEventListener('click', this.handlePauseClick);
    this.elements.btnPauseRestart?.removeEventListener('click', this.handleResetClick);
  }
}
