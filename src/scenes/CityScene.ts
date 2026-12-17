import * as Phaser from 'phaser';
import { ART_H, ART_W, ORIGIN_X, ORIGIN_Y, type ArtId } from '../art/buildings';
import {
  DECOR, DECOR_ORIGIN_Y, GROUND_H, GROUND_OX, GROUND_OY, GROUND_W, PERSON_ORIGIN_Y, PLACES,
} from '../art/ground';
import { iso } from '../art/iso';
import { BUILDING_IDS, RESOURCES, currentStep, pending, type BuildingId, type Resource } from '../core/state';
import { store } from '../core/store';
import { DPR } from './view';

export type CityTarget = BuildingId | 'konak' | 'kapi' | 'ali';

const ALI_AT = [7.15, 7.15] as const;
const ROUTES: [number, number][][] = [
  [[6.2, 7.6], [6.1, 8.3], [6.4, 9]],
  [[7.6, 6.1], [8.3, 6.1], [9, 6.4]],
  [[5.4, 7.5], [4.5, 7.9], [3.9, 8.5]],
  [[7.5, 5.4], [7.9, 4.5], [8.5, 3.9]],
];

export class CityScene extends Phaser.Scene {
  onSelect: (t: CityTarget) => void = () => {};
  private buildings = new Map<BuildingId, Phaser.GameObjects.Image>();
  private bubbles = new Map<BuildingId, Phaser.GameObjects.Container>();
  private fog: Phaser.GameObjects.Image[] = [];
  private marker!: Phaser.GameObjects.Image;
  private dragged = 0;
  private pinch = 0;
  private minZoom = 1;

  constructor() {
    super('city');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#4fb9bd');
    this.water();
    this.add
      .image(0, 0, 'ground')
      .setOrigin(GROUND_OX / GROUND_W, GROUND_OY / GROUND_H)
      .setDisplaySize(GROUND_W, GROUND_H)
      .setDepth(-100);

    for (const [kind, x, y] of DECOR) {
      const p = iso(x, y);
      const img = this.add.image(p.x, p.y, `d-${kind}`).setOrigin(0.5, DECOR_ORIGIN_Y).setScale(0.5).setDepth(p.y);
      if (kind === 'palmiye' || kind === 'servi' || kind === 'agac') {
        this.tweens.add({ targets: img, angle: { from: -0.8, to: 0.8 }, duration: 2200 + ((x * 731) % 900), yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
    }
    this.place('konak', 'konak');
    this.place('kapi', 'kapi');
    for (const id of BUILDING_IDS) {
      const built = store.state.buildings[id] !== undefined;
      this.buildings.set(id, this.place(id, built ? id : 'arsa'));
      this.bubbles.set(id, this.bubble(id));
    }
    this.people();
    if (store.state.buildings.rasathane === undefined) this.addFog();

    this.marker = this.add.image(0, 0, 'marker').setScale(0.5).setOrigin(0.5, 1).setDepth(5000);
    this.refresh();
    this.controls();
    this.time.addEvent({ delay: 5000, loop: true, callback: () => this.refresh() });
    this.scale.on('resize', () => this.fit(false));
    this.fit(true);
  }

  private place(target: CityTarget, art: ArtId): Phaser.GameObjects.Image {
    const [x, y] = PLACES[target as keyof typeof PLACES];
    const p = iso(x, y);
    const img = this.add.image(p.x, p.y, `b-${art}`).setOrigin(ORIGIN_X / ART_W, ORIGIN_Y / ART_H).setScale(0.5).setDepth(p.y);
    this.tappable(img, new Phaser.Geom.Rectangle(110, 220, 460, 440), () => this.onSelect(target));
    return img;
  }

  private tappable(o: Phaser.GameObjects.GameObject, area: Phaser.Geom.Rectangle, act: () => void): void {
    o.setInteractive({ hitArea: area, hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    o.on('pointerup', () => {
      if (this.dragged < 10 * DPR) act();
    });
  }

  private bubble(id: BuildingId): Phaser.GameObjects.Container {
    const [x, y] = PLACES[id];
    const p = iso(x, y);
    const top = p.y - (id === 'rasathane' ? 205 : 178);
    const bg = this.add.image(0, 0, 'bubble').setScale(0.5);
    const icon = this.add.image(0, -4, 'i-hazine').setScale(0.3);
    const box = this.add.container(p.x, top, [bg, icon]).setDepth(4000).setSize(64, 72).setVisible(false);
    this.tappable(box, new Phaser.Geom.Rectangle(0, 0, 64, 72), () => this.onSelect(id));
    this.tweens.add({ targets: box, y: top - 8, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return box;
  }

  private people(): void {
    const a = iso(...ALI_AT);
    const ali = this.add.image(a.x, a.y, 'p-ali').setOrigin(0.5, PERSON_ORIGIN_Y).setScale(0.68).setDepth(a.y);
    this.tappable(ali, new Phaser.Geom.Rectangle(0, 0, 96, 128), () => this.onSelect('ali'));
    this.tweens.add({ targets: ali, scaleY: 0.7, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    ROUTES.forEach((route, i) => {
      const pts = route.map(([x, y]) => iso(x, y)).map((p) => new Phaser.Math.Vector2(p.x, p.y));
      const curve = new Phaser.Curves.QuadraticBezier(pts[0], pts[1], pts[2]);
      const who = this.add.image(pts[0].x, pts[0].y, `p-${i}`).setOrigin(0.5, PERSON_ORIGIN_Y).setScale(0.5);
      const at = { t: 0 };
      this.tweens.add({
        targets: at, t: 1, duration: 9000 + i * 1300, delay: i * 1700, hold: 2500, repeatDelay: 2500, yoyo: true, repeat: -1,
        onUpdate: () => {
          const p = curve.getPoint(at.t);
          who.setPosition(p.x, p.y - Math.abs(Math.sin(at.t * 42)) * 2.5).setDepth(p.y);
        },
      });
    });
  }

  private water(): void {
    for (let i = 0; i < 46; i++) {
      const x = Phaser.Math.Between(-1500, 1500);
      const y = Phaser.Math.Between(-450, 1300);
      const w = this.add.image(x, y, 'wave').setDepth(-200).setAlpha(0);
      this.tweens.add({ targets: w, alpha: 0.5, x: x + 34, duration: 2600, delay: i * 130, yoyo: true, repeat: -1, repeatDelay: 900, ease: 'Sine.inOut' });
    }
  }

  private addFog(): void {
    const spots: [number, number][] = [[1, 1], [2.6, 0.8], [0.8, 2.8], [2.4, 2.4], [3.8, 1.8], [1.8, 3.9], [4.5, 0.7], [0.7, 4.7], [3.4, 3.4]];
    spots.forEach(([x, y], i) => {
      const p = iso(x, y, 46);
      const f = this.add.image(p.x, p.y, 'puff').setDepth(3000 + i).setScale(1.3 + (i % 3) * 0.16).setAlpha(0.94);
      this.tweens.add({ targets: f, x: p.x + (i % 2 ? 26 : -26), duration: 3600 + i * 260, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.fog.push(f);
    });
  }

  private controls(): void {
    const cam = this.cameras.main;
    this.input.addPointer(1);
    this.input.on('pointerdown', () => {
      this.dragged = 0;
      this.pinch = 0;
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const { pointer1: a, pointer2: b } = this.input;
      if (a.isDown && b.isDown) {
        const d = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
        if (this.pinch) this.zoomTo((cam.zoom * d) / this.pinch);
        this.pinch = d;
        this.dragged = 999;
      } else if (p.isDown) {
        const [dx, dy] = [p.x - p.prevPosition.x, p.y - p.prevPosition.y];
        this.dragged += Math.abs(dx) + Math.abs(dy);
        cam.scrollX -= dx / cam.zoom;
        cam.scrollY -= dy / cam.zoom;
        this.clamp();
      }
    });
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => this.zoomTo(cam.zoom * (dy > 0 ? 0.9 : 1.1)));
  }

  private zoomTo(z: number): void {
    this.cameras.main.setZoom(Phaser.Math.Clamp(z, this.minZoom, this.minZoom * 3));
    this.clamp();
  }

  /** Kamera merkezini adanın üstünde tutar. */
  private clamp(): void {
    const cam = this.cameras.main;
    const halfW = Math.max(0, 800 - cam.width / cam.zoom / 2);
    const halfH = Math.max(60, 500 - cam.height / cam.zoom / 2);
    cam.centerOn(
      Phaser.Math.Clamp(cam.scrollX + cam.width / 2, -halfW, halfW),
      Phaser.Math.Clamp(cam.scrollY + cam.height / 2, 330 - halfH, 330 + halfH),
    );
  }

  private fit(first: boolean): void {
    const cam = this.cameras.main;
    const [w, h] = [this.scale.width, this.scale.height];
    cam.setSize(w, h);
    this.minZoom = Math.min(w / 1600, h / 960);
    const comfortable = Math.max(this.minZoom, 0.56 * DPR);
    cam.setZoom(first ? comfortable : Math.max(this.minZoom, cam.zoom));
    if (first) this.focusTarget(0);
    else this.clamp();
  }

  private targetPoint(): { x: number; y: number } {
    const step = currentStep(store.state);
    const id = step === 'tevhit' || step === 'esma' ? 'kapi' : step === null ? 'konak' : 'rasathane';
    const [x, y] = PLACES[id];
    return iso(x, y);
  }

  focusTarget(duration = 700): void {
    const p = this.targetPoint();
    const cam = this.cameras.main;
    if (!duration) cam.centerOn(p.x, p.y);
    else cam.pan(p.x, p.y, duration, 'Sine.easeInOut', true, (_c, t) => t === 1 && this.clamp());
    if (!duration) this.clamp();
  }

  refresh(): void {
    const s = store.state;
    const now = Date.now();
    for (const id of BUILDING_IDS) {
      const got = pending(s, id, now);
      const r: Resource | undefined = RESOURCES.find((x) => got[x]);
      const box = this.bubbles.get(id)!;
      box.setVisible(!!r);
      if (r) (box.list[1] as Phaser.GameObjects.Image).setTexture(`i-${r}`);
    }
    const step = currentStep(s);
    this.marker.setVisible(step !== null);
    const p = this.targetPoint();
    const high = step === 'insa' ? 50 : step === 'tevhit' || step === 'esma' ? 165 : 262;
    if (this.marker.getData('home') !== p.x + high) {
      this.marker.setData('home', p.x + high).setPosition(p.x, p.y - high);
      this.tweens.killTweensOf(this.marker);
      this.tweens.add({ targets: this.marker, y: p.y - high - 16, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }

  /** Yeni kurulan binayı yerine koyar; Rasathane ise çöl sisini dağıtır. */
  raise(id: BuildingId): Promise<void> {
    const img = this.buildings.get(id)!;
    const [x, y] = PLACES[id];
    const p = iso(x, y);
    img.setTexture(`b-${id}`).setScale(0.5, 0.06);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const d = this.add.image(p.x, p.y, 'puff').setScale(0.16).setDepth(p.y + 1).setTint(0xf1dcae);
      this.tweens.add({ targets: d, x: p.x + Math.cos(a) * 130, y: p.y + Math.sin(a) * 65, alpha: 0, scale: 0.4, duration: 900, ease: 'Quad.out', onComplete: () => d.destroy() });
    }
    if (id === 'rasathane') {
      this.fog.forEach((f, i) => {
        this.tweens.killTweensOf(f);
        this.tweens.add({ targets: f, alpha: 0, y: f.y - 130, scale: 2.3, duration: 2000, delay: 500 + i * 110, onComplete: () => f.destroy() });
      });
      this.fog = [];
    }
    this.refresh();
    return new Promise((done) => {
      this.tweens.add({ targets: img, scaleY: 0.5, duration: 750, ease: 'Back.out', onComplete: () => done() });
    });
  }

  /** Ünite sonunda kapıdan yükselen altın ışık hüzmesi. */
  lightBeam(): Promise<void> {
    const p = iso(...PLACES.kapi);
    this.cameras.main.pan(p.x, p.y + 60, 900, 'Sine.easeInOut', true);
    const beam = this.add.image(p.x, p.y + 6, 'beam').setOrigin(0.5, 1).setDepth(4500).setScale(0.05, 2).setAlpha(0);
    this.tweens.add({ targets: beam, scaleX: 1.5, alpha: 1, duration: 1500, delay: 700, ease: 'Cubic.out' });
    for (let i = 0; i < 26; i++) {
      const g = this.add.image(p.x + Phaser.Math.Between(-60, 60), p.y, 'spark').setDepth(4600).setAlpha(0);
      this.tweens.add({ targets: g, y: p.y - Phaser.Math.Between(260, 620), alpha: { from: 1, to: 0 }, duration: 2200, delay: 900 + i * 90, onComplete: () => g.destroy() });
    }
    return new Promise((done) => {
      this.tweens.add({ targets: beam, alpha: 0, duration: 1200, delay: 3800, onComplete: () => { beam.destroy(); done(); } });
    });
  }
}
