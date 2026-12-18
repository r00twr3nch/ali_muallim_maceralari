import { describe, expect, it } from 'vitest';
import { build, collect, completeStep, currentStep, freshState, parseSave, pending, STEPS } from '../src/core/state';

const H = 3_600_000;

describe('bina', () => {
  it('Rasathane 200 Hazine düşürür ve inşa adımını bitirir', () => {
    const s = build(freshState(), 'rasathane', 0)!;
    expect(s.hazine).toBe(50);
    expect(s.done).toContain('insa');
    expect(currentStep(s)).toBe('yorunge');
  });
  it('para yetmezse veya bina varsa kurulmaz', () => {
    expect(build(freshState(), 'asevi', 0)).toBeNull();
    const s = build(freshState(), 'rasathane', 0)!;
    expect(build({ ...s, hazine: 999 }, 'rasathane', 0)).toBeNull();
  });
  it('Zanaat Atölyesi Bilgi ile kurulur', () => {
    const s = build({ ...freshState(), bilgi: 200 }, 'atolye', 0)!;
    expect(s.bilgi).toBe(0);
    expect(s.hazine).toBe(250);
  });
});

describe('üretim', () => {
  const s = build(freshState(), 'rasathane', 0)!;
  it('saatte 5 Bilgi ve 5 İyilik üretir', () => {
    expect(pending(s, 'rasathane', 2 * H)).toEqual({ bilgi: 10, iyilik: 10 });
  });
  it('24 saatle sınırlıdır, saat geri alınırsa eksiye düşmez', () => {
    expect(pending(s, 'rasathane', 99 * H)).toEqual({ bilgi: 120, iyilik: 120 });
    expect(pending(s, 'rasathane', -5 * H)).toEqual({});
  });
  it('toplama, tamamlanmamış birimin süresini kaybetmez', () => {
    const c = collect(s, 'rasathane', 0.3 * H);
    expect(c.bilgi).toBe(1);
    expect(pending(c, 'rasathane', 0.4 * H)).toEqual({ bilgi: 1, iyilik: 1 });
  });
});

describe('adımlar', () => {
  it('ödül yalnızca bir kez verilir', () => {
    const a = completeStep(freshState(), 'ayet-rahman');
    expect(a.bilgi).toBe(100);
    expect(completeStep(a, 'ayet-rahman')).toBe(a);
  });
  it('bütün üniteler bitince her biri +1000 Hazine yazar ve adım kalmaz', () => {
    const s = STEPS.reduce((x, step) => completeStep(x, step.id), freshState());
    expect(s.hazine).toBe(250 + 100 + 100 + 150 + 200 + 1000 + 150 + 150 + 1000 + (150 + 1000 + 150 + 1000 + 150 + 150 + 1000));
    expect(s.iyilik).toBe(150 + 100 + 150 + 100 + (100 + 150 + 100 + 100));
    expect(s.bilgi).toBe(100 + 100 + 100 + 100 + 5 * 100);
    expect(currentStep(s)).toBeNull();
  });
});

describe('kayıt', () => {
  it('geçerli kaydı geri yükler', () => {
    const s = build(freshState(), 'rasathane', 5)!;
    expect(parseSave(JSON.stringify(s))).toEqual(s);
  });
  it.each([null, '', '{', '[]', '{"v":1,"hazine":"x"}', '{"v":1,"hazine":-5,"bilgi":0,"iyilik":0,"buildings":null,"done":[]}'])(
    'bozuk kayıt %s yeni oyun açar',
    (raw) => expect(parseSave(raw)).toEqual(freshState()),
  );
  it('tanınmayan bina ve adımları atar', () => {
    const s = parseSave(JSON.stringify({ ...freshState(), buildings: { uzay: 1, asevi: 2 }, done: ['insa', 'yok'] }));
    expect(s.buildings).toEqual({ asevi: 2 });
    expect(s.done).toEqual(['insa']);
  });
});
