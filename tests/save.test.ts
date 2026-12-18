import { describe, expect, it } from 'vitest';
import { CARAVANS, MAX_KERVAN, addKervan, freeNames, freshFile, parseSaveFile, removeKervan, renameKervan, resetKervan, useKervan } from '../src/core/save';
import { freshState } from '../src/core/state';

const v1 = { v: 1, hazine: 900, bilgi: 40, iyilik: 7, buildings: { rasathane: 5 }, done: ['insa', 'yorunge'], introSeen: true, sound: false,
  duel: { day: 'g', rewarded: 2, kings: { 'Pusula Kervanı': { now: 1, best: 3 } } } };

describe('kayıt dosyası', () => {
  it('eski tek şehirli kayıt Yıldız Kervanı olarak taşınır', () => {
    const f = parseSaveFile(JSON.stringify(v1));
    expect(f.v).toBe(2);
    expect(f.kervanlar).toHaveLength(1);
    expect(f.kervanlar[0]).toMatchObject({ name: 'Yıldız Kervanı', hazine: 900, bilgi: 40, iyilik: 7, buildings: { rasathane: 5 },
      done: ['insa', 'yorunge'], introSeen: true, sound: false, duel: { day: 'g', rewarded: 2 } });
    expect(f.kings).toEqual({ 'Pusula Kervanı': { now: 1, best: 3 } });
    expect(f.aktif).toBe(0);
  });
  it('kayıt yoksa ya da okunamazsa tek taze kervanla açılır', () => {
    for (const raw of [null, '', '{bozuk', '[]', '{"v":2,"kervanlar":"x"}']) {
      const f = parseSaveFile(raw);
      expect(f.kervanlar.map((k) => k.name)).toEqual(['Yıldız Kervanı']);
      expect(f.kervanlar[0].hazine).toBe(freshState().hazine);
    }
  });
  it('bozuk kervan atılır, sağlamlar kalır', () => {
    const ok = { ...freshState('Lale Kervanı'), hazine: 77 };
    const f = parseSaveFile(JSON.stringify({ ...freshFile(), kervanlar: [{ name: 'Lale Kervanı', hazine: -5 }, ok, { ...ok, name: 'Uydurma' }], aktif: 9 }));
    expect(f.kervanlar.map((k) => [k.name, k.hazine])).toEqual([['Lale Kervanı', 77]]);
    expect(f.aktif).toBe(0);
  });
  it('v2 kayıt olduğu gibi geri okunur', () => {
    const f = addKervan(freshFile(), 'Lale Kervanı')!;
    expect(parseSaveFile(JSON.stringify(f))).toEqual(f);
  });
});

describe('kervanlar', () => {
  it('listeden ad alır, aynı ad ve listede olmayan ad reddedilir', () => {
    const f = addKervan(freshFile(), 'Lale Kervanı')!;
    expect(f.kervanlar.map((k) => k.name)).toEqual(['Yıldız Kervanı', 'Lale Kervanı']);
    expect(addKervan(f, 'Lale Kervanı')).toBeNull();
    expect(addKervan(f, 'Ahmet')).toBeNull();
    expect(freeNames(f)).not.toContain('Lale Kervanı');
  });
  it(`en fazla ${MAX_KERVAN} kervan olur`, () => {
    let f = freshFile();
    for (const n of CARAVANS.slice(1)) f = addKervan(f, n)!;
    expect(f.kervanlar).toHaveLength(MAX_KERVAN);
    expect(freeNames(f)).toEqual([]);
  });
  it('kervan seçilir; oynayan silinince ilk kervana geçilir', () => {
    let f = addKervan(addKervan(freshFile(), 'Lale Kervanı')!, 'Turna Kervanı')!;
    f = useKervan(f, 'Turna Kervanı');
    expect(f.aktif).toBe(2);
    f = removeKervan(f, 'Turna Kervanı');
    expect(f.kervanlar.map((k) => k.name)).toEqual(['Yıldız Kervanı', 'Lale Kervanı']);
    expect(f.aktif).toBe(0);
  });
  it('öndeki kervan silinince oynayan kervan değişmez', () => {
    let f = useKervan(addKervan(freshFile(), 'Lale Kervanı')!, 'Lale Kervanı');
    f = removeKervan(f, 'Yıldız Kervanı');
    expect(f.kervanlar[f.aktif].name).toBe('Lale Kervanı');
  });
  it('son kervan silinince cihaz kervansız kalmaz', () => {
    const f = removeKervan(useKervan(addKervan(freshFile(), 'Lale Kervanı')!, 'Lale Kervanı'), 'Yıldız Kervanı');
    const g = removeKervan(f, 'Lale Kervanı');
    expect(g.kervanlar.map((k) => k.name)).toEqual(['Yıldız Kervanı']);
    expect(g.kervanlar[0].hazine).toBe(freshState().hazine);
  });
  it('sıfırlanan kervan adını korur, ilerlemesini kaybeder', () => {
    let f = freshFile();
    f = { ...f, kervanlar: [{ ...f.kervanlar[0], hazine: 5000, done: ['insa'] }] };
    expect(resetKervan(f, 'Yıldız Kervanı').kervanlar[0]).toEqual(freshState('Yıldız Kervanı'));
  });
});

describe('renameKervan', () => {
  it('listedeki boş bir ada geçirir, görevlerdeki adı da değiştirir', () => {
    const f = { ...addKervan(freshFile(), 'Lale Kervanı')!, gorevler: [{ id: 'g', text: 'Kitap oku', reward: {}, to: ['Lale Kervanı'], done: false }] };
    const next = renameKervan(f, 'Lale Kervanı', 'Turna Kervanı');
    expect(next.kervanlar.map((k) => k.name)).toEqual(['Yıldız Kervanı', 'Turna Kervanı']);
    expect(next.gorevler[0].to).toEqual(['Turna Kervanı']);
  });

  it('dolu ya da listede olmayan ada geçirmez', () => {
    const f = addKervan(freshFile(), 'Lale Kervanı')!;
    expect(renameKervan(f, 'Lale Kervanı', 'Yıldız Kervanı')).toBe(f);
    expect(renameKervan(f, 'Lale Kervanı', 'Ayşe')).toBe(f);
  });
});
