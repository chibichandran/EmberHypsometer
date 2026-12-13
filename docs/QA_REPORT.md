# Ember Hypsometer — Phase 19 QA, Performance & Release Readiness Report (`v0.19.0`)

- **Milestone**: Phase 19 — Testing, Optimization and Bug Fixes
- **Version**: `0.19.0` (from baseline `0.18.0` / commit `158886f`)
- **Workspace**: `D:\EmberHypsometer-AG` (`main`)

---

## 1. Test Architecture & Verification Summary

The verification suite (`tests/run.mjs`) runs deterministically across isolated in-memory fixtures without modifying player browser storage:

| Command | Scope | Suites Executed | Status |
| :--- | :--- | :--- | :--- |
| `npm.cmd test` | Complete suite (Unit + Integration + Regression) | 6 suites (`6,076 ms`) | **Passed** |
| `npm.cmd run test:unit` | Antoine/ISA math, Hypsometer calibration, Gear/Maintenance, Persistence/Settings/CSV | 3 suites (`3,095 ms`) | **Passed** |
| `npm.cmd run test:integration` | Full 110-objective campaign (`Level 1` 50 + `Level 2` 60), resource conservation, analytics & replay | 1 suite (`1,178 ms`) | **Passed** |
| `npm.cmd run test:regression` | Preserved Phase 17 (`30` achievements, `12` charts, `50`-run history, `v5` save) & Phase 18 checks | 2 suites (`2,034 ms`) | **Passed** |
| `npm.cmd run lint` | `tsc --noEmit` (+ verified `tsc --noEmit --noUnusedLocals --noUnusedParameters`) | TypeScript strict mode | **Passed** |
| `npm.cmd run build` | `vite build` production bundle (`dist/`) | 227 modules (`2.12 s`) | **Passed** |
| `npm.cmd audit` | Dependency vulnerability scan | 90 packages | **Passed** (`0` vulnerabilities) |

### Full Campaign Integration Run Metrics (`tests/integration/campaign.integration.ts`)
- **Level 1 (`Foothill Forge`)**: `50/50` objectives, `97/100` score, `3★`, elevation error `5.89 m`, charcoal consumed `63.4 u`, water consumed `455 mL`, total water conservation verified `3750.0 mL`.
- **Level 2 (`High Ridge Hearth`)**: `60/60` objectives, `100/100` score, `3★`, elevation error `2.08 m`, charcoal consumed `46.8 u`, water consumed `400 mL`, lubricant charges verified `5 -> 4`, total water conservation verified `3150.0 mL`.
- **Combined Campaign**: `197/200`, `6/6★`, `Grand Master of Ember`, `110/110` objectives, all `12/12` analytical charts populated with actual run telemetry, and independent replay verified preserving permanent achievements and records.

---

## 2. Scientific Accuracy & Model Validation (`tests/unit/scientific.unit.ts`)

Equations verified against independent double-precision reference formulas:
- **Antoine Vapor Pressure**: `P_mmHg = 10^(8.07131 - 1730.63 / (233.426 + T))`, `P_kPa = P_mmHg × 0.133322`
- **Standard Atmosphere Elevation**: `h = 44330 × [1 - (P_kPa / 101.325)^0.190263]`

| Test Case (`P_kPa`) | Independent Antoine `T_bp` | Computed `T_bp` | Independent `h` (m) | Status |
| :--- | :--- | :--- | :--- | :--- |
| `101.325 kPa` (Sea Level) | `99.997°C` (~`100.0°C`) | Within `1e-9°C` | `0.00 m` | **Passed** |
| `93.65 kPa` (Level 1 Baseline) | `97.8137°C` | Within `1e-9°C` | `659.41 m` | **Passed** |
| `90.00 kPa` | `96.71°C` | Within `1e-9°C` | `988.5 m` | **Passed** |
| `80.00 kPa` | `93.50°C` | Within `1e-9°C` | `1949.0 m` | **Passed** |
| `70.10 kPa` (Level 2 Baseline) | `90.0263°C` | Within `1e-9°C` | `3000.90 m` | **Passed** |
| `70.00 kPa` | `89.95°C` | Within `1e-9°C` | `3011.0 m` | **Passed** |
| `60.00 kPa` | `85.94°C` | Within `1e-9°C` | `4206.0 m` | **Passed** |

- Verified round-trip `T -> P -> T` (`< 0.01 kPa`), `kPa <-> mmHg`, sorted uncertainty bounds (`minElevationM < maxElevationM`), accuracy classification tiers, Level 2 pre-warmup cold drift rejection, calibration invalidation on screw drift, and safe rejection of `NaN`, `±Infinity`, `0 kPa`, `-80 kPa`, `-10°C`, `135°C`, and negative uncertainty.
- **Model Assumptions & Limitations**: Elevation values use the International Standard Atmosphere (ISA) troposphere approximation (`P₀ = 101.325 kPa`, standard `-6.5 K/km` lapse rate) and represent idealized steady-weather altimetry rather than real-world synoptic sea-level pressure variations.

---

## 3. Bug Tracking & Resolution Log

| ID | Severity | Module(s) | Description & Root Cause | Resolution | Regression Check | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `BUG-19-01` | **High** | [storage.ts](file:///D:/EmberHypsometer-AG/src/utils/storage.ts), [GameEngine.ts](file:///D:/EmberHypsometer-AG/src/engine/GameEngine.ts), [MainMenu.tsx](file:///D:/EmberHypsometer-AG/src/ui/MainMenu.tsx) | Future save versions (`schemaVersion > 5`) were classified as `'corrupted'`, risking silent overwrite on New Game without distinct version preservation notice. | Added `'unsupported_version'` inspection status returning `foundSchemaVersion`, prevented automatic clearing on dismiss, and triggered `CONFIRM_NEW_GAME` before overwriting. | `tests/unit/persistence.unit.ts` (`schemaVersion: 9`) | **Resolved** |
| `BUG-19-02` | **High** | [storage.ts](file:///D:/EmberHypsometer-AG/src/utils/storage.ts), [GameEngine.ts](file:///D:/EmberHypsometer-AG/src/engine/GameEngine.ts), [types.ts](file:///D:/EmberHypsometer-AG/src/engine/types.ts) | `writeSaveData()` returned `void` and silently swallowed `QuotaExceededError` / storage-blocked exceptions. | Updated `writeSaveData()` to return `{ ok, error? }`, propagating non-intrusive `storageWarning` banners to `MainMenu`. | `tests/unit/persistence.unit.ts` (simulated quota & disabled storage) | **Resolved** |
| `BUG-19-03` | **High** | [vite.config.ts](file:///D:/EmberHypsometer-AG/vite.config.ts), [GameViewport.tsx](file:///D:/EmberHypsometer-AG/src/ui/GameViewport.tsx), [ForgeOverlay.tsx](file:///D:/EmberHypsometer-AG/src/ui/ForgeOverlay.tsx), [ErrorBoundary.tsx](file:///D:/EmberHypsometer-AG/src/ui/ErrorBoundary.tsx) | Production JS shipped as one `1,462.09 kB` chunk exceeding Vite's `500 kB` threshold, with no React ErrorBoundary recovery around UI panels. | Implemented `React.lazy` + `<Suspense>`, `manualChunks` splitting (`vendor-react`, `sim-core`, `ui-analytics`, `ui-campaign`, `ui-menu-modals`), and `<ErrorBoundary>` preserving `localStorage`. | `npm.cmd run build` + `vite preview` HTTP `200` verification | **Resolved** |
| `BUG-19-04` | **Medium** | [ForgeEnvironmentRenderer.ts](file:///D:/EmberHypsometer-AG/src/rendering/ForgeEnvironmentRenderer.ts), [HighRidgeEnvironmentRenderer.ts](file:///D:/EmberHypsometer-AG/src/rendering/HighRidgeEnvironmentRenderer.ts), [LightingRenderer.ts](file:///D:/EmberHypsometer-AG/src/rendering/LightingRenderer.ts) | Static room masonry/timbers/frost windows and full-screen radial vignettes recreated gradients and dozens of canvas paths every frame; `LightingRenderer` also had a dead truthiness guard `rightShaft && ctx.lineTo(...)`. | Cached static environmental architecture, foreground framing, and both forge/alpine vignettes onto offscreen `HTMLCanvasElement` buffers when textures are ready; removed `rightShaft &&`. | `npm.cmd run build` + live Level 1 `vite preview` rendering | **Resolved** |
| `BUG-19-05` | **Medium** | `src/assets/images/*.jpg` | Two `1376×768` level card JPEGs consumed `1,699.82 kB` despite rendering inside `~407×159` preview containers. | Re-encoded at crisp `826×461` (`quality 84`) reducing image assets to `171.00 kB` (`-89.9%`). | `vite preview` Level Select HTTP `200` visual check | **Resolved** |
| `BUG-19-06` | **Low** | [AudioManager.ts](file:///D:/EmberHypsometer-AG/src/audio/AudioManager.ts), [UncertaintyCalculator.ts](file:///D:/EmberHypsometer-AG/src/elevation/UncertaintyCalculator.ts), [MechanicalDrive.ts](file:///D:/EmberHypsometer-AG/src/mechanics/MechanicalDrive.ts), [PipeAssembly.ts](file:///D:/EmberHypsometer-AG/src/objects/PipeAssembly.ts), [storage.ts](file:///D:/EmberHypsometer-AG/src/utils/storage.ts) | Six unused fields/imports flagged under `tsc --noEmit --noUnusedLocals --noUnusedParameters` (`TS6133`). | Removed dead symbols cleanly (`lastHoverAtMs`, unused `config` fields, `needleSwing`, unused imports). | `npx.cmd tsc --noEmit --noUnusedLocals --noUnusedParameters` | **Resolved** |
| `BUG-19-07` | **Low** | [CSVExportService.ts](file:///D:/EmberHypsometer-AG/src/analytics/CSVExportService.ts) | Leading ASCII control characters ahead of `=`, `+`, `-`, `@` should be normalized alongside spaces before checking formula prefixes. | Updated `FORMULA_INJECTION_PREFIX` to catch leading `[\u0000-\u0020]*[=+\-@]` and leading `[\t\r\n=+\-@]`. | `tests/unit/persistence.unit.ts` formula payloads | **Resolved** |

---

## 4. Before-and-After Performance Comparison

**Methodology**: Build sizes were measured directly from `vite build` output on `Windows` / `Vite v6.4.6`. Test durations were measured by `tests/run.mjs`. Browser FPS was read from the built-in `F3 Debug` HUD inside headless `Chrome/152.0.7977.167` (`Antigravity/2.38.0` webview) serving `dist/` via `vite preview` at `1280×720`.

| Metric | Phase 18 Baseline | Phase 19 Current | Delta / Status | Type |
| :--- | :--- | :--- | :--- | :--- |
| Initial-load JS (entry `index` + boot chunks) | `1,462.09 kB` (`335.77 kB` gzip) | `1,041.57 kB` (`253.26 kB` gzip) [`index` `365.17 kB` + `vendor-react` `223.08 kB` + `sim-core` `453.32 kB`] | **`-28.8%` raw / `-24.6%` gzip** (`index` alone `-75.0%`) | Measured |
| Largest single JS chunk | `1,462.09 kB` (`335.77 kB` gzip) | `453.32 kB` (`104.05 kB` gzip, `sim-core`) | **`-69.0%`** (Zero `>500 kB` warnings) | Measured |
| Total generated JS (all split chunks) | `1,462.09 kB` (`335.77 kB` gzip) | `1,475.93 kB` (`373.06 kB` gzip across 17 chunks) | `+13.84 kB` (`ErrorBoundary` + lazy glue) | Measured |
| CSS bundle size | `97.42 kB` (`15.37 kB` gzip) | `97.50 kB` (`15.38 kB` gzip) | `+0.08 kB` | Measured |
| Image asset size (`src/assets/images/`) | `1,699.82 kB` (`1376×768`) | `171.00 kB` (`826×461`) | **`-89.9%`** | Measured |
| Production build duration | `2.80 s` (`225` modules) | `2.12 s` (`227` modules) | **`-24.3%`** | Measured |
| Automated test duration | 2 suites | 6 suites in `6,076 ms` | Expanded coverage | Measured |
| Headless `F3 Debug` FPS (`1280×720`, Foothill Forge) | Not measured | `30 FPS` (`High`, `Medium`, `Low` in headless webview) | Headless webview cap (`0` frame glitches) | Measured |
| Median / p95 frame time (`ms`), slow frames, JS heap (`MB`) | Unavailable | Unavailable (`page.evaluate` blocked in `webview_browser`) | Requires interactive desktop DevTools profiling | **Unavailable** |

---

## 5. Browser Compatibility, Accessibility & Security Review

### Browser Compatibility
- **Chromium / Antigravity WebView (`Chrome/152.0.7977.167`, Windows x64)**: **Passed** — tested against production `vite preview` (`http://127.0.0.1:4173/`) at `1920×1080`, `1280×720`, and `390×844`, and previously verified on the Vite dev server (`http://localhost:3000/`) across `1920×1080`, `1366×768`, `1280×720`, `1024×768`, `768×1024`, and `390×844` (canvas 16:9 aspect ratio preserved, lazy chunks HTTP `200`, `0` console errors, CSV download `ember-hypsometer-achievements-2026-12-13.csv` succeeded, rapid Settings/Achievements transition stress passed `5×` each).
- **Google Chrome (Standalone), Microsoft Edge, Mozilla Firefox, Apple Safari**: **Not tested** in this environment.
- **Mobile Touch Gameplay**: **Not supported** (`390×844` UI/modals remain readable and scrollable, while gameplay movement relies on desktop keyboard controls).

### Accessibility Review
- Verified visible focus rings (`focus-visible:outline-2`), keyboard Main Menu navigation, `Escape` closing priority (`GameEngine.ts`), accessible chart data tables, `Reduced Motion` overrides (`index.css` & `GraphicsQualityManager`), independent audio sliders/mute, and non-color `[CRIT]`/`[WARN]`/`[OK]` status text prefixes.
- **Canvas Limitation**: The interactive 2D Canvas workshop world (`<canvas aria-label="Ember Hypsometer Forge Canvas">`) does not expose individual drawn props to screen readers directly; instead, workstation controls and live status are mirrored in the accessible DOM **Equipment Information Panel** and keyboard-operable station dialogs (`Prev` / `Next` / `Switch (Q)`).

### Security & Privacy Review
- `npm.cmd audit`: **`0` vulnerabilities**.
- Local-first operation with zero backend calls, zero telemetry/tracking, zero `dangerouslySetInnerHTML`/`innerHTML`/`eval()`, escaped CSV exports (`CSVExportService`), and sanitized `localStorage` loading.
- **Limitation**: Client-side `localStorage` consistency checks detect casual/accidental corruption or schema mismatches but do not provide cryptographic tamper protection against direct developer-tools editing.

---

## 6. Release Readiness Checklist (`v0.19.0`)

| Check Item | Status | Notes |
| :--- | :--- | :--- |
| Level 1 (`Foothill Forge`, 50 objectives) functional | **Partially verified** | All `50` objectives, scoring, and completion verified via deterministic `HeatSystem` integration suite + live `vite preview` entry/HUD/station inspection; full un-assisted human interactive browser playthrough not played manually |
| Level 2 (`High Ridge Hearth`, 60 objectives) functional | **Partially verified** | All `60` objectives & calculations verified via deterministic `HeatSystem` integration; full interactive browser Level 2 walkthrough not played manually |
| All `110` objectives, `30` achievements, `12` charts, `12` personal records & `18` workstations intact | **Passed** | Verified across `test:unit`, `test:integration`, `test:regression`, and production `vite preview` |
| Scientific formulas & mechanical transmissions accurate | **Passed** | Antoine/ISA reference table & `12T->24T->36T` / `24T->36T \| 24T->60T` verified |
| Save migration (`v1–v4 -> v5`), future schema preservation & settings `v3` | **Passed** | Verified in `tests/unit/persistence.unit.ts` |
| Audio controls, cooldowns & graphics presets | **Partially verified** | Lifecycle, sliders, Preview Audio, `MAX_CONCURRENT_SFX_VOICES=14` & preset scaling verified programmatically/DOM; physical speaker auditioning requires manual test |
| Responsive UI & aspect ratio (`1920×1080` to `390×844`) | **Partially verified** | `1920×1080`, `1280×720`, and `390×844` verified against Phase 19 `vite preview`; `1366×768`, `1024×768`, and `768×1024` verified on Phase 18 dev server (pending `vite preview` spot-check) |
| CSV exports & Print layouts | **Partially verified** | CSV generation & browser downloads verified; OS physical Print Preview dialog not invoked headlessly |
| Automated tests (`npm.cmd test`), Lint (`npm.cmd run lint`), Build (`npm.cmd run build`), Audit (`npm.cmd audit`) | **Passed** | Zero errors, zero chunk warnings (`<= 453.32 kB`), `0` vulnerabilities |
| No unresolved Critical or High release-blocking defects | **Passed** | Zero critical/high blockers remain |

---

## 7. Remaining Verification Limitations & Manual Verification Requirements

To ensure complete transparency between automated verification and live interactive human testing, the following boundaries and remaining checks apply to `v0.19.0`:

1. **Automated Integration vs. Complete Interactive Browser Playthroughs**:
   - The 110-objective campaign verification in `tests/integration/campaign.integration.ts` drives the actual headless `HeatSystem` controller deterministically through Foothill Forge (50 objectives), High Ridge Hearth (60 objectives), resource budgets, calibration, achievement triggers, replay, and persistence. It is **not** a full real-time keyboard/mouse human playthrough inside a live browser tab.
   - Live browser verification against production `vite preview` covered initial boot, lazy chunk loading, Main Menu, Settings, Achievement Gallery, CSV export download, canvas 16:9 aspect ratio, and Foothill Forge entry/stations/HUD; full interactive human playthroughs from New Game through Cinematic Intro, both levels, and Final Campaign Ending remain to be performed manually.
2. **Achievement Trigger Verification**:
   - All 30 achievement rules, invariants, duplicate prevention, and negative checks pass deterministically in automated `test:regression` and `test:integration` suites, and the Achievement Gallery/filters render live in the browser; live interactive unlocking of all 30 toast animations during real-time play remains partially unverified manually.
3. **Responsive Viewport Spot-Checks**:
   - `1920×1080`, `1280×720`, and `390×844` were verified directly against the Phase 19 production `vite preview` build. Intermediate breakpoints (`1366×768`, `1024×768`, `768×1024`) were verified on the Vite dev server in Phase 18 and should receive a manual production spot-check on desktop hardware.
4. **Audio Playback Quality**:
   - `AudioManager` volume scaling, track transitions, mute persistence, `MAX_CONCURRENT_SFX_VOICES = 14`, and Web Audio synthesizer paths are verified in automated DOM/unit checks; physical speaker auditioning across all six musical tracks, ambient layers, and UI/SFX stingers requires human listening in an unmuted desktop browser.
5. **Cross-Browser Matrix**:
   - Verified in Antigravity WebView Chromium (`Chrome/152.0.7977.167`, Windows x64). Standalone desktop Google Chrome, Microsoft Edge, Mozilla Firefox, and Apple Safari (macOS/iOS) were not tested in this environment.
6. **OS Print & Print-to-PDF Output**:
   - Print CSS media rules and summary views exist, and browser CSV file download (`ember-hypsometer-achievements-2026-12-13.csv`) succeeded, but native OS Print Preview dialogs and generated PDF pagination require manual verification.
7. **Frame-Time Distribution & Memory Profiling**:
   - Headless `F3 Debug` telemetry measured a steady `30 FPS` cap across High/Medium/Low presets with `0` frame glitches or transition leaks, and `1,041.57 kB` initial boot JS / `1,475.93 kB` total generated JS / `453.32 kB` largest chunk (`sim-core`) / `253.26 kB` initial gzip are measured build outputs; exact `p50`/`p95` millisecond frame timings and Chrome DevTools JS heap snapshots (`MB`) were blocked (`page.evaluate` restricted) and require manual desktop DevTools profiling.
