import { MOSQUE_INSIDE, MOSQUE_INSIDE_SPOTS, MOSQUE_OUTSIDE, MOSQUE_OUTSIDE_SPOTS } from './art/mosque';
import {
  IHLAS, IHLAS_DONE, IHLAS_HINTS, IHLAS_LESSON, NAMAZ_CESIT_BINS, NAMAZ_CESIT_CARDS, NAMAZ_CESIT_DONE, NAMAZ_CESIT_HINTS, NAMAZ_CESIT_LESSON,
  REMINDERS_X,
} from './content/extras';
import { BUILT, OUTRO, REMINDERS } from './content/story';
import {
  ABDEST, ABDEST_DONE, ABDEST_HINTS, ABDEST_LESSON, BOZULUR, CAMI_BUILT, CEMAAT_DONE, CEMAAT_HINTS, CEMAAT_LESSON, CEMAAT_SOURCE,
  HUTBE, HUTBE_DONE, HUTBE_HINTS, HUTBE_LESSON, REMINDERS2, SAF_BINS, SAF_CARDS, SAF_DONE, SAF_HINTS, SAF_LESSON, SARTLAR, SARTLAR_DONE,
  SARTLAR_HINTS, SARTLAR_LESSON, TAHIYYAT, TAHIYYAT_HINTS, TAHIYYAT_LESSON, TEYEMMUM_BINS, TEYEMMUM_CARDS, TEYEMMUM_DONE, TEYEMMUM_HINTS,
  TEYEMMUM_LESSON, UNIT2_INTRO, UNIT2_OUTRO,
} from './content/unit2';
import {
  ANA_KONU_BINS, ANA_KONU_CARDS, ANA_KONU_DONE, ANA_KONU_HINTS, ANA_KONU_LESSON, BUILT3, IC_DUZEN, IC_DUZEN_DONE, IC_DUZEN_HINTS,
  IC_DUZEN_LESSON, IC_DUZEN_LOCKS, KEVSER, KEVSER_DONE, KEVSER_HINTS, KEVSER_LESSON, OZELLIK_BINS, OZELLIK_CARDS, OZELLIK_DONE,
  OZELLIK_HINTS, OZELLIK_LESSON, REMINDERS3, UNIT3_INTRO, UNIT3_OUTRO,
} from './content/unit3';
import {
  BUILT4, ELCILER, ELCILER_DONE, ELCILER_HINTS, ELCILER_LESSON, IBRAHIM, IBRAHIM_DONE, IBRAHIM_HINTS, IBRAHIM_LESSON, KUREYS, KUREYS_DONE,
  KUREYS_HINTS, KUREYS_LESSON, MUSA_ISA_BINS, MUSA_ISA_CARDS, MUSA_ISA_DONE, MUSA_ISA_HINTS, MUSA_ISA_LESSON, NUH, NUH_DONE, NUH_HINTS,
  NUH_LESSON, REMINDERS4, ULULAZM, ULULAZM_DONE, ULULAZM_HINTS, ULULAZM_LESSON, UNIT4_INTRO, UNIT4_OUTRO,
} from './content/unit4';
import {
  ALL_DONE5, BUILT5, CAMI_DIS, CAMI_DIS_DONE, CAMI_DIS_HINTS, CAMI_DIS_LESSON, CAMI_IC, CAMI_IC_DONE, CAMI_IC_HINTS, CAMI_IC_LESSON,
  KULLIYE, KULLIYE_DONE, KULLIYE_HINTS, KULLIYE_LESSON, ORNEKLER_BINS, ORNEKLER_CARDS, ORNEKLER_DONE, ORNEKLER_HINTS, ORNEKLER_LESSON,
  REMINDERS5, SANATLAR, SANATLAR_DONE, SANATLAR_HINTS, SANATLAR_LESSON, UNIT5_INTRO, UNIT5_OUTRO, USTA, USTA_DONE, USTA_HINTS, USTA_LESSON,
} from './content/unit5';
import { STEPS, type BuildingId, type StepId, type Unit } from './core/state';
import { h } from './ui/dom';
import { anagram } from './ui/puzzles';
import { fill, match, numberLock, order, sort } from './ui/puzzles2';
import { nest, spot, words } from './ui/puzzles3';

/**
 * Görev akışının tablosu: her görevin dersi, bulmacası ve bitiş sözü.
 * game.ts dersi okutur, bulmacayı açar, ardından o görevin sorusunu sorar.
 * 1. Ünite’nin sahneli görevleri (yörünge, ayet avı, tevhit, esma) game.ts’te kalır.
 */
export interface Lesson {
  lesson: string[];
  /** Bulmaca çözülürse true, çocuk çıkarsa false. */
  play: () => Promise<boolean>;
  done?: string[];
}

/** Konum çizimden, ad içerikten gelir. */
const placed = (items: { id: string; label: string }[], at: Record<string, { x: number; y: number }>) =>
  items.map((s) => ({ ...s, ...at[s.id] }));

export const LESSONS: Partial<Record<StepId, Lesson>> = {
  ihlas: { lesson: IHLAS_LESSON, play: () => fill('İhlas Suresi', IHLAS, IHLAS_HINTS), done: IHLAS_DONE },

  sartlar: { lesson: SARTLAR_LESSON, play: () => match('Namazın Şartları', SARTLAR, SARTLAR_HINTS), done: SARTLAR_DONE },
  abdest: {
    lesson: ABDEST_LESSON,
    play: () => order('Abdest Adımları', ABDEST, ABDEST_HINTS, 'Sıra doğru! Parlayan adımlar abdestin farzlarıdır.'),
    done: ABDEST_DONE,
  },
  teyemmum: {
    lesson: TEYEMMUM_LESSON,
    play: async () => (await sort('Su mu, toprak mı?', TEYEMMUM_CARDS, TEYEMMUM_BINS, TEYEMMUM_HINTS))
      && fill('Teyemmüm ne zaman bozulur?', BOZULUR, ['Teyemmüm, su yokken yapılır.', 'Su bulununca artık abdest alınır.']),
    done: TEYEMMUM_DONE,
  },
  cemaat: {
    lesson: CEMAAT_LESSON,
    play: () => numberLock('Cemaat Terazisi', '27', CEMAAT_HINTS,
      h('p', 'question', 'Cemaatle kılınan namaz kaç derece daha faziletlidir?', h('small', 'source', ` (${CEMAAT_SOURCE})`))),
    done: CEMAAT_DONE,
  },
  hutbe: {
    lesson: HUTBE_LESSON,
    play: () => anagram(HUTBE.scrambled, HUTBE.answer, { title: 'Minberin Basamakları', question: HUTBE.question, hints: HUTBE_HINTS }),
    done: HUTBE_DONE,
  },
  saf: { lesson: SAF_LESSON, play: () => sort('Safta Duruş', SAF_CARDS, SAF_BINS, SAF_HINTS), done: SAF_DONE },
  'namaz-cesit': {
    lesson: NAMAZ_CESIT_LESSON,
    play: () => sort('Farz, Vacip, Nafile', NAMAZ_CESIT_CARDS, NAMAZ_CESIT_BINS, NAMAZ_CESIT_HINTS),
    done: NAMAZ_CESIT_DONE,
  },
  tahiyyat: { lesson: TAHIYYAT_LESSON, play: () => fill('Miraç Mührü: Tahiyyat', TAHIYYAT, TAHIYYAT_HINTS) },

  'ic-duzen': {
    lesson: IC_DUZEN_LESSON,
    play: async () => {
      if (!(await nest('Kur’an’ın İç Düzeni', IC_DUZEN, IC_DUZEN_HINTS))) return false;
      for (const [i, lock] of IC_DUZEN_LOCKS.entries()) {
        const title = i === 0 ? 'Sure Kilidi' : 'Cüz Kilidi';
        if (!(await numberLock(title, String(lock.answer), IC_DUZEN_HINTS, h('p', 'question', lock.question)))) return false;
      }
      return true;
    },
    done: IC_DUZEN_DONE,
  },
  ozellik: { lesson: OZELLIK_LESSON, play: () => sort('Doğru mu, yanlış mı?', OZELLIK_CARDS, OZELLIK_BINS, OZELLIK_HINTS), done: OZELLIK_DONE },
  'ana-konu': { lesson: ANA_KONU_LESSON, play: () => sort('Kur’an’ın Ana Konuları', ANA_KONU_CARDS, ANA_KONU_BINS, ANA_KONU_HINTS), done: ANA_KONU_DONE },
  kevser: { lesson: KEVSER_LESSON, play: () => fill('Kevser Mührü', KEVSER, KEVSER_HINTS), done: KEVSER_DONE },

  elciler: { lesson: ELCILER_LESSON, play: () => match('Allah’ın Elçileri', ELCILER, ELCILER_HINTS), done: ELCILER_DONE },
  nuh: {
    lesson: NUH_LESSON,
    play: () => order('Hz. Nuh’un Gemisi', NUH, NUH_HINTS, 'Sıra doğru! Parlayan kartlar kıssanın öğüdünü taşır: sabır ve sebat.'),
    done: NUH_DONE,
  },
  ibrahim: { lesson: IBRAHIM_LESSON, play: () => match('Hz. İbrahim’in Bahçesi', IBRAHIM, IBRAHIM_HINTS), done: IBRAHIM_DONE },
  'musa-isa': { lesson: MUSA_ISA_LESSON, play: () => sort('Hz. Musa ve Hz. İsa', MUSA_ISA_CARDS, MUSA_ISA_BINS, MUSA_ISA_HINTS), done: MUSA_ISA_DONE },
  ululazm: { lesson: ULULAZM_LESSON, play: () => words('Fenerin Beş Işığı', ULULAZM, ULULAZM_HINTS), done: ULULAZM_DONE },
  kureys: { lesson: KUREYS_LESSON, play: () => fill('Kureyş Mührü', KUREYS, KUREYS_HINTS), done: KUREYS_DONE },

  kulliye: { lesson: KULLIYE_LESSON, play: () => match('Külliyenin Yapıları', KULLIYE, KULLIYE_HINTS), done: KULLIYE_DONE },
  'cami-ic': {
    lesson: CAMI_IC_LESSON,
    play: () => spot('Caminin İçi', MOSQUE_INSIDE, placed(CAMI_IC, MOSQUE_INSIDE_SPOTS), CAMI_IC_HINTS),
    done: CAMI_IC_DONE,
  },
  'cami-dis': {
    lesson: CAMI_DIS_LESSON,
    play: () => spot('Caminin Dışı', MOSQUE_OUTSIDE, placed(CAMI_DIS, MOSQUE_OUTSIDE_SPOTS), CAMI_DIS_HINTS),
    done: CAMI_DIS_DONE,
  },
  sanatlar: { lesson: SANATLAR_LESSON, play: () => match('Süsleme Sanatları', SANATLAR, SANATLAR_HINTS), done: SANATLAR_DONE },
  ornekler: { lesson: ORNEKLER_LESSON, play: () => sort('Cami Örnekleri', ORNEKLER_CARDS, ORNEKLER_BINS, ORNEKLER_HINTS), done: ORNEKLER_DONE },
  usta: { lesson: USTA_LESSON, play: () => fill('Usta Mührü', USTA, USTA_HINTS), done: USTA_DONE },
};

/** Ünitenin girişi: binası kurulmadan önce Ali Muallim’in anlattığı yol. */
export const INTROS: Partial<Record<Unit, string[]>> = { 2: UNIT2_INTRO, 3: UNIT3_INTRO, 4: UNIT4_INTRO, 5: UNIT5_INTRO };

/** Ünite sonu: mühürden sonraki konuşma ve ardından sonraki ünitenin girişi (5. Ünite’de yılı kapatan konuşma). */
export const FINALS: Record<Unit, { outro: string[]; next?: string[] }> = {
  1: { outro: OUTRO, next: UNIT2_INTRO },
  2: { outro: UNIT2_OUTRO, next: UNIT3_INTRO },
  3: { outro: UNIT3_OUTRO, next: UNIT4_INTRO },
  4: { outro: UNIT4_OUTRO, next: UNIT5_INTRO },
  5: { outro: UNIT5_OUTRO, next: ALL_DONE5 },
};

/** Bina kurulunca söylenenler. */
export const BUILT_LINES: Partial<Record<BuildingId, string[]>> = {
  rasathane: BUILT, cami: CAMI_BUILT, kuranevi: BUILT3, liman: BUILT4, mimar: BUILT5,
};

/** Ali Muallim’in sıradaki görev için hatırlatması. */
export const REMINDER: Partial<Record<StepId, string>> = {
  ...REMINDERS, ...REMINDERS2, ...REMINDERS3, ...REMINDERS4, ...REMINDERS5, ...REMINDERS_X,
};

/** Bütün görevler bitince Ali Muallim’in yılı kapatan konuşması. */
export { ALL_DONE5 as ALL_DONE };

/** Sıradaki görev bir ünitenin bina görevi ise, o ünitenin girişi (açılışta okunur). */
export function introFor(step: StepId | null): string[] | null {
  const info = STEPS.find((s) => s.id === step);
  if (!info || !info.id.endsWith('insa')) return null;
  return INTROS[info.unit] ?? null;
}
