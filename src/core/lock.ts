/** Öğretmen ya da yönetici şifresi: tuzlu özet ve deneme sayacı. */
export interface Lock {
  salt: string;
  hash: string;
  fails: number;
  /** Bu ana (ms) kadar deneme kapalı. */
  until: number;
}

// Bu kilit çocukların paneli kurcalamasını önler. Cihazı eline alan bir yetişkine karşı
// gerçek güvenlik sağlamaz: kayıt tarayıcıda durur.
export const MAX_FAILS = 5;
export const LOCK_MS = 60_000;

export const validPin = (pin: string): boolean => /^\d{4}$/.test(pin);

const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

async function digest(salt: string, pin: string): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${pin}`)));
}

export async function makeLock(pin: string): Promise<Lock> {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return { salt, hash: await digest(salt, pin), fails: 0, until: 0 };
}

/** wait: kilit açılana kadar kalan süre (ms). */
export async function tryPin(lock: Lock, pin: string, now: number): Promise<{ ok: boolean; lock: Lock; wait: number }> {
  if (now < lock.until) return { ok: false, lock, wait: lock.until - now };
  if ((await digest(lock.salt, pin)) === lock.hash) return { ok: true, lock: { ...lock, fails: 0, until: 0 }, wait: 0 };
  const fails = lock.fails + 1;
  if (fails < MAX_FAILS) return { ok: false, lock: { ...lock, fails }, wait: 0 };
  return { ok: false, lock: { ...lock, fails: 0, until: now + LOCK_MS }, wait: LOCK_MS };
}
