import type { StepId } from '../core/state';

/** 3. Ünite: Kur’an-ı Kerim. Bütün metinler öğretmen onayı bekler (docs/ACIK_KONULAR.md). */

export const UNIT3_INTRO = [
  'Şehrin kıyısında sessiz bir köşe var evlat. Burada Kur’an okunan küçük bir ev yükselecek.',
  'Kur’an-ı Kerim, Allah’ın bize gönderdiği son kitaptır. Onu tanımak için önce bu evi kuralım.',
  'Arsaya dokun. Kur’an Evi’ni kurduğunda rafları ve rahleleri seni bekleyecek.',
];

export const REMINDERS3: Partial<Record<StepId, string>> = {
  'kuranevi-insa': 'Kıyıdaki arsa seni bekliyor. Kur’an Evi’ni kuralım.',
  'ic-duzen': 'Raflardaki kutular karışmış. Ayet ve sureyi yerli yerine koyalım, sonra cüz kilidini açalım.',
  ozellik: 'Rahlenin üstündeki kartlar doğru mu, yanlış mı? Birlikte ayıralım.',
  'ana-konu': 'Dört kâse Kur’an’ın ana konularını bekliyor.',
  kevser: 'Son görev Kevser Mührü. Kevser suresinin anlamını tamamla.',
};

export const BUILT3 = [
  'Maşallah, Kur’an Evi kuruldu! Rafları ve rahleleri yerinde.',
  'Eve dokun evlat. Kur’an’ı burada birlikte tanıyacağız.',
];

export const IC_DUZEN_LESSON = [
  'Kur’an-ı Kerim’in her bir cümlesine ayet denir. Ayetler bir araya gelince sureyi oluşturur.',
  'Kur’an okurken kolaylık olsun diye yaklaşık 20 sayfalık okuma bölümlerine de ayrılır. Her bölüme cüz denir.',
  'Kutuları büyükten küçüğe iç içe yerleştir: Kur’an, sure, ayet. Sonra iki sayı kilidini aç.',
];
/** Dıştan içe: en büyük kutu en dışta. */
export const IC_DUZEN = ['KUR’AN-I KERİM', 'SURE', 'AYET'];
export const IC_DUZEN_LOCKS = [
  { question: 'Kur’an-ı Kerim’de kaç sure vardır?', answer: 114 },
  { question: 'Kur’an-ı Kerim kaç cüzdür?', answer: 30 },
];
export const IC_DUZEN_HINTS = [
  'En büyük kutu Kur’an’ın kendisidir, en küçüğü tek bir cümledir.',
  'Sure sayısı yüzden biraz fazladır: 114. Cüz, yaklaşık 20 sayfalık okuma bölümüdür ve 30 tanedir.',
];
export const IC_DUZEN_DONE = ['Harika! Kur’an 114 sureden oluşur, her sure ayetlerden meydana gelir. Okurken de 30 cüze ayrılır.'];

export const OZELLIK_LESSON = [
  'Kur’an-ı Kerim, Allah’ın sözüdür. Peygamberimize Cebrail aracılığıyla indirilmiştir.',
  'Kartlardaki bilgiler doğru mu, yanlış mı? Her kartı doğru kâseye koy.',
];
export const OZELLIK_BINS = { dogru: 'Doğru', yanlis: 'Yanlış' } as const;
export const OZELLIK_CARDS: { text: string; bin: keyof typeof OZELLIK_BINS }[] = [
  { text: 'Kur’an, Allah’ın sözüdür.', bin: 'dogru' },
  { text: 'Hz. Muhammed’e indirilmiştir.', bin: 'dogru' },
  { text: 'Arapça olarak indirilmiştir.', bin: 'dogru' },
  { text: 'Yaklaşık 23 yılda indirilmiştir.', bin: 'dogru' },
  { text: 'Allah tarafından korunmuştur.', bin: 'dogru' },
  { text: 'Mushafın ilk suresi Fâtiha’dır.', bin: 'dogru' },
  { text: 'Mushafın son suresi Nâs’tır.', bin: 'dogru' },
  { text: 'Bir günde indirilmiştir.', bin: 'yanlis' },
  { text: 'Bir insan tarafından yazılmıştır.', bin: 'yanlis' },
  { text: 'Yalnızca bir kavme gönderilmiştir.', bin: 'yanlis' },
];
export const OZELLIK_HINTS = [
  'Kur’an bütün insanlığa gönderilmiştir ve Allah’ın sözüdür.',
  'Kur’an parça parça, yıllar içinde indirildi. Mushafta Fâtiha ile başlar, Nâs ile biter.',
];
export const OZELLIK_DONE = ['Doğru! Kur’an Allah’ın sözüdür, yaklaşık 23 yılda indirilmiş ve bugüne kadar korunmuştur.'];

export const ANA_KONU_LESSON = [
  'Kur’an’da dört ana konu vardır: inanç, ibadet, ahlak ve kıssalar.',
  'Her kartta Kur’an’dan bir konu yazıyor. Onu ait olduğu kâseye koy.',
];
export const ANA_KONU_BINS = { inanc: 'İnanç', ibadet: 'İbadet', ahlak: 'Ahlak', kissa: 'Kıssa' } as const;
export const ANA_KONU_CARDS: { text: string; bin: keyof typeof ANA_KONU_BINS }[] = [
  { text: 'Allah birdir, O’nun benzeri yoktur.', bin: 'inanc' },
  { text: 'Ahiret gününe iman edilir.', bin: 'inanc' },
  { text: 'Namazı dosdoğru kılın.', bin: 'ibadet' },
  { text: 'Ramazan ayında oruç tutulur.', bin: 'ibadet' },
  { text: 'Anne babaya iyilik edin.', bin: 'ahlak' },
  { text: 'Doğru sözlü olun.', bin: 'ahlak' },
  { text: 'Hz. Nuh’un gemisinin anlatılması', bin: 'kissa' },
  { text: 'Hz. Yusuf’un hayatının anlatılması', bin: 'kissa' },
];
export const ANA_KONU_HINTS = [
  'İnanç neye iman ettiğimizi, ibadet ne yaptığımızı, ahlak nasıl davrandığımızı anlatır.',
  'Kıssa, geçmişte yaşamış peygamberlerin ve toplumların öyküsüdür.',
];
export const ANA_KONU_DONE = ['Maşallah! Kur’an bize neye inanacağımızı, nasıl ibadet edeceğimizi ve nasıl davranacağımızı öğretir.'];

export const KEVSER_LESSON = [
  'Kevser suresi Kur’an’ın en kısa suresidir. Üç kısa ayettir, kelime sayısı en az olan suredir.',
  'Kevser, çok bol hayır ve iyilik demektir. Anlamındaki boşlukları doldur, mühür açılacak.',
];
/** Diyanet meali (Kevser, 1-3). parts boşluklarla sırayla birleşir. */
export const KEVSER = {
  parts: [
    '(Ey Muhammed!) Şüphesiz biz sana ',
    '’i verdik. Şimdi sen Rabbin için ',
    ' kıl ve ',
    ' kes. Asıl soyu kesik olan, şüphesiz sana kin besleyendir.',
  ],
  blanks: ['KEVSER', 'NAMAZ', 'KURBAN'],
  others: ['ZEMZEM', 'ORUÇ', 'HEDİYE'],
};
export const KEVSER_HINTS = [
  'Surenin adı ilk boşlukta saklı.',
  'Allah’a şükrün iki yolu: namaz kılmak ve kurban kesmek.',
];
export const KEVSER_DONE = ['Kevser Mührü açıldı! Allah’ın verdiği nimetlere namazla ve kurbanla şükrederiz.'];

export const UNIT3_OUTRO = [
  'Kur’an Evi’nin pencerelerinden ışık taşıyor evlat.',
  'Kur’an’ı okumak, anlamak ve onunla yaşamak en güzel yoldur.',
  'Üçüncü üniteyi de tamamladın. Kıyıda Kıssalar Limanı’nın yeri seni bekliyor.',
];

export const SUMMARY3: { title: string; points: string[] }[] = [
  {
    title: 'Kur’an’ın iç düzeni',
    points: ['Kur’an’ın her bir cümlesine ayet, ayetlerden oluşan bölümlere sure denir. Kur’an 114 suredir.', 'Cüz, yaklaşık 20 sayfalık okuma bölümüdür. Kur’an 30 cüze ayrılır.'],
  },
  {
    title: 'Kur’an’ın özellikleri',
    points: [
      'Kur’an Allah’ın sözüdür; Hz. Muhammed’e Arapça olarak, yaklaşık 23 yılda indirilmiştir.',
      'Bütün insanlığa gönderilmiştir ve Allah tarafından korunmuştur.',
      'Mushafın ilk suresi Fâtiha, son suresi Nâs’tır.',
    ],
  },
  {
    title: 'Kur’an’ın ana konuları',
    points: ['İnanç, ibadet, ahlak ve kıssalar Kur’an’ın ana konularıdır.'],
  },
  {
    title: 'Kevser suresi',
    points: ['Kur’an’ın en kısa suresidir. Üç kısa ayettir, kelime sayısı en azdır.', 'Allah’ın verdiği bol nimete namaz kılarak ve kurban keserek şükrederiz.'],
  },
];
