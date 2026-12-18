import type { StepId } from '../core/state';

/**
 * 1. ve 2. Ünite’ye eklenen görevler: İhlas suresi ve farz / vacip / nafile namazlar.
 * Bütün metinler öğretmen onayı bekler (docs/ACIK_KONULAR.md).
 */

export const REMINDERS_X: Partial<Record<StepId, string>> = {
  ihlas: 'Eski kapının üstünde bir levha daha var. İhlas suresinin anlamını tamamlayalım.',
  'namaz-cesit': 'Ulu Cami’de üç kâse var: farz, vacip ve nafile. Namazları ayıralım.',
};

export const IHLAS_LESSON = [
  'İhlas suresi Allah’ın bir ve tek olduğunu anlatır. Tevhit inancını en güzel biçimde özetler.',
  'Anlamındaki boşlukları sözcük kartlarıyla doldur.',
];
/** Diyanet meali (İhlas, 1-4). parts boşluklarla sırayla birleşir. */
export const IHLAS = {
  parts: [
    'De ki: O, Allah’tır, ',
    ' tektir. Allah, ',
    '’dir. (Her şey O’na muhtaçtır, O hiçbir şeye muhtaç değildir.) O, ',
    ' ve doğmamıştır. Hiçbir şey O’na ',
    ' değildir.',
  ],
  blanks: ['BİR', 'SAMED', 'DOĞURMAMIŞ', 'DENK'],
  others: ['ÇOK', 'MELEK', 'UZAK'],
};
export const IHLAS_HINTS = [
  'Tevhit Mührü’nü hatırla: Allah birdir.',
  'Samed, her şeyin O’na muhtaç olduğu demektir. Hiçbir şey O’nun dengi olamaz.',
];
export const IHLAS_DONE = ['Maşallah! İhlas suresi bize Allah’ın bir olduğunu, hiçbir şeye muhtaç olmadığını öğretir.'];

export const NAMAZ_CESIT_LESSON = [
  'Namazlar hükmüne göre üçe ayrılır. Farz namazı kılmak kesin bir emirdir.',
  'Vacip namaz da kılınması gereken namazdır. Nafile ise farz ve vacip dışında, gönülden kılınan namazdır.',
  'Her namazı ait olduğu kâseye koy.',
];
export const NAMAZ_CESIT_BINS = { farz: 'Farz', vacip: 'Vacip', nafile: 'Nafile' } as const;
export const NAMAZ_CESIT_CARDS: { text: string; bin: keyof typeof NAMAZ_CESIT_BINS }[] = [
  { text: 'Beş vakit namazın farzları', bin: 'farz' },
  { text: 'Cuma namazı', bin: 'farz' },
  { text: 'Vitir namazı', bin: 'vacip' },
  { text: 'Bayram namazı', bin: 'vacip' },
  { text: 'Namazların sünnetleri', bin: 'nafile' },
  { text: 'Teravih namazı', bin: 'nafile' },
  { text: 'Kuşluk namazı', bin: 'nafile' },
];
export const NAMAZ_CESIT_HINTS = [
  'Her gün kılınan beş vakit ve haftada bir kılınan cuma farzdır.',
  'Vitir yatsıdan sonra, bayram namazı bayram sabahı kılınır; ikisi de vaciptir.',
];
export const NAMAZ_CESIT_DONE = ['Doğru! Farz, vacip ve nafile namazların her biri bizi Allah’a yaklaştırır.'];
