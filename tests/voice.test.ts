import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { voiceKey } from '../src/audio/sound';
import * as story from '../src/content/story';

const strings = (x: unknown): string[] =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : [];

it('Ali Muallim’in her cümlesinin ses dosyası vardır', () => {
  const said = [story.INTRO, story.REMINDERS, story.ALL_DONE, story.BUILT, story.ORBIT_LESSON, story.ORBIT_DONE, story.SKY_LESSON,
    Object.values(story.VERSES).map((v) => v.after), story.SKY_DONE, story.TEVHIT_LESSON, story.TEVHIT_DONE, story.ESMA_LESSON, story.OUTRO,
    story.ARENA_LESSON, story.DUEL_WON, story.DUEL_LOST];
  expect(strings(said).filter((t) => !existsSync(`public/ses/ali/${voiceKey(t)}.mp3`))).toEqual([]);
});
