import type { SoundscapeId } from "@/types/meditative";

class MeditativeSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private timers: number[] = [];
  private currentSound: SoundscapeId = 'silence';

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.35;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
    }
    return buffer;
  }

  public stop(): void {
    this.timers.forEach((id) => window.clearInterval(id));
    this.timers = [];
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Node already stopped
      }
    });
    this.activeNodes = [];
    this.currentSound = 'silence';
  }

  public setVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(clamped * 0.5, this.ctx.currentTime, 0.12);
    }
  }

  public start(sound: SoundscapeId, volume: number): void {
    if (sound === this.currentSound && sound !== 'silence') {
      this.setVolume(volume);
      return;
    }
    this.stop();
    this.currentSound = sound;
    if (sound === 'silence') return;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.setVolume(volume);

    const noiseBuffer = this.createNoiseBuffer(ctx, 4);
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    const envGain = ctx.createGain();

    if (sound === 'brook') {
      filter.type = 'bandpass';
      filter.frequency.value = 620;
      filter.Q.value = 1.1;
      envGain.gain.value = 0.45;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.22;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      this.activeNodes.push(lfo, lfoGain);
    } else if (sound === 'rain') {
      filter.type = 'lowpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.7;
      envGain.gain.value = 0.36;
    } else if (sound === 'waves') {
      filter.type = 'lowpass';
      filter.frequency.value = 460;
      envGain.gain.value = 0.38;

      const swellLfo = ctx.createOscillator();
      const swellGain = ctx.createGain();
      swellLfo.frequency.value = 0.11;
      swellGain.gain.value = 0.24;
      swellLfo.connect(swellGain);
      swellGain.connect(envGain.gain);
      swellLfo.start();
      this.activeNodes.push(swellLfo, swellGain);
    } else if (sound === 'night') {
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      envGain.gain.value = 0.26;

      // Subtle warm night chime drone
      const drone = ctx.createOscillator();
      const droneGain = ctx.createGain();
      drone.type = 'sine';
      drone.frequency.value = 146.83;
      droneGain.gain.value = 0.035;
      drone.connect(droneGain);
      droneGain.connect(this.masterGain);
      drone.start();
      this.activeNodes.push(drone, droneGain);
    } else if (sound === 'campfire') {
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      envGain.gain.value = 0.32;

      const crackleTimer = window.setInterval(() => {
        if (!this.ctx || !this.masterGain || this.currentSound !== 'campfire') return;
        if (Math.random() > 0.55) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 900 + Math.random() * 1400;
        const now = this.ctx.currentTime;
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.04, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.05);
      }, 420);
      this.timers.push(crackleTimer);
    }

    source.connect(filter);
    filter.connect(envGain);
    envGain.connect(this.masterGain);
    source.start();
    this.activeNodes.push(source, filter, envGain);
  }

  public playSingingBowl(type: 'soft' | 'complete' = 'soft'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const freqs = type === 'complete' ? [261.63, 392.0, 523.25] : [329.63, 493.88];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const peak = type === 'complete' ? 0.14 / (idx + 1) : 0.06 / (idx + 1);
      const decay = type === 'complete' ? 3.2 : 1.4;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    });
  }
}

export const soundEngine = new MeditativeSoundEngine();
