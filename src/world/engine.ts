import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** t: saniye, dt: son kareden beri geçen saniye. */
  update(t: number, dt: number): void;
  /** Ekran boyu değişince ve sahne açılınca çağrılır. */
  resize(width: number, height: number): void;
  enter?(): void;
  leave?(): void;
}

export type Ease = (x: number) => number;
export const easeInOut: Ease = (x) => x * x * (3 - 2 * x);
export const easeOutBack: Ease = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
export const easeOut: Ease = (x) => 1 - (1 - x) ** 3;

export const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

interface Tween {
  at: number;
  ms: number;
  step: (k: number) => void;
  ease: Ease;
  done: () => void;
}

/** Tek çizim döngüsü; aynı anda yalnızca bir sahne görünür. */
export class Engine {
  readonly renderer: THREE.WebGLRenderer;
  private stage: Stage | null = null;
  private tweens: Tween[] = [];
  private last = 0;
  private time = 0;
  private ratio = Math.min(window.devicePixelRatio || 1, 2);
  /** Altın ve sırlı yüzeylerin yansıttığı ortam. */
  private shine: THREE.Texture;
  private slow = 0;
  private frames = 0;

  constructor(parent: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    const baker = new THREE.PMREMGenerator(this.renderer);
    this.shine = baker.fromScene(new RoomEnvironment(), 0.04).texture;
    baker.dispose();
    parent.append(this.renderer.domElement);
    window.addEventListener('resize', () => this.fit());
    this.fit();
    this.renderer.setAnimationLoop((now) => this.frame(now));
  }

  get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  show(stage: Stage): void {
    this.stage?.leave?.();
    this.stage = stage;
    stage.scene.environment = this.shine;
    stage.scene.environmentIntensity = 0.16;
    this.fit();
    stage.enter?.();
  }

  tween(ms: number, step: (k: number) => void, ease: Ease = easeInOut): Promise<void> {
    return new Promise((done) => this.tweens.push({ at: 0, ms: calm.matches ? 1 : ms, step, ease, done }));
  }

  private fit(): void {
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(innerWidth, innerHeight);
    if (!this.stage) return;
    this.stage.camera.aspect = innerWidth / innerHeight;
    this.stage.resize(innerWidth, innerHeight);
    this.stage.camera.updateProjectionMatrix();
  }

  private frame(now: number): void {
    const real = now - this.last;
    const dt = Math.min(0.05, real / 1000);
    this.last = now;
    this.time += dt;
    // Geçişler gerçek süreyle ilerler; yavaş bilgisayarda uzamaz.
    const step = Math.min(250, real);
    for (const w of [...this.tweens]) {
      w.at += step;
      const x = Math.min(1, w.at / w.ms);
      w.step(x === 1 ? 1 : w.ease(x));
      if (x === 1) {
        this.tweens.splice(this.tweens.indexOf(w), 1);
        w.done();
      }
    }
    if (!this.stage) return;
    this.stage.update(this.time, dt);
    // Gölge en pahalı adımdır; üç karede bir yenilenmesi gözle seçilmez.
    this.renderer.shadowMap.needsUpdate = this.frames++ % 3 === 0;
    this.renderer.render(this.stage.scene, this.stage.camera);
    // Yavaş bilgisayar ve akıllı tahtalarda çözünürlüğü kademeli düşürür.
    this.slow = real > 30 && real < 250 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow > 60 && this.ratio > 0.7) {
      this.ratio = Math.max(0.7, this.ratio * 0.8);
      this.slow = 0;
      this.fit();
    }
  }
}
