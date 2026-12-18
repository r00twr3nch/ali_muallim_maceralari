import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hintFor } from '../src/core/hints';
import { decodeCsv, parseQuestions } from '../src/core/questions';
import { STEPS, unitSteps } from '../src/core/state';
import { sameWord, shiftLetter } from '../src/core/turkish';

const HEAD = 'bolum;soru;a;b;c;dogru;ipucu1;ipucu2;aciklama\n';

describe('sorular', () => {
  it('oyunla gelen dosyanın bütün satırları geçerlidir', () => {
    const { questions, errors } = parseQuestions(decodeCsv(readFileSync('public/icerik/sorular.csv')));
    expect(errors).toEqual([]);
    expect(questions.some((q) => q.step === 'ayet-rahman')).toBe(true);
    expect(questions.some((q) => q.step === 'yorunge')).toBe(true);
    expect(questions.filter((q) => q.step === 'duello').length).toBeGreaterThanOrEqual(24);
    for (const id of unitSteps(2).filter((x) => x !== 'cami-insa')) expect(questions.some((q) => q.step === id), id).toBe(true);
  });
  it('3.-5. ünite ve isteğe bağlı görevlerin her birinin sorusu, toplam en az 42 düello sorusu var', () => {
    const { questions } = parseQuestions(decodeCsv(readFileSync('public/icerik/sorular.csv')));
    expect(questions.filter((q) => q.step === 'duello').length).toBeGreaterThanOrEqual(42);
    const ids = [...unitSteps(3), ...unitSteps(4), ...unitSteps(5)].filter((x) => !x.endsWith('-insa'));
    expect(ids).toHaveLength(16);
    for (const id of [...ids, ...STEPS.filter((s) => s.extra).map((s) => s.id)]) {
      expect(questions.some((q) => q.step === id), id).toBe(true);
    }
  });
  it('her satırın alan sayısı başlıktakiyle aynıdır (metinde ayraç yok)', () => {
    const lines = decodeCsv(readFileSync('public/icerik/sorular.csv')).replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
    const count = (l: string) => { let n = 1, q = false; for (const c of l) { if (c === '"') q = !q; else if (c === ';' && !q) n++; } return n; };
    const want = count(lines[0]);
    for (const [i, l] of lines.entries()) expect(count(l), `satır ${i + 1}: ${l}`).toBe(want);
  });
  it('virgüllü dosyayı, tırnak içindeki ayracı ve satır sonunu okur', () => {
    const { questions } = parseQuestions('bolum,soru,a,b,c,dogru\r\ntevhit,"Bir, ""iki""\nüç?",x,y,z,b\r\n');
    expect(questions[0]).toMatchObject({ text: 'Bir, "iki"\nüç?', options: ['x', 'y', 'z'], answer: 1, hints: [] });
  });
  it('hatalı satırı atlar ve satır numarasını bildirir', () => {
    const { questions, errors } = parseQuestions(HEAD + 'tevhit;Soru?;x;y;z;D;;;\n\ntevhit;Soru?;x;y;z;A;;;');
    expect(questions).toHaveLength(1);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('2');
  });
  it('Windows-1254 kodlu dosyayı çözer', () => {
    expect(decodeCsv(new Uint8Array([0xde, 0xfd, 0xf0]))).toBe('Şığ');
  });
});

describe('ipucu', () => {
  const hints = ['genel', 'açık'];
  it('iki hatadan önce ipucu vermez', () => expect(hintFor(1, 90, hints)).toBeNull());
  it('hata ve süre arttıkça daha açık ipucu verir', () => {
    expect(hintFor(2, 10, hints)).toBe('genel');
    expect(hintFor(2, 60, hints)).toBe('açık');
    expect(hintFor(3, 10, hints)).toBe('açık');
    expect(hintFor(5, 10, ['tek'])).toBe('tek');
    expect(hintFor(5, 10, [])).toBeNull();
  });
});

describe('Türkçe harfler', () => {
  it('B S İ bir harf geri gidince ARI olur', () => {
    expect(['B', 'S', 'İ'].map((l) => shiftLetter(l, -1)).join('')).toBe('ARI');
  });
  it('alfabenin ucunda başa döner', () => expect(shiftLetter('A', -1)).toBe('Z'));
  it('İ ve I ayrı harflerdir', () => {
    expect(sameWord(' ilah ', 'İLAH')).toBe(true);
    expect(sameWord('arı', 'ARI')).toBe(true);
    expect(sameWord('ari', 'ARI')).toBe(false);
  });
});
