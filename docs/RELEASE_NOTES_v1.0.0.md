# Ember Hypsometer v1.0.0 — Release Notes

## Initial Official Release

**Ember Hypsometer `v1.0.0`** marks the complete 20-phase release of our medieval industrial scientific adventure game, uniting thermodynamics, bellows airflow, mechanical gear puzzles, barometric boiling experiments, hypsometer calibration, atmospheric elevation calculation, and client-side performance analytics.

---

## Game Overview

Step inside a vaulted medieval workshop—first at **Foothill Forge** (`93.65 kPa`) and then high atop storm-swept **High Ridge Hearth** (`70.1 kPa`, `−10°C`)—to deduce mountain altitude purely by firing the hearth, coupling gear drives, stabilizing boiling water columns, calibrating precision thermometers, and solving the atmospheric equations linking boiling temperature to altitude.

---

## Major Features

- **2 Complete Playable Levels**: *Foothill Forge* (`50` objectives) and *High Ridge Hearth* (`60` objectives, unlocked upon completing Level 1).
- **18 Interactive Workstations**: Charcoal Storage, Cinder Hearth, Bellows Assembly, Coupled/Compound Gear Mechanisms, Barometric Tubes, operational Bourdon Manifold Pressure Gauge, Hypsometer Calibration Rig, Blacksmith Workbench, Furnace Wind Shield, and Mountain Weather Station.
- **30 Permanent Achievements**: Spanning `7` categories and `5` designed rarities (`Common` to `Legendary`), backed by queued unlock banners and missing-telemetry safeguards.
- **8-Section Performance Analytics & 12 Custom SVG Charts**: Player Profile customization, Lifetime vs. Current vs. Personal Best separation, `50`-run bounded Gameplay History, `12` Personal Records, rule-based feedback diagnostics, multi-criteria filtering/sorting, tabular accessible chart views, and `@media print` reports.
- **Formula-Safe CSV Exports**: Local browser downloads for Gameplay History, Scientific Experiments, Achievements, and Personal Records.
- **Zero-Asset Procedural Web Audio**: 6 atmospheric music tracks & completion stingers (`Main Menu`, `Foothill Forge`, `High Ridge Hearth`, `Experiment Complete`, `Level Complete`, `Campaign Ending`), ambient channels, `14`-voice SFX limiter, and persistent audio settings.
- **Graphics Presets & Cinematics**: Configurable `Low` / `Medium` / `High` particle/lighting presets, Reduced Motion support, skippable 4-scene Prologue, and 5-scene Campaign Ending + Final Scientific Report.

---

## Technical Highlights (`v0.19.0 -> v1.0.0`)

- Configured Vite subpath deployment (`/EmberHypsometer/` for build & preview while keeping `/` in local dev) and original SVG application branding (`public/favicon.svg`, `index.html`).
- Preserved Phase 19 code splitting (`1,041.57 kB` initial boot JS / `253.26 kB` gzip; `453.32 kB` largest chunk `sim-core`; zero `>500 kB` warnings; `1,475.93 kB` total JS across `17` split chunks) and `<ErrorBoundary>` recovery boundaries.
- Resolved `BUG-20-01` uncovered during live Level 2 Chromium walkthrough (`HIGH_RIDGE_SOLID_OBJECTS` cleared of the floor-blocking `ridge-hearth-pier` so players walk smoothly past Cinder Hearth to Charcoal Storage).
- Added GitHub Actions automated QA (`.github/workflows/ci.yml`) and manual `workflow_dispatch` GitHub Pages deployment (`.github/workflows/deploy.yml`).
- Maintained backward-compatible save migration (`SAVE_SCHEMA_VERSION = 5`) and settings persistence (`SETTINGS_SCHEMA_VERSION = 3`).

---

## Testing & Verification Summary

- **Automated Verification (`npm.cmd test`, 6 suites)**: Passed (`unit/` scientific & mechanical & persistence/CSV checks, `integration/` deterministic `110`-objective campaign `197/200 · Grand Master of Ember`, and preserved `phase17` / `phase18` regressions).
- **Live Interactive Browser Playthrough (`Chrome/152.0.7977.167`, `vite preview /EmberHypsometer/`)**: Completed full end-to-end campaign from clean boot (`Main Menu -> Intro -> Foothill Forge (86/100, 2★, ±34.3 m) -> High Ridge Hearth (92/100, 3★, ±32.0 m) -> Ending -> Final Game Results (178/200, 5/6★, Master Hypsometrist, 110/110 objectives, 22/30 achievements)`), plus verified CSV download and responsive layouts across `1920×1080` down to `390×844` with `0` console errors.
- **Static Checks & Audit**: `npm.cmd run lint`, `npm.cmd run build`, and `npm.cmd audit` (`0` vulnerabilities) passed.

---

## Installation (Local Play)

```bash
npm ci
npm run dev      # Windows PowerShell: npm.cmd run dev
```

Or serve the production subpath build locally:

```bash
npm run build
npm run preview  # Opens at http://localhost:3000/EmberHypsometer/
```

---

## Known Limitations

- **Supported Browsers Tested**: Verified on Antigravity WebView Chromium (`Chrome/152.0.7977.167`, Windows x64); standalone Google Chrome, Microsoft Edge, Mozilla Firefox, and Apple Safari remain untested manually.
- **Desktop Keyboard Focus**: Responsive UI adapts cleanly down to `390×844`, but in-workshop character movement requires physical keyboard controls (no mobile touch controls).
- **Audio & Print**: Audio events/sliders are programmatically and UI-verified; physical speaker auditioning and OS Print Preview pagination require manual desktop verification.
- **License**: No `LICENSE` file is currently attached to the repository pending owner decision.

---

## Play Online

- *Status*: **Pending final release commit, GitHub Pages activation, and publication approval** (target repository: `chibichandran/EmberHypsometer`).

---

## Credits

- **Author**: `Prabhakaran-11` (`mjprabhakaran8406@gmail.com`)
- **Stack**: React 19, TypeScript, Vite 6, Tailwind CSS 4, HTML5 Canvas, Web Audio API.
