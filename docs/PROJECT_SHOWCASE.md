# Ember Hypsometer — Project Showcase

## Project Overview
**Ember Hypsometer (`v1.0.0`)** is a medieval industrial 2D resource-management, mechanical puzzle, and atmospheric physics simulation game built with React 19, TypeScript, Vite, Tailwind CSS, HTML5 Canvas, and the Web Audio API.

Players portray a scientific artificer operating a blacksmith workshop across two elevations—**Foothill Forge** (`93.65 kPa`, `~659.4 m`) and **High Ridge Hearth** (`−10°C`, `70.10 kPa`, `~3000.9 m`)—solving mechanical gear ratio challenges, rationing charcoal and water, controlling bellows airflow, calibrating two-point thermometers, and deriving site elevations directly from boiling water temperatures via the Antoine and International Standard Atmosphere (ISA) equations.

---

## Problem Statement & Engineering Solution
Traditional educational physics demonstrations often present formulas in isolation from experimental constraints such as finite fuel reserves, sensor noise, response lag, wind chill, and calibration drift.

**Ember Hypsometer** unifies those systems inside a deterministic `1280 × 720` real-time simulation loop coupled to a modern analytical UI:
1. Players cannot bypass prerequisite calibration or read concealed reference altitudes prior to valid experiment submission.
2. Scientific formulas derive pressure and altitude strictly from the player's own noisy, lag-modeled 3-tube boiling measurements.
3. A local **Performance Analytics & Telemetry Suite** visualizes player accuracy, resource budgets, mechanical stability, and experiment history without needing a backend or external telemetry service.

---

## Key Capabilities
- **2 Playable Altitudes / 18 Interactive Workstations / 110 Sequenced Objectives** (`50` in Level 1, `60` in Level 2).
- **Coupled & Coaxial Compound Gear Simulator**: Exact fixed-module tooth geometry, mesh clearances, CW/CCW inversion, mechanical efficiency (`0.90^n`), strict power conservation (`P_out ≤ P_in`), stress modeling, and discrete 5-charge lubrication maintenance.
- **Thermodynamic & Atmospheric Physics**: 5-band airflow combustion efficiency curves, water boiling equilibrium with latent heat clamp, Antoine vapor pressure conversion, ISA elevation calculation, cold-start sensor drift (`-4.2°C`), and uncertainty bound propagation.
- **8-Section Performance Analytics & 12 Custom SVG Charts**: Client-side telemetry engine with `50`-run bounded history retention, `12` personal records, deterministic rule-based performance diagnostics, multi-facet filters, tabular data toggles, and formula-injection-protected CSV exports.
- **Zero-Asset Procedural Audio Engine**: 6 original procedural musical compositions, ambient forge/wind channels, cooldown-gated sound effects (`MAX_CONCURRENT_SFX_VOICES = 14`), and AudioContext autoplay/pause management.

---

## Curated Application Screenshots

| View | Preview |
| :--- | :--- |
| **Main Menu & Cinematic Forge** | ![Main Menu](screenshots/01-main-menu.png) |
| **Foothill Forge Workshop** | ![Foothill Forge](screenshots/04-foothill-forge.png) |
| **Gear Transmission Puzzle (`12T→24T→36T`)** | ![Gear Puzzle](screenshots/09-gear-puzzle.png) |
| **Barometric Boiling Columns** | ![Barometric Tubes](screenshots/06-barometric-tubes.png) |
| **Hypsometer Two-Point Calibration** | ![Hypsometer Calibration](screenshots/07-hypsometer-calibration.png) |
| **High Ridge Hearth (`−10°C` Alpine Workshop)** | ![High Ridge Hearth](screenshots/13-high-ridge-hearth.png) |
| **Performance Analytics Dashboard** | ![Analytics Overview](screenshots/12-analytics-overview.png) |
| **Achievement Gallery (`30` Achievements)** | ![Achievement Gallery](screenshots/10-achievement-gallery.png) |
| **Final Campaign Expedition Results** | ![Campaign Results](screenshots/14-campaign-results.png) |

---

## Demonstrated Technical Engineering Skills
- **TypeScript Architecture (`~5.8`)**: Strict separation between deterministic simulation (`src/heat/`, `src/barometric/`, `src/hypsometer/`, `src/elevation/`, `src/mechanics/`, `src/progression/`, `src/analytics/`) and presentation layers (`src/ui/`, `src/rendering/`).
- **React 19 UI & Accessibility**: Lazy route/panel code splitting with `<Suspense>` and `<ErrorBoundary>`, semantic modals, Escape-priority stacking, focus indicators, Reduced Motion support, and non-color `[CRIT]`/`[WARN]`/`[OK]` badges.
- **Mathematical Modelling**: Numerical implementation and automated regression validation of Antoine equilibrium, ISA altitude inversion, uncertainty propagation, and graph-based compound gear torque splitting.
- **Performance Optimization**: Reduced initial JavaScript boot payload (`1,462.09 kB -> 1,041.57 kB`, `-28.8%`), capped largest chunk at `453.32 kB` (eliminating all Vite `>500 kB` warnings), reduced JPEG level artwork by `89.9%`, and added offscreen Canvas static layer/vignette caching.
- **Automated Quality Assurance & CI/CD**: 6 modular verification suites (`unit/`, `integration/`, `regression/`), Playwright/Chromium subpath preview verification, GitHub Actions CI, and `workflow_dispatch` GitHub Pages deployment.

---

## Future Enhancement Opportunities
- Optional localized translations and accessibility keyboard macro presets for single-handed operation.
- Extended optional atmospheric pressure presets (custom expedition weather profiles) while preserving the two core campaign levels.
- Interactive desktop Chromium DevTools trace automation for continuous frame-time regression budgets.
