import { describe, expect, it } from 'vitest';
import { ABDEST, SAF_CARDS, SARTLAR, TAHIYYAT, TEYEMMUM_CARDS } from '../src/content/unit2';
import { progress } from '../src/core/school';
import { STEPS, build, canBuild, completeStep, currentStep, freshState, recordAnswer, unitDone, unitSteps, type State } from '../src/core/state';

const unit1Done = (): State => {
  let s = { ...freshState(), hazine: 5000 };
  for (const id of unitSteps(1)) s = completeStep(s, id);
  return s;
};

describe('2. Ünite görevleri', () => {
  it('sıra ve ödüller tasarımdaki gibidir', () => {
    expect(STEPS.filter((s) => s.unit === 2).map((s) => [s.id, s.reward])).toEqual([
      ['cami-insa', {}], ['sartlar', { bilgi: 100 }], ['abdest', { hazine: 150 }], ['teyemmum', { iyilik: 100 }],
      ['cemaat', { hazine: 150 }], ['hutbe', { bilgi: 100 }], ['saf', { iyilik: 150 }], ['namaz-cesit', { iyilik: 100 }], ['tahiyyat', { hazine: 1000 }],
    ]);
    expect(unitSteps(1)).toHaveLength(8);
  });
  it('1. Ünite bitmeden Ulu Cami kurulamaz', () => {
    const s = { ...freshState(), hazine: 5000 };
    expect(canBuild(s, 'cami')).toBe(false);
    expect(build(s, 'cami', 0)).toBeNull();
    expect(canBuild(s, 'beytulhikme')).toBe(true);
  });
  it('1. Ünite bitince sıradaki görev Ulu Cami; kurulunca görev biter, 600 Hazine düşer', () => {
    const s = unit1Done();
    expect(unitDone(s, 1)).toBe(true);
    expect(currentStep(s)).toBe('cami-insa');
    const b = build(s, 'cami', 7)!;
    expect(b.hazine).toBe(s.hazine - 600);
    expect(b.done).toContain('cami-insa');
    expect(currentStep(b)).toBe('sartlar');
  });
});

describe('cevap kaydı ve ilerleme', () => {
  it('doğru, yanlış ve ipucu sayılır; zorlanılan görevler çıkar', () => {
    let s = freshState();
    s = recordAnswer(s, 'abdest', { right: false, hint: false });
    s = recordAnswer(s, 'abdest', { right: false, hint: true });
    s = recordAnswer(s, 'abdest', { right: true, hint: false });
    s = recordAnswer(s, 'yorunge', { right: true, hint: false });
    expect(s.stats.abdest).toEqual({ right: 1, wrong: 2, hints: 1 });
    s = completeStep(completeStep(s, 'insa'), 'cami-insa');
    expect(progress(s)).toEqual({ units: [1, 1, 0, 0, 0], right: 2, wrong: 2, hard: ['abdest'] });
  });
});

describe('2. Ünite içeriği', () => {
  it('namazın dışındaki 6 şart', () => {
    expect(SARTLAR.map((x) => x.name)).toEqual(['Hadesten taharet', 'Necasetten taharet', 'Setr-i avret', 'İstikbal-i kıble', 'Vakit', 'Niyet']);
  });
  it('abdestin 9 adımı ve 4 farzı', () => {
    expect(ABDEST).toHaveLength(9);
    expect(ABDEST.filter((x) => x.farz).map((x) => x.card)).toEqual(['Yüz', 'Kollar', 'Baş', 'Ayaklar']);
  });
  it('tahiyyat boşlukları sırasıyla', () => {
    expect(TAHIYYAT.blanks).toEqual(['ALLAH', 'KULLARININ', 'İLAH', 'ELÇİSİDİR']);
    expect(TAHIYYAT.parts).toHaveLength(5);
  });
  it('ayırma kartlarının iki tarafı da dolu', () => {
    for (const cards of [TEYEMMUM_CARDS, SAF_CARDS]) {
      expect(new Set(cards.map((c) => c.bin)).size).toBe(2);
    }
  });
});
