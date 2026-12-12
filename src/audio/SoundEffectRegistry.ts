export type SoundCueKey =
  | 'ui_hover'
  | 'ui_click'
  | 'footstep'
  | 'jump'
  | 'land'
  | 'station_interact'
  | 'gear_tick'
  | 'fire_crackle'
  | 'tube_bubble'
  | 'steam_release'
  | 'overheat_warn'
  | 'airflow_warn'
  | 'mech_fault'
  | 'valve_adjust'
  | 'wind_shield'
  | 'objective_complete'
  | 'achievement_unlock'
  | 'celebration';

const COOLDOWN_MS: Readonly<Partial<Record<SoundCueKey, number>>> = {
  ui_hover: 45,
  footstep: 140,
  gear_tick: 180,
  fire_crackle: 340,
  tube_bubble: 480,
  steam_release: 650,
  overheat_warn: 2600,
  airflow_warn: 2400,
  mech_fault: 900,
  valve_adjust: 55,
  wind_shield: 70,
};

export const MAX_CONCURRENT_SFX_VOICES = 14;

/**
 * Manages per-cue cooldowns and active voice limits so repeated gameplay
 * events never stack into clipping or uncontrolled overlapping audio.
 */
export class SoundEffectRegistry {
  private readonly lastPlayedAtMs = new Map<SoundCueKey, number>();
  private activeVoiceEndTimesMs: number[] = [];

  public canPlay(cue: SoundCueKey, nowMs: number = Date.now()): boolean {
    const cooldown = COOLDOWN_MS[cue] ?? 0;
    const prev = this.lastPlayedAtMs.get(cue);
    if (prev !== undefined && nowMs - prev < cooldown) {
      return false;
    }
    this.pruneExpired(nowMs);
    return this.activeVoiceEndTimesMs.length < MAX_CONCURRENT_SFX_VOICES;
  }

  public recordPlayed(cue: SoundCueKey, durationSeconds = 0.2, nowMs: number = Date.now()): void {
    this.lastPlayedAtMs.set(cue, nowMs);
    this.pruneExpired(nowMs);
    this.activeVoiceEndTimesMs.push(nowMs + Math.max(40, durationSeconds * 1000));
  }

  public getActiveVoiceCount(nowMs: number = Date.now()): number {
    this.pruneExpired(nowMs);
    return this.activeVoiceEndTimesMs.length;
  }

  public reset(): void {
    this.lastPlayedAtMs.clear();
    this.activeVoiceEndTimesMs = [];
  }

  private pruneExpired(nowMs: number): void {
    if (this.activeVoiceEndTimesMs.length === 0) return;
    this.activeVoiceEndTimesMs = this.activeVoiceEndTimesMs.filter((endMs) => endMs > nowMs);
  }
}
