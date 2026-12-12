import { clamp } from '../utils/math';

export type MusicTrackId =
  | 'main_menu'
  | 'foothill_forge'
  | 'high_ridge_hearth'
  | 'experiment_complete'
  | 'level_complete'
  | 'campaign_ending';

interface TrackComposition {
  readonly stepDurationSec: number;
  readonly droneHz: number;
  readonly fifthHz: number;
  readonly melodyHz: readonly (number | null)[];
  readonly bassHz: readonly (number | null)[];
  readonly wave: OscillatorType;
  readonly accentWave: OscillatorType;
  readonly filterHz: number;
  readonly hasSoftDrum: boolean;
}

// Original procedural medieval-industrial & alpine atmospheres (zero copyrighted material).
const TRACK_COMPOSITIONS: Readonly<Record<MusicTrackId, TrackComposition>> = {
  main_menu: {
    stepDurationSec: 0.56,
    droneHz: 146.83, // D3
    fifthHz: 220.0, // A3
    melodyHz: [293.66, null, 349.23, 329.63, 293.66, null, 261.63, 220.0, 293.66, 329.63, 349.23, null, 440.0, 392.0, 349.23, 329.63],
    bassHz: [146.83, null, null, null, 130.81, null, null, null, 116.54, null, null, null, 130.81, null, 146.83, null],
    wave: 'triangle',
    accentWave: 'sine',
    filterHz: 1100,
    hasSoftDrum: false,
  },
  foothill_forge: {
    stepDurationSec: 0.44,
    droneHz: 196.0, // G3
    fifthHz: 293.66, // D4
    melodyHz: [392.0, 440.0, 493.88, null, 440.0, 392.0, 329.63, null, 293.66, 329.63, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66],
    bassHz: [196.0, null, 196.0, null, 174.61, null, 146.83, null, 164.81, null, 196.0, null, 146.83, null, 196.0, null],
    wave: 'triangle',
    accentWave: 'triangle',
    filterHz: 1350,
    hasSoftDrum: true,
  },
  high_ridge_hearth: {
    stepDurationSec: 0.62,
    droneHz: 164.81, // E3
    fifthHz: 246.94, // B3
    melodyHz: [659.25, null, null, 587.33, 523.25, null, 493.88, null, 392.0, null, 440.0, 493.88, 523.25, null, 493.88, null],
    bassHz: [164.81, null, null, null, 130.81, null, null, null, 146.83, null, null, null, 123.47, null, null, null],
    wave: 'sine',
    accentWave: 'sine',
    filterHz: 950,
    hasSoftDrum: false,
  },
  experiment_complete: {
    stepDurationSec: 0.34,
    droneHz: 220.0, // A3
    fifthHz: 329.63, // E4
    melodyHz: [440.0, 523.25, 587.33, 659.25, 783.99, null, 659.25, 880.0],
    bassHz: [220.0, null, 261.63, null, 293.66, null, 329.63, null],
    wave: 'triangle',
    accentWave: 'sine',
    filterHz: 1700,
    hasSoftDrum: true,
  },
  level_complete: {
    stepDurationSec: 0.38,
    droneHz: 146.83, // D3
    fifthHz: 220.0, // A3
    melodyHz: [293.66, 369.99, 440.0, 587.33, 554.37, 440.0, 587.33, null, 659.25, 587.33, 554.37, 587.33],
    bassHz: [146.83, null, 220.0, null, 196.0, null, 220.0, null, 146.83, null, 146.83, null],
    wave: 'triangle',
    accentWave: 'triangle',
    filterHz: 1850,
    hasSoftDrum: true,
  },
  campaign_ending: {
    stepDurationSec: 0.54,
    droneHz: 146.83, // D3
    fifthHz: 220.0, // A3
    melodyHz: [440.0, null, 554.37, 587.33, 659.25, null, 587.33, 554.37, 493.88, null, 440.0, 369.99, 440.0, null, 587.33, null],
    bassHz: [146.83, null, null, 185.0, 220.0, null, null, null, 196.0, null, null, 164.81, 146.83, null, null, null],
    wave: 'sine',
    accentWave: 'triangle',
    filterHz: 1500,
    hasSoftDrum: false,
  },
};

export interface MusicSnapshot {
  readonly currentTrack: MusicTrackId;
  readonly isPlaying: boolean;
  readonly effectiveVolume: number;
}

/**
 * Procedural Web Audio background music engine with single-track enforcement,
 * smooth crossfading, pause attenuation, master/music volume, and mute support.
 */
export class MusicManager {
  private context: AudioContext | null = null;
  private busGain: GainNode | null = null;
  private trackGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private fifthOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;

  private currentTrack: MusicTrackId = 'main_menu';
  private baseTrack: MusicTrackId = 'main_menu';
  private stingerRevertTimeoutId: number | null = null;
  private stepTimerId: number | null = null;
  private stepIndex = 0;

  private masterVolume = 0.75;
  private musicVolume = 0.6;
  private muted = false;
  private paused = false;
  private started = false;

  public attach(context: AudioContext, destination: AudioNode): void {
    if (this.context === context && this.busGain) {
      return;
    }
    this.stop();
    this.context = context;
    this.busGain = context.createGain();
    this.busGain.gain.setValueAtTime(0, context.currentTime);
    this.busGain.connect(destination);

    this.trackGain = context.createGain();
    this.trackGain.gain.setValueAtTime(1, context.currentTime);

    this.filterNode = context.createBiquadFilter();
    this.filterNode.type = 'lowpass';
    this.filterNode.frequency.setValueAtTime(TRACK_COMPOSITIONS[this.currentTrack].filterHz, context.currentTime);

    this.trackGain.connect(this.filterNode);
    this.filterNode.connect(this.busGain);
    this.syncGain();
  }

  public start(): void {
    if (!this.context || !this.busGain || !this.trackGain || this.started) {
      return;
    }
    if (this.context.state === 'suspended') {
      return;
    }

    this.started = true;
    this.startDroneVoices();
    this.restartStepLoop();
    this.syncGain();
  }

  public setVolumes(params: {
    masterVolume: number;
    musicVolume: number;
    muted: boolean;
    paused: boolean;
  }): void {
    this.masterVolume = clamp(params.masterVolume, 0, 1);
    this.musicVolume = clamp(params.musicVolume, 0, 1);
    this.muted = params.muted;
    this.paused = params.paused;
    this.syncGain();
  }

  public setBaseTrack(track: MusicTrackId): void {
    this.baseTrack = track;
    if (track === this.currentTrack && this.stingerRevertTimeoutId === null) {
      return;
    }
    this.clearStingerTimer();
    this.crossfadeToTrack(track);
  }

  public playStinger(track: 'experiment_complete' | 'level_complete'): void {
    this.clearStingerTimer();
    this.crossfadeToTrack(track);
    const comp = TRACK_COMPOSITIONS[track];
    const durationMs = Math.round(comp.melodyHz.length * comp.stepDurationSec * 1000) + 250;
    if (typeof window !== 'undefined') {
      this.stingerRevertTimeoutId = window.setTimeout(() => {
        this.stingerRevertTimeoutId = null;
        this.crossfadeToTrack(this.baseTrack);
      }, durationMs);
    }
  }

  public getSnapshot(): MusicSnapshot {
    return {
      currentTrack: this.currentTrack,
      isPlaying: this.started && !this.muted && this.musicVolume > 0 && this.masterVolume > 0,
      effectiveVolume: this.computeTargetGain(),
    };
  }

  public stop(): void {
    this.clearStingerTimer();
    if (this.stepTimerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.stepTimerId);
      this.stepTimerId = null;
    }
    this.stopDroneVoices();
    this.started = false;
  }

  private clearStingerTimer(): void {
    if (this.stingerRevertTimeoutId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.stingerRevertTimeoutId);
      this.stingerRevertTimeoutId = null;
    }
  }

  private computeTargetGain(): number {
    if (this.muted || this.masterVolume <= 0 || this.musicVolume <= 0) {
      return 0;
    }
    const pauseDuck = this.paused ? 0.35 : 1.0;
    return clamp(this.masterVolume * this.musicVolume * 0.22 * pauseDuck, 0, 0.26);
  }

  private syncGain(): void {
    if (!this.context || !this.busGain) return;
    const now = this.context.currentTime;
    const target = this.computeTargetGain();
    this.busGain.gain.setTargetAtTime(target, now, 0.14);
  }

  private crossfadeToTrack(nextTrack: MusicTrackId): void {
    if (this.currentTrack === nextTrack) {
      return;
    }
    this.currentTrack = nextTrack;
    this.stepIndex = 0;

    if (!this.context || !this.trackGain || !this.filterNode) {
      return;
    }

    const now = this.context.currentTime;
    const comp = TRACK_COMPOSITIONS[nextTrack];

    // Smooth crossfade envelope on shared single track bus (prevents overlapping tracks)
    this.trackGain.gain.cancelScheduledValues(now);
    this.trackGain.gain.setValueAtTime(this.trackGain.gain.value, now);
    this.trackGain.gain.linearRampToValueAtTime(0.08, now + 0.16);
    this.trackGain.gain.linearRampToValueAtTime(1.0, now + 0.45);

    this.filterNode.frequency.setTargetAtTime(comp.filterHz, now, 0.2);

    if (this.droneOsc && this.fifthOsc) {
      this.droneOsc.frequency.setTargetAtTime(comp.droneHz, now, 0.18);
      this.fifthOsc.frequency.setTargetAtTime(comp.fifthHz, now, 0.18);
    }

    if (this.started) {
      this.restartStepLoop();
    }
  }

  private startDroneVoices(): void {
    if (!this.context || !this.trackGain || this.droneOsc) return;
    const now = this.context.currentTime;
    const comp = TRACK_COMPOSITIONS[this.currentTrack];

    const droneGain = this.context.createGain();
    droneGain.gain.setValueAtTime(0.16, now);
    droneGain.connect(this.trackGain);

    const osc1 = this.context.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(comp.droneHz, now);

    const osc2 = this.context.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(comp.fifthHz, now);

    const fifthTrim = this.context.createGain();
    fifthTrim.gain.setValueAtTime(0.42, now);

    osc1.connect(droneGain);
    osc2.connect(fifthTrim);
    fifthTrim.connect(droneGain);

    osc1.start(now);
    osc2.start(now);

    this.droneOsc = osc1;
    this.fifthOsc = osc2;
    this.droneGain = droneGain;
  }

  private stopDroneVoices(): void {
    for (const osc of [this.droneOsc, this.fifthOsc]) {
      if (!osc) continue;
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already-stopped oscillator
      }
    }
    this.droneOsc = null;
    this.fifthOsc = null;
    if (this.droneGain) {
      try {
        this.droneGain.disconnect();
      } catch {
        // Ignore disconnect error
      }
      this.droneGain = null;
    }
  }

  private restartStepLoop(): void {
    if (this.stepTimerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.stepTimerId);
      this.stepTimerId = null;
    }
    if (typeof window === 'undefined') return;
    const comp = TRACK_COMPOSITIONS[this.currentTrack];
    this.scheduleNextStep();
    this.stepTimerId = window.setInterval(() => {
      this.scheduleNextStep();
    }, Math.round(comp.stepDurationSec * 1000));
  }

  private scheduleNextStep(): void {
    if (
      !this.context ||
      !this.trackGain ||
      this.context.state !== 'running' ||
      this.computeTargetGain() <= 0.001
    ) {
      return;
    }

    const comp = TRACK_COMPOSITIONS[this.currentTrack];
    const now = this.context.currentTime + 0.02;
    const idx = this.stepIndex % comp.melodyHz.length;
    this.stepIndex += 1;

    const leadFreq = comp.melodyHz[idx];
    if (leadFreq) {
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = comp.wave;
      osc.frequency.setValueAtTime(leadFreq, now);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + comp.stepDurationSec * 0.92);
      osc.connect(gain);
      gain.connect(this.trackGain);
      osc.start(now);
      osc.stop(now + comp.stepDurationSec);
    }

    const bassFreq = comp.bassHz[idx % comp.bassHz.length];
    if (bassFreq) {
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = comp.accentWave;
      osc.frequency.setValueAtTime(bassFreq, now);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + comp.stepDurationSec * 1.4);
      osc.connect(gain);
      gain.connect(this.trackGain);
      osc.start(now);
      osc.stop(now + comp.stepDurationSec * 1.45);
    }

    if (comp.hasSoftDrum && idx % 4 === 0) {
      const drumOsc = this.context.createOscillator();
      const drumGain = this.context.createGain();
      drumOsc.type = 'sine';
      drumOsc.frequency.setValueAtTime(98, now);
      drumOsc.frequency.exponentialRampToValueAtTime(46, now + 0.11);
      drumGain.gain.setValueAtTime(0.001, now);
      drumGain.gain.linearRampToValueAtTime(0.18, now + 0.01);
      drumGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
      drumOsc.connect(drumGain);
      drumGain.connect(this.trackGain);
      drumOsc.start(now);
      drumOsc.stop(now + 0.13);
    }
  }
}
