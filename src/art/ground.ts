import { IsoPen, iso, shade } from './iso';

export const MAP = 12;
const SCALE = 2;
const PAD = 40;
const DEPTH = 46;
export const GROUND_W = MAP * 128 + PAD * 2;
export const GROUND_H = MAP * 64 + PAD * 2 + DEPTH;
/** Dünya (0,0) noktasının dokudaki yeri. */
export const GROUND_OX = GROUND_W / 2;
export const GROUND_OY = PAD;

export const PLACES = {
  konak: [6, 6],
  kapi: [2.5, 2.5],
  rasathane: [8.8, 2.8],
  beytulhikme: [2.8, 8.8],
  asevi: [6.4, 10],
  atolye: [10, 6.4],
} as const;

const PATHS: [number, number][][] = [
  [[6, 6.4], [6, 8.2], [6.4, 9]],
  [[6.4, 6], [8.2, 6], [9, 6.4]],
  [[6, 7.5], [4.4, 7.9], [3.8, 8.6]],
  [[7.5, 6], [7.9, 4.4], [8.6, 3.8]],
  [[5.2, 5.2], [4, 4], [2.9, 2.9]],
];

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function groundCanvas(): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.width = GROUND_W * SCALE;
  el.height = GROUND_H * SCALE;
  const c = el.getContext('2d')!;
  c.scale(SCALE, SCALE);
  c.translate(GROUND_OX, GROUND_OY);
  const rnd = seeded(571);

  const slab = (grow: number) => {
    c.beginPath();
    c.roundRect(-grow, -grow, MAP + grow * 2, MAP + grow * 2, 1.1);
  };
  /** İçerideki çizim karo koordinatlarıyla yapılır. */
  const onTiles = (dy: number, draw: () => void) => {
    c.save();
    c.transform(64, 32, -64, 32, 0, dy);
    draw();
    c.restore();
  };

  onTiles(DEPTH, () => {
    slab(0.28);
    c.fillStyle = 'rgba(190,240,232,.45)';
    c.fill();
  });
  for (let z = DEPTH - 4; z > 0; z--) {
    onTiles(z, () => {
      slab(0);
      c.fillStyle = z > 24 ? '#9c6a45' : z > 9 ? '#b57f52' : '#7fa85a';
      c.fill();
    });
  }
  onTiles(0, () => {
    slab(0);
    c.clip();
    c.fillStyle = '#9ccb74';
    c.fillRect(0, 0, MAP, MAP);
    for (let x = 0; x < MAP; x++) {
      for (let y = 0; y < MAP; y++) {
        c.fillStyle = (x + y) % 2 ? 'rgba(255,255,220,.07)' : 'rgba(40,120,80,.05)';
        c.fillRect(x, y, 1, 1);
      }
    }
    for (let i = 0; i < 26; i++) {
      c.fillStyle = i % 2 ? 'rgba(90,165,95,.22)' : 'rgba(205,225,130,.25)';
      c.beginPath();
      c.ellipse(rnd() * MAP, rnd() * MAP, 0.4 + rnd() * 0.9, 0.3 + rnd() * 0.6, rnd() * 3, 0, 7);
      c.fill();
    }
    const desert = (r: number, color: string) => {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(5.6 + r, 0);
      c.bezierCurveTo(5.9 + r, 1.6, 4.6 + r, 2.4, 4.5 + r, 3.4);
      c.bezierCurveTo(4.4 + r, 4.4 + r, 3.2, 4.4 + r, 2.4, 4.7 + r);
      c.bezierCurveTo(1.4, 5 + r, 1, 5.8 + r, 0, 5.6 + r);
      c.closePath();
      c.fillStyle = color;
      c.fill();
    };
    desert(0.22, '#c9d08a');
    desert(0, '#ecd39b');
    c.lineWidth = 0.05;
    c.strokeStyle = 'rgba(190,140,80,.35)';
    for (let i = 0; i < 9; i++) {
      const [x, y] = [0.4 + rnd() * 3.2, 0.4 + rnd() * 3.2];
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 0.5, y - 0.35, x + 1, y);
      c.stroke();
    }
    c.lineCap = 'round';
    for (const [w, color] of [[0.78, '#c9a36a'], [0.62, '#ecd9ae']] as const) {
      c.lineWidth = w;
      c.strokeStyle = c.fillStyle = color;
      for (const [a, b, d] of PATHS) {
        c.beginPath();
        c.moveTo(a[0], a[1]);
        c.quadraticCurveTo(b[0], b[1], d[0], d[1]);
        c.stroke();
      }
      c.beginPath();
      c.arc(6, 6, 1.75 + w / 4, 0, 7);
      c.fill();
    }
    c.lineWidth = 0.035;
    c.strokeStyle = 'rgba(170,125,75,.4)';
    for (const r of [1.5, 1.75]) {
      c.beginPath();
      c.arc(6, 6, r, 0, 7);
      c.stroke();
    }
    for (const [g, color] of [[0.16, '#e7d8a4'], [0, '#58c3c4'], [-0.22, '#79d5d1']] as const) {
      c.beginPath();
      c.ellipse(9.6, 9.6, 1.15 + g, 0.9 + g, 0.5, 0, 7);
      c.fillStyle = color;
      c.fill();
    }
  });

  const colors = ['#fff6d8', '#f2a08a', '#f3c95f', '#c8a2d8'];
  for (let i = 0; i < 90; i++) {
    const [x, y] = [0.4 + rnd() * 11.2, 0.4 + rnd() * 11.2];
    if (x < 6 && y < 6) continue;
    if (Math.hypot(x - 9.6, y - 9.6) < 1.5) continue;
    if (Object.values(PLACES).some(([a, b]) => Math.hypot(a - x, b - y) < 1.5)) continue;
    const p = iso(x, y);
    c.fillStyle = '#5f9e57';
    c.fillRect(p.x - 0.5, p.y - 4, 1.2, 5);
    c.fillStyle = colors[i % 4];
    c.beginPath();
    c.arc(p.x, p.y - 5, 2.2, 0, 7);
    c.fill();
  }
  return el;
}

export type DecorKind = 'servi' | 'agac' | 'palmiye' | 'ev' | 'kaya' | 'cesme';
export const DECOR_KINDS: DecorKind[] = ['servi', 'agac', 'palmiye', 'ev', 'kaya', 'cesme'];

export const DECOR: [DecorKind, number, number][] = [
  ['servi', 4.6, 10.9], ['servi', 4.2, 11.3], ['servi', 10.9, 4.6], ['servi', 11.3, 4.2],
  ['agac', 1.1, 7.2], ['agac', 0.9, 10.2], ['agac', 1.8, 11.1], ['agac', 7.2, 0.9], ['agac', 10.6, 1],
  ['agac', 11.2, 2], ['agac', 8.1, 11.4], ['agac', 11.4, 8.2], ['agac', 11.2, 10.9], ['agac', 10.6, 11.4],
  ['agac', 4.2, 6.4], ['agac', 6.4, 4.2],
  ['ev', 4.5, 9.7], ['ev', 9.7, 4.5], ['ev', 1, 8.6], ['ev', 8.9, 0.9],
  ['cesme', 8.05, 8.05],
  ['palmiye', 1, 4], ['palmiye', 4, 1], ['palmiye', 3.9, 2.6], ['palmiye', 0.8, 1.2],
  ['kaya', 1.5, 3.2], ['kaya', 3.5, 0.8], ['kaya', 11.4, 9.6], ['kaya', 2.2, 5.6],
];

const DW = 120;
const DH = 130;
const DECOR_BASE = 100;
export const DECOR_ORIGIN_Y = DECOR_BASE / DH;

export function decorCanvas(kind: DecorKind): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.width = DW * 2;
  el.height = DH * 2;
  const c = el.getContext('2d')!;
  c.scale(2, 2);
  c.translate(DW / 2, DECOR_BASE);
  const p = new IsoPen(c);
  const oval = (x: number, y: number, rx: number, ry: number, color: string | CanvasGradient) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, 7);
    c.fill();
  };
  const blob = (x: number, y: number, r: number, color: string) => {
    const g = c.createRadialGradient(x - r * 0.4, y - r * 0.5, 1, x, y, r);
    g.addColorStop(0, shade(color, 0.3));
    g.addColorStop(0.6, color);
    g.addColorStop(1, shade(color, -0.2));
    oval(x, y, r, r, g);
  };
  const shadow = (rx: number) => oval(5, 1, rx, rx / 2, 'rgba(30,60,50,.2)');
  const shape = (pts: number[][], color: string) => {
    c.fillStyle = color;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.fill();
  };

  if (kind === 'servi') {
    shadow(13);
    c.fillStyle = '#7a5236';
    c.fillRect(-2, -10, 4, 10);
    const g = c.createLinearGradient(-12, 0, 12, 0);
    g.addColorStop(0, '#4c9c66');
    g.addColorStop(1, '#22603f');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -84);
    c.quadraticCurveTo(18, -28, 9, -8);
    c.quadraticCurveTo(0, -3, -9, -8);
    c.quadraticCurveTo(-18, -28, 0, -84);
    c.fill();
  } else if (kind === 'agac') {
    shadow(22);
    c.fillStyle = '#8a5a3a';
    c.fillRect(-3, -20, 6, 20);
    blob(12, -32, 15, '#4f9f58');
    blob(-12, -32, 16, '#5dae60');
    blob(0, -46, 18, '#69b968');
    for (const [x, y] of [[-14, -30], [6, -46], [13, -28], [-3, -36]]) oval(x, y, 2.4, 2.4, '#e0533f');
  } else if (kind === 'palmiye') {
    shadow(16);
    c.strokeStyle = '#a9764a';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, -1);
    c.quadraticCurveTo(7, -28, 2, -54);
    c.stroke();
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      const [x, y] = [2 + Math.cos(a) * 32, -41 + Math.sin(a) * 16];
      c.fillStyle = i % 2 ? '#3f9a5f' : '#57b070';
      c.beginPath();
      c.moveTo(2, -56);
      c.quadraticCurveTo((2 + x) / 2, -72 + Math.sin(a) * 8, x, y);
      c.quadraticCurveTo((2 + x) / 2, -56 + Math.sin(a) * 6, 2, -52);
      c.fill();
    }
  } else if (kind === 'ev') {
    p.shadow(-0.38, -0.34, 0.38, 0.34);
    p.box(-0.38, -0.34, 0.38, 0.34, 0, 28, '#f4e6c8');
    p.wall('L', -0.38, 0.34, 0, (k) => {
      p.arch(k, 14, 0, 11, 19, '#8a5a3a');
      p.arch(k, 35, 8, 8, 12, '#ffd98a');
    });
    p.wall('R', 0.38, 0.34, 0, (k) => p.arch(k, 22, 8, 9, 13, '#5b7f8c'));
    p.roof(-0.46, -0.42, 0.46, 0.42, 28, 24, '#cf7148');
  } else if (kind === 'kaya') {
    shadow(15);
    shape([[-15, 0], [-10, -14], [3, -19], [15, -5], [11, 4], [-6, 5]], '#b59c7c');
    shape([[-15, 0], [-10, -14], [3, -19], [-1, -7], [-6, 5]], '#d3bd9a');
  } else {
    p.cylinder(0, 0, 0.34, 0, 10, '#e2d2ac');
    oval(0, -10, 25, 12.5, '#5cc6c8');
    p.cylinder(0, 0, 0.07, 8, 28, '#e2d2ac');
    p.cylinder(0, 0, 0.17, 28, 32, '#e2d2ac');
    oval(0, -32, 12, 6, '#8fe0de');
  }
  return el;
}

export const PERSON_ORIGIN_Y = 58 / 64;

/** Küçük kasabalı; sakallı ve değnekli olan Ali Muallim'dir. */
export function personCanvas(robe: string, hat: string, elder = false): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.width = 96;
  el.height = 128;
  const c = el.getContext('2d')!;
  c.scale(2, 2);
  c.translate(24, 58);
  const oval = (x: number, y: number, rx: number, ry: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, 7);
    c.fill();
  };
  oval(1, 0, 11, 5, 'rgba(30,60,50,.22)');
  if (elder) {
    c.strokeStyle = '#7a5236';
    c.lineWidth = 2.4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(14, 0);
    c.lineTo(14, -30);
    c.stroke();
  }
  const g = c.createLinearGradient(-10, 0, 10, 0);
  g.addColorStop(0, shade(robe, 0.15));
  g.addColorStop(1, shade(robe, -0.2));
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-6, -24);
  c.quadraticCurveTo(-12, -6, -10, -1);
  c.quadraticCurveTo(0, 3, 10, -1);
  c.quadraticCurveTo(12, -6, 6, -24);
  c.fill();
  c.fillStyle = '#e9b44c';
  c.fillRect(-9, -13, 18, 2.5);
  oval(0, -31, 10, 10, '#f2c8a0');
  for (const x of [-3.6, 3.6]) oval(x, -30, 1.7, 2.3, '#2c2a35');
  oval(0, -42, 6, 5, elder ? hat : shade(hat, -0.15));
  oval(0, -38, 11, 6, elder ? '#f7f5ef' : hat);
  if (elder) {
    c.fillStyle = '#fbfaf6';
    c.beginPath();
    c.moveTo(-9, -29);
    c.quadraticCurveTo(-8, -15, 0, -11);
    c.quadraticCurveTo(8, -15, 9, -29);
    c.quadraticCurveTo(0, -22, -9, -29);
    c.fill();
  }
  return el;
}
