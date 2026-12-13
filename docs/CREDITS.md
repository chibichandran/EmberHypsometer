# Ember Hypsometer — Credits, Assets & Licensing

## 1. Author & Repository Identity

- **Project Author (Git Author Metadata)**: `Prabhakaran-11` (`mjprabhakaran8406@gmail.com`)
- **Verified Canonical GitHub Repository**: `chibichandran/EmberHypsometer` (redirected from `Prabhakaran-11/EmberHypsometer.git`)
- **Project**: **Ember Hypsometer** (`v1.0.0`)

## 2. Core Technology & Frameworks

Declared in `package.json` and `package-lock.json` (`npm.cmd audit`: `0` known vulnerabilities):

- **React** (`^19.0.0`) & **React DOM** (`^19.0.0`) — Declarative UI overlays, error boundaries, and lazy-loaded dashboard panels.
- **TypeScript** (`~5.8.2`) — Strict static typing across simulation, persistence, rendering, and analytics modules.
- **Vite** (`^6.2.0` / installed `6.4.6`) & **`@vitejs/plugin-react`** (`^4.3.4`) — Subpath-aware development server, manual vendor/feature chunk splitting, and static production bundler.
- **Tailwind CSS** (`^4.1.4`) & **`@tailwindcss/vite`** (`^4.1.4`) — Utility-first responsive layout and `@media print` styling.
- **HTML5 Canvas 2D API & `requestAnimationFrame`** — Custom `1280 × 720` responsive renderer with static layer caching and bounded particle pools.
- **esbuild** (via Vite and automated verification harness `tests/run.mjs`) — Fast TypeScript bundling for unit, integration, and regression checks.

## 3. Audio & Visual Assets

- **Procedural Web Audio Engine (`src/audio/`)**: All six musical themes (`Main Menu`, `Foothill Forge`, `High Ridge Hearth`, `Experiment Complete`, `Level Complete`, `Campaign Ending`), ambient loops, and UI/mechanical/scientific sound effects are synthesized natively at runtime via the **Web Audio API**. **Zero external copyrighted audio files or sample packs are used.**
- **Canvas & SVG Artwork (`src/rendering/`, `src/objects/`, `src/ui/`, `public/favicon.svg`)**: Workshop architecture, alpine peaks, animated character, gauges, gears, zero-dependency SVG analytics charts, cinematic prologues/endings, and the application favicon (`public/favicon.svg`) are custom programmatic assets authored for this project.
- **Level Preview Imagery (`src/assets/images/`)**: Repository artwork `level_foothill_forge_1796570051224.jpg` (`83.61 kB`) and `level_high_ridge_hearth_1796570052238.jpg` (`87.39 kB`), compressed to `826 × 461` for production distribution.
- **Typography (`index.html`)**: Loaded via Google Fonts (`Cinzel`, `Plus Jakarta Sans`, `JetBrains Mono`) subject to their respective open font licences.

## 4. Scientific Models Referenced

Ember Hypsometer implements established educational physical equations alongside simplified gameplay mechanics:

- **Antoine Equation (Water Vapor Pressure)** — Standard empirical constants `A = 8.07131`, `B = 1730.63`, `C = 233.426` (`T` in °C, `P` in mmHg converted to kPa via `× 0.133322`).
- **International Standard Atmosphere (ISA) Barometric Elevation Formula** — Sea-level standard pressure `P₀ = 101.325 kPa`, standard tropospheric lapse approximation `h = 44330 × [1 - (P / 101.325)^0.190263]`.

> **Educational Disclaimer**: Ember Hypsometer is a game and educational physics simulation, **not** a calibrated or certified scientific instrument.

## 5. Project Licensing Status

- **Current Repository State**: **No `LICENSE` file currently exists in the repository root (`D:\EmberHypsometer-AG`).**
- Under default copyright law, all rights remain reserved by the repository author/owner until a licence file is explicitly approved and committed.
- **Suggested Open-Source Options (Pending Owner Approval)**:
  - **MIT License**: Permissive open-source licence allowing broad educational and portfolio reuse with attribution and without warranty.
  - **Apache License 2.0**: Permissive licence with explicit patent grant and notice preservation.
  - **GPL-3.0**: Copyleft option if derivative works must remain open source under identical terms.

A formal `LICENSE` file has intentionally **not** been added automatically without the repository owner's explicit approval.
