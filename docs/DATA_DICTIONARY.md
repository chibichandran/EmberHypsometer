# Ember Hypsometer — Data Dictionary & Analytics Reference (`v1.0.0`)

> **Storage Note**: Game state, player profiles, gameplay history, personal records, and settings are serialized as structured JSON inside browser **`localStorage`** key-value documents (`ember_hypsometer_save_v1` and `ember_hypsometer_settings_v1`), **not** a relational database.

---

## 1. Save & Settings Persistence Schemas

### Top-Level `SaveData` (`src/utils/storage.ts`, `SAVE_SCHEMA_VERSION = 5`)
| Field | Type | Units / Range | Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| `schemaVersion` | `number` | Integer (`1..5`) | Required | Schema migration version (`5` current; `>5` flagged unsupported without silent overwrite) |
| `gameVersion` | `string` | Semver (`"1.0.0"`) | Required | Game version that wrote the save |
| `currentLevelId` | `string` | `'level-1'` \| `'level-2'` | Required | Active playable level identifier |
| `completedLevelIds` | `string[]` | Level ID array | Required | Legitimately completed level IDs |
| `levelStates` | `Record<string, SavedLevelStateEntry>` | Map by level ID | Optional | Isolated per-level `playerState` + `heatState` snapshots |
| `progressionState` | `PersistedProgressionState` | Object | Optional | Best results, campaign snapshot, unlocked achievements, analytics store |
| `updatedAt` | `string` | ISO-8601 UTC | Required | Timestamp of last valid write |

### Top-Level `GameSettings` (`SETTINGS_SCHEMA_VERSION = 3`)
| Field | Type | Units / Range | Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| `schemaVersion` | `number` | Integer (`1..3`) | Required | Settings migration version (`3` current) |
| `masterVolume` | `number` | `0.0..1.0` | Required | Global Web Audio output multiplier (default `0.75`) |
| `musicVolume` | `number` | `0.0..1.0` | Required | Background procedural music channel gain |
| `ambientVolume` | `number` | `0.0..1.0` | Required | Forge hearth & alpine wind ambience channel gain |
| `sfxVolume` | `number` | `0.0..1.0` | Required | Mechanical, scientific, foley & UI SFX gain |
| `muted` | `boolean` | `true` \| `false` | Required | Master mute state persisted across reloads |
| `graphicsQuality` | `'low' \| 'medium' \| 'high'` | Preset enum | Required | Visual particles, lighting shafts & shimmer level |
| `reducedMotion` | `boolean` | `true` \| `false` | Required | Disables shake, shimmer, parallax & heavy motion |
| `skipIntroByDefault` | `boolean` | `true` \| `false` | Required | Skips automatic prologue on subsequent New Game starts |
| `introSeen` | `boolean` | `true` \| `false` | Required | Records whether player has seen/skipped the intro |

---

## 2. Analytics & Telemetry Data Structures (`src/analytics/`)

### `PlayerProfile` (`PlayerProfileState.ts`)
| Field | Type | Units / Constraint | Description |
| :--- | :--- | :--- | :--- |
| `displayName` | `string` | `1..32` chars (default `'Master Artificer'`) | Sanitized customizable player display name |
| `createdAt` | `string` | ISO-8601 | Profile creation timestamp |
| `updatedAt` | `string` | ISO-8601 | Last profile modification timestamp |

### `PlaythroughRecord` (`PlaythroughRecord.ts` — bounded to `50` most recent completed runs)
| Field | Type | Units / Range | Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| `playthroughId` | `string` | Unique stable ID | Required | Deduplication key preventing duplicate history counts |
| `levelId` / `levelName` | `string` | ID & display title | Required | `'level-1'` (*Foothill Forge*) or `'level-2'` (*High Ridge Hearth*) |
| `challengeName` | `string` | Trial label | Required | Final challenge completed (*Forge* or *Summit Master's Trial*) |
| `completedAt` | `string` | ISO-8601 | Required | Completion date & time |
| `activeDurationSeconds` | `number \| null` | Seconds (`≥ 0`) | Nullable | Active unpaused gameplay time (`null` if missing in legacy saves) |
| `score` | `number` | `0..100` pts | Required | Normalized level completion performance score |
| `stars` | `1 \| 2 \| 3` | Stars | Required | Star rating earned on run |
| `rankTitle` | `StarRankTitle` | Rank enum | Required | Level-specific star title |
| `accuracyCategory` / `accuracyLabel` | `ElevationAccuracyCategory` / `string` | Tier enum & label | Required | `Excellent`, `Good`, `Acceptable`, or `Recalibration Required` |
| `estimatedElevationM` / `referenceElevationM` / `elevationErrorM` | `number` | Metres (`m`) | Required | Submitted elevation estimate, site reference, and `\|est - ref\|` |
| `meanBoilingTempC` | `number \| null` | `°C` | Nullable | Mean 3-tube corrected boiling reading |
| `calculatedPressureKpa` | `number \| null` | `kPa` | Nullable | Derived Antoine atmospheric pressure |
| `tempUncertaintyC` | `number \| null` | `±°C` | Nullable | Combined measurement uncertainty |
| `charcoalConsumed` / `initialCharcoalBudget` | `number \| null` / `number` | Units (`u`) | Nullable / Req | Charcoal burned (`null` preserves missing telemetry) vs level cap (`100` L1 / `80` L2) |
| `waterConsumedMl` / `initialWaterBudgetMl` | `number \| null` / `number` | Millilitres (`mL`) | Nullable / Req | Vaporized water loss (`3750` L1 / `3150` L2 initial budget; reservoir transfers excluded) |
| `mechanicalFailures` / `equipmentStressEvents` / `maintenanceApplications` | `number \| null` | Counts (`≥ 0`) | Nullable | Gear jams, stress warnings, and discrete lubricant charges applied |
| `overheatingEvents` / `hintsUsed` | `number \| null` | Counts (`≥ 0`) | Nullable | Furnace `> 1000°C` alerts and scientific hint activations |
| `completedObjectivesCount` / `totalObjectivesCount` | `number` | `0..60` | Required | Level objective tally at completion |
| `achievementsUnlockedDuringRun` | `AchievementId[]` | Achievement IDs | Required | Achievements unlocked specifically during that playthrough |

### `ValidatedExperimentRecord` & `PersonalRecordsState`
- **`ValidatedExperimentRecord`**: Stores `experimentKey`, `experimentId`, `experimentName`, `levelId`, `recordedAtIso`, 3 `tubeReadings`, `meanBoilingTempC`, `minTempC`, `maxTempC`, `tempRangeC`, `stdDevC`, `uncertaintyC`, `calculatedPressureKpa`, `estimatedElevationM`, `referenceElevationM`, `absoluteErrorM`, `minElevationM`, `maxElevationM`, `approximateUncertaintyM`, `charcoalConsumed`, `waterConsumedMl`, and `passed`.
- **`PersonalRecordsState`**: Tracks 18 typed benchmark slots displayed as 12 user-facing personal records (`PersonalRecordEntry<TValue>` storing `value`, `levelId`, `levelName`, `achievedAt`, `detail`, `playthroughId?`): highest Level 1/Level 2/Combined scores, fastest valid L1/L2 times, lowest elevation error, lowest charcoal & water (with per-level budget equivalence), best mechanical stability, highest accuracy, highest stars, and highest mastery title.

### `AchievementRecord` (`src/progression/LevelResult.ts`)
Each of the **30** achievements carries `id`, `title`, `description`, `requirement`, `category` (`exploration`, `thermal_mastery`, `mechanical_mastery`, `scientific_mastery`, `resource_management`, `progression`, `exceptional_performance`), `rarity` (`common`, `uncommon`, `rare`, `epic`, `legendary`), `unlocked`, `unlockedAtSeconds`, and `unlockedAtIso`.

---

## 3. All 12 Analytical Visualizations (`AnalyticsDataAggregator.ts`)

| Chart ID | Title | Type | Data Source & Aggregation | Units | Interpretation |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `chart-01-level-performance` | Level Performance Comparison | Bar | Best score & latest score per level from completed runs | `pts` (`0–100`) | Compares Foothill Forge vs High Ridge Hearth mastery |
| `chart-02-score-progression` | Score Progression | Line | Sequential completed runs sorted chronologically | `pts` | Visualizes score improvement over repeated playthroughs |
| `chart-03-elevation-error-trend` | Elevation Error Trend | Line | Validated experiments chronological `absoluteErrorM` | `m` | Downward slope indicates sharper calibration & stability |
| `chart-04-estimated-vs-reference` | Estimated vs Reference Elevation | Grouped Bar | Submitted `estimatedElevationM` vs post-submission `referenceElevationM` | `m` | Assesses systematic bias across altitudes (`~659 m` vs `~3001 m`) |
| `chart-05-boiling-temp` | Boiling Temperature Comparison | Bar | Mean validated boiling points per site (`Foothill` vs `High Ridge`) | `°C` | Demonstrates lower boiling temperature at lower mountain pressure |
| `chart-06-pressure` | Atmospheric Pressure Comparison | Bar | Antoine-derived `calculatedPressureKpa` per site | `kPa` | Contrasts ~`93.65 kPa` foothills against ~`70.10 kPa` summit ridge |
| `chart-07-charcoal` | Charcoal Utilization | Grouped/Stacked Bar | Mean/best `charcoalConsumed` vs `initialCharcoalBudget` (`100` / `80`) | `u` | Evaluates fuel rationing efficiency without zero-faking `null` telemetry |
| `chart-08-water` | Water Utilization | Grouped/Stacked Bar | Net `waterConsumedMl` (evaporated) vs level water budget (`3750` / `3150`) | `mL` | Evaluates boiling valve shutoff discipline without transfer double-counting |
| `chart-09-achievements` | Achievement Completion | Doughnut | Unlocked vs remaining out of 30 registered achievements | `ach` | Displays total permanent accolade completion % |
| `chart-10-accuracy-distribution` | Scientific Accuracy Distribution | Bar | Counts across `Excellent`, `Good`, `Acceptable`, `Recalibration Required` | `runs` | Summarizes experimental precision across validated surveys |
| `chart-11-mechanical` | Mechanical Performance | Bar | Aggregated jams, stress events & discrete lubricant maintenance usage | `events` | Highlights mechanical stability vs preventative maintenance |
| `chart-12-duration` | Gameplay Duration | Bar | Active gameplay time per level & completed playthrough | `min` | Tracks expedition efficiency across Foothill & High Ridge trials |

All 12 charts provide keyboard-accessible tabular data toggles, hover tooltips, clean empty states, and measurement units.

---

## 4. CSV Export Formats (`CSVExportService.ts`)

All string fields apply `formatSafeCsvCell()` quoting and formula-injection neutralization (`'` prefix on leading `[=+\-@\t\r\n]` including after leading whitespace/ASCII control bytes `[\u0000-\u0020]`):

1. **Gameplay History CSV** (`ember-hypsometer-gameplay-history-YYYY-MM-DD.csv`) — 20 columns (`Player Name`, `Playthrough ID`, `Level ID`, `Level Name`, `Challenge`, `Completed At (ISO)`, `Active Duration (s)`, `Score (pts)`, `Star Rating`, `Rank Title`, `Accuracy Classification`, `Estimated Elevation (m)`, `Reference Elevation (m)`, `Absolute Error (m)`, `Charcoal Consumed (units)`, `Water Consumed (mL)`, `Mechanical Failures (count)`, `Overheating Events (count)`, `Hints Used (count)`, `Achievements Unlocked During Run`).
2. **Scientific Experiments CSV** (`ember-hypsometer-scientific-experiments-YYYY-MM-DD.csv`) — 21 columns including `Tube A/B/C (°C)`, `Mean/Min/Max/Range/StdDev/Uncertainty (°C)`, `Calculated Pressure (kPa)`, `Estimated/Reference Elevation (m)`, `Absolute Error (m)`, and uncertainty bounds (`m`).
3. **Achievements CSV** (`ember-hypsometer-achievements-YYYY-MM-DD.csv`) — 10 columns (`Player Name`, `Achievement ID`, `Title`, `Category`, `Rarity`, `Status`, `Description`, `Unlock Requirement`, `Unlocked At (ISO)`, `Unlocked At Active Time (s)`).
4. **Personal Records CSV** (`ember-hypsometer-personal-records-YYYY-MM-DD.csv`) — 7 columns (`Player Name`, `Record Name`, `Value`, `Unit`, `Associated Level`, `Achieved At (ISO)`, `Detail`).
