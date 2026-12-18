import * as THREE from 'three';
import { canvasTexture, seeded, smooth } from './kit';

/** Adanın genişleme oranı: binalar aynı boyda kalır, aralarındaki mesafe büyür. */
export const SPREAD = 1.35;
const spread = ([x, z]: readonly [number, number]): [number, number] => [x * SPREAD, z * SPREAD];

/** Binaların yerleri, genişlemeden önceki ölçüyle (x, z). */
const LAYOUT = {
  konak: [0, 0],
  kapi: [-7.4, -7.4],
  arena: [-9.4, -0.6],
  rasathane: [5.8, -6.6],
  beytulhikme: [-5.6, 6.2],
  asevi: [1.2, 8.6],
  atolye: [8.4, 1.2],
  cami: [-4.6, -11.4],
  kuranevi: [1.8, -11.8],
  liman: [10.8, 6.6],
  mimar: [-9.8, 9.2],
} as const;
export type PlaceId = keyof typeof LAYOUT;
/** Binaların ada üzerindeki yerleri (x, z). */
export const PLACES = Object.fromEntries(Object.entries(LAYOUT).map(([id, p]) => [id, spread(p)])) as unknown as Record<PlaceId, readonly [number, number]>;
export const POND = spread([7.2, 7.4]);

/** Yollar genişlemeden önceki ölçüyle: meydandan çıkış, kıvrım noktası, avlu kenarındaki bitiş. */
const ROADS: [number, number][][] = [
  [[0.2, 2], [0.2, 4.6], [1.2, 6.6]],
  [[2, 0.6], [4.6, 1.8], [6.4, 1.2]],
  [[-1.6, 2], [-3.2, 3.8], [-4.4, 4.6]],
  [[1.8, -1.8], [4, -3], [5, -4.8]],
  [[-1.8, -1.8], [-4, -4], [-6, -5.8]],
  [[-2.2, 0], [-4.6, 0.4], [-7, -0.4]],
  [[-0.8, -2.4], [-2.6, -7.4], [-4, -9.2]],
  [[0.6, -2.9], [1.2, -6.8], [1.8, -9.4]],
  [[4.2, 1.6], [6, 4.2], [9, 5.2]],
  [[-2.6, 1], [-8.4, 2.4], [-9.2, 7]],
];
/** Her yolun vardığı yer; ROADS ile aynı sırada. */
export const PATH_PLACES: PlaceId[] = ['asevi', 'atolye', 'beytulhikme', 'rasathane', 'kapi', 'arena', 'cami', 'kuranevi', 'liman', 'mimar'];
/**
 * Meydan ve avlular genişlemez; yolun ucu da onlara bağlı kalır.
 * Çıkış noktası meydanda (ya da ayrıldığı yolun üstünde) yerinde durur, kıvrım adayla açılır,
 * bitiş binaya eskisi kadar yakın kalır: yol avlunun kenarına değer.
 */
const PATHS: [number, number][][] = ROADS.map(([a, b, d], i) => {
  const [px, pz] = LAYOUT[PATH_PLACES[i]];
  const gap = Math.hypot(d[0] - px, d[1] - pz);
  const [cx, cz] = spread(b);
  const [qx, qz] = PLACES[PATH_PLACES[i]];
  const len = Math.hypot(qx - cx, qz - cz);
  return [a, [cx, cz], [qx - ((qx - cx) / len) * gap, qz - ((qz - cz) / len) * gap]];
});

/** Yolun üzerindeki nokta; t 0 (konak) ile 1 (bina) arasındadır. */
export function alongPath(path: number, t: number): [number, number] {
  const [a, b, d] = PATHS[path % PATHS.length];
  const at = (i: 0 | 1) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * d[i];
  return [at(0), at(1)];
}

const shore = (a: number) => SPREAD * (15.4 + 0.9 * Math.sin(3 * a + 0.6) + 0.55 * Math.sin(5 * a + 2) + 0.3 * Math.sin(9 * a));
/** Çölün merkezine uzaklık, genişlemeden önceki ölçüyle; çöl de adayla birlikte büyür. */
export const desert = (x: number, z: number) => {
  [x, z] = [x / SPREAD, z / SPREAD];
  return Math.hypot(x + 8.4, z + 8.4) + 0.4 * Math.sin(x * 1.3) + 0.4 * Math.cos(z * 1.1);
};

export function height(x: number, z: number): number {
  const edge = shore(Math.atan2(z, x)) - Math.hypot(x, z);
  let h = edge < 0 ? Math.max(-3.2, edge * 0.8) : 0.75 * smooth(0, 1.5, edge);
  if (edge > 0) {
    h += 1.5 * (1 - smooth(4.6, 7, desert(x, z))) * smooth(0, 1.4, edge);
    const near = Math.min(...Object.values(PLACES).map(([px, pz]) => Math.hypot(x - px, z - pz)));
    h += smooth(2.8, 4.6, near) * smooth(0.6, 2.5, edge) * (0.22 * Math.sin(x * 0.9 + 1) * Math.cos(z * 0.8) + 0.1 * Math.sin(x * 2.1) * Math.sin(z * 1.9));
    h -= 1.15 * (1 - smooth(1.1, 2.5, Math.hypot(x - POND[0], (z - POND[1]) * 1.15)));
  }
  return h;
}

const SIZE = Math.ceil(36 * SPREAD);
const PX = 2560;

function paintGround(c: CanvasRenderingContext2D): void {
  const rnd = seeded(571);
  const k = PX / SIZE;
  c.fillStyle = '#f3dca2';
  c.fillRect(0, 0, PX, PX);
  c.scale(k, k);
  c.translate(SIZE / 2, SIZE / 2);

  const island = (inset: number, color: string) => {
    c.beginPath();
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      const r = shore(a) - inset - 0.18 * Math.sin(a * 23);
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.fillStyle = color;
    c.fill();
  };
  island(1.15, '#b9c96a');
  island(1.4, '#79bd4f');
  c.save();
  c.clip();
  const spot = (x: number, z: number, r: number, color: string) => {
    const g = c.createRadialGradient(x, z, 0, x, z, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(x - r, z - r, r * 2, r * 2);
  };
  const span = 30 * SPREAD;
  for (let i = 0; i < Math.round(70 * SPREAD ** 2); i++) spot((rnd() - 0.5) * span, (rnd() - 0.5) * span, 1 + rnd() * 2.6, i % 2 ? 'rgba(54,140,66,.35)' : 'rgba(196,226,98,.4)');
  c.lineCap = 'round';
  for (let i = 0; i < Math.round(6500 * SPREAD ** 2); i++) {
    const [x, z] = [(rnd() - 0.5) * span, (rnd() - 0.5) * span];
    c.strokeStyle = i % 3 ? 'rgba(50,126,56,.35)' : 'rgba(206,238,120,.5)';
    c.lineWidth = 0.035;
    c.beginPath();
    c.moveTo(x, z);
    c.lineTo(x + (rnd() - 0.5) * 0.12, z - 0.12 - rnd() * 0.12);
    c.stroke();
  }
  c.restore();

  // Çöl ve kayalık yamaçlar eğimden hesaplanır.
  const N = 512;
  const layer = document.createElement('canvas');
  layer.width = layer.height = N;
  const lc = layer.getContext('2d')!;
  const img = lc.createImageData(N, N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const [x, z] = [(i / N - 0.5) * SIZE, (j / N - 0.5) * SIZE];
      const h = height(x, z);
      const steep = Math.hypot(height(x + 0.12, z) - h, height(x, z + 0.12) - h) / 0.12;
      const sand = 1 - smooth(6.7, 7.4, desert(x, z));
      const rock = smooth(0.62, 0.95, steep) * smooth(0.2, 0.6, h);
      const grain = (rnd() - 0.5) * 12;
      const band = Math.sin(h * 14) * 8;
      const [r, g, b] = rock > 0.4 ? [196 + band, 148 + band, 98 + band] : [240, 208, 142];
      img.data.set([r + grain, g + grain, b + grain, 255 * Math.max(sand, rock)], (j * N + i) * 4);
    }
  }
  lc.putImageData(img, 0, 0);
  c.drawImage(layer, -SIZE / 2, -SIZE / 2, SIZE, SIZE);
  c.strokeStyle = 'rgba(196,140,72,.4)';
  c.lineWidth = 0.05;
  for (let i = 0; i < 50; i++) {
    const [x, z] = [(-12 + rnd() * 9) * SPREAD, (-12 + rnd() * 9) * SPREAD];
    if (desert(x, z) > 6) continue;
    c.beginPath();
    c.moveTo(x, z);
    c.quadraticCurveTo(x + 0.5, z - 0.3, x + 1, z);
    c.stroke();
  }

  // Taş döşeli yollar ve meydan
  const roads = (w: number, color: string) => {
    c.strokeStyle = c.fillStyle = color;
    c.lineWidth = w;
    for (const [a, b, d] of PATHS) {
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.quadraticCurveTo(b[0], b[1], d[0], d[1]);
      c.stroke();
    }
    c.beginPath();
    c.arc(0, 0, 3 + w / 2, 0, 7);
    c.fill();
  };
  roads(1.55, '#a8834f');
  roads(1.3, '#d9bb84');
  const cobble = (x: number, z: number, r: number) => {
    const l = 70 + rnd() * 16;
    c.fillStyle = `hsl(${38 + rnd() * 8} 55% ${l}%)`;
    c.beginPath();
    c.ellipse(x, z, r, r * 0.78, rnd() * 3, 0, 7);
    c.fill();
  };
  for (let p = 0; p < PATHS.length; p++) {
    for (let i = 0; i < 150; i++) {
      const [x, z] = alongPath(p, rnd());
      cobble(x + (rnd() - 0.5) * 1.05, z + (rnd() - 0.5) * 1.05, 0.1 + rnd() * 0.07);
    }
  }
  for (let ring = 0; ring < 9; ring++) {
    const r = 1.9 + ring * 0.2;
    const n = Math.round((r * Math.PI * 2) / 0.26);
    for (let i = 0; i < n; i++) cobble(Math.cos((i / n) * 6.283 + ring) * r, Math.sin((i / n) * 6.283 + ring) * r, 0.115);
  }
  // Binaların önündeki avlular
  for (const [id, [x, z]] of Object.entries(PLACES)) {
    if (id === 'konak') continue;
    spot(x, z, 3.1, 'rgba(206,164,104,.75)');
  }
  // Gölet kıyısı
  c.strokeStyle = '#f0d9a0';
  c.lineWidth = 0.6;
  c.beginPath();
  c.ellipse(POND[0], POND[1], 1.95, 1.7, 0, 0, 7);
  c.stroke();
}

export function ground(): THREE.Mesh {
  const n = 130;
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, n, n).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: canvasTexture(PX, PX, paintGround), roughness: 0.95 }));
  mesh.receiveShadow = true;
  return mesh;
}

const WATER = 420;
export const SKY = '#8fdcea';

/** Kıyıda köpüren, derinleştikçe koyulaşan çizgi film denizi. */
export function sea(): { mesh: THREE.Mesh; tick: (t: number) => void } {
  const N = 256;
  const span = 44 * SPREAD;
  const r = (v: number) => (v * SPREAD).toFixed(1);
  const data = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const h = height((i / (N - 1) - 0.5) * span, (j / (N - 1) - 0.5) * span);
      data[j * N + i] = Math.round(255 * Math.min(1, Math.max(0, -h / 3)));
    }
  }
  const depth = new THREE.DataTexture(data, N, N, THREE.RedFormat);
  depth.minFilter = depth.magFilter = THREE.LinearFilter;
  depth.needsUpdate = true;
  const material = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uSky: { value: new THREE.Color(SKY) }, uDepth: { value: depth } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      varying vec2 vP; uniform float uT; uniform sampler2D uDepth; uniform vec3 uSky;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
      void main(){
        float r = length(vP);
        vec2 uv = vP / ${span.toFixed(1)} + 0.5;
        float inside = step(abs(uv.x - 0.5), 0.5) * step(abs(uv.y - 0.5), 0.5);
        float d = mix(1.0, texture2D(uDepth, uv).r, inside);
        float n = noise(vP * 0.55 + uT * 0.12) + 0.5 * noise(vP * 1.3 - uT * 0.18);
        vec3 shallow = vec3(0.30, 0.88, 0.82), mid = vec3(0.07, 0.62, 0.72), deep = vec3(0.03, 0.40, 0.58);
        vec3 col = mix(shallow, mid, smoothstep(0.05, 0.55, d));
        col = mix(col, deep, smoothstep(0.6, 1.0, d) * smoothstep(${r(17)}, ${r(34)}, r));
        float cells = abs(noise(vP * 0.9 + vec2(uT * 0.22, -uT * 0.14)) - noise(vP * 0.9 - vec2(uT * 0.16, uT * 0.2) + 7.0));
        col += vec3(0.16, 0.22, 0.2) * smoothstep(0.045, 0.0, cells) * (1.0 - smoothstep(${r(20)}, ${r(40)}, r));
        float wave = fract(d * 3.2 + uT * 0.16 + n * 0.16);
        float foam = smoothstep(0.80, 0.93, wave) * (1.0 - smoothstep(0.93, 1.0, wave)) * (1.0 - smoothstep(0.18, 0.62, d));
        foam = max(foam * 0.8, 1.0 - smoothstep(0.02, 0.07, d + (n - 0.75) * 0.05));
        col = mix(col, vec3(1.0, 1.0, 0.96), clamp(foam, 0.0, 1.0) * inside);
        col = mix(col, uSky, smoothstep(${r(28)}, ${r(85)}, r));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(WATER, WATER).rotateX(-Math.PI / 2), material);
  return { mesh, tick: (t) => (material.uniforms.uT.value = t) };
}
