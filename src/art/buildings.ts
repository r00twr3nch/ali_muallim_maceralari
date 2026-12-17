import type { BuildingId } from '../core/state';
import { IsoPen, iso, shade } from './iso';

/** Bina dokusu: zemin merkezi (ORIGIN_X, ORIGIN_Y) noktasındadır. */
export const ART_W = 340;
export const ART_H = 360;
export const ORIGIN_X = 170;
export const ORIGIN_Y = 272;
const SCALE = 2;

const STONE = '#ead9b5';
const WOOD = '#8a5a3a';
const ROOF = '#c4643f';
const TURQ = '#2aa7a1';
const GREEN = '#2f9468';
const GOLD = '#e9b44c';
const GLOW = '#ffd98a';
const GLASS = '#35606b';

export type ArtId = BuildingId | 'konak' | 'kapi' | 'arsa';
type Ctx = CanvasRenderingContext2D;

const tiles = (c: Ctx, width: number, v: number) => {
  c.fillStyle = '#f3d68b';
  for (let u = 5; u < width; u += 10) {
    c.beginPath();
    c.moveTo(u, v - 4);
    c.lineTo(u + 4, v);
    c.lineTo(u, v + 4);
    c.lineTo(u - 4, v);
    c.fill();
  }
};

const draw: Record<ArtId, (p: IsoPen) => void> = {
  konak(p) {
    p.shadow(-0.95, -0.85, 0.95, 0.85);
    p.box(-0.95, -0.85, 0.95, 0.85, 0, 7, '#cdb98f');
    p.box(-0.8, -0.7, 0.8, 0.7, 7, 52, STONE);
    p.wall('L', -0.8, 0.7, 7, (c) => {
      p.arch(c, 51, 0, 24, 36, WOOD, shade(STONE, -0.25));
      for (const u of [17, 86]) p.arch(c, u, 12, 12, 20, GLASS, shade(STONE, -0.2));
    });
    p.wall('R', 0.8, 0.7, 7, (c) => {
      for (const u of [22, 46, 70]) p.arch(c, u, 12, 12, 20, GLOW, shade(STONE, -0.35));
    });
    p.box(-0.94, -0.84, 0.94, 0.84, 52, 58, WOOD);
    p.box(-0.9, -0.8, 0.9, 0.8, 58, 98, '#f6ecd6');
    const windows = (n: number, w: number) => (c: Ctx) => {
      c.strokeStyle = WOOD;
      for (let i = 0; i < n; i++) {
        const u = (w / n) * (i + 0.5);
        c.fillStyle = i % 2 ? GLOW : '#5b7f8c';
        c.fillRect(u - 7, 8, 14, 23);
        c.lineWidth = 3;
        c.strokeRect(u - 7, 8, 14, 23);
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(u, 8);
        c.lineTo(u, 31);
        c.stroke();
      }
    };
    p.wall('L', -0.9, 0.8, 58, windows(5, 115));
    p.wall('R', 0.9, 0.8, 58, windows(4, 102));
    p.roof(-1.08, -0.98, 1.08, 0.98, 98, 48, ROOF);
  },

  beytulhikme(p) {
    p.shadow(-0.98, -0.98, 0.98, 0.98);
    p.box(-0.98, -0.98, 0.98, 0.98, 0, 6, '#d9c79d');
    p.box(-0.88, -0.88, 0.88, 0.88, 6, 66, STONE);
    const band = (c: Ctx) => {
      c.fillStyle = TURQ;
      c.fillRect(0, 49, 112, 10);
      tiles(c, 112, 54);
      for (const u of [17, 95]) p.arch(c, u, 10, 15, 30, GLASS, TURQ);
    };
    p.wall('L', -0.88, 0.88, 6, band);
    p.wall('R', 0.88, 0.88, 6, (c) => {
      band(c);
      p.arch(c, 56, 10, 15, 30, GLOW, TURQ);
    });
    const turret = (x: number, y: number) => {
      p.cylinder(x, y, 0.2, 66, 72, STONE);
      p.dome(x, y, 0.2, 72, 24, GREEN);
    };
    turret(-0.62, -0.62);
    turret(0.62, -0.62);
    turret(-0.62, 0.62);
    p.cylinder(0, 0, 0.52, 66, 84, STONE);
    p.dome(0, 0, 0.53, 84, 66, TURQ);
    p.box(-0.32, 0.6, 0.32, 0.98, 6, 82, '#f2e5c6');
    p.wall('L', -0.32, 0.98, 6, (c) => {
      p.arch(c, 20.5, 0, 28, 62, TURQ, GOLD);
      p.arch(c, 20.5, 0, 16, 40, WOOD);
    });
    turret(0.62, 0.62);
  },

  asevi(p) {
    p.shadow(-0.98, -0.9, 0.98, 0.9);
    p.box(-0.98, -0.9, 0.98, 0.9, 0, 5, '#d9c79d');
    p.box(-0.9, -0.8, 0.9, 0.1, 5, 52, '#f4e8cd');
    for (const x of [-0.6, 0, 0.6]) {
      p.cylinder(x, -0.35, 0.25, 52, 57, STONE);
      p.dome(x, -0.35, 0.25, 57, 30, GREEN);
    }
    p.box(0.66, -0.75, 0.82, -0.59, 52, 92, '#c98f62');
    p.wall('R', 0.9, 0.1, 5, (c) => p.arch(c, 29, 8, 16, 28, GLOW, GREEN));
    p.box(-0.9, 0.1, 0.9, 0.72, 5, 34, '#f7efdb');
    p.wall('L', -0.9, 0.72, 5, (c) => {
      for (let i = 0; i < 4; i++) p.arch(c, 15 + i * 28.5, 0, 19, 25, i === 1 ? WOOD : '#7c8f7a', shade(STONE, -0.2));
    });
    p.wall('R', 0.9, 0.72, 5, (c) => p.arch(c, 20, 5, 14, 19, GLOW, GREEN));
    p.poly([[0.98, 0.82, 34], [0.98, 0.1, 34], [0.98, 0.1, 46]], shade(ROOF, -0.25));
    p.poly([[-0.98, 0.82, 34], [0.98, 0.82, 34], [0.98, 0.1, 46], [-0.98, 0.1, 46]], ROOF);
    p.cylinder(0.3, 0.98, 0.13, 0, 15, '#5a6470');
    p.cylinder(0.3, 0.98, 0.1, 15, 16, '#f0c478');
  },

  atolye(p) {
    p.shadow(-0.95, -0.85, 0.95, 0.85);
    p.box(-0.95, -0.85, 0.95, 0.85, 0, 5, '#cdb98f');
    p.box(-0.8, -0.7, 0.8, 0.6, 5, 54, '#e4b98a');
    p.wall('L', -0.8, 0.6, 5, (c) => {
      c.fillStyle = '#4b3a35';
      c.fillRect(10, 0, 54, 36);
      c.fillStyle = 'rgba(255,217,138,.6)';
      c.fillRect(14, 3, 46, 26);
      c.fillStyle = WOOD;
      c.fillRect(10, 12, 54, 4);
      c.fillRect(36, 0, 3, 36);
      p.arch(c, 84, 0, 20, 36, WOOD, shade(STONE, -0.25));
    });
    p.wall('R', 0.8, 0.6, 5, (c) => {
      for (const u of [24, 60]) p.arch(c, u, 12, 15, 24, '#5b7f8c', WOOD);
    });
    p.roof(-0.95, -0.85, 0.95, 0.75, 54, 44, '#a9583c');
    for (let i = 0; i < 6; i++) {
      const [a, b] = [-0.72 + i * 0.16, -0.72 + (i + 1) * 0.16];
      p.poly([[a, 0.6, 46], [b, 0.6, 46], [b, 0.98, 33], [a, 0.98, 33]], i % 2 ? '#fbf3df' : TURQ);
    }
    p.box(-0.5, 0.75, -0.1, 0.92, 0, 12, WOOD);
    p.cylinder(0.45, 0.85, 0.1, 0, 16, '#b5693c', 0.06);
    p.cylinder(0.65, 0.78, 0.08, 0, 12, TURQ, 0.05);
  },

  rasathane(p) {
    p.shadow(-0.92, -0.92, 0.92, 0.92);
    p.box(-0.92, -0.92, 0.92, 0.92, 0, 8, '#d9c79d');
    p.cylinder(0, 0, 0.72, 8, 46, STONE);
    const c = p.c;
    const ring = (r: number, z: number, w: number, h: number, fill: string, middle = fill) => {
      const a = r * 90.5;
      for (let i = 0; i < 5; i++) {
        const t = (Math.PI * (i + 0.5)) / 5;
        c.save();
        c.translate(-Math.cos(t) * a, (Math.sin(t) * a) / 2 - z);
        c.scale(Math.max(0.35, Math.sin(t)), -1);
        p.arch(c, 0, 0, w, h, i === 2 ? middle : fill, TURQ);
        c.restore();
      }
    };
    ring(0.72, 10, 17, 26, GLASS, WOOD);
    p.cylinder(0, 0, 0.76, 46, 52, GOLD);
    p.cylinder(0, 0, 0.56, 52, 106, '#f4e8cd', 0.52);
    ring(0.54, 64, 13, 28, GLOW);
    p.cylinder(0, 0, 0.6, 106, 113, TURQ);
    p.dome(0, 0, 0.57, 113, 62, '#2b6f8f', false);
    c.fillStyle = '#17293a';
    c.beginPath();
    c.moveTo(4, -172);
    c.quadraticCurveTo(28, -160, 33, -116);
    c.lineTo(16, -110);
    c.quadraticCurveTo(15, -150, 4, -172);
    c.fill();
    c.save();
    c.translate(18, -140);
    c.rotate(-0.72);
    c.fillStyle = '#c98f2e';
    c.fillRect(-6, -8, 34, 16);
    c.fillStyle = GOLD;
    c.fillRect(26, -10, 34, 20);
    c.fillStyle = '#fbe3a4';
    c.fillRect(26, -10, 34, 5);
    c.fillStyle = '#9fe3ea';
    c.fillRect(60, -9, 3, 18);
    c.restore();
  },

  kapi(p) {
    p.shadow(-0.98, -0.45, 0.98, 0.45);
    p.box(-0.98, -0.45, 0.98, 0.45, 0, 7, '#d8bd88');
    p.box(-0.82, -0.24, 0.82, 0.24, 7, 122, '#e6cd9b');
    p.wall('L', -0.82, 0.24, 7, (c) => {
      c.fillStyle = TURQ;
      c.fillRect(0, 97, 105, 11);
      tiles(c, 105, 102.5);
      p.arch(c, 52.5, 0, 56, 90, '#1d5f63', GOLD);
      c.strokeStyle = GOLD;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(52.5, 0);
      c.lineTo(52.5, 88);
      c.stroke();
      const disc = (u: number, v: number, r: number, color: string) => {
        c.beginPath();
        c.arc(u, v, r, 0, 7);
        c.fillStyle = color;
        c.fill();
      };
      disc(52.5, 42, 15, '#f3d68b');
      disc(52.5, 42, 10, '#1d5f63');
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        disc(52.5 + 10 * Math.cos(a), 42 + 10 * Math.sin(a), 3, '#fff4d0');
      }
    });
    for (const x of [-0.66, 0.66]) p.dome(x, 0, 0.17, 122, 22, TURQ);
  },

  arsa(p) {
    const square = (r: number, color: string) => p.poly([[-r, -r, 0], [r, -r, 0], [r, r, 0], [-r, r, 0]], color);
    square(0.85, '#cfae78');
    square(0.7, '#dcc08c');
    const c = p.c;
    c.strokeStyle = '#fff3d3';
    c.lineWidth = 2;
    c.setLineDash([7, 6]);
    c.beginPath();
    [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7], [-0.7, -0.7]].forEach(([x, y], i) => {
      const q = iso(x, y);
      if (i) c.lineTo(q.x, q.y);
      else c.moveTo(q.x, q.y);
    });
    c.stroke();
    c.setLineDash([]);
    for (const [x, y] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) {
      p.box(x - 0.04, y - 0.04, x + 0.04, y + 0.04, 0, 17, WOOD);
    }
    p.box(-0.3, -0.45, 0.2, -0.2, 0, 10, '#b98457');
    p.box(-0.25, -0.42, 0.1, -0.22, 10, 18, '#c99365');
  },
};

export function artCanvas(id: ArtId): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.width = ART_W * SCALE;
  el.height = ART_H * SCALE;
  const c = el.getContext('2d')!;
  c.scale(SCALE, SCALE);
  c.translate(ORIGIN_X, ORIGIN_Y);
  draw[id](new IsoPen(c));
  return el;
}
