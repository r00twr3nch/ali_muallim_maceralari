import { describe, expect, it } from 'vitest';
import { ALL_DONE5 } from '../src/content/unit5';
import { STEPS, UNIT_BUILDING, type Unit } from '../src/core/state';
import { BUILT_LINES, FINALS, INTROS, LESSONS, REMINDER, introFor } from '../src/lessons';

const UNITS: Unit[] = [1, 2, 3, 4, 5];

describe('görev tablosu', () => {
  it('2.-5. ünitenin inşa dışındaki her görevi ve iki ek görev LESSONS’ta', () => {
    const need = STEPS.filter((s) => (s.unit >= 2 && !s.id.endsWith('insa')) || s.extra).map((s) => s.id);
    for (const id of need) expect(LESSONS[id], id).toBeDefined();
    expect(Object.keys(LESSONS).sort()).toEqual([...need].sort());
  });
  it('her dersin metni ve bulmacası var', () => {
    for (const [id, l] of Object.entries(LESSONS)) {
      expect(l!.lesson.length, id).toBeGreaterThan(0);
      expect(typeof l!.play, id).toBe('function');
    }
  });
  it('her görevin hatırlatması var', () => {
    for (const s of STEPS) expect(REMINDER[s.id], s.id).toBeTruthy();
  });
  it('her ünitenin sonu ve sonraki ünitenin girişi', () => {
    for (const u of UNITS) expect(FINALS[u].outro.length).toBeGreaterThan(0);
    for (const u of [1, 2, 3, 4] as Unit[]) expect(FINALS[u].next).toBe(INTROS[(u + 1) as Unit]);
    expect(FINALS[5].next).toBe(ALL_DONE5);
    for (const u of UNITS) expect(BUILT_LINES[UNIT_BUILDING[u]]).toBeDefined();
  });
  it('açılışta giriş yalnız yeni ünitenin bina görevinde okunur', () => {
    expect(introFor('insa')).toBeNull();
    expect(introFor('cami-insa')).toBe(INTROS[2]);
    expect(introFor('kuranevi-insa')).toBe(INTROS[3]);
    expect(introFor('liman-insa')).toBe(INTROS[4]);
    expect(introFor('mimar-insa')).toBe(INTROS[5]);
    expect(introFor('kevser')).toBeNull();
    expect(introFor(null)).toBeNull();
  });
  it('2. Ünite sonu artık eski üniteyi vaat etmiyor', () => {
    const text = FINALS[2].outro.join(' ');
    expect(text).not.toMatch(/Adap|yakında/);
    expect(text).toMatch(/Kur’an/);
  });
});
