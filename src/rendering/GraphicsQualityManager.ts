import { ParticleDensity } from '../utils/storage';

export type GraphicsQualityPreset = 'low' | 'medium' | 'high';

export interface GraphicsQualityProfile {
  readonly preset: GraphicsQualityPreset;
  readonly label: string;
  readonly description: string;
  readonly particleDensity: ParticleDensity;
  readonly particleSpawnScale: number;
  readonly enableDynamicLightShafts: boolean;
  readonly enableMovingShadows: boolean;
  readonly enableHeatShimmer: boolean;
  readonly enableSurfaceReflections: boolean;
  readonly enableAlpineFog: boolean;
}

const QUALITY_PROFILES: Readonly<Record<GraphicsQualityPreset, GraphicsQualityProfile>> = {
  low: {
    preset: 'low',
    label: 'Low',
    description: 'Reduced particle counts, simplified lighting, and minimal atmospheric effects.',
    particleDensity: 'low',
    particleSpawnScale: 0.45,
    enableDynamicLightShafts: false,
    enableMovingShadows: false,
    enableHeatShimmer: false,
    enableSurfaceReflections: false,
    enableAlpineFog: false,
  },
  medium: {
    preset: 'medium',
    label: 'Medium',
    description: 'Balanced particles, warm hearth illumination, and standard environmental animations.',
    particleDensity: 'medium',
    particleSpawnScale: 0.75,
    enableDynamicLightShafts: true,
    enableMovingShadows: true,
    enableHeatShimmer: false,
    enableSurfaceReflections: true,
    enableAlpineFog: true,
  },
  high: {
    preset: 'high',
    label: 'High',
    description: 'Enhanced embers, snow, frost mist, heat shimmer, moving shadows, and rich reflections.',
    particleDensity: 'high',
    particleSpawnScale: 1.0,
    enableDynamicLightShafts: true,
    enableMovingShadows: true,
    enableHeatShimmer: true,
    enableSurfaceReflections: true,
    enableAlpineFog: true,
  },
};

export function isValidGraphicsQuality(value: unknown): value is GraphicsQualityPreset {
  return value === 'low' || value === 'medium' || value === 'high';
}

export function getGraphicsQualityProfile(
  preset: GraphicsQualityPreset,
  reducedMotion = false,
): GraphicsQualityProfile {
  const base = QUALITY_PROFILES[preset] ?? QUALITY_PROFILES.high;
  if (!reducedMotion) {
    return base;
  }
  return {
    ...base,
    enableHeatShimmer: false,
    enableMovingShadows: false,
  };
}

export class GraphicsQualityManager {
  private preset: GraphicsQualityPreset = 'high';
  private reducedMotion = false;

  public configure(preset: GraphicsQualityPreset, reducedMotion: boolean): void {
    this.preset = isValidGraphicsQuality(preset) ? preset : 'high';
    this.reducedMotion = Boolean(reducedMotion);
  }

  public getPreset(): GraphicsQualityPreset {
    return this.preset;
  }

  public getProfile(): GraphicsQualityProfile {
    return getGraphicsQualityProfile(this.preset, this.reducedMotion);
  }
}
