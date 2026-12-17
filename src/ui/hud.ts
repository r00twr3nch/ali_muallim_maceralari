import { CHILD, type IconName } from '../art/svg';
import { sound } from '../audio/sound';
import { SUMMARY } from '../content/story';
import {
  BUILDINGS, BUILDING_IDS, RESOURCES, RESOURCE_NAMES, STEPS, canAfford, currentStep, type Amounts, type BuildingId,
} from '../core/state';
import { store } from '../core/store';
import { picture } from '../world/portrait';
import { button, h, icon, panel, svg, ui } from './dom';

const IYILIK_FULL = 500;

export interface HudActions {
  build(id: BuildingId): void;
  goToTask(): void;
  duel(): void;
  turn(dir: 1 | -1): void;
}
type ShopActions = Pick<HudActions, 'build'>;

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

function soon(title: string, text: string): void {
  const p = panel(title);
  p.body.append(h('div', 'soon', icon('kilit'), h('strong', '', 'Yakında'), h('p', '', text)));
}

function summary(): void {
  const p = panel('Konu Özeti: Allah İnancı', 'wide');
  for (const s of SUMMARY) {
    p.body.append(h('section', 'topic', h('h3', '', s.title), h('ul', '', ...s.points.map((x) => h('li', '', x)))));
  }
}

function journal(): void {
  const p = panel('Görev Defteri');
  const now = currentStep(store.state);
  const list = h('ol', 'tasks');
  for (const s of STEPS) {
    const done = store.state.done.includes(s.id);
    const li = h('li', done ? 'done' : s.id === now ? 'now' : '',
      h('span', 'task-mark', done ? icon('tamam') : null), h('span', 'task-title', s.title), amounts(s.reward));
    if (done) li.querySelector('.task-title')!.append(h('span', 'sr', ' (tamamlandı)'));
    list.append(li);
  }
  p.body.append(list);
}

function map(): void {
  const p = panel('Harita');
  const finished = currentStep(store.state) === null;
  const units: [string, string, boolean][] = [
    ['1. Ünite: Allah İnancı', finished ? 'Tamamlandı' : `${store.state.done.length} / ${STEPS.length} görev`, true],
    ['2. Ünite: Namaz İbadeti', 'Yakında', false],
    ['3. Ünite: Adap ve Nezaket', 'Yakında', false],
  ];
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

export function createHud(actions: HudActions): { el: HTMLElement; refresh(): void } {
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
  const profile = h('div', 'profile', svg(CHILD, 'avatar'),
    h('div', '', h('span', 'profile-top', level, h('small', '', '5. Sınıf')), h('div', 'bar', bar)));

  const tab = (name: IconName, label: string, act: () => void) =>
    button('tab', act, icon(name), h('span', '', label));
  const tabs = h('nav', 'tabs',
    tab('ogretmen', 'Öğretmen', () => soon('Öğretmen', 'Öğretmenler buradan görev ve puan ekleyebilecek.')),
    tab('yonetici', 'Yönetici', () => soon('Okul Yöneticisi', 'Okul yöneticileri buradan sınıflara görev ve puan verebilecek.')),
    tab('ozet', 'Konu Özeti', summary),
    tab('etkinlik', 'Etkinlik', () => soon('Etkinlik', 'Sınıfça yapılan etkinlikler burada olacak.')),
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
      action('defter', 'Görevler', journal),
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
    level.textContent = `Seviye ${1 + Math.floor(s.done.length / 2)}`;
    bar.style.width = `${(s.done.length / STEPS.length) * 100}%`;
    const step = STEPS.find((x) => x.id === currentStep(s));
    taskLabel.textContent = step ? 'Sıradaki görev' : 'Tebrikler!';
    taskTitle.textContent = step?.title ?? '1. Ünite tamamlandı';
    soundButton.replaceChildren(icon(s.sound ? 'sesAcik' : 'sesKapali'));
    soundButton.setAttribute('aria-label', s.sound ? 'Sesi kapat' : 'Sesi aç');
    sound.setEnabled(s.sound);
  };
  store.subscribe(refresh);
  refresh();
  return { el, refresh };
}
