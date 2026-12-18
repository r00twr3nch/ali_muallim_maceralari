export type Resource = 'hazine' | 'bilgi' | 'iyilik';
export type Amounts = Partial<Record<Resource, number>>;
export type BuildingId = 'rasathane' | 'beytulhikme' | 'asevi' | 'atolye' | 'cami';
export type StepId =
  | 'insa' | 'yorunge' | 'ayet-rahman' | 'ayet-mulk' | 'ayet-nahl' | 'ayet-enam' | 'tevhit' | 'esma'
  | 'cami-insa' | 'sartlar' | 'abdest' | 'teyemmum' | 'cemaat' | 'hutbe' | 'saf' | 'tahiyyat';

export const RESOURCES: Resource[] = ['hazine', 'bilgi', 'iyilik'];
export const RESOURCE_NAMES: Record<Resource, string> = {
  hazine: 'Hazine',
  bilgi: 'Bilgi Puanı',
  iyilik: 'İyilik Enerjisi',
};

export interface BuildingInfo {
  name: string;
  cost: Amounts;
  perHour: Amounts;
  about: string;
}

export const BUILDINGS: Record<BuildingId, BuildingInfo> = {
  rasathane: {
    name: 'Rasathane',
    cost: { hazine: 200 },
    perHour: { bilgi: 5, iyilik: 5 },
    about: 'Gökyüzündeki ölçü ve düzeni buradan izleriz.',
  },
  beytulhikme: {
    name: 'Beytülhikme',
    cost: { hazine: 300 },
    perHour: { bilgi: 10 },
    about: 'Şehrin kütüphanesi. İnanç ve ibadet konuları burada araştırılır.',
  },
  asevi: {
    name: 'Aşevi ve Şifahane',
    cost: { hazine: 500 },
    perHour: { iyilik: 15 },
    about: 'Açı doyurur, hastayı iyileştirir. Yardımlaşmanın evidir.',
  },
  atolye: {
    name: 'Zanaat Atölyesi',
    cost: { bilgi: 200 },
    perHour: { hazine: 20 },
    about: 'Ustalar emek verir, helal kazanç şehri büyütür.',
  },
  cami: {
    name: 'Ulu Cami',
    cost: { hazine: 600 },
    perHour: { iyilik: 10, bilgi: 5 },
    about: 'Avlusunda Arınma Şadırvanı var. Namaz ve cemaat burada öğrenilir.',
  },
};
export const BUILDING_IDS = Object.keys(BUILDINGS) as BuildingId[];

export type Unit = 1 | 2;
export const UNIT_NAMES: Record<Unit, string> = { 1: '1. Ünite: Allah İnancı', 2: '2. Ünite: Namaz İbadeti' };

export const STEPS: { id: StepId; unit: Unit; title: string; reward: Amounts }[] = [
  { id: 'insa', unit: 1, title: 'Rasathane kur', reward: {} },
  { id: 'yorunge', unit: 1, title: 'Gezegenleri yörüngesine oturt', reward: { hazine: 150 } },
  { id: 'ayet-rahman', unit: 1, title: 'Ayet Avı: Güneş ve Ay', reward: { bilgi: 100 } },
  { id: 'ayet-mulk', unit: 1, title: 'Ayet Avı: Kusursuz gök', reward: { iyilik: 150 } },
  { id: 'ayet-nahl', unit: 1, title: 'Ayet Avı: Şifreli canlı', reward: { hazine: 100 } },
  { id: 'ayet-enam', unit: 1, title: 'Ayet Avı: Topraktaki sır', reward: { hazine: 100 } },
  { id: 'tevhit', unit: 1, title: 'Tevhit Mührü’nü tamamla', reward: { hazine: 200 } },
  { id: 'esma', unit: 1, title: 'Esma-i Hüsna Kilidi’ni aç', reward: { hazine: 1000 } },
  { id: 'cami-insa', unit: 2, title: 'Ulu Cami’yi kur', reward: {} },
  { id: 'sartlar', unit: 2, title: 'Namazın şartlarını eşle', reward: { bilgi: 100 } },
  { id: 'abdest', unit: 2, title: 'Abdest adımlarını sırala', reward: { hazine: 150 } },
  { id: 'teyemmum', unit: 2, title: 'Teyemmüm ve gusül kâseleri', reward: { iyilik: 100 } },
  { id: 'cemaat', unit: 2, title: 'Cemaat terazisini aç', reward: { hazine: 150 } },
  { id: 'hutbe', unit: 2, title: 'Minber bulmacasını çöz', reward: { bilgi: 100 } },
  { id: 'saf', unit: 2, title: 'Cemaat safını düzenle', reward: { iyilik: 150 } },
  { id: 'tahiyyat', unit: 2, title: 'Tahiyyat ve Miraç Mührü', reward: { hazine: 1000 } },
];
export const unitSteps = (u: Unit): StepId[] => STEPS.filter((s) => s.unit === u).map((s) => s.id);
export const unitDone = (s: State, u: Unit): boolean => unitSteps(u).every((id) => s.done.includes(id));

/** Ulu Cami, 1. Ünite bitince açılır. */
export const canBuild = (s: State, id: BuildingId): boolean => id !== 'cami' || s.done.includes('esma');

/** Bir cevap denemesini görevin istatistiğine yazar. */
export function recordAnswer(s: State, step: StepId, a: { right: boolean; hint: boolean }): State {
  const old = s.stats[step] ?? { right: 0, wrong: 0, hints: 0 };
  const stat = { right: old.right + (a.right ? 1 : 0), wrong: old.wrong + (a.right ? 0 : 1), hints: old.hints + (a.hint ? 1 : 0) };
  return { ...s, stats: { ...s.stats, [step]: stat } };
}

/** Bir görevde ilk denemeden doğru sayısı, yanlış sayısı ve alınan ipucu. */
export interface Stat {
  right: number;
  wrong: number;
  hints: number;
}
/** Öğretmenden ya da yöneticiden gelen, kervan açılınca duyurulacak haber. */
export interface Notice {
  text: string;
  reward: Amounts;
}

/** Bir kervanın şehri ve ilerlemesi. */
export interface State {
  v: 1;
  name: string;
  hazine: number;
  bilgi: number;
  iyilik: number;
  /** Bina → üretimin en son toplandığı an (ms). */
  buildings: Partial<Record<BuildingId, number>>;
  done: StepId[];
  introSeen: boolean;
  sound: boolean;
  duel: DuelRecord;
  stats: Partial<Record<StepId, Stat>>;
  titles: string[];
  inbox: Notice[];
  /** Son oynanan gün (YYYY-AA-GG). */
  played: string;
}

export interface DuelRecord {
  /** Ödül verilen gün (YYYY-AA-GG) ve o gün kazanılan ödül sayısı. */
  day: string;
  rewarded: number;
}

const HOUR = 3_600_000;
const MAX_HOURS = 24;

export const freshState = (name = 'Yıldız Kervanı'): State => ({
  v: 1, name, hazine: 250, bilgi: 0, iyilik: 0, buildings: {}, done: [], introSeen: false, sound: true,
  duel: { day: '', rewarded: 0 }, stats: {}, titles: [], inbox: [], played: '',
});

export const add = (s: State, a: Amounts, sign = 1): State => {
  const next = { ...s };
  for (const r of RESOURCES) next[r] += sign * (a[r] ?? 0);
  return next;
};

export const canAfford = (s: State, cost: Amounts): boolean => RESOURCES.every((r) => s[r] >= (cost[r] ?? 0));

export function completeStep(s: State, id: StepId): State {
  if (s.done.includes(id)) return s;
  const reward = STEPS.find((x) => x.id === id)!.reward;
  return { ...add(s, reward), done: [...s.done, id] };
}

export function build(s: State, id: BuildingId, now: number): State | null {
  const { cost } = BUILDINGS[id];
  if (s.buildings[id] !== undefined || !canAfford(s, cost) || !canBuild(s, id)) return null;
  const paid = add(s, cost, -1);
  const built = { ...paid, buildings: { ...paid.buildings, [id]: now } };
  if (id === 'rasathane') return completeStep(built, 'insa');
  return id === 'cami' ? completeStep(built, 'cami-insa') : built;
}

export function pending(s: State, id: BuildingId, now: number): Amounts {
  const since = s.buildings[id];
  if (since === undefined) return {};
  const hours = Math.min(MAX_HOURS, Math.max(0, (now - since) / HOUR));
  const out: Amounts = {};
  for (const r of RESOURCES) {
    // Küçük pay, 0.2 * 5 gibi işlemlerde kayan nokta yüzünden birim kaybını önler.
    const n = Math.floor((BUILDINGS[id].perHour[r] ?? 0) * hours + 1e-6);
    if (n > 0) out[r] = n;
  }
  return out;
}

export function collect(s: State, id: BuildingId, now: number): State {
  const got = pending(s, id, now);
  const r = RESOURCES.find((x) => got[x]);
  if (!r) return s;
  const since = Math.max(s.buildings[id]!, now - MAX_HOURS * HOUR);
  const used = (got[r]! / BUILDINGS[id].perHour[r]!) * HOUR;
  return { ...add(s, got), buildings: { ...s.buildings, [id]: since + used } };
}

export const currentStep = (s: State): StepId | null => STEPS.find((x) => !s.done.includes(x.id))?.id ?? null;

export function parseSave(raw: string | null): State {
  try {
    return parseKervan(JSON.parse(raw ?? '')) ?? freshState();
  } catch {
    return freshState();
  }
}

const count = (n: unknown): number => (Number.isInteger(n) && (n as number) >= 0 ? (n as number) : 0);
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

export function parseAmounts(a: unknown): Amounts {
  const out: Amounts = {};
  if (isObject(a)) for (const r of RESOURCES) if (Number.isFinite(a[r]) && (a[r] as number) > 0) out[r] = a[r] as number;
  return out;
}

/** Tek kervanın kaydını doğrular; okunamıyorsa null. Adı olmayan eski kayıt varsayılan adı alır. */
export function parseKervan(x: unknown): State | null {
  if (!isObject(x)) return null;
  const d = x as Partial<State>;
  if (d.v !== 1 || !isObject(d.buildings) || !Array.isArray(d.done)) return null;
  if (!RESOURCES.every((r) => Number.isFinite(d[r]) && d[r]! >= 0)) return null;
  const buildings: State['buildings'] = {};
  for (const id of BUILDING_IDS) if (Number.isFinite(d.buildings[id])) buildings[id] = d.buildings[id];
  const stats: State['stats'] = {};
  if (isObject(d.stats)) {
    for (const { id } of STEPS) {
      const s = d.stats[id];
      if (isObject(s)) stats[id] = { right: count(s.right), wrong: count(s.wrong), hints: count(s.hints) };
    }
  }
  const fresh = freshState(typeof d.name === 'string' ? d.name : undefined);
  return {
    ...fresh, hazine: d.hazine!, bilgi: d.bilgi!, iyilik: d.iyilik!, buildings,
    done: STEPS.map((s) => s.id).filter((id) => d.done!.includes(id)),
    introSeen: d.introSeen === true,
    sound: d.sound !== false,
    duel: isObject(d.duel) ? { day: typeof d.duel.day === 'string' ? d.duel.day : '', rewarded: count(d.duel.rewarded) } : fresh.duel,
    stats,
    titles: Array.isArray(d.titles) ? d.titles.filter((t): t is string => typeof t === 'string') : [],
    inbox: Array.isArray(d.inbox)
      ? d.inbox.filter((n) => isObject(n) && typeof n.text === 'string').map((n) => ({ text: n.text, reward: parseAmounts(n.reward) }))
      : [],
    played: typeof d.played === 'string' ? d.played : '',
  };
}
