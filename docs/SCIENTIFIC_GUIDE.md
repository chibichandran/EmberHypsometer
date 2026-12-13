# Ember Hypsometer — Scientific & Engineering Guide

> **Educational Scope Disclaimer**: Ember Hypsometer is an educational game and physics simulation designed around established thermodynamic, fluid, mechanical, and atmospheric equations combined with simplified gameplay abstractions. It is **not** a calibrated or certified scientific instrument.

---

## 1. Thermodynamics & Furnace Heat Transfer (`src/heat/`)

### Combustion & Energy Balance
Fuel energy released by charcoal depends on the loaded hopper ratio `fuelRatio = clamp(fuel / capacity, 0, 1)` and combustion efficiency `η_comb` determined by effective airflow:

```text
effectiveAirflowPct = generatedAirflowPct × (draftOpeningPct / 100)
fuelFactor          = 0.84 + 0.28 × clamp(fuelRatio, 0, 1)
heatGain            = (baseHeatGenerationCPerSec × fuelFactor × combustionEfficiency + ignitionBoost) × thermalEfficiency
heatLoss            = max(0, T - ambientTemperatureC) × activeCoolingCoefficient × flueCoolingMultiplier × environmentalHeatLossMultiplier
T_next              = clamp(T + (heatGain - heatLoss) × dt, ambientTemperatureC, 1200)
```

When unlit (`!isBurning`) or exhausted (`fuelRatio <= 0`), `heatGain = 0` regardless of airflow; only passive cooling toward ambient applies (`25°C` in Foothill Forge, `-10°C` in High Ridge Hearth).

### Thermal Equilibrium Summary
- **Steady Optimal Target (`60–80%` effective airflow)**: Yields `1.25×` combustion efficiency at only `1.15×` charcoal burn rate (`heat/charcoal index ≈ 1.087`), reaching `~850–950°C` steadily without overheating (`> 1000°C`).
- **Over-Bellows (`90–100%` airflow)**: Wastes up to `1.85×` charcoal burn multiplier (`index ≈ 0.84–0.87`) and risks `> 1000°C` overheating.

---

## 2. Airflow & Draft Dynamics (`src/heat/`, `src/environment/`)

- **Passive Chimney Draft Baseline**: `40%` airflow (`1.00×` efficiency, `1.00×` burn). Unpumped airflow decays back toward `40%` at `3.0%/s`.
- **Manual Bellows**: Adds `+12%` per pump cycle (`0.18s` compression + `0.42s` expansion, `0.6s` cooldown); replaced by automated crank strokes when coupled to a valid running gear train.
- **Draft Shutter**: Scales generated pressure linearly between `0%` and `100%`, letting the player throttle peak furnace heat without wasting fuel.
- **Wind Shield Exposure (Level 2)**: High Ridge Hearth experiences sub-zero alpine gusts (`1.25×–1.40×` heat loss). Closing the Furnace Wind Shield up to `85%` occlusion (`15%` mandatory ventilation floor) cuts convective cooling so `≥ 75%` shield positioning stabilizes high-altitude boiling.

---

## 3. Mechanical Engineering (`src/mechanics/`)

Gear transmissions use a fixed gear pitch module `m = 2.5 px/tooth` (`pitchRadius = (teeth × 2.5) / 2`), deterministic mesh checking, and strict mechanical power conservation (`P_out ≤ P_in`):

```text
stageRatio_i        = drivenTeeth / driverTeeth
compoundRatio       = ∏ stageRatio_i
totalEfficiency     = (0.90)^(meshCount)
outputRpm           = inputRpm × ∏ (-driverTeeth_i / drivenTeeth_i)
outputTorqueUnits   = inputTorqueUnits × compoundRatio × totalEfficiency × branchPowerShare
```

### Worked Example A — Level 1 (`12T → 24T → 36T`)
- **Input Drive**: `60 RPM CW`, `12` simulated torque units.
- **Mesh Count**: `2` (`η = 0.90² = 0.81`).
- **Direction**: Two inversions (`CW → CCW → CW`) restore **Clockwise (`+`)** output rotation.
- **Output Speed**: `60 × (12/24) × (24/36) = +20.0 RPM CW`.
- **Output Torque**: `12 × (36/12) × 0.81 = 29.16` simulated torque units.

### Worked Example B — Level 2 Coaxial Compound (`24T → 36T | 24T → 60T`)
- **Stage 1 (`24T → 36T`)**: Ratio `1.50:1` (`40.0 RPM CCW`).
- **Coaxial Countershaft**: Coaxial front/rear gears rotate locked at identical angular velocity (`40.0 RPM CCW`) without slip.
- **Stage 2 (`24T → 60T`)**: Ratio `2.50:1` (`16.0 RPM CW`), compound ratio `3.75:1`.
- **Efficiency (`2` meshes)**: `0.90² = 81.0%`.
- **Output Torque**: `12 × 3.75 × 0.81 = 36.45` simulated torque units (`P_out = ω × τ = (16 × 2π/60) × 36.45 ≈ 61.07 W_sim ≤ P_in ≈ 75.40 W_sim`).

*Gameplay Simplification Note*: Stress, gear tooth inertia, cold grease drag (`−10°C`), and discrete 5-charge lubrication are modeled deterministically in simulated torque/stress units rather than finite-element gear tooth mechanics.

---

## 4. Atmospheric Science & Hypsometry (`src/barometric/`, `src/elevation/`)

### Principle of the Hypsometer
Water boils when its saturation vapor pressure equals the surrounding vented atmospheric pressure. Because air density and ambient barometric pressure decrease smoothly with altitude, measuring the equilibrium boiling temperature `T_bp` of pure water allows atmospheric pressure `P` — and therefore elevation `h` — to be inferred without fragile mercury barometers on mountain expeditions.

### Equation 1 — Antoine Vapor Pressure (`BoilingPointModel.ts`)
For liquid water between `1°C` and `100°C`:

```text
log10(P_mmHg) = A - B / (C + T_C)
P_mmHg        = 10^(8.07131 - 1730.63 / (233.426 + T_C))
P_kPa         = P_mmHg × 0.133322
```

| Constant / Parameter | Value | Physical Role |
| :--- | :--- | :--- |
| `ANTOINE_A` | `8.07131` | Empirical vapor-pressure intercept constant for water |
| `ANTOINE_B` | `1730.63` | Enthalpy-of-vaporization slope parameter (°C) |
| `ANTOINE_C` | `233.426` | Kelvin-shift offset parameter (°C) |
| `MMHG_TO_KPA` | `0.133322` | Conversion factor from mmHg to kPa (`KPA_TO_MMHG = 7.500616827`) |

### Equation 2 — International Standard Atmosphere (ISA) Elevation (`ElevationCalculator.ts`)
```text
h = 44330 × [1 - (P_kPa / 101.325)^0.190263]
```
where `P₀ = 101.325 kPa` is standard sea-level pressure.

### Reference Elevation Worked Benchmarks

| Site / Case | Ambient Pressure (`P_kPa`) | Antoine Boiling Point (`T_bp`) | ISA Reference Elevation (`h`) |
| :--- | :--- | :--- | :--- |
| Standard Sea Level | `101.325 kPa` | `99.997°C` (~`100.0°C`) | `0.00 m` |
| **Foothill Forge (Level 1)** | `93.65 kPa` | `97.8137°C` | **`659.41 m`** |
| **High Ridge Hearth (Level 2)** | `70.10 kPa` | `90.0263°C` | **`3000.90 m`** |
| Mid-troposphere Check (`80 kPa`) | `80.00 kPa` | `93.50°C` | `1949.0 m` |
| High-altitude Check (`60 kPa`) | `60.00 kPa` | `85.94°C` | `4206.0 m` |

### Atmospheric & Water Conservation Rules
- Barometric tubes vent to ambient outside air; bellows pressure and external wind gusts do **not** pressurize the boiling columns.
- **Model Limitations**: Real-world barometric altimetry fluctuates with local synoptic weather systems (`±100–300 m` drift without local sea-level pressure correction), humid air lapse variations, and water mineral impurities — all simplified out via the ISA clean-water assumption.

---

## 5. Instrument Calibration, Errors & Statistical Analysis (`src/hypsometer/`, `src/elevation/`)

### Sensor Error Model
Raw thermometer readings include systematic calibration bias (`offset_true`, `scale_true`), deterministic measurement noise (`±0.15°C` Level 1, `±0.20°C` Level 2), first-order thermal response lag (`3.0s` / `4.0s`), and in Level 2 an initial `−4.2°C` cold sensor drift requiring `6.0s` warmup before calibration locks cleanly:

```text
T_corrected = (T_raw - zeroOffsetC) / scaleFactor
```

Players calibrate against two certified reference standards (**Ice Point `0.0°C`** and **Standard Steam Point `100.0°C`**) within `±0.30°C` tolerance after `5.0s` (`Level 1`) or `7.0s` (`Level 2`) probe settling. Changing either adjustment screw invalidates prior verifications and downstream elevation submissions.

### Sample Statistics & Uncertainty Bounds (`UncertaintyCalculator.ts`)
Across three distinct boiling-tube observations (`T_A`, `T_B`, `T_C`):

- **Sample Mean**: `T_mean = (T_A + T_B + T_C) / 3`
- **Range**: `R = max(T_i) - min(T_i)`
- **Sample Standard Deviation**: `s = sqrt( Σ(T_i - T_mean)² / (N - 1) )`
- **Combined Uncertainty (`u_T`)**: Incorporates temperature dispersion and calibration uncertainty (`±u_T`), propagated nonlinearly through Antoine + ISA (`P(T_mean ± u_T)` -> `h_min`, `h_max`) with guaranteed monotonic sorting (`minElevationM ≤ estimatedElevationM ≤ maxElevationM`).
