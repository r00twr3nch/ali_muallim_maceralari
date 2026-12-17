import * as Phaser from 'phaser';
import { DPR } from './view';

/** need: gezegeni doğru yörüngede tutan çekim değeri. Güneşe yakın gezegen daha hızlıdır. */
export const PLANETS = [
  { key: 'dunya', name: 'Dünya', v: 90, need: 72, ring: 0.42, size: 0.085 },
  { key: 'mars', name: 'Mars', v: 70, need: 47, ring: 0.68, size: 0.066 },
  { key: 'jupiter', name: 'Jüpiter', v: 40, need: 26, ring: 0.95, size: 0.13 },
] as const;

const HOLD_MS = 900;
const TILT = 0.62;

export type Pull = 'az' | 'cok' | 'tamam';

export class OrbitScene extends Phaser.Scene {
  /** Sürgüdeki çekim değeri (10-100). */
  gravity = 50;
  active = 0;
  onPull: (p: Pull) => void = () => {};
  onLock: (index: number) => void = () => {};
  private rings!: Phaser.GameObjects.Graphics;
  private bodies: Phaser.GameObjects.Image[] = [];
  private radius: number[] = [];
  private angle: number[] = [];
  private held = 0;

  constructor() {
    super('orbit');
  }

  create(): void {
    this.active = 0;
    this.held = 0;
    this.gravity = 50;
    this.radius = PLANETS.map((p) => p.ring * 1.15);
    this.angle = [0.4, 2.5, 4.4];
    this.add.image(0, 0, 'sky').setOrigin(0).setName('sky');
    this.rings = this.add.graphics();
    const halo = this.add.image(0, 0, 'sunglow').setName('halo').setBlendMode(Phaser.BlendModes.ADD);
    this.add.image(0, 0, 'sun').setName('sun').setDepth(1000);
    this.tweens.add({ targets: halo, alpha: 0.65, duration: 1600, yoyo: true, repeat: -1 });
    this.bodies = PLANETS.map((p) => this.add.image(0, 0, `g-${p.key}`));
  }

  update(time: number, delta: number): void {
    const [w, h] = [this.scale.width, this.scale.height];
    const R = Math.min(w * 0.46, (h * 0.33) / TILT);
    const [cx, cy] = [w / 2, h * 0.45];
    const named = (n: string) => this.children.getByName(n) as Phaser.GameObjects.Image;
    named('sky').setScale(Math.max(w / 1600, h / 1100));
    named('sun').setPosition(cx, cy).setDisplaySize(R * 0.34, R * 0.34);
    named('halo').setPosition(cx, cy).setDisplaySize(R * 1.2, R * 1.2);

    const g = this.rings.clear();
    PLANETS.forEach((p, i) => {
      const locked = i < this.active;
      const current = i === this.active;
      let goal: number = p.ring;
      if (current) goal = Math.min(p.ring * 1.7, 1.2, (p.ring * p.need) / this.gravity);
      else if (!locked) goal = p.ring * (1.12 + 0.12 * Math.sin(time / 700 + i * 2));
      this.radius[i] += (goal - this.radius[i]) * Math.min(1, delta / 160);
      const r = this.radius[i];
      this.angle[i] += ((delta / 1000) * p.v) / 85;

      const progress = current ? this.held / HOLD_MS : 0;
      g.lineStyle((current ? 3.5 : 2) * DPR, locked || progress > 0 ? 0x5fe0a0 : current ? 0xf3c95f : 0x9cc4d8, current || locked ? 0.95 : 0.35);
      this.dashes(g, cx, cy, p.ring * R, locked ? 1 : 0.55);
      if (current) {
        g.lineStyle(1.5 * DPR, 0xffffff, 0.35);
        this.dashes(g, cx, cy, r * R, 0.25);
      }
      const x = cx + Math.cos(this.angle[i]) * r * R;
      const dy = Math.sin(this.angle[i]) * r * R * TILT;
      const size = p.size * R * 2 * (1 + (dy / R) * 0.22);
      this.bodies[i].setPosition(x, cy + dy).setDisplaySize(size, size).setDepth(1000 + dy).setAlpha(locked || current ? 1 : 0.6);

      if (current) {
        const off = r / p.ring - 1;
        const good = Math.abs(off) < 0.05 && Math.abs(goal / p.ring - 1) < 0.05;
        this.onPull(good ? 'tamam' : off > 0 ? 'az' : 'cok');
        this.held = good ? this.held + delta : 0;
      }
    });
    if (this.active < PLANETS.length && this.held >= HOLD_MS) {
      this.held = 0;
      this.active++;
      this.onLock(this.active - 1);
    }
  }

  private dashes(g: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number, fill: number): void {
    const n = 60;
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i / n) * Math.PI * 2, ((i + fill) / n) * Math.PI * 2];
      g.lineBetween(cx + Math.cos(a) * r, cy + Math.sin(a) * r * TILT, cx + Math.cos(b) * r, cy + Math.sin(b) * r * TILT);
    }
  }
}
