// audio.js — every sound in Word Forge is synthesised with WebAudio: no audio
// files, no network. Created lazily on the first gesture, so the page never
// needs autoplay permission it does not have.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      return true;
    } catch {
      return false;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, seconds, type, gain, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  noise(seconds, gain, filterFreq) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const amp = this.ctx.createGain();
    amp.gain.value = gain;
    src.connect(filter);
    filter.connect(amp);
    amp.connect(this.ctx.destination);
    src.start(t0);
  }

  click() {
    this.tone(660, 0.07, 'triangle', 0.08);
  }

  /** A bright two-note chime; hotter for a hot forge. */
  forge(hot) {
    this.tone(523.25, 0.16, 'sine', 0.16);
    this.tone(784, 0.22, 'sine', 0.14, 0.07);
    if (hot) this.tone(1046.5, 0.28, 'sine', 0.12, 0.14);
    this.noise(0.12, 0.05, 3200);
  }

  /** A dull metal clank for a failed forge. */
  clank() {
    this.tone(98, 0.18, 'square', 0.1);
    this.tone(147, 0.12, 'square', 0.06, 0.02);
    this.noise(0.09, 0.08, 700);
  }

  level() {
    this.tone(392, 0.12, 'triangle', 0.12);
    this.tone(523.25, 0.12, 'triangle', 0.12, 0.09);
    this.tone(659.25, 0.2, 'triangle', 0.12, 0.18);
  }

  tick() {
    this.tone(880, 0.05, 'square', 0.05);
  }

  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => this.tone(freq, 0.3, 'triangle', 0.14, i * 0.11));
  }
}
