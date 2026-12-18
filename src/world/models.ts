import * as THREE from 'three';
import type { BuildingId, Resource } from '../core/state';
import { Builder, blob } from './kit';

const STONE = '#f0dcb2';
const PLASTER: [string, string] = ['#efd9b0', '#fff3d9'];
const WOOD = '#8a5433';
const TILE: [string, string] = ['#b8432a', '#e57647'];
const TURQ: [string, string] = ['#0f7f86', '#3fd0c4'];
const GREEN: [string, string] = ['#1c7a52', '#4fc98a'];
const GOLD = '#f0bd52';
const F = 0; // ön yüz (+z)
const R = Math.PI / 2; // sağ yüz (+x)

export type ModelId = BuildingId | 'konak' | 'kapi' | 'kapiAcik' | 'arena' | 'arsa' | 'camiKulliye' | 'gemi';

const plinth = (b: Builder, w: number, d: number, h = 0.22) => {
  b.box(w, h, d, '#cdb588');
  b.box(w - 0.24, 0.1, d - 0.24, '#e8d4a8', 0, h);
};

const lantern = (b: Builder, x: number, y: number, z: number) => {
  b.cyl(0.035, 0.03, 0.8, '#4b3a35', x, y, z, undefined, 8);
  b.box(0.2, 0.26, 0.2, ['#ffb84d', '#fff0b8'], x, y + 0.8, z, { finish: 'glow' });
  b.cyl(0.17, 0.02, 0.14, '#4b3a35', x, y + 1.05, z, undefined, 4);
};

/** Köşesiz düz kutu; kitap sırtı ve çini gibi çok sayıdaki küçük parça için. */
const slab = (b: Builder, w: number, h: number, d: number, paint: string, x: number, y: number, z: number, ry = 0) =>
  b.add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), paint, x, y, z, { ry });

const MODELS: Omit<Record<ModelId, (b: Builder) => void>, 'arena' | 'arsa'> = {
  konak(b) {
    plinth(b, 3.9, 3.5);
    b.box(3.2, 1.35, 2.8, STONE, 0, 0.3);
    b.stones(3.2, 1.3, 0, 0.35, 1.4, F, '#e2c792', 26, 5);
    b.stones(2.8, 1.3, 1.6, 0.35, 0, R, '#e2c792', 22, 9);
    for (const x of [-1.55, 1.55]) b.box(0.26, 1.4, 0.26, '#d9bc84', x, 0.3, 1.36);
    b.opening(0.72, 1.12, 0, 0.3, 1.4, F, 'door', GOLD);
    b.box(1.1, 0.12, 0.5, '#cdb588', 0, 0.22, 1.75);
    for (const x of [-1.05, 1.05]) b.opening(0.4, 0.7, x, 0.65, 1.4, F);
    for (const z of [-0.8, 0, 0.8]) b.opening(0.4, 0.7, 1.6, 0.65, z, R);
    b.box(3.7, 0.16, 3.3, WOOD, 0, 1.64);
    for (let i = 0; i < 7; i++) b.box(0.12, 0.2, 0.34, '#6f4126', -1.6 + i * 0.533, 1.48, 1.5);
    b.box(3.5, 1.15, 3.1, PLASTER, 0, 1.8);
    b.box(1.5, 1.2, 0.5, PLASTER, 0, 1.75, 1.65); // cumba
    b.box(1.6, 0.12, 0.6, WOOD, 0, 1.68, 1.65);
    for (const x of [-1.72, -0.82, 0.82, 1.72]) b.box(0.12, 1.15, 0.12, WOOD, x, 1.8, 1.55);
    const win = (x: number, z: number, ry: number, lit: boolean) => {
      const [dx, dz] = [Math.sin(ry), Math.cos(ry)];
      b.box(0.42, 0.72, 0.1, WOOD, x, 2, z, { ry });
      b.box(0.3, 0.58, 0.1, lit ? ['#ffb84d', '#ffe9a8'] : ['#2c5a68', '#7fc0c9'], x + dx * 0.03, 2.07, z + dz * 0.03, { ry, finish: lit ? 'glow' : 'glaze' });
      b.box(0.04, 0.58, 0.04, WOOD, x + dx * 0.09, 2.07, z + dz * 0.09, { ry });
    };
    [-1.27].concat(1.27).forEach((x, i) => win(x, 1.55, F, i === 0));
    [-0.38, 0.38].forEach((x) => win(x, 1.9, F, true));
    [-1, -0.33, 0.33, 1].forEach((z, i) => win(1.75, z, R, i % 2 === 0));
    b.roof(4.3, 3.9, 1.35, TILE, 0, 2.95);
    b.box(0.4, 0.9, 0.4, '#d9a071', -1.1, 3.4, -0.6);
    b.box(0.5, 0.12, 0.5, '#b8432a', -1.1, 4.25, -0.6);
    for (const x of [-1.6, 1.6]) lantern(b, x, 0.22, 1.95);
  },

  beytulhikme(b) {
    plinth(b, 3.9, 3.9);
    b.box(3.3, 2, 3.3, STONE, 0, 0.3);
    b.stones(3.3, 1.3, 0, 0.35, 1.65, F, '#e2c792', 22, 15);
    b.stones(3.3, 1.3, 1.65, 0.35, 0, R, '#e2c792', 26, 19);
    b.box(3.42, 0.3, 3.42, TURQ, 0, 1.78, 0, { finish: 'glaze' });
    for (let i = 0; i < 9; i++) {
      const u = -1.5 + i * 0.375;
      b.box(0.15, 0.15, 0.05, GOLD, u, 1.85, 1.73, { rz: Math.PI / 4, finish: 'gold' });
      b.box(0.05, 0.15, 0.15, GOLD, 1.73, 1.85, u, { rx: Math.PI / 4, finish: 'gold' });
    }
    b.box(3.5, 0.14, 3.5, '#fff0d0', 0, 2.26);
    for (const x of [-1.2, 1.2]) b.opening(0.46, 0.95, x, 0.6, 1.65, F);
    for (const z of [-1.1, 0, 1.1]) b.opening(0.46, 0.95, 1.65, 0.6, z, R);
    b.box(1.5, 2.6, 0.7, '#fbe9c4', 0, 0.3, 1.6); // taç kapı
    b.arch(1.15, 2.2, 0.1, TURQ, 0, 0.32, 1.95, { finish: 'glaze' });
    b.arch(0.92, 1.95, 0.1, ['#f4d48a', '#fff3d0'], 0, 0.32, 1.98);
    b.opening(0.6, 1.25, 0, 0.32, 2, F, 'door', GOLD);
    for (const x of [-0.68, 0.68]) {
      b.cyl(0.1, 0.09, 2.7, TURQ, x, 0.3, 1.96, { finish: 'glaze' });
      b.dome(0.14, 0.3, GREEN, x, 3, 1.96);
    }
    for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) {
      b.cyl(0.4, 0.4, 0.22, STONE, x, 2.35, z);
      b.dome(0.4, 0.62, GREEN, x, 2.57, z);
    }
    b.cyl(1.12, 1.12, 0.6, STONE, 0, 2.35, 0, undefined, 8);
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * (Math.PI / 4);
      b.opening(0.3, 0.42, Math.sin(a) * 1.04, 2.42, Math.cos(a) * 1.04, a);
    }
    b.dome(1.14, 1.6, TURQ, 0, 2.95);
    // Kapıdaki açık kitap
    for (const s of [-1, 1]) b.box(0.5, 0.07, 0.62, '#fffaf0', s * 0.25 + 1.5, 0.72, 2.2, { rz: s * 0.2 });
    b.cyl(0.2, 0.14, 0.45, WOOD, 1.5, 0.28, 2.2);
  },

  asevi(b) {
    plinth(b, 4, 3.5);
    b.box(3.5, 1.6, 1.7, PLASTER, 0, 0.3, -0.75);
    b.stones(1.7, 1.2, 1.75, 0.35, -0.75, R, '#e2c792', 12, 25);
    b.box(3.6, 0.14, 1.8, '#fff0d0', 0, 1.88, -0.75);
    for (const x of [-1.15, 0, 1.15]) {
      b.cyl(0.52, 0.52, 0.18, STONE, x, 1.98, -0.75);
      b.dome(0.52, 0.8, GREEN, x, 2.14, -0.75);
    }
    for (const x of [-0.58, 0.58]) {
      b.box(0.32, 1.3, 0.32, '#d9a071', x, 1.9, -1.35);
      b.box(0.42, 0.12, 0.42, '#b8432a', x, 3.15, -1.35);
    }
    b.opening(0.46, 0.85, 1.75, 0.6, -0.75, R);
    // Revak
    for (let i = 0; i < 5; i++) {
      b.cyl(0.11, 0.1, 1.1, '#fff3d9', -1.6 + i * 0.8, 0.3, 1.15);
      b.box(0.3, 0.12, 0.3, GOLD, -1.6 + i * 0.8, 1.36, 1.15, { finish: 'gold' });
    }
    for (let i = 0; i < 4; i++) b.opening(0.5, 0.98, -1.2 + i * 0.8, 0.32, 0.12, F, i === 1 ? 'door' : 'glow', '#2f9468');
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      b.box(3.9, 0.09, 0.3, i % 2 ? '#e57647' : '#c9512f', 0, 1.46 + t * 0.42, 1.42 - t * 1.35, { rx: 0.3 });
    }
    // Kazan ve sofra
    b.cyl(0.3, 0.4, 0.4, '#46525e', 1.35, 0.42, 1.95, { finish: 'glaze' });
    b.cyl(0.35, 0.35, 0.05, '#f2b45c', 1.35, 0.78, 1.95);
    for (const [x, z] of [[-0.2, 0], [0.2, 0], [0, 0.2]]) b.box(0.3, 0.1, 0.1, '#6f4126', 1.35 + x, 0.3, 1.95 + z);
    b.box(1.3, 0.1, 0.6, WOOD, -0.7, 0.68, 1.95);
    for (const x of [-1.2, -0.2]) b.box(0.1, 0.42, 0.4, '#6f4126', x, 0.28, 1.95);
    for (let i = 0; i < 3; i++) b.ball(0.13, ['#d99a4a', '#f7cf86'], -1.1 + i * 0.4, 0.86, 1.95, { s: [1.2, 0.8, 1] });
  },

  atolye(b) {
    plinth(b, 3.8, 3.4);
    b.box(3, 1.65, 2.5, ['#d99b62', '#f2c48e'], 0, 0.3, -0.2);
    b.stones(2.5, 1.5, 1.5, 0.35, -0.2, R, '#d08f58', 22, 35);
    for (const [x, z] of [[-1.48, 1.03], [1.48, 1.03], [1.48, -1.43]]) b.box(0.2, 1.7, 0.2, WOOD, x, 0.3, z);
    b.box(1.6, 1.1, 0.1, ['#3a2a26', '#57403a'], -0.5, 0.32, 1.04);
    b.box(0.5, 0.4, 0.1, ['#ff8a2b', '#ffd36b'], -0.75, 0.36, 1.1, { finish: 'glow' }); // ocak
    b.opening(0.58, 1.1, 1, 0.32, 1.05, F, 'door', GOLD);
    for (const z of [-0.8, 0.3]) b.opening(0.44, 0.75, 1.5, 0.75, z, R);
    b.roof(3.5, 3, 1.2, ['#8f3f2a', '#cf6a41'], 0, 1.95, -0.2);
    b.box(0.5, 1.5, 0.5, '#b98457', -0.9, 2.2, -0.8);
    b.box(0.62, 0.14, 0.62, '#6f4126', -0.9, 3.65, -0.8);
    for (let i = 0; i < 7; i++) b.box(0.26, 0.06, 0.95, i % 2 ? '#fff6e0' : '#1f9c97', -1.28 + i * 0.26, 1.5, 1.5, { rx: 0.42 });
    for (const x of [-1.35, 0.32]) b.cyl(0.04, 0.04, 1.1, WOOD, x, 0.28, 1.9, undefined, 8);
    // Örs, çark ve çömlekler
    b.cyl(0.18, 0.2, 0.35, WOOD, -0.5, 0.28, 1.75);
    b.box(0.5, 0.16, 0.22, '#5d6b78', -0.5, 0.63, 1.75, { finish: 'glaze' });
    const gear = (x: number, y: number, z: number, r: number) => {
      b.torus(r, r * 0.22, GOLD, x, y, z, { finish: 'gold' });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        b.box(r * 0.34, r * 0.34, 0.12, GOLD, x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25 - r * 0.17, z, { finish: 'gold' });
      }
    };
    gear(0, 2.7, 1.55, 0.3);
    for (const [x, z, c] of [[1.35, 1.75, '#c9623a'], [1.7, 1.45, '#1f9c97'], [1, 1.95, '#e0a04a']] as const) {
      b.ball(0.2, c, x, 0.46, z, { s: [1, 1.1, 1], finish: 'glaze' });
      b.cyl(0.1, 0.13, 0.14, c, x, 0.62, z, { finish: 'glaze' }, 14);
    }
  },

  rasathane(b) {
    plinth(b, 3.7, 3.7);
    b.cyl(1.5, 1.42, 1.45, STONE, 0, 0.3);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 4;
      b.opening(0.46, 0.92, Math.sin(a) * 1.42, 0.45, Math.cos(a) * 1.42, a, i === 0 ? 'door' : 'dark', GOLD);
    }
    b.cyl(1.66, 1.66, 0.2, GOLD, 0, 1.72, 0, { finish: 'gold' });
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      b.cyl(0.04, 0.04, 0.34, '#fff3d9', Math.sin(a) * 1.55, 1.9, Math.cos(a) * 1.55, undefined, 8);
    }
    b.torus(1.55, 0.05, '#fff3d9', 0, 2.26, 0, { rx: Math.PI / 2 });
    b.cyl(1.15, 1.05, 1.55, PLASTER, 0, 1.9);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.opening(0.38, 0.9, Math.sin(a) * 1.07, 2.2, Math.cos(a) * 1.07, a);
    }
    b.cyl(1.22, 1.22, 0.24, TURQ, 0, 3.42, 0, { finish: 'glaze' });
    b.dome(1.18, 1.35, ['#1b4f8a', '#4f9fe0'], 0, 3.66, 0, false);
    b.box(0.5, 1.1, 1, '#0d2238', 0.5, 3.75, 0.5, { ry: Math.PI / 4, rx: -0.35 });
    // Teleskop
    const dir = { ry: Math.PI / 4, rx: 0.85 };
    const along = (k: number): [number, number, number] => [0.3 + k * 0.53, 4.15 + k * 0.66, 0.3 + k * 0.53];
    b.cyl(0.24, 0.24, 0.9, '#b8802e', ...along(0), { ...dir, finish: 'gold' });
    b.cyl(0.3, 0.32, 0.9, GOLD, ...along(0.8), { ...dir, finish: 'gold' });
    b.cyl(0.37, 0.37, 0.14, '#b8802e', ...along(1.62), { ...dir, finish: 'gold' });
    b.cyl(0.3, 0.3, 0.04, '#b9f3ff', ...along(1.75), { ...dir, finish: 'glow' });
    // Halkalı küre
    b.cyl(0.16, 0.1, 0.5, WOOD, 1.45, 0.3, 1.45);
    for (const [rx, ry] of [[0, 0], [1.2, 0.4], [Math.PI / 2, 0]]) b.torus(0.32, 0.03, GOLD, 1.45, 1.1, 1.45, { rx, ry, finish: 'gold' });
    b.ball(0.12, '#3fa9e0', 1.45, 1.1, 1.45, { finish: 'glaze' });
  },

  kapi: (b) => gate(b, false),
  kapiAcik: (b) => gate(b, true),

  cami(b) {
    plinth(b, 4.6, 4.6);
    // Harim: ana ibadet bölümü
    b.box(3, 1.6, 2.4, STONE, 0, 0.32, -0.7);
    b.stones(3, 1.5, 0, 0.36, 0.5, F, '#e2c792', 22, 61);
    b.stones(2.4, 1.5, 1.5, 0.36, -0.7, R, '#e2c792', 18, 67);
    b.opening(0.66, 1.08, 0, 0.32, 0.5, F, 'door', GOLD);
    for (const x of [-0.95, 0.95]) b.opening(0.34, 0.6, x, 0.8, 0.5, F);
    for (const z of [-1.3, -0.3]) b.opening(0.34, 0.6, 1.5, 0.8, z, R);
    b.box(3.16, 0.14, 2.56, '#e8d4a8', 0, 1.92, -0.7);
    b.cyl(1.02, 1.04, 0.4, PLASTER, 0, 2.06, -0.7);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      b.box(0.12, 0.2, 0.04, ['#ffb84d', '#ffe9a8'], Math.sin(a) * 1.03, 2.16, -0.7 + Math.cos(a) * 1.03, { ry: a, finish: 'glow' });
    }
    b.dome(1.04, 1.15, TURQ, 0, 2.46, -0.7);
    for (const [x, z] of [[-1.25, -1.65], [1.25, -1.65], [-1.25, 0.25], [1.25, 0.25]]) {
      b.cyl(0.26, 0.26, 0.24, PLASTER, x, 2.06, z);
      b.dome(0.26, 0.34, TURQ, x, 2.3, z, false);
    }
    // Son cemaat yeri: revak
    b.box(3, 0.12, 0.9, '#e8d4a8', 0, 1.5, 1.05);
    for (const x of [-1.42, -0.48, 0.48, 1.42]) {
      b.cyl(0.08, 0.08, 1.18, '#fff3d9', x, 0.32, 1.42, undefined, 10);
      b.box(0.2, 0.1, 0.2, GOLD, x, 1.42, 1.42, { finish: 'gold' });
    }
    for (const x of [-0.95, 0, 0.95]) b.dome(0.34, 0.34, TURQ, x, 1.62, 1.05, false);
    // Minare
    const [mx, mz] = [1.85, -1.85];
    b.cyl(0.32, 0.32, 0.5, STONE, mx, 0.22, mz, undefined, 8);
    b.cyl(0.21, 0.19, 3.8, PLASTER, mx, 0.7, mz, undefined, 12);
    b.cyl(0.33, 0.25, 0.14, TURQ, mx, 3.55, mz, { finish: 'glaze' }, 12);
    b.torus(0.33, 0.025, GOLD, mx, 3.82, mz, { rx: Math.PI / 2, finish: 'gold' });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.cyl(0.015, 0.015, 0.2, GOLD, mx + Math.cos(a) * 0.32, 3.62, mz + Math.sin(a) * 0.32, { finish: 'gold' }, 5);
    }
    b.cyl(0.16, 0.16, 0.9, PLASTER, mx, 3.68, mz, undefined, 12);
    b.cyl(0.19, 0.001, 1, TURQ, mx, 4.58, mz, { finish: 'glaze' }, 12);
    b.cyl(0.02, 0.02, 0.3, GOLD, mx, 5.55, mz, { finish: 'gold' }, 6);
    b.ball(0.06, GOLD, mx, 5.88, mz, { finish: 'gold' });
    // Avludaki Arınma Şadırvanı
    const [sx, sz] = [-1.35, 1.95];
    b.cyl(0.5, 0.55, 0.32, STONE, sx, 0.32, sz, undefined, 8);
    b.cyl(0.44, 0.44, 0.04, ['#2fb3c4', '#a8f2f5'], sx, 0.62, sz, { finish: 'glaze' }, 8);
    b.cyl(0.12, 0.14, 0.5, PLASTER, sx, 0.62, sz, undefined, 8);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i / 4) * Math.PI * 2;
      b.cyl(0.035, 0.035, 0.9, '#fff3d9', sx + Math.cos(a) * 0.46, 0.6, sz + Math.sin(a) * 0.46, undefined, 8);
      b.ball(0.045, GOLD, sx + Math.cos(a) * 0.2, 0.98, sz + Math.sin(a) * 0.2, { finish: 'gold' });
    }
    b.cyl(0.64, 0.64, 0.06, TURQ, sx, 1.5, sz, { finish: 'glaze' }, 8);
    b.dome(0.5, 0.5, TURQ, sx, 1.56, sz);
    lantern(b, 1.4, 0.32, 2);
  },

  camiKulliye(b) {
    MODELS.cami(b);
    // Medrese kanadı: kubbeli odalar sırası
    b.box(1.6, 0.22, 3.3, '#cdb588', 3.15, 0, -0.75);
    b.box(1.3, 1.3, 3, PLASTER, 3.15, 0.22, -0.75);
    b.stones(3, 1.1, 3.8, 0.26, -0.75, R, '#e2c792', 16, 101);
    b.box(1.42, 0.1, 3.12, '#e8d4a8', 3.15, 1.52, -0.75);
    for (const z of [-1.75, -0.75, 0.25]) {
      b.opening(0.3, 0.5, 3.8, 0.7, z, R);
      b.cyl(0.4, 0.4, 0.14, STONE, 3.15, 1.62, z);
      b.dome(0.4, 0.5, GREEN, 3.15, 1.76, z, false);
    }
    for (const z of [-1.25, -0.25]) b.box(0.18, 0.55, 0.18, '#d9a071', 3.6, 1.62, z);
    b.opening(0.48, 0.85, 3.15, 0.22, 0.75, F, 'door', GOLD);
    // Sebil çeşmesi
    b.box(1.2, 0.22, 0.9, '#cdb588', 3.1, 0, 1.75);
    b.box(1, 1.15, 0.36, STONE, 3.1, 0.22, 1.62);
    b.arch(0.64, 0.86, 0.06, TURQ, 3.1, 0.3, 1.81, { finish: 'glaze' });
    b.arch(0.5, 0.7, 0.06, ['#f4d48a', '#fff3d0'], 3.1, 0.34, 1.83);
    b.cyl(0.03, 0.03, 0.18, GOLD, 3.1, 0.66, 1.9, { rx: R, finish: 'gold' }, 8);
    b.box(0.76, 0.2, 0.32, '#e8d4a8', 3.1, 0.22, 2.02);
    b.box(0.64, 0.03, 0.22, ['#2fb3c4', '#a8f2f5'], 3.1, 0.42, 2.02, { finish: 'glaze' });
    b.box(1.14, 0.12, 0.5, TURQ, 3.1, 1.37, 1.64, { finish: 'glaze' });
    b.dome(0.18, 0.28, TURQ, 3.1, 1.49, 1.64);
  },

  kuranevi(b) {
    plinth(b, 4.2, 4.2);
    // Okuma salonu
    b.box(2.8, 1.7, 2.3, STONE, 0, 0.32, -0.75);
    b.stones(2.8, 1.3, 0, 0.36, 0.4, F, '#e2c792', 16, 71);
    b.stones(2.3, 1.3, 1.4, 0.36, -0.75, R, '#e2c792', 14, 73);
    b.box(2.86, 0.2, 2.36, TURQ, 0, 1.74, -0.75, { finish: 'glaze' }); // çini kuşak
    for (let i = 0; i < 7; i++) b.box(0.13, 0.13, 0.04, GOLD, -1.05 + i * 0.35, 1.78, 0.44, { rz: Math.PI / 4, finish: 'gold' });
    b.opening(0.6, 1.05, 0, 0.32, 0.4, F, 'door', GOLD);
    for (const z of [-1.4, -0.4]) b.opening(0.34, 0.6, 1.4, 0.82, z, R);
    b.box(2.96, 0.14, 2.46, '#e8d4a8', 0, 2.02, -0.75);
    // Kasnak ve kubbe
    b.cyl(0.92, 0.94, 0.36, PLASTER, 0, 2.16, -0.75, undefined, 8);
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * (Math.PI / 4);
      b.box(0.14, 0.2, 0.04, ['#ffb84d', '#ffe9a8'], Math.sin(a) * 0.9, 2.24, -0.75 + Math.cos(a) * 0.9, { ry: a, finish: 'glow' });
    }
    b.dome(0.94, 1.05, GREEN, 0, 2.52, -0.75);
    // Revak
    for (const x of [-1.45, -0.5, 0.5, 1.45]) {
      b.cyl(0.08, 0.08, 1.24, '#fff3d9', x, 0.32, 1.62, undefined, 10);
      b.box(0.2, 0.1, 0.2, GOLD, x, 1.5, 1.62, { finish: 'gold' });
    }
    b.box(3.2, 0.1, 1.4, '#e8d4a8', 0, 1.58, 1.05);
    for (let i = 0; i < 5; i++) {
      const t = i / 5;
      b.box(3.4, 0.08, 0.32, i % 2 ? '#3fb06f' : '#1c7a52', 0, 1.66 + t * 0.3, 1.78 - t * 1.2, { rx: 0.25 });
    }
    // Raflar: revak duvarında kitaplar
    const BOOKS = ['#b8432a', '#1f9c97', '#e0a04a', '#2f7a50', '#5a4a94'];
    for (const x of [-1.05, 1.05]) {
      b.box(0.72, 1.12, 0.24, WOOD, x, 0.32, 0.55);
      for (let k = 0; k < 3; k++) {
        slab(b, 0.62, 0.035, 0.22, '#6f4126', x, 0.38 + k * 0.34, 0.6);
        for (let j = 0; j < 5; j++) slab(b, 0.09, 0.22 + (j % 2) * 0.04, 0.16, BOOKS[(j + k * 2) % 5], x - 0.24 + j * 0.12, 0.415 + k * 0.34, 0.64);
      }
    }
    // Halı, rahle ve açık Kur’an
    b.box(1, 0.03, 0.7, '#b8432a', 0, 0.32, 1.1);
    b.box(0.86, 0.035, 0.56, '#e8b04a', 0, 0.33, 1.1);
    for (const s of [-1, 1]) b.box(0.46, 0.5, 0.05, '#9a6238', 0, 0.35, 1.1 - s * 0.12, { rx: s * 0.5 }); // çapraz rahle
    b.box(0.56, 0.025, 0.36, '#1c7a52', 0, 0.72, 1.1);
    for (const s of [-1, 1]) b.box(0.25, 0.03, 0.32, '#fffaf0', s * 0.13, 0.74, 1.1, { rz: s * 0.16 });
    lantern(b, 1.75, 0.32, 1.85);
    lantern(b, -1.75, 0.32, 1.85);
  },

  liman(b) {
    // Taş rıhtım; +z denize bakar
    b.box(4.4, 0.34, 2.8, '#cdb588', 0, 0, -0.9);
    b.box(4.16, 0.08, 2.56, '#e8d4a8', 0, 0.34, -0.9);
    // Ahşap iskele
    b.box(1.2, 0.1, 3.1, WOOD, 0.5, 0.32, 1.9);
    for (let i = 0; i < 10; i++) slab(b, 1.24, 0.02, 0.05, '#6f4126', 0.5, 0.42, 0.55 + i * 0.3);
    for (const z of [0.9, 2, 3.1]) {
      for (const x of [-0.08, 1.08]) b.cyl(0.07, 0.07, 2.2, '#6f4126', x, -1.6, z, undefined, 8);
    }
    b.torus(0.14, 0.04, '#e0c48a', 0.95, 0.46, 1.5, { rx: R });
    // Fener: iskele başında, tepesinde ışık
    const [fx, fz] = [0.5, 3.85];
    b.cyl(0.62, 0.66, 2, '#cdb588', fx, -1.6, fz, undefined, 10);
    b.cyl(0.68, 0.68, 0.12, '#e8d4a8', fx, 0.4, fz, undefined, 12);
    for (let i = 0; i < 4; i++) {
      const [r0, r1] = [0.44 - i * 0.03, 0.41 - i * 0.03];
      b.cyl(r0, r1, 0.7, i % 2 ? TURQ : ['#f4ead2', '#fffaf0'], fx, 0.52 + i * 0.7, fz, i % 2 ? { finish: 'glaze' } : undefined, 16);
    }
    for (const y of [1.3, 2.7]) b.opening(0.16, 0.3, fx, y, fz + 0.4, F, 'glow', GOLD);
    b.cyl(0.5, 0.5, 0.1, GOLD, fx, 3.32, fz, { finish: 'gold' });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.cyl(0.015, 0.015, 0.24, GOLD, fx + Math.cos(a) * 0.46, 3.42, fz + Math.sin(a) * 0.46, { finish: 'gold' }, 5);
    }
    b.torus(0.46, 0.02, GOLD, fx, 3.66, fz, { rx: R, finish: 'gold' });
    b.cyl(0.25, 0.25, 0.5, ['#ffb84d', '#fff0b8'], fx, 3.42, fz, { finish: 'glow' }, 12);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      b.cyl(0.02, 0.02, 0.5, GOLD, fx + Math.cos(a) * 0.27, 3.42, fz + Math.sin(a) * 0.27, { finish: 'gold' }, 5);
    }
    b.dome(0.33, 0.45, TURQ, fx, 3.92, fz);
    // Kıssa köşkü
    const [kx, kz] = [-1.05, -1.1];
    b.box(1.7, 0.08, 1.7, '#9a6238', kx, 0.42, kz);
    for (const [x, z] of [[-0.72, -0.72], [0.72, -0.72], [-0.72, 0.72], [0.72, 0.72]]) b.cyl(0.07, 0.07, 1.36, '#fff3d9', kx + x, 0.46, kz + z, undefined, 10);
    b.roof(2, 2, 0.75, TILE, kx, 1.8, kz, 4);
    for (const s of [-1, 1]) b.box(1.1, 0.12, 0.3, WOOD, kx, 0.5, kz + s * 0.45);
    b.box(0.5, 0.06, 0.4, '#fffaf0', kx, 0.62, kz + 0.45);
    // Yükler
    b.box(0.42, 0.42, 0.42, ['#a96c3f', '#cf935c'], 1.35, 0.42, -0.4);
    b.box(0.42, 0.42, 0.42, ['#a96c3f', '#cf935c'], 1.8, 0.42, -0.85, { ry: 0.3 });
    b.box(0.38, 0.38, 0.38, ['#b8804f', '#dca46c'], 1.55, 0.84, -0.6, { ry: 0.5 });
    for (const [x, z] of [[0.9, -1.7], [1.35, -1.85]]) {
      b.cyl(0.19, 0.19, 0.5, ['#8a5433', '#b87a48'], x, 0.42, z, undefined, 14);
      for (const y of [0.52, 0.8]) b.torus(0.195, 0.02, '#4b3a35', x, y, z, { rx: R });
    }
    for (const z of [0.6, 1.6, 2.6]) b.cyl(0.08, 0.1, 0.28, '#4b3a35', -0.12, 0.42, z, undefined, 10);
    // İskeleye bağlı sandal
    b.ball(1, ['#8a4a2a', '#c98a52'], -0.6, -0.72, 2.2, { s: [0.36, 0.28, 0.95] });
    b.box(0.5, 0.06, 0.18, '#e8c08a', -0.6, -0.5, 2.2);
    lantern(b, -0.1, 0.42, 0.15);
  },

  mimar(b) {
    plinth(b, 4.4, 4);
    // Yarım bina: arka ve sol duvar yükseliyor
    b.box(2.6, 1.9, 0.4, STONE, -0.3, 0.32, -1.3);
    b.box(0.4, 1.9, 2.2, STONE, -1.4, 0.32, -0.3);
    b.stones(2.6, 1.7, -0.3, 0.36, -1.1, F, '#e2c792', 16, 91);
    b.stones(2.2, 1.7, -1.2, 0.36, -0.3, R, '#e2c792', 14, 93);
    b.opening(0.5, 0.95, -0.3, 0.6, -1.1, F, 'dark', GOLD);
    for (let i = 0; i < 5; i++) b.box(0.48, 0.28, 0.4, i % 2 ? '#e8cf9e' : STONE, -1.35 + i * 0.5, 2.22, -1.3);
    for (let i = 0; i < 2; i++) b.box(0.48, 0.28, 0.4, STONE, -1.35 + i * 0.5, 2.5, -1.3);
    for (let i = 0; i < 3; i++) b.box(0.4, 0.28, 0.48, STONE, -1.4, 2.22, 0.55 - i * 0.5);
    // İskele
    for (const x of [-1, -0.2, 0.6]) b.cyl(0.04, 0.04, 2.5, '#b87a48', x, 0.32, -0.75, undefined, 8);
    for (const y of [1.1, 2.1]) b.box(2.1, 0.06, 0.42, '#c99a62', -0.2, y, -0.78);
    b.cyl(0.025, 0.025, 1.3, '#b87a48', -0.6, 1.16, -0.62, { rz: 0.9 }, 6);
    b.cyl(0.025, 0.025, 1.3, '#b87a48', 0.2, 1.16, -0.62, { rz: -0.9 }, 6);
    // Vinç ve inen taş
    b.cyl(0.07, 0.06, 3, WOOD, 0.95, 0.32, 0.2, undefined, 8);
    b.box(0.09, 0.09, 1.6, WOOD, 0.95, 3.2, -0.45);
    b.cyl(0.015, 0.015, 0.45, '#4b3a35', 0.95, 2.78, -0.98, undefined, 5);
    b.box(0.4, 0.26, 0.3, STONE, 0.95, 2.52, -0.98);
    // Çini fırını
    b.cyl(0.5, 0.52, 0.5, '#c9623a', 1.5, 0.32, -1.25, undefined, 14);
    b.dome(0.5, 0.6, ['#b8432a', '#e57647'], 1.5, 0.82, -1.25, false);
    b.opening(0.26, 0.3, 1.5, 0.36, -0.75, F, 'glow', '#6f4126');
    // Taş blokları
    for (const [x, y, z, ry] of [[-0.85, 0, 0.95, 0], [-0.35, 0, 1.05, 0.1], [-0.6, 0.3, 1, -0.15], [-1.35, 0, 1.55, 0.3]] as const) {
      b.box(0.48, 0.3, 0.34, ['#e2c792', '#f5e2b8'], x, 0.32 + y, z, { ry });
    }
    // Çini panolar
    const TILES = ['#1f9c97', '#2f6fb8', '#fff3d9'];
    const panel = (x: number, z: number, ry: number) => {
      const [cx, sx] = [Math.cos(ry), Math.sin(ry)];
      for (const u of [-0.34, 0.34]) b.cyl(0.03, 0.03, 1.1, WOOD, x + cx * u - sx * 0.08, 0.32, z - sx * u - cx * 0.08, undefined, 6);
      b.box(0.86, 0.86, 0.05, '#fff3d9', x, 0.5, z, { ry });
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const [u, v] = [(i - 1) * 0.26, j * 0.26 + 0.56];
        slab(b, 0.24, 0.24, 0.03, TILES[(i + j) % 2], x + cx * u + sx * 0.035, v, z - sx * u + cx * 0.035, ry);
        b.box(0.1, 0.1, 0.02, GOLD, x + cx * u + sx * 0.055, v + 0.07, z - sx * u + cx * 0.055, { ry, rz: Math.PI / 4, finish: 'gold' });
      }
    };
    panel(1.05, 1.15, 0.3);
    panel(1.75, 0.3, 0.9);
    // Çizim masası ve pergel
    b.box(0.7, 0.06, 0.48, WOOD, 0.15, 0.82, 1.55);
    for (const [x, z] of [[-0.12, 1.37], [0.42, 1.37], [-0.12, 1.73], [0.42, 1.73]]) b.cyl(0.03, 0.03, 0.5, '#6f4126', x, 0.32, z, undefined, 6);
    b.box(0.5, 0.02, 0.36, '#fffaf0', 0.15, 0.88, 1.55, { ry: 0.15 });
    for (const s of [-1, 1]) b.cyl(0.012, 0.012, 0.32, GOLD, 0.2 + s * 0.06, 0.9, 1.55, { rz: s * 0.35, finish: 'gold' }, 5);
    lantern(b, -1.85, 0.32, 1.7);
  },

  gemi(b) {
    // Nuh’un gemisi: geniş ahşap gövde ve kamara; burnu +z
    b.add(new THREE.SphereGeometry(1, 24, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), ['#5a3520', '#9a6238'], 0, 0.75, 0, { s: [1.15, 1, 3] });
    for (const [y, k] of [[0.45, 0.954], [0.15, 0.8]]) b.torus(1, 0.035, '#4b2c1a', 0, y, 0, { rx: R, s: [1.15 * k, 3 * k, 1] });
    b.torus(1, 0.07, '#6f4126', 0, 0.76, 0, { rx: R, s: [1.16, 3.02, 1] });
    b.add(new THREE.CircleGeometry(1, 28).rotateX(-R), '#c99a62', 0, 0.74, 0, { s: [1.12, 1, 2.96] });
    for (const s of [-1, 1]) b.cyl(0.13, 0.08, 1, WOOD, 0, 0.5, s * 2.85, { rx: s * 0.45 });
    // Kamara
    b.box(1.5, 0.9, 2.6, ['#9a6238', '#c08c5a'], 0, 0.74, -0.1);
    for (const z of [-0.9, -0.1, 0.7]) {
      for (const s of [-1, 1]) b.box(0.05, 0.24, 0.3, ['#ffb84d', '#ffe9a8'], s * 0.76, 1.14, z, { finish: 'glow' });
    }
    b.box(0.42, 0.6, 0.05, '#5a3520', 0, 0.74, 1.21);
    b.roof(1.8, 2.9, 0.6, ['#6f4126', '#9a6238'], 0, 1.64, -0.1, 4);
    // Zeytin dalı taşıyan güvercin
    b.ball(0.12, '#ffffff', 0, 2.36, 0.4, { s: [0.8, 0.8, 1.4] });
    b.ball(0.08, '#ffffff', 0, 2.46, 0.56);
    b.cyl(0.02, 0.005, 0.06, '#f0a030', 0, 2.46, 0.63, { rx: R }, 5);
    for (const s of [-1, 1]) b.box(0.3, 0.03, 0.16, '#f4f4f4', s * 0.16, 2.4, 0.38, { rz: s * 0.4 });
    b.cyl(0.01, 0.01, 0.2, '#4f7a3a', 0.04, 2.44, 0.66, { rz: R }, 5);
    for (const x of [-0.04, 0.06, 0.13]) b.ball(0.03, '#6fae4a', x, 2.45, 0.67, { s: [1.6, 0.6, 1] });
  },
};

function gate(b: Builder, open: boolean): void {
    b.box(4.4, 0.25, 2.2, '#cfa968');
    b.box(3.8, 0.2, 1.7, '#e0bf80', 0, 0.25);
    b.box(3.4, 4, 0.95, ['#dcb878', '#f5dca6'], 0, 0.45);
    b.stones(3.4, 3, 0, 0.5, 0.48, F, '#d2ab68', 34, 45);
    b.stones(0.95, 3.6, 1.7, 0.5, 0, R, '#d2ab68', 14, 49);
    b.box(3.6, 0.4, 1.12, TURQ, 0, 3.8, 0, { finish: 'glaze' });
    for (let i = 0; i < 8; i++) b.box(0.2, 0.2, 0.06, GOLD, -1.4 + i * 0.4, 3.86, 0.57, { rz: Math.PI / 4, finish: 'gold' });
    for (let i = 0; i < 7; i++) b.box(0.34, 0.34, 0.9, '#f5dca6', -1.5 + i * 0.5, 4.2, 0);
    b.arch(2.3, 3.2, 0.16, GOLD, 0, 0.45, 0.5, { finish: 'gold' });
    if (open) {
      // Kilit açıldı: kanatların yerinde ışıklı bir geçit
      b.arch(2.05, 3, 0.16, ['#ffcf5c', '#fff6cf'], 0, 0.45, 0.54, { finish: 'glow' });
    } else {
      b.arch(2.05, 3, 0.16, ['#0b4a50', '#1d7f82'], 0, 0.45, 0.54, { finish: 'glaze' });
      b.box(0.06, 2.8, 0.06, GOLD, 0, 0.45, 0.64, { finish: 'gold' });
      b.torus(0.56, 0.09, GOLD, 0, 1.85, 0.66, { finish: 'gold' });
      b.cyl(0.5, 0.5, 0.06, '#123f48', 0, 1.85, 0.6, { rx: Math.PI / 2, finish: 'glaze' });
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        b.ball(0.13, ['#ffcf5c', '#fff6cf'], Math.cos(a) * 0.3, 1.85 + Math.sin(a) * 0.3, 0.68, { finish: 'glow' });
      }
    }
    for (const x of [-1.85, 1.85]) {
      b.cyl(0.46, 0.4, 4.7, ['#d8b172', '#f5dca6'], x, 0.25, 0, undefined, 8);
      b.cyl(0.52, 0.52, 0.22, TURQ, x, 4.9, 0, { finish: 'glaze' });
      b.dome(0.46, 0.85, TURQ, x, 5.1, 0);
    }
    for (const x of [-1.3, 1.3]) lantern(b, x, 0.25, 0.95);
}

const MORE: Pick<Record<ModelId, (b: Builder) => void>, 'arena' | 'arsa'> = {
  arena(b) {
    // Basamaklı, açık hava bilgi meydanı
    for (let i = 0; i < 3; i++) {
      const r = 2.5 - i * 0.36;
      const geo = new THREE.CylinderGeometry(r, r + 0.05, 0.34, 40, 1, false, Math.PI * 0.78, Math.PI * 1.44).translate(0, 0.17, 0);
      const inner = new THREE.CylinderGeometry(r - 0.36, r - 0.36, 0.34, 40, 1, true, Math.PI * 0.78, Math.PI * 1.44).scale(-1, 1, 1).translate(0, 0.17, 0);
      inner.deleteAttribute('uv');
      b.add(geo, i % 2 ? '#f5e2b8' : '#e2c792', 0, 0.12 + (2 - i) * 0.34, 0);
    }
    b.cyl(2.5, 2.45, 0.14, '#cdb588');
    b.cyl(1.4, 1.4, 0.1, '#f7ebcd', 0, 0.12);
    b.cyl(1.2, 1.2, 0.05, TURQ, 0, 0.2, 0, { finish: 'glaze' });
    const star = new THREE.Shape();
    for (let i = 0; i < 16; i++) {
      const [a, r] = [(i / 16) * Math.PI * 2, i % 2 ? 0.62 : 1];
      if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else star.moveTo(r, 0);
    }
    b.add(new THREE.ExtrudeGeometry(star, { depth: 0.05, bevelEnabled: false }), GOLD, 0, 0.24, 0, { rx: -Math.PI / 2, finish: 'gold' });
    for (const [s, c] of [[-1, TURQ], [1, TILE]] as const) {
      b.cyl(0.46, 0.42, 0.3, '#fff3d9', s * 1.02, 0.2, 0.3);
      b.torus(0.43, 0.05, c[1], s * 1.02, 0.5, 0.3, { rx: Math.PI / 2 });
    }
    // Arkadaki anıt: açık kitap ve ışık
    b.box(1.1, 1.5, 0.7, STONE, 0, 0.4, -2.2);
    b.box(1.3, 0.16, 0.9, TURQ, 0, 1.9, -2.2, { finish: 'glaze' });
    for (const s of [-1, 1]) b.box(0.72, 0.1, 0.8, '#fffaf0', s * 0.34, 2.2, -2.2, { rz: s * 0.28, rx: 0.35 });
    b.ball(0.24, ['#ffcf5c', '#fff6cf'], 0, 2.95, -2.2, { finish: 'glow' });
    for (const [x, z, c] of [[-2.15, -1.1, '#1f9c97'], [2.15, -1.1, '#d9583a'], [-1.2, -2.2, '#d9583a'], [1.2, -2.2, '#1f9c97']] as const) {
      b.cyl(0.05, 0.05, 2.9, WOOD, x, 0.3, z, undefined, 8);
      b.ball(0.1, GOLD, x, 3.25, z, { finish: 'gold' });
      b.box(0.5, 1.1, 0.04, c, x + 0.27, 1.95, z);
      b.box(0.5, 0.12, 0.05, GOLD, x + 0.27, 1.95, z);
    }
  },

  arsa(b) {
    b.box(3.4, 0.08, 3.4, '#c9a169');
    b.box(3, 0.06, 3, '#e0bf86', 0, 0.06);
    for (const [x, z] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) {
      b.cyl(0.09, 0.08, 0.75, WOOD, x, 0, z, undefined, 10);
      b.ball(0.12, '#e57647', x, 0.8, z);
    }
    for (const s of [-1.6, 1.6]) {
      b.cyl(0.03, 0.03, 3.2, '#fff3d9', -1.6, 0.6, s, { rz: -Math.PI / 2 }, 6);
      b.cyl(0.03, 0.03, 3.2, '#fff3d9', s, 0.6, -1.6, { rx: Math.PI / 2 }, 6);
    }
    for (let i = 0; i < 4; i++) b.cyl(0.12, 0.12, 1.4, ['#a96c3f', '#cf935c'], -1.2 + (i % 3) * 0.26 + (i === 3 ? 0.13 : 0), 0.24 + (i === 3 ? 0.22 : 0), -0.9, { rx: Math.PI / 2 }, 12);
    for (let i = 0; i < 5; i++) b.box(0.4, 0.22, 0.28, i % 2 ? '#d8c49a' : '#efe0ba', 0.5 + (i % 3) * 0.43 - (i > 2 ? -0.2 : 0), 0.1 + (i > 2 ? 0.22 : 0), -0.8);
    b.cyl(0.05, 0.05, 1.1, WOOD, 0, 0.1, 0.5, undefined, 8);
    b.box(1, 0.6, 0.1, '#b87a48', 0, 0.9, 0.5);
    b.box(0.5, 0.09, 0.06, '#fff3d9', 0, 1.06, 0.56, { rz: 0.7 });
    b.box(0.24, 0.16, 0.08, '#5d6b78', 0.19, 1.28, 0.56, { rz: 0.7 });
  },
};

export function model(id: ModelId): THREE.Group {
  const b = new Builder(id !== 'gemi');
  (MODELS[id as keyof typeof MODELS] ?? MORE[id as keyof typeof MORE])(b);
  return b.build();
}

// ---------------------------------------------------------------- doğa

export function nature(kind: 'servi' | 'agac' | 'palmiye' | 'kaya' | 'ev' | 'cesme' | 'cali' | 'ot' | 'cicek'): THREE.Group {
  const b = new Builder(kind !== 'ot' && kind !== 'cicek');
  switch (kind) {
    case 'servi':
      b.cyl(0.13, 0.1, 0.5, WOOD, 0, 0, 0, undefined, 8);
      for (let i = 0; i < 4; i++) b.add(blob(0.5, i + 3, 0.1), ['#1d6b45', '#4fae6a'], 0, 0.85 + i * 0.55, 0, { s: [1 - i * 0.2, 1.15, 1 - i * 0.2], ry: i });
      break;
    case 'agac':
      b.cyl(0.2, 0.12, 1, ['#6f4126', '#9a6238'], 0, 0, 0, undefined, 9);
      b.add(blob(0.75, 1), ['#2f8a4c', '#7fd069'], 0, 1.75, 0);
      b.add(blob(0.52, 4), ['#2c8248', '#74c862'], 0.58, 1.35, 0.15);
      b.add(blob(0.5, 7), ['#2c8248', '#8ad873'], -0.5, 1.4, 0.3);
      b.add(blob(0.45, 9), ['#287a43', '#6cc05c'], 0.05, 1.35, -0.55);
      for (const [x, y, z] of [[0.5, 1.6, 0.58], [-0.2, 1.75, 0.72], [-0.75, 1.6, 0.6], [0.95, 1.45, 0.4], [0.2, 2.3, 0.42]]) b.ball(0.09, '#e8452f', x, y, z, { finish: 'glaze' });
      break;
    case 'palmiye':
      for (let i = 0; i < 7; i++) b.cyl(0.17 - i * 0.008, 0.13 - i * 0.006, 0.38, i % 2 ? '#a9764a' : '#c08c5a', Math.sin(i * 0.22) * 0.5, i * 0.34, 0, { rz: -0.14 }, 9);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        for (let k = 0; k < 4; k++) {
          const [r, y] = [0.3 + k * 0.38, 2.5 + 0.22 - (k - 0.8) ** 2 * 0.13];
          b.add(new THREE.SphereGeometry(0.3, 8, 6), ['#2c8a4c', '#74cf6a'], 0.5 + Math.sin(a) * r, y, Math.cos(a) * r, { ry: a, rx: 0.1 + k * 0.28, s: [0.42 - k * 0.06, 0.12, 0.95] });
        }
      }
      for (const x of [0.36, 0.6]) b.ball(0.13, '#8a4a24', x, 2.32, 0.15);
      break;
    case 'kaya':
      b.add(blob(0.5, 2, 0.3), ['#9c8468', '#dcc7a4'], 0, 0.2, 0, { s: [1.2, 0.85, 1] });
      b.add(blob(0.3, 5, 0.3), ['#8f7a60', '#cdb793'], 0.55, 0.1, 0.25);
      break;
    case 'ev':
      b.box(1.7, 1, 1.5, PLASTER);
      b.box(1.76, 0.18, 1.56, '#cdb588');
      b.opening(0.4, 0.7, -0.35, 0.05, 0.75, F, 'door', WOOD);
      b.opening(0.28, 0.42, 0.42, 0.4, 0.75, F, 'glow', WOOD);
      b.opening(0.3, 0.42, 0.85, 0.4, 0, R, 'glow', WOOD);
      b.roof(2.05, 1.85, 0.75, TILE, 0, 1, 0, 5);
      b.box(0.22, 0.6, 0.22, '#d9a071', -0.5, 1.3, -0.3);
      break;
    case 'cesme':
      b.cyl(1.05, 1, 0.42, '#f0dcb2', 0, 0, 0, undefined, 8);
      b.cyl(0.86, 0.86, 0.04, '#4fd3d8', 0, 0.4, 0, { finish: 'glaze' });
      b.cyl(0.18, 0.14, 0.9, '#fff3d9', 0, 0.3);
      b.cyl(0.2, 0.5, 0.16, '#f0dcb2', 0, 1.1);
      b.cyl(0.42, 0.42, 0.03, '#7fe6e6', 0, 1.25, 0, { finish: 'glaze' });
      b.dome(0.13, 0.3, TURQ, 0, 1.25);
      break;
    case 'cali':
      b.add(blob(0.36, 3), ['#2c8248', '#74c862'], 0, 0.2, 0);
      b.add(blob(0.26, 6), ['#2c8248', '#8ad873'], 0.32, 0.14, 0.1);
      break;
    case 'ot':
      for (let i = 0; i < 5; i++) b.add(new THREE.ConeGeometry(0.035, 0.3, 4).translate(0, 0.15, 0), ['#4f9d45', '#b4e06a'], Math.sin(i * 2.4) * 0.07, 0, Math.cos(i * 2.4) * 0.07, { rz: Math.sin(i * 1.7) * 0.4, rx: Math.cos(i * 2.1) * 0.4 });
      break;
    case 'cicek':
      b.cyl(0.015, 0.015, 0.2, '#4f9d45', 0, 0, 0, undefined, 5);
      for (let i = 0; i < 5; i++) b.ball(0.05, '#ffffff', Math.sin(i * 1.257) * 0.06, 0.22, Math.cos(i * 1.257) * 0.06, { s: [1, 0.5, 1] });
      b.ball(0.035, '#ffd35c', 0, 0.24, 0);
      break;
  }
  return b.build();
}

// ---------------------------------------------------------------- kişiler

export interface Person {
  group: THREE.Group;
  head: THREE.Group;
  eyes: THREE.Group;
  mouth: THREE.Object3D;
  armL: THREE.Group;
  armR: THREE.Group;
}
export interface PersonLook {
  robe: [string, string];
  hat: [string, string];
  skin?: string;
  elder?: boolean;
}

/** Büyük başlı, sevimli karakter. Yüzü +z yönüne bakar, boyu yaklaşık 2 birimdir. */
export function person({ robe, hat, skin = '#f2c39a', elder = false }: PersonLook): Person {
  const group = new THREE.Group();
  const body = new Builder();
  body.add(new THREE.LatheGeometry([[0.001, 0], [0.46, 0.02], [0.47, 0.12], [0.36, 0.55], [0.27, 0.92], [0.12, 1.02]].map(([x, y]) => new THREE.Vector2(x, y)), 32), robe);
  body.torus(0.46, 0.035, GOLD, 0, 0.08, 0, { rx: Math.PI / 2, finish: 'gold' });
  body.torus(0.35, 0.05, elder ? GOLD : hat[1], 0, 0.58, 0, { rx: Math.PI / 2 });
  if (elder) {
    body.box(0.2, 0.75, 0.08, '#fbeecb', 0, 0.12, 0.38, { rx: -0.22 });
    for (const s of [-1, 1]) body.box(0.05, 0.8, 0.1, GOLD, s * 0.12, 0.1, 0.39, { rx: -0.22, finish: 'gold' });
  }
  for (const s of [-1, 1]) body.ball(0.14, '#6f4126', s * 0.17, 0.06, 0.4, { s: [0.9, 0.6, 1.2] });
  group.add(body.build());

  const arm = (s: number, staff: boolean): THREE.Group => {
    const b = new Builder(false);
    b.cyl(0.14, 0.09, 0.5, [robe[1], robe[0]], 0, -0.5, 0, undefined, 14);
    b.ball(0.1, skin, 0, -0.54, 0);
    if (staff) {
      b.cyl(0.035, 0.04, 2, ['#6f4126', '#b87a48'], 0.02, -1.42, 0.12, undefined, 8);
      b.torus(0.12, 0.035, GOLD, 0.02, 0.68, 0.12, { finish: 'gold' });
      b.ball(0.07, ['#ffcf5c', '#fff6cf'], 0.02, 0.68, 0.12, { finish: 'glow' });
    }
    const g = b.build();
    g.position.set(s * 0.3, 0.9, 0.02);
    g.rotation.z = s * 0.35;
    return g;
  };
  const armL = arm(-1, false);
  const armR = arm(1, elder);
  if (elder) armR.rotation.set(-0.35, 0, 0.35);

  const head = new THREE.Group();
  head.position.y = 1.38;
  const h = new Builder(false);
  h.ball(0.5, skin, 0, 0, 0, { s: [1.04, 0.96, 0.98] });
  for (const s of [-1, 1]) {
    h.ball(0.11, skin, s * 0.5, -0.02, 0);
    h.ball(0.085, '#f09a80', s * 0.31, -0.13, 0.37, { s: [1, 0.7, 0.35] });
  }
  h.ball(0.075, '#e0a078', 0, -0.06, 0.5, { s: [0.9, 1, 1] });
  if (elder) {
    const WHITE: [string, string] = ['#e4e9ec', '#ffffff'];
    h.add(blob(0.36, 2, 0.06), WHITE, 0, -0.34, 0.22, { s: [1.12, 0.8, 0.75] });
    h.add(blob(0.27, 5, 0.08), WHITE, 0, -0.62, 0.3, { s: [0.95, 1.15, 0.7] });
    h.add(blob(0.15, 8, 0.08), WHITE, 0, -0.92, 0.33, { s: [0.8, 1.2, 0.7] });
    for (const s of [-1, 1]) {
      h.add(blob(0.2, 4, 0.06), WHITE, s * 0.39, -0.2, 0.14, { s: [0.7, 1.3, 0.9] });
      h.ball(0.12, WHITE, s * 0.12, -0.17, 0.47, { s: [1.35, 0.55, 0.6], rz: s * -0.3 }); // bıyık
      h.ball(0.1, WHITE, s * 0.2, 0.21, 0.42, { s: [1.5, 0.42, 0.6], rz: s * 0.16 }); // kaş
    }
    // Sarık
    h.ball(0.36, hat, 0, 0.42, -0.02, { s: [1, 1, 1] });
    for (let i = 0; i < 4; i++) {
      h.torus(0.45 - i * 0.035, 0.12, i % 2 ? '#f3ead6' : '#fffdf6', 0, 0.3 + i * 0.085, -0.02, { rx: Math.PI / 2 + (i % 2 ? 0.16 : -0.16), ry: 0 });
    }
    h.ball(0.085, GOLD, 0, 0.38, 0.55, { finish: 'gold' });
    h.ball(0.05, '#22b3ad', 0, 0.38, 0.62, { finish: 'glaze' });
  } else {
    h.ball(0.52, '#4a2f20', 0, 0.08, -0.06, { s: [1.03, 0.95, 0.95] });
    for (const s of [-1, 1]) h.ball(0.06, '#4a2f20', s * 0.19, 0.2, 0.45, { s: [1.5, 0.4, 0.5] });
    h.cyl(0.5, 0.42, 0.28, hat, 0, 0.3, -0.04);
    h.torus(0.5, 0.06, hat[1], 0, 0.3, -0.04, { rx: Math.PI / 2 });
    h.ball(0.07, GOLD, 0, 0.6, -0.04, { finish: 'gold' });
  }
  head.add(h.build());

  const eyes = new THREE.Group();
  const e = new Builder(false);
  for (const s of [-1, 1]) {
    e.ball(0.115, '#ffffff', s * 0.19, 0, 0, { s: [0.95, 1.2, 0.5], finish: 'glaze' });
    e.ball(0.08, '#3b261b', s * 0.185, -0.005, 0.035, { s: [0.95, 1.15, 0.5], finish: 'glaze' });
    e.ball(0.026, '#ffffff', s * 0.185 + 0.03, 0.04, 0.078, { finish: 'glow' });
  }
  eyes.add(e.build());
  eyes.position.set(0, 0.06, 0.43);

  const m = new Builder(false);
  m.ball(0.07, '#8d3a34', 0, 0, 0, { s: [1.2, 0.5, 0.5] });
  const mouth = m.build();
  mouth.position.set(0, elder ? -0.26 : -0.2, elder ? 0.5 : 0.44);
  head.add(eyes, mouth);
  group.add(head, armL, armR);
  group.traverse((o) => { o.castShadow = o instanceof THREE.Mesh && o.material !== null; });
  return { group, head, eyes, mouth, armL, armR };
}

export const ALI: PersonLook = { robe: ['#0d5a63', '#23a09c'], hat: ['#17704c', '#35b07c'], elder: true };
export const STUDENT: PersonLook = { robe: ['#1c7f86', '#4fd0c8'], hat: ['#d99a2c', '#ffd98a'] };
export const RIVAL: PersonLook = { robe: ['#b8432a', '#f0865a'], hat: ['#6a4fa0', '#a98be0'], skin: '#e3a87a' };
export const TOWNSFOLK: PersonLook[] = [
  { robe: ['#b8562a', '#f0a052'], hat: ['#2f9468', '#6fd0a0'] },
  { robe: ['#2f7a50', '#74c98c'], hat: ['#f2e0b4', '#fff6e0'], skin: '#dba074' },
  { robe: ['#5a4a94', '#9d8bd8'], hat: ['#c4502f', '#f08a5c'] },
  { robe: ['#b08a2c', '#f2cf6a'], hat: ['#1c7f86', '#4fd0c8'], skin: '#e8b48a' },
];

// ---------------------------------------------------------------- simgeler

export function resourceModel(r: Resource): THREE.Group {
  const b = new Builder(false);
  if (r === 'hazine') {
    b.cyl(0.42, 0.42, 0.14, GOLD, 0, 0, -0.07, { rx: Math.PI / 2, finish: 'gold' });
    b.torus(0.36, 0.05, '#ffe08a', 0, 0, 0.08, { finish: 'gold' });
    b.torus(0.36, 0.05, '#ffe08a', 0, 0, -0.08, { finish: 'gold' });
    for (const z of [0.07, -0.07]) b.box(0.24, 0.24, 0.05, '#ffe08a', 0, -0.12, z, { finish: 'gold' });
  } else if (r === 'bilgi') {
    b.ball(0.17, ['#3fc4ff', '#c4f2ff'], 0, 0, 0, { finish: 'glow' });
    for (let i = 0; i < 3; i++) b.torus(0.42, 0.035, '#3aa7e8', 0, 0, 0, { ry: (i * Math.PI) / 3, rx: 0.5, finish: 'glaze' });
  } else {
    const s = new THREE.Shape();
    s.moveTo(0, -0.42);
    s.bezierCurveTo(-0.75, 0.05, -0.42, 0.55, 0, 0.22);
    s.bezierCurveTo(0.42, 0.55, 0.75, 0.05, 0, -0.42);
    b.add(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelSize: 0.06, bevelThickness: 0.07, bevelSegments: 4 }).translate(0, 0, -0.06), ['#1f9a5c', '#6ff0a8'], 0, 0, 0, { finish: 'glaze' });
  }
  return b.build();
}

export function arrowModel(): THREE.Group {
  const b = new Builder(false);
  b.cyl(0.02, 0.5, 0.65, ['#ff9d3c', '#ffc65c'], 0, 0, 0, { finish: 'glaze' }, 4);
  b.box(0.36, 0.6, 0.36, ['#ffc65c', '#ffe9a8'], 0, 0.62, 0, { ry: Math.PI / 4, finish: 'glaze' });
  return b.build();
}

/** Ayet Avı'nda iz bulununca beliren modeller. */
export function skyModel(kind: 'gunes' | 'mercek' | 'ari' | 'filiz'): THREE.Group {
  const b = new Builder(false);
  if (kind === 'gunes') {
    b.ball(0.62, ['#ffae2e', '#fff0a0'], 0, 0, 0, { finish: 'glow' });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      b.add(new THREE.ConeGeometry(0.11, 0.42, 8), '#ffd35c', Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0, { rz: a - Math.PI / 2, finish: 'glow' });
    }
  } else if (kind === 'mercek') {
    b.torus(0.85, 0.13, GOLD, 0, 0, 0, { finish: 'gold' });
    b.ball(0.8, ['#2c8fb0', '#bdf3ff'], 0, 0, 0, { s: [1, 1, 0.14], finish: 'glaze' });
    b.cyl(0.1, 0.14, 0.9, WOOD, 0.6, -1.6, 0, { rz: 0.6 });
  } else if (kind === 'ari') {
    for (let i = 0; i < 5; i++) b.ball(0.46 - Math.abs(i - 2) * 0.07, i % 2 ? '#3a2a22' : '#ffc93c', -0.5 + i * 0.22, 0, 0, { s: [0.5, 1, 1], finish: 'glaze' });
    b.ball(0.32, '#ffc93c', 0.72, 0.06, 0, { finish: 'glaze' });
    for (const z of [0.17, -0.17]) {
      b.ball(0.09, '#2a1c16', 0.92, 0.12, z, { finish: 'glaze' });
      b.ball(0.42, ['#bfefff', '#ffffff'], 0, 0.62, z * 2.6, { s: [0.6, 1, 0.1], rx: z > 0 ? 0.5 : -0.5, finish: 'glaze' });
      b.cyl(0.015, 0.015, 0.3, '#3a2a22', 0.85, 0.3, z, { rz: -0.5 }, 6);
    }
  } else {
    b.ball(0.42, ['#7a4a28', '#c48a55'], 0, -0.9, 0, { s: [1, 0.75, 0.8], finish: 'glaze' });
    b.cyl(0.07, 0.05, 1.3, ['#3a9a4c', '#8ade6a'], 0, -0.8, 0);
    for (const s of [-1, 1]) b.ball(0.4, ['#3aa352', '#a6ee7a'], s * 0.42, 0.55, 0, { s: [1, 0.2, 0.55], rz: s * 0.55, finish: 'glaze' });
  }
  return b.build();
}
