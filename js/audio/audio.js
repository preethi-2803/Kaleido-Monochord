/**
 * Procedural Web Audio engine for Kaleido Monochord.
 * Synthesizes ambient stained-glass cathedral background music, just-intonation
 * monochord string plucks (scaling by exact Pythagorean division length),
 * crystalline shard movement effects, and win / lose / UI feedback cues.
 *
 * Zero external audio assets required; degrades safely when Web Audio is unavailable.
 */

const AUDIO_STORAGE_KEY = 'kaleido_monochord_audio_v1';
const BASE_FUNDAMENTAL_HZ = 196.0; // Warm G3 cathedral root

function clamp01(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.min(1, Math.max(0, num));
}

export class AudioManager {
  /**
   * @param {{
   *   AudioContextClass?: typeof AudioContext | null,
   *   storage?: Pick<Storage, 'getItem' | 'setItem'> | null,
   * }} [options]
   */
  constructor(options = {}) {
    this.AudioContextClass = options.AudioContextClass !== undefined
      ? options.AudioContextClass
      : (typeof globalThis.AudioContext !== 'undefined'
        ? globalThis.AudioContext
        : (typeof globalThis.webkitAudioContext !== 'undefined'
          ? globalThis.webkitAudioContext
          : null));

    this.storage = options.storage !== undefined
      ? options.storage
      : (typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null);

    /** @type {AudioContext | null} */
    this.ctx = null;
    /** @type {GainNode | null} */
    this.masterGain = null;
    /** @type {GainNode | null} */
    this.musicGain = null;
    /** @type {GainNode | null} */
    this.sfxGain = null;

    this.unlocked = false;
    this.muted = false;
    this.musicVolume = 0.38;
    this.sfxVolume = 0.72;
    this.ducked = false;
    this.musicPlaying = false;
    /** @type {Array<{ osc: OscillatorNode, gain: GainNode }>} */
    this.padVoices = [];
    /** @type {ReturnType<typeof setInterval> | null} */
    this.chimeTimer = null;
    this.lastSlideSoundMs = 0;

    this.loadSettings();
  }

  /**
   * Load persisted mute and volume settings safely.
   */
  loadSettings() {
    if (!this.storage) return;
    try {
      const raw = this.storage.getItem(AUDIO_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.muted === 'boolean') this.muted = parsed.muted;
      if (Number.isFinite(parsed.musicVolume)) this.musicVolume = clamp01(parsed.musicVolume);
      if (Number.isFinite(parsed.sfxVolume)) this.sfxVolume = clamp01(parsed.sfxVolume);
    } catch {
      // Ignore storage access errors
    }
  }

  /**
   * Persist current mute and volume settings safely.
   */
  saveSettings() {
    if (!this.storage) return;
    try {
      this.storage.setItem(
        AUDIO_STORAGE_KEY,
        JSON.stringify({
          muted: this.muted,
          musicVolume: this.musicVolume,
          sfxVolume: this.sfxVolume,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Unlock and initialize the AudioContext on first user gesture.
   * @returns {boolean} True if audio engine is active and ready
   */
  unlock() {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume?.().catch(() => {});
      }
      if (!this.musicPlaying) this.startAmbientMusic();
      return true;
    }

    if (!this.AudioContextClass) return false;

    try {
      this.ctx = new this.AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyGainLevels();
      this.unlocked = true;

      if (this.ctx.state === 'suspended') {
        this.ctx.resume?.().catch(() => {});
      }
      this.startAmbientMusic();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Smoothly sync master, music, and SFX gain buses.
   */
  applyGainLevels() {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const duckFactor = this.ducked ? 0.42 : 1.0;

    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, now, 0.03);
    this.musicGain.gain.setTargetAtTime(this.musicVolume * duckFactor, now, 0.06);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume, now, 0.02);
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.applyGainLevels();
    this.saveSettings();
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  setMusicVolume(volume) {
    this.musicVolume = clamp01(volume);
    this.applyGainLevels();
    this.saveSettings();
    return this.musicVolume;
  }

  setSfxVolume(volume) {
    this.sfxVolume = clamp01(volume);
    this.applyGainLevels();
    this.saveSettings();
    return this.sfxVolume;
  }

  /**
   * Gently lower ambient music during pause / modal screens.
   * @param {boolean} ducked
   */
  setDucked(ducked) {
    this.ducked = Boolean(ducked);
    this.applyGainLevels();
  }

  /**
   * Return human-readable audio state for UI diagnostics.
   */
  getStatus() {
    if (!this.AudioContextClass) return 'Unavailable';
    if (this.muted) return 'Muted';
    if (!this.unlocked) return 'Tap to enable';
    return this.musicPlaying ? 'Playing' : 'Ready';
  }

  /**
   * Start the serene stained-glass cathedral pad & sparse harmonic bell chimes.
   */
  startAmbientMusic() {
    if (!this.ctx || !this.musicGain || this.musicPlaying) return;
    this.musicPlaying = true;

    const now = this.ctx.currentTime;
    // Warm suspended Lydian chord: G2, D3, B3, A4, F#4
    const padFreqs = [98.0, 146.83, 246.94, 369.99, 440.0];

    for (let i = 0; i < padFreqs.length; i += 1) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = i < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(padFreqs[i], now);
      // Gentle crystalline detune shimmer
      if (osc.detune) osc.detune.setValueAtTime((i % 2 === 0 ? 1 : -1) * 3.5, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520 + i * 95, now);

      const level = i < 2 ? 0.14 : 0.055;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(level, now + 1.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);

      this.padVoices.push({ osc, gain });
    }

    // Sparse luminous glass chimes every 4.2s
    const chimeScale = [392.0, 440.0, 493.88, 587.33, 659.25, 739.99];
    let step = 0;
    this.chimeTimer = setInterval(() => {
      if (!this.ctx || !this.musicGain || this.muted || this.ducked) return;
      const freq = chimeScale[step % chimeScale.length];
      step = (step + 2) % chimeScale.length;
      this.playTone({
        freq,
        type: 'sine',
        gainPeak: 0.055,
        attack: 0.04,
        decay: 2.8,
        bus: this.musicGain,
      });
    }, 4200);
  }

  /**
   * Stop and disconnect ambient music voices cleanly.
   */
  stopAmbientMusic() {
    this.musicPlaying = false;
    if (this.chimeTimer !== null) {
      clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    const now = this.ctx?.currentTime ?? 0;
    for (const voice of this.padVoices) {
      try {
        voice.gain.gain.setTargetAtTime(0.0001, now, 0.08);
        voice.osc.stop(now + 0.25);
        voice.osc.disconnect();
      } catch {
        // Ignore already-stopped oscillators
      }
    }
    this.padVoices.length = 0;
  }

  /**
   * Reusable low-allocation tone synthesizer helper.
   * @param {{
   *   freq: number,
   *   freqEnd?: number,
   *   type?: OscillatorType,
   *   gainPeak: number,
   *   attack?: number,
   *   decay: number,
   *   delay?: number,
   *   bus?: GainNode | null,
   * }} opts
   */
  playTone(opts) {
    if (!this.ctx || this.muted) return;
    const bus = opts.bus ?? this.sfxGain;
    if (!bus) return;

    const now = this.ctx.currentTime + (opts.delay ?? 0);
    const attack = opts.attack ?? 0.008;
    const decay = Math.max(0.04, opts.decay);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(40, opts.freq), now);
    if (opts.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), now + decay);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gainPeak, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + attack + decay + 0.04);
  }

  /**
   * Compute exact Pythagorean pitch frequency for a monochord string & optional division.
   * @param {number} stringRatio
   * @param {number | null} [divisionPoint]
   * @param {'whole' | 'left' | 'right'} [segment]
   * @returns {number}
   */
  computeStringFrequency(stringRatio, divisionPoint = null, segment = 'whole') {
    const openHz = BASE_FUNDAMENTAL_HZ * Math.max(0.5, stringRatio);
    if (divisionPoint === null || segment === 'whole') return openHz;
    const lenRatio = segment === 'left'
      ? Math.max(0.14, Math.min(0.86, divisionPoint))
      : Math.max(0.14, Math.min(0.86, 1 - divisionPoint));
    return openHz / lenRatio;
  }

  /**
   * Play a realistic plucked monochord string vibration (fundamental + 2nd overtone).
   * @param {number} stringRatio
   * @param {number | null} [divisionPoint]
   * @param {number} [strength]
   * @param {'whole' | 'left' | 'right'} [segment]
   */
  playStringPluck(stringRatio, divisionPoint = null, strength = 0.85, segment = 'whole') {
    const freq = this.computeStringFrequency(stringRatio, divisionPoint, segment);
    const amp = Math.min(1, Math.max(0.15, strength));

    // Warm plucked fundamental
    this.playTone({
      freq,
      type: 'triangle',
      gainPeak: 0.20 * amp,
      attack: 0.006,
      decay: 1.45,
    });
    // Shimmering glass 2nd harmonic overtone
    this.playTone({
      freq: freq * 2,
      type: 'sine',
      gainPeak: 0.085 * amp,
      attack: 0.004,
      decay: 0.82,
    });
  }

  playShardGrab() {
    this.playTone({ freq: 523.25, freqEnd: 659.25, type: 'sine', gainPeak: 0.09, decay: 0.14 });
  }

  playShardDrop() {
    this.playTone({ freq: 440, freqEnd: 329.63, type: 'sine', gainPeak: 0.08, decay: 0.16 });
  }

  /**
   * Rate-limited subtle crystalline hush while sliding shards smoothly.
   * @param {number} speedRatio (0..1)
   */
  playShardSlide(speedRatio) {
    if (speedRatio < 0.28) return;
    const nowMs = Date.now();
    if (nowMs - this.lastSlideSoundMs < 130) return;
    this.lastSlideSoundMs = nowMs;

    this.playTone({
      freq: 587.33 + speedRatio * 240,
      type: 'sine',
      gainPeak: 0.025 + speedRatio * 0.025,
      attack: 0.015,
      decay: 0.12,
    });
  }

  playRatioLock(isPerfect = false) {
    this.playTone({ freq: 587.33, type: 'sine', gainPeak: 0.16, decay: 0.75 });
    this.playTone({ freq: 880.0, type: 'sine', gainPeak: 0.13, decay: 0.95, delay: 0.07 });
    if (isPerfect) {
      this.playTone({ freq: 1174.66, type: 'sine', gainPeak: 0.12, decay: 1.25, delay: 0.14 });
    }
  }

  playAxisAlign() {
    this.playTone({ freq: 392.0, type: 'triangle', gainPeak: 0.15, decay: 0.75 });
    this.playTone({ freq: 783.99, type: 'sine', gainPeak: 0.12, decay: 1.1, delay: 0.06 });
  }

  playRimBump(strength = 0.5) {
    const s = Math.min(1, Math.max(0.2, strength));
    this.playTone({ freq: 165, freqEnd: 92, type: 'sine', gainPeak: 0.12 * s, decay: 0.18 });
  }

  playHazardHit() {
    this.playTone({ freq: 311.13, freqEnd: 155.56, type: 'sawtooth', gainPeak: 0.10, decay: 0.28 });
    this.playTone({ freq: 466.16, freqEnd: 220.0, type: 'triangle', gainPeak: 0.09, decay: 0.34, delay: 0.03 });
  }

  /**
   * Gentle rising (Flood) or falling (Ebb) tide shimmer.
   * @param {'flood' | 'ebb' | 'slack'} state
   */
  playTideFlip(state) {
    if (state === 'flood') {
      this.playTone({ freq: 246.94, freqEnd: 392.0, type: 'sine', gainPeak: 0.08, attack: 0.04, decay: 0.45 });
    } else if (state === 'ebb') {
      this.playTone({ freq: 392.0, freqEnd: 220.0, type: 'sine', gainPeak: 0.08, attack: 0.04, decay: 0.45 });
    }
  }

  playButtonClick() {
    this.playTone({ freq: 698.46, type: 'sine', gainPeak: 0.055, attack: 0.004, decay: 0.07 });
  }

  playVictory(isGrand = false) {
    const notes = isGrand
      ? [392.0, 493.88, 587.33, 783.99, 987.77]
      : [392.0, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      this.playTone({
        freq,
        type: 'sine',
        gainPeak: 0.15,
        attack: 0.012,
        decay: idx === notes.length - 1 ? 1.8 : 0.9,
        delay: idx * 0.095,
      });
    });
  }

  playFailure() {
    const notes = [329.63, 293.66, 246.94, 196.0];
    notes.forEach((freq, idx) => {
      this.playTone({
        freq,
        type: 'triangle',
        gainPeak: 0.11,
        attack: 0.015,
        decay: idx === notes.length - 1 ? 1.2 : 0.45,
        delay: idx * 0.12,
      });
    });
  }

  destroy() {
    this.stopAmbientMusic();
    if (this.ctx) {
      this.ctx.close?.().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.unlocked = false;
  }
}
