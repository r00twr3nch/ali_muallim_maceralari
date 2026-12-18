/** Öğretmen ya da yönetici şifresi: tuzlu özet ve deneme sayacı. */
export interface Lock {
  salt: string;
  hash: string;
  fails: number;
  /** Bu ana (ms) kadar deneme kapalı. */
  until: number;
}
