import assert from 'node:assert/strict';
import {
  GAME_PHASE,
  GAME_VERSION,
  SAVE_SCHEMA_VERSION,
  SETTINGS_SCHEMA_VERSION,
  STORAGE_KEYS,
} from '../src/utils/constants';
import {
  createDefaultSettings,
  loadSettings,
  saveSettings,
} from '../src/utils/storage';
import {
  GraphicsQualityManager,
  getGraphicsQualityProfile,
  isValidGraphicsQuality,
} from '../src/rendering/GraphicsQualityManager';
import {
  MAX_CONCURRENT_SFX_VOICES,
  SoundEffectRegistry,
} from '../src/audio/SoundEffectRegistry';
import { MusicManager } from '../src/audio/MusicManager';
import { SceneTransitionController } from '../src/engine/SceneTransitionController';
import { EnvironmentalParticlePool } from '../src/objects/EnvironmentalParticles';
import { ParticlePhysics } from '../src/physics/ParticlePhysics';
import { getStationInteractionMeta } from '../src/interaction/InteractionManager';
import { ENDING_CLOSING_QUOTE } from '../src/progression/EndingSequenceController';
import { ACHIEVEMENT_REGISTRY } from '../src/progression/AchievementRegistry';
import {
  FOOTHILL_TUTORIAL_OBJECTIVES,
  HIGH_RIDGE_OBJECTIVES,
} from '../src/levels/LevelObjectiveRegistry';
import { PLAYABLE_LEVELS } from '../src/levels/levelRegistry';

// Mock in-memory window/localStorage and lightweight Web Audio nodes (isolated fixture)
const memStore = new Map<string, string>();
let nextTimerId = 1;
const activeTimers = new Set<number>();

(globalThis as unknown as { window: unknown }).window = {
  localStorage: {
    getItem: (k: string) => memStore.get(k) ?? null,
    setItem: (k: string, v: string) => { memStore.set(k, v); },
    removeItem: (k: string) => { memStore.delete(k); },
  },
  setTimeout: () => {
    const id = nextTimerId++;
    activeTimers.add(id);
    return id;
  },
  clearTimeout: (id: number) => {
    activeTimers.delete(id);
  },
  setInterval: () => {
    const id = nextTimerId++;
    activeTimers.add(id);
    return id;
  },
  clearInterval: (id: number) => {
    activeTimers.delete(id);
  },
};

function createMockAudioContext() {
  let oscStarts = 0;
  let oscStops = 0;
  const makeParam = (initial = 0) => {
    const param = {
      value: initial,
      setValueAtTime: (v: number) => { param.value = v; },
      setTargetAtTime: (v: number) => { param.value = v; },
      linearRampToValueAtTime: (v: number) => { param.value = v; },
      exponentialRampToValueAtTime: (v: number) => { param.value = v; },
      cancelScheduledValues: () => {},
    };
    return param;
  };
  const destination = { connect: () => {} };
  const context = {
    state: 'running' as AudioContextState,
    currentTime: 10,
    destination,
    createGain: () => ({
      gain: makeParam(1),
      connect: () => {},
      disconnect: () => {},
    }),
    createBiquadFilter: () => ({
      type: 'lowpass',
      frequency: makeParam(1000),
      Q: makeParam(1),
      connect: () => {},
      disconnect: () => {},
    }),
    createOscillator: () => ({
      type: 'sine',
      frequency: makeParam(220),
      connect: () => {},
      disconnect: () => {},
      start: () => { oscStarts += 1; },
      stop: () => { oscStops += 1; },
    }),
  };
  return {
    context: context as unknown as AudioContext,
    destination: destination as unknown as AudioNode,
    getStats: () => ({ oscStarts, oscStops }),
  };
}

// 1. Version, Phase, Levels, Objectives, Achievements & Closing Quote Regression
assert.equal(GAME_VERSION, '0.19.0');
assert.equal(GAME_PHASE, 'Phase 19');
assert.equal(SAVE_SCHEMA_VERSION, 5);
assert.equal(SETTINGS_SCHEMA_VERSION, 3);
assert.equal(PLAYABLE_LEVELS.length, 2);
assert.equal(FOOTHILL_TUTORIAL_OBJECTIVES.length + HIGH_RIDGE_OBJECTIVES.length, 110);
assert.equal(ACHIEVEMENT_REGISTRY.length, 30);
assert.equal(
  ENDING_CLOSING_QUOTE,
  'Through heat, balance and precision, even the tallest mountain reveals its height.',
);

// 2. GraphicsQualityManager & Reduced-Motion Overrides
assert.equal(isValidGraphicsQuality('low'), true);
assert.equal(isValidGraphicsQuality('medium'), true);
assert.equal(isValidGraphicsQuality('high'), true);
assert.equal(isValidGraphicsQuality('ultra'), false);

const lowProfile = getGraphicsQualityProfile('low', false);
const medProfile = getGraphicsQualityProfile('medium', false);
const highProfile = getGraphicsQualityProfile('high', false);
assert.ok(lowProfile.particleSpawnScale < medProfile.particleSpawnScale);
assert.ok(medProfile.particleSpawnScale < highProfile.particleSpawnScale);
assert.equal(lowProfile.enableDynamicLightShafts, false);
assert.equal(highProfile.enableHeatShimmer, true);

const qm = new GraphicsQualityManager();
qm.configure('high', true);
const reducedHigh = qm.getProfile();
assert.equal(reducedHigh.preset, 'high');
assert.equal(reducedHigh.enableHeatShimmer, false);
assert.equal(reducedHigh.enableMovingShadows, false);

// 3. Settings Schema v2 -> v3 Backward-Compatible Migration & Mute Persistence
const legacySettingsV2 = {
  schemaVersion: 2,
  masterVolume: 0.65,
  musicVolume: 0.4,
  sfxVolume: 0.9,
  muted: true,
  particleDensity: 'medium',
  reducedMotion: true,
};
window.localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(legacySettingsV2));
const migratedSettings = loadSettings();
assert.equal(migratedSettings.schemaVersion, 3);
assert.equal(migratedSettings.masterVolume, 0.65);
assert.equal(migratedSettings.musicVolume, 0.4);
assert.equal(migratedSettings.sfxVolume, 0.9);
assert.equal(migratedSettings.muted, true);
assert.equal(migratedSettings.graphicsQuality, 'medium');
assert.equal(migratedSettings.reducedMotion, true);
assert.equal(migratedSettings.ambientVolume, createDefaultSettings().ambientVolume);
assert.equal(migratedSettings.skipIntroByDefault, false);
assert.equal(migratedSettings.introSeen, false);

saveSettings({ ...migratedSettings, introSeen: true, graphicsQuality: 'low' });
const reloadedSettings = loadSettings();
assert.equal(reloadedSettings.introSeen, true);
assert.equal(reloadedSettings.graphicsQuality, 'low');
assert.equal(reloadedSettings.muted, true);

// 4. SoundEffectRegistry Cooldown & Max Voice Capping
const sfxReg = new SoundEffectRegistry();
assert.equal(sfxReg.canPlay('gear_tick', 1000), true);
sfxReg.recordPlayed('gear_tick', 0.2, 1000);
assert.equal(sfxReg.canPlay('gear_tick', 1050), false);
assert.equal(sfxReg.canPlay('gear_tick', 1300), true);

sfxReg.reset();
for (let i = 0; i < MAX_CONCURRENT_SFX_VOICES; i += 1) {
  assert.equal(sfxReg.canPlay('ui_click', 2000), true);
  sfxReg.recordPlayed('ui_click', 0.5, 2000);
}
assert.equal(sfxReg.getActiveVoiceCount(2000), MAX_CONCURRENT_SFX_VOICES);
assert.equal(sfxReg.canPlay('ui_click', 2000), false);
assert.equal(sfxReg.canPlay('ui_click', 2600), true);

// 5. MusicManager Track Lifecycle, Stingers, Pause Ducking, Mute & Clean Stop
const mockAudio = createMockAudioContext();
const music = new MusicManager();
music.attach(mockAudio.context, mockAudio.destination);
music.start();
assert.equal(music.getSnapshot().currentTrack, 'main_menu');
assert.equal(music.getSnapshot().isPlaying, true);

music.setBaseTrack('foothill_forge');
assert.equal(music.getSnapshot().currentTrack, 'foothill_forge');

music.setBaseTrack('high_ridge_hearth');
assert.equal(music.getSnapshot().currentTrack, 'high_ridge_hearth');

const activeGain = music.getSnapshot().effectiveVolume;
music.setVolumes({ masterVolume: 0.75, musicVolume: 0.6, muted: false, paused: true });
assert.ok(music.getSnapshot().effectiveVolume < activeGain);

music.setVolumes({ masterVolume: 0.75, musicVolume: 0.6, muted: true, paused: false });
assert.equal(music.getSnapshot().effectiveVolume, 0);
assert.equal(music.getSnapshot().isPlaying, false);

music.setVolumes({ masterVolume: 0.75, musicVolume: 0.6, muted: false, paused: false });
music.playStinger('level_complete');
assert.equal(music.getSnapshot().currentTrack, 'level_complete');

music.stop();
assert.equal(mockAudio.getStats().oscStarts, mockAudio.getStats().oscStops);
assert.equal(activeTimers.size, 0);

// 6. SceneTransitionController Reduced-Motion & Non-Blocking Progress
const transition = new SceneTransitionController();
transition.trigger('Foothill Forge', true);
assert.equal(transition.getSnapshot().active, false);
assert.equal(transition.isBlockingInput(), false);

transition.trigger('High Ridge Hearth', false);
assert.equal(transition.getSnapshot().active, true);
assert.equal(transition.isBlockingInput(), true);
transition.update(0.2, false);
assert.equal(transition.isBlockingInput(), false);
transition.update(0.25, false);
assert.equal(transition.getSnapshot().active, false);

// 7. Bounded EnvironmentalParticlePool (frost, steam, celebration bursts)
const pool = new EnvironmentalParticlePool(40);
assert.equal(pool.particles.length, 40);
assert.equal(pool.spawnFrost(1, 55), true);
assert.equal(pool.spawnSteam(400, 260, 12), true);
const burstCount = pool.spawnCelebrationBurst(640, 320, 18);
assert.equal(burstCount, 18);
const activeBeforeOverflow = pool.particles.filter((p) => p.active).length;
assert.equal(activeBeforeOverflow, 20);
// Fill to capacity and verify array never grows past bounded capacity
for (let i = 0; i < 60; i += 1) {
  pool.spawnCelebrationBurst(640, 320, 10);
}
assert.equal(pool.particles.length, 40);
const particlePhysics = new ParticlePhysics();
particlePhysics.updateAtmospheric(pool.particles, 0.1, 45, false);
for (const p of pool.particles) {
  assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
}

// 8. Operational Pressure Gauge Station Registration
const gaugeMeta = getStationInteractionMeta('pressure-gauge');
assert.ok(gaugeMeta);
assert.equal(gaugeMeta.availability, 'operational');

console.log(
  JSON.stringify(
    {
      status: 'ALL_PHASE_18_CHECKS_PASSED',
      version: GAME_VERSION,
      phase: GAME_PHASE,
      settingsSchemaVersion: SETTINGS_SCHEMA_VERSION,
      particlePoolCapacity: pool.particles.length,
      maxConcurrentSfxVoices: MAX_CONCURRENT_SFX_VOICES,
      pressureGaugeAvailability: gaugeMeta.availability,
    },
    null,
    2,
  ),
);
