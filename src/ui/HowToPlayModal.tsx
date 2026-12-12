interface HowToPlayModalProps {
  onClose: () => void;
  onButtonHover: () => void;
}

const SYSTEM_GUIDE = [
  {
    title: 'Movement & Interactions',
    detail:
      'Use A/D or Arrow Left/Right to walk, W/Arrow Up to jump onto platforms, E to operate nearby workstations, Q to cycle overlapping stations, and Space to pump bellows.',
  },
  {
    title: 'Thermal, Gear & Barometric Flow',
    detail:
      'Load charcoal, ignite the Cinder Hearth, balance airflow (60–80%), couple the gear drive, boil all 3 Barometric Tubes, check manifold readiness on the Pressure Gauge, calibrate the Hypsometer (0.0°C & 100.0°C), and compute site elevation at the Workbench.',
  },
  {
    title: 'Records, Achievements & Analytics',
    detail:
      'Track 30 Achievements across 7 categories, customize your Player Profile, explore 12 analytical charts, inspect experiment journals, and export verified CSV reports or print summaries from the Main Menu.',
  },
  {
    title: 'Audio, Graphics & Accessibility',
    detail:
      'Adjust independent Master, Music, Ambient, and SFX sliders, choose Low/Medium/High graphics presets, toggle Reduced Motion, and replay the opening prologue via Watch Intro.',
  },
] as const;

export function HowToPlayModal({ onClose, onButtonHover }: HowToPlayModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-play-title"
      className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-[#090807]/84 p-3 sm:p-6 overflow-y-auto animate-eh-fade"
    >
      <div className="relative w-full max-w-3xl bg-forged-panel border border-[#C5A059]/75 p-4 sm:p-7 shadow-2xl space-y-5 max-h-[calc(100dvh-1.5rem)] overflow-y-auto animate-eh-panel">
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#C5A059]/80" />
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#C5A059]/80" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#C5A059]/80" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#C5A059]/80" />

        <header className="flex items-center justify-between gap-4 border-b border-stone-800 pb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
              Artificer Manual
            </p>
            <h2 id="how-to-play-title" className="font-display text-2xl font-bold text-stone-50 mt-1">
              How to Play
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            onMouseEnter={onButtonHover}
            className="min-h-[40px] px-4 py-2 bg-[#1D1815] hover:bg-[#2A221D] border border-stone-700 hover:border-[#B87333]/70 text-stone-200 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            Back
          </button>
        </header>

        <section className="border border-[#C5A059]/45 bg-[#181411] p-4 space-y-2">
          <h3 className="text-sm font-semibold text-amber-300">
            Campaign Overview · Foothill Forge &amp; High Ridge Hearth
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-stone-300">
            In <strong className="text-stone-100">Foothill Forge</strong>, gather charcoal, fire the Cinder Hearth, regulate Bellows &amp; Coupled Gears, boil all 3 Barometric Tubes, calibrate the Brass Hypsometer (<span className="font-mono-tabular text-stone-100">0.0°C</span> &amp; <span className="font-mono-tabular text-stone-100">100.0°C</span> standards within <span className="font-mono-tabular text-stone-100">±0.3°C</span>), and complete <strong className="text-amber-200">The Forge Master&apos;s Trial</strong> to unlock <strong className="text-sky-200">High Ridge Hearth</strong>.
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-stone-300">
            In <strong className="text-sky-200">High Ridge Hearth</strong>, adjust the Wind Shield against <span className="font-mono-tabular text-stone-100">-10°C</span> alpine gusts, assemble <strong className="text-amber-200">The Frozen Transmission</strong>, resolve cold sensor drift, survey mountain elevation, and complete <strong className="text-amber-200">The Summit Master&apos;s Trial</strong>.
          </p>
        </section>

        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-stone-100">
              Field Instrument &amp; Control Reference
            </h3>
            <span className="text-xs text-stone-400">18 Workstations · 110 Objectives</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SYSTEM_GUIDE.map((item, idx) => (
              <div
                key={item.title}
                className="border border-stone-800 bg-[#14110F] p-3.5 space-y-1"
              >
                <h4 className="text-xs sm:text-sm font-semibold text-stone-100">
                  0{idx + 1}. {item.title}
                </h4>
                <p className="text-xs leading-relaxed text-stone-400">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="flex justify-end border-t border-stone-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            onMouseEnter={onButtonHover}
            className="min-h-[42px] px-6 py-2 bg-[#D95B16] hover:bg-[#EA6A22] active:translate-y-px text-stone-950 text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            Return
          </button>
        </footer>
      </div>
    </div>
  );
}
