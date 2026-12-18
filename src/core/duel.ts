import { add, type Amounts, type State } from './state';

export const SECONDS = 20;
export const DUEL_REWARD: Amounts = { hazine: 200, iyilik: 50 };
/** Aynı düelloyu tekrarlayıp sınırsız hazine toplanmasın diye günlük sınır. */
export const REWARDS_PER_DAY = 3;

export type Side = 0 | 1;
/** seconds: cevap süresi; cevap verilmediyse null. */
export interface Reply {
  right: boolean;
  seconds: number | null;
}

/** Tur Puanı = Doğruluk (0 veya 1) × (20 − Cevap Süresi) */
export const roundScore = (r: Reply): number =>
  r.right && r.seconds !== null ? Math.max(0, SECONDS - r.seconds) : 0;

export interface Duel {
  rounds: 3 | 5;
  round: number;
  full: number;
  hp: [number, number];
  score: [number, number];
}

export const newDuel = (rounds: 3 | 5): Duel => {
  const full = rounds * 12;
  return { rounds, round: 0, full, hp: [full, full], score: [0, 0] };
};

/** Turu yalnızca daha hızlı ve doğru cevaplayan kazanır; rakibinin enerjisi onun puanı kadar azalır. */
export function playRound(d: Duel, replies: [Reply, Reply]): { next: Duel; winner: Side | null; points: [number, number] } {
  const points: [number, number] = [roundScore(replies[0]), roundScore(replies[1])];
  const winner: Side | null = points[0] === points[1] ? null : points[0] > points[1] ? 0 : 1;
  const hp: [number, number] = [...d.hp];
  if (winner !== null) hp[1 - winner] = Math.max(0, hp[1 - winner] - points[winner]);
  return { next: { ...d, round: d.round + 1, hp, score: [d.score[0] + points[0], d.score[1] + points[1]] }, winner, points };
}

export const isOver = (d: Duel): boolean => d.round >= d.rounds || d.hp.some((x) => x <= 0);

/** Enerjisi biten kaybeder; kimse tükenmediyse toplam puanı yüksek olan kazanır. Eşitlikte null. */
export function champion(d: Duel): Side | null {
  if (d.hp[1] <= 0) return 0;
  if (d.hp[0] <= 0) return 1;
  return d.score[0] === d.score[1] ? null : d.score[0] > d.score[1] ? 0 : 1;
}

/** Kervan adı → şu anki ve en uzun galibiyet serisi. Cihazdaki bütün kervanlar için tek liste. */
export type Kings = Record<string, { now: number; best: number }>;

/** Kazananın serisini uzatır, kaybedeninkini sıfırlar. */
export function crown(kings: Kings, names: [string, string], winner: Side | null): Kings {
  if (winner === null) return kings;
  const next = { ...kings };
  const won = next[names[winner]] ?? { now: 0, best: 0 };
  next[names[winner]] = { now: won.now + 1, best: Math.max(won.best, won.now + 1) };
  const lost = next[names[1 - winner]];
  if (lost) next[names[1 - winner]] = { ...lost, now: 0 };
  return next;
}

/** Kazanan şehrin sahibiyse (0) günlük sınır içinde ödül verir. */
export function settle(s: State, winner: Side | null, day: string): { next: State; reward: Amounts | null } {
  if (winner === null) return { next: s, reward: null };
  const today = s.duel.day === day ? s.duel.rewarded : 0;
  const paid = winner === 0 && today < REWARDS_PER_DAY;
  const next = { ...s, duel: { day, rewarded: today + (paid ? 1 : 0) } };
  return paid ? { next: add(next, DUEL_REWARD), reward: DUEL_REWARD } : { next, reward: null };
}
