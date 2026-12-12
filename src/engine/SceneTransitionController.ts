export interface SceneTransitionSnapshot {
  readonly active: boolean;
  readonly opacity: number;
  readonly title: string | null;
  readonly tip: string | null;
}

const SCIENTIFIC_TRANSITION_TIPS: readonly string[] = [
  'Optimal 60–80% airflow maximizes charcoal combustion efficiency without overheating above 1000°C.',
  'Water boils when its saturated vapor pressure equals ambient atmospheric pressure.',
  'Two-point calibration against 0.0°C and 100.0°C standards corrects both zero offset and scale drift.',
  'Higher mountain elevation lowers atmospheric pressure and lowers the boiling temperature of water.',
  'Coaxial compound shafts multiply torque across stages while preserving power conservation (P_out ≤ P_in).',
];

/**
 * Coordinates brief, non-blocking fade transitions between menus and levels
 * without introducing artificial loading delays. Respects reduced-motion settings.
 */
export class SceneTransitionController {
  private active = false;
  private elapsed = 0;
  private duration = 0.38;
  private title: string | null = null;
  private tip: string | null = null;
  private tipCursor = 0;

  public trigger(title: string | null, reducedMotion: boolean): void {
    if (reducedMotion) {
      this.active = false;
      this.elapsed = 0;
      this.title = null;
      this.tip = null;
      return;
    }
    this.active = true;
    this.elapsed = 0;
    this.duration = 0.38;
    this.title = title;
    this.tip = SCIENTIFIC_TRANSITION_TIPS[this.tipCursor % SCIENTIFIC_TRANSITION_TIPS.length];
    this.tipCursor += 1;
  }

  public update(dt: number, reducedMotion: boolean): void {
    if (!this.active) return;
    if (reducedMotion) {
      this.clear();
      return;
    }
    this.elapsed += Math.max(0, dt);
    if (this.elapsed >= this.duration) {
      this.clear();
    }
  }

  public isBlockingInput(): boolean {
    return this.active && this.elapsed < this.duration * 0.45;
  }

  public clear(): void {
    this.active = false;
    this.elapsed = 0;
    this.title = null;
    this.tip = null;
  }

  public getSnapshot(): SceneTransitionSnapshot {
    if (!this.active) {
      return {
        active: false,
        opacity: 0,
        title: null,
        tip: null,
      };
    }
    const progress = Math.min(1, Math.max(0, this.elapsed / this.duration));
    const opacity = progress < 0.25 ? progress / 0.25 : Math.max(0, 1 - (progress - 0.25) / 0.75);
    return {
      active: true,
      opacity: Math.round(opacity * 100) / 100,
      title: this.title,
      tip: this.tip,
    };
  }
}
