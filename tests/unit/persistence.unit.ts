import assert from 'node:assert/strict';
import { CSVExportService, formatSafeCsvCell } from '../../src/analytics/CSVExportService';
import { PersonalRecordManager } from '../../src/analytics/PersonalRecordManager';
import { ACHIEVEMENT_REGISTRY } from '../../src/progression/AchievementRegistry';
import { LEVEL_1_ID, LEVEL_2_ID } from '../../src/progression/LevelProgressionManager';
import { SAVE_SCHEMA_VERSION, SETTINGS_SCHEMA_VERSION, STORAGE_KEYS } from '../../src/utils/constants';
import {
  createDefaultSettings,
  createNewSaveData,
  inspectSaveData,
  loadSettings,
  saveSettings,
  writeSaveData,
} from '../../src/utils/storage';

// Isolated in-memory localStorage mock
const memStore = new Map<string, string>();
let simulateQuotaExceeded = false;
let simulateStorageDisabled = false;

(globalThis as unknown as { window: unknown }).window = {
  localStorage: {
    getItem: (k: string) => {
      if (simulateStorageDisabled) throw new Error('SecurityError');
      return memStore.get(k) ?? null;
    },
    setItem: (k: string, v: string) => {
      if (simulateStorageDisabled) throw new Error('SecurityError');
      if (simulateQuotaExceeded) {
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      memStore.set(k, v);
    },
    removeItem: (k: string) => {
      if (simulateStorageDisabled) throw new Error('SecurityError');
      memStore.delete(k);
    },
  },
};

// 1. Fresh Save & Malformed JSON / Missing Fields / Unsupported Future Version
memStore.clear();
assert.equal(inspectSaveData([LEVEL_1_ID, LEVEL_2_ID]).status, 'empty');

memStore.set(STORAGE_KEYS.SAVE_DATA, '{invalid-json');
assert.equal(inspectSaveData([LEVEL_1_ID, LEVEL_2_ID]).status, 'corrupted');

// Future schema version (> SAVE_SCHEMA_VERSION) must return 'unsupported_version' & NEVER treat as corrupted or overwrite
const futureSaveRaw = JSON.stringify({ schemaVersion: SAVE_SCHEMA_VERSION + 4, currentLevelId: LEVEL_1_ID });
memStore.set(STORAGE_KEYS.SAVE_DATA, futureSaveRaw);
const futureInspection = inspectSaveData([LEVEL_1_ID, LEVEL_2_ID]);
assert.equal(futureInspection.status, 'unsupported_version');
assert.equal(futureInspection.foundSchemaVersion, SAVE_SCHEMA_VERSION + 4);
assert.equal(memStore.get(STORAGE_KEYS.SAVE_DATA), futureSaveRaw);

// Corrupted achievement record fails safely as 'corrupted'
const badAchSave = {
  ...createNewSaveData(LEVEL_1_ID),
  progressionState: {
    completedLevelIds: [],
    unlockedLevelIds: [LEVEL_1_ID],
    bestLevelResults: {},
    latestLevel1Result: null,
    latestLevel2Result: null,
    unlockedAchievements: [{ id: 'fake-achievement-id', unlockedAtSeconds: 10 }],
  },
};
memStore.set(STORAGE_KEYS.SAVE_DATA, JSON.stringify(badAchSave));
assert.equal(inspectSaveData([LEVEL_1_ID, LEVEL_2_ID]).status, 'corrupted');

// Negative resources clamped & fabricated completions stripped when core schema is intact
const dirtySave = {
  ...createNewSaveData(LEVEL_1_ID, [LEVEL_1_ID, LEVEL_2_ID]),
  heatState: {
    playerCharcoal: -15,
    storageCharcoal: -99,
    furnaceFuel: -4,
    furnaceTemperatureC: -500,
    isLit: false,
    operatingState: 'cold' as const,
    currentObjectiveIndex: 0,
    completedObjectiveIds: [],
    targetHoldSeconds: 0,
    tutorialCompleted: false,
  },
  progressionState: {
    completedLevelIds: [LEVEL_1_ID, LEVEL_2_ID],
    unlockedLevelIds: [LEVEL_1_ID, LEVEL_2_ID],
    bestLevelResults: {},
    latestLevel1Result: null,
    latestLevel2Result: null,
    unlockedAchievements: [{ id: 'forge-master', unlockedAtSeconds: 400 }],
  },
};
memStore.set(STORAGE_KEYS.SAVE_DATA, JSON.stringify(dirtySave));
const cleaned = inspectSaveData([LEVEL_1_ID, LEVEL_2_ID]);
assert.equal(cleaned.status, 'valid');
assert.deepEqual(cleaned.saveData?.completedLevelIds, []);
assert.ok((cleaned.saveData?.heatState?.playerCharcoal ?? -1) >= 0);
assert.ok((cleaned.saveData?.heatState?.storageCharcoal ?? -1) >= 0);
assert.equal(cleaned.saveData?.progressionState?.unlockedAchievements.length, 1);

// 2. Storage Quota & Unavailable Storage Safe Failure
const sampleSave = createNewSaveData(LEVEL_1_ID);
assert.equal(writeSaveData(sampleSave).ok, true);

simulateQuotaExceeded = true;
const quotaOutcome = writeSaveData(sampleSave);
assert.equal(quotaOutcome.ok, false);
assert.ok(quotaOutcome.error?.toLowerCase().includes('quota'));
simulateQuotaExceeded = false;

simulateStorageDisabled = true;
const blockedOutcome = writeSaveData(sampleSave);
assert.equal(blockedOutcome.ok, false);
simulateStorageDisabled = false;

// 3. Settings v1 -> v3 Migration & Reload Persistence
memStore.set(
  STORAGE_KEYS.SETTINGS,
  JSON.stringify({ masterVolume: 0.5, reducedParticles: true, muted: true }),
);
const migrated = loadSettings();
assert.equal(migrated.schemaVersion, SETTINGS_SCHEMA_VERSION);
assert.equal(migrated.graphicsQuality, 'low');
assert.equal(migrated.muted, true);
assert.equal(migrated.ambientVolume, createDefaultSettings().ambientVolume);
saveSettings({ ...migrated, musicVolume: 0.35, graphicsQuality: 'medium' });
const reloaded = loadSettings();
assert.equal(reloaded.musicVolume, 0.35);
assert.equal(reloaded.graphicsQuality, 'medium');

// 4. CSV Formula Injection (including leading whitespace / tabs), Unicode, Quotes, Newlines & All 4 Exports
const attacks = ['=CMD()', '+SUM(A1)', '-1+1', '@IMPORT()', '\t=1', '\r=1', '  =HYPERLINK()'];
for (const payload of attacks) {
  const escaped = formatSafeCsvCell(payload);
  // Stripping CSV quotes cleanly verifies leading apostrophe neutralizes formula execution
  const inner = escaped.startsWith('"') && escaped.endsWith('"') ? escaped.slice(1, -1) : escaped;
  assert.ok(inner.startsWith("'"), `Payload ${JSON.stringify(payload)} escaped as ${escaped} lacks apostrophe guard`);
}
const unicodeCell = formatSafeCsvCell('Ångström "Forge", Line\nTwo');
assert.ok(unicodeCell.includes('Ångström'));
assert.ok(unicodeCell.includes('""Forge""'));

const csvSvc = new CSVExportService();
const emptyHist = csvSvc.buildGameplayHistoryCsv('Artificer', []);
assert.ok(emptyHist.includes('Playthrough ID'));
const emptyExp = csvSvc.buildScientificExperimentsCsv('Artificer', []);
assert.ok(emptyExp.includes('Experiment ID'));
const achCsv = csvSvc.buildAchievementsCsv('=Player()', ACHIEVEMENT_REGISTRY.map((def, idx) => ({
  ...def,
  unlocked: idx === 0,
  unlockedAtSeconds: idx === 0 ? 120 : null,
  unlockedAtTimestamp: idx === 0 ? '2026-12-13T00:00:00.000Z' : null,
  progressLabel: '0/1',
  progressPercent: 0,
})));
assert.ok(achCsv.includes(`"'=Player()"`));
const emptyRecords = new PersonalRecordManager().getRecords();
const recCsv = csvSvc.buildPersonalRecordsCsv('Scholar, "Sr."\n', emptyRecords);
assert.ok(recCsv.includes('Highest Level 1 Score'));
assert.ok(recCsv.includes('""Sr.""'));

console.log('UNIT_PERSISTENCE_SETTINGS_AND_CSV_OK');
