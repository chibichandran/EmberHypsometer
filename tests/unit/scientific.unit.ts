import assert from 'node:assert/strict';
import {
  ANTOINE_A,
  ANTOINE_B,
  ANTOINE_C,
  BoilingPointModel,
  KPA_TO_MMHG,
  MMHG_TO_KPA,
  calculateVaporPressureKpa,
  calculateVaporPressureMmHg,
} from '../../src/barometric/BoilingPointModel';
import { BarometricSimulation } from '../../src/barometric/BarometricSimulation';
import { AtmosphericPressureCalculator } from '../../src/elevation/AtmosphericPressureCalculator';
import {
  ElevationCalculator,
  calculateElevationFromPressureKpa,
  calculateReferenceElevationFromPressure,
} from '../../src/elevation/ElevationCalculator';
import { ElevationAccuracyEvaluator } from '../../src/elevation/ElevationAccuracyEvaluator';
import { DEFAULT_ELEVATION_CONFIG } from '../../src/elevation/ElevationConfiguration';
import { HIGH_RIDGE_SCIENTIFIC_PROFILE } from '../../src/elevation/LevelScientificConfiguration';
import { UncertaintyCalculator } from '../../src/elevation/UncertaintyCalculator';
import { HypsometerInstrument } from '../../src/hypsometer/HypsometerInstrument';

// 1. Antoine & Standard Atmosphere Mathematical Reference Checks
const antoineModel = new BoilingPointModel();
const atmCalc = new AtmosphericPressureCalculator();
const elevCalc = new ElevationCalculator();
const uncCalc = new UncertaintyCalculator();

const refCases = [
  { pKpa: 101.325, approxT: 100.0, approxH: 0.0, tolT: 0.1, tolH: 1.0 },
  { pKpa: 93.65, approxT: 97.8137, approxH: 659.41, tolT: 0.02, tolH: 1.0 },
  { pKpa: 90.0, approxT: 96.71, approxH: 988.5, tolT: 0.1, tolH: 5.0 },
  { pKpa: 80.0, approxT: 93.5, approxH: 1949.0, tolT: 0.1, tolH: 10.0 },
  { pKpa: 70.1, approxT: 90.0263, approxH: 3000.9, tolT: 0.02, tolH: 1.0 },
  { pKpa: 70.0, approxT: 89.95, approxH: 3011.0, tolT: 0.1, tolH: 10.0 },
  { pKpa: 60.0, approxT: 85.94, approxH: 4206.0, tolT: 0.1, tolH: 15.0 },
];

for (const c of refCases) {
  const expectedT = ANTOINE_B / (ANTOINE_A - Math.log10(c.pKpa * KPA_TO_MMHG)) - ANTOINE_C;
  const computedT = antoineModel.calculateBoilingPointC(c.pKpa);
  assert.ok(Math.abs(computedT - expectedT) < 1e-9, `Exact Antoine check failed at ${c.pKpa} kPa`);
  assert.ok(Math.abs(computedT - c.approxT) < c.tolT, `Sanity check failed at ${c.pKpa} kPa`);

  // Round-trip T -> P -> T
  const pOutcome = atmCalc.calculateFromBoilingTemp(computedT);
  assert.equal(pOutcome.ok, true);
  assert.ok(pOutcome.pressureKpa !== null);
  assert.ok(Math.abs(pOutcome.pressureKpa - c.pKpa) < 0.01, `Round-trip pressure drift at ${c.pKpa}`);

  // Standard Atmosphere elevation
  const expectedH = 44330 * (1 - Math.pow(c.pKpa / 101.325, 0.190263));
  const hOutcome = elevCalc.calculateFromPressure(c.pKpa);
  assert.equal(hOutcome.ok, true);
  assert.ok(hOutcome.elevationM !== null);
  assert.ok(Math.abs(hOutcome.elevationM - expectedH) < 1e-6);
  assert.ok(Math.abs(hOutcome.elevationM - c.approxH) < c.tolH);
  assert.ok(Math.abs(calculateElevationFromPressureKpa(c.pKpa) - expectedH) < 1e-9);
}

// Unit conversions (kPa <-> mmHg)
const roundMmHg = calculateVaporPressureMmHg(100) * MMHG_TO_KPA;
assert.ok(Math.abs(calculateVaporPressureKpa(100) - roundMmHg) < 1e-12);

// Uncertainty propagation & sorting (minElevationM <= maxElevationM)
const uncRes = uncCalc.evaluate({
  meanTempC: 90.0263,
  uncertaintyC: 0.15,
  estimatedElevationM: 3000.9,
});
assert.equal(uncRes.ok, true);
assert.ok(uncRes.result !== null);
assert.ok(uncRes.result.minElevationM < uncRes.result.maxElevationM);
assert.ok(uncRes.result.approximateUncertaintyM > 0);

// Invalid input rejection & safety
assert.equal(atmCalc.calculateFromBoilingTemp(Number.NaN).ok, false);
assert.equal(atmCalc.calculateFromBoilingTemp(Number.POSITIVE_INFINITY).ok, false);
assert.equal(atmCalc.calculateFromBoilingTemp(-10).ok, false);
assert.equal(atmCalc.calculateFromBoilingTemp(135).ok, false);

assert.equal(elevCalc.calculateFromPressure(Number.NaN).ok, false);
assert.equal(elevCalc.calculateFromPressure(0).ok, false);
assert.equal(elevCalc.calculateFromPressure(-80).ok, false);
assert.equal(elevCalc.calculateFromPressure(Number.POSITIVE_INFINITY).ok, false);
assert.equal(calculateReferenceElevationFromPressure(-10), 0);
assert.equal(calculateReferenceElevationFromPressure(Number.NaN), 0);

assert.equal(
  uncCalc.evaluate({ meanTempC: 97.8, uncertaintyC: -0.1, estimatedElevationM: 659 }).ok,
  false,
);
assert.equal(
  uncCalc.evaluate({ meanTempC: Number.NaN, uncertaintyC: 0.1, estimatedElevationM: 659 }).ok,
  false,
);

// Accuracy tiers for Level 1 & Level 2
const l1Evaluator = new ElevationAccuracyEvaluator(DEFAULT_ELEVATION_CONFIG);
const l1Eval = l1Evaluator.evaluate(680, 93.65);
assert.equal(l1Eval.category, 'excellent');
assert.equal(l1Eval.passed, true);
const l2Evaluator = new ElevationAccuracyEvaluator(HIGH_RIDGE_SCIENTIFIC_PROFILE.elevationConfig);
const l2Reject = l2Evaluator.evaluate(2700, 70.1);
assert.equal(l2Reject.category, 'recalibration_required');
assert.equal(l2Reject.passed, false);

// 2. Hypsometer Two-Point Calibration, Invalidation, Cold Drift & Reset Regression
const baroStub = new BarometricSimulation().getSnapshot();
const hyp1 = new HypsometerInstrument();
assert.equal(hyp1.confirmCalibration().ok, false); // Cannot confirm without verifying both refs

// Verify Ref A (0.0 C) and Ref B (100.0 C) accurately for Level 1 (+2.5C, scale 1.015)
hyp1.adjustZeroPoint(2.5);
hyp1.adjustScaleFactor(1.015);
hyp1.selectSource('ref-a');
for (let i = 0; i < 40; i += 1) hyp1.step(0.1, baroStub);
assert.equal(hyp1.verifyReference('ref-a').ok, true);
hyp1.selectSource('ref-b');
for (let i = 0; i < 40; i += 1) hyp1.step(0.1, baroStub);
assert.equal(hyp1.verifyReference('ref-b').ok, true);
assert.equal(hyp1.confirmCalibration().ok, true);

// Moving screw after confirmation invalidates calibration cleanly
hyp1.adjustZeroPoint(6.0);
assert.equal(hyp1.getSnapshot().calibrationConfirmed, false);

// Reset clears measurements & calibration
hyp1.reset();
assert.equal(hyp1.getSnapshot().calibrationConfirmed, false);
assert.equal(hyp1.getSnapshot().recordedCount, 0);

// Level 2 Cold Sensor Drift: calibration blocked before warmup
const hyp2 = new HypsometerInstrument(HIGH_RIDGE_SCIENTIFIC_PROFILE.hypsometerConfig, {
  coldDriftConfig: HIGH_RIDGE_SCIENTIFIC_PROFILE.coldSensorDrift,
  hideReferenceValues: true,
  isHighAltitude: true,
});
assert.equal(hyp2.getSnapshot().coldDrift.enabled, true);
assert.equal(hyp2.getSnapshot().coldDrift.isStabilized, false);
hyp2.adjustZeroPoint(3.5);
hyp2.adjustScaleFactor(1.025);
hyp2.selectSource('ref-a');
for (let i = 0; i < 40; i += 1) hyp2.step(0.1, baroStub);
assert.equal(hyp2.verifyReference('ref-a').ok, false); // Rejected before spirit-lamp warmup

// Warmup completes cold drift stabilization -> calibration succeeds
hyp2.startStabilization();
for (let i = 0; i < 70; i += 1) hyp2.step(0.1, baroStub);
assert.equal(hyp2.getSnapshot().coldDrift.isStabilized, true);
hyp2.selectSource('ref-a');
for (let i = 0; i < 50; i += 1) hyp2.step(0.1, baroStub);
assert.equal(hyp2.verifyReference('ref-a').ok, true);
hyp2.selectSource('ref-b');
for (let i = 0; i < 50; i += 1) hyp2.step(0.1, baroStub);
assert.equal(hyp2.verifyReference('ref-b').ok, true);
assert.equal(hyp2.confirmCalibration().ok, true);

console.log('UNIT_SCIENTIFIC_AND_HYPSOMETER_OK');
