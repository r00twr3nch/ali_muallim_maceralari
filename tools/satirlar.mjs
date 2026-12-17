// Seslendirilecek cümleleri JSON olarak yazar: node tools/satirlar.mjs satirlar.json
import { writeFileSync } from 'node:fs';
import * as s from '../src/content/story.ts';
const lines = [s.INTRO, Object.values(s.REMINDERS), s.ALL_DONE, s.BUILT, s.ORBIT_LESSON, s.ORBIT_DONE, s.SKY_LESSON, Object.values(s.VERSES).map(v => v.after), s.SKY_DONE, s.TEVHIT_LESSON, s.TEVHIT_DONE, s.ESMA_LESSON, s.OUTRO, s.ARENA_LESSON, s.DUEL_WON, s.DUEL_LOST].flat();
lines.push('Bu kapı henüz açılmıyor evlat. Önce gökyüzündeki izleri bulmalısın.');
writeFileSync(process.argv[2], JSON.stringify([...new Set(lines)], null, 1));
console.log(lines.length);
