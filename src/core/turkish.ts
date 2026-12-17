export const ALPHABET = [...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'];

export function shiftLetter(letter: string, by: number): string {
  const n = ALPHABET.length;
  return ALPHABET[(((ALPHABET.indexOf(letter) + by) % n) + n) % n];
}

export const sameWord = (a: string, b: string): boolean =>
  a.trim().toLocaleUpperCase('tr') === b.trim().toLocaleUpperCase('tr');
