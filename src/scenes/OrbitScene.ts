import * as THREE from 'three';
import type { Stage } from '../world/engine';
import { Particles, spark, starDome } from '../world/fx';
import { canvasTexture, seeded } from '../world/kit';

/** need: gezegeni doğru yörüngede tutan çekim değeri. Güneşe yakın gezegen daha hızlıdır. */
export const PLANETS = [
  { name: 'Dünya', v: 90, need: 72, ring: 4.4, size: 0.78 },
  { name: 'Mars', v: 70, need: 47, ring: 7.1, size: 0.6 },
  { name: 'Jüpiter', v: 40, need: 26, ring: 10, size: 1.3 },
] as const;

const HOLD = 0.9;

export type Pull = 'az' | 'cok' | 'tamam';

export class OrbitScene implements Stage {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(42, 1, 0.1, 900);
  /** Sürgüdeki çekim değeri (10-100). */
  gravity = 50;
  active = 0;
  onPull: (p: Pull) => void = () => {};
  onLock: (index: number) => void = () => {};
  private bodies = PLANETS.map((p, i) => planet(i, p.size));
  private rings = PLANETS.map((p) => ring(p.ring));
  private path = ring(1);
  private radius: number[] = PLANETS.map((p) => p.ring * 1.15);
  private angle = [0.4, 2.5, 4.4];
  private held = 0;
  private flash = [0, 0, 0];
  private fx = new Particles();
  private dome = starDome();
  private sun = sunMesh();
  private far = 24;

  constructor() {
    this.scene.add(this.dome, this.sun, this.fx.group, ...this.bodies, ...this.rings, this.path);
    const light = new THREE.PointLight('#fff0cf', 260, 0, 1.6);
    this.scene.add(light, new THREE.HemisphereLight('#6f9fd8', '#20304a', 0.9));
  }

  resize(w: number, h: number): void {
    this.far = 23 * Math.max(1, 1.25 / (w / h));
  }

  update(t: number, dt: number): void {
    const a = 0.5 + Math.sin(t * 0.08) * 0.35;
    this.camera.position.setFromSphericalCoords(this.far, 0.98 + Math.sin(t * 0.11) * 0.05, a);
    this.camera.lookAt(0, 0, 0);
    // Alttaki kumanda kutusuna yer açar.
    this.camera.translateY(-this.far * 0.075);
    this.dome.rotation.y = t * 0.004;
    this.sun.children.forEach((c, i) => {
      if (c instanceof THREE.Sprite) c.scale.setScalar([7.5, 13][i - 1] * (1 + Math.sin(t * (1.1 + i)) * 0.04));
    });
    (this.sun.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>).material.uniforms.uT.value = t;

    PLANETS.forEach((p, i) => {
      const locked = i < this.active;
      const current = i === this.active;
      let goal: number = p.ring;
      if (current) goal = Math.min(p.ring * 1.7, 12.4, (p.ring * p.need) / this.gravity);
      else if (!locked) goal = p.ring * (1.12 + 0.1 * Math.sin(t * 1.4 + i * 2));
      this.radius[i] += (goal - this.radius[i]) * Math.min(1, dt * 6);
      const r = this.radius[i];
      this.angle[i] += (dt * p.v) / 110;
      const body = this.bodies[i];
      body.position.set(Math.cos(this.angle[i]) * r, 0, Math.sin(this.angle[i]) * r);
      body.rotation.y += dt * 0.7;
      const s = current ? 1 + Math.sin(t * 4) * 0.05 : 1;
      body.scale.setScalar(s);

      this.flash[i] = Math.max(0, this.flash[i] - dt);
      const m = this.rings[i].material;
      const holding = current && this.held > 0;
      m.color.set(locked || holding ? '#5fffac' : current ? '#ffd56a' : '#7fb0d8');
      m.opacity = (locked ? 0.75 : current ? 0.85 + Math.sin(t * 5) * 0.15 : 0.22) + this.flash[i];

      if (current) {
        this.path.scale.setScalar(r);
        this.path.position.y = -0.02;
        const off = r / p.ring - 1;
        const good = Math.abs(off) < 0.05 && Math.abs(goal / p.ring - 1) < 0.05;
        this.onPull(good ? 'tamam' : off > 0 ? 'az' : 'cok');
        this.held = good ? this.held + dt : 0;
        if (Math.random() < dt * 30) this.fx.burst(body.position, { count: 1, color: good ? '#2fae74' : '#3f7fae', speed: 0.15, up: 0.1, size: 0.4, gravity: 0, life: 1.1 });
      }
    });
    this.path.visible = this.active < PLANETS.length;
    this.path.material.opacity = 0.3;
    this.fx.update(dt);
    if (this.active < PLANETS.length && this.held >= HOLD) {
      const i = this.active++;
      this.held = 0;
      this.flash[i] = 0.8;
      this.fx.burst(this.bodies[i].position, { count: 60, color: '#8dffc8', speed: 4, up: 2, size: 0.6, gravity: 0, life: 1.2 });
      this.onLock(i);
    }
  }
}

function ring(r: number): THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial> {
  return new THREE.Mesh(new THREE.TorusGeometry(r, r === 1 ? 0.004 : 0.045, 8, 180).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
}

function sunMesh(): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(1.7, 48, 32), new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 } },
    vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 vP; varying vec3 vN; uniform float uT;
      float n(vec3 p){ return sin(p.x*3.1+sin(p.y*2.7+uT*.5))*sin(p.y*3.7+sin(p.z*3.3-uT*.4))*sin(p.z*2.9+uT*.3); }
      void main(){
        float v = 0.5 + 0.5 * (n(vP * 1.4) + 0.5 * n(vP * 3.1 + 4.0));
        vec3 col = mix(vec3(0.95, 0.16, 0.01), vec3(1.0, 0.56, 0.08), smoothstep(0.2, 0.8, v));
        col = mix(col, vec3(1.0, 0.78, 0.30), pow(max(vN.z, 0.0), 2.0) * 0.6);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  })));
  for (const [size, opacity, color] of [[7.5, 0.95, '#ffc25a'], [13, 0.4, '#ff8a3c']] as const) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spark(), color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(size);
    g.add(s);
  }
  return g;
}

function planet(kind: number, size: number): THREE.Group {
  const rnd = seeded(31 + kind);
  const map = canvasTexture(512, 256, (c) => {
    const fill = (color: string, y: number, h: number) => { c.fillStyle = color; c.fillRect(0, y, 512, h); };
    // Kenara taşan leke öbür kenarda sürer; dikiş izi kalmaz.
    const spot = (color: string, x: number, y: number, rx: number, ry: number, a = 0) => {
      c.fillStyle = color;
      for (const dx of [-512, 0, 512]) { c.beginPath(); c.ellipse(x + dx, y, rx, ry, a, 0, 7); c.fill(); }
    };
    if (kind === 0) {
      fill('#1f6fc4', 0, 256);
      for (let i = 0; i < 26; i++) {
        const [x, y] = [rnd() * 512, 50 + rnd() * 156];
        for (let k = 0; k < 5; k++) spot(k % 2 ? '#4fae5c' : '#74c46a', x + (rnd() - 0.5) * 50, y + (rnd() - 0.5) * 30, 10 + rnd() * 22, 6 + rnd() * 14, rnd() * 3);
      }
      for (let i = 0; i < 30; i++) spot('rgba(255,255,255,.5)', rnd() * 512, rnd() * 256, 20 + rnd() * 40, 2 + rnd() * 5);
      fill('#f4fbff', 0, 16);
      fill('#f4fbff', 242, 14);
    } else if (kind === 1) {
      fill('#cf6238', 0, 256);
      for (let i = 0; i < 46; i++) spot(i % 2 ? '#a9472a' : '#e58a58', rnd() * 512, rnd() * 256, 12 + rnd() * 40, 5 + rnd() * 14, rnd());
      for (let i = 0; i < 12; i++) { const [x, y, r] = [rnd() * 512, 40 + rnd() * 170, 5 + rnd() * 9]; spot('#8f3a22', x, y, r, r); spot('#dd7a4a', x + 1.5, y + 1.5, r * 0.75, r * 0.75); }
      fill('#ffe9da', 0, 10);
    } else {
      ['#d9a878', '#f3dcb8', '#b9794e', '#ecc99c', '#c88a5c', '#f6e4c6', '#bd8052', '#e7c090', '#d09a6a'].forEach((color, i) => fill(color, i * 29, 30));
      for (let i = 0; i < 70; i++) spot(i % 2 ? 'rgba(255,240,215,.35)' : 'rgba(140,80,45,.28)', rnd() * 512, rnd() * 256, 24 + rnd() * 70, 2 + rnd() * 4);
      spot('#f3dcb8', 360, 168, 44, 22);
      spot('#c4502f', 360, 168, 34, 15);
    }
  });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(size, 48, 32), new THREE.MeshStandardMaterial({ map, roughness: 0.8 })));
  const air = new THREE.Sprite(new THREE.SpriteMaterial({ map: spark(), color: ['#4fa8ff', '#ff7a4a', '#ffcf9a'][kind], opacity: 0.3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  air.scale.setScalar(size * 4);
  g.add(air);
  return g;
}
