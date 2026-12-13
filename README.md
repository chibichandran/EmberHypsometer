# Ember Hypsometer

**Ember Hypsometer** is a 2D resource-management puzzle game set in a dark medieval industrial blacksmith forge. Players manage a cinder-hearth furnace, charcoal fuel supplies, bellows and draft airflow, boiling barometric tubes, elevation measurements, and coupled bronze gears across two planned playable levels.

## Development Status

- **Current Milestone**: Phase 19 of 20 — Testing, Optimization and Bug Fixes (Completed & Verified)
- **Version**: `0.19.0`

## Core Architecture

Ember Hypsometer runs on React, TypeScript, and Vite for UI overlays while driving gameplay rendering through a dedicated 1280 × 720 HTML5 Canvas engine (`src/engine/GameEngine.ts`).

### Directory Structure

```text
src/
├── analytics/    # Player profile, lifetime stats, bounded 50-run history, personal records, 12-chart aggregator, scientific analytics, deterministic feedback, filter controller & formula-safe CSV export
├── assets/       # Color palette tokens, generated level artwork, procedural masonry/timber/iron textures
├── audio/        # Web Audio API MusicManager (6 original procedural tracks), SoundEffectRegistry (cooldown & voice capping), ambient channel, and synthesized UI/forge/scientific SFX
├── barometric/   # Barometric Tube simulation: BarometricConfiguration, AtmosphericPressureModel, BoilingPointModel, WaterInventory, HeatTransferSystem, SteamSystem, BarometricTube, MeasurementRecorder, TubeController, MountainExperimentValidator, BarometricSimulation
├── elevation/    # Elevation Calculation & Comparative Analysis: LevelScientificConfiguration, ElevationConfiguration, ElevationState, AtmosphericPressureCalculator, ElevationCalculator, UncertaintyCalculator, ElevationAccuracyEvaluator, ScientificObservationJournal, ComparativeExperimentAnalyzer, ScientificComparisonController, HighAltitudeExperimentController, ElevationController
├── engine/       # GameEngine, PlayerController, requestAnimationFrame GameLoop, GameStateManager, SceneManager, SceneTransitionController
├── environment/  # Alpine environment simulation: EnvironmentConfiguration, EnvironmentState, WindSimulation, WindShieldController, EnvironmentController
├── heat/         # Heat & Airflow simulation: HeatConfiguration, AirflowConfiguration, CombustionModel, AirflowSystem, ThermalSimulation, ResourceManager, HeatSystem
├── hypsometer/   # Hypsometer Calibration simulation: HypsometerConfiguration, HypsometerState, ColdSensorDriftModel, ReferenceStandard, MeasurementErrorModel, CalibrationModel, CalibrationController, MeasurementValidator, AdvancedMeasurementValidator, MeasurementAnalyzer, HypsometerInstrument
├── input/        # Keyboard (with held-key repeat protection) and DPR-scaled logical pointer input handling
├── interaction/  # Reusable InteractionTypes, InteractionManager (proximity, cycling, range gating, operational Pressure Gauge & level stations)
├── levels/       # Level configuration types, LevelResourceConfiguration, LevelObjectiveRegistry, Foothill & High Ridge workstation bounds, InteractionSystem adapter
├── mechanics/    # Coupled & Compound Gear simulation: MechanicalConfiguration, Gear, GearInventory, GearSlot, GearMesh, GearTrain, MechanicalDrive, TransmissionSystem, CompoundGearTransmission, GearNetworkValidator, MechanicalLoadCalculator, MechanicalStressModel, EquipmentConditionController, MaintenanceController, GearPuzzleController, AdvancedGearPuzzleController, MountainStabilityValidator, BellowsDriveAdapter, MechanicalSimulation
├── objects/      # PlayerEntity, PlayerAnimationController, Furnace, BellowsRig, GearPlaceholder, PipeAssembly (with calibrated Bourdon Pressure Gauge), CharcoalStorage, Workbench & pooled fire/spark/ember/smoke/frost/steam/celebration particles
├── physics/      # BoundingBox, Collider, CollisionResolver, CollisionManager, TriggerZone, CollisionSystem, PhysicsWorld
├── progression/  # Progression engine: LevelResult, AchievementRegistry (30), AchievementManager, AdvancedAchievementEvaluator, PerformanceTracker, PerformanceScoreCalculator, Level2PerformanceScoreCalculator, StarRatingSystem, MasteryTitleRegistry, LevelCompletionValidator, SummitTrialValidator, Level2CompletionController, GameCompletionValidator, OverallPerformanceAnalyzer, GameCompletionController, FinalScientificReportGenerator, EndingSequenceController, LevelProgressionManager
├── rendering/    # Responsive 16:9 CanvasScaler, Renderer, GraphicsQualityManager (Low/Medium/High), ForgeEnvironmentRenderer, HighRidgeEnvironmentRenderer, LightingRenderer (ambient glow & heat shimmer), CollisionDebugRenderer
├── scenes/       # MenuPreviewScene, ForgePreviewScene, and HighRidgeHearthScene
├── ui/           # GameViewport, MainMenu, CinematicIntro, LevelSelectModal, HowToPlayModal, SettingsModal (audio sliders, preview, graphics quality), ConfirmDialog, ExitScreen, CreditsModal, ForgeOverlay (compact/full HUD & objective banners), EnvironmentStatusHUD, MechanicalStatusHUD, FurnaceControlPanel, BellowsControlPanel, WindShieldControlPanel, MountainWeatherPanel, PressureGaugePanel, GearControlPanel, AdvancedGearControlPanel, EquipmentMaintenancePanel, BarometricTubeControlPanel, HypsometerControlPanel, ElevationCalculationPanel, ComparativeScientificPanel, SummitTrialPanel, LevelCompletionScreen, Level2CompletionScreen, GameEndingScreen, FinalGameResultsScreen, FinalScientificReport, OverallMasteryDisplay, PerformanceSummary, StarRatingDisplay, AchievementNotification, analytics/ (AchievementGallery, AchievementCard, PerformanceAnalyticsDashboard, PlayerProfilePanel, ScientificAnalyticsPanel, GameplayHistoryPanel, PersonalRecordsPanel, AnalyticsChart, AnalyticsFilterBar, DataExportPanel)
└── utils/        # Constants, math, color interpolation, schema v5 localStorage persistence & schema v3 GameSettings migration (`ambientVolume`, `graphicsQuality`, `skipIntroByDefault`, `introSeen`)
```

See `docs/ARCHITECTURE.md` for thermal, airflow, alpine environmental simulation, simplified & compound mechanical transmission, mechanical stress/lubrication, Antoine barometric boiling, two-point linear hypsometer calibration, Standard Atmosphere elevation calculation formulas, Level 2 Summit Trial scoring, and game completion rules.

## Controls & Features (Phase 18)

- **Move Left / Right**: `A` / `D` or `Left Arrow` / `Right Arrow`
- **Jump**: `W` or `Up Arrow` (jump onto Charcoal Storage, the central deck / Scientific Workbench, or the Mountain Weather deck)
- **Operate / Inspect Equipment**: `E` — collects charcoal (`+5`) at **Charcoal Storage**, opens **Furnace Controls**, **Furnace Wind Shield**, **Bellows & Draft Controls**, **Gear Control Panel** (Level 1) / **Advanced Compound Transmission Panel** (Level 2), **Barometric Tube Controls**, **Pressure Gauge**, **Hypsometer Controls**, **Scientific Workbench** (including **The Forge Master's Trial** on Level 1 and **The Summit Master's Trial** on Level 2), and **Mountain Weather Station**
- **Pump Bellows / Activate Mechanism**: `Space` — pumps the **Bellows Assembly** manually (`0.6s` cycle cooldown when not gear-automated)
- **Switch Nearby Equipment**: `Q` (or click `Switch (Q)` in the HUD when multiple equipment zones overlap)
- **Close Panel / Pause**: `Escape` (closes active ending/results/report/completion/intro screen or station modal first, then pauses simulation and freezes wind/gusts)
- **Toggle Collision Debug Mode**: `F3`

### Phase 19 Highlights — *Testing, Optimization & Bug Fixes*

- **Structured Automated QA Suite (`tests/`)**: Organized into `unit/` (`scientific.unit.ts`, `mechanical.unit.ts`, `persistence.unit.ts`), `integration/` (`campaign.integration.ts` covering all `110` objectives across Foothill Forge and High Ridge Hearth), and `regression/` (`phase17.verify.ts`, `phase18.verify.ts`), runnable via `npm run test`, `npm run test:unit`, `npm run test:integration`, and `npm run test:regression`.
- **Bundle Code Splitting, Asset & Canvas Optimization (`vite.config.ts`, `GameViewport.tsx`, `ForgeOverlay.tsx`, `src/rendering/`)**: Added `React.lazy` + `<Suspense>` + `<ErrorBoundary>`, `manualChunks` (`vendor-react`, `sim-core`, `ui-analytics`, `ui-campaign`, `ui-menu-modals`), compressed level preview JPEGs (`1,699.82 kB -> 171.00 kB`, `-89.9%`), and offscreen Canvas static layer/vignette caching in `ForgeEnvironmentRenderer`, `HighRidgeEnvironmentRenderer`, and `LightingRenderer`. All JS chunks build below `500 kB` (`max 453.32 kB`).
- **Persistence Hardening & Error Recovery (`src/utils/storage.ts`, `src/ui/ErrorBoundary.tsx`)**: Added `'unsupported_version'` future-schema preservation, `WriteSaveOutcome` storage quota warnings, strict `--noUnusedLocals --noUnusedParameters` cleanup, and full QA/performance reporting in [QA_REPORT.md](file:///D:/EmberHypsometer-AG/docs/QA_REPORT.md).

### Phase 18 Highlights — *Visual Effects, Sound & UI Polishing*

- **Procedural Background Music & Sound Mixer (`MusicManager.ts`, `SoundEffectRegistry.ts`, `AudioManager.ts`)**: Original zero-external-asset Web Audio API synthesizer generating 6 distinct atmospheric tracks (`main_menu`, `foothill_forge`, `high_ridge_hearth`, plus stingers for `experiment_complete`, `level_complete`, and `campaign_ending`) with crossfading, pause ducking, ambient sound volume channel, sound cooldown/voice capping (`MAX_CONCURRENT_SFX_VOICES = 14`), audio preview testing, and persistent mute/volume controls. All audio is procedurally synthesized in-browser with no external copyrighted audio assets.
- **Cinematic Intro, Scene Transitions & Bourdon Pressure Gauge (`CinematicIntro.tsx`, `SceneTransitionController.ts`, `PipeAssembly.ts`, `PressureGaugePanel.tsx`)**: Adds a skippable 4-scene prologue (`Watch Intro` + optional auto-play on first New Game), non-blocking fade & scientific-tip transitions, operational Bourdon manifold Pressure Gauge (displaying readiness only prior to survey submission so reference answers remain concealed, and validated `kPa`/`mmHg` afterward), plus Skip Reveal on completion star ratings.
- **Pooled Particle Extensions, Dynamic Lighting & Graphics Quality Presets (`GraphicsQualityManager.ts`, `EnvironmentalParticles.ts`, `LightingRenderer.ts`)**: Introduces `Low` / `Medium` / `High` graphics presets scaling particle counts, light-shaft passes, frost/steam density, celebration bursts, and thermal heat shimmer without altering simulation physics or scientific results (`SETTINGS_SCHEMA_VERSION = 3` backward-compatible migration).
- **Responsive HUD, Accessibility & Manual Refresh (`ForgeOverlay.tsx`, `MainMenu.tsx`, `SettingsModal.tsx`, `LevelSelectModal.tsx`, `HowToPlayModal.tsx`)**: Adds Compact/Full HUD toggle, non-color `[CRIT]`/`[WARN]`/`[OK]` status indicators, objective step confirmation banners, queued achievement count display (`(1 of N)`), responsive viewport scaling (`1920×1080` down to `390×844`), and updated Field Manual documentation.

### Phase 17 Highlights — *Advanced Achievements & Performance Analytics*

- **Persistent Player Profile & Authoritative Lifetime Tracking (`src/analytics/`)**: Adds customizable display name (`PlayerProfileManager`), profile creation timestamp, clear separation between **Lifetime Statistics**, **Current Playthrough**, and **Personal Best Records**, idempotent deduplication preventing double-counting on reloads or replays, and explicit confirmation (`ConfirmDialog`) before erasing all player data.
- **30 Achievements, Designed Rarities & Interactive Gallery (`AchievementRegistry.ts`, `AdvancedAchievementEvaluator.ts`, `AchievementGallery.tsx`)**: Preserves all 20 existing achievements and adds 10 new accolades (`charcoal-strategist`, `water-guardian`, `mechanical-perfection`, `thermal-guardian`, `silent-scholar`, `precision-master`, `scientific-veteran`, `forge-veteran`, `double-excellence`, `legendary-artificer`) across 7 categories and 5 designed rarity tiers (`Common` through `Legendary`), ensuring missing `null` historical metrics are never treated as zero failures or zero consumption.
- **8-Section Performance Analytics Dashboard & 12 Zero-Dependency SVG Charts (`PerformanceAnalyticsDashboard.tsx`, `AnalyticsChart.tsx`)**: Features **Player Overview**, **Level Performance**, **Scientific Analytics**, **Resource Management**, **Mechanical Performance**, **Gameplay History** (bounded to 50 most recent runs while keeping lifetime totals intact), **Personal Records** (12 benchmarks compared per level budget), and **Achievement Analytics**, plus 12 responsive accessible SVG charts with tooltips and toggleable data tables, deterministic rule-based feedback (`PerformanceFeedbackEngine`), multi-criteria filtering/sorting (`AnalyticsFilterController`), formula-injection-protected **CSV exports** (`CSVExportService`) + `@media print` summary, and `SAVE_SCHEMA_VERSION = 5` migration from Phases 2–16 saves.

### Phase 16 Highlights — *The Summit Master's Trial* & Complete Campaign

- **5-Stage Final Challenge (`Objectives 51–60`, 110 Objectives Total)**: Completes High Ridge Hearth via **The Summit Master's Trial** at the Scientific Workbench across 5 authoritative verification stages (Mechanical Mastery, Environmental Mastery, Scientific Precision, Mountain Elevation Verification, and Final Scientific Report) backed by 14 underlying record gates—reusing validated scientific and mechanical records without requiring the furnace to stay lit after a valid experiment is submitted.
- **Level 2 100-Point Scoring & Star Titles**: Evaluates Level 2 runs across 6 weighted categories (`40` Scientific Accuracy, `20` Resource Efficiency, `15` Mechanical Management, `10` Environmental Adaptation, `10` Objective Completion, `5` Time Efficiency) awarding `3★ Summit Master` (`90–100`), `2★ Mountain Artificer` (`70–89`), or `1★ Alpine Scientist` (`< 70`), while keeping Level 1 scoring untouched.
- **Complete Campaign Progression, 5 Overall Mastery Titles & 20 Achievements**: Aggregates validated Foothill Forge and High Ridge Hearth best runs into a `/200` combined score, `/6★` rating, `/110` objectives, and 5 Overall Mastery Titles (`Grand Master of Ember`, `Master Hypsometrist`, `Distinguished Artificer`, `Mountain Scholar`, `Forge Explorer`), plus 12 new achievements (20 total, including `grand-master-of-ember` for 6/6 stars).
- **Ceremonial Ending, Final Results, Printable Scientific Report & Independent Replay**: Adds a 5-scene SVG **Ending Sequence** (`GameEndingScreen.tsx` with skip/replay & closing quote), **Level 2 Completion** & **Final Game Results** dashboards (`Level2CompletionScreen.tsx`, `FinalGameResultsScreen.tsx`, `OverallMasteryDisplay.tsx`), a printable **Final Scientific Report** (`FinalScientificReport.tsx` + `@media print`), **CreditsModal**, updated **Main Menu** & **Level Select** badges, independent replay of Level 1 and Level 2 preserving permanent achievements and best scores, and `SAVE_SCHEMA_VERSION = 4` persistence with Phase 15→16 migration and client-side consistency validation.

## Development & Verification

```bash
npm install
npm run dev              # Starts Vite dev server on http://0.0.0.0:3000
npm run lint             # Runs TypeScript checks (tsc --noEmit)
npm run test             # Runs complete unit, integration & regression suite (6 suites)
npm run test:unit        # Runs unit tests (scientific, mechanical, persistence/CSV)
npm run test:integration # Runs complete 110-objective Level 1 + Level 2 campaign suite
npm run test:regression  # Runs Phase 17 & Phase 18 regression suites
npm run build            # Produces code-split production bundle in dist/
npm run preview          # Serves built dist/ bundle for production verification
```
