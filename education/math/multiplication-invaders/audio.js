/**
 * Retro Arcade Synthesizer using built-in Web Audio API (zero external audio files).
 */
class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.stepToggle = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(isMuted) {
    this.muted = Boolean(isMuted);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) {
      this.init();
      this.uiClick();
    }
    return this.muted;
  }

  _tone({ freq = 440, endFreq = null, duration = 0.12, type = 'square', gain = 0.14, delay = 0 }) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _noise({ duration = 0.2, gain = 0.16, delay = 0, filterFreq = 900 }) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const sampleCount = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.frequency.exponentialRampToValueAtTime(140, now + duration);

    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  uiClick() {
    this._tone({ freq: 660, endFreq: 880, duration: 0.06, type: 'triangle', gain: 0.08 });
  }

  laserButton() {
    this._tone({ freq: 980, endFreq: 220, duration: 0.14, type: 'sawtooth', gain: 0.13 });
  }

  laserTyped() {
    // Super-charged twin laser zap for typed answers
    this._tone({ freq: 1320, endFreq: 300, duration: 0.16, type: 'sawtooth', gain: 0.14 });
    this._tone({ freq: 1760, endFreq: 520, duration: 0.14, type: 'square', gain: 0.1, delay: 0.03 });
  }

  alienExplode() {
    this._noise({ duration: 0.22, gain: 0.18, filterFreq: 1100 });
    this._tone({ freq: 240, endFreq: 55, duration: 0.18, type: 'square', gain: 0.11 });
  }

  bossHit() {
    this._noise({ duration: 0.18, gain: 0.16, filterFreq: 1400 });
    this._tone({ freq: 420, endFreq: 150, duration: 0.16, type: 'sawtooth', gain: 0.14 });
    this._tone({ freq: 620, endFreq: 880, duration: 0.1, type: 'square', gain: 0.09, delay: 0.06 });
  }

  bossExplode() {
    for (let i = 0; i < 4; i++) {
      this._noise({ duration: 0.28, gain: 0.2, delay: i * 0.11, filterFreq: 1200 - i * 180 });
      this._tone({ freq: 300 - i * 40, endFreq: 45, duration: 0.26, type: 'sawtooth', gain: 0.14, delay: i * 0.11 });
    }
  }

  wrongAnswer() {
    this._tone({ freq: 190, endFreq: 135, duration: 0.18, type: 'sawtooth', gain: 0.16 });
    this._tone({ freq: 145, endFreq: 95, duration: 0.24, type: 'square', gain: 0.16, delay: 0.14 });
  }

  invaderBreach() {
    this._tone({ freq: 320, endFreq: 90, duration: 0.32, type: 'sawtooth', gain: 0.18 });
    this._noise({ duration: 0.25, gain: 0.16, filterFreq: 600 });
  }

  marchStep() {
    const notes = [110, 98, 87, 82];
    const f = notes[this.stepToggle % notes.length];
    this.stepToggle++;
    this._tone({ freq: f, duration: 0.055, type: 'square', gain: 0.045 });
  }

  streakUp(multiplier) {
    const base = 440 + (multiplier - 2) * 110;
    this._tone({ freq: base, duration: 0.08, type: 'triangle', gain: 0.12 });
    this._tone({ freq: base * 1.25, duration: 0.11, type: 'triangle', gain: 0.12, delay: 0.07 });
  }

  shieldRepair() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._tone({ freq: n, duration: 0.12, type: 'triangle', gain: 0.14, delay: idx * 0.07 });
    });
  }

  waveClear() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      this._tone({ freq: n, duration: 0.11, type: 'square', gain: 0.11, delay: idx * 0.075 });
    });
  }

  bossWarning() {
    for (let i = 0; i < 3; i++) {
      this._tone({ freq: 440, endFreq: 680, duration: 0.2, type: 'sawtooth', gain: 0.13, delay: i * 0.25 });
    }
  }

  levelCompleteFanfare() {
    const melody = [
      { f: 523.25, d: 0.12, t: 0.0 },
      { f: 659.25, d: 0.12, t: 0.13 },
      { f: 783.99, d: 0.12, t: 0.26 },
      { f: 1046.5, d: 0.34, t: 0.39 }
    ];
    melody.forEach((m) => {
      this._tone({ freq: m.f, duration: m.d, type: 'square', gain: 0.13, delay: m.t });
      this._tone({ freq: m.f * 0.5, duration: m.d, type: 'triangle', gain: 0.1, delay: m.t });
    });
  }

  newRecordFanfare() {
    // Celebratory extended victory fanfare when beating personal best speed!
    const notes = [
      { f: 523.25, d: 0.1, t: 0.0 },
      { f: 659.25, d: 0.1, t: 0.11 },
      { f: 783.99, d: 0.1, t: 0.22 },
      { f: 1046.5, d: 0.18, t: 0.33 },
      { f: 880.0, d: 0.11, t: 0.53 },
      { f: 1046.5, d: 0.14, t: 0.66 },
      { f: 1318.5, d: 0.44, t: 0.82 }
    ];
    notes.forEach((m) => {
      this._tone({ freq: m.f, duration: m.d, type: 'square', gain: 0.14, delay: m.t });
      this._tone({ freq: m.f * 0.75, duration: m.d, type: 'triangle', gain: 0.1, delay: m.t });
    });
  }

  gameOverTune() {
    const notes = [
      { f: 392.0, d: 0.18, t: 0.0 },
      { f: 369.99, d: 0.18, t: 0.2 },
      { f: 349.23, d: 0.18, t: 0.4 },
      { f: 261.63, d: 0.45, t: 0.6 }
    ];
    notes.forEach((m) => {
      this._tone({ freq: m.f, duration: m.d, type: 'sawtooth', gain: 0.13, delay: m.t });
    });
  }
}

window.ArcadeAudio = ArcadeAudio;
