import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { BarometricSimulation } from '../barometric/BarometricSimulation';
import { GameEngine } from '../engine/GameEngine';
import { EngineSnapshot } from '../engine/types';
import { HeatSystem } from '../heat/HeatSystem';
import { HypsometerInstrument } from '../hypsometer/HypsometerInstrument';
import { PLAYABLE_LEVELS, VALID_PLAYABLE_LEVEL_IDS } from '../levels/levelRegistry';
import { MechanicalSimulation } from '../mechanics/MechanicalSimulation';
import { DEFAULT_FORGE_SPAWN } from '../physics/CollisionSystem';
import { EndingSequenceController } from '../progression/EndingSequenceController';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../utils/constants';
import { createDefaultSettings, inspectSaveData } from '../utils/storage';
import { ConfirmDialog } from './ConfirmDialog';
import { ErrorBoundary } from './ErrorBoundary';
import { ExitScreen } from './ExitScreen';
import { MainMenu } from './MainMenu';

const CinematicIntro = lazy(() =>
  import('./CinematicIntro').then((m) => ({ default: m.CinematicIntro })),
);
const CreditsModal = lazy(() =>
  import('./CreditsModal').then((m) => ({ default: m.CreditsModal })),
);
const FinalGameResultsScreen = lazy(() =>
  import('./FinalGameResultsScreen').then((m) => ({ default: m.FinalGameResultsScreen })),
);
const FinalScientificReport = lazy(() =>
  import('./FinalScientificReport').then((m) => ({ default: m.FinalScientificReport })),
);
const ForgeOverlay = lazy(() =>
  import('./ForgeOverlay').then((m) => ({ default: m.ForgeOverlay })),
);
const GameEndingScreen = lazy(() =>
  import('./GameEndingScreen').then((m) => ({ default: m.GameEndingScreen })),
);
const HowToPlayModal = lazy(() =>
  import('./HowToPlayModal').then((m) => ({ default: m.HowToPlayModal })),
);
const LevelSelectModal = lazy(() =>
  import('./LevelSelectModal').then((m) => ({ default: m.LevelSelectModal })),
);
const SettingsModal = lazy(() =>
  import('./SettingsModal').then((m) => ({ default: m.SettingsModal })),
);
const AchievementGallery = lazy(() =>
  import('./analytics/AchievementGallery').then((m) => ({ default: m.AchievementGallery })),
);
const PerformanceAnalyticsDashboard = lazy(() =>
  import('./analytics/PerformanceAnalyticsDashboard').then((m) => ({
    default: m.PerformanceAnalyticsDashboard,
  })),
);

function OverlayLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-[#090807]/65 text-xs font-mono-tabular uppercase tracking-[0.2em] text-amber-200"
    >
      Preparing Chamber...
    </div>
  );
}

const defaultHeatSystem = new HeatSystem();

const INITIAL_SNAPSHOT: EngineSnapshot = {
  gameState: 'MAIN_MENU',
  previousState: null,
  activeSceneId: 'menu-preview',
  activeLevelId: PLAYABLE_LEVELS[0].id,
  showLevelIntro: false,
  hoveredStationId: null,
  selectedStationId: null,
  selectedStationState: null,
  nearbyStationId: null,
  nearbyStationIds: [],
  nearbyDistance: null,
  interactionMessage: null,
  playerPosition: { ...DEFAULT_FORGE_SPAWN },
  heat: defaultHeatSystem.getSnapshot(),
  mechanics: new MechanicalSimulation().getSnapshot(),
  barometric: new BarometricSimulation().getSnapshot(),
  hypsometer: new HypsometerInstrument().getSnapshot(),
  elevation: defaultHeatSystem.getElevationSnapshot(),
  levelCompletion: defaultHeatSystem.getLevelCompletionSnapshot(),
  highAltitudeExperiment: defaultHeatSystem.getHighAltitudeExperimentSnapshot(),
  finalScientificReport: defaultHeatSystem.getFinalScientificReportData(),
  endingSequence: new EndingSequenceController().getSnapshot(),
  completionScreenOpen: false,
  activeAchievementToast: null,
  queuedAchievementCount: 0,
  furnacePanelOpen: false,
  bellowsPanelOpen: false,
  gearPanelOpen: false,
  barometricPanelOpen: false,
  hypsometerPanelOpen: false,
  elevationPanelOpen: false,
  pressureGaugePanelOpen: false,
  weatherStationPanelOpen: false,
  windShieldPanelOpen: false,
  sceneTransition: {
    active: false,
    opacity: 0,
    title: null,
    tip: null,
  },
  debugEnabled: false,
  fps: 60,
  hasSaveData: false,
  corruptedSaveDetected: false,
  unsupportedSaveDetected: false,
  unsupportedSaveVersion: null,
  storageWarning: null,
  saveData: null,
  settings: createDefaultSettings(),
  isFullscreen: false,
  viewport: {
    displayWidth: LOGICAL_WIDTH,
    displayHeight: LOGICAL_HEIGHT,
    dpr: 1,
    scale: 1,
  },
};

export function GameViewport() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [snapshot, setSnapshot] = useState<EngineSnapshot>(() => {
    const inspected = inspectSaveData(VALID_PLAYABLE_LEVEL_IDS);
    return {
      ...INITIAL_SNAPSHOT,
      hasSaveData: inspected.saveData !== null,
      corruptedSaveDetected: inspected.status === 'corrupted',
      unsupportedSaveDetected: inspected.status === 'unsupported_version',
      unsupportedSaveVersion:
        inspected.status === 'unsupported_version' ? (inspected.foundSchemaVersion ?? null) : null,
      saveData: inspected.saveData,
    };
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const engine = new GameEngine(canvas, container);
    engineRef.current = engine;
    const unsubscribe = engine.subscribe((nextSnapshot) => {
      setSnapshot(nextSnapshot);
    });

    return () => {
      unsubscribe();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const engine = engineRef.current;
  const stageStyle = {
    width: `${snapshot.viewport.displayWidth}px`,
    height: `${snapshot.viewport.displayHeight}px`,
  };

  const handleHover = (): void => {
    engine?.playHoverSfx();
  };

  const isMenuOverlayOpen =
    snapshot.gameState === 'LEVEL_SELECT' ||
    snapshot.gameState === 'HOW_TO_PLAY' ||
    snapshot.gameState === 'SETTINGS' ||
    snapshot.gameState === 'CONFIRM_NEW_GAME' ||
    snapshot.gameState === 'CONFIRM_EXIT';

  const showMainMenu =
    snapshot.gameState === 'MAIN_MENU' ||
    (isMenuOverlayOpen && snapshot.activeSceneId === 'menu-preview');

  const showForgeHud =
    (snapshot.activeSceneId === 'forge-preview' ||
      snapshot.activeSceneId === 'high-ridge-hearth') &&
    (snapshot.gameState === 'FORGE_PREVIEW' ||
      snapshot.gameState === 'PAUSED' ||
      snapshot.gameState === 'HOW_TO_PLAY' ||
      snapshot.gameState === 'SETTINGS');

  const hasBlockingModal =
    snapshot.gameState === 'LEVEL_SELECT' ||
    snapshot.gameState === 'HOW_TO_PLAY' ||
    snapshot.gameState === 'CINEMATIC_INTRO' ||
    snapshot.gameState === 'SETTINGS' ||
    snapshot.gameState === 'CONFIRM_NEW_GAME' ||
    snapshot.gameState === 'GAME_ENDING' ||
    snapshot.gameState === 'FINAL_GAME_RESULTS' ||
    snapshot.gameState === 'FINAL_SCIENTIFIC_REPORT' ||
    snapshot.gameState === 'ACHIEVEMENT_GALLERY' ||
    snapshot.gameState === 'PERFORMANCE_ANALYTICS' ||
    snapshot.gameState === 'CONFIRM_RESET_PROFILE' ||
    snapshot.gameState === 'CREDITS' ||
    snapshot.gameState === 'CONFIRM_EXIT' ||
    snapshot.gameState === 'EXITED';

  const canvasCursorClass =
    snapshot.gameState === 'FORGE_PREVIEW' && !snapshot.showLevelIntro && snapshot.hoveredStationId
      ? 'cursor-pointer'
      : 'cursor-default';

  return (
    <main
      data-reduced-motion={snapshot.settings.reducedMotion ? 'true' : 'false'}
      className="relative w-screen h-screen bg-[#090807] flex items-center justify-center p-2 sm:p-4 overflow-hidden"
    >
      <div
        ref={containerRef}
        className="w-full h-full flex items-center justify-center"
      >
        <div
          style={stageStyle}
          className="relative border border-[#8C6239]/65 bg-[#0D0C0B] shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
        >
          <canvas
            ref={canvasRef}
            aria-label="Ember Hypsometer Forge Canvas"
            className={`block w-full h-full ${canvasCursorClass}`}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {showMainMenu && (
            <MainMenu
              hasSaveData={snapshot.hasSaveData}
              corruptedSaveDetected={snapshot.corruptedSaveDetected}
              unsupportedSaveDetected={snapshot.unsupportedSaveDetected}
              unsupportedSaveVersion={snapshot.unsupportedSaveVersion}
              storageWarning={snapshot.storageWarning}
              saveData={snapshot.saveData}
              gameCompletion={snapshot.levelCompletion.gameCompletion}
              unlockedAchievementCount={snapshot.levelCompletion.unlockedAchievementCount}
              totalAchievementCount={snapshot.levelCompletion.totalAchievementCount}
              playerDisplayName={snapshot.levelCompletion.analytics.profile.displayName}
              onNewGame={() => engine?.requestNewGame()}
              onContinue={() => engine?.continueGame()}
              onLevelSelect={() => engine?.openLevelSelect()}
              onAchievementGallery={() => engine?.openAchievementGallery()}
              onPerformanceAnalytics={() => engine?.openPerformanceAnalytics()}
              onFinalGameResults={() => engine?.openFinalGameResults()}
              onFinalScientificReport={() => engine?.openFinalScientificReport()}
              onWatchEnding={() => engine?.openGameEnding()}
              onWatchIntro={() => engine?.openCinematicIntro()}
              onHowToPlay={() => engine?.openHowToPlay()}
              onSettings={() => engine?.openSettings()}
              onCredits={() => engine?.openCredits()}
              onExit={() => engine?.requestExit()}
              onDismissCorruptedSave={() => engine?.dismissCorruptedSave()}
              onButtonHover={handleHover}
            />
          )}

          {showForgeHud && (
            <ErrorBoundary fallbackTitle="Workshop Interface Interrupted" onRecover={() => engine?.returnToMainMenu()}>
              <Suspense fallback={<OverlayLoadingFallback />}>
                <ForgeOverlay
              gameState={snapshot.gameState}
              activeLevelId={snapshot.activeLevelId}
              showLevelIntro={snapshot.showLevelIntro}
              hoveredStationId={snapshot.hoveredStationId}
              selectedStationId={snapshot.selectedStationId}
              selectedStationState={snapshot.selectedStationState}
              nearbyStationId={snapshot.nearbyStationId}
              nearbyStationIds={snapshot.nearbyStationIds}
              nearbyDistance={snapshot.nearbyDistance}
              interactionMessage={snapshot.interactionMessage}
              heat={snapshot.heat}
              mechanics={snapshot.mechanics}
              barometric={snapshot.barometric}
              hypsometer={snapshot.hypsometer}
              elevation={snapshot.elevation}
              levelCompletion={snapshot.levelCompletion}
              highAltitudeExperiment={snapshot.highAltitudeExperiment}
              completionScreenOpen={snapshot.completionScreenOpen}
              activeAchievementToast={snapshot.activeAchievementToast}
              queuedAchievementCount={snapshot.queuedAchievementCount}
              furnacePanelOpen={snapshot.furnacePanelOpen}
              bellowsPanelOpen={snapshot.bellowsPanelOpen}
              gearPanelOpen={snapshot.gearPanelOpen}
              barometricPanelOpen={snapshot.barometricPanelOpen}
              hypsometerPanelOpen={snapshot.hypsometerPanelOpen}
              elevationPanelOpen={snapshot.elevationPanelOpen}
              pressureGaugePanelOpen={snapshot.pressureGaugePanelOpen}
              weatherStationPanelOpen={snapshot.weatherStationPanelOpen}
              windShieldPanelOpen={snapshot.windShieldPanelOpen}
              reducedMotion={snapshot.settings.reducedMotion}
              debugEnabled={snapshot.debugEnabled}
              muted={snapshot.settings.muted}
              onSelectStation={(stationId) => engine?.selectStation(stationId)}
              onCycleNearby={() => engine?.cycleNearbyStation()}
              onCloseFurnacePanel={() => engine?.closeFurnacePanel()}
              onCloseBellowsPanel={() => engine?.closeBellowsPanel()}
              onCloseGearPanel={() => engine?.closeGearPanel()}
              onCloseBarometricPanel={() => engine?.closeBarometricPanel()}
              onCloseHypsometerPanel={() => engine?.closeHypsometerPanel()}
              onCloseElevationPanel={() => engine?.closeElevationPanel()}
              onClosePressureGaugePanel={() => engine?.closePressureGaugePanel()}
              onCloseWeatherStationPanel={() => engine?.closeWeatherStationPanel()}
              onCloseWindShieldPanel={() => engine?.closeWindShieldPanel()}
              onSetWindShieldPosition={(nextPct) => engine?.setWindShieldPositionPct(nextPct)}
              onImportElevationMeasurements={() => engine?.importElevationMeasurements()}
              onCalculateElevationMean={() => engine?.calculateElevationMean()}
              onCalculateElevationPressure={() => engine?.calculateElevationPressure()}
              onCalculateElevationEstimate={() => engine?.calculateElevationEstimate()}
              onReviewElevationUncertainty={() => engine?.reviewElevationUncertainty()}
              onCalculateNextElevationStage={() => engine?.calculateNextElevationStage()}
              onSubmitElevationResults={(experimentName) =>
                engine?.submitElevationResults(experimentName)
              }
              onResetElevationCalculation={() => engine?.resetElevationCalculation()}
              onRequestElevationHint={() => engine?.requestElevationHint()}
              onReviewTrialJournal={() => engine?.reviewTrialJournal()}
              onVerifyTrialReadiness={() => engine?.verifyTrialReadiness()}
              onReviewTrialEfficiency={() => engine?.reviewTrialEfficiency()}
              onSubmitForgeMastersTrial={() => engine?.submitForgeMastersTrial()}
              onReviewComparativeAnalysis={() => engine?.reviewComparativeAnalysis()}
              onReviewSummitTrialRequirements={() => engine?.reviewSummitTrialRequirements()}
              onVerifySummitMechanicalMastery={() => engine?.verifySummitMechanicalMastery()}
              onVerifySummitEnvironmentalMastery={() => engine?.verifySummitEnvironmentalMastery()}
              onVerifySummitScientificPrecision={() => engine?.verifySummitScientificPrecision()}
              onVerifySummitElevationResults={() => engine?.verifySummitElevationResults()}
              onReviewSummitEfficiency={() => engine?.reviewSummitEfficiency()}
              onPrepareFinalScientificReport={() => engine?.prepareFinalScientificReport()}
              onSubmitSummitMastersTrial={() => engine?.submitSummitMastersTrial()}
              onOpenFinalGameResults={() => engine?.openFinalGameResults()}
              onOpenFinalScientificReport={() => engine?.openFinalScientificReport()}
              onWatchEnding={() => engine?.openGameEnding()}
              onOpenCompletionScreen={() => engine?.openLevelCompletionScreen()}
              onCloseCompletionScreen={() => engine?.closeLevelCompletionScreen()}
              onReplayLevel1={() => engine?.replayLevel1()}
              onReplayLevel2={() => engine?.replayLevel2()}
              onContinueToLevelSelectFromCompletion={() =>
                engine?.continueToLevelSelectFromCompletion()
              }
              onViewJournalFromCompletion={() => engine?.viewJournalFromCompletion()}
              onStarRevealSfx={(starIndex) => engine?.playStarRevealSfx(starIndex)}
              onDismissAchievementToast={() => engine?.dismissAchievementNotification()}
              onStabilizeHypsometer={() => engine?.stabilizeHypsometer()}
              onSelectHypsometerSource={(source) => engine?.selectHypsometerSource(source)}
              onAdjustHypsometerOffset={(offsetC) => engine?.adjustHypsometerOffset(offsetC)}
              onAdjustHypsometerScale={(scaleFactor) => engine?.adjustHypsometerScale(scaleFactor)}
              onVerifyHypsometerReference={(id) => engine?.verifyHypsometerReference(id)}
              onConfirmHypsometerCalibration={() => engine?.confirmHypsometerCalibration()}
              onRecordHypsometerMeasurement={() => engine?.recordHypsometerMeasurement()}
              onCompleteHypsometerAnalysis={() => engine?.completeHypsometerAnalysis()}
              onResetHypsometerCalibration={() => engine?.resetHypsometerCalibration()}
              onRequestHypsometerHint={() => engine?.requestHypsometerHint()}
              onSelectBarometricTube={(tubeId) => engine?.selectBarometricTube(tubeId)}
              onSetBarometricValve={(tubeId, nextPct) =>
                engine?.setBarometricValve(tubeId, nextPct)
              }
              onRefillBarometricTube={(tubeId) => engine?.refillBarometricTube(tubeId)}
              onRecordBarometricMeasurement={(tubeId) =>
                engine?.recordBarometricMeasurement(tubeId)
              }
              onPlaceGear={(slotId, gearId) => engine?.placeGear(slotId, gearId)}
              onRemoveGear={(slotId) => engine?.removeGear(slotId)}
              onResetGearPuzzle={() => engine?.resetGearPuzzle()}
              onStartMechanicalDrive={() => engine?.startMechanicalDrive()}
              onStopMechanicalDrive={() => engine?.stopMechanicalDrive()}
              onEngageGearTransmission={() => engine?.engageGearTransmission()}
              onDisengageGearTransmission={() => engine?.disengageGearTransmission()}
              onTestGearTransmission={() => engine?.testGearTransmission()}
              onRequestGearHint={() => engine?.requestGearHint()}
              onInspectGearCondition={() => engine?.inspectGearCondition()}
              onApplyGearLubricant={() => engine?.applyGearLubricant()}
              onClearGearJam={() => engine?.clearGearJam()}
              onPumpBellows={() => engine?.pumpBellows()}
              onSetDraftOpening={(nextPct) => engine?.setDraftOpening(nextPct)}
              onLoadCharcoal={() => engine?.loadCharcoalIntoFurnace()}
              onIgniteFurnace={() => engine?.igniteFurnace()}
              onExtinguishFurnace={() => engine?.extinguishFurnace()}
              onDismissLevelIntro={() => engine?.dismissLevelIntro()}
              onToggleMute={() => engine?.toggleMute()}
              onPause={() => engine?.pauseGame()}
              onResume={() => engine?.resumeGame()}
              onRestartLevel={() => engine?.restartLevel()}
              onOpenSettings={() => engine?.openSettings()}
              onReturnToLevelSelect={() => engine?.returnToLevelSelect()}
              onReturnToMenu={() => engine?.returnToMainMenu()}
              onButtonHover={handleHover}
            />
              </Suspense>
            </ErrorBoundary>
          )}

          {hasBlockingModal && (
            <div className="pointer-events-auto absolute inset-0 z-20 overflow-hidden">
              <ErrorBoundary fallbackTitle="Panel View Interrupted" onRecover={() => engine?.closeOverlay()}>
                <Suspense fallback={<OverlayLoadingFallback />}>
          {snapshot.gameState === 'LEVEL_SELECT' && (
            <LevelSelectModal
              saveData={snapshot.saveData}
              gameCompletion={snapshot.levelCompletion.gameCompletion}
              onSelectLevel={(levelId) => engine?.selectLevel(levelId)}
              onOpenFinalGameResults={() => engine?.openFinalGameResults()}
              onOpenFinalScientificReport={() => engine?.openFinalScientificReport()}
              onClose={() => engine?.closeOverlay()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'HOW_TO_PLAY' && (
            <HowToPlayModal
              onClose={() => engine?.closeOverlay()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'CINEMATIC_INTRO' && (
            <CinematicIntro
              reducedMotion={snapshot.settings.reducedMotion}
              onComplete={() => engine?.finishCinematicIntro()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'SETTINGS' && (
            <SettingsModal
              settings={snapshot.settings}
              isFullscreen={snapshot.isFullscreen}
              onUpdate={(partial) => engine?.updateSettings(partial)}
              onPreviewAudio={() => engine?.previewAudioSettings()}
              onToggleFullscreen={() => void engine?.toggleFullscreen()}
              onReset={() => engine?.resetSettings()}
              onClose={() => engine?.closeOverlay()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'CONFIRM_NEW_GAME' && (
            <ConfirmDialog
              kicker="Saved Progress Detected"
              title="Start a New Game?"
              message="Starting a new game will overwrite your existing saved progress, completed levels, mastery records, and achievements, and begin fresh at Level 1: Foothill Forge."
              confirmLabel="Overwrite & Start"
              cancelLabel="Keep Save"
              onConfirm={() => engine?.confirmNewGame()}
              onCancel={() => engine?.closeOverlay()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'GAME_ENDING' && (
            <GameEndingScreen
              ending={snapshot.endingSequence}
              reducedMotion={snapshot.settings.reducedMotion}
              onNext={() => engine?.nextEndingScene()}
              onPrev={() => engine?.prevEndingScene()}
              onGoToScene={(idx) => engine?.goToEndingScene(idx)}
              onSkip={() => engine?.skipEnding()}
              onFinishToResults={() => engine?.finishEndingToResults()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'FINAL_GAME_RESULTS' && (
            <FinalGameResultsScreen
              levelCompletion={snapshot.levelCompletion}
              reducedMotion={snapshot.settings.reducedMotion}
              onOpenFinalScientificReport={() => engine?.openFinalScientificReport()}
              onWatchEnding={() => engine?.openGameEnding()}
              onReplayLevel1={() => engine?.replayLevel1()}
              onReplayLevel2={() => engine?.replayLevel2()}
              onOpenCredits={() => engine?.openCredits()}
              onReturnToMenu={() => engine?.returnToMainMenu()}
              onClose={() => engine?.closeOverlay()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'FINAL_SCIENTIFIC_REPORT' && (
            <FinalScientificReport
              report={snapshot.finalScientificReport}
              onClose={() => engine?.closeOverlay()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'ACHIEVEMENT_GALLERY' && (
            <AchievementGallery
              achievements={snapshot.levelCompletion.achievements}
              analytics={snapshot.levelCompletion.analytics}
              gameCompletion={snapshot.levelCompletion.gameCompletion}
              onOpenAnalytics={() => engine?.openPerformanceAnalytics()}
              onClose={() => engine?.closeOverlay()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'PERFORMANCE_ANALYTICS' && (
            <PerformanceAnalyticsDashboard
              analytics={snapshot.levelCompletion.analytics}
              achievements={snapshot.levelCompletion.achievements}
              currentRunMetrics={snapshot.levelCompletion.metrics}
              currentLevelName={
                PLAYABLE_LEVELS.find((l) => l.id === snapshot.activeLevelId)?.shortTitle ??
                'Foothill Forge'
              }
              gameCompletion={snapshot.levelCompletion.gameCompletion}
              reducedMotion={snapshot.settings.reducedMotion}
              onSaveDisplayName={(name) => engine?.updatePlayerDisplayName(name)}
              onRequestResetAll={() => engine?.requestResetAllPlayerData()}
              onOpenAchievementGallery={() => engine?.openAchievementGallery()}
              onClose={() => engine?.closeOverlay()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'CONFIRM_RESET_PROFILE' && (
            <ConfirmDialog
              kicker="Irreversible Profile Action"
              title="Reset All Player Data?"
              message="This will permanently erase your custom player profile, lifetime statistics, gameplay history, personal records, validated experiments, saved level progress, and all 30 achievements."
              confirmLabel="Erase All Player Data"
              cancelLabel="Cancel"
              onConfirm={() => engine?.confirmResetAllPlayerData()}
              onCancel={() => engine?.closeOverlay()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'CREDITS' && (
            <CreditsModal
              onClose={() => engine?.closeOverlay()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'CONFIRM_EXIT' && (
            <ConfirmDialog
              kicker="Leave Forge"
              title="Exit Ember Hypsometer?"
              message="Are you sure you want to end your current session?"
              confirmLabel="Exit Session"
              cancelLabel="Stay"
              onConfirm={() => engine?.confirmExit()}
              onCancel={() => engine?.closeOverlay()}
              onButtonHover={handleHover}
            />
          )}

          {snapshot.gameState === 'EXITED' && (
            <ExitScreen
              onReturnToMenu={() => engine?.returnFromExit()}
              onButtonHover={handleHover}
            />
          )}
                </Suspense>
              </ErrorBoundary>
            </div>
          )}

          {snapshot.sceneTransition.active && (
            <div
              aria-hidden="true"
              style={{ opacity: snapshot.sceneTransition.opacity }}
              className="pointer-events-none absolute inset-0 z-50 bg-[#090807] flex flex-col items-center justify-center p-6 text-center transition-opacity duration-150"
            >
              {snapshot.sceneTransition.title && (
                <p className="font-display text-lg sm:text-xl font-bold text-amber-200 tracking-wider">
                  {snapshot.sceneTransition.title}
                </p>
              )}
              {snapshot.sceneTransition.tip && (
                <p className="mt-2 max-w-md text-xs sm:text-sm text-stone-300">
                  {snapshot.sceneTransition.tip}
                </p>
              )}
            </div>
          )}
      </div>
    </main>
  );
}
