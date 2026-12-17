import * as Phaser from 'phaser';
import type { StepId } from '../core/state';
import { DPR, canvas } from './view';

export interface SkyTarget {
  step: StepId;
  x: number;
  y: number;
  /** Takımyıldızı noktaları (koordinat birimi) ve bunları bağlayan çizgiler. */
  stars: [number, number][];
  lines: [number, number][];
}

export const SKY_TARGETS: SkyTarget[] = [
  {
    step: 'ayet-rahman', x: 5, y: 8, // Güneş ve ışınları
    stars: [[0, 0.9], [0.65, 0.65], [0.9, 0], [0.65, -0.65], [0, -0.9], [-0.65, -0.65], [-0.9, 0], [-0.65, 0.65], [0, 1.5], [1.5, 0], [0, -1.5], [-1.5, 0]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [0, 8], [2, 9], [4, 10], [6, 11]],
  },
  {
    step: 'ayet-mulk', x: 14, y: 9, // Mercek
    stars: [[0, 1.2], [0.85, 0.85], [1.2, 0], [0.85, -0.85], [0, -1.2], [-0.85, -0.85], [-1.2, 0], [-0.85, 0.85]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]],
  },
  {
    step: 'ayet-nahl', x: 16, y: 3, // Arı
    stars: [[-1.3, 0], [-0.5, 0.5], [0.6, 0.45], [1.2, 0], [0.6, -0.45], [-0.5, -0.5], [-0.3, 1.5], [0.8, 1.4], [0, 0.5], [0, -0.5]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 6], [6, 8], [8, 7], [7, 2], [8, 9]],
  },
  {
    step: 'ayet-enam', x: 4, y: 2, // Filiz
    stars: [[0, -1.4], [0, -0.4], [0, 0.5], [-1.1, 1], [-0.9, 0.1], [1.1, 1.3], [0.9, 0.3]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1], [2, 5], [5, 6], [6, 2]],
  },
];

const WORLD = { w: 20, h: 12 };
const HOLD_MS = 600;

export class TelescopeScene extends Phaser.Scene {
  /** Teleskobun baktığı koordinat. */
  look = { x: 10, y: 6 };
  onLook: (x: number, y: number) => void = () => {};
  private target: SkyTarget | null = null;
  private onFound: (() => void) | null = null;
  private held = 0;
  private reveal = 0;
  private art!: Phaser.GameObjects.Graphics;
  private sky!: Phaser.GameObjects.Image;
  private lens!: Phaser.GameObjects.Image;
  private keys?: Phaser.Types.Input.Keyboard.CursorKeys;

  constructor() {
    super('telescope');
  }

  create(): void {
    this.look = { x: 10, y: 6 };
    this.target = null;
    this.onFound = null;
    this.sky = this.add.image(0, 0, 'sky');
    this.art = this.add.graphics();
    this.lens = this.add.image(0, 0, 'lens');
    this.keys = this.input.keyboard?.createCursorKeys();
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!p.isDown) return;
      const u = this.unit();
      this.move((p.prevPosition.x - p.x) / u, (p.y - p.prevPosition.y) / u);
    });
  }

  /** Hedef ortalanıp kısa süre tutulunca çözülür. */
  find(target: SkyTarget): Promise<void> {
    this.target = target;
    this.held = 0;
    this.reveal = 0;
    return new Promise((done) => (this.onFound = done));
  }

  private unit(): number {
    return Math.min(this.scale.width, this.scale.height) / 7;
  }

  private move(dx: number, dy: number): void {
    this.look.x = Phaser.Math.Clamp(this.look.x + dx, 0, WORLD.w);
    this.look.y = Phaser.Math.Clamp(this.look.y + dy, 0, WORLD.h);
  }

  update(time: number, delta: number): void {
    const k = this.keys;
    if (k) {
      const s = delta / 260;
      this.move((Number(k.right.isDown) - Number(k.left.isDown)) * s, (Number(k.up.isDown) - Number(k.down.isDown)) * s);
    }
    const [w, h] = [this.scale.width, this.scale.height];
    const [u, cx, cy] = [this.unit(), w / 2, h * 0.46];
    const at = (x: number, y: number): [number, number] => [cx + (x - this.look.x) * u, cy - (y - this.look.y) * u];

    const [sx, sy] = at(WORLD.w / 2, WORLD.h / 2);
    this.sky.setPosition(sx, sy).setDisplaySize((WORLD.w + 9) * u, (WORLD.h + 9) * u);
    const lens = Math.min(w, h * 0.92) * 0.92;
    this.lens.setPosition(cx, cy).setDisplaySize(lens * 4, lens * 4);

    const g = this.art.clear();
    g.lineStyle(DPR, 0x9fd8e8, 0.13);
    for (let x = 0; x <= WORLD.w; x++) g.lineBetween(...at(x, 0), ...at(x, WORLD.h));
    for (let y = 0; y <= WORLD.h; y++) g.lineBetween(...at(0, y), ...at(WORLD.w, y));

    for (const t of SKY_TARGETS) {
      const mine = t === this.target;
      const shine = mine ? this.reveal : 0;
      const pts = t.stars.map(([x, y]) => at(t.x + x, t.y + y));
      g.lineStyle(2 * DPR, 0xf3d68b, 0.1 + shine * 0.85);
      t.lines.forEach(([a, b]) => g.lineBetween(...pts[a], ...pts[b]));
      pts.forEach(([x, y], i) => {
        g.fillStyle(0xfff1c4, 0.55 + 0.35 * Math.sin(time / 400 + i));
        g.fillCircle(x, y, (2.6 + shine * 2.4) * DPR);
      });
    }

    const t = this.target;
    const near = t !== null && Math.hypot(t.x - this.look.x, t.y - this.look.y) < 0.45;
    const tone = near ? 0x5fe0a0 : 0xffffff;
    g.lineStyle(2 * DPR, tone, 0.85);
    const a = u * 0.3;
    g.lineBetween(cx - a * 1.8, cy, cx - a * 0.6, cy);
    g.lineBetween(cx + a * 0.6, cy, cx + a * 1.8, cy);
    g.lineBetween(cx, cy - a * 1.8, cx, cy - a * 0.6);
    g.lineBetween(cx, cy + a * 0.6, cx, cy + a * 1.8);
    g.strokeCircle(cx, cy, a * (1.2 + 0.5 * (1 - Math.min(1, this.held / HOLD_MS))));
    this.onLook(this.look.x, this.look.y);

    this.held = near ? this.held + delta : 0;
    this.reveal += ((near ? 1 : 0) - this.reveal) * Math.min(1, delta / 300);
    if (this.held >= HOLD_MS && this.onFound) {
      const done = this.onFound;
      this.onFound = null;
      this.time.delayedCall(700, done);
    }
  }
}

/** Ortası açık, pirinç çerçeveli teleskop gözü. Doku, merceğin dört katı genişliktedir. */
export const lensCanvas = (): HTMLCanvasElement =>
  canvas(2048, 2048, (c) => {
    c.fillStyle = '#081420';
    c.fillRect(0, 0, 2048, 2048);
    const ring = (r: number, width: number, color: string) => {
      c.beginPath();
      c.arc(1024, 1024, r, 0, 7);
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    };
    c.globalCompositeOperation = 'destination-out';
    c.beginPath();
    c.arc(1024, 1024, 238, 0, 7);
    c.fill();
    c.globalCompositeOperation = 'source-over';
    ring(246, 20, '#8f6420');
    ring(245, 12, '#e9b44c');
    ring(241, 3, '#fbe3a4');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.beginPath();
      c.arc(1024 + Math.cos(a) * 246, 1024 + Math.sin(a) * 246, 4, 0, 7);
      c.fillStyle = '#8f6420';
      c.fill();
    }
  });
