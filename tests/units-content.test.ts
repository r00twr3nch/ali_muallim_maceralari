import { describe, expect, it } from 'vitest';
import * as X from '../src/content/extras';
import * as U3 from '../src/content/unit3';
import * as U4 from '../src/content/unit4';
import * as U5 from '../src/content/unit5';
import { STEPS, type StepId } from '../src/core/state';

type Fill = { parts: string[]; blanks: string[]; others: string[] };
type Card = { text: string; bin: string };

const UPPER = /^[A-ZÇĞİÖŞÜÂÎÛ’' -]+$/;
const fills: [string, Fill][] = [
  ['kevser', U3.KEVSER], ['kureys', U4.KUREYS], ['usta', U5.USTA], ['ihlas', X.IHLAS],
];
const sorts: [string, Record<string, string>, Card[]][] = [
  ['ozellik', U3.OZELLIK_BINS, U3.OZELLIK_CARDS],
  ['ana-konu', U3.ANA_KONU_BINS, U3.ANA_KONU_CARDS],
  ['musa-isa', U4.MUSA_ISA_BINS, U4.MUSA_ISA_CARDS],
  ['ornekler', U5.ORNEKLER_BINS, U5.ORNEKLER_CARDS],
  ['namaz-cesit', X.NAMAZ_CESIT_BINS, X.NAMAZ_CESIT_CARDS],
];
const matches: [string, { name: string; meaning: string }[]][] = [
  ['elciler', U4.ELCILER], ['ibrahim', U4.IBRAHIM], ['kulliye', U5.KULLIYE], ['sanatlar', U5.SANATLAR],
];

describe('3.-5. ünite bulmaca verileri', () => {
  it.each(fills)('%s: boşluk doldurma parçaları boşluklarla uyumlu, sözcükler büyük harf', (_, f) => {
    expect(f.parts.length).toBe(f.blanks.length + 1);
    for (const w of [...f.blanks, ...f.others]) expect(w, w).toMatch(UPPER);
    for (const w of f.others) expect(f.blanks).not.toContain(w);
  });
  it('sabit boşluklar briefteki gibidir', () => {
    expect(U3.KEVSER.blanks).toEqual(['KEVSER', 'NAMAZ', 'KURBAN']);
    expect(U3.KEVSER.others).toHaveLength(3);
    expect(U4.KUREYS.blanks).toHaveLength(3);
    expect(U5.USTA.blanks).toEqual(['MİHRAP', 'MİNBER', 'MİNARE', 'KÜLLİYE']);
    expect(X.IHLAS.blanks).toEqual(['BİR', 'SAMED', 'DOĞURMAMIŞ', 'DENK']);
  });
  it.each(sorts)('%s: her kâsede en az 2 kart, kartlar bilinen kâselere gider', (_, bins, cards) => {
    for (const key of Object.keys(bins)) expect(cards.filter((c) => c.bin === key).length, key).toBeGreaterThanOrEqual(2);
    for (const c of cards) expect(Object.keys(bins)).toContain(c.bin);
    expect(new Set(cards.map((c) => c.text)).size).toBe(cards.length);
  });
  it('özellik kartları en az 8, ana konu dört kâse, farz/vacip/nafile üç kâse', () => {
    expect(U3.OZELLIK_CARDS.length).toBeGreaterThanOrEqual(8);
    expect(Object.keys(U3.ANA_KONU_BINS)).toHaveLength(4);
    expect(Object.keys(X.NAMAZ_CESIT_BINS)).toEqual(['farz', 'vacip', 'nafile']);
  });
  it.each(matches)('%s: eşleme adları ve anlamları benzersiz', (_, m) => {
    expect(new Set(m.map((p) => p.name)).size).toBe(m.length);
    expect(new Set(m.map((p) => p.meaning)).size).toBe(m.length);
  });
  it('eşleme sayıları', () => {
    expect(U4.ELCILER).toHaveLength(5);
    expect(U4.IBRAHIM).toHaveLength(4);
    expect(U5.KULLIYE).toHaveLength(6);
    expect(U5.SANATLAR).toHaveLength(6);
  });
  it('iç içe kutular dıştan içe üç öğe (cüz kutu değil); sayı kilitleri 114 ve 30', () => {
    expect(U3.IC_DUZEN).toEqual(['KUR’AN-I KERİM', 'SURE', 'AYET']);
    expect(U3.IC_DUZEN_LOCKS.map((l) => l.answer)).toEqual([114, 30]);
  });
  it('Hz. Nuh kıssası 5 adım, öğüt kartı parlar', () => {
    expect(U4.NUH).toHaveLength(5);
    expect(U4.NUH.some((s) => s.farz)).toBe(true);
    expect(new Set(U4.NUH.map((s) => s.card)).size).toBe(5);
  });
  it('ülülazm beş ad', () => {
    expect(U4.ULULAZM).toEqual(['NUH', 'İBRAHİM', 'MUSA', 'İSA', 'MUHAMMED']);
  });
  it('caminin içi ve dışı yer kimlikleri', () => {
    expect(U5.CAMI_IC.map((p) => p.id)).toEqual(['mihrap', 'minber', 'kursu', 'mahfil']);
    expect(U5.CAMI_DIS.map((p) => p.id)).toEqual(['minare', 'serefe', 'kubbe', 'sadirvan', 'soncemaat']);
  });
  it('her görevin dersi, iki ipucu ve bitiş metni var; hatırlatmalar bilinen görevlerdir', () => {
    const all = { ...U3, ...U4, ...U5, ...X } as Record<string, unknown>;
    const names = ['IC_DUZEN', 'OZELLIK', 'ANA_KONU', 'KEVSER', 'ELCILER', 'NUH', 'IBRAHIM', 'MUSA_ISA', 'ULULAZM', 'KUREYS',
      'KULLIYE', 'CAMI_IC', 'CAMI_DIS', 'SANATLAR', 'ORNEKLER', 'USTA', 'IHLAS', 'NAMAZ_CESIT'];
    for (const n of names) {
      expect((all[`${n}_LESSON`] as string[]).length, n).toBeGreaterThan(0);
      expect(all[`${n}_HINTS`] as string[], n).toHaveLength(2);
      expect((all[`${n}_DONE`] as string[]).length, n).toBeGreaterThan(0);
    }
    const ids = STEPS.map((s) => s.id);
    const reminders = [[U3.REMINDERS3, 3], [U4.REMINDERS4, 4], [U5.REMINDERS5, 5]] as const;
    for (const [r, unit] of reminders) {
      const want = STEPS.filter((s) => s.unit === unit && !s.extra).map((s) => s.id);
      expect(Object.keys(r).sort()).toEqual([...want].sort());
    }
    expect(Object.keys(X.REMINDERS_X).sort()).toEqual(['ihlas', 'namaz-cesit']);
    for (const k of Object.keys(X.REMINDERS_X)) expect(ids).toContain(k as StepId);
    for (const s of [U3.SUMMARY3, U4.SUMMARY4, U5.SUMMARY5]) expect(s.length).toBeGreaterThanOrEqual(3);
    for (const t of [U3.UNIT3_INTRO, U3.BUILT3, U3.UNIT3_OUTRO, U4.UNIT4_INTRO, U4.BUILT4, U4.UNIT4_OUTRO,
      U5.UNIT5_INTRO, U5.BUILT5, U5.UNIT5_OUTRO, U5.ALL_DONE5]) expect(t.length).toBeGreaterThan(0);
  });
});
