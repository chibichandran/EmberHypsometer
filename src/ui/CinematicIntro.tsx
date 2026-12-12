import { useEffect, useState } from 'react';

interface IntroSceneSpec {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly narration: string;
  readonly detail: string;
}

const INTRO_SCENES: readonly IntroSceneSpec[] = [
  {
    id: 'ancient-forge',
    title: 'Scene I — The Ancient Forge',
    subtitle: 'Foothill Valley Workshop',
    narration:
      '“In an age when iron shaped civilization, knowledge became the greatest instrument of discovery. Through fire, steam and precision, an apprentice must uncover the secrets of the mountains.”',
    detail:
      'Beneath blackened oak rafters and vaulted stone masonry, the Cinder Hearth awaits fuel, draft airflow, and steady hands.',
  },
  {
    id: 'scientific-instrument',
    title: 'Scene II — The Scientific Instrument',
    subtitle: 'Bronze Gears, Steam & Brass Calibration',
    narration:
      'Every barometric column responds to the weight of the sky itself—boiling lower as the air grows thin.',
    detail:
      'Couple mechanical gears to drive the bellows, bring three glass water columns to equilibrium, and calibrate the brass hypsometer against certified ice and steam standards.',
  },
  {
    id: 'mountain-expedition',
    title: 'Scene III — The Mountain Expedition',
    subtitle: 'From Valley Floor to Alpine Ridge',
    narration:
      'Beyond the sheltered valley lies High Ridge Hearth, swept by sub-zero winds and fierce atmospheric pressure drops.',
    detail:
      'Master the valley smithy first to unlock the frozen mountain ascent, shield the iron hearth from gusts, and survey high-altitude elevation.',
  },
  {
    id: 'apprentice-journey',
    title: 'Scene IV — The Apprentice’s Journey',
    subtitle: 'Begin at Foothill Forge',
    narration:
      'Observe carefully, conserve charcoal and water, and let verified measurements speak through the scientific ledger.',
    detail:
      'Step onto the stone floor of Foothill Forge to begin your apprenticeship.',
  },
];

interface CinematicIntroProps {
  reducedMotion: boolean;
  onComplete: () => void;
  onButtonHover: () => void;
}

function IntroSceneArtwork({ sceneIndex }: { sceneIndex: number }) {
  if (sceneIndex === 0) {
    return (
      <svg viewBox="0 0 640 240" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="eh-intro-1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#121212" />
            <stop offset="100%" stopColor="#261A12" />
          </linearGradient>
          <radialGradient id="eh-intro-glow" cx="50%" cy="70%" r="45%">
            <stop offset="0%" stopColor="#FFB347" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FF6B35" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#FF6B35" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="240" fill="url(#eh-intro-1)" />
        <rect x="200" y="70" width="240" height="150" fill="#242424" stroke="#C5A059" strokeWidth="2.5" />
        <path d="M 255 220 L 255 142 A 65 55 0 0 1 385 142 L 385 220 Z" fill="#121212" stroke="#B87333" strokeWidth="3" />
        <ellipse cx="320" cy="182" rx="95" ry="56" fill="url(#eh-intro-glow)" />
        <path d="M 282 212 Q 302 152 320 184 Q 338 144 358 212 Z" fill="#FF6B35" />
        <path d="M 296 212 Q 312 175 320 194 Q 330 172 344 212 Z" fill="#FFB347" />
      </svg>
    );
  }
  if (sceneIndex === 1) {
    return (
      <svg viewBox="0 0 640 240" className="w-full h-full" aria-hidden="true">
        <rect width="640" height="240" fill="#141619" />
        <g transform="translate(185, 120)">
          <circle r="52" fill="#2A2016" stroke="#C5A059" strokeWidth="5" strokeDasharray="12 7" />
          <circle r="14" fill="#C5A059" />
        </g>
        <g transform="translate(278, 128)">
          <circle r="36" fill="#241B14" stroke="#B87333" strokeWidth="4" strokeDasharray="9 6" />
          <circle r="10" fill="#FFB347" />
        </g>
        {[385, 435, 485].map((cx) => (
          <g key={cx}>
            <rect x={cx - 12} y="62" width="24" height="126" rx="4" fill="#111A22" stroke="#C5A059" strokeWidth="2.5" />
            <rect x={cx - 9} y="110" width="18" height="74" fill="#7895B2" opacity="0.82" />
            <circle cx={cx} cy="126" r="2.5" fill="#DCE8F2" />
          </g>
        ))}
      </svg>
    );
  }
  if (sceneIndex === 2) {
    return (
      <svg viewBox="0 0 640 240" className="w-full h-full" aria-hidden="true">
        <linearGradient id="eh-intro-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E1C2F" />
          <stop offset="100%" stopColor="#2B4C6F" />
        </linearGradient>
        <rect width="640" height="240" fill="url(#eh-intro-sky)" />
        <polygon points="0,240 120,104 240,192 365,64 495,184 640,108 640,240" fill="#1C293B" />
        <polygon points="365,64 405,114 382,110 365,94 345,114 328,110" fill="#DCE8F2" />
        <circle cx="140" cy="60" r="2.5" fill="#DCE8F2" />
        <circle cx="290" cy="48" r="2" fill="#DCE8F2" />
        <circle cx="510" cy="70" r="2.5" fill="#DCE8F2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 640 240" className="w-full h-full" aria-hidden="true">
      <rect width="640" height="240" fill="#14110E" />
      <rect x="190" y="42" width="260" height="156" fill="#E8D8B5" stroke="#C5A059" strokeWidth="4" />
      <line x1="220" y1="84" x2="420" y2="84" stroke="#8C6239" strokeWidth="2" />
      <line x1="220" y1="112" x2="400" y2="112" stroke="#8C6239" strokeWidth="1.5" />
      <line x1="220" y1="138" x2="380" y2="138" stroke="#8C6239" strokeWidth="1.5" />
      <circle cx="395" cy="162" r="20" fill="#B87333" stroke="#5A3C1E" strokeWidth="2" />
      <text x="395" y="167" textAnchor="middle" fill="#121212" fontSize="12" fontWeight="bold">
        EH
      </text>
    </svg>
  );
}

export function CinematicIntro({
  reducedMotion,
  onComplete,
  onButtonHover,
}: CinematicIntroProps) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const current = INTRO_SCENES[sceneIndex] ?? INTRO_SCENES[0];
  const isLast = sceneIndex >= INTRO_SCENES.length - 1;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onComplete();
      } else if (event.key === 'ArrowRight' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (sceneIndex >= INTRO_SCENES.length - 1) {
          onComplete();
        } else {
          setSceneIndex((idx) => Math.min(INTRO_SCENES.length - 1, idx + 1));
        }
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSceneIndex((idx) => Math.max(0, idx - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sceneIndex, onComplete]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cinematic-intro-title"
      className={`absolute inset-0 z-30 flex items-center justify-center bg-[#090807]/95 p-3 sm:p-6 ${
        reducedMotion ? '' : 'animate-eh-fade'
      }`}
    >
      <div
        className={`relative w-full max-w-3xl max-h-full overflow-y-auto bg-forged-panel border-2 border-[#C5A059] p-4 sm:p-6 shadow-2xl space-y-4 ${
          reducedMotion ? '' : 'animate-eh-panel'
        }`}
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-3">
          <div>
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold">
              Prologue · {sceneIndex + 1} / {INTRO_SCENES.length}
            </p>
            <h2
              id="cinematic-intro-title"
              className="font-display text-xl sm:text-2xl font-bold text-amber-50 mt-0.5"
            >
              {current.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onComplete}
            onMouseEnter={onButtonHover}
            className="min-h-[36px] px-3.5 py-1.5 bg-[#1B1612] hover:bg-[#2A221B] border border-stone-700 hover:border-[#C5A059] text-stone-200 text-xs font-semibold uppercase tracking-wider cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            Skip Intro (Esc)
          </button>
        </header>

        <div className="border border-[#8C6239]/75 bg-[#0F0D0B] aspect-[16/6] overflow-hidden">
          <IntroSceneArtwork sceneIndex={sceneIndex} />
        </div>

        <div className="border border-[#C5A059]/45 bg-[#16120E] p-4 space-y-2">
          <p className="font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[#FFB347]">
            {current.subtitle}
          </p>
          <p className="font-display text-sm sm:text-base text-[#E8D8B5] leading-relaxed">
            {current.narration}
          </p>
          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">{current.detail}</p>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Intro Scenes">
            {INTRO_SCENES.map((scene, idx) => (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={idx === sceneIndex}
                aria-label={scene.title}
                onClick={() => setSceneIndex(idx)}
                className={`h-2.5 transition-all cursor-pointer ${
                  idx === sceneIndex
                    ? 'w-7 bg-[#FFB347]'
                    : 'w-2.5 bg-stone-700 hover:bg-stone-500'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={sceneIndex === 0}
              onClick={() => setSceneIndex((idx) => Math.max(0, idx - 1))}
              onMouseEnter={sceneIndex > 0 ? onButtonHover : undefined}
              className={`min-h-[38px] px-4 py-1.5 border text-xs font-semibold uppercase tracking-wider ${
                sceneIndex === 0
                  ? 'border-stone-800 bg-[#14110F] text-stone-600 cursor-not-allowed'
                  : 'border-stone-700 bg-[#1D1815] hover:bg-[#2A221D] text-stone-200 cursor-pointer'
              }`}
            >
              Previous
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={onComplete}
                onMouseEnter={onButtonHover}
                className="min-h-[38px] px-5 py-1.5 bg-[#FF6B35] hover:bg-[#F5822E] text-stone-950 text-xs font-bold uppercase tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
              >
                Begin Expedition
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSceneIndex((idx) => Math.min(INTRO_SCENES.length - 1, idx + 1))}
                onMouseEnter={onButtonHover}
                className="min-h-[38px] px-5 py-1.5 bg-[#C5A059] hover:bg-[#D8B46C] text-stone-950 text-xs font-bold uppercase tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
              >
                Next Scene →
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
