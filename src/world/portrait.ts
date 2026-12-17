import * as THREE from 'three';
import { breathe } from '../scenes/CityScene';
import { ALI, model, person, type ModelId, type Person } from './models';

// Arayüzdeki 3B görüntüler: konuşan Ali Muallim ve dükkândaki bina resimleri.

function lights(scene: THREE.Scene): void {
  scene.add(new THREE.HemisphereLight('#e8f6ff', '#f0c98c', 1.9));
  const sun = new THREE.DirectionalLight('#fff0d2', 2.8);
  sun.position.set(-3, 6, 7);
  scene.add(sun);
}

let renderer: THREE.WebGLRenderer | null = null;
const shared = () => {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.setPixelRatio(1);
  }
  return renderer;
};

function paint(scene: THREE.Scene, camera: THREE.Camera, out: HTMLCanvasElement): void {
  const r = shared();
  r.setSize(out.width, out.height, false);
  r.render(scene, camera);
  const c = out.getContext('2d')!;
  c.clearRect(0, 0, out.width, out.height);
  c.drawImage(r.domElement, 0, 0);
}

const sheet = (w: number, h: number, cls: string): HTMLCanvasElement => {
  const el = document.createElement('canvas');
  Object.assign(el, { width: w, height: h, className: cls });
  return el;
};

const pictures = new Map<ModelId, HTMLCanvasElement>();
/** Binanın dükkân kartındaki resmi. */
export function picture(id: ModelId, cls: string): HTMLCanvasElement {
  let art = pictures.get(id);
  if (!art) {
    const scene = new THREE.Scene();
    lights(scene);
    const m = model(id);
    scene.add(m);
    const box = new THREE.Box3().setFromObject(m);
    const mid = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();
    const camera = new THREE.PerspectiveCamera(26, 1.3, 0.1, 100);
    camera.position.setFromSphericalCoords(size * 2.15, 1.12, 0.72).add(mid);
    camera.lookAt(mid);
    art = sheet(520, 400, '');
    paint(scene, camera, art);
    pictures.set(id, art);
  }
  const copy = sheet(art.width, art.height, cls);
  copy.getContext('2d')!.drawImage(art, 0, 0);
  return copy;
}

let cast: { scene: THREE.Scene; camera: THREE.PerspectiveCamera; ali: Person } | null = null;
/** Canlı Ali Muallim portresi. Sayfadan kalkınca kendiliğinden durur. */
export function aliPortrait(cls: string, loudness: () => number = () => 0): HTMLCanvasElement {
  if (!cast) {
    const scene = new THREE.Scene();
    lights(scene);
    const ali = person(ALI);
    ali.group.rotation.y = 0.16;
    scene.add(ali.group);
    const camera = new THREE.PerspectiveCamera(24, 0.92, 0.1, 50);
    camera.position.set(0, 1.5, 5.1);
    camera.lookAt(0.06, 1.17, 0);
    cast = { scene, camera, ali };
  }
  const { scene, camera, ali } = cast;
  const el = sheet(460, 500, cls);
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', 'Ali Muallim');
  let seen = false;
  let open = 0;
  const draw = (now: number) => {
    if (seen && !el.isConnected) return;
    seen = el.isConnected;
    const t = now / 1000;
    breathe(ali, t);
    const loud = loudness();
    open += (loud - open) * 0.45;
    ali.mouth.scale.set(1 + open * 0.15, 0.6 + open * 2.4, 1);
    ali.head.rotation.x = Math.sin(t * 2.1) * 0.03 * (loud > 0 ? 2 : 1);
    ali.head.rotation.y = Math.sin(t * 0.8) * 0.1;
    ali.armL.rotation.x = loud > 0 ? -0.7 + Math.sin(t * 2.6) * 0.3 : -0.15;
    ali.armL.rotation.z = -0.35 - (loud > 0 ? 0.3 : 0);
    paint(scene, camera, el);
    requestAnimationFrame(draw);
  };
  draw(performance.now());
  return el;
}
