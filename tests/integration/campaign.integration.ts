import assert from 'node:assert/strict';
import { HeatSystem } from '../../src/heat/HeatSystem';
import { LEVEL_1_ID, LEVEL_2_ID } from '../../src/progression/LevelProgressionManager';
import {
  CollisionSystem,
  DEFAULT_FORGE_SPAWN,
  HIGH_RIDGE_SPAWN,
  createForgeCollisionManager,
} from '../../src/physics/CollisionSystem';
import { PlayerEntity } from '../../src/objects/PlayerEntity';
import { AnalyticsFilterController, createDefaultAnalyticsFilterState } from '../../src/analytics/AnalyticsFilterController';
import { FOOTHILL_FORGE_RESOURCES, HIGH_RIDGE_HEARTH_RESOURCES } from '../../src/levels/LevelResourceConfiguration';

// Isolated in-memory localStorage for deterministic integration test
const memStore = new Map<string, string>();
(globalThis as unknown as { window: unknown }).window = {
  localStorage: {
    getItem: (k: string) => memStore.get(k) ?? null,
    setItem: (k: string, v: string) => { memStore.set(k, v); },
    removeItem: (k: string) => { memStore.delete(k); },
  },
};

const advanceUntil = (
  heat: HeatSystem,
  predicate: () => boolean,
  maxSeconds: number,
  stations: readonly string[],
  stepDt = 0.2,
  onTick?: () => void,
) => {
  const maxSteps = Math.round(maxSeconds / stepDt);
  for (let i = 0; i < maxSteps; i += 1) {
    if (predicate()) break;
    onTick?.();
    heat.step(stepDt, stations);
  }
};

const advanceSim = (
  heat: HeatSystem,
  seconds: number,
  stations: readonly string[],
  stepDt = 0.2,
  onTick?: () => void,
) => {
  const steps = Math.round(seconds / stepDt);
  for (let i = 0; i < steps; i += 1) {
    onTick?.();
    heat.step(stepDt, stations);
  }
};

// 0. Player movement, jump & collision sanity check via CollisionSystem
const collision = new CollisionSystem();
const player = new PlayerEntity(DEFAULT_FORGE_SPAWN.x, DEFAULT_FORGE_SPAWN.y, 'right');
player.vx = 180;
player.vy = -420;
const prevX = player.x;
const prevY = player.y;
const body = {
  x: player.x + player.vx * 0.05,
  y: player.y + player.vy * 0.05,
  vx: player.vx,
  vy: player.vy,
  width: player.width,
  height: player.height,
};
const resolved = collision.resolveStep(prevX, prevY, body, 0.05, true);
assert.ok(resolved.x > DEFAULT_FORGE_SPAWN.x);
assert.ok(resolved.y < DEFAULT_FORGE_SPAWN.y);

// Regression BUG-20-01: High Ridge Hearth player must walk unobstructed from spawn to Charcoal Storage (x=152)
const highRidgeCollision = new CollisionSystem(createForgeCollisionManager(LEVEL_2_ID));
let walkX = HIGH_RIDGE_SPAWN.x;
let walkY = HIGH_RIDGE_SPAWN.y;
for (let step = 0; step < 30; step += 1) {
  const res = highRidgeCollision.resolveStep(
    walkX,
    walkY,
    { x: walkX - 15, y: walkY, vx: -300, vy: 0, width: player.width, height: player.height },
    0.05,
    true,
  );
  walkX = res.x;
  walkY = res.y;
}
assert.ok(walkX <= 160, `High Ridge path to Charcoal Storage obstructed at x=${walkX}`);

// =====================================================================
// LEVEL 1 — FOOTHILL FORGE COMPLETE 50-OBJECTIVE PLAYTHROUGH
// =====================================================================
const hs = new HeatSystem();
assert.equal(hs.progression.isLevelUnlocked(LEVEL_2_ID), false);
assert.equal(hs.getElevationSnapshot().puzzleSolved, false);
assert.equal(hs.getElevationSnapshot().accuracyAssessment, null);
// Verify Forge Master's Trial cannot be bypassed on a fresh start
assert.equal(hs.submitForgeMastersTrial().ok, false);

// Objectives 1-7: Charcoal Storage -> Cinder Hearth -> Load -> Ignite -> 850C -> 10s hold
hs.evaluateObjectives(['charcoal-storage']);
const col1 = hs.collectCharcoal();
assert.ok(col1.collected > 0, `collectCharcoal failed: ${col1.message}`);
for (let i = 0; i < 6; i += 1) hs.collectCharcoal();
assert.ok(hs.getSnapshot().playerCharcoal <= hs.getSnapshot().playerCharcoalCapacity);

hs.evaluateObjectives(['cinder-hearth']);
for (let i = 0; i < 6; i += 1) hs.loadCharcoal();
assert.ok(hs.getSnapshot().furnaceFuel <= hs.getSnapshot().furnaceFuelCapacity);
const ign1 = hs.igniteFurnace();
assert.equal(ign1.ok, true, `L1 igniteFurnace: ${ign1.message}`);

// Reach 850C and hold 10s
advanceSim(hs, 35, ['cinder-hearth', 'bellows-assembly'], 0.2, () => {
  if (hs.getSnapshot().furnaceFuel < 10) {
    hs.collectCharcoal();
    hs.loadCharcoal();
  }
  if (hs.getSnapshot().effectiveAirflowPct < 70) {
    hs.pumpBellows();
  }
});
assert.ok(hs.getSnapshot().objectiveIndex >= 7, `Expected >=7, got ${hs.getSnapshot().objectiveIndex}`);

// Objectives 8-13: Bellows, Optimal Airflow, Draft Adjustment, Equilibrium Hold
hs.evaluateObjectives(['bellows-assembly']);
hs.markBellowsOperated();
hs.setDraftOpeningPct(85);
advanceSim(hs, 32, ['bellows-assembly', 'cinder-hearth'], 0.2, () => {
  const s = hs.getSnapshot();
  if (s.furnaceFuel < 8) {
    hs.collectCharcoal();
    hs.loadCharcoal();
  }
  if (s.temperatureC > 945) {
    hs.setDraftOpeningPct(55);
  } else if (s.temperatureC < 860) {
    hs.setDraftOpeningPct(90);
  }
  if (s.effectiveAirflowPct < 68) {
    hs.pumpBellows();
  }
});
assert.ok(hs.getSnapshot().objectiveIndex >= 13, `Expected >=13, got ${hs.getSnapshot().objectiveIndex}`);

// Objectives 14-21: Coupled Gear Mechanism (12T -> 24T -> 36T) & Auto-Bellows
hs.evaluateObjectives(['coupled-gear-mechanism']);
hs.markGearPanelInspected();
const pGear1 = hs.placeGear('mid-primary', 'gear-medium-1');
assert.equal(pGear1.ok, true, `L1 placeGear: ${pGear1.reason}`);
const sDrive1 = hs.startMechanicalDrive();
assert.equal(sDrive1.ok, true, `L1 startMechanicalDrive: ${sDrive1.reason}`);
const eTrans1 = hs.engageGearTransmission();
assert.equal(eTrans1.ok, true, `L1 engageGearTransmission: ${eTrans1.reason}`);
hs.setDraftOpeningPct(95);
advanceSim(hs, 42, ['coupled-gear-mechanism', 'cinder-hearth'], 0.2, () => {
  const s = hs.getSnapshot();
  if (s.furnaceFuel < 8) {
    hs.collectCharcoal();
    hs.loadCharcoal();
  }
  if (s.temperatureC > 945) {
    hs.setDraftOpeningPct(55);
  } else {
    hs.setDraftOpeningPct(95);
  }
});
assert.ok(hs.getSnapshot().objectiveIndex >= 21, `Expected >=21, got ${hs.getSnapshot().objectiveIndex}`);
assert.ok(Math.abs(hs.mechanics.getSnapshot().outputRpmMagnitude - 20.0) < 0.1);
assert.ok(Math.abs(hs.mechanics.getSnapshot().outputTorqueUnits - 29.16) < 0.1);

// Objectives 22-27: Barometric Tubes + Water Conservation (3750 mL)
hs.evaluateObjectives(['barometric-tubes']);
hs.markBarometricPanelInspected();
hs.setBarometricValve('tube-left', 100);
hs.setBarometricValve('tube-center', 100);
hs.setBarometricValve('tube-right', 100);
advanceUntil(
  hs,
  () => {
    const b = hs.getBarometricSnapshot();
    return b.allTubesBoiling && b.stableBoilingHoldSeconds >= b.stableBoilingHoldDurationSeconds;
  },
  180,
  ['barometric-tubes'],
  0.2,
  () => {
    const s = hs.getSnapshot();
    if (s.furnaceFuel < 10) {
      hs.collectCharcoal();
      hs.loadCharcoal();
    }
    for (const t of hs.getBarometricSnapshot().tubes) {
      if (t.waterMl < 90 && hs.getBarometricSnapshot().reservoirMl >= 100) {
        hs.refillBarometricTube(t.id);
      }
    }
  },
);
const baro1 = hs.getBarometricSnapshot();
assert.equal(baro1.allTubesBoiling, true, 'L1 tubes did not reach stable boiling within timeout');
const expectedWaterTotal1 = FOOTHILL_FORGE_RESOURCES.totalSystemWaterMl;
assert.equal(expectedWaterTotal1, 3750);
const actualWaterSum1 =
  baro1.reservoirMl +
  baro1.tubes.reduce((sum, t) => sum + t.waterMl, 0) +
  baro1.totalEvaporatedMl;
assert.ok(Math.abs(actualWaterSum1 - 3750) < 0.5, `L1 water conservation mismatch: ${actualWaterSum1}`);
const l1BaroA = hs.recordBarometricMeasurement('tube-left');
assert.equal(l1BaroA.ok, true, `L1 tube-left record failed: ${l1BaroA.reason}`);
const l1BaroB = hs.recordBarometricMeasurement('tube-center');
assert.equal(l1BaroB.ok, true, `L1 tube-center record failed: ${l1BaroB.reason}`);
const l1BaroC = hs.recordBarometricMeasurement('tube-right');
assert.equal(l1BaroC.ok, true, `L1 tube-right record failed: ${l1BaroC.reason}`);
assert.ok(hs.getSnapshot().objectiveIndex >= 27, `Expected >=27, got ${hs.getSnapshot().objectiveIndex}`);

// Objectives 28-36: Hypsometer Two-Point Calibration & Tube Measurements
hs.evaluateObjectives(['hypsometer-instrument']);
hs.markHypsometerPanelInspected();
hs.adjustHypsometerOffset(2.5);
hs.adjustHypsometerScale(1.015);
hs.selectHypsometerSource('ref-a');
advanceSim(hs, 4.0, ['hypsometer-instrument'], 0.2);
const refRes1 = hs.verifyHypsometerReference('ref-a');
assert.equal(refRes1.ok, true, `L1 ref-a failed: ${refRes1.reason}`);
hs.selectHypsometerSource('ref-b');
advanceSim(hs, 4.0, ['hypsometer-instrument'], 0.2);
const refRes2 = hs.verifyHypsometerReference('ref-b');
assert.equal(refRes2.ok, true, `L1 ref-b failed: ${refRes2.reason}`);
const calConf1 = hs.confirmHypsometerCalibration();
assert.equal(calConf1.ok, true, `L1 confirm cal failed: ${calConf1.reason}`);

for (const tubeSrc of ['tube-left', 'tube-center', 'tube-right'] as const) {
  hs.selectHypsometerSource(tubeSrc);
  advanceSim(hs, 9.0, ['hypsometer-instrument'], 0.2, () => {
    if (hs.getSnapshot().furnaceFuel < 8) {
      hs.collectCharcoal();
      hs.loadCharcoal();
    }
  });
  const recTubeRes = hs.recordHypsometerMeasurement();
  assert.equal(recTubeRes.ok, true, `L1 record ${tubeSrc} failed: ${recTubeRes.reason}`);
}
const comp1 = hs.completeHypsometerAnalysis();
assert.equal(comp1.ok, true, `completeHypsometerAnalysis L1: ${comp1.reason}`);
assert.ok(hs.getSnapshot().objectiveIndex >= 36, `Expected >=36, got ${hs.getSnapshot().objectiveIndex}`);

// Objectives 37-44: Elevation Calculation Station (Stages A..F) & Pressure Gauge post-submission
hs.evaluateObjectives(['blacksmith-workbench']);
hs.markElevationPanelInspected();
const imp1 = hs.importElevationMeasurements();
assert.equal(imp1.ok, true, `import1: ${imp1.reason}`);
const mean1 = hs.calculateElevationMean();
assert.equal(mean1.ok, true, `mean1: ${mean1.reason}`);
const press1 = hs.calculateElevationPressure();
assert.equal(press1.ok, true, `press1: ${press1.reason}`);
const est1 = hs.calculateElevationEstimate();
assert.equal(est1.ok, true, `est1: ${est1.reason}`);
const unc1 = hs.reviewElevationUncertainty();
assert.equal(unc1.ok, true, `unc1: ${unc1.reason}`);
const sub1 = hs.submitElevationResults('Level 1 Automated Verification Run');
assert.equal(sub1.ok, true, `sub1: ${sub1.reason}`);
assert.equal(hs.getElevationSnapshot().puzzleSolved, true);
assert.equal(hs.shouldHideReferenceValues(), false);

// Objectives 45-50: The Forge Master's Trial -> Level 1 Completion & Level 2 Unlock
const rTj = hs.reviewTrialJournal();
assert.equal(rTj.ok, true, `reviewTrialJournal: ${rTj.reason}`);
const rTr = hs.verifyTrialReadiness();
assert.equal(rTr.ok, true, `verifyTrialReadiness: ${rTr.reason}`);
const rTe = hs.reviewTrialEfficiency();
assert.equal(rTe.ok, true, `reviewTrialEfficiency: ${rTe.reason}`);
const l1Trial = hs.submitForgeMastersTrial();
assert.equal(l1Trial.ok, true, `submitForgeMastersTrial: ${l1Trial.reason}`);
const l1Result = hs.getLevelCompletionSnapshot().result;
assert.ok(l1Result !== null);
assert.equal(hs.getSnapshot().tutorialCompleted, true);
assert.equal(hs.getSnapshot().completedObjectiveIds.length, 50);
assert.equal(hs.progression.isLevelUnlocked(LEVEL_2_ID), true);

// =====================================================================
// LEVEL 2 — HIGH RIDGE HEARTH COMPLETE 60-OBJECTIVE PLAYTHROUGH
// =====================================================================
hs.setActiveLevel(LEVEL_2_ID, true);
assert.equal(hs.shouldHideReferenceValues(), true);
assert.equal(hs.submitSummitMastersTrial().ok, false); // Bypass guard

// Objectives 1-11: Weather Station, Charcoal, Hearth, Wind Shield, Frozen Hearth (20s)
hs.evaluateObjectives(['charcoal-storage', 'mountain-weather-station']);
hs.markWeatherStationInspected();
for (let i = 0; i < 6; i += 1) hs.collectCharcoal();
hs.evaluateObjectives(['cinder-hearth', 'wind-shield-control']);
for (let i = 0; i < 5; i += 1) hs.loadCharcoal();
const ign2 = hs.igniteFurnace();
assert.equal(ign2.ok, true, `L2 igniteFurnace: ${ign2.message}`);
hs.markWindShieldInspected();
const wsRes = hs.setWindShieldPositionPct(90);
assert.equal(wsRes.changed, true, `setWindShieldPositionPct: ${wsRes.message}`);
hs.evaluateObjectives(['bellows-assembly']);
hs.markBellowsOperated();
advanceUntil(
  hs,
  () => hs.getSnapshot().objectiveIndex >= 11,
  90,
  ['cinder-hearth', 'bellows-assembly'],
  0.2,
  () => {
    const s = hs.getSnapshot();
    if (s.furnaceFuel < 10) {
      hs.collectCharcoal();
      hs.loadCharcoal();
    }
    if (s.temperatureC > 940) {
      hs.setDraftOpeningPct(55);
    } else if (s.temperatureC < 860) {
      hs.setDraftOpeningPct(95);
    }
    if (s.effectiveAirflowPct < 68) {
      hs.pumpBellows();
    }
  },
);
assert.ok(hs.getSnapshot().objectiveIndex >= 11, `L2 expected >=11, got ${hs.getSnapshot().objectiveIndex}`);

// Objectives 12-26: Frozen Transmission (24T->36T | 24T->60T), Maintenance (5->4), Wind Challenge (30s)
hs.evaluateObjectives(['coupled-gear-mechanism']);
hs.markGearPanelInspected();
hs.removeGear('l2-input-shaft');
hs.removeGear('l2-output-shaft');
hs.placeGear('l2-input-shaft', 'l2-gear-24-1');
hs.placeGear('l2-compound-front', 'l2-gear-36-1');
hs.placeGear('l2-compound-rear', 'l2-gear-24-2');
hs.placeGear('l2-output-shaft', 'l2-gear-60-1');
const l2Start = hs.startMechanicalDrive();
assert.equal(l2Start.ok, true, `L2 startDrive: ${l2Start.reason}`);
const l2Eng = hs.engageGearTransmission();
assert.equal(l2Eng.ok, true, `L2 engageTransmission: ${l2Eng.reason}`);
const l2Insp = hs.inspectGearCondition();
assert.equal(l2Insp.ok, true, `L2 inspectGearCondition: ${l2Insp.message}`);
assert.equal(hs.mechanics.getSnapshot().maintenance.lubricantRemaining, 5);
const l2Lube = hs.applyGearLubricant();
assert.equal(l2Lube.ok, true, `L2 applyGearLubricant: ${l2Lube.message}`);
assert.equal(hs.mechanics.getSnapshot().maintenance.lubricantRemaining, 4);

hs.setDraftOpeningPct(100);
advanceUntil(
  hs,
  () => hs.getSnapshot().objectiveIndex >= 26,
  120,
  ['coupled-gear-mechanism', 'cinder-hearth'],
  0.2,
  () => {
    const s = hs.getSnapshot();
    if (s.furnaceFuel < 10 && s.storageCharcoal + s.playerCharcoal >= 5) {
      hs.collectCharcoal();
      hs.loadCharcoal();
    }
    if (s.temperatureC > 935) {
      hs.setWindShieldPositionPct(75);
    } else if (s.temperatureC < 875) {
      hs.setWindShieldPositionPct(95);
    }
    if (hs.mechanics.getSnapshot().maintenance.recoverableJamActive) {
      hs.stopMechanicalDrive();
      hs.clearGearJam();
      hs.startMechanicalDrive();
      hs.engageGearTransmission();
    }
  },
);
assert.ok(
  hs.getSnapshot().objectiveIndex >= 26,
  `L2 expected >=26, got ${hs.getSnapshot().objectiveIndex} (temp=${hs.getSnapshot().temperatureC.toFixed(1)}, air=${hs.getSnapshot().effectiveAirflowPct.toFixed(1)}, hold=${hs.mechanics.getSnapshot().mountainStability.holdSeconds.toFixed(1)}, stress=${hs.mechanics.getSnapshot().stress.stressPct.toFixed(1)}, block=${hs.mechanics.getSnapshot().mountainStability.blockingReason})`,
);
// Raise Wind Shield back to 90% for mountain boiling experiment
hs.setWindShieldPositionPct(90);

// Objectives 27-33: Mountain Boiling Experiment & Water Conservation (3150 mL)
hs.evaluateObjectives(['barometric-tubes']);
hs.markBarometricPanelInspected();
hs.setBarometricValve('tube-left', 100);
hs.setBarometricValve('tube-center', 100);
hs.setBarometricValve('tube-right', 100);
advanceUntil(
  hs,
  () => {
    const b = hs.getBarometricSnapshot();
    return b.allTubesBoiling && b.stableBoilingHoldSeconds >= b.stableBoilingHoldDurationSeconds;
  },
  180,
  ['barometric-tubes'],
  0.2,
  () => {
    const s = hs.getSnapshot();
    if (s.furnaceFuel < 10) {
      hs.collectCharcoal();
      hs.loadCharcoal();
    }
    for (const t of hs.getBarometricSnapshot().tubes) {
      if (t.waterMl < 90 && hs.getBarometricSnapshot().reservoirMl >= 100) {
        hs.refillBarometricTube(t.id);
      }
    }
  },
);
const baro2 = hs.getBarometricSnapshot();
assert.equal(baro2.allTubesBoiling, true, 'L2 tubes did not reach stable boiling within timeout');
const expectedWaterTotal2 = HIGH_RIDGE_HEARTH_RESOURCES.totalSystemWaterMl;
assert.equal(expectedWaterTotal2, 3150);
const actualWaterSum2 =
  baro2.reservoirMl +
  baro2.tubes.reduce((sum, t) => sum + t.waterMl, 0) +
  baro2.totalEvaporatedMl;
assert.ok(Math.abs(actualWaterSum2 - 3150) < 0.5, `L2 water conservation mismatch: ${actualWaterSum2}`);
const l2BaroA = hs.recordBarometricMeasurement('tube-left');
assert.equal(l2BaroA.ok, true, `L2 tube-left record failed: ${l2BaroA.reason}`);
const l2BaroB = hs.recordBarometricMeasurement('tube-center');
assert.equal(l2BaroB.ok, true, `L2 tube-center record failed: ${l2BaroB.reason}`);
const l2BaroC = hs.recordBarometricMeasurement('tube-right');
assert.equal(l2BaroC.ok, true, `L2 tube-right record failed: ${l2BaroC.reason}`);
assert.ok(hs.getSnapshot().objectiveIndex >= 33, `L2 expected >=33, got ${hs.getSnapshot().objectiveIndex}`);

// Objectives 34-43: Cold Sensor Drift Rejection + Warmup + Two-Point Calibration + 3 Tube Recordings
hs.evaluateObjectives(['hypsometer-instrument']);
hs.markHypsometerPanelInspected();
assert.equal(hs.verifyHypsometerReference('ref-a').ok, false); // Rejected pre-warmup
hs.stabilizeHypsometer();
advanceSim(hs, 7.0, ['hypsometer-instrument'], 0.2);
hs.adjustHypsometerOffset(3.5);
hs.adjustHypsometerScale(1.025);
hs.selectHypsometerSource('ref-a');
advanceSim(hs, 5.0, ['hypsometer-instrument'], 0.2);
const l2RefA = hs.verifyHypsometerReference('ref-a');
assert.equal(l2RefA.ok, true, `L2 ref-a: ${l2RefA.reason}`);
hs.selectHypsometerSource('ref-b');
advanceSim(hs, 5.0, ['hypsometer-instrument'], 0.2);
const l2RefB = hs.verifyHypsometerReference('ref-b');
assert.equal(l2RefB.ok, true, `L2 ref-b: ${l2RefB.reason}`);
const l2Cal = hs.confirmHypsometerCalibration();
assert.equal(l2Cal.ok, true, `L2 confirmCal: ${l2Cal.reason}`);

for (const tubeSrc of ['tube-left', 'tube-center', 'tube-right'] as const) {
  hs.selectHypsometerSource(tubeSrc);
  advanceSim(hs, 12.0, ['hypsometer-instrument'], 0.2, () => {
    if (hs.getSnapshot().furnaceFuel < 10) {
      hs.collectCharcoal();
      hs.loadCharcoal();
    }
  });
  const l2RecTube = hs.recordHypsometerMeasurement();
  assert.equal(l2RecTube.ok, true, `L2 record ${tubeSrc} failed: ${l2RecTube.reason}`);
}
const l2Comp = hs.completeHypsometerAnalysis();
assert.equal(l2Comp.ok, true, `L2 completeAnalysis: ${l2Comp.reason}`);
assert.ok(hs.getSnapshot().objectiveIndex >= 43, `L2 expected >=43, got ${hs.getSnapshot().objectiveIndex}`);

// Objectives 44-50: Mountain Elevation Calculation & Comparative Scientific Analysis
hs.evaluateObjectives(['blacksmith-workbench']);
hs.markElevationPanelInspected();
const l2Imp = hs.importElevationMeasurements();
assert.equal(l2Imp.ok, true, `L2 imp: ${l2Imp.reason}`);
const l2Mean = hs.calculateElevationMean();
assert.equal(l2Mean.ok, true, `L2 mean: ${l2Mean.reason}`);
const l2Pres = hs.calculateElevationPressure();
assert.equal(l2Pres.ok, true, `L2 pres: ${l2Pres.reason}`);
const l2Est = hs.calculateElevationEstimate();
assert.equal(l2Est.ok, true, `L2 est: ${l2Est.reason}`);
const l2Unc = hs.reviewElevationUncertainty();
assert.equal(l2Unc.ok, true, `L2 unc: ${l2Unc.reason}`);
const l2Sub = hs.submitElevationResults('High Ridge Automated Survey');
assert.equal(l2Sub.ok, true, `L2 sub: ${l2Sub.reason}`);
const l2Rev = hs.reviewComparativeAnalysis();
assert.equal(l2Rev.ok, true, `L2 compRev: ${l2Rev.reason}`);
assert.equal(hs.shouldHideReferenceValues(), false, 'Expected L2 reference revealed post-submit');
assert.ok(hs.getSnapshot().objectiveIndex >= 50, `L2 expected >=50, got ${hs.getSnapshot().objectiveIndex}`);

// Extinguish furnace post-experiment to confirm Summit Trial still succeeds using validated records
hs.extinguishFurnace();

// Objectives 51-60: The Summit Master's Trial -> Complete Campaign (110/110 Objectives)
const s1 = hs.reviewSummitTrialRequirements();
assert.equal(s1.ok, true, `summit reqs: ${s1.reason}`);
const s2 = hs.verifySummitMechanicalMastery();
assert.equal(s2.ok, true, `summit mech: ${s2.reason}`);
const s3 = hs.verifySummitEnvironmentalMastery();
assert.equal(s3.ok, true, `summit env: ${s3.reason}`);
const s4 = hs.verifySummitScientificPrecision();
assert.equal(s4.ok, true, `summit sci: ${s4.reason}`);
const s5 = hs.verifySummitElevationResults();
assert.equal(s5.ok, true, `summit elev: ${s5.reason}`);
const s6 = hs.reviewSummitEfficiency();
assert.equal(s6.ok, true, `summit eff: ${s6.reason}`);
const s7 = hs.prepareFinalScientificReport();
assert.equal(s7.ok, true, `summit report: ${s7.reason}`);
const summitRes = hs.submitSummitMastersTrial();
assert.equal(summitRes.ok, true, `submitSummitMastersTrial: ${summitRes.reason}`);

const completion = hs.getLevelCompletionSnapshot();
assert.ok(completion.level2Result !== null);
assert.equal(completion.gameCompletion.gameCompleted, true);
assert.equal(completion.gameCompletion.totalCompletedObjectives, 110);
assert.equal(hs.getSnapshot().completedObjectiveIds.length, 60);

// 3. Analytics, Personal Records & Replay Preservation
const analytics = completion.analytics;
assert.equal(analytics.history.length, 2);
assert.equal(analytics.lifetime.totalCompletedPlaythroughs, 2);
assert.equal(analytics.lifetime.totalCompletedCampaigns, 1);
assert.equal(analytics.charts.length, 12);
assert.equal(
  analytics.charts.every((ch) => ch.hasData),
  true,
  `Charts missing hasData: ${analytics.charts.filter((c) => !c.hasData).map((c) => c.id).join(', ')}`,
);
assert.ok(analytics.personalRecords.highestLevel1Score !== null);
assert.ok(analytics.personalRecords.highestLevel2Score !== null);
assert.ok(analytics.personalRecords.highestCombinedCampaignScore !== null);

const filteredL2 = new AnalyticsFilterController().filterAndSortHistory(analytics.history, {
  ...createDefaultAnalyticsFilterState(),
  levelId: LEVEL_2_ID,
});
assert.equal(filteredL2.length, 1);

// Independent replay must preserve permanent achievements & personal records
const preReplayAchCount = completion.unlockedAchievementCount;
const preReplayCombined = completion.gameCompletion.combinedScore;
hs.setActiveLevel(LEVEL_1_ID, true);
hs.resetForReplay();
const postReplay = hs.getLevelCompletionSnapshot();
assert.equal(postReplay.unlockedAchievementCount, preReplayAchCount);
assert.equal(postReplay.gameCompletion.combinedScore, preReplayCombined);
assert.equal(postReplay.analytics.lifetime.totalCompletedPlaythroughs, 2);

console.log(
  JSON.stringify(
    {
      status: 'INTEGRATION_FULL_CAMPAIGN_PASSED',
      level1Score: l1Result.scoreBreakdown.normalizedScore,
      level1Stars: l1Result.stars,
      level1ElevationErrorM: Math.round(l1Result.elevationErrorM * 100) / 100,
      level1CharcoalConsumed: Math.round((l1Result.metrics.totalCharcoalConsumed ?? 0) * 100) / 100,
      level1WaterConsumedMl: Math.round(l1Result.metrics.totalWaterConsumedMl ?? 0),
      level2Score: completion.level2Result.scoreBreakdown.normalizedScore,
      level2Stars: completion.level2Result.stars,
      level2ElevationErrorM: Math.round(completion.level2Result.elevationErrorM * 100) / 100,
      level2CharcoalConsumed: Math.round((completion.level2Result.metrics.totalCharcoalConsumed ?? 0) * 100) / 100,
      level2WaterConsumedMl: Math.round(completion.level2Result.metrics.totalWaterConsumedMl ?? 0),
      combinedScore: completion.gameCompletion.combinedScore,
      masteryTitle: completion.gameCompletion.masteryTitle,
      totalObjectives: completion.gameCompletion.totalCompletedObjectives,
      chartsWithRealData: analytics.charts.filter((c) => c.hasData).length,
    },
    null,
    2,
  ),
);
