import { describe, expect, it } from 'vitest';
import { addKervan, freshFile, type Save } from '../src/core/save';
import { CLEAN_LIMIT, CLEAN_TITLE, MAX_POINTS, MAX_TEXT, cleaning, finishTask, givePoints, giveTask, readInbox } from '../src/core/school';
import { freshState } from '../src/core/state';

const twoKervan = (): Save => addKervan(freshFile(), 'Lale Kervanı')!;
const k = (f: Save, name: string) => f.kervanlar.find((x) => x.name === name)!;
const START = freshState().hazine;

describe('öğretmen görevleri', () => {
  it('görev verilir, ödül tamamlanınca bir kez gelir', () => {
    let f = giveTask(twoKervan(), 'Abdest sırasını tekrar et', { hazine: 50 }, ['Lale Kervanı'], 'g1');
    expect(f.gorevler).toEqual([{ id: 'g1', text: 'Abdest sırasını tekrar et', reward: { hazine: 50 }, to: ['Lale Kervanı'], done: false }]);
    expect(k(f, 'Lale Kervanı').hazine).toBe(START);
    f = finishTask(f, 'g1');
    expect(f.gorevler[0].done).toBe(true);
    expect(k(f, 'Lale Kervanı').hazine).toBe(START + 50);
    expect(k(f, 'Lale Kervanı').inbox).toHaveLength(1);
    expect(k(f, 'Yıldız Kervanı').hazine).toBe(START);
    expect(finishTask(f, 'g1')).toBe(f);
  });
  it(`metin ${MAX_TEXT} harfe, ödül ${MAX_POINTS} puana kırpılır; olmayan kervan atlanır`, () => {
    const f = giveTask(twoKervan(), `  ${'a'.repeat(100)}  `, { hazine: 600, bilgi: -4, iyilik: 2.6 }, ['Lale Kervanı', 'Yok Kervanı'], 'g');
    const t = f.gorevler[0];
    expect(t.text).toHaveLength(MAX_TEXT);
    expect(t.reward).toEqual({ hazine: MAX_POINTS, iyilik: 3 });
    expect(t.to).toEqual(['Lale Kervanı']);
  });
  it('boş metinli ya da alıcısız görev verilmez', () => {
    const f = twoKervan();
    expect(giveTask(f, '   ', { hazine: 5 }, ['Lale Kervanı'], 'g')).toBe(f);
    expect(giveTask(f, 'Oku', { hazine: 5 }, ['Yok'], 'g')).toBe(f);
  });
});

describe('puan verme', () => {
  it('seçilen kervanlara puan ve haber gider', () => {
    const f = givePoints(twoKervan(), ['Yıldız Kervanı', 'Lale Kervanı'], { bilgi: 30 }, 'Derse katılım');
    for (const n of ['Yıldız Kervanı', 'Lale Kervanı']) {
      expect(k(f, n).bilgi).toBe(30);
      expect(k(f, n).inbox).toEqual([{ text: 'Derse katılım', reward: { bilgi: 30 } }]);
    }
  });
  it('kervan açılınca haberler bir kez okunur', () => {
    const st = k(givePoints(twoKervan(), ['Lale Kervanı'], { bilgi: 30 }, 'Aferin'), 'Lale Kervanı');
    const { state, notices } = readInbox(st);
    expect(notices).toHaveLength(1);
    expect(state.inbox).toEqual([]);
    expect(state.bilgi).toBe(30);
  });
});

describe('temizlik seferberliği', () => {
  it(`${CLEAN_LIMIT} ve üstünde her kervan puan × 10 Hazine ve unvan alır`, () => {
    const r = cleaning(twoKervan(), CLEAN_LIMIT, 'g1')!;
    expect(r.rewarded).toBe(true);
    for (const x of r.file.kervanlar) {
      expect(x.hazine).toBe(START + CLEAN_LIMIT * 10);
      expect(x.titles).toEqual([CLEAN_TITLE]);
    }
    expect(r.file.temizlik).toEqual([{ day: 'g1', score: CLEAN_LIMIT }]);
    const again = cleaning(r.file, 100, 'g2')!;
    expect(again.file.kervanlar[0].titles).toEqual([CLEAN_TITLE]);
  });
  it(`${CLEAN_LIMIT - 1} ödülsüzdür ama tabloya yazılır`, () => {
    const r = cleaning(twoKervan(), CLEAN_LIMIT - 1, 'g1')!;
    expect(r.rewarded).toBe(false);
    expect(r.file.kervanlar.every((x) => x.hazine === START && !x.titles.length)).toBe(true);
    expect(r.file.temizlik).toHaveLength(1);
  });
  it('aynı gün ikinci puan girilmez; aralık dışı puan reddedilir', () => {
    const r = cleaning(twoKervan(), 90, 'g1')!;
    expect(cleaning(r.file, 95, 'g1')).toBeNull();
    for (const bad of [-1, 101, 50.5]) expect(cleaning(twoKervan(), bad, 'g1')).toBeNull();
  });
});
