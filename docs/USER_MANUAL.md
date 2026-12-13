# Ember Hypsometer — Complete User Manual (`v1.0.0`)

Welcome to **Ember Hypsometer**, a 2D medieval industrial scientific adventure where you operate blacksmith furnaces, balance bellows airflow, couple mechanical gear transmissions, boil vented water columns, calibrate a precision brass hypsometer, and calculate site elevations across two atmospheric altitudes.

---

## 1. Introduction

An apprentice artificer travels from a foothill workshop into an exposed mountain hearth to measure mountain elevation not by surveying rope, but through thermodynamics and atmospheric pressure—measuring how water boils at lower temperatures as air pressure drops with height.

---

## 2. System Requirements

- **Primary Platform**: Desktop or laptop computer with a physical keyboard and pointing device.
- **Supported Browsers**: Modern Chromium-based browsers (tested on `Chrome/152` WebView Chromium); standards-compliant HTML5 Canvas, Web Audio API, ES Modules, and `localStorage` required.
- **Display Resolution**: Logical `1280 × 720` (`16:9`) canvas scales cleanly up to `1920 × 1080` and shrinks gracefully for smaller inspection screens (`390 × 844` mobile screens support menu/UI review, though keyboard controls remain required for workshop movement).
- **Storage**: Browser `localStorage` enabled (~50–200 KB for profiles, settings, history, and save states).

---

## 3. Starting the Game

1. Open the hosted game URL (or run `npm run dev` / `npm run preview` locally).
2. Click anywhere on the Main Menu to unlock browser Web Audio playback cleanly.
3. Choose **New Game** for a fresh campaign (first-time players may watch the 4-scene **Cinematic Prologue** or press `Esc` / **Skip Intro**), or choose **Continue** to resume an existing save.

---

## 4. Main Menu Navigation

Use mouse clicks or **Arrow Up / Arrow Down / Tab / Enter**:

- **New Game**: Begins a new campaign at Level 1 (*Foothill Forge*). Prompts for confirmation if an active save or newer unsupported schema already exists.
- **Continue**: Resumes your active level and exact objective/system snapshot.
- **Level Selection**: Inspect Level 1 (*Foothill Forge*) and Level 2 (*High Ridge Hearth*) status, best scores, and replay unlocked stages.
- **Achievements (`X / 30`)**: Opens the interactive Achievement Gallery.
- **Analytics · Profile**: Opens the 8-section Performance Analytics Dashboard, customizable Player Profile, Gameplay History, Personal Records, and CSV Exports.
- **How to Play**: Quick in-game field reference.
- **Watch Intro**: Replays the 4-scene Cinematic Introduction at any time.
- **Settings**: Audio channels, Mute, Preview Audio, Graphics Quality, Reduced Motion, and Intro skipping preferences.
- **Credits / Exit**: Artificer's Colophon and clean session exit prompt.
- *Post-Campaign Buttons* (appear after completing both levels): **Final Results**, **Scientific Report**, and **Watch Ending**.

---

## 5. Keyboard Controls

| Key | Action |
| :--- | :--- |
| `A` / `Left Arrow` | Walk Left |
| `D` / `Right Arrow` | Walk Right |
| `W` / `Up Arrow` | Jump onto Storage / Workbench / Upper Platform |
| `E` | Collect charcoal or open/operate the focused Workstation |
| `Q` | Cycle between overlapping nearby Workstations |
| `Space` | Pump Bellows manually (`0.6s` cycle cooldown when not automated) |
| `Escape` | Close the topmost open panel/dialog, or toggle Pause during gameplay |
| `F3` | Toggle Collision & FPS Debug Overlay |

---

## 6. Player Movement

Move smoothly across the stone forge floor and jump (`W` / `Up Arrow`) onto raised timber platforms:
- **Foothill Forge**: Jump onto **Charcoal Storage** (`x = 372`), the central **Blacksmith Workbench** deck (reaching **Barometric Tubes**, **Pressure Gauge**, and **Hypsometer Instrument**), or stand on the right floor for **Coupled Gear Mechanism**.
- **High Ridge Hearth**: Jump left onto **Charcoal Storage** or right onto the upper **Mountain Weather Station** deck above the furnace and wind shield.

---

## 7. Workstation Interactions

Approach any station within range to display its **Equipment Information Panel** at the bottom of the screen. Press `Q` (or click `Switch (Q)`) when multiple interactive zones overlap, then press `E` to interact. Open station modals pause world traversal keys so typing/clicking inside panels never moves your character accidentally.

---

## 8. Furnace Management (Cinder Hearth)

1. Carry charcoal from **Charcoal Storage** (`+5` per `E` press, max `20` carry).
2. Open **Cinder Hearth** (`E`) -> click **Load Charcoal (+10 units)** (`max 40` hopper, min `2` units required to ignite).
3. Click **Ignite Furnace** and regulate airflow so hearth temperature climbs into the `850°C–950°C` operating band without overheating above `1000°C`.
4. Click **Extinguish Furnace** once your boiling measurements are safely recorded so you conserve charcoal!

---

## 9. Charcoal Management

Charcoal is strictly conserved across both levels (`100` units total in Level 1; `80` units total in Level 2):
- **Reserve wisely**: Never burn fuel indefinitely at `>80%` excessive airflow or leave the hearth lit when idle.
- **Efficiency**: Keeping effective airflow within `60–80%` yields peak heat output per charcoal unit.

---

## 10. Bellows and Airflow

- **Passive Draft Baseline**: `40%` (`Moderate` chimney draw).
- **Manual Bellows**: Press `Space` (`+12%` per stroke) or open **Bellows Assembly** (`E`) to pump manually and adjust the **Draft Shutter (`0–100%`)**.
- **Automated Airflow**: Once a valid mechanical gear transmission is engaged, the crank automatically pumps the bellows cleanly (manual `Space` pumps lock cleanly during automation).

---

## 11. Mechanical Gear Puzzles

Open **Coupled Gear Mechanism** (`E`):
- Select an empty shaft slot, choose an available gear (`12T` through `60T`), install it, toggle **Input Drive**, and **Engage Transmission**.
- **Level 1 (*The Broken Transmission*)**: Connect `Input -> Mid -> Output` without overlaps, rotate **Clockwise (`CW`)**, produce `15–30 RPM` and `≥ 20` torque units, and sustain `10s`.
- **Level 2 (*The Frozen Transmission* & *Against the Mountain Wind*)**: Build a multi-stage **coaxial compound** gear train (`15–25 RPM CW`, `≥ 25` torque units), sustain `15s`, and keep automated drive stable during `30s` alpine gusts while guarding stress levels.

> **Spoiler Section — Verified Valid Gear Layouts**
> <details>
> <summary>Click to reveal verified valid gear configurations for Level 1 and Level 2</summary>
>
> - **Level 1**: `12T (Input)` → `24T (Mid Primary / Mid Compound)` → `36T (Output)` → **`20.0 RPM CW`**, `29.16` torque units (`81%` efficiency).
> - **Level 2**: `24T (Input)` → `36T (Counter Front)` / coaxial `24T (Counter Rear)` → `60T (Output)` → **`16.0 RPM CW`**, `36.45` torque units (`81%` efficiency). (Or `12T → 48T | 48T → 36T` for `20.0 RPM CW`, `29.16` torque units.)
>
> </details>

---

## 12. Barometric Tube Experiments

Open **Barometric Tubes** (`E`):
1. Ensure Cinder Hearth heat is high enough (`~850°C–950°C`; in Level 2, set **Wind Shield `≥ 75%`** first).
2. Open the **Heat Control Valves** (`0–100%`) on **Tube A**, **Tube B**, and **Tube C** so water heats to local boiling equilibrium.
3. Wait for all 3 tubes to boil simultaneously for the consecutive hold (`15s` in Level 1, `20s` in Level 2), then click **Record Reading** on each boiling tube (`±1.0°C` accuracy).
4. Monitor water levels (`+100 mL Refill` from reservoir when needed, never let heated tubes boil completely dry; close valves once recorded). Inspect the **Pressure Gauge** (`E`) to confirm manifold readiness.

---

## 13. Hypsometer Calibration

Open **Hypsometer Instrument** (`E`):
1. In **Level 2**, allow `6.0s` for the cold-sensor warmup before trusting initial drifted readings (`-4.2°C` cold drift clears automatically after warmup).
2. Connect probe to **Ref A (`0.0°C`)**, adjust **Zero-Point Offset** until corrected error is within `±0.30°C`, wait for probe stability (`5.0s` L1 / `7.0s` L2), and click **Verify Ref A**.
3. Connect probe to **Ref B (`100.0°C`)**, tune **Scale Correction Factor** (and fine offset if needed) until both points verify within `±0.30°C`, then click **Confirm Two-Point Calibration**.
4. Switch probe across **Tube A**, **Tube B**, and **Tube C**, hold until stable, click **Record Tube Reading** for all three, and click **Complete Analysis**.

> **Spoiler Section — Calibration Hints**
> <details>
> <summary>Click to reveal baseline un-calibrated Level 1 and Level 2 instrument offsets</summary>
>
> - **Level 1 Calibration**: `offset ≈ -2.50°C`, `scale ≈ 0.985×` (nominal raw `+2.5°C` / `1.015`).
> - **Level 2 Calibration** (after `6s` warmup): `offset ≈ -3.50°C`, `scale ≈ 0.976×` (nominal warm `+3.5°C` / `1.025`).
>
> </details>

---

## 14. Elevation Calculations

Open **Blacksmith Workbench** (`E`) and step through **Stages A–F**:
- **Stage A**: Import validated Hypsometer readings.
- **Stage B**: Review mean boiling point `T_mean` and uncertainty `±u_T`.
- **Stage C**: Compute atmospheric pressure `P_kPa` using the Antoine vapor pressure formula.
- **Stage D**: Compute estimated site elevation `h` (metres) using the Standard Atmosphere equation.
- **Stage E**: Propagate elevation uncertainty interval `[h_min, h_max]`.
- **Stage F**: Submit the scientific calculation to unlock the site's validated reference comparison, observation journal entry, and Pressure Gauge calibrated readout.

---

## 15. Level 1 Progression (*Foothill Forge*)

Level 1 guides you through **50 sequential objectives** across Phases 06–12 culminating in **The Forge Master's Trial**. Score `≥ 70` / `100` for `2★ Skilled Artificer` or `≥ 90` for `3★ Master Artificer`.

---

## 16. Level 2 Progression (*High Ridge Hearth*)

Unlocked upon completing Level 1. Features **60 objectives** across sub-zero wind exposure (`-10°C`), **Mountain Weather Station**, **Furnace Wind Shield**, coaxial compound gears, discrete lubrication maintenance, cold sensor drift, comparative Foothill vs High Ridge analysis, and **The Summit Master's Trial** (`3★ Summit Master` at `90–100` pts).

---

## 17. Mountain Weather Management

At **Mountain Weather Station** (`E`) and **Furnace Wind Shield** (`E`) on Level 2:
- Watch live wind speed, direction, and periodic alpine gusts (`nominal` / `advisory` / `warning`).
- Raise the **Wind Shield** (`0–100%`, max `85%` airflow shielding while maintaining `15%` safe ventilation) to reduce heat loss during ignition and boiling (`≥ 75%` required for Phase 15 boiling trial).

---

## 18. Equipment Maintenance

In **High Ridge Hearth**, mechanical stress rises from cold grease drag, gusts, and load. Open **Equipment Maintenance** inside the Gear panel:
- Inspect equipment condition regularly (`Normal`, `Under Load`, `High Stress`, `Critical`, `Jammed`).
- Apply one of your **5 discrete Lubricant charges** to cut drag/stress before hitting `Critical` or `Jammed`.
- If jammed, **Stop Input Drive** first, then click **Clear Jam**.

---

## 19. Final Scientific Trials

- **Level 1 (*Forge Master's Trial*)**: Section V inside Blacksmith Workbench verifies 8 readiness gates before locking your score, stars, and High Ridge Hearth unlock.
- **Level 2 (*Summit Master's Trial*)**: Verifies 5 multi-stage mastery pillars (Mechanical, Environmental, Scientific Precision, Mountain Elevation, Final Scientific Report) across 14 record gates without forcing the furnace to remain hot after valid experimental submission.

---

## 20. Achievements

Track **30 permanent achievements** across **7 categories** (*Exploration*, *Thermal Mastery*, *Mechanical Mastery*, *Scientific Mastery*, *Resource Management*, *Progression*, *Exceptional Performance*) and **5 designed rarities** (*Common* through *Legendary*). Non-intrusive queued unlock banners respect Reduced Motion and Mute settings.

---

## 21. Performance Analytics

Access **Analytics · Profile** from the Main Menu to explore **8 analytical sections** and **12 responsive SVG charts** with hover tooltips, empty-data guards, toggleable tabular data alternatives, rule-based feedback messages, multi-facet filtering (`Level`, `Date`, `Accuracy`, `Sort`), and `Reset Filters`.

---

## 22. Player Profiles

Customize your display name on **01. Player Overview**. Your profile tracks creation timestamp and cleanly separates **Lifetime Statistics**, **Current Playthrough Metrics**, and **Personal Best Records**. Resetting a current run or replaying a level never erases lifetime totals or permanent unlocks.

---

## 23. Personal Records

Review **12 Personal Best benchmarks** (highest Level 1/2/combined scores, fastest valid Level 1/2 times, lowest elevation error, lowest charcoal & water per valid configuration, best mechanical stability, highest scientific accuracy, highest stars, highest mastery title).

---

## 24. CSV Exports

Inside **Performance Analytics** (`01`, `03`, `06`, `07`, `08`) and **Achievement Gallery**, export real recorded data cleanly with units and spreadsheet formula-injection protection:
- **Gameplay History CSV**
- **Scientific Experiments CSV**
- **Achievements CSV**
- **Personal Records CSV**

---

## 25. Scientific Reports

Upon finishing both levels (or via **Final Scientific Report** / **Print Summary**), view or print (`Ctrl+P`) a monochrome-friendly field monograph comparing Foothill Forge and High Ridge Hearth boiling temperatures, atmospheric pressures, elevations, and combined mastery awards.

---

## 26. Graphics Settings

Choose **Low**, **Medium**, or **High** graphics quality in **Settings** (`SETTINGS_SCHEMA_VERSION = 3`) plus **Reduced Motion**. Presets scale visual particles, embers, snow, light shafts, and heat shimmer without altering simulation math or scoring.

---

## 27. Audio Settings

Control **Master**, **Music**, **Ambient**, and **SFX** sliders independently, toggle **Mute All**, test audio output with **Preview Audio**, or click **Restore Defaults**. Settings persist across browser reloads.

---

## 28. Save and Continue Functionality

Progress auto-saves in browser `localStorage` (`schemaVersion: 5`, backward-compatible migration from earlier schema versions). Future unsupported save versions trigger a preservation prompt instead of silent overwrite. Clicking **Reset All Player Data** requires explicit confirmation.

---

## 29. Troubleshooting

- **No sound on first load**: Browsers block Web Audio until a user click/keypress; click any menu button or use **Settings -> Preview Audio**.
- **"Storage warning" banner**: Ensure private/incognito browsing hasn't exhausted or blocked `localStorage`.
- **Pressing `E` opens the wrong overlapping station**: Press `Q` (or click `Switch (Q)`) to cycle nearby stations before pressing `E`.
- **Hypsometer verification fails in Level 2**: Wait `6.0s` for cold sensor drift warmup to settle, re-verify `0.0°C` and `100.0°C` within `±0.30°C`, and avoid nudging calibration screws afterward.

---

## 30. Frequently Asked Questions

- **Can I replay Level 1 after finishing the campaign?** Yes. Replaying from **Level Selection** preserves all unlocked achievements, lifetime stats, history, and personal best scores.
- **Why isn't my `localhost` save showing up on GitHub Pages?** Browser `localStorage` is isolated per domain/origin; local saves stay in your local origin while hosted builds keep their own origin storage.
- **Do graphics presets change my scientific readings?** Never. Graphics quality strictly governs decorative canvas rendering particles and lighting passes.
