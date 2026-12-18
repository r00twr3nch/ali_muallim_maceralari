import type { Kings } from './duel';
import type { Lock } from './lock';
import { freshState, parseAmounts, parseKervan, type Amounts, type State } from './state';

/** Hazır adlar: çocuklar gerçek adını yazmaz, uygunsuz ad da oluşmaz. */
export const CARAVANS = ['Yıldız', 'Pusula', 'Zeytin', 'Lale', 'Yunus', 'Anka', 'Çınar', 'Rüzgâr', 'Kandil', 'Turna', 'Bahar', 'Derya']
  .map((n) => `${n} Kervanı`);
export const MAX_KERVAN = CARAVANS.length;

/** Öğretmenin verdiği görev; ödül "Tamamlandı" denince verilir. */
export interface TeacherTask {
  id: string;
  text: string;
  reward: Amounts;
  /** Görevin verildiği kervanların adları. */
  to: string[];
  done: boolean;
}

/** Cihazdaki bütün kayıt: kervanlar ve sınıfa ait bilgiler. */
export interface Save {
  v: 2;
  kervanlar: State[];
  /** Oynayan kervanın sırası. */
  aktif: number;
  kings: Kings;
  ogretmen: Lock | null;
  yonetici: Lock | null;
  gorevler: TeacherTask[];
  temizlik: { day: string; score: number }[];
}

export const freshFile = (): Save => ({
  v: 2, kervanlar: [freshState()], aktif: 0, kings: {}, ogretmen: null, yonetici: null, gorevler: [], temizlik: [],
});

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isInt = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;

function parseKings(k: unknown): Kings {
  const out: Kings = {};
  if (isObject(k)) {
    for (const [name, x] of Object.entries(k)) {
      if (isObject(x) && isInt(x.now) && isInt(x.best)) out[name] = { now: x.now, best: Math.max(x.now, x.best) };
    }
  }
  return out;
}

function parseLock(l: unknown): Lock | null {
  if (!isObject(l) || typeof l.salt !== 'string' || typeof l.hash !== 'string') return null;
  return { salt: l.salt, hash: l.hash, fails: isInt(l.fails) ? l.fails : 0, until: Number.isFinite(l.until) ? (l.until as number) : 0 };
}

export function parseSaveFile(raw: string | null): Save {
  let d: unknown;
  try {
    d = JSON.parse(raw ?? '');
  } catch {
    return freshFile();
  }
  if (!isObject(d)) return freshFile();
  if (d.v === 1) {
    // Tek şehirli eski kayıt: düello kralları kervandan cihaza taşınır.
    const k = parseKervan({ ...d, name: CARAVANS[0] });
    return k ? { ...freshFile(), kervanlar: [k], kings: parseKings(isObject(d.duel) ? d.duel.kings : null) } : freshFile();
  }
  if (d.v !== 2 || !Array.isArray(d.kervanlar)) return freshFile();
  const kervanlar: State[] = [];
  for (const x of d.kervanlar) {
    const k = parseKervan(x);
    if (k && CARAVANS.includes(k.name) && !kervanlar.some((o) => o.name === k.name) && kervanlar.length < MAX_KERVAN) kervanlar.push(k);
  }
  if (!kervanlar.length) return freshFile();
  const names = kervanlar.map((k) => k.name);
  return {
    v: 2, kervanlar,
    aktif: isInt(d.aktif) && d.aktif < kervanlar.length ? d.aktif : 0,
    kings: parseKings(d.kings),
    ogretmen: parseLock(d.ogretmen),
    yonetici: parseLock(d.yonetici),
    gorevler: Array.isArray(d.gorevler)
      ? d.gorevler.filter((t) => isObject(t) && typeof t.id === 'string' && typeof t.text === 'string' && Array.isArray(t.to)).map((t) => ({
        id: t.id as string, text: t.text as string, reward: parseAmounts(t.reward),
        to: (t.to as unknown[]).filter((n): n is string => typeof n === 'string' && names.includes(n)), done: t.done === true,
      }))
      : [],
    temizlik: Array.isArray(d.temizlik)
      ? d.temizlik.filter((t) => isObject(t) && typeof t.day === 'string' && isInt(t.score) && t.score <= 100)
        .map((t) => ({ day: t.day as string, score: t.score as number }))
      : [],
  };
}

export const freeNames = (f: Save): string[] => CARAVANS.filter((n) => !f.kervanlar.some((k) => k.name === n));

export function addKervan(f: Save, name: string): Save | null {
  if (!freeNames(f).includes(name)) return null;
  return { ...f, kervanlar: [...f.kervanlar, freshState(name)] };
}

export function useKervan(f: Save, name: string): Save {
  const i = f.kervanlar.findIndex((k) => k.name === name);
  return i < 0 ? f : { ...f, aktif: i };
}

export function removeKervan(f: Save, name: string): Save {
  const i = f.kervanlar.findIndex((k) => k.name === name);
  if (i < 0) return f;
  const kervanlar = f.kervanlar.filter((_, k) => k !== i);
  if (!kervanlar.length) return { ...f, kervanlar: [freshState()], aktif: 0, gorevler: [] };
  const aktif = i === f.aktif ? 0 : f.aktif > i ? f.aktif - 1 : f.aktif;
  const gorevler = f.gorevler.map((t) => ({ ...t, to: t.to.filter((n) => n !== name) })).filter((t) => t.to.length);
  return { ...f, kervanlar, aktif, gorevler };
}

export function resetKervan(f: Save, name: string): Save {
  return { ...f, kervanlar: f.kervanlar.map((k) => (k.name === name ? freshState(name) : k)) };
}

/** Adı listedeki boş bir adla değiştirir; düello kralları ve görevler de yeni adı alır. */
export function renameKervan(f: Save, from: string, to: string): Save {
  if (!freeNames(f).includes(to) || !f.kervanlar.some((k) => k.name === from)) return f;
  const swap = (n: string) => (n === from ? to : n);
  const kings = Object.fromEntries(Object.entries(f.kings).map(([n, k]) => [swap(n), k]));
  return {
    ...f,
    kings,
    kervanlar: f.kervanlar.map((k) => (k.name === from ? { ...k, name: to } : k)),
    gorevler: f.gorevler.map((t) => ({ ...t, to: t.to.map(swap) })),
  };
}
