import type { StepId } from '../core/state';

/** 2. Ünite: Namaz İbadeti. Bütün metinler öğretmen onayı bekler (docs/ACIK_KONULAR.md). */

export const UNIT2_INTRO = [
  'Eski kapının ardında sessiz bir avlu var evlat. Yıllar önce burada bir cami yükselirdi.',
  'Namaz, Allah’a kulluğumuzun en güzel hâlidir. Onu öğrenmek için önce bu camiyi yeniden kuralım.',
  'Kapının ardındaki arsaya dokun. Ulu Cami’yi kurduğunda Arınma Şadırvanı da avluda akmaya başlar.',
];

export const REMINDERS2: Partial<Record<StepId, string>> = {
  'cami-insa': 'Eski kapının ardındaki arsa seni bekliyor. Ulu Cami’yi kuralım.',
  sartlar: 'Namaz kılmadan önce hazırlık gerekir. Şadırvanın başında şartları birlikte eşleyelim.',
  abdest: 'Şadırvanın suyu akıyor. Abdestin adımlarını sırasıyla dizelim.',
  teyemmum: 'Su bulunmazsa ne yapılır? Şadırvandaki iki kâse bunun cevabını saklıyor.',
  cemaat: 'Caminin içindeki terazi kilitli. Cemaatle kılınan namazın sevabını hatırlarsan açılır.',
  hutbe: 'Minberin basamaklarına harfler kazınmış. Onları sıraya koyalım.',
  saf: 'Cemaat safa duruyor. Safta nasıl durulacağını onlara göster.',
  tahiyyat: 'Son görev Miraç Mührü. Tahiyyat duasının sözlerini tamamla.',
};

export const CAMI_BUILT = [
  'Maşallah, Ulu Cami yeniden yükseldi! Avlusunda Arınma Şadırvanı akıyor.',
  'Şadırvana dokun evlat. Namaza hazırlanmayı orada öğreneceğiz.',
];

export const SARTLAR_LESSON = [
  'Namaz kılabilmek için bazı şartlar vardır. Bunların altısı namazdan önce yerine getirilir.',
  'Her şartı anlamıyla eşle. Önce şarta, sonra anlamına dokun ya da sürükle.',
];
export const SARTLAR = [
  { name: 'Hadesten taharet', meaning: 'Abdestsizlikten ve gusülsüzlükten temizlenmek' },
  { name: 'Necasetten taharet', meaning: 'Beden, elbise ve namaz kılınacak yeri pislikten temizlemek' },
  { name: 'Setr-i avret', meaning: 'Örtülmesi gereken yerleri örtmek' },
  { name: 'İstikbal-i kıble', meaning: 'Namazda kıbleye yönelmek' },
  { name: 'Vakit', meaning: 'Namazı vakti girince kılmak' },
  { name: 'Niyet', meaning: 'Hangi namazı kılacağına kalpten karar vermek' },
];
export const SARTLAR_HINTS = [
  'Taharet temizlik demektir. Hades abdestsizlik, necaset pislik anlamına gelir.',
  'İstikbal yönelmek, setr örtmek demektir.',
];
export const SARTLAR_DONE = ['Hazırsın! Temiz, örtülü, kıbleye dönük, vaktinde ve niyet ederek.'];

export const ABDEST_LESSON = [
  'Abdest, namaz için bedeni belli bir sırayla yıkamaktır.',
  'Adımları en baştan sona doğru diz. Bittiğinde abdestin farzları parlayacak.',
];
/** card: farzlarda parlayan kart adı. */
export const ABDEST = [
  { card: 'Niyet', text: 'Niyet edilir ve besmele çekilir.', farz: false },
  { card: 'Eller', text: 'Eller bileklere kadar yıkanır.', farz: false },
  { card: 'Ağız', text: 'Ağza üç kez su verilir.', farz: false },
  { card: 'Burun', text: 'Buruna üç kez su verilir.', farz: false },
  { card: 'Yüz', text: 'Yüz yıkanır.', farz: true },
  { card: 'Kollar', text: 'Kollar dirseklerle birlikte yıkanır.', farz: true },
  { card: 'Baş', text: 'Başın bir kısmı meshedilir.', farz: true },
  { card: 'Kulaklar', text: 'Kulaklar ve ense meshedilir.', farz: false },
  { card: 'Ayaklar', text: 'Ayaklar topuklarla birlikte yıkanır.', farz: true },
];
export const ABDEST_HINTS = [
  'Abdest elleri yıkayarak başlar, ayakları yıkayarak biter.',
  'Yukarıdan aşağı düşün: önce ağız ve burun, sonra yüz, kollar, baş ve en son ayaklar.',
];
export const ABDEST_DONE = ['İşte abdestin dört farzı: yüzü yıkamak, kolları yıkamak, başı meshetmek ve ayakları yıkamak.'];

export const TEYEMMUM_LESSON = [
  'Su bulunmadığında ya da su hastaya zarar vereceğinde temiz toprakla teyemmüm edilir.',
  'Gusül ise bütün bedeni yıkamaktır. Her kartı ait olduğu kâseye koy.',
];
export const TEYEMMUM_BINS = { toprak: 'Toprak kâsesi', su: 'Su kâsesi' } as const;
export const TEYEMMUM_CARDS: { text: string; bin: keyof typeof TEYEMMUM_BINS }[] = [
  { text: 'Su bulunamayınca yapılır', bin: 'toprak' },
  { text: 'Temiz toprakla yapılır', bin: 'toprak' },
  { text: 'Su hastaya zarar verecekse yapılır', bin: 'toprak' },
  { text: 'Bütün beden yıkanır', bin: 'su' },
  { text: 'Ağza ve buruna bol su verilir', bin: 'su' },
  { text: 'Gusül abdesti alınır', bin: 'su' },
];
export const TEYEMMUM_HINTS = [
  'Teyemmüm toprakla, gusül suyla yapılır.',
  'Suyun olmadığı ya da zarar verdiği durumlar toprak kâsesine gider.',
];
export const BOZULUR = {
  parts: ['Su bulununca teyemmüm ', '.'],
  blanks: ['BOZULUR'],
  others: ['ARTAR', 'YENİLENİR'],
};
export const TEYEMMUM_DONE = ['Doğru! Su bulununca teyemmüm bozulur, artık abdest alınır.'];

export const CEMAAT_LESSON = [
  'Peygamberimiz şöyle buyurdu: “Cemaatle kılınan namaz, tek başına kılınan namazdan yirmi yedi derece daha faziletlidir.”',
  'Terazinin kilidine bu sayıyı rakamla gir.',
];
export const CEMAAT_SOURCE = 'Buhârî, Ezân, 30';
export const CEMAAT_HINTS = ['Sayı yirmi ile otuz arasında.', 'Yirmi yedi: önce 2, sonra 7.'];
export const CEMAAT_DONE = ['Terazi cemaatten yana ağır bastı. Birlikte kılınan namazın sevabı büyüktür.'];

export const HUTBE_LESSON = [
  'Cuma günü öğle vaktinde cami dolar. İmam minbere çıkar ve cemaate bir konuşma yapar.',
  'Bu konuşmanın adı minberin basamaklarına karışık yazılmış. Harfleri sıraya koy.',
];
export const HUTBE = { scrambled: 'BTEHU', answer: 'HUTBE', question: 'Cuma namazında imamın minberde yaptığı konuşmanın adı nedir?' };
export const HUTBE_HINTS = ['Bu sözcük H harfiyle başlar.', 'H-U-T ile başlar, B-E ile biter.'];
export const HUTBE_DONE = ['Hutbe! Cuma namazından önce okunur ve cemaate öğüt verir.'];

export const SAF_LESSON = [
  'Cemaatle namaz kılarken saf tutulur. Saf, omuz omuza dizilmiş sıradır.',
  'Kartları ayır: hangileri safta yapılır, hangileri yapılmaz?',
];
export const SAF_BINS = { evet: 'Safta yapılır', hayir: 'Safta yapılmaz' } as const;
export const SAF_CARDS: { text: string; bin: keyof typeof SAF_BINS }[] = [
  { text: 'Safları düz ve sık tutmak', bin: 'evet' },
  { text: 'Önce ön safları doldurmak', bin: 'evet' },
  { text: 'Omuz omuza durmak', bin: 'evet' },
  { text: 'İmama uymak', bin: 'evet' },
  { text: 'Safta boşluk bırakmak', bin: 'hayir' },
  { text: 'İmamdan önce eğilmek', bin: 'hayir' },
  { text: 'Safta yüksek sesle konuşmak', bin: 'hayir' },
  { text: 'Yanındakini itmek', bin: 'hayir' },
];
export const SAF_HINTS = ['Cemaat tek bir beden gibi düzenli ve sessiz durur.', 'İmamı geçmek ve boşluk bırakmak safı bozar.'];
export const SAF_DONE = ['Saflar dümdüz! Cemaat bir beden gibi oldu.'];

export const TAHIYYAT_LESSON = [
  'Namazın oturuşlarında Tahiyyat duası okunur. Miraç gecesini hatırlatan güzel bir duadır.',
  'Anlamındaki boşlukları sözcük kartlarıyla doldur. Miraç Mührü açılacak.',
];
/** Diyanet meali. parts boşluklarla sırayla birleşir. */
export const TAHIYYAT = {
  parts: [
    'Dil ile, beden ve mal ile yapılan bütün ibadetler ',
    '’adır. Ey Peygamber! Allah’ın selamı, rahmeti ve bereketi senin üzerine olsun. Selam bizim üzerimize ve Allah’ın salih ',
    ' üzerine olsun. Şahitlik ederim ki Allah’tan başka ',
    ' yoktur. Yine şahitlik ederim ki Muhammed, O’nun kulu ve ',
    '.',
  ],
  blanks: ['ALLAH', 'KULLARININ', 'İLAH', 'ELÇİSİDİR'],
  others: ['MELEK', 'KİTAP', 'DÜNYA'],
};
export const TAHIYYAT_HINTS = [
  'İbadetler yalnızca kime yapılır? Tevhit Mührü’nü hatırla.',
  'Peygamberimiz Allah’ın kulu ve elçisidir.',
];

export const UNIT2_OUTRO = [
  'Miraç Mührü açıldı evlat! Bak, gökyüzüne bir ışık yükseliyor.',
  'Namaz, müminin miracıdır. Her gün beş vakit Rabbimizin huzuruna çıkarız.',
  'İkinci üniteyi de tamamladın. Adap ve Nezaket’in yolu yakında açılacak.',
];
export const ALL_DONE2 = [
  'İki üniteyi de tamamladın evlat. Şehrin ilimle ve ibadetle güzelleşiyor.',
  'Binalarını kurmaya devam et. Üçüncü ünite yakında açılacak.',
];

export const SUMMARY2: { title: string; points: string[] }[] = [
  {
    title: 'Namazın şartları',
    points: [
      'Namazın dışındaki şartlar: hadesten taharet, necasetten taharet, setr-i avret, istikbal-i kıble, vakit ve niyet.',
      'Bu şartlar namaza başlamadan önce yerine getirilir.',
    ],
  },
  {
    title: 'Abdest',
    points: [
      'Abdest, namaz için belli organları belli bir sırayla yıkamaktır.',
      'Farzları: yüzü yıkamak, kolları dirseklerle yıkamak, başı meshetmek, ayakları topuklarla yıkamak.',
    ],
  },
  {
    title: 'Gusül ve teyemmüm',
    points: [
      'Gusül, bütün bedeni yıkamaktır.',
      'Su bulunmadığında ya da su zarar verecekse temiz toprakla teyemmüm edilir. Su bulununca teyemmüm bozulur.',
    ],
  },
  {
    title: 'Cemaatle namaz',
    points: [
      'Cemaatle kılınan namaz, tek başına kılınandan yirmi yedi derece daha faziletlidir.',
      'Safta düz, sık ve sessiz durulur; imama uyulur.',
      'Cuma namazından önce minberde hutbe okunur.',
    ],
  },
  {
    title: 'Tahiyyat',
    points: ['Namazın oturuşlarında okunur.', 'Allah’tan başka ilah olmadığına, Hz. Muhammed’in O’nun kulu ve elçisi olduğuna şahitlik ederiz.'],
  },
];
