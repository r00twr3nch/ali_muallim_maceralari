import * as THREE from 'three';
import type { StepId } from '../core/state';
import { easeOutBack, type Engine, type Stage } from '../world/engine';
import { Particles, spark, starDome } from '../world/fx';
import { skyModel } from '../world/models';

export interface SkyTarget {
  step: StepId;
  x: number;
  y: number;
  /** Takımyıldızı noktaları (koordinat birimi) ve bunları bağlayan çizgiler. */
  stars: [number, number][];
  lines: [number, number][];
  shape: Parameters<typeof skyModel>[0];
}

export const SKY_TARGETS: SkyTarget[] = [
  {
    step: 'ayet-rahman', x: 5, y: 8, shape: 'gunes', // Güneş ve ışınları
    stars: [[0, 0.9], [0.65, 0.65], [0.9, 0], [0.65, -0.65], [0, -0.9], [-0.65, -0.65], [-0.9, 0], [-0.65, 0.65], [0, 1.5], [1.5, 0], [0, -1.5], [-1.5, 0]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [0, 8], [2, 9], [4, 10], [6, 11]],
  },
  {
    step: 'ayet-mulk', x: 14, y: 9, shape: 'mercek', // Mercek
    stars: [[0, 1.2], [0.85, 0.85], [1.2, 0], [0.85, -0.85], [0, -1.2], [-0.85, -0.85], [-1.2, 0], [-0.85, 0.85]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]],
  },
  {
    step: 'ayet-nahl', x: 16, y: 3, shape: 'ari', // Arı
    stars: [[-1.3, 0], [-0.5, 0.5], [0.6, 0.45], [1.2, 0], [0.6, -0.45], [-0.5, -0.5], [-0.3, 1.5], [0.8, 1.4], [0, 0.5], [0, -0.5]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 6], [6, 8], [8, 7], [7, 2], [8, 9]],
  },
  {
    step: 'ayet-enam', x: 4, y: 2, shape: 'filiz', // Filiz
    stars: [[0, -1.4], [0, -0.4], [0, 0.5], [-1.1, 1], [-0.9, 0.1], [1.1, 1.3], [0.9, 0.3]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1], [2, 5], [5, 6], [6, 2]],
  },
];

const WORLD = { w: 20, h: 12 };
const HOLD = 0.6;
const R = 60;
/** Bir koordinat biriminin gökyüzündeki açısı. */
const STEP = 0.115;

/** Koordinatın gök küresindeki yeri. */
function onSky(x: number, y: number, r = R): THREE.Vector3 {
  const a = (x - WORLD.w / 2) * STEP;
  const b = (y - WORLD.h / 2) * STEP + 0.35;
  return new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)).multiplyScalar(r);
}

export class TelescopeScene implements Stage {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(44, 1, 0.1, 900);
  /** Teleskobun baktığı koordinat. */
  look = { x: 10, y: 6 };
  onLook: (x: number, y: number) => void = () => {};
  private target: SkyTarget | null = null;
  private onFound: (() => void) | null = null;
  private held = 0;
  private fx = new Particles();
  private figures: { t: SkyTarget; lines: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>; stars: THREE.Sprite[]; shine: number }[] = [];
  private dome = starDome();
  private prize: THREE.Group | null = null;
  private keys = new Set<string>();
  private lens = document.createElement('div');
  private off = new AbortController();

  constructor(private engine: Engine) {
    this.scene.add(this.dome, this.fx.group, new THREE.HemisphereLight('#dff1ff', '#35507a', 2.2));
    const lamp = new THREE.DirectionalLight('#fff0cc', 2.6);
    lamp.position.set(-10, 30, 20);
    this.scene.add(lamp);
    const pts: THREE.Vector3[] = [];
    for (let x = 0; x <= WORLD.w; x++) for (let y = 0; y < WORLD.h; y += 0.5) pts.push(onSky(x, y), onSky(x, y + 0.5));
    for (let y = 0; y <= WORLD.h; y++) for (let x = 0; x < WORLD.w; x += 0.5) pts.push(onSky(x, y), onSky(x + 0.5, y));
    this.scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: '#8fd4ec', transparent: true, opacity: 0.13, depthWrite: false })));
    for (const t of SKY_TARGETS) {
      const at = t.stars.map(([x, y]) => onSky(t.x + x, t.y + y, R - 1));
      const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(t.lines.flatMap(([a, b]) => [at[a], at[b]])),
        new THREE.LineBasicMaterial({ color: '#ffdf96', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      const stars = at.map((p) => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spark(), color: '#fff0c0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        s.position.copy(p);
        return s;
      });
      this.figures.push({ t, lines, stars, shine: 0 });
      this.scene.add(lines, ...stars);
    }
    this.lens.className = 'lens';
    this.lens.innerHTML = '<i></i>';
  }

  enter(): void {
    const el = this.engine.canvas;
    const signal = this.off.signal;
    document.getElementById('world')!.append(this.lens);
    let last: { x: number; y: number } | null = null;
    el.addEventListener('pointerdown', (e) => { last = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); }, { signal });
    el.addEventListener('pointermove', (e) => {
      if (!last) return;
      const unit = (innerHeight / THREE.MathUtils.degToRad(this.camera.fov)) * STEP;
      this.move((last.x - e.clientX) / unit, (e.clientY - last.y) / unit);
      last = { x: e.clientX, y: e.clientY };
    }, { signal });
    for (const up of ['pointerup', 'pointercancel']) el.addEventListener(up, () => (last = null), { signal });
    window.addEventListener('keydown', (e) => this.keys.add(e.key), { signal });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key), { signal });
    el.style.cursor = 'move';
  }

  leave(): void {
    this.off.abort();
    this.lens.remove();
  }

  resize(w: number, h: number): void {
    this.camera.fov = w < h ? 62 : 44;
    // Mercek, alttaki kumanda kutusu için biraz yukarıda durur.
    this.camera.setViewOffset(w, h, 0, h * 0.04, w, h);
  }

  /** Hedef ortalanıp kısa süre tutulunca çözülür. */
  find(target: SkyTarget): Promise<void> {
    this.target = target;
    this.held = 0;
    this.prize?.removeFromParent();
    this.prize = null;
    return new Promise((done) => (this.onFound = done));
  }

  private move(dx: number, dy: number): void {
    this.look.x = THREE.MathUtils.clamp(this.look.x + dx, 0, WORLD.w);
    this.look.y = THREE.MathUtils.clamp(this.look.y + dy, 0, WORLD.h);
  }

  update(t: number, dt: number): void {
    const key = (k: string) => Number(this.keys.has(k));
    if (this.onFound) this.move((key('ArrowRight') - key('ArrowLeft')) * dt * 4, (key('ArrowUp') - key('ArrowDown')) * dt * 4);
    this.camera.lookAt(onSky(this.look.x + Math.sin(t * 0.7) * 0.03, this.look.y + Math.cos(t * 0.9) * 0.03));
    this.dome.rotation.y = t * 0.003;

    const goal = this.target;
    const near = goal !== null && Math.hypot(goal.x - this.look.x, goal.y - this.look.y) < 0.45;
    for (const f of this.figures) {
      const on = f.t === goal && (near || !this.onFound);
      f.shine += (Number(on) - f.shine) * Math.min(1, dt * 4);
      f.lines.material.opacity = 0.07 + f.shine * 0.9;
      f.stars.forEach((s, i) => s.scale.setScalar(1.5 + Math.sin(t * 2.5 + i) * 0.25 + f.shine * 1.6));
    }
    if (this.prize) this.prize.rotation.y = Math.sin(t * 1.2) * 0.6 + (this.prize.userData.turn ?? 0);
    this.fx.update(dt);
    this.lens.classList.toggle('near', near);
    this.onLook(this.look.x, this.look.y);

    this.held = near ? this.held + dt : 0;
    this.lens.style.setProperty('--held', String(Math.min(1, this.held / HOLD)));
    if (this.held >= HOLD && this.onFound && goal) {
      const done = this.onFound;
      this.onFound = null;
      void this.unveil(goal).then(done);
    }
  }

  private async unveil(t: SkyTarget): Promise<void> {
    const at = onSky(t.x, t.y, 11);
    const prize = skyModel(t.shape);
    prize.position.copy(at);
    prize.lookAt(0, 0, 0);
    prize.userData.turn = prize.rotation.y;
    prize.scale.setScalar(0.01);
    this.prize = prize;
    this.scene.add(prize);
    this.fx.burst(at, { count: 60, color: '#ffe09a', speed: 2.6, up: 1.2, size: 0.4, gravity: 0, life: 1.6 });
    const { x, y } = this.look;
    await this.engine.tween(900, (k) => {
      prize.scale.setScalar(Math.max(0.01, k * 1.15));
      this.look = { x: x + (t.x - x) * Math.min(1, k), y: y + (t.y - y) * Math.min(1, k) };
    }, easeOutBack);
    await this.engine.tween(1100, () => {});
  }
}
