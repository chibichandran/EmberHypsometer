import { BarometricSimulationSnapshot } from '../barometric/BarometricSimulation';
import { ElevationCalculationSnapshot } from '../elevation/ElevationState';
import { HypsometerSnapshot } from '../hypsometer/HypsometerState';
import { clamp } from '../utils/math';

interface PressureGaugePanelProps {
  barometric: BarometricSimulationSnapshot;
  hypsometer: HypsometerSnapshot;
  elevation: ElevationCalculationSnapshot;
  isInRange: boolean;
  onClose: () => void;
  onButtonHover: () => void;
}

export function PressureGaugePanel({
  barometric,
  hypsometer,
  elevation,
  isInRange,
  onClose,
  onButtonHover,
}: PressureGaugePanelProps) {
  const validatedPressureKpa =
    elevation.puzzleSolved && elevation.calculatedPressureKpa !== null
      ? elevation.calculatedPressureKpa
      : null;
  const validatedPressureMmHg =
    elevation.puzzleSolved && elevation.calculatedPressureMmHg !== null
      ? elevation.calculatedPressureMmHg
      : null;

  // Dial angle: 50 kPa -> -125 deg, 110 kPa -> +125 deg
  const needleDeg =
    validatedPressureKpa !== null
      ? -125 + clamp((validatedPressureKpa - 50) / 60, 0, 1) * 250
      : -125 + clamp(barometric.maxSteamIntensity, 0, 1) * 42;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pressure-gauge-title"
      className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-[#090807]/82 p-3 sm:p-5"
    >
      <div className="relative w-full max-w-xl max-h-[calc(100dvh-1.5rem)] overflow-y-auto bg-forged-panel border-2 border-[#C5A059] p-4 sm:p-6 shadow-2xl space-y-4">
        <header className="flex items-start justify-between gap-3 border-b border-stone-800 pb-3">
          <div>
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
              Manifold Instrument · Copper Conduit
            </p>
            <h2 id="pressure-gauge-title" className="font-display text-xl font-bold text-amber-50 mt-0.5">
              Bourdon Manifold Pressure Gauge
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            onMouseEnter={onButtonHover}
            className="min-h-[36px] px-3.5 py-1.5 bg-[#1D1815] hover:bg-[#2A221D] border border-stone-700 hover:border-[#C5A059] text-stone-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Close (Esc)
          </button>
        </header>

        {!isInRange && (
          <div className="border border-amber-700/60 bg-amber-950/30 px-3 py-2 text-xs text-amber-200">
            Remote Inspection Mode — walk near the overhead Brass Pressure Gauge to examine it up close.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* SVG Bourdon Dial */}
          <div className="sm:col-span-5 flex flex-col items-center justify-center border border-stone-800 bg-[#120F0D] p-4">
            <svg viewBox="0 0 180 180" className="w-40 h-40" role="img" aria-label="Bourdon Manifold Pressure Dial">
              <circle cx="90" cy="90" r="78" fill="#181411" stroke="#C5A059" strokeWidth="6" />
              <circle cx="90" cy="90" r="68" fill="#110E0C" stroke="#5A4024" strokeWidth="1.5" />

              {Array.from({ length: 13 }, (_, idx) => {
                const deg = -125 + (idx / 12) * 250;
                const rad = ((deg - 90) * Math.PI) / 180;
                const rIn = idx % 2 === 0 ? 54 : 59;
                const rOut = 66;
                return (
                  <line
                    key={idx}
                    x1={90 + Math.cos(rad) * rIn}
                    y1={90 + Math.sin(rad) * rIn}
                    x2={90 + Math.cos(rad) * rOut}
                    y2={90 + Math.sin(rad) * rOut}
                    stroke={idx % 2 === 0 ? '#E8D8B5' : '#8C6239'}
                    strokeWidth={idx % 2 === 0 ? 2 : 1.2}
                  />
                );
              })}

              <text x="90" y="42" textAnchor="middle" fill="#C5A059" fontSize="9" fontFamily="var(--font-mono)">
                kPa
              </text>
              <text x="44" y="138" textAnchor="middle" fill="#A8A29E" fontSize="8" fontFamily="var(--font-mono)">
                50
              </text>
              <text x="90" y="29" textAnchor="middle" fill="#A8A29E" fontSize="8" fontFamily="var(--font-mono)">
                80
              </text>
              <text x="136" y="138" textAnchor="middle" fill="#A8A29E" fontSize="8" fontFamily="var(--font-mono)">
                110
              </text>

              <g transform={`rotate(${needleDeg} 90 90)`}>
                <line
                  x1="90"
                  y1="96"
                  x2="90"
                  y2="34"
                  stroke={validatedPressureKpa !== null ? '#FF6B35' : '#7895B2'}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
              <circle cx="90" cy="90" r="7" fill="#C5A059" stroke="#242424" strokeWidth="2" />
              <circle
                cx="90"
                cy="144"
                r="4"
                fill={validatedPressureKpa !== null ? '#10B981' : '#38BDF8'}
              />
            </svg>
            <div className="font-mono-tabular text-xs font-bold mt-2 text-center">
              {validatedPressureKpa !== null ? (
                <span className="text-emerald-300">
                  {validatedPressureKpa.toFixed(2)} kPa
                  {validatedPressureMmHg !== null
                    ? ` (${validatedPressureMmHg.toFixed(1)} mmHg)`
                    : ''}
                </span>
              ) : (
                <span className="text-sky-300">Awaiting Validated Survey</span>
              )}
            </div>
          </div>

          {/* Instrument Readiness & Permitted Derived Status */}
          <div className="sm:col-span-7 space-y-2.5 text-xs">
            <div className="border border-stone-800 bg-[#14100D] p-3 space-y-1.5">
              <div className="text-[10px] uppercase tracking-wider text-[#D48349] font-semibold">
                Conduit &amp; Experiment Status
              </div>
              <dl className="space-y-1">
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-400">Boiler Columns Active</dt>
                  <dd className="font-mono-tabular text-stone-100">
                    {barometric.boilingTubeCount} / 3 Boiling
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-400">Steam Conduit Activity</dt>
                  <dd className="font-mono-tabular text-sky-300">
                    {Math.round(barometric.maxSteamIntensity * 100)}%
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-400">Hypsometer Calibration</dt>
                  <dd className="font-mono-tabular text-amber-200">
                    {hypsometer.calibrationStatusLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-400">Elevation Workbench</dt>
                  <dd className="font-mono-tabular text-stone-100">{elevation.stageLabel}</dd>
                </div>
              </dl>
            </div>

            <div className="border border-[#8C6239]/60 bg-[#1A140F] p-3 text-stone-300 leading-relaxed">
              {validatedPressureKpa !== null ? (
                <>
                  <strong className="text-emerald-300">Survey Verified:</strong>{' '}
                  The Bourdon dial now reflects your validated Antoine atmospheric pressure calculation (
                  <span className="font-mono-tabular text-amber-200">
                    {validatedPressureKpa.toFixed(2)} kPa
                  </span>
                  {elevation.accuracyAssessment
                    ? ` · ${elevation.accuracyAssessment.label}`
                    : ''}
                  ).
                </>
              ) : (
                <>
                  <strong className="text-sky-300">Unverified Conduit:</strong>{' '}
                  Local atmospheric pressure cannot be read directly before completing boiling observations, two-point hypsometer calibration, and submitting your Stage F calculation at the Workbench.
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
