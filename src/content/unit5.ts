import type { StepId } from '../core/state';

/** 5. Ünite: Mimarimizde Dinî Motifler. Bütün metinler öğretmen onayı bekler (docs/ACIK_KONULAR.md). */

export const UNIT5_INTRO = [
  'Şehrimiz büyüdü evlat. Şimdi onu ustaların eliyle güzelleştirme zamanı.',
  'İnancımız mimarimize de yön verdi. Camiler, medreseler ve çeşmeler bunun izlerini taşır.',
  'Arsaya dokun. Mimar Ocağı’nı kurduğunda ustalar sana sanatlarını gösterecek.',
];

export const REMINDERS5: Partial<Record<StepId, string>> = {
  'mimar-insa': 'Arsa seni bekliyor. Mimar Ocağı’nı kuralım.',
  kulliye: 'Külliyenin yapıları karışmış. Her yapıyı göreviyle eşleyelim.',
  'cami-ic': 'Ulu Cami’nin içinde bazı yerlerin adı kaybolmuş. Onları yerine koyalım.',
  'cami-dis': 'Şimdi caminin dışına bakalım. Her parçayı yerinde göster.',
  sanatlar: 'Ustaların tezgâhlarında sanat eserleri var. Her sanatı tarifiyle eşle.',
  ornekler: 'İki kâse iki güzel mescidi bekliyor. Kartları ayıralım.',
  usta: 'Son görev Usta Mührü. Öğrendiklerini bir cümlede topla.',
};

export const BUILT5 = [
  'Maşallah, Mimar Ocağı kuruldu! Ustaların tezgâhları hazır.',
  'Ocağa dokun evlat. Camilerin süsünü ve yapısını burada öğreneceğiz.',
];

export const KULLIYE_LESSON = [
  'Külliye, caminin çevresinde kurulan yapıların hepsine birden verilen addır.',
  'Her yapı insanlara bir hizmet sunar. Yapıları görevleriyle eşle.',
];
export const KULLIYE = [
  { name: 'Cami', meaning: 'İbadet etmek' },
  { name: 'Medrese', meaning: 'Eğitim ve öğretim' },
  { name: 'Çeşme', meaning: 'Su içmek ve su almak' },
  { name: 'Kervansaray', meaning: 'Yolcuların konaklaması' },
  { name: 'Aşevi (İmaret)', meaning: 'Yemek dağıtmak' },
  { name: 'Şifahane', meaning: 'Hastaları tedavi etmek' },
];
export const KULLIYE_HINTS = [
  'Medrese okuldur, şifahane hastanedir.',
  'Kervansaray yolcuların, imaret açların yeridir.',
];
export const KULLIYE_DONE = ['Harika! Külliye, ibadetle birlikte eğitimi, sağlığı ve yardımlaşmayı bir araya getirir.'];

export const CAMI_IC_LESSON = [
  'Mihrap, imamın namaz kıldırdığı ve kıbleyi gösteren yerdir. Minber, cuma ve bayramda hutbe okunan basamaklı yerdir.',
  'Vaaz kürsüsünde vaaz verilir. Mahfil, caminin içindeki yüksekçe bölümdür; müezzinler orada durur.',
  'Her adı caminin içinde doğru yere koy.',
];
/** Konumlar Task 4’te bu kimliklere göre verilir. */
export const CAMI_IC = [
  { id: 'mihrap', label: 'Mihrap' },
  { id: 'minber', label: 'Minber' },
  { id: 'kursu', label: 'Vaaz kürsüsü' },
  { id: 'mahfil', label: 'Mahfil' },
];
export const CAMI_IC_HINTS = [
  'Mihrap kıble duvarının ortasındadır; minber onun hemen yanındadır.',
  'Kürsü minberden alçaktır. Mahfil yüksekte, balkon gibidir.',
];
export const CAMI_IC_DONE = ['Doğru! Mihrap, minber, kürsü ve mahfil caminin içini düzenler.'];

export const CAMI_DIS_LESSON = [
  'Minare ezan okunan ince uzun kuledir. Şerefe, minarenin etrafındaki balkondur.',
  'Kubbe caminin yuvarlak çatısıdır. Şadırvanda abdest alınır. Son cemaat yeri, caminin girişindeki revaklı bölümdür.',
  'Her parçayı Ulu Cami’nin dışında doğru yere koy.',
];
/** Konumlar Task 4’te bu kimliklere göre verilir. */
export const CAMI_DIS = [
  { id: 'minare', label: 'Minare' },
  { id: 'serefe', label: 'Şerefe' },
  { id: 'kubbe', label: 'Kubbe' },
  { id: 'sadirvan', label: 'Şadırvan' },
  { id: 'soncemaat', label: 'Son cemaat yeri' },
];
export const CAMI_DIS_HINTS = [
  'Şerefe minarenin üstündedir; kubbe caminin tam üstündedir.',
  'Şadırvan avludadır. Son cemaat yeri kapının önündedir.',
];
export const CAMI_DIS_DONE = ['Maşallah! Minaresi, şerefesi, kubbesi ve şadırvanıyla Ulu Cami tamam.'];

export const SANATLAR_LESSON = [
  'Camilerimiz pek çok sanatla süslenir. Her sanatın kendine özgü bir ustalığı vardır.',
  'Her sanatın adını tarifiyle eşle.',
];
export const SANATLAR = [
  { name: 'Hat', meaning: 'Güzel yazı sanatı' },
  { name: 'Tezhip', meaning: 'Altınla süsleme sanatı' },
  { name: 'Çini', meaning: 'Boyalı pişmiş toprak süsleme' },
  { name: 'Ebru', meaning: 'Su üstünde boyayla resim yapma' },
  { name: 'Minyatür', meaning: 'Küçük ve ayrıntılı resim' },
  { name: 'Oymacılık', meaning: 'Taşa ve ahşaba kabartma oyma' },
];
export const SANATLAR_HINTS = [
  'Hat yazıyla, tezhip altınla, ebru suyla ilgilidir.',
  'Çini fırında pişer; oymacılık taşı ve ahşabı işler.',
];
export const SANATLAR_DONE = ['Harika! Hat, tezhip, çini, ebru, minyatür ve oymacılık camilerimizi güzelleştirir.'];

export const ORNEKLER_LESSON = [
  'Mescid-i Nebevi Medine’de, Mescid-i Aksa Kudüs’tedir. İkisi de Müslümanlar için çok kıymetlidir.',
  'Her kartı ait olduğu mescidin kâsesine koy.',
];
export const ORNEKLER_BINS = { nebevi: 'Mescid-i Nebevi', aksa: 'Mescid-i Aksa' } as const;
export const ORNEKLER_CARDS: { text: string; bin: keyof typeof ORNEKLER_BINS }[] = [
  { text: 'Medine’dedir.', bin: 'nebevi' },
  { text: 'Peygamberimiz yaptırmıştır.', bin: 'nebevi' },
  { text: 'Peygamberimizin kabri yanındadır.', bin: 'nebevi' },
  { text: 'Kudüs’tedir.', bin: 'aksa' },
  { text: 'Müslümanların ilk kıblesidir.', bin: 'aksa' },
  { text: 'Miraç yolculuğu ile ilgilidir.', bin: 'aksa' },
];
export const ORNEKLER_HINTS = [
  'Peygamberimiz Medine’ye hicret edince orada bir mescit yaptı.',
  'Kâbe’den önce Müslümanlar Kudüs’e dönerek namaz kılardı.',
];
export const ORNEKLER_DONE = ['Doğru! Mescid-i Nebevi Medine’de, Mescid-i Aksa Kudüs’tedir.'];

export const USTA_LESSON = [
  'Usta Mührü son görevdir evlat. Bu ünitede öğrendiklerini bir cümlede topla.',
  'Boşlukları doğru sözcüklerle doldur. Şehrine bir külliye halkası eklenecek.',
];
/** parts boşluklarla sırayla birleşir. */
export const USTA = {
  parts: [
    'Camide imamın namaz kıldırdığı, kıbleyi gösteren yere ',
    ' denir. Cuma günü hutbe okunan basamaklı yer ',
    '’dir. Ezan okunan ince uzun kuleye ',
    ' denir. Cami, medrese, çeşme ve aşevinin bir arada olduğu yapılara ',
    ' denir.',
  ],
  blanks: ['MİHRAP', 'MİNBER', 'MİNARE', 'KÜLLİYE'],
  others: ['KUBBE', 'ŞEREFE', 'KÜRSÜ'],
};
export const USTA_HINTS = [
  'Önce caminin içi, sonra dışı, en sonunda bütün yapılar.',
  'Mihrap kıbleyi gösterir, minber basamaklıdır, minare kuledir.',
];
export const USTA_DONE = ['Usta Mührü açıldı! Şehrine bir külliye halkası eklendi.'];

export const UNIT5_OUTRO = [
  'Bak evlat, şehrin ışıl ışıl! Ustaların eli her köşeye değdi.',
  'İnancımız ibadetimize, ibadetimiz de sanatımıza ve mimarimize güzellik kattı.',
  'Beşinci üniteyi de tamamladın.',
];
/** Bütün üniteler bitince yılı kapatan konuşma. */
export const ALL_DONE5 = [
  'Bütün üniteleri tamamladın evlat. Yolculuğumuzun sonuna geldik.',
  'Allah’ı tanıdın, namazı öğrendin, Kur’an’la buluştun, peygamberlerin kıssalarını dinledin, ustalardan sanat öğrendin.',
  'Öğrendiklerini hayatında yaşa. Şehrin hep seninle büyüsün. Allah’a emanet ol.',
];

export const SUMMARY5: { title: string; points: string[] }[] = [
  {
    title: 'Külliye',
    points: [
      'Caminin çevresinde kurulan yapılara külliye denir.',
      'Cami ibadet, medrese eğitim, şifahane tedavi, imaret yemek, kervansaray konaklama, çeşme su içindir.',
    ],
  },
  {
    title: 'Caminin bölümleri',
    points: [
      'İçinde: mihrap, minber, vaaz kürsüsü ve mahfil.',
      'Dışında: minare, şerefe, kubbe, şadırvan ve son cemaat yeri.',
    ],
  },
  {
    title: 'Süsleme sanatları',
    points: ['Hat güzel yazı, tezhip altınla süsleme, çini boyalı pişmiş topraktır.', 'Ebru su üstünde boyayla, minyatür küçük resimle, oymacılık kabartmayla yapılır.'],
  },
  {
    title: 'Cami örnekleri',
    points: [
      'Mescid-i Nebevi Medine’dedir; Peygamberimiz yaptırmıştır, kabri yanındadır.',
      'Mescid-i Aksa Kudüs’tedir; Müslümanların ilk kıblesidir, Miraç yolculuğuyla ilgilidir.',
    ],
  },
];
