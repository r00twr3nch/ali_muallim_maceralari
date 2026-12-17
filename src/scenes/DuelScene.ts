import * as THREE from 'three';
import type { Side } from '../core/duel';
import { easeOut, type Engine, type Stage } from '../world/engine';
import { Particles, spark, starDome } from '../world/fx';
import { Builder } from '../world/kit';
import { RIVAL, STUDENT, nature, person } from '../world/models';
import { breathe } from './CityScene';

const SIDE_COLOR = ['#4ff0e0', '#ffa56a'] as const;

/** Bilgelik Arenası: iki kervan başı karşı karşıya. Doğru bilgi ışık olur, rakibin enerjisini azaltır. */
export class DuelScene implements Stage {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(34, 1, 0.1, 900);
  private fighters = [person(STUDENT), person(RIVAL)] as const;
  private mood: ('bekle' | 'sevinç' | 'üzgün')[] = ['bekle', 'bekle'];
  private hit = [0, 0];
  private gap = 2.6;
  private fx = new Particles();

  constructor(private engine: Engine) {
    const { scene } = this;
    scene.add(starDome(), this.fx.group, new THREE.HemisphereLight('#a8c8ff', '#c98f58', 1.5));
    const key = new THREE.DirectionalLight('#ffe3b4', 3);
    key.position.set(2, 9, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
    key.shadow.normalBias = 0.03;
    scene.add(key);
    scene.add(stand());
    this.fighters.forEach((p, i) => {
      p.group.position.y = 0.75;
      scene.add(p.group);
      const glow = new THREE.PointLight(SIDE_COLOR[i], 9, 6);
      glow.position.set(i ? 3.4 : -3.4, 2.4, 1.6);
      scene.add(glow);
    });
    this.reset();
  }

  resize(w: number, h: number): void {
    const a = w / h;
    this.gap = a < 0.8 ? 1.15 : a < 1.4 ? 2 : 2.9;
    this.fighters.forEach((p, i) => p.group.position.setX(i ? this.gap : -this.gap));
    const far = a < 0.8 ? 12.5 : 10.5;
    this.camera.position.set(0, 3, far);
    this.camera.lookAt(0, a < 0.8 ? 0.55 : 0.75, 0);
  }

  reset(): void {
    this.mood = ['bekle', 'bekle'];
  }

  /** Kazananın ışığı karşıya uçar. */
  async strike(from: Side): Promise<void> {
    const start = new THREE.Vector3(from ? this.gap : -this.gap, 2.2, 0.7);
    const end = start.clone().setX(-start.x);
    const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: spark(), color: SIDE_COLOR[from], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.scene.add(orb);
    await this.engine.tween(380, (k) => {
      orb.position.copy(start);
      orb.scale.setScalar(0.2 + k * 2);
    }, easeOut);
    await this.engine.tween(480, (k) => {
      orb.position.lerpVectors(start, end, k).setY(2.2 + Math.sin(k * Math.PI) * 1.1);
      this.fx.burst(orb.position, { count: 2, color: SIDE_COLOR[from], speed: 0.6, up: 0.3, size: 0.55, gravity: 0, life: 0.7 });
    });
    orb.removeFromParent();
    this.hit[1 - from] = 1;
    this.fx.burst(end, { count: 46, color: SIDE_COLOR[from], speed: 4.5, up: 2.5, size: 0.5, gravity: 4, life: 1 });
  }

  finish(winner: Side | null): void {
    if (winner === null) return;
    this.mood = winner ? ['üzgün', 'sevinç'] : ['sevinç', 'üzgün'];
    const at = new THREE.Vector3(winner ? this.gap : -this.gap, 4, 0.4);
    for (let i = 0; i < 7; i++) {
      setTimeout(() => this.fx.burst(at, { count: 22, color: ['#ffd35c', '#6fe8d8', '#ff9a76'][i % 3], speed: 2.4, up: 2.8, size: 0.4, gravity: 3.2, life: 2, spread: 0.8 }), i * 260);
    }
  }

  update(t: number, dt: number): void {
    this.fighters.forEach((p, i) => {
      breathe(p, t + i * 1.7);
      const side = i ? 1 : -1;
      this.hit[i] = Math.max(0, this.hit[i] - dt * 1.8);
      const joy = this.mood[i] === 'sevinç';
      const sad = this.mood[i] === 'üzgün';
      p.group.position.y = 0.75 + (joy ? Math.abs(Math.sin(t * 5)) * 0.45 : 0);
      p.group.rotation.y = -side * 0.55 + (joy ? Math.sin(t * 2.5) * 0.4 : 0);
      p.group.rotation.z = side * -0.35 * Math.sin(this.hit[i] * Math.PI);
      p.head.rotation.x = sad ? 0.35 : 0;
      const arm = joy ? -2.7 + Math.sin(t * 10) * 0.25 : sad ? 0.1 : -0.25 + Math.sin(t * 2 + i) * 0.12;
      p.armL.rotation.x = arm;
      p.armR.rotation.x = joy ? -2.7 - Math.sin(t * 10) * 0.25 : arm;
      p.mouth.scale.set(joy ? 1.5 : 1, joy ? 2.2 : 0.8, 1);
    });
    this.fx.update(dt);
  }
}

function stand(): THREE.Group {
  const b = new Builder(false);
  b.cyl(8.2, 8, 0.4, ['#b99a66', '#e6cf9e'], 0, -0.4, 0, undefined, 64);
  b.cyl(4.6, 4.6, 0.05, '#1f8f92', 0, 0, 0, { finish: 'glaze' }, 64);
  b.torus(4.6, 0.09, '#f0bd52', 0, 0.04, 0, { rx: Math.PI / 2, finish: 'gold' });
  const star = new THREE.Shape();
  for (let i = 0; i < 16; i++) {
    const [a, r] = [(i / 16) * Math.PI * 2 + Math.PI / 16, i % 2 ? 2.3 : 3.6];
    if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  b.add(new THREE.ExtrudeGeometry(star, { depth: 0.04, bevelEnabled: false }), '#f3d690', 0, 0.05, 0, { rx: -Math.PI / 2 });
  for (const [x, c] of [[-1, '#23a09c'], [1, '#d9683f']] as const) {
    b.cyl(1.9, 1.8, 0.3, c, x * 2.5, 0.05, 0, { finish: 'glaze' }, 40);
    b.cyl(1.7, 1.6, 0.4, '#fff3d9', x * 2.5, 0.35, 0, undefined, 40);
  }
  // Arkadaki revak
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (1.08 + (i / 10) * 0.84);
    const [x, z] = [Math.cos(a) * 7.2, Math.sin(a) * 7.2];
    b.cyl(0.3, 0.24, 3.2, ['#d9bc84', '#fff3d9'], x, 0, z);
    b.cyl(0.4, 0.4, 0.2, '#f0bd52', x, 3.1, z, { finish: 'gold' });
    b.box(2.3, 0.55, 0.6, ['#e6cb94', '#fbe9c4'], x, 3.3, z, { ry: Math.PI / 2 - a });
    b.box(2.3, 0.16, 0.68, '#1f9c97', x, 3.85, z, { ry: Math.PI / 2 - a, finish: 'glaze' });
    if (i < 10) {
      const m = a + Math.PI * 0.042;
      b.box(0.22, 0.34, 0.22, ['#ffb84d', '#fff0b8'], Math.cos(m) * 7.1, 2.4, Math.sin(m) * 7.1, { finish: 'glow' });
    }
  }
  const g = b.build();
  for (const [x, z, s] of [[-9.5, -4, 1.7], [9.5, -4, 1.6], [-7.2, -7, 1.9], [7.2, -7.4, 1.9], [-2.8, -9, 1.6], [3.2, -9, 1.7]]) {
    const t = nature('servi');
    t.position.set(x, -0.5, z);
    t.scale.setScalar(s);
    g.add(t);
  }
  return g;
}
