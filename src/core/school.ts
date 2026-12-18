import type { Save } from './save';
import { RESOURCES, STEPS, add, unitSteps, type Amounts, type Notice, type State, type StepId, type Unit } from './state';

// Öğretmen ve yönetici panellerinin kuralları. Hepsi cihazdaki kayıt üzerinde çalışır.

export const MAX_TEXT = 80;
export const MAX_POINTS = 500;
export const CLEAN_LIMIT = 85;
export const CLEAN_TITLE = 'Temizlik Muhafızı';

/** Ödülü tam sayıya yuvarlar, 1-500 aralığına sıkıştırır. */
export function clampReward(a: Amounts): Amounts {
  const out: Amounts = {};
  for (const r of RESOURCES) {
    const n = Math.round(a[r] ?? 0);
    if (n > 0) out[r] = Math.min(MAX_POINTS, n);
  }
  return out;
}

/** Adı verilen kervanlara ödül ve haber yazar. */
function send(f: Save, to: string[], notice: Notice, also: (k: State) => State = (k) => k): Save {
  return {
    ...f,
    kervanlar: f.kervanlar.map((k) => (to.includes(k.name) ? also({ ...add(k, notice.reward), inbox: [...k.inbox, notice] }) : k)),
  };
}

export function giveTask(f: Save, text: string, reward: Amounts, to: string[], id: string): Save {
  const clean = text.trim().slice(0, MAX_TEXT);
  const names = to.filter((n) => f.kervanlar.some((k) => k.name === n));
  if (!clean || !names.length) return f;
  return { ...f, gorevler: [...f.gorevler, { id, text: clean, reward: clampReward(reward), to: names, done: false }] };
}

export function finishTask(f: Save, id: string): Save {
  const t = f.gorevler.find((x) => x.id === id);
  if (!t || t.done) return f;
  const sent = send(f, t.to, { text: `Öğretmenin verdiği görevi tamamladın: ${t.text}`, reward: t.reward });
  return { ...sent, gorevler: f.gorevler.map((x) => (x.id === id ? { ...x, done: true } : x)) };
}

export function givePoints(f: Save, to: string[], reward: Amounts, reason: string): Save {
  return send(f, to, { text: reason.trim().slice(0, MAX_TEXT), reward: clampReward(reward) });
}

/** Günde bir temizlik puanı; 85 ve üstünde bütün kervanlar ödül ve unvan alır. Girilemezse null. */
export function cleaning(f: Save, score: number, day: string): { file: Save; rewarded: boolean } | null {
  if (!Number.isInteger(score) || score < 0 || score > 100 || f.temizlik.some((t) => t.day === day)) return null;
  const logged = { ...f, temizlik: [...f.temizlik, { day, score }] };
  if (score < CLEAN_LIMIT) return { file: logged, rewarded: false };
  const notice = { text: `Temizlik seferberliğinde sınıfın ${score} puan aldı. Artık bir ${CLEAN_TITLE}sın!`, reward: { hazine: score * 10 } };
  const file = send(logged, f.kervanlar.map((k) => k.name), notice,
    (k) => (k.titles.includes(CLEAN_TITLE) ? k : { ...k, titles: [...k.titles, CLEAN_TITLE] }));
  return { file, rewarded: true };
}

/** Öğretmen tablosu için: ünite başına biten görev, toplam doğru/yanlış, zorlanılan görevler. */
const UNITS: Unit[] = [1, 2, 3, 4, 5];

export function progress(s: State): { units: number[]; right: number; wrong: number; hard: StepId[] } {
  const done = (u: Unit) => unitSteps(u).filter((id) => s.done.includes(id)).length;
  let right = 0;
  let wrong = 0;
  const hard: StepId[] = [];
  for (const { id } of STEPS) {
    const st = s.stats[id];
    if (!st) continue;
    right += st.right;
    wrong += st.wrong;
    if (st.wrong >= 2 || st.hints > 0) hard.push(id);
  }
  return { units: UNITS.map(done), right, wrong, hard };
}

/** Kervan açılınca duyurulacak haberleri alır ve kutuyu boşaltır. Ödüller zaten verilmiştir. */
export function readInbox(s: State): { state: State; notices: Notice[] } {
  return s.inbox.length ? { state: { ...s, inbox: [] }, notices: s.inbox } : { state: s, notices: [] };
}
