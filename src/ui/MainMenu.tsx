import { KeyboardEvent, useRef } from 'react';
import { getLevelById } from '../levels/levelRegistry';
import { GameCompletionSnapshot } from '../progression/LevelResult';
import { GAME_PHASE, GAME_VERSION } from '../utils/constants';
import { SaveData } from '../utils/storage';

interface MainMenuProps {
  hasSaveData: boolean;
  corruptedSaveDetected: boolean;
  unsupportedSaveDetected: boolean;
  unsupportedSaveVersion: number | null;
  storageWarning: string | null;
  saveData: SaveData | null;
  gameCompletion: GameCompletionSnapshot;
  unlockedAchievementCount: number;
  totalAchievementCount: number;
  playerDisplayName: string;
  onNewGame: () => void;
  onContinue: () => void;
  onLevelSelect: () => void;
  onAchievementGallery: () => void;
  onPerformanceAnalytics: () => void;
  onFinalGameResults: () => void;
  onFinalScientificReport: () => void;
  onWatchEnding: () => void;
  onWatchIntro: () => void;
  onHowToPlay: () => void;
  onSettings: () => void;
  onCredits: () => void;
  onExit: () => void;
  onDismissCorruptedSave: () => void;
  onButtonHover: () => void;
}

export function MainMenu({
  hasSaveData,
  corruptedSaveDetected,
  unsupportedSaveDetected,
  unsupportedSaveVersion,
  storageWarning,
  saveData,
  gameCompletion,
  unlockedAchievementCount,
  totalAchievementCount,
  playerDisplayName,
  onNewGame,
  onContinue,
  onLevelSelect,
  onAchievementGallery,
  onPerformanceAnalytics,
  onFinalGameResults,
  onFinalScientificReport,
  onWatchEnding,
  onWatchIntro,
  onHowToPlay,
  onSettings,
  onCredits,
  onExit,
  onDismissCorruptedSave,
  onButtonHover,
}: MainMenuProps) {
  const navRef = useRef<HTMLElement | null>(null);

  const savedLevelLabel = saveData ? getLevelById(saveData.currentLevelId).shortTitle : null;

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const container = navRef.current;
    if (!container) return;

    const buttons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'),
    );
    if (buttons.length === 0) return;

    const currentIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
    event.preventDefault();
    const delta = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex =
      currentIndex === -1
        ? 0
        : (currentIndex + delta + buttons.length) % buttons.length;
    buttons[nextIndex]?.focus();
  };

  return (
    <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-6 md:p-8 pointer-events-none select-none animate-eh-fade overflow-y-auto overflow-x-hidden">
      <header className="flex flex-wrap items-start justify-between gap-2 sm:gap-4 shrink-0">
        <div className="space-y-1 animate-eh-title">
          <p className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#C5A059] font-semibold">
            Blacksmith Forge · Barometric Puzzle
          </p>
          <h1 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-[0.08em] text-[#DCE8F2] leading-none drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]">
            EMBER HYPSOMETER
          </h1>
          <div className="flex items-center gap-2 pt-1" aria-hidden="true">
            <span className="h-[2px] w-16 bg-gradient-to-r from-[#FF6B35] to-[#B87333]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#FFB347]" />
            <span className="h-px w-28 bg-gradient-to-r from-[#C5A059]/80 to-transparent" />
          </div>
        </div>

        <span className="font-mono-tabular text-[11px] sm:text-xs tracking-wider text-stone-400 shrink-0 pt-1">
          v{GAME_VERSION} · {GAME_PHASE}
        </span>
      </header>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 my-auto py-3">
        <div className="hidden lg:block max-w-xs space-y-2 pb-1 animate-eh-title">
          <p className="text-sm leading-relaxed text-[#E8D8B5]/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            Tend the cinder-hearth, balance charcoal drafts, couple bronze gearwork, and measure elevation through boiling barometric tubes.
          </p>
        </div>

        <nav
          ref={navRef}
          onKeyDown={handleMenuKeyDown}
          aria-label="Main Menu"
          className="pointer-events-auto relative w-full max-w-[360px] mx-auto md:mx-0 md:ml-auto bg-forged-panel border border-[#C5A059]/70 p-4 sm:p-5 shadow-[0_24px_60px_rgba(0,0,0,0.9)] space-y-2.5 animate-eh-panel"
        >
          {/* Decorative copper & brass corner brackets */}
          <span aria-hidden="true" className="pointer-events-none absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-[#C5A059]" />
          <span aria-hidden="true" className="pointer-events-none absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-[#C5A059]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 border-[#C5A059]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-[#C5A059]" />

          {gameCompletion.gameCompleted && (
            <div className="border border-[#E3A857]/85 bg-gradient-to-r from-[#281C11] to-[#1A1512] px-3 py-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2 font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[#F59E0B] font-bold">
                <span>Journey Complete</span>
                <span>
                  {gameCompletion.totalStarsEarned}/{gameCompletion.maxTotalStars}★ ·{' '}
                  {gameCompletion.combinedScore ?? 0}/{gameCompletion.maxCombinedScore}
                </span>
              </div>
              <div className="font-display text-sm font-bold text-amber-100">
                {gameCompletion.masteryTitle ?? 'Forge Explorer'}
              </div>
            </div>
          )}

          {(corruptedSaveDetected || unsupportedSaveDetected || storageWarning) && (
            <div
              role="status"
              className="border border-amber-600/50 bg-[#26160D]/90 px-3 py-2 text-xs text-amber-200 flex items-center justify-between gap-2"
            >
              <span>
                {storageWarning
                  ? storageWarning
                  : unsupportedSaveDetected
                    ? `Newer save schema (v${unsupportedSaveVersion ?? '?'}) preserved untouched.`
                    : 'Corrupted save file ignored.'}
              </span>
              <button
                type="button"
                onClick={onDismissCorruptedSave}
                className="underline text-amber-300 hover:text-amber-100 cursor-pointer shrink-0 whitespace-nowrap"
              >
                {unsupportedSaveDetected || storageWarning ? 'Dismiss' : 'Clear'}
              </button>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onNewGame}
              onMouseEnter={onButtonHover}
              className="w-full min-h-[42px] px-4 py-2 bg-gradient-to-r from-[#D95B16] to-[#E46B24] hover:from-[#EA6A22] hover:to-[#F5822E] active:translate-y-px border border-[#FFB347]/45 text-stone-950 font-bold text-xs sm:text-sm tracking-[0.12em] uppercase transition-all duration-150 hover:translate-x-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer whitespace-nowrap text-left flex items-center justify-between"
            >
              <span>New Game</span>
              <span aria-hidden="true" className="text-xs opacity-75">→</span>
            </button>

            <button
              type="button"
              onClick={onContinue}
              onMouseEnter={hasSaveData ? onButtonHover : undefined}
              disabled={!hasSaveData}
              aria-disabled={!hasSaveData}
              title={hasSaveData ? `Resume ${savedLevelLabel}` : 'No valid saved progress found'}
              className={`w-full min-h-[42px] px-4 py-2 border text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap flex items-center justify-between ${
                hasSaveData
                  ? 'bg-[#1E1916] hover:bg-[#2B231E] active:translate-y-px border-[#B86B35]/75 hover:border-[#F59E0B] text-stone-100 hover:translate-x-0.5 cursor-pointer'
                  : 'bg-[#14110F]/75 border-stone-800 text-stone-500 cursor-not-allowed'
              }`}
            >
              <span>Continue</span>
              <span className="text-[11px] font-normal tracking-normal normal-case text-stone-400">
                {hasSaveData && savedLevelLabel ? savedLevelLabel : 'No Save Data'}
              </span>
            </button>

            <button
              type="button"
              onClick={onLevelSelect}
              onMouseEnter={onButtonHover}
              className="w-full min-h-[40px] px-4 py-2 bg-[#1A1613] hover:bg-[#26201B] active:translate-y-px border border-stone-700/90 hover:border-[#B86B35]/80 text-stone-200 text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase transition-all duration-150 hover:translate-x-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer whitespace-nowrap text-left"
            >
              Level Selection
            </button>

            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Player Records">
              <button
                type="button"
                onClick={onAchievementGallery}
                onMouseEnter={onButtonHover}
                className="min-h-[40px] px-3 py-2 bg-[#1D1610] hover:bg-[#2A1F16] active:translate-y-px border border-[#8C6239]/75 hover:border-[#E3A857] text-amber-200 text-[11px] font-semibold tracking-[0.08em] uppercase transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer whitespace-nowrap flex items-center justify-between gap-1"
              >
                <span>Achievements</span>
                <span className="font-mono-tabular text-[10px] text-amber-300">
                  {unlockedAchievementCount}/{totalAchievementCount}
                </span>
              </button>

              <button
                type="button"
                onClick={onPerformanceAnalytics}
                onMouseEnter={onButtonHover}
                title={`View analytics & profile for ${playerDisplayName}`}
                className="min-h-[40px] px-3 py-2 bg-[#141B22] hover:bg-[#1D2833] active:translate-y-px border border-sky-700/70 hover:border-sky-400 text-sky-200 text-[11px] font-semibold tracking-[0.08em] uppercase transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer whitespace-nowrap flex items-center justify-between gap-1"
              >
                <span>Analytics</span>
                <span className="font-mono-tabular text-[10px] text-sky-300 truncate max-w-[54px]">
                  Profile
                </span>
              </button>
            </div>

            {gameCompletion.gameCompleted && (
              <>
                <button
                  type="button"
                  onClick={onFinalGameResults}
                  onMouseEnter={onButtonHover}
                  className="w-full min-h-[40px] px-4 py-2 bg-[#231910] hover:bg-[#322316] active:translate-y-px border border-[#E3A857]/80 text-amber-200 text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase transition-all duration-150 hover:translate-x-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer whitespace-nowrap text-left flex items-center justify-between"
                >
                  <span>Final Game Results</span>
                  <span className="font-mono-tabular text-[11px] text-amber-300">
                    {gameCompletion.totalStarsEarned}/{gameCompletion.maxTotalStars}★
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onFinalScientificReport}
                    onMouseEnter={onButtonHover}
                    className="min-h-[38px] px-3 py-1.5 bg-[#1D1813] hover:bg-[#2B221A] border border-[#8C6239]/75 text-amber-200 text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                  >
                    Scientific Report
                  </button>
                  <button
                    type="button"
                    onClick={onWatchEnding}
                    onMouseEnter={onButtonHover}
                    className="min-h-[38px] px-3 py-1.5 bg-[#161F29] hover:bg-[#212E3D] border border-sky-600/70 text-sky-200 text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                  >
                    Watch Ending
                  </button>
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onHowToPlay}
                onMouseEnter={onButtonHover}
                className="min-h-[38px] px-3 py-1.5 bg-[#1A1613] hover:bg-[#26201B] active:translate-y-px border border-stone-700/90 hover:border-[#B87333]/80 text-stone-200 text-xs font-semibold tracking-[0.1em] uppercase transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer whitespace-nowrap text-left"
              >
                How to Play
              </button>

              <button
                type="button"
                onClick={onWatchIntro}
                onMouseEnter={onButtonHover}
                className="min-h-[38px] px-3 py-1.5 bg-[#1A1613] hover:bg-[#26201B] active:translate-y-px border border-stone-700/90 hover:border-[#C5A059]/80 text-amber-200/90 text-xs font-semibold tracking-[0.1em] uppercase transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer whitespace-nowrap text-left"
              >
                Watch Intro
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onSettings}
                onMouseEnter={onButtonHover}
                className="min-h-[38px] px-4 py-1.5 bg-[#1A1613] hover:bg-[#26201B] active:translate-y-px border border-stone-700/90 hover:border-[#B87333]/80 text-stone-200 text-xs font-semibold tracking-[0.12em] uppercase transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer whitespace-nowrap text-left"
              >
                Settings
              </button>

              <button
                type="button"
                onClick={onCredits}
                onMouseEnter={onButtonHover}
                className="min-h-[38px] px-4 py-1.5 bg-[#1A1613] hover:bg-[#26201B] active:translate-y-px border border-stone-700/90 hover:border-[#B87333]/80 text-stone-200 text-xs font-semibold tracking-[0.12em] uppercase transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer whitespace-nowrap text-left"
              >
                Credits
              </button>
            </div>

            <button
              type="button"
              onClick={onExit}
              onMouseEnter={onButtonHover}
              className="w-full min-h-[38px] px-4 py-1.5 bg-[#151210] hover:bg-[#231915] active:translate-y-px border border-stone-800 hover:border-[#D95B16]/70 text-stone-400 hover:text-stone-200 text-xs font-semibold tracking-[0.12em] uppercase transition-all duration-150 hover:translate-x-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer whitespace-nowrap text-left"
            >
              Exit
            </button>
          </div>
        </nav>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-stone-400/90 shrink-0">
        <span>Arrow keys / Tab to navigate · Enter to select</span>
        <span className="font-mono-tabular">1280 × 720</span>
      </footer>
    </div>
  );
}
