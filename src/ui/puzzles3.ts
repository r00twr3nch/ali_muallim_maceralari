import { sound } from '../audio/sound';
import { Attempt, button, h, panel, svg, wait } from './dom';
import { letterBoard, shuffled } from './puzzles';
import { finish, placer } from './puzzles2';

// 3.-5. Ünite bulmacaları. Her biri true (çözüldü) ya da false (çocuk çıktı) döndürür.
// Kartlar sürüklenebilir ya da önce karta, sonra hedefe dokunulabilir.

const TAP_NOTE = 'Karta dokun, sonra yerine dokun. İstersen sürükleyebilirsin.';

/** İç içe çerçeveler: levels dıştan içe sıralıdır; her ad kendi çerçevesine konur. */
export function nest(title: string, levels: string[], hints: string[]): Promise<boolean> {
  const p = panel(title, 'wide');
  const a = new Attempt(hints);
  let left = levels.length;
  const put = placer((chip, frame) => {
    if (frame.classList.contains('filled')) return;
    if (frame.dataset.answer !== chip.textContent) return a.miss(frame);
    const tag = frame.querySelector<HTMLElement>(':scope > .nest-tag')!;
    tag.textContent = chip.textContent;
    tag.setAttribute('aria-label', chip.textContent ?? '');
    frame.classList.add('filled');
    chip.remove();
    sound.tap();
    left--;
    if (left) return a.ok('Doğru çerçeve!');
    a.ok('Hepsi iç içe yerleşti!');
    finish(p, outer, 2000);
  });
  // İçten dışa kurulur: her çerçeve bir içtekini sarar.
  let inner: HTMLElement | null = null;
  for (let i = levels.length - 1; i >= 0; i--) {
    const where = i === 0 ? 'en dıştaki' : i === levels.length - 1 ? 'en içteki' : 'ortadaki';
    const tag = button('nest-tag', () => {}, '…');
    tag.setAttribute('aria-label', `${where} çerçeve: boş`);
    const frame: HTMLDivElement = put.target(h('div', `nest-frame lv-${i % 4}`, tag, inner));
    frame.dataset.answer = levels[i];
    inner = frame;
  }
  const outer = inner!;
  const bank = h('div', 'words', ...shuffled(levels).map((l) => put.chip(l)));
  p.body.append(h('p', 'note', TAP_NOTE), bank, outer, a.el);
  return p.closed;
}

/** Çizimin üstündeki yerlere adları koyma. x ve y çizim kutusunun yüzdesidir. */
export function spot(title: string, drawing: string, spots: { id: string; label: string; x: number; y: number }[], hints: string[]): Promise<boolean> {
  const p = panel(title, 'wide');
  const a = new Attempt(hints);
  let left = spots.length;
  const put = placer((chip, pin) => {
    if (pin.classList.contains('filled')) return;
    if (pin.dataset.id !== chip.dataset.id) return a.miss(pin);
    pin.textContent = chip.textContent;
    pin.setAttribute('aria-label', chip.textContent ?? '');
    pin.classList.add('filled');
    chip.remove();
    sound.tap();
    left--;
    if (left) return a.ok('Doğru yer!');
    a.ok('Hepsi yerli yerinde!');
    finish(p, scene, 2000);
  });
  const scene = h('div', 'spot-scene', svg(drawing, 'spot-art'), ...spots.map((s, i) => {
    const pin = put.target(button('spot-pin', () => {}, '?'));
    pin.dataset.id = s.id;
    pin.style.left = `${s.x}%`;
    pin.style.top = `${s.y}%`;
    pin.setAttribute('aria-label', `${i + 1}. yer: boş`);
    return pin;
  }));
  const bank = h('div', 'words', ...shuffled(spots).map((s) => {
    const b = put.chip(s.label);
    b.dataset.id = s.id;
    return b;
  }));
  p.body.append(h('p', 'note', TAP_NOTE), bank, scene, a.el);
  return p.closed;
}

/** Harfleri karıştırır; sözcüğün kendisi çıkarsa yeniden dener. */
const scramble = (word: string) => {
  const letters = [...word];
  let out = word;
  for (let i = 0; i < 12 && out === word; i++) out = shuffled(letters).join('');
  return out;
};

/** Sırayla sözcük dizme. Her doğru sözcük bir ışığı yakar. */
export function words(title: string, list: string[], hints: string[]): Promise<boolean> {
  const p = panel(title);
  const a = new Attempt(hints);
  const lights = list.map((_, i) => {
    const l = h('li', 'light', h('i', ''), h('small', '', ''));
    l.setAttribute('aria-label', `${i + 1}. ışık: sönük`);
    return l;
  });
  const row = h('ol', 'lights', ...lights);
  const stage = h('div', 'word-stage');
  const show = (i: number) => {
    const word = list[i];
    lights.forEach((l, j) => l.classList.toggle('now', j === i));
    const { slots, bank } = letterBoard(scramble(word), word, a, () => {
      lights[i].classList.remove('now');
      lights[i].classList.add('on');
      lights[i].querySelector('small')!.textContent = word;
      lights[i].setAttribute('aria-label', `${i + 1}. ışık yandı: ${word}`);
      if (i + 1 < list.length) {
        a.ok(`${word}! ${i + 1}. ışık yandı.`);
        void wait(1100).then(() => show(i + 1));
        return;
      }
      a.ok('Bütün ışıklar yandı!');
      finish(p, row, 2000);
    });
    slots.classList.add('tight');
    bank.classList.add('tight');
    stage.replaceChildren(h('p', 'question', `${i + 1}. adı harflerden diz.`), slots, bank);
  };
  show(0);
  p.body.append(row, stage, a.el);
  return p.closed;
}
