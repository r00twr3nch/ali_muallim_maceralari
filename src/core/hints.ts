/** Hata sayısı ve geçen süreye göre ipucu seçer. İki hatadan önce ipucu yoktur. */
export function hintFor(mistakes: number, seconds: number, hints: string[]): string | null {
  if (mistakes < 2 || hints.length === 0) return null;
  const struggling = mistakes > 2 || seconds > 45;
  return struggling ? hints[hints.length - 1] : hints[0];
}
