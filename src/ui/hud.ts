import { CHILD, type IconName } from '../art/svg';
import { sound } from '../audio/sound';
import { SUMMARY } from '../content/story';
import { SUMMARY2 } from '../content/unit2';
import { SUMMARY3 } from '../content/unit3';
import { SUMMARY4 } from '../content/unit4';
import { SUMMARY5 } from '../content/unit5';
import {
  BUILDINGS, BUILDING_IDS, RESOURCES, RESOURCE_NAMES, STEPS, UNIT_NAMES, canAfford, canBuild, currentStep, optionalSteps, unitDone, unitSteps,
  type Amounts, type BuildingId, type State, type StepId, type Unit,
} from '../core/state';
import { store } from '../core/store';
import { picture } from '../world/portrait';
import { button, h, icon, panel, svg, ui } from './dom';
import { kervanMenu, level as levelOf } from './kervan';
import { activities, admin, teacher } from './school';

const IYILIK_FULL = 500;

export interface HudActions {
  build(id: BuildingId): void;
  goToTask(): void;
  duel(): void;
  turn(dir: 1 | -1): void;
  /** Görev Defteri’nden isteğe bağlı görevi oynatır. */
  play(step: StepId): void;
}
type ShopActions = Pick<HudActions, 'build'>;

const UNITS: Unit[] = [1, 2, 3, 4, 5];
const LOCKED = 'Önceki üniteyi bitirince açılır';
/** Ünite, bir önceki ünite bitince açılır. */
const unitOpen = (s: State, u: Unit) => u === 1 || unitDone(s, (u - 1) as Unit);

export const amounts = (a: Amounts, cls = 'amounts') =>
  h('span', cls, ...RESOURCES.filter((r) => a[r]).map((r) => {
    const el = h('span', 'amount', icon(r), String(a[r]));
    el.title = RESOURCE_NAMES[r];
    el.append(h('span', 'sr', ` ${RESOURCE_NAMES[r]}`));
    return el;
  }));

export function toast(title: string, reward: Amounts = {}): void {
  const t = h('div', 'toast', h('strong', '', title), RESOURCES.some((r) => reward[r]) ? amounts(reward) : null);
  t.setAttribute('role', 'status');
  ui().append(t);
  setTimeout(() => t.remove(), 3200);
}

function summary(): void {
  const p = panel('Konu Özeti', 'wide');
  for (const [unit, topics] of [[1, SUMMARY], [2, SUMMARY2], [3, SUMMARY3], [4, SUMMARY4], [5, SUMMARY5]] as const) {
    p.body.append(h('h3', 'unit-head', UNIT_NAMES[unit]));
    for (const s of topics) {
      p.body.append(h('section', 'topic', h('h4', '', s.title), h('ul', '', ...s.points.map((x) => h('li', '', x)))));
    }
  }
}

function journal(actions: Pick<HudActions, 'play'>): void {
  const p = panel('Görev Defteri');
  const now = currentStep(store.state);
  const optional = optionalSteps(store.state);
  const mine = store.file.gorevler.filter((t) => !t.done && t.to.includes(store.state.name));
  if (mine.length) {
    p.body.append(h('h3', 'unit-head', 'Öğretmen görevleri'), h('ol', 'tasks', ...mine.map((t) =>
      h('li', 'teacher', h('span', 'task-mark', icon('ogretmen')), h('span', 'task-title', t.text), amounts(t.reward)))),
    h('p', 'note', 'Görevi yaptığında öğretmenine söyle. O onaylayınca ödülün gelir.'));
  }
  // Bitmiş ünitelere sonradan eklenen görevler; uzun listenin altında kaybolmasın diye üstte.
  if (optional.length) {
    p.body.append(h('h3', 'unit-head', 'İsteğe bağlı'), h('ol', 'tasks', ...optional.map((id) => {
      const s = STEPS.find((x) => x.id === id)!;
      return h('li', 'optional', h('span', 'task-mark'), h('span', 'task-title', s.title), amounts(s.reward),
        button('btn gold', () => {
          p.close(true);
          actions.play(id);
        }, 'Oyna'));
    })), h('p', 'note', 'Bu görevler sonradan eklendi. İstersen oyna, ödülünü al.'));
  }
  for (const unit of UNITS) {
    if (!unitOpen(store.state, unit)) continue;
    const list = h('ol', 'tasks');
    // İsteğe bağlı kalan görev, ünitenin listesinde değil yukarıdaki bölümde görünür.
    for (const s of STEPS.filter((x) => x.unit === unit && !optional.includes(x.id))) {
      const done = store.state.done.includes(s.id);
      const li = h('li', done ? 'done' : s.id === now ? 'now' : '',
        h('span', 'task-mark', done ? icon('tamam') : null), h('span', 'task-title', s.title), amounts(s.reward));
      if (done) li.querySelector('.task-title')!.append(h('span', 'sr', ' (tamamlandı)'));
      list.append(li);
    }
    p.body.append(h('h3', 'unit-head', UNIT_NAMES[unit]), list);
  }
}

function map(): void {
  const p = panel('Harita');
  const state = (u: Unit) => {
    const done = unitSteps(u).filter((id) => store.state.done.includes(id)).length;
    return done === unitSteps(u).length ? 'Tamamlandı' : `${done} / ${unitSteps(u).length} görev`;
  };
  const units: [string, string, boolean][] = UNITS.map((u) => {
    const open = unitOpen(store.state, u);
    return [UNIT_NAMES[u], open ? state(u) : LOCKED, open];
  });
  p.body.append(h('ol', 'units', ...units.map(([name, note, open]) =>
    h('li', open ? 'open' : '', icon(open ? 'harita' : 'kilit'), h('strong', '', name), h('span', '', note)))));
}

export function buildPanel(actions: ShopActions, only?: BuildingId): void {
  const p = panel(only ? BUILDINGS[only].name : 'İnşa Et', only ? '' : 'wide');
  const grid = h('div', only ? 'shop one' : 'shop');
  for (const id of only ? [only] : BUILDING_IDS) {
    const b = BUILDINGS[id];
    const art = picture(id, 'shop-art');
    const built = store.state.buildings[id] !== undefined;
    const ok = canAfford(store.state, b.cost);
    let action: HTMLElement;
    if (built) action = h('p', 'owned', icon('tamam'), 'Kuruldu');
    else if (!canBuild(store.state, id)) action = h('p', 'owned locked', icon('kilit'), LOCKED);
    else {
      const go = button('btn gold', () => {
        p.close(true);
        actions.build(id);
      }, ok ? 'Kur' : 'Yetersiz', amounts(b.cost));
      go.disabled = !ok;
      action = go;
    }
    grid.append(h('article', 'shop-item', art, h('h3', '', b.name), h('p', '', b.about),
      h('p', 'rate', 'Saatte ', amounts(b.perHour)), action));
  }
  p.body.append(grid);
}

export function createHud(actions: HudActions): { el: HTMLElement; refresh(): void; dispose(): void } {
  const counters = RESOURCES.map((r) => {
    const value = h('b', '', '0');
    const el = h('div', `counter ${r}`, icon(r), value, h('span', 'sr', RESOURCE_NAMES[r]));
    el.title = RESOURCE_NAMES[r];
    return { r, value, el, shown: store.state[r] };
  });
  const bar = h('i');
  const level = h('b');
  const soundButton = button('icon-button', () => {
    store.set({ ...store.state, sound: !store.state.sound });
  });
  const who = h('small');
  const badge = h('span', 'badge');
  const profile = button('profile', kervanMenu, svg(CHILD, 'avatar'),
    h('div', '', h('span', 'profile-top', level, who), h('div', 'bar', bar)), badge);
  profile.setAttribute('aria-label', 'Kervanlar');

  const tab = (name: IconName, label: string, act: () => void) =>
    button('tab', act, icon(name), h('span', '', label));
  const tabs = h('nav', 'tabs',
    tab('ogretmen', 'Öğretmen', () => void teacher()),
    tab('yonetici', 'Yönetici', () => void admin()),
    tab('ozet', 'Konu Özeti', summary),
    tab('etkinlik', 'Etkinlik', activities),
    tab('duello', 'Düello', () => actions.duel()));
  tabs.setAttribute('aria-label', 'Üst menü');

  const taskTitle = h('span');
  const taskLabel = h('small');
  const task = button('task', () => actions.goToTask(), taskLabel, taskTitle);
  const action = (name: IconName, label: string, act: () => void) =>
    button('action', act, icon(name), h('span', '', label));
  const spin = (dir: 1 | -1, name: IconName, label: string) => {
    const b = button('icon-button', () => actions.turn(dir), icon(name));
    b.setAttribute('aria-label', label);
    b.title = label;
    return b;
  };
  const el = h('div', 'hud',
    h('div', 'hud-top', profile, h('div', 'counters', ...counters.map((c) => c.el)), soundButton),
    tabs,
    h('div', 'spin', spin(1, 'solaCevir', 'Şehri sola çevir'), spin(-1, 'sagaCevir', 'Şehri sağa çevir')),
    h('div', 'hud-bottom', task, h('div', 'actions',
      action('insa', 'İnşa Et', () => buildPanel(actions)),
      action('defter', 'Görevler', () => journal(actions)),
      action('harita', 'Harita', map))));

  const refresh = () => {
    const s = store.state;
    for (const c of counters) {
      if (s[c.r] > c.shown) {
        c.el.classList.remove('bump');
        void c.el.offsetWidth;
        c.el.classList.add('bump');
      }
      c.shown = s[c.r];
      c.value.textContent = s[c.r].toLocaleString('tr');
    }
    el.style.setProperty('--iyilik', `${100 - Math.min(100, (s.iyilik / IYILIK_FULL) * 100)}%`);
    level.textContent = `Seviye ${levelOf(s)}`;
    who.textContent = s.name;
    badge.textContent = s.titles[0] ?? '';
    badge.hidden = !s.titles.length;
    // Çubuk, oynanan ünitenin ilerlemesini gösterir.
    const unit = UNITS.find((u) => !unitDone(s, u)) ?? 5;
    bar.style.width = `${(unitSteps(unit).filter((id) => s.done.includes(id)).length / unitSteps(unit).length) * 100}%`;
    const step = STEPS.find((x) => x.id === currentStep(s));
    taskLabel.textContent = step ? 'Sıradaki görev' : 'Tebrikler!';
    taskTitle.textContent = step?.title ?? 'Bütün üniteler tamamlandı';
    soundButton.replaceChildren(icon(s.sound ? 'sesAcik' : 'sesKapali'));
    soundButton.setAttribute('aria-label', s.sound ? 'Sesi kapat' : 'Sesi aç');
    sound.setEnabled(s.sound);
  };
  const stop = store.subscribe(refresh);
  refresh();
  return { el, refresh, dispose: () => { stop(); el.remove(); } };
}
