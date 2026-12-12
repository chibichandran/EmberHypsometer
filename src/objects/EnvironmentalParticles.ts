import { FORGE_PALETTE } from '../assets/ForgePalette';
import { hexToRgba } from '../utils/color';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../utils/constants';
import { clamp, randomRange } from '../utils/math';
import { ParticleDensity } from '../utils/storage';

export type AtmosphericParticleKind =
  | 'spark'
  | 'dust'
  | 'ash'
  | 'snow'
  | 'wind_streak'
  | 'frost'
  | 'celebration'
  | 'steam';

export interface AtmosphericParticle {
  active: boolean;
  kind: AtmosphericParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  lifetime: number;
  phase: number;
  alpha: number;
  color?: string;
}

export class EnvironmentalParticlePool {
  public readonly particles: AtmosphericParticle[] = [];

  constructor(capacity = 140) {
    for (let i = 0; i < capacity; i++) {
      this.particles.push({
        active: false,
        kind: 'dust',
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 1.5,
        age: 0,
        lifetime: 4,
        phase: 0,
        alpha: 0.3,
      });
    }
  }

  public spawnSpark(x: number, y: number, boost = 1): boolean {
    const slot = this.acquire();
    if (!slot) return false;
    slot.kind = 'spark';
    slot.x = x;
    slot.y = y;
    slot.vx = randomRange(-55, 68) * boost;
    slot.vy = randomRange(-135, -75) * boost;
    slot.size = randomRange(1.1, 2.2);
    slot.age = 0;
    slot.lifetime = randomRange(0.45, 0.95);
    slot.phase = randomRange(0, Math.PI * 2);
    slot.alpha = randomRange(0.75, 1);
    return true;
  }

  public spawnDust(): boolean {
    const slot = this.acquire();
    if (!slot) return false;
    slot.kind = 'dust';
    slot.x = randomRange(60, LOGICAL_WIDTH - 60);
    slot.y = randomRange(80, LOGICAL_HEIGHT - 120);
    slot.vx = randomRange(-8, 8);
    slot.vy = randomRange(-6, 4);
    slot.size = randomRange(1.0, 2.2);
    slot.age = 0;
    slot.lifetime = randomRange(5.5, 9.5);
    slot.phase = randomRange(0, Math.PI * 2);
    slot.alpha = randomRange(0.14, 0.32);
    return true;
  }

  public spawnAsh(x: number, y: number): boolean {
    const slot = this.acquire();
    if (!slot) return false;
    slot.kind = 'ash';
    slot.x = x;
    slot.y = y;
    slot.vx = randomRange(6, 22);
    slot.vy = randomRange(10, 24);
    slot.size = randomRange(1.4, 2.8);
    slot.age = 0;
    slot.lifetime = randomRange(4.5, 7.8);
    slot.phase = randomRange(0, Math.PI * 2);
    slot.alpha = randomRange(0.22, 0.45);
    return true;
  }

  public spawnSnow(
    windDirectionSign: number,
    windIntensityPct: number,
    snowfallIntensity: number,
  ): boolean {
    const slot = this.acquire();
    if (!slot) return false;
    const windRatio = clamp(windIntensityPct / 100, 0.1, 1);
    const dir = windDirectionSign >= 0 ? 1 : -1;
    slot.kind = 'snow';
    slot.x = dir > 0 ? randomRange(-40, LOGICAL_WIDTH * 0.92) : randomRange(LOGICAL_WIDTH * 0.08, LOGICAL_WIDTH + 40);
    slot.y = randomRange(44, 160);
    slot.vx = dir * (28 + windRatio * 120 + randomRange(-12, 18));
    slot.vy = 42 + snowfallIntensity * 46 + randomRange(0, 22);
    slot.size = randomRange(1.5, 3.2);
    slot.age = 0;
    slot.lifetime = randomRange(3.2, 6.2);
    slot.phase = randomRange(0, Math.PI * 2);
    slot.alpha = randomRange(0.32, 0.68) * clamp(0.55 + snowfallIntensity * 0.5, 0.4, 1);
    return true;
  }

  public spawnWindStreak(windDirectionSign: number, windIntensityPct: number): boolean {
    const slot = this.acquire();
    if (!slot) return false;
    const windRatio = clamp(windIntensityPct / 100, 0.15, 1);
    const dir = windDirectionSign >= 0 ? 1 : -1;
    slot.kind = 'wind_streak';
    slot.x = dir > 0 ? randomRange(-80, LOGICAL_WIDTH * 0.6) : randomRange(LOGICAL_WIDTH * 0.4, LOGICAL_WIDTH + 80);
    slot.y = randomRange(90, 560);
    slot.vx = dir * (160 + windRatio * 220);
    slot.vy = randomRange(6, 20);
    slot.size = 18 + windRatio * 28;
    slot.age = 0;
    slot.lifetime = randomRange(0.9, 1.8);
    slot.phase = randomRange(0, Math.PI * 2);
    slot.alpha = randomRange(0.12, 0.28) * windRatio;
    return true;
  }

  public spawnFrost(windDirectionSign: number, windIntensityPct: number): boolean {
    const slot = this.acquire();
    if (!slot) return false;
    const dir = windDirectionSign >= 0 ? 1 : -1;
    const windRatio = clamp(windIntensityPct / 100, 0.1, 1);
    slot.kind = 'frost';
    slot.x = randomRange(40, LOGICAL_WIDTH - 40);
    slot.y = randomRange(110, 565);
    slot.vx = dir * (10 + windRatio * 34) + randomRange(-8, 8);
    slot.vy = randomRange(-6, 12);
    slot.size = randomRange(1.2, 2.5);
    slot.age = 0;
    slot.lifetime = randomRange(2.2, 4.4);
    slot.phase = randomRange(0, Math.PI * 2);
    slot.alpha = randomRange(0.22, 0.55);
    slot.color = FORGE_PALETTE.frostWhite;
    return true;
  }

  public spawnSteam(x: number, y: number, windDriftX = 0): boolean {
    const slot = this.acquire();
    if (!slot) return false;
    slot.kind = 'steam';
    slot.x = x + randomRange(-8, 8);
    slot.y = y;
    slot.vx = windDriftX + randomRange(-6, 6);
    slot.vy = randomRange(-32, -18);
    slot.size = randomRange(3.2, 6.2);
    slot.age = 0;
    slot.lifetime = randomRange(1.0, 2.1);
    slot.phase = randomRange(0, Math.PI * 2);
    slot.alpha = randomRange(0.18, 0.36);
    slot.color = FORGE_PALETTE.frostWhite;
    return true;
  }

  public spawnCelebrationBurst(
    x: number,
    y: number,
    count = 14,
    accentColor: string = FORGE_PALETTE.emberHot,
  ): number {
    const capped = Math.min(20, Math.max(1, Math.floor(count)));
    let spawned = 0;
    for (let i = 0; i < capped; i++) {
      const slot = this.acquire();
      if (!slot) break;
      const angle = (i / capped) * Math.PI * 2 + randomRange(-0.2, 0.2);
      const speed = randomRange(45, 135);
      slot.kind = 'celebration';
      slot.x = x;
      slot.y = y;
      slot.vx = Math.cos(angle) * speed;
      slot.vy = Math.sin(angle) * speed - 48;
      slot.size = randomRange(1.8, 3.4);
      slot.age = 0;
      slot.lifetime = randomRange(0.75, 1.35);
      slot.phase = randomRange(0, Math.PI * 2);
      slot.alpha = randomRange(0.75, 1.0);
      slot.color = i % 3 === 0 ? FORGE_PALETTE.hearthWhite : i % 2 === 0 ? accentColor : FORGE_PALETTE.brassAntique;
      spawned += 1;
    }
    return spawned;
  }

  private acquire(): AtmosphericParticle | null {
    for (let i = 0; i < this.particles.length; i++) {
      if (!this.particles[i].active) {
        this.particles[i].active = true;
        return this.particles[i];
      }
    }
    return null;
  }

  public render(ctx: CanvasRenderingContext2D, density: ParticleDensity): void {
    const stride = density === 'low' ? 3 : density === 'medium' ? 2 : 1;
    ctx.save();

    for (let i = 0; i < this.particles.length; i += stride) {
      const p = this.particles[i];
      if (!p.active) continue;

      const t = clamp(p.age / p.lifetime, 0, 1);
      const fadeIn = clamp(t * 4, 0, 1);
      const fadeOut = 1 - Math.pow(t, 1.6);
      const alpha = p.alpha * fadeIn * fadeOut;
      if (alpha <= 0.01) continue;

      if (p.kind === 'spark') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = hexToRgba(FORGE_PALETTE.hearthWhite, alpha);
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.stroke();

        ctx.fillStyle = hexToRgba(FORGE_PALETTE.amberGlow, alpha * 0.9);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'dust') {
        ctx.fillStyle = hexToRgba(FORGE_PALETTE.dustMote, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'snow') {
        ctx.fillStyle = hexToRgba(FORGE_PALETTE.iceHighlight, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'wind_streak') {
        ctx.strokeStyle = hexToRgba(FORGE_PALETTE.snowMist, alpha);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - Math.sign(p.vx) * p.size, p.y - p.vy * 0.08);
        ctx.stroke();
      } else if (p.kind === 'frost') {
        const twinkle = 0.72 + Math.sin(p.age * 5 + p.phase) * 0.28;
        ctx.fillStyle = hexToRgba(p.color ?? FORGE_PALETTE.frostWhite, alpha * twinkle);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'steam') {
        const expand = 1 + t * 0.85;
        ctx.fillStyle = hexToRgba(p.color ?? FORGE_PALETTE.frostWhite, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * expand, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'celebration') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = hexToRgba(p.color ?? FORGE_PALETTE.emberHot, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = hexToRgba(FORGE_PALETTE.ashFlake, alpha);
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.35, p.size, p.size * 0.7);
      }
    }

    ctx.restore();
  }

  public clear(): void {
    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].active = false;
    }
  }
}
