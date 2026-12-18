import { describe, expect, it } from 'vitest';
import * as U4 from '../src/content/unit4';
import { progress } from '../src/core/school';
import { LESSONS } from '../src/lessons';
import { where } from '../src/ui/kervan';
import {
  BUILDINGS, STEPS, UNIT_BUILDING, UNIT_FINAL, build, canBuild, completeStep, currentStep, freshState, optionalSteps, unitDone, unitSteps,
  type State, type StepId, type Unit,
} from '../src/core/state';

const finish = (s: State, units: Unit[]): State => {
  for (const u of units) for (const id of unitSteps(u)) s = completeStep(s, id);
  return s;
};
const rich = (): State => ({ ...freshState(), hazine: 9000 });

describe('beş ünite', () => {
  it('beş ünite ve finaller', () => {
    expect(UNIT_FINAL).toEqual({ 1: 'esma', 2: 'tahiyyat', 3: 'kevser', 4: 'kureys', 5: 'usta' });
    expect(UNIT_BUILDING).toEqual({ 1: 'rasathane', 2: 'cami', 3: 'kuranevi', 4: 'liman', 5: 'mimar' });
    for (const b of Object.values(UNIT_BUILDING)) expect(BUILDINGS[b]).toBeDefined();
  });
  it('eski kayıt 2. Ünite’yi bitirdiyse sıradaki görev kuranevi-insa', () => {
    const s = finish(rich(), [1, 2]);
    expect(currentStep(s)).toBe('kuranevi-insa');
    expect(optionalSteps(s)).toEqual(['ihlas', 'namaz-cesit']);
  });
  it('1. Ünite ortasında İhlas zorunlu', () => {
    let s = rich();
    for (const id of ['insa', 'yorunge', 'ayet-rahman', 'ayet-mulk', 'ayet-nahl', 'ayet-enam', 'tevhit'] as StepId[]) s = completeStep(s, id);
    expect(currentStep(s)).toBe('ihlas');
    expect(optionalSteps(s)).toEqual([]);
  });
  it('unitDone(1) İhlas olmadan true; Ulu Cami açılır', () => {
    const s = finish(rich(), [1]);
    expect(unitDone(s, 1)).toBe(true);
    expect(canBuild(s, 'cami')).toBe(true);
    expect(unitSteps(1)).not.toContain('ihlas');
    expect(unitSteps(2)).not.toContain('namaz-cesit');
  });
  it('bina zinciri', () => {
    const chain: [string, StepId][] = [['kuranevi', 'tahiyyat'], ['liman', 'kevser'], ['mimar', 'kureys']];
    for (const [b, prev] of chain) {
      const s = rich();
      expect(canBuild(s, b as never)).toBe(false);
      expect(build(s, b as never, 0)).toBeNull();
      const ok = completeStep(s, prev);
      expect(canBuild(ok, b as never)).toBe(true);
      expect(build(ok, b as never, 0)).not.toBeNull();
    }
  });
  it('kuranevi kurulunca kuranevi-insa biter, 700 Hazine düşer', () => {
    const s = finish(rich(), [1, 2]);
    const b = build(s, 'kuranevi', 3)!;
    expect(b.hazine).toBe(s.hazine - 700);
    expect(b.done).toContain('kuranevi-insa');
    expect(currentStep(b)).toBe('ic-duzen');
    expect(build(completeStep(rich(), 'kevser'), 'liman', 1)!.done).toContain('liman-insa');
    expect(build(completeStep(rich(), 'kureys'), 'mimar', 1)!.done).toContain('mimar-insa');
  });
  it('progress(s).units uzunluğu 5', () => {
    expect(progress(freshState()).units).toEqual([0, 0, 0, 0, 0]);
  });
  it('ödüller ve görev sayıları tasarımdaki gibidir', () => {
    const extra = STEPS.filter((x) => x.extra).map((x) => [x.id, x.reward]);
    expect(extra).toEqual([['ihlas', { bilgi: 100 }], ['namaz-cesit', { iyilik: 100 }]]);
    expect([3, 4, 5].map((u) => unitSteps(u as Unit).length)).toEqual([5, 7, 7]);
  });
});

describe('son inceleme', () => {
  it('isteğe bağlı İhlas ödülünü bir kez verir ve defterden düşer', () => {
    const s = finish(rich(), [1]);
    expect(optionalSteps(s)).toContain('ihlas');
    const once = completeStep(s, 'ihlas');
    expect(once.bilgi).toBe(s.bilgi + 100);
    expect(optionalSteps(once)).not.toContain('ihlas');
    const twice = completeStep(once, 'ihlas');
    expect(twice).toBe(once);
    expect(twice.bilgi).toBe(once.bilgi);
  });
  it('tahiyyat bitmeden saf’tan sonra namaz-cesit zorunlu sıradaki görevdir', () => {
    let s = finish(rich(), [1]);
    for (const id of ['cami-insa', 'sartlar', 'abdest', 'teyemmum', 'cemaat', 'hutbe', 'saf'] as StepId[]) s = completeStep(s, id);
    expect(currentStep(s)).toBe('namaz-cesit');
    expect(optionalSteps(s)).not.toContain('namaz-cesit');
  });
  it('kervan kartı görevleri harita gibi sayar (isteğe bağlılar hariç)', () => {
    let s = rich();
    for (const id of ['insa', 'yorunge', 'ayet-rahman', 'ayet-mulk', 'ayet-nahl', 'ayet-enam', 'tevhit'] as StepId[]) s = completeStep(s, id);
    expect(where(s)).toContain(`7 / ${unitSteps(1).length} görev`);
    expect(where(completeStep(s, 'ihlas'))).toContain(`7 / ${unitSteps(1).length} görev`);
  });
  it('Hz. İbrahim metinleri şehirde görünmeyen bir bahçe vaat etmez', () => {
    const texts = [U4.REMINDERS4.ibrahim!, ...U4.IBRAHIM_LESSON, ...U4.IBRAHIM_DONE, ...U4.BUILT4, STEPS.find((x) => x.id === 'ibrahim')!.title];
    for (const t of texts) expect(t, t).not.toMatch(/bahçe|yeşer/i);
    expect(LESSONS.ibrahim!.play.toString()).not.toMatch(/Bahçe/);
  });
});
