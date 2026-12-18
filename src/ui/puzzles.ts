import { sound } from '../audio/sound';
import {
  ESMA_CODE, ESMA_HINTS, ESMA_STONES, TEVHIT, TEVHIT_HINTS, VERSES,
} from '../content/story';
import type { Question } from '../core/questions';
import type { StepId } from '../core/state';
import { sameWord, shiftLetter } from '../core/turkish';
import { Attempt, button, h, icon, panel, wait } from './dom';

// Her bulmaca true (çözüldü) ya da false (çocuk çıktı) döndürür.

const verse = (step: StepId) => {
  const v = VERSES[step]!;
  return h('blockquote', 'verse', h('p', '', v.text), h('cite', '', v.source));
};

export function shuffled<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export async function quiz(questions: Question[]): Promise<boolean> {
  for (const [i, q] of questions.entries()) {
    const p = panel(questions.length > 1 ? `Soru ${i + 1} / ${questions.length}` : 'Ali Muallim soruyor');
    const a = new Attempt(q.hints);
    const list = h('div', 'options');
    q.options.forEach((option, k) => {
      const b = button('option', () => {
        if (k !== q.answer) {
          b.disabled = true;
          return a.miss(b);
        }
        b.classList.add('right');
        list.querySelectorAll('button').forEach((x) => (x.disabled = true));
        a.ok(q.explanation || 'Doğru!');
        const go = button('btn gold', () => p.close(true), 'Devam');
        p.body.append(go);
        go.focus();
      }, h('span', 'option-key', 'ABC'[k]), option);
      list.append(b);
    });
    p.body.append(h('p', 'question', q.text), list, a.el);
    if (!(await p.closed)) return false;
  }
  return true;
}

const CRACKS: [number, number][][] = [
  [[70, 90], [110, 120], [125, 165], [170, 185]],
  [[330, 80], [290, 115], [300, 150], [255, 175]],
  [[95, 310], [140, 290], [150, 250], [195, 240]],
  [[320, 300], [285, 270], [290, 235], [240, 225]],
];

/** Teleskop merceğindeki çatlakları parmakla onarma. */
export async function cracks(): Promise<boolean> {
  const p = panel(VERSES['ayet-mulk']!.title);
  const status = h('p', 'feedback', 'Gökte bir çatlak mı var? Parmağını çatlakların üzerinde gezdir.');
  status.setAttribute('role', 'status');
  const wrap = h('div', 'glass');
  wrap.innerHTML = `<svg viewBox="0 0 400 400" aria-label="Çatlak mercek">
    <defs><radialGradient id="gk" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#2b7f92"/><stop offset="1" stop-color="#0c2444"/></radialGradient></defs>
    <circle cx="200" cy="200" r="186" fill="url(#gk)" stroke="#e9b44c" stroke-width="14"/>
    ${Array.from({ length: 46 }, (_, i) => {
      const [t, r] = [i * 2.4, 22 * Math.sqrt(i * 1.35)];
      return `<circle cx="${200 + Math.cos(t) * r}" cy="${200 + Math.sin(t) * r}" r="${1.2 + (i % 4) * 0.7}" fill="#fff3cf" opacity=".85"/>`;
    }).join('')}<g class="cracks"></g></svg>`;
  const root = wrap.querySelector('svg')!;
  const group = root.querySelector('.cracks')!;
  const NS = 'http://www.w3.org/2000/svg';
  let left = CRACKS.length;

  type Piece = { x: number; y: number; line: SVGLineElement };
  const all: { pieces: Piece[]; g: SVGGElement }[] = [];
  const mend = (crack: (typeof all)[number], piece: Piece) => {
    if (!crack.pieces.includes(piece)) return;
    piece.line.remove();
    crack.pieces.splice(crack.pieces.indexOf(piece), 1);
    if (crack.pieces.length) return;
    crack.g.remove();
    left--;
    sound.coin();
    status.textContent = left ? `Güzel! ${left} çatlak kaldı.` : 'Mercek tertemiz. Gök kusursuz görünüyor!';
    if (!left) {
      status.className = 'feedback ok';
      sound.good();
      void wait(1500).then(() => p.close(true));
    }
  };
  for (const [i, pts] of CRACKS.entries()) {
    const g = document.createElementNS(NS, 'g');
    const crack = { pieces: [] as Piece[], g };
    for (let s = 0; s < pts.length - 1; s++) {
      for (let k = 0; k < 5; k++) {
        const at = (t: number, ax: 0 | 1) => pts[s][ax] + (pts[s + 1][ax] - pts[s][ax]) * t;
        const line = document.createElementNS(NS, 'line');
        const c = { x1: at(k / 5, 0), y1: at(k / 5, 1), x2: at((k + 1) / 5, 0), y2: at((k + 1) / 5, 1) };
        for (const [key, v] of Object.entries(c)) line.setAttribute(key, String(v));
        g.append(line);
        crack.pieces.push({ x: (c.x1 + c.x2) / 2, y: (c.y1 + c.y2) / 2, line });
      }
    }
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `${i + 1}. çatlağı onar`);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        [...crack.pieces].forEach((piece) => mend(crack, piece));
      }
    });
    group.append(g);
    all.push(crack);
  }

  let last: [number, number] | null = null;
  const rub = (e: PointerEvent) => {
    if (!last) return;
    const r = root.getBoundingClientRect();
    const to: [number, number] = [((e.clientX - r.left) / r.width) * 400, ((e.clientY - r.top) / r.height) * 400];
    const from = last;
    // Hızlı kaydırmada aradaki noktalar da sayılır.
    const n = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 10) || 1;
    for (let i = 0; i <= n; i++) {
      const [x, y] = [from[0] + ((to[0] - from[0]) * i) / n, from[1] + ((to[1] - from[1]) * i) / n];
      for (const c of all) for (const q of [...c.pieces]) if (Math.hypot(q.x - x, q.y - y) < 24) mend(c, q);
    }
    last = to;
  };
  root.addEventListener('pointerdown', (e) => {
    const r = root.getBoundingClientRect();
    root.setPointerCapture(e.pointerId);
    last = [((e.clientX - r.left) / r.width) * 400, ((e.clientY - r.top) / r.height) * 400];
    rub(e);
  });
  root.addEventListener('pointermove', rub);
  for (const ev of ['pointerup', 'pointercancel'] as const) root.addEventListener(ev, () => (last = null));

  p.body.append(verse('ayet-mulk'), wrap, status);
  return p.closed;
}

/** Her harfi Türk alfabesinde bir geri kaydırarak çözülen şifre. */
export function cipher(code: string, answer: string): Promise<boolean> {
  const p = panel(VERSES['ayet-nahl']!.title);
  const a = new Attempt([
    'Türk alfabesini içinden say: A, B, C, Ç, D... Her harfin bir öncekini bul.',
    'B’den önce A gelir. Sen de S’den ve İ’den önceki harfleri bul.',
  ]);
  const letters = [...code];
  const wheels = h('div', 'wheels');
  letters.forEach((start, i) => {
    const shown = h('span', 'wheel-letter', start);
    shown.setAttribute('aria-live', 'polite');
    const turn = (by: number) => {
      letters[i] = shiftLetter(letters[i], by);
      shown.textContent = letters[i];
      sound.tap();
    };
    const back = button('icon-button', () => turn(-1), icon('yukari'));
    back.setAttribute('aria-label', `${i + 1}. harf: bir geri`);
    const forward = button('icon-button', () => turn(1), icon('asagi'));
    forward.setAttribute('aria-label', `${i + 1}. harf: bir ileri`);
    wheels.append(h('div', 'wheel', h('small', '', start), back, shown, forward));
  });
  const check = button('btn gold', () => {
    if (!sameWord(letters.join(''), answer)) return a.miss(wheels);
    a.ok(`${answer}! Şifreyi çözdün.`);
    check.disabled = true;
    wheels.classList.add('solved');
    void wait(1300).then(() => p.close(true));
  }, 'Şifreyi dene');
  p.body.append(verse('ayet-nahl'), h('p', 'question', 'Ayette ev yapması ilham edilen canlı kim? Her harfi alfabede bir geri kaydır.'), wheels, check, a.el);
  return p.closed;
}

/**
 * Karışık harflerden sözcük dizme (anagram ve words kullanır). Harfe dokununca sıradaki boş yere geçer,
 * dolu yere dokununca geri döner. Yanlışta sallanır ve harfler geri döner; doğruda right çağrılır.
 */
export function letterBoard(scrambled: string, answer: string, a: Attempt, right: () => void): { slots: HTMLElement; bank: HTMLElement } {
  const slots = h('div', 'letters slots');
  const bank = h('div', 'letters');
  const picked: HTMLButtonElement[] = [];
  let done = false;
  const draw = () => {
    slots.replaceChildren(...[...answer].map((_, i) => {
      const from = picked[i];
      const b = button('letter', () => {
        if (done) return;
        picked.splice(i, 1);
        from.disabled = false;
        draw();
      }, from?.textContent ?? '');
      b.disabled = !from;
      b.setAttribute('aria-label', from ? `${from.textContent} harfini geri al` : 'Boş yer');
      return b;
    }));
  };
  for (const l of scrambled) {
    const b = button('letter', () => {
      b.disabled = true;
      picked.push(b);
      sound.tap();
      draw();
      if (picked.length < answer.length) return;
      if (sameWord(picked.map((x) => x.textContent).join(''), answer)) {
        done = true;
        slots.classList.add('solved');
        right();
      } else {
        a.miss(slots);
        void wait(700).then(() => {
          picked.splice(0).forEach((x) => (x.disabled = false));
          draw();
        });
      }
    }, l);
    bank.append(b);
  }
  draw();
  return { slots, bank };
}

/** Karışık harflerden sözcük kurma. */
interface AnagramText { title: string; question: string; hints: string[]; lead?: HTMLElement }

export function anagram(scrambled: string, answer: string, text?: AnagramText): Promise<boolean> {
  const t = text ?? {
    title: VERSES['ayet-enam']!.title, lead: verse('ayet-enam'), question: 'Harfleri sırala: Allah neyi yarıp filizlendirir?',
    hints: ['Toprağa ekilir, sulanır ve filizlenir.', 'T harfiyle başlar, M harfiyle biter.'],
  };
  const p = panel(t.title);
  const a = new Attempt(t.hints);
  const { slots, bank } = letterBoard(scrambled, answer, a, () => {
    a.ok(`${answer}! Doğru sözcüğü buldun.`);
    void wait(1300).then(() => p.close(true));
  });
  p.body.append(...(t.lead ? [t.lead] : []), h('p', 'question', t.question), slots, bank, a.el);
  return p.closed;
}

/** Sözcükler köşelere sürüklenir ya da önce sözcüğe, sonra köşeye dokunulur. */
export function tevhit(): Promise<boolean> {
  const p = panel('Tevhit Mührü', 'wide');
  const a = new Attempt(TEVHIT_HINTS);
  const seal = h('div', 'seal');
  const center = h('div', 'seal-center', h('strong', '', 'TEVHİT'), h('span', '', 'Allah birdir'));
  const bank = h('div', 'words');
  let selected: HTMLButtonElement | null = null;
  let left = TEVHIT.length;

  const select = (b: HTMLButtonElement | null) => {
    selected?.setAttribute('aria-pressed', 'false');
    selected = b;
    b?.setAttribute('aria-pressed', 'true');
  };
  const drop = (word: HTMLButtonElement, corner: HTMLElement) => {
    if (corner.classList.contains('filled')) return;
    select(null);
    if (corner.dataset.word !== word.textContent) return a.miss(corner);
    corner.querySelector('.gap')!.textContent = word.textContent;
    corner.classList.add('filled');
    word.remove();
    left--;
    if (left) return a.ok('Doğru yere oturdu!');
    a.ok('Mühür tamamlandı!');
    seal.classList.add('solved');
    void wait(1900).then(() => p.close(true));
  };

  for (const t of TEVHIT) {
    const corner = button('corner', () => selected && drop(selected, corner),
      h('span', '', t.before, ' ', h('b', 'gap', '........'), ' ', t.after));
    corner.dataset.word = t.word;
    seal.append(corner);
  }
  seal.append(center);

  for (const t of shuffled(TEVHIT)) {
    const b = button('word', () => {}, t.word);
    b.setAttribute('aria-pressed', 'false');
    let from: [number, number] | null = null;
    let moved = false;
    // Tarayıcının yazı seçip kendi sürüklemesini başlatmasını önler.
    for (const ev of ['mousedown', 'dragstart']) b.addEventListener(ev, (e) => e.preventDefault());
    b.addEventListener('pointerdown', (e) => {
      from = [e.clientX, e.clientY];
      moved = false;
      b.setPointerCapture(e.pointerId);
    });
    b.addEventListener('pointermove', (e) => {
      if (!from) return;
      const [dx, dy] = [e.clientX - from[0], e.clientY - from[1]];
      if (Math.hypot(dx, dy) > 8) moved = true;
      if (moved) {
        b.classList.add('dragging');
        b.style.translate = `${dx}px ${dy}px`;
      }
    });
    const end = (e: PointerEvent) => {
      if (!from) return;
      from = null;
      b.style.translate = '';
      const under = moved && e.type === 'pointerup' ? document.elementFromPoint(e.clientX, e.clientY) : null;
      b.classList.remove('dragging');
      const corner = under?.closest<HTMLElement>('.corner');
      if (corner) drop(b, corner);
    };
    b.addEventListener('pointerup', end);
    b.addEventListener('pointercancel', end);
    b.addEventListener('click', () => {
      if (!moved) select(selected === b ? null : b);
      moved = false;
    });
    bank.append(b);
  }
  p.body.append(seal, h('p', 'note', 'Sözcüğü köşeye sürükle ya da önce sözcüğe, sonra köşeye dokun.'), bank, a.el);
  return p.closed;
}

/** Anlamı verilen üç ismin taş numaraları kapının şifresidir. */
export function esma(): Promise<boolean> {
  const p = panel('Esma-i Hüsna Kilidi', 'wide');
  const a = new Attempt(ESMA_HINTS);
  let entered: number[] = [];
  let locked = false;
  const dials = ESMA_CODE.map((n) =>
    h('div', 'dial', h('b', '', '?'), h('span', '', `“${ESMA_STONES[n - 1].meaning}”`)));
  const row = h('div', 'dials', ...dials);
  const draw = () => dials.forEach((d, i) => {
    d.firstElementChild!.textContent = entered[i] ? String(entered[i]) : '?';
    d.classList.toggle('now', i === entered.length);
  });
  const stones = h('div', 'stones');
  ESMA_STONES.forEach((s, i) => {
    stones.append(button('stone', () => {
      if (locked) return;
      entered.push(i + 1);
      sound.tap();
      draw();
      if (entered.length < ESMA_CODE.length) return;
      locked = true;
      if (entered.every((n, k) => n === ESMA_CODE[k])) {
        row.classList.add('solved');
        a.ok('4 - 6 - 3. Kilit açıldı!');
        void wait(1700).then(() => p.close(true));
      } else {
        a.miss(row);
        void wait(800).then(() => {
          entered = [];
          locked = false;
          draw();
        });
      }
    }, h('b', '', String(i + 1)), h('span', '', s.name)));
  });
  const undo = button('btn quiet', () => {
    if (locked) return;
    entered.pop();
    draw();
  }, 'Sonuncuyu sil');
  draw();
  p.body.append(h('p', 'question', 'Her anlam için doğru ismin taşına dokun.'), row, stones, undo, a.el);
  return p.closed;
}
