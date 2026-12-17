import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type Finish = 'matte' | 'glaze' | 'gold' | 'glow';
/** Tek renk ya da alttan üste geçiş. */
export type Paint = string | [bottom: string, top: string];
export interface Place {
  finish?: Finish;
  rx?: number;
  ry?: number;
  rz?: number;
  s?: number | [number, number, number];
}

export const MATERIALS: Record<Finish, THREE.Material> = {
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }),
  glaze: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.08 }),
  gold: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.75 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
};

export const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function seeded(seed: number): () => number {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Parçaları renkleriyle biriktirir, sonunda yüzey türü başına tek modele indirger. */
export class Builder {
  private parts = new Map<Finish, THREE.BufferGeometry[]>();

  /** contact: zemine yakın yerleri hafifçe karartıp modeli yere oturtur. */
  constructor(private contact = true) {}

  add(source: THREE.BufferGeometry, paint: Paint, x = 0, y = 0, z = 0, p: Place = {}): this {
    const geo = source.index ? source.toNonIndexed() : source.clone();
    for (const name of Object.keys(geo.attributes)) if (name !== 'position' && name !== 'normal') geo.deleteAttribute(name);
    const pos = geo.attributes.position;
    const color = new Float32Array(pos.count * 3);
    const [low, high] = (typeof paint === 'string' ? [paint, paint] : paint).map((c) => new THREE.Color(c));
    geo.computeBoundingBox();
    const { min, max } = geo.boundingBox!;
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      c.lerpColors(low, high, (pos.getY(i) - min.y) / (max.y - min.y || 1)).toArray(color, i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
    const s = p.s ?? 1;
    geo.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0, 'YXZ')),
        typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s),
      ),
    );
    const list = this.parts.get(p.finish ?? 'matte') ?? [];
    list.push(geo);
    this.parts.set(p.finish ?? 'matte', list);
    return this;
  }

  /** Kenarları yumuşak kutu; y tabandır. */
  box(w: number, h: number, d: number, paint: Paint, x = 0, y = 0, z = 0, p?: Place): this {
    const r = Math.min(w, h, d) * 0.18;
    return this.add(new RoundedBoxGeometry(w, h, d, 1, Math.min(r, 0.07)).translate(0, h / 2, 0), paint, x, y, z, p);
  }

  cyl(bottom: number, top: number, h: number, paint: Paint, x = 0, y = 0, z = 0, p?: Place, sides = Math.max(bottom, top) < 0.15 ? 9 : Math.max(bottom, top) < 0.6 ? 16 : 28): this {
    return this.add(new THREE.CylinderGeometry(top, bottom, h, sides).translate(0, h / 2, 0), paint, x, y, z, p);
  }

  ball(r: number, paint: Paint, x = 0, y = 0, z = 0, p?: Place): this {
    const n = r < 0.06 ? 7 : r < 0.15 ? 10 : r < 0.3 ? 16 : 22;
    return this.add(new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), paint, x, y, z, p);
  }

  torus(r: number, tube: number, paint: Paint, x = 0, y = 0, z = 0, p?: Place): this {
    return this.add(new THREE.TorusGeometry(r, tube, 7, r < 0.5 ? 20 : 32), paint, x, y, z, p);
  }

  /** Dilimli, sivri kubbe ve altın alem. */
  dome(r: number, h: number, paint: Paint, x = 0, y = 0, z = 0, finial = true): this {
    const profile = new THREE.CubicBezierCurve(
      new THREE.Vector2(r, 0), new THREE.Vector2(r * 1.16, h * 0.55), new THREE.Vector2(r * 0.42, h * 0.84), new THREE.Vector2(0.001, h),
    ).getPoints(r < 0.3 ? 8 : 14);
    const geo = new THREE.LatheGeometry(profile, r < 0.3 ? 24 : 48);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const [px, pz] = [pos.getX(i), pos.getZ(i)];
      const k = 1 - 0.055 * (1 - Math.abs(Math.sin(Math.atan2(pz, px) * 6))) ** 3;
      pos.setX(i, px * k);
      pos.setZ(i, pz * k);
    }
    geo.computeVertexNormals();
    this.add(geo, paint, x, y, z, { finish: 'glaze' });
    this.torus(r * 0.99, r * 0.05, '#f0bd52', x, y + 0.01, z, { rx: Math.PI / 2, finish: 'gold' });
    if (finial) {
      const k = Math.max(0.5, r);
      this.cyl(0.03 * k, 0.02 * k, 0.42 * k, '#f0bd52', x, y + h - 0.04, z, { finish: 'gold' });
      this.ball(0.09 * k, '#f0bd52', x, y + h + 0.08 * k, z, { finish: 'gold' });
      this.ball(0.055 * k, '#f0bd52', x, y + h + 0.26 * k, z, { finish: 'gold' });
    }
    return this;
  }

  /** Üst üste binen kiremit sıralarından kırma çatı. */
  roof(w: number, d: number, h: number, paint: [string, string], x = 0, y = 0, z = 0, rows = 7): this {
    const [a, b] = paint.map((c) => new THREE.Color(c));
    const slope = Math.min(w, d) / 2;
    for (let i = 0; i < rows; i++) {
      const [t0, t1] = [i / rows, (i + 1) / rows];
      const [w0, d0] = [w - 2 * slope * t0, d - 2 * slope * t0];
      const [w1, d1] = [w - 2 * slope * t1 * 0.98, d - 2 * slope * t1 * 0.98];
      const c = new THREE.Color().lerpColors(a, b, t0).offsetHSL(0, 0, i % 2 ? 0.018 : -0.018);
      this.add(frustum(w0 + 0.1, d0 + 0.1, w1, d1, h / rows + 0.05), `#${c.getHexString()}`, x, y + h * t0, z);
      // Kiremit dişleri
      const tiles = Math.max(2, Math.round(w0 / 0.3));
      for (let k = 0; k < tiles; k++) {
        const u = ((k + 0.5) / tiles - 0.5) * w0;
        for (const side of [-1, 1]) {
          this.cyl(0.07, 0.07, 0.16, `#${c.getHexString()}`, x + u, y + h * t0 + 0.04, z + side * (d0 / 2 + 0.03), { rx: (side * Math.PI) / 2 }, 6);
        }
      }
      const deep = Math.max(2, Math.round(d0 / 0.3));
      for (let k = 0; k < deep; k++) {
        const u = ((k + 0.5) / deep - 0.5) * d0;
        for (const side of [-1, 1]) {
          this.cyl(0.07, 0.07, 0.16, `#${c.getHexString()}`, x + side * (w0 / 2 + 0.03), y + h * t0 + 0.04, z + u, { rz: (-side * Math.PI) / 2 }, 6);
        }
      }
    }
    const ridge = Math.max(0.2, w - d);
    return this.cyl(0.1, 0.1, ridge + 0.2, paint[1], x - (ridge + 0.2) / 2, y + h, z, { rz: -Math.PI / 2 }, 10);
  }

  /** Sivri kemer; (x, y, z) alt orta noktasıdır, ry baktığı yöndür. */
  arch(w: number, h: number, depth: number, paint: Paint, x: number, y: number, z: number, p?: Place): this {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(-w / 2, h * 0.55);
    s.quadraticCurveTo(-w / 2, h * 0.84, 0, h);
    s.quadraticCurveTo(w / 2, h * 0.84, w / 2, h * 0.55);
    s.lineTo(w / 2, 0);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -depth / 2);
    return this.add(geo, paint, x, y, z, p);
  }

  /** Çerçeveli, içi ışıklı ya da ahşap kapaklı açıklık. */
  opening(w: number, h: number, x: number, y: number, z: number, ry: number, kind: 'glow' | 'door' | 'dark' = 'glow', frame = '#1f9c97'): this {
    const out = (k: number): [number, number] => [x + Math.sin(ry) * k, z + Math.cos(ry) * k];
    const [fx, fz] = out(0);
    const [ix, iz] = out(0.05);
    this.arch(w + 0.14, h + 0.12, 0.14, frame, fx, y, fz, { ry, finish: 'glaze' });
    this.arch(w, h, 0.1, kind === 'glow' ? ['#ffb84d', '#ffe9a8'] : kind === 'door' ? ['#6b3f22', '#9a6238'] : ['#17333f', '#2c5a68'], ix, y, iz, {
      ry, finish: kind === 'glow' ? 'glow' : 'matte',
    });
    return this;
  }

  /** Duvar yüzüne dağılmış çıkıntılı taşlar; düz duvarı elle örülmüş gösterir. */
  stones(w: number, h: number, x: number, y: number, z: number, ry: number, color: string, count: number, seed: number): this {
    const rnd = seeded(seed);
    const base = new THREE.Color(color);
    for (let i = 0; i < count; i++) {
      const u = (rnd() - 0.5) * (w - 0.4);
      const v = Math.floor(rnd() * (h / 0.2)) * 0.2 + 0.05;
      const c = base.clone().offsetHSL(0, 0, (rnd() - 0.55) * 0.12);
      this.add(new THREE.BoxGeometry(0.24 + rnd() * 0.18, 0.15, 0.06), `#${c.getHexString()}`, x + Math.cos(ry) * u, y + v, z - Math.sin(ry) * u, { ry });
    }
    return this;
  }

  build(): THREE.Group {
    const group = new THREE.Group();
    for (const [finish, geos] of this.parts) {
      const geo = mergeGeometries(geos);
      geos.forEach((g) => g.dispose());
      if (this.contact && finish !== 'glow') {
        const { position, color } = geo.attributes;
        for (let i = 0; i < position.count; i++) {
          const k = 0.7 + 0.3 * smooth(0, 0.8, position.getY(i));
          color.setXYZ(i, color.getX(i) * k, color.getY(i) * k, color.getZ(i) * k);
        }
      }
      const mesh = new THREE.Mesh(geo, MATERIALS[finish]);
      mesh.castShadow = finish !== 'glow';
      mesh.receiveShadow = finish !== 'glow';
      group.add(mesh);
    }
    return group;
  }
}

function frustum(w0: number, d0: number, w1: number, d1: number, h: number): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(1, h, 1).translate(0, h / 2, 0).toNonIndexed();
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const top = pos.getY(i) > h / 2;
    pos.setX(i, pos.getX(i) * Math.max(0.02, top ? w1 : w0));
    pos.setZ(i, pos.getZ(i) * Math.max(0.02, top ? d1 : d0));
  }
  geo.computeVertexNormals();
  return geo;
}

/** Yaprak kümesi ve bulut için yumru. */
export function blob(r: number, seed: number, rough = 0.12): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(r, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i) / r, pos.getY(i) / r, pos.getZ(i) / r];
    const k = 1 + rough * (Math.sin(x * 4 + seed) * Math.sin(y * 5 + seed * 2) + 0.6 * Math.sin(z * 6 + seed * 3) * Math.cos(x * 5));
    pos.setXYZ(i, x * r * k, y * r * k, z * r * k);
  }
  // Köşe normalleri küre yönünde kalır; yapraklar yumuşak görünür.
  const normal = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(pos, i).normalize();
    normal.setXYZ(i, v.x, v.y, v.z);
  }
  return geo;
}

export function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d')!);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export const glowTexture = (inner: string, outer: string): THREE.CanvasTexture =>
  canvasTexture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
