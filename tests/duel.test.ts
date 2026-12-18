import { describe, expect, it } from 'vitest';
import { champion, crown, isOver, newDuel, playRound, roundScore, settle } from '../src/core/duel';
import { freshState, parseSave } from '../src/core/state';

const yes = (seconds: number) => ({ right: true, seconds });
const no = { right: false, seconds: 1 };
const none = { right: false, seconds: null };

describe('düello', () => {
  it('tur puanı doğruluk ile kalan sürenin çarpımıdır', () => {
    expect(roundScore(yes(5))).toBe(15);
    expect(roundScore(no)).toBe(0);
    expect(roundScore(yes(25))).toBe(0);
    expect(roundScore(none)).toBe(0);
  });
  it('ikisi de doğruysa yalnız hızlı olan rakibin enerjisini azaltır', () => {
    const { next, winner, points } = playRound(newDuel(3), [yes(4), yes(9)]);
    expect(winner).toBe(0);
    expect(points).toEqual([16, 11]);
    expect(next.hp).toEqual([36, 20]);
    expect(next.score).toEqual([16, 11]);
  });
  it('hızlı ama yanlış cevap kaybettirir', () => {
    expect(playRound(newDuel(3), [no, yes(19)]).winner).toBe(1);
  });
  it('kimse bilemezse enerji azalmaz', () => {
    const { next, winner } = playRound(newDuel(3), [no, none]);
    expect(winner).toBeNull();
    expect(next.hp).toEqual([36, 36]);
  });
  it('enerjisi biten turlar dolmadan kaybeder', () => {
    let d = playRound(newDuel(5), [yes(0), none]).next;
    d = playRound(d, [yes(0), none]).next;
    expect(isOver(d)).toBe(false);
    d = playRound(d, [yes(0), none]).next;
    expect(isOver(d)).toBe(true);
    expect(champion(d)).toBe(0);
  });
  it('turlar bitince puanı yüksek olan kazanır, eşitse berabere', () => {
    expect(champion({ ...newDuel(3), round: 3, score: [10, 12] })).toBe(1);
    expect(champion({ ...newDuel(3), round: 3, score: [10, 10] })).toBeNull();
  });
  it('ödülü yalnız şehrin sahibi alır, günde en fazla üç kez', () => {
    let s = freshState();
    expect(settle(s, 1, 'g1').next.hazine).toBe(s.hazine);
    for (let i = 0; i < 4; i++) s = settle(s, 0, 'g1').next;
    expect(s.hazine).toBe(freshState().hazine + 600);
    expect(s.iyilik).toBe(150);
    expect(settle(s, 0, 'g2').reward).not.toBeNull();
    expect(settle(s, null, 'g2').reward).toBeNull();
  });
  it('kazananın serisi uzar; kaybedenin serisi sıfırlanır, rekoru kalır', () => {
    let k = crown({}, ['A', 'B'], 0);
    k = crown(k, ['A', 'B'], 0);
    expect(k.A).toEqual({ now: 2, best: 2 });
    k = crown(k, ['A', 'B'], 1);
    expect(k).toEqual({ A: { now: 0, best: 2 }, B: { now: 1, best: 1 } });
    expect(crown(k, ['A', 'B'], null)).toBe(k);
  });
  it('düellosuz eski kervan kaydı açılır', () => {
    const { duel: _, ...old } = freshState();
    expect(parseSave(JSON.stringify({ ...old, hazine: 900 }))).toMatchObject({ hazine: 900, duel: { rewarded: 0 } });
  });
});
