import { sound } from '../audio/sound';
import { DUEL_LOST, DUEL_WON } from '../content/story';
import { REWARDS_PER_DAY, SECONDS, champion, crown, isOver, newDuel, playRound, settle, type Duel, type Reply, type Side } from '../core/duel';
import type { Question } from '../core/questions';
import { CARAVANS } from '../core/save';
import { RESOURCES } from '../core/state';
import { store } from '../core/store';
import type { DuelScene } from '../scenes/DuelScene';
import { say } from './dialog';
import { button, h, icon, panel, ui, wait } from './dom';
import { amounts } from './hud';
import { shuffled } from './puzzles';

const ROBOT = 'Gezgin Kervan';

interface Setup {
  names: [string, string];
  robot: boolean;
  rounds: 3 | 5;
}
let last: Setup = { names: ['', CARAVANS[1]], robot: true, rounds: 3 };

export async function duel(scene: DuelScene, pool: Question[], exit: Promise<false>): Promise<void> {
  let deck: Question[] = [];
  for (;;) {
    const setup = await choose();
    if (!setup) return;
    last = setup;
    if (deck.length < setup.rounds) deck = shuffled(pool);
    const questions = deck.splice(0, setup.rounds);
    sound.music('duello');
    scene.reset();
    if (!(await match(scene, setup, questions, exit))) return;
  }
}

function choose(): Promise<Setup | null> {
  const p = panel('Bilgelik Arenası', 'wide');
  // Soldaki taraf her zaman oynayan kervandır.
  const s: Setup = { ...last, names: [store.state.name, last.names[1] === store.state.name ? CARAVANS.find((n) => n !== store.state.name)! : last.names[1]] };
  const pick = (side: Side, label: string) => {
    const name = h('strong');
    const step = (d: number) => () => {
      const other = s.names[1 - side];
      let i = CARAVANS.indexOf(s.names[side]);
      do i = (i + d + CARAVANS.length) % CARAVANS.length; while (CARAVANS[i] === other);
      s.names[side] = CARAVANS[i];
      draw();
    };
    const arrow = (d: number, cls: string, text: string) => {
      const b = button(`icon-button ${cls}`, step(d), icon('geri'));
      b.setAttribute('aria-label', text);
      return b;
    };
    const el = h('div', `caravan side-${side}`, h('small', '', label), h('div', 'caravan-row', arrow(-1, '', `${label}: önceki ad`), name, arrow(1, 'flip', `${label}: sonraki ad`)));
    return { el, name };
  };
  const choice = (group: string, items: [label: string, note: string, on: () => boolean, set: () => void][]) => {
    const els = items.map(([label, note, , set]) => button('choice', () => { set(); draw(); }, h('strong', '', label), note ? h('span', '', note) : null));
    const el = h('div', 'choices', ...els);
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', group);
    return { el, draw: () => items.forEach(([, , on], i) => els[i].setAttribute('aria-pressed', String(on()))) };
  };
  const mode = choice('Rakip', [
    ['Gezgin Kervan’a karşı', 'Rakibini bilgisayar yönetir.', () => s.robot, () => (s.robot = true)],
    ['Arkadaşınla', 'Aynı ekranda iki kişi oynarsınız.', () => !s.robot, () => (s.robot = false)],
  ]);
  const length = choice('Tur sayısı', [
    ['3 tur', '', () => s.rounds === 3, () => (s.rounds = 3)],
    ['5 tur', '', () => s.rounds === 5, () => (s.rounds = 5)],
  ]);
  const me = { el: h('div', 'caravan side-0', h('small', '', 'Senin kervanın'), h('div', 'caravan-row', h('strong', '', s.names[0]))), name: h('strong') };
  const you = pick(1, 'Rakibin kervanı');
  const draw = () => {
    mode.draw();
    length.draw();
    me.name.textContent = s.names[0];
    you.name.textContent = s.names[1];
    you.el.hidden = s.robot;
  };
  draw();
  const go = button('btn gold big', () => p.close(true), 'Düelloyu başlat');
  const list = kings();
  p.body.append(mode.el, h('div', 'caravans', me.el, you.el), length.el,
    h('p', 'note', `Her soruda ${SECONDS} saniyen var. Doğruyu önce bilen, rakibinin enerjisini azaltır.`), go, ...(list ? [list] : []),
    h('p', 'note', 'Okuldaki diğer kervanlarla internet üzerinden düello yakında açılacak.'));
  return p.closed.then((ok) => (ok ? { ...s, names: [s.names[0], s.robot ? ROBOT : s.names[1]] } : null));
}

export function kings(): HTMLElement | null {
  const list = Object.entries(store.file.kings).filter(([, k]) => k.best > 0).sort((a, b) => b[1].best - a[1].best).slice(0, 5);
  if (!list.length) return null;
  return h('section', 'kings', h('h3', '', 'Düello Kralları'), h('ol', '', ...list.map(([name, k]) =>
    h('li', '', h('strong', '', name), h('span', '', `üst üste ${k.best} galibiyet`)))));
}

/** Oyuncu yarıda çıkarsa false. */
async function match(scene: DuelScene, setup: Setup, questions: Question[], exit: Promise<false>): Promise<boolean> {
  const { names, robot } = setup;
  const bars = [h('i'), h('i')];
  const energy = [h('b'), h('b')];
  const clock = h('div', 'clock');
  const round = h('span');
  const head = (i: Side) => h('div', `duelist side-${i}`, h('strong', '', names[i]), h('div', 'energy', bars[i]), energy[i]);
  const text = h('p', 'duel-question');
  const note = h('p', 'duel-note');
  note.setAttribute('role', 'status');
  const pads = [h('div', 'pad side-0'), h('div', 'pad side-1')];
  const layer = h('div', `duel${robot ? ' solo' : ''}`,
    h('div', 'duel-head', head(0), h('div', 'duel-clock', clock, round), head(1)),
    h('div', 'duel-foot', h('div', 'duel-box', text, note), pads[0], pads[1]));
  ui().append(layer);

  let d: Duel = newDuel(setup.rounds);
  const draw = () => d.hp.forEach((hp, i) => {
    bars[i].style.width = `${(hp / d.full) * 100}%`;
    energy[i].textContent = `${Math.ceil(hp)} enerji`;
  });
  draw();

  let left = false;
  void exit.then(() => (left = true));
  try {
    while (!isOver(d) && !left) {
      const q = questions[d.round];
      round.textContent = `Tur ${d.round + 1} / ${d.rounds}`;
      text.textContent = q.text;
      note.textContent = '';
      const replies = await Promise.race([ask(q, pads, clock, robot), exit]);
      if (!replies) return false;
      const { next, winner, points } = playRound(d, replies);
      d = next;
      const told = replies.map((r, i) => (r.seconds === null ? `${names[i]} yetişemedi.` : r.right ? `${names[i]} ${comma(r.seconds)} saniyede bildi.` : `${names[i]} yanlış cevap verdi.`));
      note.textContent = `${told.join(' ')} ${winner === null ? 'Enerji değişmedi.' : `${names[winner]} ${comma(points[winner])} puanla turu aldı.`}`;
      if (winner === null) {
        sound.wrong();
        await Promise.race([wait(2600), exit]);
      } else {
        sound.light();
        await scene.strike(winner);
        draw();
        await Promise.race([wait(2600), exit]);
      }
    }
    if (left) return false;
  } finally {
    if (left) layer.remove();
  }

  const won = champion(d);
  scene.finish(won);
  const today = new Date().toLocaleDateString('sv');
  const { next, reward } = settle(store.state, won, today);
  store.set(next);
  store.setFile({ ...store.file, kings: crown(store.file.kings, names, won) });
  if (won === 0 || (won === 1 && !robot)) sound.win();
  await wait(1500);
  layer.remove();

  const p = panel(won === null ? 'Berabere!' : `Birinci: ${names[won]}`);
  p.body.append(h('p', 'question', `${names[0]} ${comma(d.score[0])} puan, ${names[1]} ${comma(d.score[1])} puan.`));
  const out = d.hp.findIndex((x) => x <= 0);
  if (won !== null) p.body.append(h('p', 'note', out >= 0 ? `${names[won]}, rakibinin enerjisini bitirdiği için kazandı.` : `Turlar bitti, puanı yüksek olan ${names[won]} kazandı.`));
  if (reward) p.body.append(h('div', 'prize', amounts(Object.fromEntries(RESOURCES.map((r) => [r, reward[r] ?? 0])))));
  else if (won === 0) p.body.append(h('p', 'note', `Bugünkü ${REWARDS_PER_DAY} ödülünü aldın. Yarın yeniden kazanabilirsin.`));
  const seen = new Set<Question>();
  p.body.append(h('section', 'review', h('h3', '', 'Doğru cevaplar'), ...questions.slice(0, d.round).filter((q) => !seen.has(q) && seen.add(q)).map((q) =>
    h('p', '', h('strong', '', q.options[q.answer]), ` ${q.explanation}`))));
  p.body.append(button('btn gold', () => p.close(true), 'Devam'));
  await p.closed;
  if (won !== null) await say(won === 0 || !robot ? DUEL_WON : DUEL_LOST);
  return true;
}

const comma = (n: number) => n.toFixed(1).replace('.', ',');

/** Soruyu iki tarafa sorar; ikisi de cevaplayınca ya da süre bitince çözülür. */
async function ask(q: Question, pads: HTMLElement[], clock: HTMLElement, robot: boolean): Promise<[Reply, Reply]> {
  const replies: [Reply, Reply] = [{ right: false, seconds: null }, { right: false, seconds: null }];
  const picked: (number | null)[] = [null, null];
  const start = performance.now();
  const passed = () => (performance.now() - start) / 1000;
  const plan = { at: 6 + Math.random() * 10, option: Math.random() < 0.6 ? q.answer : (q.answer + 1 + Math.floor(Math.random() * 2)) % 3 };
  const answer = (side: Side, k: number) => {
    if (picked[side] !== null) return;
    picked[side] = k;
    replies[side] = { right: k === q.answer, seconds: passed() };
    pads[side].classList.add('locked');
    sound.tap();
  };
  pads.forEach((pad, i) => {
    pad.className = `pad side-${i}`;
    if (i === 1 && robot) return pad.replaceChildren();
    pad.replaceChildren(...q.options.map((o, k) => {
      const b = button('option', () => answer(i as Side, k), h('span', 'option-key', 'ABC'[k]), h('span', '', o));
      // Akıllı tahtada iki çocuk aynı anda dokunabilir; tıklama olayı yalnız birini sayar.
      b.addEventListener('pointerdown', () => answer(i as Side, k));
      return b;
    }));
  });
  await new Promise<void>((done) => {
    const timer = setInterval(() => {
      const t = passed();
      if (robot && t >= plan.at) answer(1, plan.option);
      const rest = Math.max(0, SECONDS - t);
      clock.textContent = String(Math.ceil(rest));
      clock.style.setProperty('--rest', String(rest / SECONDS));
      clock.classList.toggle('hurry', rest <= 5);
      if ((picked[0] !== null && picked[1] !== null) || rest === 0 || !clock.isConnected) {
        clearInterval(timer);
        done();
      }
    }, 50);
  });
  pads.forEach((pad, i) => {
    pad.classList.add('locked', 'open');
    [...pad.children].forEach((b, k) => {
      if (k === q.answer) b.classList.add('right');
      else if (k === picked[i]) b.classList.add('missed');
    });
  });
  return replies;
}
