import { describe, expect, it } from 'vitest';
import { LOCK_MS, MAX_FAILS, makeLock, tryPin, validPin } from '../src/core/lock';

describe('şifre kilidi', () => {
  it('yalnız 4 rakamlı şifre geçerlidir', () => {
    expect(validPin('0427')).toBe(true);
    for (const p of ['123', '12345', '12a4', '', ' 123']) expect(validPin(p)).toBe(false);
  });
  it('şifre açık saklanmaz, doğru şifre açar ve sayacı sıfırlar', async () => {
    const l = await makeLock('0427');
    expect(JSON.stringify(l)).not.toContain('0427');
    const bad = await tryPin(l, '1111', 0);
    expect(bad.ok).toBe(false);
    expect(bad.lock.fails).toBe(1);
    const good = await tryPin(bad.lock, '0427', 0);
    expect(good.ok).toBe(true);
    expect(good.lock.fails).toBe(0);
  });
  it('aynı şifre iki kilitte farklı özet verir', async () => {
    expect((await makeLock('0427')).hash).not.toBe((await makeLock('0427')).hash);
  });
  it(`${MAX_FAILS} yanlıştan sonra bekletir, süre dolunca yeniden dener`, async () => {
    let l = await makeLock('0427');
    for (let i = 0; i < MAX_FAILS; i++) l = (await tryPin(l, '9999', 1000)).lock;
    expect(l.until).toBe(1000 + LOCK_MS);
    const locked = await tryPin(l, '0427', 1000 + LOCK_MS - 1);
    expect(locked.ok).toBe(false);
    expect(locked.wait).toBe(1);
    expect((await tryPin(l, '0427', 1000 + LOCK_MS)).ok).toBe(true);
  });
});
