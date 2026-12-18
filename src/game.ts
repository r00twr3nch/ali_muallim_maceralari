import { sound } from './audio/sound';
import {
  ARENA_LESSON, BUILT, ESMA_LESSON, INTRO, ORBIT_DONE, ORBIT_LESSON, OUTRO, REMINDERS, SKY_DONE, SKY_LESSON,
  TEVHIT_DONE, TEVHIT_LESSON, VERSES,
} from './content/story';
import {
  ABDEST, ABDEST_DONE, ABDEST_HINTS, ABDEST_LESSON, ALL_DONE2, BOZULUR, CAMI_BUILT, CEMAAT_DONE, CEMAAT_HINTS, CEMAAT_LESSON, CEMAAT_SOURCE,
  HUTBE, HUTBE_DONE, HUTBE_HINTS, HUTBE_LESSON, REMINDERS2, SAF_BINS, SAF_CARDS, SAF_DONE, SAF_HINTS, SAF_LESSON, SARTLAR, SARTLAR_DONE,
  SARTLAR_HINTS, SARTLAR_LESSON, TAHIYYAT, TAHIYYAT_HINTS, TAHIYYAT_LESSON, TEYEMMUM_BINS, TEYEMMUM_CARDS, TEYEMMUM_DONE, TEYEMMUM_HINTS,
  TEYEMMUM_LESSON, UNIT2_INTRO, UNIT2_OUTRO,
} from './content/unit2';
import type { Question } from './core/questions';
import { readInbox } from './core/school';
import { BUILDINGS, STEPS, build, collect, completeStep, currentStep, recordAnswer, type Amounts, type BuildingId, type StepId } from './core/state';
import { store } from './core/store';
import { CityScene, type CityTarget } from './scenes/CityScene';
import { OrbitScene, PLANETS } from './scenes/OrbitScene';
import { SKY_TARGETS, TelescopeScene } from './scenes/TelescopeScene';
import { DuelScene } from './scenes/DuelScene';
import { duel } from './ui/arena';
import { say } from './ui/dialog';
import { button, h, icon, setRecorder, ui, wait } from './ui/dom';
import { buildPanel, createHud, toast } from './ui/hud';
import { anagram, cipher, cracks, esma, quiz, tevhit } from './ui/puzzles';
import { fill, match, numberLock, order, sort } from './ui/puzzles2';
import type { Engine, Stage } from './world/engine';

export class GameFlow {
  private city: CityScene;
  private busy = false;
  private hud: ReturnType<typeof createHud>;

  constructor(private engine: Engine, private questions: Question[]) {
    this.city = new CityScene(engine);
    this.city.onSelect = (t) => {
      sound.tap();
      this.select(t);
    };
    this.hud = createHud({
      build: (id) => this.build(id), goToTask: () => this.goToTask(), duel: () => this.duel(), turn: (d) => this.city.turn(d),
    });
    engine.show(this.city);
  }

  /** Başka kervana geçerken bu akışı kapatır. */
  dispose(): void {
    this.city.dispose();
    this.hud.dispose();
  }

  async start(): Promise<void> {
    sound.unlock();
    sound.music('sehir');
    ui().append(this.hud.el);
    await this.run(async () => {
      await this.city.arrive();
      const { state, notices } = readInbox(store.state);
      store.set({ ...state, played: new Date().toLocaleDateString('sv') });
      if (!store.state.introSeen) {
        await this.city.meetAli();
        await say(INTRO);
        store.set({ ...store.state, introSeen: true });
      }
      // Öğretmenin ya da yöneticinin, bu kervan yokken verdiği ödüller.
      for (const n of notices) {
        toast(n.text, n.reward);
        await say([n.text]);
      }
      // 1. Ünite'yi bitirmiş ama camiyi henüz kurmamış kervana 2. Ünite'nin yolu gösterilir.
      const fresh = currentStep(store.state) === 'cami-insa';
      if (fresh) {
        await this.city.meetAli();
        await say(UNIT2_INTRO);
      }
      if (!store.state.introSeen || notices.length || fresh) this.city.focusTarget();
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
      sound.music('sehir');
      this.city.refresh();
    }
  }

  private select(t: CityTarget): void {
    if (this.busy) return;
    const step = currentStep(store.state);
    if (t === 'ali' || t === 'konak') {
      void this.run(async () => {
        if (t === 'ali') await this.city.meetAli();
        await say(step ? [REMINDERS[step] ?? REMINDERS2[step]!] : ALL_DONE2);
        if (t === 'ali') await this.city.wide();
      });
    } else if (t === 'kapi') {
      if (step === 'tevhit' || step === 'esma') this.goToTask();
      else if (store.state.done.includes('esma')) void this.run(() => say(step ? [REMINDERS2[step]!] : ALL_DONE2));
      else void this.run(() => say(['Bu kapı henüz açılmıyor evlat. Önce gökyüzündeki izleri bulmalısın.']));
    } else if (t === 'arena') {
      this.duel();
    } else if (store.state.buildings[t] === undefined) {
      buildPanel({ build: (id) => this.build(id) }, t);
    } else if (!this.collect(t)) {
      if (t === 'rasathane' && step && STEPS.find((s) => s.id === step)!.unit === 1 && step !== 'tevhit' && step !== 'esma') this.goToTask();
      else if (t === 'cami' && step && STEPS.find((s) => s.id === step)!.unit === 2) this.goToTask();
      else buildPanel({ build: () => {} }, t);
    }
  }

  private collect(id: BuildingId): boolean {
    const before = store.state;
    const after = collect(before, id, Date.now());
    if (after === before) return false;
    store.set(after);
    sound.coin();
    this.city.sparkle(id);
    const got: Amounts = { hazine: after.hazine - before.hazine, bilgi: after.bilgi - before.bilgi, iyilik: after.iyilik - before.iyilik };
    toast(BUILDINGS[id].name, got);
    this.city.refresh();
    return true;
  }

  private build(id: BuildingId): void {
    const next = build(store.state, id, Date.now());
    if (!next) return;
    store.set(next);
    void this.run(async () => {
      sound.raise();
      await this.city.raise(id);
      if (id === 'rasathane') await say(BUILT);
      else if (id === 'cami') await say(CAMI_BUILT);
      else toast(`${BUILDINGS[id].name} kuruldu!`);
    });
  }

  private goToTask(): void {
    const step = currentStep(store.state);
    if (step === 'insa') buildPanel({ build: (id) => this.build(id) }, 'rasathane');
    else if (step === 'cami-insa') buildPanel({ build: (id) => this.build(id) }, 'cami');
    else if (step === null) void this.run(() => say(ALL_DONE2));
    else void this.run(async () => {
      // Cevaplar, o an oynanan görevin istatistiğine yazılır (öğretmen tablosu için).
      setRecorder((right, hint) => {
        const now = currentStep(store.state);
        if (now) store.set(recordAnswer(store.state, now, { right, hint }));
      });
      try {
        await this.play(step);
      } finally {
        setRecorder(null);
      }
    });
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
        await say(UNIT2_INTRO);
        this.city.focusTarget();
      }
    } else if (STEPS.find((s) => s.id === step)!.unit === 2) await this.unit2(step);
    else await this.telescope();
  }

  /** 2. Ünite: bulmaca, ardından o göreve ait soru. Çıkılırsa görev yarım kalır. */
  private async unit2(step: StepId): Promise<void> {
    const solved = async (): Promise<boolean> => {
      switch (step) {
        case 'sartlar':
          await say(SARTLAR_LESSON);
          return match('Namazın Şartları', SARTLAR, SARTLAR_HINTS);
        case 'abdest':
          await say(ABDEST_LESSON);
          return order('Abdest Adımları', ABDEST, ABDEST_HINTS, 'Sıra doğru! Parlayan adımlar abdestin farzlarıdır.');
        case 'teyemmum':
          await say(TEYEMMUM_LESSON);
          return (await sort('Su mu, toprak mı?', TEYEMMUM_CARDS, TEYEMMUM_BINS, TEYEMMUM_HINTS))
            && fill('Teyemmüm ne zaman bozulur?', BOZULUR, ['Teyemmüm, su yokken yapılır.', 'Su bulununca artık abdest alınır.']);
        case 'cemaat':
          await say(CEMAAT_LESSON);
          return numberLock('Cemaat Terazisi', '27', CEMAAT_HINTS,
            h('p', 'question', 'Cemaatle kılınan namaz kaç derece daha faziletlidir?', h('small', 'source', ` (${CEMAAT_SOURCE})`)));
        case 'hutbe':
          await say(HUTBE_LESSON);
          return anagram(HUTBE.scrambled, HUTBE.answer, { title: 'Minberin Basamakları', question: HUTBE.question, hints: HUTBE_HINTS });
        case 'saf':
          await say(SAF_LESSON);
          return sort('Safta Duruş', SAF_CARDS, SAF_BINS, SAF_HINTS);
        case 'tahiyyat':
          await say(TAHIYYAT_LESSON);
          return fill('Miraç Mührü: Tahiyyat', TAHIYYAT, TAHIYYAT_HINTS);
        default:
          return false;
      }
    };
    if (!(await solved()) || !(await this.ask(step))) return;
    if (step === 'tahiyyat') {
      sound.win();
      await this.city.lightBeam('cami');
      this.finish(step);
      await say(UNIT2_OUTRO);
      return;
    }
    this.finish(step);
    const done = { sartlar: SARTLAR_DONE, abdest: ABDEST_DONE, teyemmum: TEYEMMUM_DONE, cemaat: CEMAAT_DONE, hutbe: HUTBE_DONE, saf: SAF_DONE }[step as string];
    if (done) await say(done);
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

  /** Ekranı karartıp sahneyi değiştirir. */
  private async cutTo(stage: Stage): Promise<void> {
    const veil = h('div', 'veil');
    document.body.append(veil);
    await wait(260);
    this.engine.show(stage);
    veil.classList.add('open');
    setTimeout(() => veil.remove(), 600);
  }

  /** Tam ekran bir sahne açar; "Şehre dön" düğmesi exit sözünü çözer. */
  private async stage<T extends Stage>(
    scene: T, title: string, play: (scene: T, panel: HTMLElement, exit: Promise<false>) => Promise<void>,
  ): Promise<void> {
    await this.cutTo(scene);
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
      await this.cutTo(this.city);
    }
  }

  private duel(): void {
    if (this.busy) return;
    if (!store.state.done.includes('insa')) {
      return void toast('Bilgelik Arenası sisin ardında. Önce Rasathane’yi kur.');
    }
    void this.run(() => this.stage(new DuelScene(this.engine), 'Bilgelik Arenası', async (scene, controls, exit) => {
      controls.remove();
      if (Object.keys(store.file.kings).length === 0) await say(ARENA_LESSON);
      await duel(scene, this.questions.filter((q) => q.step === 'duello'), exit);
    }));
  }

  private orbit(): Promise<void> {
    return this.stage(new OrbitScene(), 'Yörünge Düzenleyici', async (scene, controls, exit) => {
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
    return this.stage(new TelescopeScene(this.engine), 'Ayet Avı', async (scene, controls, exit) => {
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
