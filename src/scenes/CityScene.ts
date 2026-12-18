import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { BUILDINGS, BUILDING_IDS, RESOURCES, STEPS, UNIT_BUILDING, canBuild, currentStep, pending, type BuildingId, type Resource, type StepId } from '../core/state';
import { store } from '../core/store';
import { calm, easeInOut, easeOut, easeOutBack, type Engine, type Stage } from '../world/engine';
import { Particles, puff } from '../world/fx';
import { Builder, blob, canvasTexture, glowTexture, seeded } from '../world/kit';
import { ALI, LIMAN_FENER, TOWNSFOLK, arrowModel, model, nature, person, resourceModel, type ModelId, type Person } from '../world/models';
import { PATH_PLACES, PLACES, POND, SKY, SPREAD, alongPath, desert, height, ground, sea, type PlaceId } from '../world/terrain';

export type CityTarget = BuildingId | 'ali' | 'konak' | 'kapi' | 'arena';

const done = (id: StepId) => store.state.done.includes(id);

/** Genel görünümde kameranın baktığı yer; arkadaki kapı da kadraja girsin. */
const HOME = [-3.2 * SPREAD, -3.2 * SPREAD] as const;
const ALI_AT = [2.3, 2.6] as const;
/** Kamera, büyüyen adayı sığdırmak için biraz geri çekilir; binalar yine iri görünür. */
const DISTANCE = 1.15;
const NAMES: Record<PlaceId, string> = {
  konak: 'Konak', kapi: 'Eski Kapı', arena: 'Bilgelik Arenası',
  rasathane: BUILDINGS.rasathane.name, beytulhikme: BUILDINGS.beytulhikme.name, asevi: BUILDINGS.asevi.name, atolye: BUILDINGS.atolye.name,
  cami: BUILDINGS.cami.name, kuranevi: BUILDINGS.kuranevi.name, liman: BUILDINGS.liman.name, mimar: BUILDINGS.mimar.name,
};
const TOPS: Record<PlaceId, number> = {
  konak: 5.9, kapi: 7, arena: 4.3, rasathane: 6, beytulhikme: 5.5, asevi: 4, atolye: 4.4, cami: 6.6, kuranevi: 4.6, liman: 5.2, mimar: 4,
};
/** Liman iskelesi ve feneri denize baksın. */
const TURN: Partial<Record<PlaceId, number>> = { liman: 1.02 };

const isBuilding = (id: string): id is BuildingId => id in BUILDINGS;
/** Bina, önceki ünite bitmeden görünmez ve tıklanmaz; bina olmayan yerler hep açıktır. */
const isOpen = (id: string): boolean => !isBuilding(id) || canBuild(store.state, id);

/** Yerde duran model; kilitli yer için null. */
function look(id: PlaceId): ModelId | null {
  if (id === 'kapi') return done('esma') ? 'kapiAcik' : 'kapi';
  if (!isBuilding(id)) return id;
  if (!isOpen(id)) return null;
  if (store.state.buildings[id] === undefined) return 'arsa';
  return id === 'cami' && done('usta') ? 'camiKulliye' : id;
}
const clear = () => store.state.done.includes('insa');

export class CityScene implements Stage {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(32, 1, 1, 260);
  onSelect: (target: CityTarget) => void = () => {};
  private controls: MapControls;
  private fx = new Particles();
  private signs = new THREE.Group();
  private labels = new Map<PlaceId, THREE.Sprite>();
  private off = new AbortController();
  private spots = new Map<PlaceId, THREE.Group>();
  private bubbles = new Map<BuildingId, { group: THREE.Group; kind: Resource }>();
  private proxies: THREE.Mesh[] = [];
  private fog: THREE.Sprite[] = [];
  private clouds: THREE.Group[] = [];
  private gulls: THREE.Group[] = [];
  private walkers: { who: Person; path: number; t: number; dir: 1 | -1; speed: number; rest: number }[] = [];
  private ali: Person;
  private arrow = arrowModel();
  private boat: THREE.Group;
  private water = sea();
  private distance = 40 * DISTANCE;
  private smoke = 0;
  private checked = 0;
  private flying = false;

  constructor(private engine: Engine) {
    const { scene } = this;
    scene.background = new THREE.Color(SKY);
    scene.fog = new THREE.Fog(SKY, 80, 170);
    scene.add(new THREE.HemisphereLight('#dff4ff', '#e8c183', 1.55));
    const sun = new THREE.DirectionalLight('#ffe2ad', 3.3);
    sun.position.set(-9, 24, 15);
    sun.castShadow = true;
    sun.shadow.mapSize.set(3072, 3072);
    const reach = 19 * SPREAD;
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 2, far: 70 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.04;
    scene.add(sun);

    scene.add(ground(), this.water.mesh, this.fx.group);
    this.water.mesh.position.y = -0.02;
    this.signs.visible = false;
    scene.add(this.signs);
    this.pond();
    this.plant();

    for (const id of Object.keys(PLACES) as PlaceId[]) this.place(id);
    this.ali = person(ALI);
    this.ali.group.scale.setScalar(0.92);
    this.ali.group.position.set(ALI_AT[0], height(...ALI_AT), ALI_AT[1]);
    this.ali.group.rotation.y = Math.PI / 4;
    scene.add(this.ali.group);
    this.proxy('ali', ALI_AT[0], ALI_AT[1], 1.3, 2.4);
    this.sign('Ali Muallim', ALI_AT[0], height(...ALI_AT) + 2.5, ALI_AT[1], 0.8);

    const open = this.openPaths();
    TOWNSFOLK.concat(TOWNSFOLK).forEach((who, i) => {
      const p = person(who);
      p.group.scale.setScalar(0.58);
      scene.add(p.group);
      this.walkers.push({ who: p, path: open[i % open.length], t: (i * 0.37) % 0.9, dir: i % 2 ? 1 : -1, speed: (0.075 + (i % 3) * 0.012) / SPREAD, rest: 0 });
    });
    this.boat = boatModel();
    this.boat.userData.ark = false;
    scene.add(this.boat);
    for (let i = 0; i < 5; i++) {
      const g = gullModel();
      this.gulls.push(g);
      scene.add(g);
    }
    this.sky();
    this.arrow.visible = false;
    scene.add(this.arrow);
    if (!clear()) this.shroud();

    this.controls = new MapControls(this.camera, engine.canvas);
    Object.assign(this.controls, {
      enableDamping: true, dampingFactor: 0.09, zoomToCursor: false, screenSpacePanning: false,
      minPolarAngle: 0.45, maxPolarAngle: 1.12, minAzimuthAngle: -0.25, maxAzimuthAngle: 1.8, rotateSpeed: 0.5, panSpeed: 0.9,
    });
    this.aim(new THREE.Vector3(HOME[0], 0.6, HOME[1]), 1);
    this.listen();
    this.refresh();
  }

  enter(): void {
    this.controls.enabled = true;
  }

  leave(): void {
    this.controls.enabled = false;
  }

  resize(w: number, h: number): void {
    const before = this.distance;
    // Dar ekranda ada yine sığsın.
    this.distance = 40 * DISTANCE * Math.max(1, Math.min(1.5, 1.35 / (w / h)));
    if (!this.controls) return;
    Object.assign(this.controls, { minDistance: 11, maxDistance: this.distance * 1.25 });
    this.camera.position.sub(this.controls.target).multiplyScalar(this.distance / before).add(this.controls.target);
  }

  // -------------------------------------------------------------- kurulum

  private place(id: PlaceId): void {
    const [x, z] = PLACES[id];
    const group = new THREE.Group();
    group.position.set(x, height(x, z), z);
    group.rotation.y = TURN[id] ?? 0;
    this.scene.add(group);
    this.spots.set(id, group);
    this.fill(id);
    this.proxy(id, x, z, id === 'konak' ? 3.6 : 4.2, 4.6);
    if (id === 'liman') {
      // Fener rıhtımdan denize uzanır, dönen grupla birlikte arsa kutusunun dışında kalır.
      group.updateMatrixWorld();
      const p = group.localToWorld(new THREE.Vector3(LIMAN_FENER[0], 0, LIMAN_FENER[1]));
      this.proxy(id, p.x, p.z, 1.8, 5.4, group.position.y - 0.6);
    }
    this.labels.set(id, this.sign(NAMES[id], x, group.position.y + TOPS[id], z));
  }

  private fill(id: PlaceId): void {
    const spot = this.spots.get(id)!.clear();
    spot.userData.look = look(id);
    if (spot.userData.look) spot.add(model(spot.userData.look));
  }

  /** Açık yerlere giden yolların sırası. */
  private openPaths(): number[] {
    return PATH_PLACES.map((p, i) => (isOpen(p) ? i : -1)).filter((i) => i >= 0);
  }

  private proxy(target: CityTarget, x: number, z: number, w: number, h: number, base = height(x, z)): void {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshBasicMaterial({ visible: false }));
    box.position.set(x, base + h / 2, z);
    box.userData.target = target;
    this.proxies.push(box);
    this.scene.add(box);
    box.updateMatrixWorld();
  }

  private sign(text: string, x: number, y: number, z: number, size = 1): THREE.Sprite {
    const [W, H] = [512, 96];
    const tex = canvasTexture(W, H, (c) => {
      c.font = '700 50px "Baloo 2 Variable", sans-serif';
      const w = Math.min(W - 8, c.measureText(text).width + 56);
      c.fillStyle = '#0f4a55';
      c.beginPath();
      c.roundRect((W - w) / 2, 8, w, H - 16, 40);
      c.fill();
      c.fillStyle = '#fff6df';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, W / 2, H / 2 + 4);
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false }));
    s.position.set(x, y, z);
    s.scale.set(4.6 * size, (4.6 * size * H) / W, 1);
    s.renderOrder = 5;
    s.userData.size = s.scale.clone();
    this.signs.add(s);
    return s;
  }

  private pond(): void {
    const water = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#3fc6cf', roughness: 0.15, transparent: true, opacity: 0.86 }));
    water.position.set(POND[0], 0.34, POND[1]);
    water.receiveShadow = true;
    const b = new Builder(false);
    const rnd = seeded(8);
    for (let i = 0; i < 5; i++) {
      const [a, r] = [rnd() * 6.28, 0.5 + rnd() * 0.9];
      b.cyl(0.22, 0.22, 0.03, '#4fae5a', Math.cos(a) * r, 0.02, Math.sin(a) * r, undefined, 12);
      if (i % 2) b.ball(0.09, '#ffc4d4', Math.cos(a) * r, 0.1, Math.sin(a) * r, { s: [1, 0.7, 1] });
    }
    const lilies = b.build();
    lilies.position.copy(water.position);
    this.scene.add(water, lilies);
  }

  /** Aynı modelden çok sayıda; tek çizim çağrısıyla. */
  private scatter(kind: Parameters<typeof nature>[0], list: [x: number, z: number, size: number, turn: number][], shadow = true): void {
    const source = nature(kind);
    const m = new THREE.Matrix4();
    for (const child of source.children as THREE.Mesh[]) {
      const inst = new THREE.InstancedMesh(child.geometry, child.material, list.length);
      list.forEach(([x, z, size, turn], i) => {
        m.compose(new THREE.Vector3(x, height(x, z) - 0.03, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn), new THREE.Vector3(size, size, size));
        inst.setMatrixAt(i, m);
      });
      inst.castShadow = shadow;
      inst.receiveShadow = true;
      this.scene.add(inst);
    }
  }

  private plant(): void {
    const rnd = seeded(2026);
    const free = (x: number, z: number, gap: number) => {
      if (height(x, z) < 0.55 || Math.hypot(x - POND[0], z - POND[1]) < 2.6 || Math.hypot(x, z) < 3.8) return false;
      if (Object.values(PLACES).some(([px, pz]) => Math.hypot(x - px, z - pz) < gap)) return false;
      for (let p = 0; p < PATH_PLACES.length; p++) for (let t = 0; t <= 1; t += 0.1) {
        const [qx, qz] = alongPath(p, t);
        if (Math.hypot(x - qx, z - qz) < 1.25) return false;
      }
      return true;
    };
    const used: [number, number][] = [];
    const pick = (n: number, gap: number, apart: number, dry: boolean, size: [number, number]) => {
      const out: [number, number, number, number][] = [];
      for (let tries = 0; out.length < n && tries < 4000; tries++) {
        const [x, z] = [(rnd() - 0.5) * 29 * SPREAD, (rnd() - 0.5) * 29 * SPREAD];
        if (!free(x, z, gap) || (desert(x, z) < 7.2) !== dry) continue;
        if (used.some(([a, b]) => Math.hypot(a - x, b - z) < apart)) continue;
        used.push([x, z]);
        out.push([x, z, size[0] + rnd() * (size[1] - size[0]), rnd() * 6.28]);
      }
      return out;
    };
    // Evler ve çeşme elle yerleşir; küçük mahalleler oluşturur.
    const homes = ([
      [9.3, -2.9, 1, 0.1], [11.4, -1.2, 0.9, 0.5], [-2.2, 10.8, 1, -0.2], [-11.6, 3.2, 0.95, 0.5], [-6.4, 10.2, 0.9, 0.2], [4.9, 11, 0.95, 0.15], [-1.2, -8.1, 0.95, 0.3], [5.1, -10.4, 0.9, 0],
    ] as [number, number, number, number][]).map(([x, z, s, r]): [number, number, number, number] => [x * SPREAD, z * SPREAD, s, r]);
    homes.forEach(([x, z]) => used.push([x, z], [x + 0.8, z], [x - 0.8, z]));
    this.scatter('ev', homes);
    const cesme: [number, number] = [-1.9 * SPREAD, 5.5 * SPREAD];
    this.scatter('cesme', [[...cesme, 0.85, 0]]);
    used.push(cesme, [3.4, 3.9], [4.3, 4.9]);
    // Büyüyen alan boş kalmasın; gölgesiz küçük bitkiler alanla birlikte çoğalır.
    const more = (n: number) => Math.round(n * SPREAD);
    this.scatter('agac', pick(26, 3.5, 1.7, false, [0.75, 1.15]));
    this.scatter('servi', pick(18, 3.3, 1.3, false, [0.8, 1.15]));
    // Küçük bitki ve kayaların gölgesi çizilmez; büyüyen adada üçgen bütçesi korunur.
    this.scatter('palmiye', pick(more(11), 3.2, 1.8, true, [0.85, 1.2]), false);
    this.scatter('kaya', [...pick(more(12), 3, 1.1, true, [0.5, 1.2]), ...pick(more(8), 3, 1.1, false, [0.4, 0.8])], false);
    this.scatter('cali', pick(more(34), 2.8, 0.8, false, [0.7, 1.2]), false);
    this.scatter('ot', pick(more(170), 2.6, 0.35, false, [0.8, 1.5]), false);
    this.scatter('cicek', pick(more(110), 2.6, 0.3, false, [0.9, 1.4]), false);
  }

  private sky(): void {
    const rnd = seeded(44);
    for (let i = 0; i < 6; i++) {
      const b = new Builder(false);
      for (let k = 0; k < 5; k++) b.add(blob(1 + rnd() * 0.5, i * 5 + k, 0.08), ['#cfeaf3', '#ffffff'], (k - 2) * 1.15, rnd() * 0.4 - Math.abs(k - 2) * 0.2, rnd() * 0.8, { s: [1, 0.7, 0.9], finish: 'glow' });
      const cloud = b.build();
      cloud.traverse((o) => (o.castShadow = o.receiveShadow = false));
      const a = (i / 6) * Math.PI * 2;
      cloud.position.set(Math.cos(a) * 23 * SPREAD, 5 + rnd() * 2, Math.sin(a) * 23 * SPREAD);
      cloud.scale.setScalar(0.8 + rnd() * 0.4);
      this.clouds.push(cloud);
      this.scene.add(cloud);
    }
  }

  private shroud(): void {
    const rnd = seeded(99);
    for (let i = 0; i < 64; i++) {
      const [a, r] = [rnd() * 6.28, Math.sqrt(rnd()) * 7.4 * SPREAD];
      const [x, z] = [-8.4 * SPREAD + Math.cos(a) * r, -7 * SPREAD + Math.sin(a) * r];
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff(), color: i % 3 ? '#f8e6c2' : '#fff4dd', transparent: true, opacity: 0.8, depthWrite: false }));
      s.position.set(x, 2 + rnd() * 2.8, z);
      s.scale.setScalar(4.4 + rnd() * 3.4);
      s.userData = { x, phase: rnd() * 6.28 };
      s.renderOrder = 6;
      this.fog.push(s);
      this.scene.add(s);
    }
  }

  // -------------------------------------------------------------- etkileşim

  private listen(): void {
    const el = this.engine.canvas;
    let down: { x: number; y: number; id: number } | null = null;
    const ray = new THREE.Raycaster();
    const hit = (e: PointerEvent): THREE.Object3D | undefined => {
      ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), this.camera);
      const bubble = [...this.bubbles.values()].map((b) => b.group.userData.hit as THREE.Mesh);
      const open = this.proxies.filter((p) => isOpen(p.userData.target));
      return (ray.intersectObjects(bubble, false)[0] ?? ray.intersectObjects(open, false)[0])?.object;
    };
    const { signal } = this.off;
    el.addEventListener('pointerdown', (e) => {
      down = e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null;
    }, { signal });
    el.addEventListener('pointerup', (e) => {
      if (!down || !this.controls.enabled || this.flying || e.pointerId !== down.id || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9) return;
      const target = hit(e)?.userData.target as CityTarget | undefined;
      if (target && !((target === 'kapi' || target === 'arena') && !clear())) this.onSelect(target);
    }, { signal });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || e.buttons || !this.controls.enabled) return;
      el.style.cursor = hit(e) ? 'pointer' : 'grab';
    }, { signal });
  }

  /** Başka kervanın şehri kurulurken bu şehrin dinleyicilerini kapatır. */
  dispose(): void {
    this.off.abort();
    this.controls.dispose();
  }

  /** Düğmeyle haritayı çevirir. */
  turn(dir: 1 | -1): void {
    if (this.flying) return;
    const off = this.camera.position.clone().sub(this.controls.target);
    const from = new THREE.Spherical().setFromVector3(off);
    const to = THREE.MathUtils.clamp(from.theta + dir * 0.6, this.controls.minAzimuthAngle, this.controls.maxAzimuthAngle);
    const start = from.theta;
    void this.engine.tween(450, (k) => {
      from.theta = start + (to - start) * k;
      this.camera.position.setFromSpherical(from).add(this.controls.target);
    });
  }

  private aim(target: THREE.Vector3, zoom: number): void {
    this.controls.target.copy(target);
    this.camera.position.setFromSphericalCoords(this.distance * zoom, 0.86, 0.72).add(target);
    this.controls.update();
  }

  private async fly(place: PlaceId | 'ali' | 'ada', zoom: number, ms = 1300, phi = 0.9): Promise<void> {
    const [x, z] = place === 'ada' ? HOME : place === 'ali' ? ALI_AT : PLACES[place];
    const to = new THREE.Vector3(x, height(x, z) + (place === 'ada' ? 0.4 : 1.2), z);
    const from = this.controls.target.clone();
    const a = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(from));
    const b = new THREE.Spherical(this.distance * zoom, phi, 0.72);
    const now = new THREE.Spherical();
    this.flying = true;
    this.controls.enabled = false;
    await this.engine.tween(ms, (k) => {
      now.set(a.radius + (b.radius - a.radius) * k, a.phi + (b.phi - a.phi) * k, a.theta + (b.theta - a.theta) * k);
      this.controls.target.lerpVectors(from, to, k);
      this.camera.position.setFromSpherical(now).add(this.controls.target);
      this.camera.lookAt(this.controls.target);
    }, easeInOut);
    this.controls.enabled = true;
    this.flying = false;
  }

  private goal(): PlaceId | null {
    const step = currentStep(store.state);
    if (!step) return null;
    const { unit } = STEPS.find((s) => s.id === step)!;
    if (unit !== 1) return UNIT_BUILDING[unit];
    return step === 'tevhit' || step === 'ihlas' || step === 'esma' ? 'kapi' : 'rasathane';
  }

  focusTarget(): void {
    const goal = this.goal();
    if (goal) void this.fly(goal, 0.72);
  }

  /** Oyun açılışı: uzaktan adaya süzülme. */
  async arrive(): Promise<void> {
    if (!calm.matches) {
      this.camera.position.setFromSphericalCoords(this.distance * 1.9, 1.15, 1.7).add(this.controls.target);
      await this.fly('ada', 1, 2600);
    }
    this.signs.visible = true;
  }

  meetAli(): Promise<void> {
    return this.fly('ali', 0.3, 1600, 1.1);
  }

  wide(): Promise<void> {
    return this.fly('ada', 1, 1200);
  }

  refresh(): void {
    for (const id of Object.keys(PLACES) as PlaceId[]) {
      const [was, now] = [this.spots.get(id)!.userData.look as ModelId | null, look(id)];
      // Arsadan binaya geçişi raise() canlandırır; burada yalnız kilit ve görünüm değişir.
      if (was !== now && !(was === 'arsa' && now !== null)) this.fill(id);
      this.labels.get(id)!.visible = now !== null;
    }
    const ark = done('nuh');
    if (this.boat.userData.ark !== ark) {
      this.boat.removeFromParent();
      this.boat = ark ? model('gemi') : boatModel();
      this.boat.userData.ark = ark;
      this.scene.add(this.boat);
    }
    const goal = this.goal();
    this.arrow.visible = goal !== null;
    if (goal) {
      const [x, z] = PLACES[goal];
      this.arrow.userData.y = height(x, z) + TOPS[goal] + 0.7;
      this.arrow.position.set(x, this.arrow.userData.y, z);
    }
    for (const id of BUILDING_IDS) {
      const got = pending(store.state, id, Date.now());
      const kind = RESOURCES.find((r) => got[r]);
      const now = this.bubbles.get(id);
      if (now?.kind === kind) continue;
      now?.group.removeFromParent();
      this.bubbles.delete(id);
      if (!kind) continue;
      const group = new THREE.Group();
      const icon = resourceModel(kind);
      icon.scale.setScalar(1.5);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,252,235,1)', 'rgba(255,240,190,0)'), transparent: true, depthWrite: false }));
      halo.scale.setScalar(2.9);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
      ball.userData.target = id;
      group.add(halo, icon, ball);
      group.userData = { icon, hit: ball };
      const [x, z] = PLACES[id];
      group.position.set(x, height(x, z) + TOPS[id] + 1.1, z);
      this.scene.add(group);
      this.bubbles.set(id, { group, kind });
    }
  }

  /** Toplanan üretim için kıvılcım. */
  sparkle(id: PlaceId, color = '#ffd56a'): void {
    const [x, z] = PLACES[id];
    this.fx.burst(new THREE.Vector3(x, height(x, z) + TOPS[id] + 0.8, z), { count: 22, color, speed: 3, up: 3.4, size: 0.5, gravity: 7 });
  }

  async raise(id: BuildingId): Promise<void> {
    await this.fly(id, 0.58, 900);
    const group = this.spots.get(id)!;
    const at = group.position.clone();
    const dust = () => this.fx.burst(at, { count: 16, color: '#f0d9ac', kind: 'puff', speed: 2.6, up: 0.9, size: 1.3, grow: 1.4, gravity: 0.2, life: 1.2, spread: 1.9 });
    dust();
    await this.engine.tween(320, (k) => group.scale.set(1, 1 - k * 0.98, 1));
    this.fill(id);
    dust();
    await this.engine.tween(1000, (k) => group.scale.set(0.86 + 0.14 * k, Math.max(0.02, k), 0.86 + 0.14 * k), easeOutBack);
    this.fx.burst(at.clone().setY(at.y + 3), { count: 50, color: '#ffd56a', speed: 4.2, up: 4.5, size: 0.5, gravity: 7, life: 1.4, spread: 1 });
    if (id === 'rasathane' && this.fog.length) {
      await this.fly('ada', 0.95, 1100);
      await this.engine.tween(2400, (k) => this.fog.forEach((f) => {
        f.material.opacity = 0.8 * (1 - k);
        f.position.x = f.userData.x - k * (5 + f.userData.phase);
        f.position.y += 0.012;
      }), easeOut);
      this.fog.forEach((f) => { f.material.dispose(); f.removeFromParent(); });
      this.fog = [];
    }
    this.refresh();
  }

  /** Ünite sonunda kapıdan yükselen ışık. */
  async lightBeam(place: PlaceId = 'kapi'): Promise<void> {
    await this.fly(place, 0.7);
    const [x, z] = PLACES[place];
    const y = height(x, z);
    const tex = canvasTexture(8, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.75, 'rgba(255,255,255,.8)');
      g.addColorStop(1, '#fff');
      c.fillStyle = g;
      c.fillRect(0, 0, 8, 256);
    });
    const beams = [0.5, 1, 1.7].map((r, i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.5, r, 34, 40, 1, true).translate(0, 17, 0), new THREE.MeshBasicMaterial({
        map: tex, color: ['#fff6d0', '#ffd873', '#ffbe46'][i], transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
      }));
      m.position.set(x, y, z);
      this.scene.add(m);
      return m;
    });
    const top = new THREE.Vector3(x, y + 1, z);
    for (let i = 0; i < 12; i++) {
      setTimeout(() => this.fx.burst(top, { count: 16, color: '#ffdf8a', speed: 2.4, up: 7, size: 0.55, gravity: 1.5, life: 2, spread: 1.6 }), i * 300);
    }
    await this.engine.tween(4600, (k) => beams.forEach((b, i) => {
      const s = Math.min(1, k * 5);
      b.scale.set(s, 1, s);
      b.material.opacity = [0.9, 0.45, 0.22][i] * Math.min(1, (1 - k) * 4);
    }), (k) => k);
    beams.forEach((b) => b.removeFromParent());
    await this.wide();
  }

  // -------------------------------------------------------------- kare kare

  update(t: number, dt: number): void {
    if (this.controls.enabled) {
      const p = this.controls.target;
      const over = Math.hypot(p.x, p.z) / 11;
      if (over > 1) {
        const [dx, dz] = [p.x / over - p.x, p.z / over - p.z];
        p.x += dx;
        p.z += dz;
        this.camera.position.x += dx;
        this.camera.position.z += dz;
      }
      p.y += (Math.max(0.4, height(p.x, p.z)) - p.y) * Math.min(1, dt * 3);
      this.controls.update();
    }
    // Yakınlaşınca tabelalar binaları örtecek kadar büyümesin.
    for (const s of this.signs.children) s.scale.copy(s.userData.size).multiplyScalar(Math.min(1.1, this.camera.position.distanceTo(s.position) / 40));
    this.water.tick(t);
    this.fx.update(dt);
    this.arrow.position.y = this.arrow.userData.y + Math.abs(Math.sin(t * 3)) * 0.55;
    this.arrow.rotation.y = t * 1.4;
    for (const { group } of this.bubbles.values()) {
      group.userData.icon.rotation.y = t * 1.8;
      group.children[1].position.y = Math.sin(t * 2.4 + group.position.x) * 0.16;
    }
    this.fog.forEach((f) => {
      if (f.material.opacity >= 0.79) f.position.x = f.userData.x + Math.sin(t * 0.35 + f.userData.phase) * 0.7;
    });
    this.clouds.forEach((c, i) => {
      const a = (i / this.clouds.length) * Math.PI * 2 + t * 0.012;
      c.position.x = Math.cos(a) * 24 * SPREAD;
      c.position.z = Math.sin(a) * 24 * SPREAD;
      c.rotation.y = -a;
      // Kameranın önüne gelen bulut şehri kapatmasın.
      c.visible = c.position.x + c.position.z < 4 * SPREAD;
    });
    this.gulls.forEach((g, i) => {
      const a = t * 0.16 + i * 0.42;
      const r = (12 + (i % 3) * 1.4) * SPREAD;
      g.position.set(Math.cos(a) * r - 2 * SPREAD, 8 + Math.sin(t * 0.7 + i) * 0.6, Math.sin(a) * r);
      g.rotation.y = -a;
      const flap = Math.sin(t * 6 + i * 2) * 0.55;
      g.children[0].rotation.z = flap;
      g.children[1].rotation.z = -flap;
    });
    const b = t * 0.035 + 0.4;
    const r = (this.boat.userData.ark ? 21 : 20) * SPREAD;
    this.boat.position.set(Math.cos(b) * r, 0.05 + Math.sin(t * 1.3) * 0.08, Math.sin(b) * r);
    this.boat.rotation.set(Math.sin(t) * 0.04, -b, Math.sin(t * 1.2) * 0.05);

    breathe(this.ali, t);
    this.ali.armL.rotation.x = -0.15 + Math.sin(t * 1.4) * 0.08;
    for (const w of this.walkers) this.walk(w, t, dt);
    this.smoke -= dt;
    if (this.smoke < 0) {
      this.smoke = 0.55;
      const y = this.spots.get('konak')!.position.y;
      this.fx.burst(new THREE.Vector3(-1.1, y + 4.4, -0.6), { count: 1, color: '#f4f1ea', kind: 'puff', speed: 0.2, up: 0.7, size: 0.5, grow: 2, gravity: -0.1, life: 2.6 });
    }
    this.checked += dt;
    if (this.checked > 5) {
      this.checked = 0;
      this.refresh();
    }
  }

  private walk(w: CityScene['walkers'][number], t: number, dt: number): void {
    const g = w.who.group;
    if (w.rest > 0) {
      w.rest -= dt;
      w.who.armL.rotation.x = w.who.armR.rotation.x = 0;
      breathe(w.who, t + w.path);
      return;
    }
    w.t += w.dir * w.speed * dt;
    if (w.t > 0.9 || w.t < 0) {
      // Konağa dönen yürüyüşçü açık yollardan birini seçer.
      if (w.t < 0) {
        const open = this.openPaths();
        if (open.length) w.path = open[Math.floor(Math.random() * open.length)];
      }
      w.t = THREE.MathUtils.clamp(w.t, 0, 0.9);
      w.dir = w.dir === 1 ? -1 : 1;
      w.rest = 1 + Math.random() * 3;
    }
    const [x, z] = alongPath(w.path, w.t);
    const [nx, nz] = alongPath(w.path, w.t + w.dir * 0.02);
    const a = Math.atan2(nx - x, nz - z);
    // Karşıdan gelenler yolun iki yanından geçer.
    g.position.set(x + Math.cos(a) * 0.35, 0, z - Math.sin(a) * 0.35);
    g.position.y = height(g.position.x, g.position.z) + Math.abs(Math.sin(t * 7 + w.path)) * 0.07;
    g.rotation.y = a;
    g.rotation.z = Math.sin(t * 7 + w.path) * 0.06;
    w.who.armL.rotation.x = Math.sin(t * 7 + w.path) * 0.7;
    w.who.armR.rotation.x = -w.who.armL.rotation.x;
  }
}

/** Nefes ve göz kırpma. */
export function breathe(p: Person, t: number): void {
  p.head.position.y = 1.38 + Math.sin(t * 2) * 0.018;
  p.head.rotation.z = Math.sin(t * 0.9) * 0.04;
  p.eyes.scale.y = t % 4.3 < 0.12 ? 0.1 : 1;
}

function boatModel(): THREE.Group {
  const b = new Builder(false);
  b.ball(1, ['#8a4a2a', '#c98a52'], 0, 0.1, 0, { s: [0.55, 0.42, 1.5] });
  b.cyl(0.05, 0.04, 2.5, '#6f4126', 0, 0.3, 0.1, undefined, 8);
  const sail = new THREE.Shape();
  sail.moveTo(0, 0);
  sail.quadraticCurveTo(1, 0.9, 0.05, 2.2);
  sail.lineTo(0, 0);
  b.add(new THREE.ExtrudeGeometry(sail, { depth: 0.04, bevelEnabled: false }), ['#fff2d4', '#ffffff'], 0, 0.6, 0.1, { ry: -Math.PI / 2, s: 1.15 });
  b.add(new THREE.ConeGeometry(0.12, 0.4, 3), '#e57647', 0, 2.95, 0.3, { rx: Math.PI / 2 });
  return b.build();
}

function gullModel(): THREE.Group {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const wing = new Builder(false).box(0.55, 0.03, 0.2, '#ffffff', s * 0.3, 0, 0).build();
    g.add(wing);
  }
  g.add(new Builder(false).ball(0.14, '#ffffff', 0, 0, 0, { s: [0.7, 0.7, 1.7] }).cyl(0.04, 0.01, 0.1, '#f0a030', 0, 0, 0.22, { rx: Math.PI / 2 }, 6).build());
  return g;
}
