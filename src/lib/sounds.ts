import type { Settings } from '../types';

export type SoundKind = 'tick' | 'click' | 'whoosh' | 'coin' | 'fanfare' | 'beep' | 'go' | 'thud' | 'creak';

/**
 * Tiny Web Audio bleeps. No audio files. Music is a soft pentatonic loop.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private settings: Settings | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private lastTick = 0;

  attach(settings: Settings) {
    this.settings = settings;
    if (this.master) this.master.gain.value = settings.volume;
    if (!settings.sound || !settings.music) this.stopMusic();
  }

  private enabled(): boolean {
    return Boolean(this.settings?.sound);
  }

  private context(): AudioContext | null {
    if (!this.enabled()) return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.settings?.volume ?? 0.7;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType, gain: number, delay = 0) {
    const ctx = this.context();
    if (!ctx || !this.master) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const start = ctx.currentTime + delay;
    const peak = gain * (this.settings?.volume ?? 0.7);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp);
    amp.connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  play(kind: SoundKind) {
    if (!this.enabled()) return;
    if (kind === 'tick') {
      const now = performance.now();
      if (now - this.lastTick < 45) return;
      this.lastTick = now;
      this.tone(880, 0.04, 'square', 0.05);
      return;
    }
    if (kind === 'click') this.tone(520, 0.06, 'triangle', 0.06);
    if (kind === 'whoosh') this.tone(220, 0.18, 'sawtooth', 0.03);
    if (kind === 'coin') {
      this.tone(660, 0.08, 'square', 0.05);
      this.tone(990, 0.12, 'triangle', 0.06, 0.07);
    }
    if (kind === 'beep') this.tone(740, 0.12, 'sine', 0.07);
    if (kind === 'go') this.tone(880, 0.2, 'triangle', 0.08);
    if (kind === 'thud') this.tone(180, 0.1, 'sine', 0.08);
    if (kind === 'creak') {
      this.tone(520, 0.12, 'triangle', 0.04);
      this.tone(380, 0.16, 'sine', 0.035, 0.1);
    }
    if (kind === 'fanfare') {
      [523, 659, 784, 1046].forEach((freq, i) => this.tone(freq, 0.16, 'triangle', 0.07, i * 0.09));
    }
  }

  startMusic() {
    if (!this.settings?.sound || !this.settings.music) return;
    this.stopMusic();
    const notes = [262, 330, 392, 494, 392, 330, 349, 440];
    const loop = () => {
      if (!this.settings?.sound || !this.settings.music) return;
      this.tone(notes[this.musicStep % notes.length], 0.2, 'triangle', 0.035);
      this.musicStep += 1;
      this.musicTimer = window.setTimeout(loop, 340);
    };
    loop();
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
