# Ember Hypsometer

**A medieval industrial scientific adventure.**

Ember Hypsometer blends 2D workshop resource management, mechanical gear engineering, thermal thermodynamics, and atmospheric hypsometry. Step inside vaulted stone forges across two elevations to fire the hearth, couple rotating bronze gear trains, stabilize vented boiling columns, calibrate two-point thermometers, and deduce site altitude directly from boiling water physics.

---

## Play the Game

- **Public Playable URL**: *Pending deployment approval* (prepared for GitHub Pages subpath `/EmberHypsometer/` on canonical repository `https://github.com/chibichandran/EmberHypsometer`).
- **Release Target**: `v1.0.0` (Save Schema `v5` · Settings Schema `v3`).

---

## Game Screenshots

All screenshots below are real `1280 × 720` captures from the production Vite build running in Chromium:

| Screen | Capture |
| :--- | :--- |
| **Main Menu (`v1.0.0`)** | ![Main Menu](docs/screenshots/01-main-menu.png) |
| **Foothill Forge (`Level 01`)** | ![Foothill Forge](docs/screenshots/04-foothill-forge.png) |
| **Gear Transmission Puzzle (`12T→24T→36T`)** | ![Gear Puzzle](docs/screenshots/09-gear-puzzle.png) |
| **Barometric Boiling Columns** | ![Barometric Tubes](docs/screenshots/06-barometric-tubes.png) |
| **Hypsometer Two-Point Calibration** | ![Hypsometer Calibration](docs/screenshots/07-hypsometer-calibration.png) |
| **High Ridge Hearth (`Level 02`, `−10°C`)** | ![High Ridge Hearth](docs/screenshots/13-high-ridge-hearth.png) |
| **Achievement Gallery (`30` Accolades)** | ![Achievement Gallery](docs/screenshots/10-achievement-gallery.png) |
| **Performance Analytics Dashboard** | ![Analytics Overview](docs/screenshots/12-analytics-overview.png) |
| **Final Campaign Results** | ![Final Campaign Results](docs/screenshots/14-campaign-results.png) |
| **Final Scientific Report Monograph** | ![Final Scientific Report](docs/screenshots/15-scientific-report.png) |

---

## Key Features

- **2 Playable Environments**: Sheltered **Foothill Forge** (`93.65 kPa`, `25°C` ambient) and storm-swept **High Ridge Hearth** (`70.10 kPa`, `−10°C` alpine gusts).
- **110 Sequenced Objectives & 18 Workstations**: `50` objectives on Level 1 (`7` operational stations + pressure gauge/workbench) and `60` objectives on Level 2 (`Wind Shield`, `Mountain Weather Station`, compound gear drives, and trial checks).
- **Scientific Simulations**: Conserved charcoal (`100` / `80` units) and water (`3750 mL` / `3150 mL`) budgets, 5-band airflow combustion efficiency, Antoine boiling equilibrium, two-point calibration with deterministic noise/lag/cold-drift, and Standard Atmosphere altitude derivation.
- **Coupled & Coaxial Compound Gear Puzzles**: Fixed-module mesh clearance checks, CW/CCW direction inversion, efficiency (`0.90^n`), energy conservation (`P_out ≤ P_in`), stress/jam simulation, and discrete 5-charge lubrication maintenance.
- **30 Achievements & Interactive Gallery**: Categorized across `7` mastery disciplines and `5` designed rarity tiers with filterable progress tracking and non-intrusive queued unlock banners.
- **8-Section Analytics & 12 Custom SVG Charts**: Player profile customization, `50`-run bounded Gameplay History preserving Lifetime Statistics, `12` Personal Records, rule-based feedback diagnostics, accessible chart data tables, print summaries, and formula-injection-protected **CSV exports**.
- **Zero-Asset Procedural Audio**: `6` Web Audio atmospheric tracks & stingers, ambient layers, `14`-voice SFX concurrency limit, mute persistence, and configurable `Low` / `Medium` / `High` graphics presets plus `Reduced Motion`.
- **Cinematic Storytelling**: Skippable 4-scene Prologue, transition overlays, Level Completion reveals, 5-scene Campaign Ending, and printable Field Monograph.

---

## Game Levels

1. **Level 01 — Foothill Forge**: Standard valley conditions (`25°C`, `93.65 kPa`, `~659.4 m` standard elevation). Master charcoal stoking, optimal `60–80%` bellows airflow, single-stage `12T → 24T → 36T` gear coupling (`20.0 RPM CW`), 3-tube boiling hold, two-point calibration, and *The Forge Master's Trial*.
2. **Level 02 — High Ridge Hearth** *(Unlocks after Level 1 completion)*: Sub-zero mountain outpost (`−10°C`, `70.10 kPa`, `~3000.9 m`). Stabilize furnace heat using the **Furnace Wind Shield** (`≥ 75%` for boiling), build coaxial compound gear drives (`24T → 36T | 24T → 60T`, `16.0 RPM CW`), manage mechanical stress/lubrication, wait out `−4.2°C` cold-sensor warmup, and complete *The Summit Master's Trial*.

---

## Scientific Concepts

- **Thermodynamics & Heat Transfer**: Combustion efficiency as a function of airflow, active radiant/convective loss (`1.25×–1.40×` alpine cooling), and latent clamping at boiling temperature.
- **Atmospheric Pressure & Hypsometry**: Water boils at lower temperatures at altitude (`~97.81°C` at `93.65 kPa` vs. `~90.03°C` at `70.10 kPa`). Inverting the Antoine equation recovers `P_kPa`, and the ISA troposphere barometric formula (`h = 44330 × [1 - (P / 101.325)^0.190263]`) yields site elevation.
- **Mechanical Transmissions**: Stage gear ratios, coaxial countershaft coupling, power conservation (`ω · τ`), and preventative lubrication maintenance.
- **Measurement Uncertainty**: Sample mean, range, standard deviation, and propagated `[h_min, h_max]` elevation uncertainty bounds across three independent tubes.

*(See [docs/SCIENTIFIC_GUIDE.md](docs/SCIENTIFIC_GUIDE.md) for equations and worked examples.)*

---

## Technology Stack

- **UI & State**: React `19`, TypeScript `~5.8`, Tailwind CSS `4`
- **Engine & Audio**: Custom `requestAnimationFrame` `GameLoop`, `1280 × 720` HTML5 Canvas 2D renderer with static offscreen caching, Web Audio API procedural synthesizer
- **Tooling & Testing**: Vite `6.4.6`, esbuild test harness (`tests/run.mjs`), GitHub Actions CI & GitHub Pages workflows

---

## Installation & Running Locally

### Prerequisites
- **Node.js LTS** (`20.x` or `22.x`) and **npm**

### Install Dependencies
```bash
# macOS / Linux / Git Bash
npm ci

# Windows PowerShell (when execution policy blocks npm.ps1)
npm.cmd ci
```

### Start Local Development Server
```bash
npm run dev          # Windows PowerShell: npm.cmd run dev
```
Open `http://localhost:3000/` in your desktop browser.

### Run Verification & Production Build
```bash
npm run test              # All 6 automated suites (Windows: npm.cmd test)
npm run test:unit         # Unit suites (scientific, mechanical, persistence/CSV)
npm run test:integration  # Deterministic 110-objective Level 1 + Level 2 campaign suite
npm run test:regression   # Phase 17 & Phase 18 verification suites
npm run lint              # TypeScript type-checking (tsc --noEmit)
npm run build             # Builds subpath bundle (/EmberHypsometer/) into dist/
npm run preview           # Serves production build at http://localhost:3000/EmberHypsometer/
```

For root-domain static hosts (Cloudflare Pages, Netlify, Vercel) instead of a `/EmberHypsometer/` subpath:
```bash
VITE_BASE_PATH=/ npm run build
```

---

## Performance & Architecture

Measured on `Vite v6.4.6` production build (`v1.0.0`):
- **Initial-Load JS Payload**: `1,041.57 kB` raw / `253.26 kB` gzip (`index`, `vendor-react`, `sim-core`) — **`−28.8%` raw / `−24.6%` gzip** vs. the monolithic Phase 18 bundle (`1,462.09 kB`).
- **Largest Single JS Chunk**: `453.32 kB` raw / `104.05 kB` gzip (`sim-core`, zero Vite `>500 kB` warnings; `-69.0%`).
- **Total Split JS Output**: `1,475.93 kB` raw / `373.06 kB` gzip across `17` lazy/split chunks.
- **Level Artwork Assets**: `171.00 kB` (`-89.9%` vs. Phase 18 `1,699.82 kB`).

*(See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system layers and Mermaid architecture diagrams.)*

---

## Documentation

- [**User Manual**](docs/USER_MANUAL.md) — Complete player guide, controls, puzzle guides (with spoiler tags), and FAQ
- [**Scientific Guide**](docs/SCIENTIFIC_GUIDE.md) — Equations, worked constants, error models, and educational assumptions
- [**Architecture Overview**](docs/ARCHITECTURE.md) — Engine subsystems, balancing rules, schemas, and Mermaid diagrams
- [**Data Dictionary**](docs/DATA_DICTIONARY.md) — Persistent JSON schemas, analytics types, 12 charts, and 4 CSV specs
- [**QA & Release Report**](docs/QA_REPORT.md) — Test results, bug resolution log, performance benchmarks, and release checklist
- [**Project Showcase**](docs/PROJECT_SHOWCASE.md) — Technical portfolio overview
- [**Development History**](docs/DEVELOPMENT_HISTORY.md) — Complete 20-phase Git milestone history
- [**Privacy Notice**](docs/PRIVACY.md) — Local-first `localStorage` data policy
- [**Credits & Licensing**](docs/CREDITS.md) — Author metadata, asset attribution, and licensing status
- [**Release Notes (`v1.0.0`)**](docs/RELEASE_NOTES_v1.0.0.md) — Official release summary
- [**Changelog**](CHANGELOG.md) — Detailed per-phase change log

---

## Known Limitations

- **Desktop Keyboard Gameplay**: Responsive layouts adapt cleanly from `1920 × 1080` down to `390 × 844`, but in-workshop character movement requires physical keyboard controls (`A`/`D`/`W`/`E`/`Q`/`Space`).
- **Browser Testing Scope**: Verified end-to-end in Antigravity WebView Chromium (`Chrome/152.0.7977.167`, Windows x64); standalone Chrome, Edge, Firefox, Safari, physical loudspeaker quality, native OS Print Preview pagination, and desktop DevTools `p95` frame-time/JS-heap traces require manual desktop verification.
- **Local Save Isolation**: Saves reside in browser `localStorage` per origin (`scheme + host + port`); local development progress (`localhost:3000`) will not transfer automatically to a hosted public deployment origin.

---

## Author & Licence

- **Author**: `Prabhakaran-11` (`mjprabhakaran8406@gmail.com`) · Verified GitHub Repository: `chibichandran/EmberHypsometer`
- **Licence**: *No `LICENSE` file is currently attached to the repository pending owner approval* (see [docs/CREDITS.md](docs/CREDITS.md) for suggested licensing options).

---

## Version

**`v1.0.0`** — Official Release Candidate (`Phase 20`)
