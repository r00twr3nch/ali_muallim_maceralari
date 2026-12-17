import * as THREE from 'three';
import { glowTexture } from './kit';

const textures: Partial<Record<'spark' | 'puff', THREE.Texture>> = {};
export const spark = () => (textures.spark ??= glowTexture('rgba(255,250,220,1)', 'rgba(255,200,80,0)'));
export const puff = () => (textures.puff ??= glowTexture('rgba(255,255,255,.95)', 'rgba(255,255,255,0)'));

interface Bit {
  sprite: THREE.Sprite;
  v: THREE.Vector3;
  life: number;
  max: number;
  size: number;
  grow: number;
  g: number;
}

export interface Burst {
  count: number;
  color: string;
  kind?: 'spark' | 'puff';
  speed?: number;
  up?: number;
  size?: number;
  grow?: number;
  gravity?: number;
  life?: number;
  spread?: number;
}

/** Toz, kıvılcım ve duman. */
export class Particles {
  readonly group = new THREE.Group();
  private bits: Bit[] = [];

  burst(at: THREE.Vector3, b: Burst): void {
    for (let i = 0; i < b.count; i++) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: b.kind === 'puff' ? puff() : spark(), color: b.color, transparent: true, depthWrite: false,
        blending: b.kind === 'puff' ? THREE.NormalBlending : THREE.AdditiveBlending,
      }));
      const a = Math.random() * Math.PI * 2;
      const s = (b.speed ?? 2) * (0.4 + Math.random() * 0.6);
      const r = (b.spread ?? 0) * Math.sqrt(Math.random());
      sprite.position.set(at.x + Math.cos(a) * r, at.y, at.z + Math.sin(a) * r);
      const max = (b.life ?? 1) * (0.6 + Math.random() * 0.6);
      this.bits.push({
        sprite, v: new THREE.Vector3(Math.cos(a) * s, (b.up ?? 2) * (0.5 + Math.random()), Math.sin(a) * s),
        life: max, max, size: (b.size ?? 0.3) * (0.6 + Math.random() * 0.8), grow: b.grow ?? 0, g: b.gravity ?? 4,
      });
      this.group.add(sprite);
    }
  }

  update(dt: number): void {
    this.bits = this.bits.filter((b) => {
      b.life -= dt;
      if (b.life <= 0) {
        b.sprite.material.dispose();
        b.sprite.removeFromParent();
        return false;
      }
      b.v.y -= b.g * dt;
      b.sprite.position.addScaledVector(b.v, dt);
      const k = b.life / b.max;
      b.sprite.material.opacity = Math.min(1, k * 1.8);
      b.sprite.scale.setScalar(b.size * (1 + b.grow * (1 - k)));
      return true;
    });
  }
}

/** Yıldızlı gece kubbesi; yörünge ve teleskop sahneleri paylaşır. */
export function starDome(): THREE.Group {
  const group = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 vP;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float noise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
                   mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z); }
      float fbm(vec3 p){ return 0.5*noise(p) + 0.25*noise(p*2.1) + 0.125*noise(p*4.3) + 0.06*noise(p*8.7); }
      void main(){
        vec3 col = mix(vec3(0.020, 0.075, 0.16), vec3(0.006, 0.018, 0.06), smoothstep(-0.3, 0.8, vP.y));
        float band = exp(-pow(dot(vP, normalize(vec3(0.45, 0.8, 0.35))) * 2.6, 2.0));
        float n = fbm(vP * 3.5 + 3.0);
        col += band * smoothstep(0.3, 0.75, n) * vec3(0.10, 0.17, 0.30);
        col += smoothstep(0.48, 0.8, fbm(vP * 2.4 + 11.0)) * vec3(0.02, 0.22, 0.22);
        col += band * smoothstep(0.52, 0.8, fbm(vP * 5.0 - 4.0)) * vec3(0.30, 0.14, 0.06);
        gl_FragColor = vec4(col * 0.42, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  dome.renderOrder = -2;
  group.add(dome);
  for (const [count, size, color] of [[1800, 1.5, '#cfe6ff'], [380, 2.8, '#ffffff'], [90, 4.6, '#ffe3a3']] as const) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      new THREE.Vector3().randomDirection().multiplyScalar(380).toArray(pos, i * 3);
    }
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(geo, new THREE.PointsMaterial({ map: spark(), color, size: size * 1.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    stars.renderOrder = -1;
    group.add(stars);
  }
  return group;
}
