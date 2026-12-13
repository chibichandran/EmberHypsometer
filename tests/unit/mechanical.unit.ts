import assert from 'node:assert/strict';
import {
  DEFAULT_MECHANICAL_CONFIG,
  FROZEN_TRANSMISSION_CONFIG,
  INITIAL_LUBRICANT_CHARGES,
} from '../../src/mechanics/MechanicalConfiguration';
import { MechanicalRuntimeContext, MechanicalSimulation } from '../../src/mechanics/MechanicalSimulation';

const L1_CTX: MechanicalRuntimeContext = {
  windIntensityPct: 0,
  gustActive: false,
  windShieldPositionPct: 100,
  ambientTemperatureC: 25,
  furnaceTempC: 900,
  furnaceLit: true,
  furnaceOverheating: false,
  effectiveAirflowPct: 70,
  trackMountainWindChallenge: false,
};

const L2_CTX: MechanicalRuntimeContext = {
  windIntensityPct: 45,
  gustActive: false,
  windShieldPositionPct: 90,
  ambientTemperatureC: -10,
  furnaceTempC: 900,
  furnaceLit: true,
  furnaceOverheating: false,
  effectiveAirflowPct: 70,
  trackMountainWindChallenge: false,
};

// 1. Level 1 Mechanical Puzzle (12T -> 24T -> 36T => ~20 RPM CW, ~29.16 torque units)
const sim1 = new MechanicalSimulation(DEFAULT_MECHANICAL_CONFIG);
sim1.placeGear('mid-primary', 'gear-medium-1'); // 24T

assert.equal(sim1.startDrive().ok, true);
assert.equal(sim1.engageTransmission().ok, true);
for (let i = 0; i < 120; i += 1) {
  sim1.step(0.1, L1_CTX);
}
const snap1 = sim1.getSnapshot();
assert.ok(Math.abs(snap1.outputRpmMagnitude - 20.0) < 0.05, `Expected ~20 RPM, got ${snap1.outputRpmMagnitude}`);
assert.equal(snap1.outputDirection, 'cw');
assert.ok(Math.abs(snap1.outputTorqueUnits - 29.16) < 0.1, `Expected ~29.16 torque, got ${snap1.outputTorqueUnits}`);
assert.equal(snap1.puzzleRequirements.puzzleSolved, true);
assert.ok(snap1.outputRpmMagnitude * snap1.outputTorqueUnits <= snap1.inputRpm * snap1.inputTorqueUnits + 1e-6);

// Empty / missing driver / disconnected rejection
const simInvalid = new MechanicalSimulation(DEFAULT_MECHANICAL_CONFIG);
simInvalid.removeGear('input-shaft');
simInvalid.placeGear('mid-primary', 'gear-medium-1');
assert.equal(simInvalid.engageTransmission().ok, false);

// 2. Level 2 Compound Transmission (24T -> 36T | 24T -> 60T => ~16 RPM CW, ~36.45 torque)
const sim2 = new MechanicalSimulation(FROZEN_TRANSMISSION_CONFIG);
sim2.removeGear('l2-input-shaft');
sim2.removeGear('l2-output-shaft');
assert.equal(sim2.placeGear('l2-input-shaft', 'l2-gear-24-1').ok, true);
assert.equal(sim2.placeGear('l2-compound-front', 'l2-gear-36-1').ok, true);
assert.equal(sim2.placeGear('l2-compound-rear', 'l2-gear-24-2').ok, true);
assert.equal(sim2.placeGear('l2-output-shaft', 'l2-gear-60-1').ok, true);

assert.equal(sim2.startDrive().ok, true);
assert.equal(sim2.engageTransmission().ok, true);
for (let i = 0; i < 160; i += 1) {
  sim2.step(0.1, L2_CTX);
}
const snap2 = sim2.getSnapshot();
assert.ok(Math.abs(snap2.outputRpmMagnitude - 16.0) < 0.05, `Expected ~16 RPM, got ${snap2.outputRpmMagnitude}`);
assert.equal(snap2.outputDirection, 'cw');
assert.ok(Math.abs(snap2.outputTorqueUnits - 36.45) < 0.1, `Expected ~36.45 torque, got ${snap2.outputTorqueUnits}`);
assert.equal(snap2.hasFunctionalCompoundShaft, true);
assert.equal(snap2.advancedPuzzleRequirements?.puzzleSolved, true);
assert.ok(snap2.outputRpmMagnitude * snap2.outputTorqueUnits <= snap2.inputRpm * snap2.inputTorqueUnits + 1e-6);

// Invalid configuration cannot solve Level 2 compound puzzle
const sim2Bad = new MechanicalSimulation(FROZEN_TRANSMISSION_CONFIG);
sim2Bad.removeGear('l2-input-shaft');
sim2Bad.removeGear('l2-output-shaft');
sim2Bad.placeGear('l2-input-shaft', 'l2-gear-12-2');
sim2Bad.placeGear('l2-output-shaft', 'l2-gear-18-1');
assert.equal(sim2Bad.getSnapshot().advancedPuzzleRequirements?.puzzleSolved ?? false, false);

// Lubricant conservation (5 -> 4 charges on valid application, stops cleanly at 0)
assert.equal(sim2.getSnapshot().maintenance.lubricantRemaining, INITIAL_LUBRICANT_CHARGES);
const inspectRes = sim2.inspectEquipmentCondition();
assert.equal(inspectRes.ok, true);
const lube1 = sim2.applyLubricant();
assert.equal(lube1.ok, true);
assert.equal(sim2.getSnapshot().maintenance.lubricantRemaining, INITIAL_LUBRICANT_CHARGES - 1);

for (let i = 0; i < 4; i += 1) {
  assert.equal(sim2.applyLubricant().ok, true);
}
assert.equal(sim2.getSnapshot().maintenance.lubricantRemaining, 0);
assert.equal(sim2.applyLubricant().ok, false); // Exhausted lubricant rejected cleanly

console.log('UNIT_MECHANICAL_AND_MAINTENANCE_OK');
