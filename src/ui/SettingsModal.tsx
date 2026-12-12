import { GraphicsQualityPreset } from '../rendering/GraphicsQualityManager';
import { GameSettings } from '../utils/storage';

interface SettingsModalProps {
  settings: GameSettings;
  isFullscreen: boolean;
  onUpdate: (partial: Partial<GameSettings>) => void;
  onPreviewAudio: () => void;
  onToggleFullscreen: () => void;
  onReset: () => void;
  onClose: () => void;
  onButtonHover: () => void;
}

const QUALITY_OPTIONS: readonly { value: GraphicsQualityPreset; label: string; hint: string }[] = [
  { value: 'low', label: 'Low', hint: 'Reduced particles & simplified lighting' },
  { value: 'medium', label: 'Medium', hint: 'Balanced atmosphere & reflections' },
  { value: 'high', label: 'High', hint: 'Enhanced particles, shimmer & shadows' },
];

export function SettingsModal({
  settings,
  isFullscreen,
  onUpdate,
  onPreviewAudio,
  onToggleFullscreen,
  onReset,
  onClose,
  onButtonHover,
}: SettingsModalProps) {
  const formatPercent = (value: number): string => `${Math.round(value * 100)}%`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#090807]/86 p-3 sm:p-5 overflow-y-auto animate-eh-fade"
    >
      <div className="relative w-full max-w-2xl bg-forged-panel border border-[#C5A059]/85 p-4 sm:p-5 shadow-2xl space-y-3 max-h-[calc(100dvh-1.5rem)] overflow-y-auto animate-eh-panel">
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#C5A059]/80" />
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#C5A059]/80" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#C5A059]/80" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#C5A059]/80" />

        <header className="flex items-center justify-between gap-4 border-b border-stone-800 pb-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
              Configuration
            </p>
            <h2 id="settings-title" className="font-display text-xl sm:text-2xl font-bold text-stone-50 mt-0.5">
              Audio, Graphics &amp; Accessibility Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            onMouseEnter={onButtonHover}
            className="min-h-[36px] px-3.5 py-1.5 bg-[#1D1815] hover:bg-[#2A221D] border border-stone-700 hover:border-[#C5A059] text-stone-200 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            Back
          </button>
        </header>

        <div className="space-y-3">
          {/* Audio Channels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <label htmlFor="master-volume" className="text-stone-200 font-medium">
                  Master Volume
                </label>
                <span className="font-mono-tabular text-xs text-amber-300">
                  {formatPercent(settings.masterVolume)}
                </span>
              </div>
              <input
                id="master-volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.masterVolume}
                onChange={(event) => onUpdate({ masterVolume: Number.parseFloat(event.target.value) })}
                className="w-full accent-[#FF6B35] cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <label htmlFor="music-volume" className="text-stone-200 font-medium">
                  Music Volume
                </label>
                <span className="font-mono-tabular text-xs text-amber-300">
                  {formatPercent(settings.musicVolume)}
                </span>
              </div>
              <input
                id="music-volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.musicVolume}
                onChange={(event) => onUpdate({ musicVolume: Number.parseFloat(event.target.value) })}
                className="w-full accent-[#C5A059] cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <label htmlFor="ambient-volume" className="text-stone-200 font-medium">
                  Ambient Sound Volume
                </label>
                <span className="font-mono-tabular text-xs text-sky-300">
                  {formatPercent(settings.ambientVolume)}
                </span>
              </div>
              <input
                id="ambient-volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.ambientVolume}
                onChange={(event) => onUpdate({ ambientVolume: Number.parseFloat(event.target.value) })}
                className="w-full accent-[#7895B2] cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <label htmlFor="sfx-volume" className="text-stone-200 font-medium">
                  Sound Effects Volume
                </label>
                <span className="font-mono-tabular text-xs text-amber-300">
                  {formatPercent(settings.sfxVolume)}
                </span>
              </div>
              <input
                id="sfx-volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.sfxVolume}
                onChange={(event) => onUpdate({ sfxVolume: Number.parseFloat(event.target.value) })}
                className="w-full accent-[#FF6B35] cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-stone-800/80">
            <div>
              <p className="text-sm font-medium text-stone-200">Audio Output &amp; Preview</p>
              <p className="text-xs text-stone-400">Mute all channels or test music and chime playback</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPreviewAudio}
                onMouseEnter={onButtonHover}
                className="min-h-[38px] px-3.5 py-1.5 bg-[#161F29] hover:bg-[#212E3D] border border-sky-600/75 text-sky-200 text-xs font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
              >
                Preview Audio
              </button>
              <button
                type="button"
                onClick={() => onUpdate({ muted: !settings.muted })}
                onMouseEnter={onButtonHover}
                aria-pressed={settings.muted}
                className={`min-h-[38px] px-4 py-1.5 border text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  settings.muted
                    ? 'bg-[#2A1710] border-[#FF6B35]/80 text-amber-300'
                    : 'bg-[#1D1815] border-stone-700 text-stone-200 hover:border-[#C5A059]/70'
                }`}
              >
                {settings.muted ? 'Muted' : 'Audio Active'}
              </button>
            </div>
          </div>

          {/* Graphics Quality Presets */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2.5 border-t border-stone-800/80">
            <div>
              <p className="text-sm font-medium text-stone-200">Graphics Quality</p>
              <p className="text-xs text-stone-400">
                {QUALITY_OPTIONS.find((q) => q.value === settings.graphicsQuality)?.hint ??
                  'Adjust particles, dynamic lighting & shadows'}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-[#110E0C] border border-stone-800 p-1 shrink-0">
              {QUALITY_OPTIONS.map((option) => {
                const active = settings.graphicsQuality === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      onUpdate({
                        graphicsQuality: option.value,
                        particleDensity: option.value,
                      })
                    }
                    onMouseEnter={onButtonHover}
                    aria-pressed={active}
                    className={`min-h-[34px] px-3 py-1 text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#FF6B35] text-stone-950'
                        : 'text-stone-300 hover:text-stone-100 hover:bg-[#1E1915]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 border-t border-stone-800/80">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-stone-200">Reduced Motion</p>
                <p className="text-xs text-stone-400">Simplify transitions &amp; shimmer</p>
              </div>
              <button
                type="button"
                onClick={() => onUpdate({ reducedMotion: !settings.reducedMotion })}
                onMouseEnter={onButtonHover}
                aria-pressed={settings.reducedMotion}
                className={`min-h-[36px] px-3.5 py-1.5 border text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  settings.reducedMotion
                    ? 'bg-[#2A1710] border-[#FF6B35]/75 text-amber-300'
                    : 'bg-[#1D1815] border-stone-700 text-stone-200 hover:border-[#C5A059]/70'
                }`}
              >
                {settings.reducedMotion ? 'On' : 'Off'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-stone-200">Skip Intro Cinematic</p>
                <p className="text-xs text-stone-400">Start New Game directly</p>
              </div>
              <button
                type="button"
                onClick={() => onUpdate({ skipIntroByDefault: !settings.skipIntroByDefault })}
                onMouseEnter={onButtonHover}
                aria-pressed={settings.skipIntroByDefault}
                className={`min-h-[36px] px-3.5 py-1.5 border text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  settings.skipIntroByDefault
                    ? 'bg-[#2A1710] border-[#FF6B35]/75 text-amber-300'
                    : 'bg-[#1D1815] border-stone-700 text-stone-200 hover:border-[#C5A059]/70'
                }`}
              >
                {settings.skipIntroByDefault ? 'Skip' : 'Show'}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2.5 border-t border-stone-800/80">
            <div>
              <p className="text-sm font-medium text-stone-200">Display Mode</p>
              <p className="text-xs text-stone-400">Toggle browser fullscreen when permitted</p>
            </div>
            <button
              type="button"
              onClick={onToggleFullscreen}
              onMouseEnter={onButtonHover}
              aria-pressed={isFullscreen}
              className={`min-h-[38px] px-4 py-1.5 border text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                isFullscreen
                  ? 'bg-[#2A1710] border-[#FF6B35]/75 text-amber-300'
                  : 'bg-[#1D1815] border-stone-700 text-stone-200 hover:border-[#C5A059]/70'
              }`}
            >
              {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            </button>
          </div>
        </div>

        <footer className="flex items-center justify-between gap-4 border-t border-stone-800 pt-3.5">
          <button
            type="button"
            onClick={onReset}
            onMouseEnter={onButtonHover}
            className="min-h-[38px] px-4 py-1.5 border border-stone-700 hover:border-stone-500 text-stone-300 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            Restore Defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            onMouseEnter={onButtonHover}
            className="min-h-[40px] px-6 py-1.5 bg-[#FF6B35] hover:bg-[#F5822E] active:translate-y-px text-stone-950 text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  );
}
