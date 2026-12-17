export const TILE_W = 128;
export const TILE_H = 64;

/** Karo koordinatını dünya pikseline çevirir. */
export const iso = (x: number, y: number, z = 0) => ({
  x: ((x - y) * TILE_W) / 2,
  y: ((x + y) * TILE_H) / 2 - z,
});

export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const target = amount > 0 ? 255 : 0;
  const k = Math.abs(amount);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (target - c) * k));
  return `rgb(${ch.join(',')})`;
}

type Ctx = CanvasRenderingContext2D;
type P3 = [number, number, number];

/** İzometrik katı cisimler çizen kalem. Işık soldan gelir. */
export class IsoPen {
  constructor(readonly c: Ctx) {}

  poly(pts: P3[], fill: string): void {
    const { c } = this;
    c.beginPath();
    pts.forEach(([x, y, z], i) => {
      const p = iso(x, y, z);
      if (i) c.lineTo(p.x, p.y);
      else c.moveTo(p.x, p.y);
    });
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }

  shadow(x0: number, y0: number, x1: number, y1: number): void {
    const d = 0.28;
    this.poly(
      [[x0, y1, 0], [x0 + d, y1 + d * 0.4, 0], [x1 + d, y1 + d * 0.4, 0], [x1 + d, y0 + d * 0.4, 0], [x1, y0, 0]],
      'rgba(30,60,50,.22)',
    );
  }

  box(x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, color: string): void {
    this.poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], color);
    this.poly([[x1, y1, z0], [x1, y0, z0], [x1, y0, z1], [x1, y1, z1]], shade(color, -0.2));
    this.poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], shade(color, 0.25));
  }

  /** Sol (L) ya da sağ (R) duvarın üstüne, u sağa ve v yukarı olacak şekilde çizer. */
  wall(side: 'L' | 'R', x: number, y: number, z: number, draw: (c: Ctx) => void): void {
    const o = iso(x, y, z);
    this.c.save();
    this.c.transform(1, side === 'L' ? 0.5 : -0.5, 0, -1, o.x, o.y);
    draw(this.c);
    this.c.restore();
  }

  arch(c: Ctx, u: number, v: number, w: number, h: number, fill: string, frame?: string): void {
    const path = (g: number) => {
      c.beginPath();
      c.moveTo(u - w / 2 - g, v);
      c.lineTo(u - w / 2 - g, v + h * 0.55);
      c.quadraticCurveTo(u - w / 2 - g, v + h * 0.85 + g, u, v + h + g * 1.4);
      c.quadraticCurveTo(u + w / 2 + g, v + h * 0.85 + g, u + w / 2 + g, v + h * 0.55);
      c.lineTo(u + w / 2 + g, v);
      c.closePath();
    };
    if (frame) {
      path(3);
      c.fillStyle = frame;
      c.fill();
    }
    path(0);
    c.fillStyle = fill;
    c.fill();
  }

  cylinder(cx: number, cy: number, r: number, z0: number, z1: number, color: string, r1 = r): void {
    const { c } = this;
    const p = iso(cx, cy);
    const k = TILE_W / Math.SQRT2;
    const [a, b] = [r * k, r1 * k];
    const g = c.createLinearGradient(p.x - a, 0, p.x + a, 0);
    g.addColorStop(0, shade(color, -0.04));
    g.addColorStop(0.3, shade(color, 0.22));
    g.addColorStop(0.62, shade(color, -0.04));
    g.addColorStop(1, shade(color, -0.3));
    c.beginPath();
    c.ellipse(p.x, p.y - z0, a, a / 2, 0, 0, Math.PI);
    c.lineTo(p.x - b, p.y - z1);
    c.lineTo(p.x + b, p.y - z1);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    c.beginPath();
    c.ellipse(p.x, p.y - z1, b, b / 2, 0, 0, Math.PI * 2);
    c.fillStyle = shade(color, 0.3);
    c.fill();
  }

  dome(cx: number, cy: number, r: number, z: number, h: number, color: string, finial = true): void {
    const { c } = this;
    const p = iso(cx, cy);
    const a = (r * TILE_W) / Math.SQRT2;
    const y = p.y - z;
    c.beginPath();
    c.moveTo(p.x - a, y);
    c.bezierCurveTo(p.x - a * 1.06, y - h * 0.62, p.x - a * 0.42, y - h * 0.88, p.x, y - h);
    c.bezierCurveTo(p.x + a * 0.42, y - h * 0.88, p.x + a * 1.06, y - h * 0.62, p.x + a, y);
    c.ellipse(p.x, y, a, a / 2, 0, 0, Math.PI);
    c.closePath();
    const g = c.createRadialGradient(p.x - a * 0.4, y - h * 0.55, 2, p.x, y - h * 0.3, a * 1.35);
    g.addColorStop(0, shade(color, 0.45));
    g.addColorStop(0.45, color);
    g.addColorStop(1, shade(color, -0.35));
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = shade(color, -0.18);
    c.lineWidth = 1;
    for (const k of [-0.6, -0.2, 0.25, 0.65]) {
      c.beginPath();
      c.moveTo(p.x, y - h);
      c.quadraticCurveTo(p.x + a * k * 1.25, y - h * 0.6, p.x + a * k, y + (a / 2) * Math.sqrt(1 - k * k));
      c.stroke();
    }
    if (finial) {
      c.fillStyle = '#e9b44c';
      c.fillRect(p.x - 1.2, y - h - 13, 2.4, 14);
      for (const [dy, rad] of [[4, 3.4], [12, 2.2]]) {
        c.beginPath();
        c.arc(p.x, y - h - dy, rad, 0, 7);
        c.fill();
      }
    }
  }

  /** Kırma çatı; mahya x ekseni boyuncadır. */
  roof(x0: number, y0: number, x1: number, y1: number, z: number, h: number, color: string): void {
    const ym = (y0 + y1) / 2;
    const inset = Math.min((y1 - y0) / 2, (x1 - x0) / 2);
    const [ra, rb] = [x0 + inset, x1 - inset];
    const top = z + h;
    this.poly([[x0, y0, z], [x1, y0, z], [rb, ym, top], [ra, ym, top]], shade(color, -0.1));
    this.poly([[x0, y0, z], [x0, y1, z], [ra, ym, top]], shade(color, 0.1));
    this.poly([[x0, y1, z], [x1, y1, z], [rb, ym, top], [ra, ym, top]], shade(color, 0.08));
    this.poly([[x1, y1, z], [x1, y0, z], [rb, ym, top]], shade(color, -0.22));
    const { c } = this;
    c.lineWidth = 1.2;
    const line = (a: P3, b: P3, s: string) => {
      const [p, q] = [iso(...a), iso(...b)];
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(q.x, q.y);
      c.strokeStyle = s;
      c.stroke();
    };
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      line([x0 + (x1 - x0) * t, y1, z], [ra + (rb - ra) * t, ym, top], shade(color, -0.1));
      line([x1, y1 + (y0 - y1) * t, z], [rb, ym, top], shade(color, -0.33));
    }
    line([x0, y1, z], [x1, y1, z], shade(color, -0.3));
    line([x1, y1, z], [x1, y0, z], shade(color, -0.42));
  }
}
