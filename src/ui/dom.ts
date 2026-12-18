import { ICONS, type IconName } from '../art/svg';
import { hintFor } from '../core/hints';
import { sound } from '../audio/sound';

type Child = Node | string | null;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K, cls = '', ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  el.append(...children.filter((c): c is Node | string => c !== null));
  return el;
}

export function svg(markup: string, cls = ''): HTMLElement {
  const el = h('span', `svg ${cls}`.trim());
  el.innerHTML = markup;
  return el;
}
export const icon = (name: IconName, cls = '') => svg(ICONS[name], cls);

export function button(cls: string, act: () => void, ...children: Child[]): HTMLButtonElement {
  const b = h('button', cls, ...children);
  b.type = 'button';
  b.addEventListener('click', act);
  return b;
}

export const ui = (): HTMLElement => document.getElementById('ui')!;

export interface Panel {
  el: HTMLDialogElement;
  body: HTMLElement;
  /** Panel kapanınca çözülür; kullanıcı vazgeçtiyse false. */
  closed: Promise<boolean>;
  close(result?: boolean): void;
}

export function panel(title: string, cls = ''): Panel {
  const body = h('div', 'panel-body');
  const el = h('dialog', `panel ${cls}`.trim());
  const heading = h('h2', '', title);
  heading.id = `baslik-${Date.now()}`;
  heading.tabIndex = -1;
  heading.autofocus = true; // Açılışta kapatma düğmesi yerine başlık odaklanır.
  el.setAttribute('aria-labelledby', heading.id);
  let finish!: (ok: boolean) => void;
  const closed = new Promise<boolean>((r) => (finish = r));
  const close = (ok = false) => {
    if (!el.isConnected) return;
    el.close();
    el.remove();
    finish(ok);
  };
  const x = button('icon-button', () => close(), icon('kapat'));
  x.setAttribute('aria-label', 'Kapat');
  el.append(h('header', 'panel-head', heading, x), body);
  el.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  ui().append(el);
  el.showModal();
  return { el, body, closed, close };
}

/** Oynanan görevin cevaplarını kaydeden fonksiyon; görev dışında null. */
let recorder: ((right: boolean, hint: boolean) => void) | null = null;
export const setRecorder = (r: typeof recorder) => (recorder = r);

/** Bulmacalarda hata sayar; iki hatadan sonra ipucu gösterir. */
export class Attempt {
  readonly el = h('p', 'feedback');
  private mistakes = 0;
  private readonly start = performance.now();

  constructor(private hints: string[]) {
    this.el.setAttribute('role', 'status');
  }

  miss(shake: HTMLElement): void {
    this.mistakes++;
    sound.wrong();
    shake.classList.remove('shake');
    void shake.offsetWidth; // Animasyonu yeniden başlatır.
    shake.classList.add('shake');
    const hint = hintFor(this.mistakes, (performance.now() - this.start) / 1000, this.hints);
    this.el.className = hint ? 'feedback hint' : 'feedback';
    this.el.textContent = hint ? `Ali Muallim’den ipucu: ${hint}` : 'Olmadı, bir daha dene.';
    recorder?.(false, hint !== null);
  }

  ok(text: string): void {
    sound.good();
    this.el.className = 'feedback ok';
    this.el.textContent = text;
    recorder?.(true, false);
  }
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
