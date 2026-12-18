import { sound } from '../audio/sound';
import { Attempt, button, h, icon, panel, wait } from './dom';
import { shuffled } from './puzzles';

// 2. Ünite bulmacaları. Her biri true (çözüldü) ya da false (çocuk çıktı) döndürür.
// Sözcük kartları sürüklenebilir ya da önce karta, sonra hedefe dokunulabilir.

export interface Placer {
  chip(text: string, cls?: string): HTMLButtonElement;
  target<T extends HTMLElement>(el: T): T;
}

/** Kartı hedefe taşıma: sürükle-bırak ya da dokun-dokun. drop false dönerse kart yerinde kalır. */
export function placer(drop: (chip: HTMLButtonElement, target: HTMLElement) => void): Placer {
  let selected: HTMLButtonElement | null = null;
  const select = (b: HTMLButtonElement | null) => {
    selected?.setAttribute('aria-pressed', 'false');
    selected = b;
    b?.setAttribute('aria-pressed', 'true');
  };
  return {
    chip(text, cls = 'word') {
      const b = button(cls, () => {}, text);
      b.setAttribute('aria-pressed', 'false');
      let from: [number, number] | null = null;
      let moved = false;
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
        const target = under?.closest<HTMLElement>('[data-target]');
        if (target) {
          select(null);
          drop(b, target);
        }
      };
      b.addEventListener('pointerup', end);
      b.addEventListener('pointercancel', end);
      b.addEventListener('click', () => {
        if (!moved) select(selected === b ? null : b);
        moved = false;
      });
      return b;
    },
    target(el) {
      el.dataset.target = '';
      el.addEventListener('click', () => {
        if (!selected) return;
        const b = selected;
        select(null);
        drop(b, el);
      });
      return el;
    },
  };
}

export const finish = (p: ReturnType<typeof panel>, el: HTMLElement, ms = 1500) => {
  el.classList.add('solved');
  void wait(ms).then(() => p.close(true));
};

/** Şartları anlamlarıyla eşleme. */
export function match(title: string, pairs: { name: string; meaning: string }[], hints: string[]): Promise<boolean> {
  const p = panel(title, 'wide');
  const a = new Attempt(hints);
  const board = h('div', 'pairs');
  let left = pairs.length;
  const put = placer((chip, target) => {
    if (target.classList.contains('filled')) return;
    if (target.dataset.answer !== chip.textContent) return a.miss(target);
    target.querySelector('.gap')!.textContent = chip.textContent;
    target.classList.add('filled');
    chip.remove();
    left--;
    if (left) return a.ok('Doğru eşleşme!');
    a.ok('Bütün şartlar yerinde!');
    finish(p, board);
  });
  for (const x of shuffled(pairs)) {
    const t = put.target(button('pair', () => {}, h('b', 'gap', '…'), h('span', '', x.meaning)));
    t.dataset.answer = x.name;
    t.setAttribute('aria-label', `${x.meaning}: boş`);
    board.append(t);
  }
  const bank = h('div', 'words', ...shuffled(pairs).map((x) => put.chip(x.name)));
  p.body.append(h('p', 'note', 'Şarta dokun, sonra anlamına dokun. İstersen sürükleyebilirsin.'), bank, board, a.el);
  return p.closed;
}

/** Adımları sıraya dizme. Doğru sıra bitince glow listesindeki kartlar parlar. */
export function order(title: string, steps: { card: string; text: string; farz: boolean }[], hints: string[], glowNote: string): Promise<boolean> {
  const p = panel(title, 'wide');
  const a = new Attempt(hints);
  const slots = h('ol', 'steps');
  const bank = h('div', 'step-bank');
  const placed: HTMLButtonElement[] = [];
  let locked = false;
  const draw = () => {
    slots.replaceChildren(...steps.map((_, i) => {
      const from = placed[i];
      const b = button('step-slot', () => {
        if (locked || !from) return;
        placed.splice(i, 1);
        from.disabled = false;
        draw();
      }, h('span', 'step-no', String(i + 1)), h('span', '', from?.dataset.text ?? ''));
      b.disabled = !from || locked;
      b.dataset.card = from?.dataset.card ?? '';
      if (from) b.setAttribute('aria-label', `${i + 1}. adım: ${from.dataset.text}. Geri almak için dokun.`);
      return h('li', '', b);
    }));
  };
  for (const s of shuffled(steps)) {
    const b = button('step-card', () => {
      if (locked) return;
      b.disabled = true;
      placed.push(b);
      sound.tap();
      draw();
      if (placed.length < steps.length) return;
      const wrong = placed.findIndex((x, i) => x.dataset.card !== steps[i].card);
      if (wrong < 0) {
        locked = true;
        draw();
        a.ok(glowNote);
        slots.querySelectorAll<HTMLElement>('.step-slot').forEach((el, i) => el.classList.toggle('farz', steps[i].farz));
        finish(p, slots, 3200);
        return;
      }
      a.miss(slots);
      // Doğru başlayan kısım kalır, gerisi kartlara döner.
      void wait(700).then(() => {
        placed.splice(wrong).forEach((x) => (x.disabled = false));
        draw();
      });
    }, s.text);
    b.dataset.card = s.card;
    b.dataset.text = s.text;
    bank.append(b);
  }
  draw();
  p.body.append(h('p', 'note', 'Adımlara sırayla dokun. Yanlış yerleştirdiğine dokunursan geri alırsın.'), slots, bank, a.el);
  return p.closed;
}

/** Kartları 2-4 kâseye ayırma. */
export function sort<K extends string>(title: string, cards: { text: string; bin: K }[], bins: Record<K, string>, hints: string[]): Promise<boolean> {
  const p = panel(title, 'wide');
  const a = new Attempt(hints);
  const keys = Object.keys(bins) as K[];
  let left = cards.length;
  const lists = new Map<K, HTMLElement>();
  const put = placer((chip, target) => {
    if (target.dataset.bin !== chip.dataset.bin) return a.miss(target);
    lists.get(target.dataset.bin as K)!.append(h('li', '', icon('tamam'), chip.textContent ?? ''));
    chip.remove();
    sound.tap();
    left--;
    if (left) return a.ok('Doğru kâse!');
    a.ok('Hepsi yerli yerinde!');
    finish(p, row);
  });
  const row = h('div', keys.length > 2 ? 'bins many' : 'bins', ...keys.map((k) => {
    const list = h('ul', '');
    lists.set(k, list);
    const t = put.target(button(`bin bin-${keys.indexOf(k)}`, () => {}, h('strong', '', bins[k]), list));
    t.dataset.bin = k;
    return t;
  }));
  row.style.setProperty('--n', String(keys.length));
  const bank = h('div', 'words cards', ...shuffled(cards).map((c) => {
    const b = put.chip(c.text, 'word card');
    b.dataset.bin = c.bin;
    return b;
  }));
  p.body.append(h('p', 'note', 'Karta dokun, sonra kâsesine dokun. İstersen sürükleyebilirsin.'), bank, row, a.el);
  return p.closed;
}

/** Rakamla açılan kilit. */
export function numberLock(title: string, answer: string, hints: string[], lesson: HTMLElement): Promise<boolean> {
  const p = panel(title);
  const a = new Attempt(hints);
  let typed = '';
  const boxes = [...answer].map(() => h('b', 'digit', ''));
  const shown = h('div', 'digits', ...boxes);
  const draw = () => boxes.forEach((b, i) => {
    b.textContent = typed[i] ?? '';
    b.classList.toggle('now', i === typed.length);
  });
  const press = (d: string) => {
    if (typed.length >= answer.length) return;
    typed += d;
    sound.tap();
    draw();
    if (typed.length < answer.length) return;
    if (typed === answer) {
      a.ok(`${answer}! Kilit açıldı.`);
      pad.querySelectorAll('button').forEach((b) => (b.disabled = true));
      finish(p, shown);
    } else {
      a.miss(shown);
      void wait(600).then(() => { typed = ''; draw(); });
    }
  };
  const pad = h('div', 'keypad', ...'1234567890'.split('').map((d) => button('key', () => press(d), d)),
    button('key wide', () => { typed = typed.slice(0, -1); draw(); }, 'Sil'));
  draw();
  p.body.append(lesson, shown, pad, a.el);
  return p.closed;
}

/** Metindeki boşlukları sözcük kartlarıyla doldurma. */
export function fill(title: string, t: { parts: string[]; blanks: string[]; others: string[] }, hints: string[], lead?: HTMLElement): Promise<boolean> {
  const p = panel(title, 'wide');
  const a = new Attempt(hints);
  let left = t.blanks.length;
  const put = placer((chip, target) => {
    if (target.classList.contains('filled')) return;
    if (target.dataset.answer !== chip.textContent) return a.miss(target);
    target.textContent = chip.textContent;
    target.classList.add('filled');
    target.setAttribute('aria-label', chip.textContent ?? '');
    chip.remove();
    left--;
    if (left) return a.ok('Doğru sözcük!');
    a.ok('Bütün boşluklar doldu!');
    bank.querySelectorAll('button').forEach((b) => (b.disabled = true));
    finish(p, text, 2200);
  });
  const text = h('p', 'fill-text');
  t.parts.forEach((part, i) => {
    text.append(part);
    if (i >= t.blanks.length) return;
    const gap = put.target(button('blank', () => {}, '……'));
    gap.dataset.answer = t.blanks[i];
    gap.setAttribute('aria-label', `${i + 1}. boşluk`);
    text.append(gap);
  });
  const bank = h('div', 'words', ...shuffled([...t.blanks, ...t.others]).map((w) => put.chip(w)));
  p.body.append(...(lead ? [lead] : []), text, h('p', 'note', 'Sözcüğe dokun, sonra boşluğa dokun.'), bank, a.el);
  return p.closed;
}
