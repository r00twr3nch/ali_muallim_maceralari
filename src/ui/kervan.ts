import { addKervan, freeNames, useKervan } from '../core/save';
import { STEPS, UNIT_NAMES, currentStep, unitSteps, type State } from '../core/state';
import { store } from '../core/store';
import { CHILD } from '../art/svg';
import { button, h, panel, svg } from './dom';

/** Kervan değişince sayfa yeniden açılır; seçim ekranı bir kez atlanır. */
const PICKED = 'ali-muallim-secildi';

export const level = (s: State) => 1 + Math.floor(s.done.length / 2);

/** Kervanın bulunduğu yer: "2. Ünite, 3 / 8 görev" ya da "Tamamladı". */
export function where(s: State): string {
  const step = STEPS.find((x) => x.id === currentStep(s));
  if (!step) return 'Bütün üniteleri tamamladı';
  const unit = unitSteps(step.unit); // Harita gibi: isteğe bağlı görevler sayılmaz.
  return `${UNIT_NAMES[step.unit]}, ${unit.filter((id) => s.done.includes(id)).length} / ${unit.length} görev`;
}

function card(s: State, act: () => void, label: string): HTMLElement {
  return button('kervan-card', act, svg(CHILD, 'avatar'),
    h('span', 'kervan-text', h('strong', '', s.name), h('small', '', `Seviye ${level(s)} · ${where(s)}`)),
    h('span', 'kervan-go', label));
}

function switchTo(name: string): void {
  store.setFile(useKervan(store.file, name));
  try {
    sessionStorage.setItem(PICKED, name);
  } catch {
    /* depolama kapalı: seçim ekranı yeniden çıkar */
  }
  location.reload();
}

/** Açılışta, cihazda birden çok kervan varsa kimin oynayacağını sorar. */
export async function chooseKervan(): Promise<void> {
  let picked: string | null = null;
  try {
    picked = sessionStorage.getItem(PICKED);
    sessionStorage.removeItem(PICKED);
  } catch {
    /* yok say */
  }
  if (store.file.kervanlar.length < 2 || picked === store.state.name) return;
  const p = panel('Hangi kervan oynuyor?', 'wide');
  p.body.append(h('div', 'kervan-list', ...store.file.kervanlar.map((k) => card(k, () => {
    store.setFile(useKervan(store.file, k.name));
    p.close(true);
  }, 'Oyna'))));
  if (!(await p.closed)) return; // Kapatılırsa son oynayan kervanla devam edilir.
}

/** Profil düğmesinden: kervan değiştirme ve yeni kervan. */
export function kervanMenu(): void {
  const p = panel('Kervanlar', 'wide');
  const others = store.file.kervanlar.filter((k) => k.name !== store.state.name);
  p.body.append(h('p', 'note', `Şu an ${store.state.name} oynuyor.`));
  if (others.length) p.body.append(h('div', 'kervan-list', ...others.map((k) => card(k, () => switchTo(k.name), 'Geç'))));
  const free = freeNames(store.file);
  if (free.length) {
    const names = h('div', 'name-list', ...free.map((n) => button('choice', () => {
      const next = addKervan(store.file, n);
      if (!next) return;
      store.setFile(next);
      switchTo(n);
    }, h('strong', '', n))));
    p.body.append(h('section', 'new-kervan', h('h3', '', 'Yeni kervan kur'),
      h('p', 'note', 'Kervanına bir ad seç. Gerçek adını yazmana gerek yok.'), names));
  } else {
    p.body.append(h('p', 'note', 'Bu cihazdaki kervan sayısı doldu. Öğretmenin eski bir kervanı silebilir.'));
  }
}
