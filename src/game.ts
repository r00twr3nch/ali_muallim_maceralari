import * as Phaser from 'phaser';
import { sound } from './audio/sound';
import {
  ALL_DONE, BUILT, ESMA_LESSON, INTRO, ORBIT_DONE, ORBIT_LESSON, OUTRO, REMINDERS, SKY_DONE, SKY_LESSON,
  TEVHIT_DONE, TEVHIT_LESSON, VERSES,
} from './content/story';
import type { Question } from './core/questions';
import { BUILDINGS, STEPS, build, collect, completeStep, currentStep, type Amounts, type BuildingId, type StepId } from './core/state';
import { store } from './core/store';
import { CityScene, type CityTarget } from './scenes/CityScene';
import { OrbitScene, PLANETS } from './scenes/OrbitScene';
import { SKY_TARGETS, TelescopeScene } from './scenes/TelescopeScene';
import { say } from './ui/dialog';
import { button, h, icon, ui } from './ui/dom';
import { buildPanel, createHud, toast } from './ui/hud';
import { anagram, cipher, cracks, esma, quiz, tevhit } from './ui/puzzles';

export class GameFlow {
  private city: CityScene;
  private busy = false;
  private hud: ReturnType<typeof createHud>;

  constructor(private game: Phaser.Game, private questions: Question[]) {
    this.city = game.scene.getScene('city') as CityScene;
    this.city.onSelect = (t) => this.select(t);
    this.hud = createHud({ build: (id) => this.build(id), goToTask: () => this.goToTask() });
  }

  async start(): Promise<void> {
    sound.unlock();
    ui().append(this.hud.el);
    if (store.state.introSeen) return;
    await this.run(async () => {
      await say(INTRO);
      store.set({ ...store.state, introSeen: true });
      this.city.focusTarget();
    });
  }

  /** Aynı anda tek görev yürür; görev boyunca şehir düğmeleri gizlenir. */
  private async run(task: () => Promise<void>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.hud.el.inert = true;
    this.hud.el.classList.add('away');
    try {
      await task();
    } finally {
      this.busy = false;
      this.hud.el.inert = false;
      this.hud.el.classList.remove('away');
      sound.stopMusic();
      this.city.refresh();
    }
  }

  private select(t: CityTarget): void {
    if (this.busy) return;
    const step = currentStep(store.state);
    if (t === 'ali' || t === 'konak') {
      void this.run(() => say(step ? [REMINDERS[step]] : ALL_DONE));
    } else if (t === 'kapi') {
      if (step === 'tevhit' || step === 'esma') this.goToTask();
      else void this.run(() => say([step ? 'Bu kapı henüz açılmıyor evlat. Önce gökyüzündeki izleri bulmalısın.' : ALL_DONE[1]]));
    } else if (store.state.buildings[t] === undefined) {
      buildPanel({ build: (id) => this.build(id), goToTask: () => {} }, t);
    } else if (!this.collect(t)) {
      if (t === 'rasathane' && step && step !== 'tevhit' && step !== 'esma') this.goToTask();
      else buildPanel({ build: () => {}, goToTask: () => {} }, t);
    }
  }

  private collect(id: BuildingId): boolean {
    const before = store.state;
    const after = collect(before, id, Date.now());
    if (after === before) return false;
    store.set(after);
    sound.coin();
    const got: Amounts = { hazine: after.hazine - before.hazine, bilgi: after.bilgi - before.bilgi, iyilik: after.iyilik - before.iyilik };
    toast(BUILDINGS[id].name, got);
    this.city.refresh();
    return true;
  }

  private build(id: BuildingId): void {
    const next = build(store.state, id, Date.now());
    if (!next) return;
    store.set(next);
    sound.good();
    void this.run(async () => {
      await this.city.raise(id);
      if (id === 'rasathane') await say(BUILT);
      else toast(`${BUILDINGS[id].name} kuruldu!`);
    });
  }

  private goToTask(): void {
    const step = currentStep(store.state);
    if (step === 'insa') buildPanel({ build: (id) => this.build(id), goToTask: () => {} }, 'rasathane');
    else if (step === null) void this.run(() => say(ALL_DONE));
    else void this.run(() => this.play(step));
  }

  private async play(step: StepId): Promise<void> {
    if (step === 'yorunge') await this.orbit();
    else if (step === 'tevhit') {
      await say(TEVHIT_LESSON);
      if ((await tevhit()) && (await this.ask('tevhit'))) {
        this.finish('tevhit');
        await say(TEVHIT_DONE);
      }
    } else if (step === 'esma') {
      await say(ESMA_LESSON);
      if ((await esma()) && (await this.ask('esma'))) {
        sound.win();
        await this.city.lightBeam();
        this.finish('esma');
        await say(OUTRO);
      }
    } else await this.telescope();
  }

  private ask(step: StepId): Promise<boolean> {
    return quiz(this.questions.filter((q) => q.step === step));
  }

  private finish(step: StepId): void {
    const { title, reward } = STEPS.find((s) => s.id === step)!;
    store.set(completeStep(store.state, step));
    toast(title, reward);
    this.city.refresh();
  }

  /** Şehri uyutup tam ekran bir sahne açar; "Şehre dön" düğmesi exit sözünü çözer. */
  private async stage<T extends Phaser.Scene>(
    key: string, title: string, play: (scene: T, panel: HTMLElement, exit: Promise<false>) => Promise<void>,
  ): Promise<void> {
    const scenes = this.game.scene;
    scenes.sleep('city');
    scenes.start(key);
    const scene = scenes.getScene(key) as T;
    await new Promise<void>((r) => (scene.sys.isActive() ? r() : scene.events.once('create', () => r())));
    let leave!: (v: false) => void;
    const exit = new Promise<false>((r) => (leave = r));
    const controls = h('div', 'stage-controls');
    const back = button('btn dark', () => leave(false), icon('geri'), 'Şehre dön');
    const layer = h('div', 'stage', h('div', 'stage-top', back, h('h2', '', title)), controls);
    ui().append(layer);
    try {
      await play(scene, controls, exit);
    } finally {
      layer.remove();
      scenes.stop(key);
      scenes.wake('city');
    }
  }

  private orbit(): Promise<void> {
    return this.stage<OrbitScene>('orbit', 'Yörünge Düzenleyici', async (scene, controls, exit) => {
      controls.hidden = true;
      await say(ORBIT_LESSON);
      controls.hidden = false;

      const name = h('strong');
      const status = h('span', 'pull');
      status.setAttribute('role', 'status');
      const slider = h('input');
      Object.assign(slider, { type: 'range', min: '10', max: '100', value: '50' });
      slider.setAttribute('aria-label', 'Yerçekimi');
      slider.addEventListener('input', () => (scene.gravity = Number(slider.value)));
      const show = () => {
        const p = PLANETS[scene.active];
        if (p) name.textContent = `${p.name}  V=${p.v}`;
      };
      show();
      controls.append(h('div', 'orbit-head', name, status),
        h('label', 'slider', h('span', '', 'Az çekim'), slider, h('span', '', 'Çok çekim')));

      const TEXT = {
        az: 'Çekim az, gezegen uzaklaşıyor',
        cok: 'Çekim fazla, gezegen güneşe yaklaşıyor',
        tamam: 'Tam yerinde, böyle tut!',
      };
      scene.onPull = (p) => {
        if (status.textContent === TEXT[p]) return;
        status.textContent = TEXT[p];
        status.className = `pull ${p}`;
      };
      const solved = new Promise<true>((r) => {
        scene.onLock = (i) => {
          sound.good();
          if (i === PLANETS.length - 1) r(true);
          else show();
        };
      });
      if (!(await Promise.race([solved, exit]))) return;
      controls.hidden = true;
      await say(ORBIT_DONE);
      if (await this.ask('yorunge')) this.finish('yorunge');
    });
  }

  private telescope(): Promise<void> {
    return this.stage<TelescopeScene>('telescope', 'Ayet Avı', async (scene, controls, exit) => {
      controls.hidden = true;
      if (currentStep(store.state) === 'ayet-rahman') await say(SKY_LESSON);
      controls.hidden = false;
      const goal = h('strong');
      const here = h('span', 'coords');
      const way = h('span', 'way');
      controls.append(h('div', 'sky-head', goal, here), way);

      for (const target of SKY_TARGETS) {
        if (store.state.done.includes(target.step)) continue;
        goal.textContent = `Hedef  X ${target.x}, Y ${target.y}`;
        scene.onLook = (x, y) => {
          here.textContent = `Şu an  X ${x.toFixed(1)}, Y ${y.toFixed(1)}`.replaceAll('.', ',');
          const [dx, dy] = [target.x - x, target.y - y];
          const parts = [Math.abs(dy) > 0.4 && (dy > 0 ? 'yukarı' : 'aşağı'), Math.abs(dx) > 0.4 && (dx > 0 ? 'sağa' : 'sola')].filter(Boolean);
          const text = parts.length ? `Hedef biraz ${parts.join(' ve ')} doğru` : 'Buldun, böyle tut!';
          if (way.textContent !== text) way.textContent = text;
        };
        if ((await Promise.race([scene.find(target), exit])) === false) return;
        sound.good();
        if (!(await this.trace(target.step))) return;
        this.finish(target.step);
        await say([VERSES[target.step]!.after]);
      }
      await say(SKY_DONE);
    });
  }

  private async trace(step: StepId): Promise<boolean> {
    if (step === 'ayet-mulk' && !(await cracks())) return false;
    if (step === 'ayet-nahl' && !(await cipher('BSİ', 'ARI'))) return false;
    if (step === 'ayet-enam' && !(await anagram('MUHOT', 'TOHUM'))) return false;
    return this.ask(step);
  }
}
