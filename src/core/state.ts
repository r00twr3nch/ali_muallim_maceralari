export type Resource = 'hazine' | 'bilgi' | 'iyilik';
export type Amounts = Partial<Record<Resource, number>>;
export type BuildingId = 'rasathane' | 'beytulhikme' | 'asevi' | 'atolye';
export type StepId =
  | 'insa' | 'yorunge' | 'ayet-rahman' | 'ayet-mulk' | 'ayet-nahl' | 'ayet-enam' | 'tevhit' | 'esma';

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
};
export const BUILDING_IDS = Object.keys(BUILDINGS) as BuildingId[];

export const STEPS: { id: StepId; title: string; reward: Amounts }[] = [
  { id: 'insa', title: 'Rasathane kur', reward: {} },
  { id: 'yorunge', title: 'Gezegenleri yörüngesine oturt', reward: { hazine: 150 } },
  { id: 'ayet-rahman', title: 'Ayet Avı: Güneş ve Ay', reward: { bilgi: 100 } },
  { id: 'ayet-mulk', title: 'Ayet Avı: Kusursuz gök', reward: { iyilik: 150 } },
  { id: 'ayet-nahl', title: 'Ayet Avı: Şifreli canlı', reward: { hazine: 100 } },
  { id: 'ayet-enam', title: 'Ayet Avı: Topraktaki sır', reward: { hazine: 100 } },
  { id: 'tevhit', title: 'Tevhit Mührü’nü tamamla', reward: { hazine: 200 } },
  { id: 'esma', title: 'Esma-i Hüsna Kilidi’ni aç', reward: { hazine: 1000 } },
];

export interface State {
  v: 1;
  hazine: number;
  bilgi: number;
  iyilik: number;
  /** Bina → üretimin en son toplandığı an (ms). */
  buildings: Partial<Record<BuildingId, number>>;
  done: StepId[];
  introSeen: boolean;
  sound: boolean;
  duel: DuelRecord;
}

export interface DuelRecord {
  /** Ödül verilen gün (YYYY-AA-GG) ve o gün kazanılan ödül sayısı. */
  day: string;
  rewarded: number;
  /** Kervan adı → şu anki ve en uzun galibiyet serisi. */
  kings: Record<string, { now: number; best: number }>;
}

const HOUR = 3_600_000;
const MAX_HOURS = 24;

export const freshState = (): State => ({
  v: 1, hazine: 250, bilgi: 0, iyilik: 0, buildings: {}, done: [], introSeen: false, sound: true,
  duel: { day: '', rewarded: 0, kings: {} },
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
  if (s.buildings[id] !== undefined || !canAfford(s, cost)) return null;
  const paid = add(s, cost, -1);
  const built = { ...paid, buildings: { ...paid.buildings, [id]: now } };
  return id === 'rasathane' ? completeStep(built, 'insa') : built;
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
  const fresh = freshState();
  let d: Partial<State>;
  try {
    d = JSON.parse(raw ?? '');
  } catch {
    return fresh;
  }
  if (!d || d.v !== 1 || !d.buildings || typeof d.buildings !== 'object' || !Array.isArray(d.done)) return fresh;
  if (!RESOURCES.every((r) => Number.isFinite(d[r]) && d[r]! >= 0)) return fresh;
  const buildings: State['buildings'] = {};
  for (const id of BUILDING_IDS) if (Number.isFinite(d.buildings[id])) buildings[id] = d.buildings[id];
  return {
    v: 1, hazine: d.hazine!, bilgi: d.bilgi!, iyilik: d.iyilik!, buildings,
    done: STEPS.map((x) => x.id).filter((id) => d.done!.includes(id)),
    introSeen: d.introSeen === true,
    sound: d.sound !== false,
    duel: parseDuel(d.duel),
  };
}

function parseDuel(d: Partial<DuelRecord> | undefined): DuelRecord {
  const kings: DuelRecord['kings'] = {};
  for (const [name, k] of Object.entries(d?.kings ?? {})) {
    if (Number.isInteger(k?.now) && Number.isInteger(k?.best) && k.now >= 0) kings[name] = { now: k.now, best: Math.max(k.now, k.best) };
  }
  const rewarded = d?.rewarded;
  return { day: typeof d?.day === 'string' ? d.day : '', rewarded: Number.isInteger(rewarded) && rewarded! >= 0 ? rewarded! : 0, kings };
}
