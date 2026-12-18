import type { StepId } from '../core/state';

/** 4. Ünite: Peygamber Kıssaları. Bütün metinler öğretmen onayı bekler (docs/ACIK_KONULAR.md). */

export const UNIT4_INTRO = [
  'Kıyıda dalgalar sakin evlat. Buraya bir iskele ve bir fener kuracağız.',
  'Allah, insanlara yol göstersin diye peygamberler gönderdi. Onların kıssaları bize öğüt verir.',
  'Arsaya dokun. Kıssalar Limanı’nı kurduğunda her gemi bir ders getirecek.',
];

export const REMINDERS4: Partial<Record<StepId, string>> = {
  'liman-insa': 'Kıyıdaki arsa seni bekliyor. Kıssalar Limanı’nı kuralım.',
  elciler: 'İskeledeki kartlar peygamberlerin özelliklerini anlatıyor. Onları eşleyelim.',
  nuh: 'Limandaki tekne Hz. Nuh’un kıssasını bekliyor. Olayları sıraya koyalım.',
  ibrahim: 'Hz. İbrahim’in kıssası seni bekliyor. Olayları öğütleriyle eşle.',
  'musa-isa': 'İki kâse var: biri Hz. Musa’nın, biri Hz. İsa’nın. Kartları ayıralım.',
  ululazm: 'Fenerin beş ışığı sönük. Beş büyük peygamberin adını diz.',
  kureys: 'Son görev Kureyş Mührü. Kureyş suresinin anlamını tamamla.',
};

export const BUILT4 = [
  'Maşallah, Kıssalar Limanı kuruldu! Fenerin ışığı denize uzanıyor.',
  'İskeleye dokun evlat. Peygamberlerin kıssalarını burada dinleyeceğiz.',
];

export const ELCILER_LESSON = [
  'Peygamberler Allah’ın elçileridir. Allah’ın mesajını insanlara ulaştırırlar.',
  'Bütün peygamberlerin ortak beş özelliği vardır. Her özelliği anlamıyla eşle.',
];
export const ELCILER = [
  { name: 'Sıdk', meaning: 'Doğruluk, her zaman doğru söylemek' },
  { name: 'Emanet', meaning: 'Güvenilir olmak' },
  { name: 'Fetânet', meaning: 'Akıllı ve anlayışlı olmak' },
  { name: 'Tebliğ', meaning: 'Allah’ın mesajını insanlara iletmek' },
  { name: 'İsmet', meaning: 'Günah işlemekten korunmuş olmak' },
];
export const ELCILER_HINTS = [
  'Sıdk sadakatle, emanet güvenle ilgilidir.',
  'Fetânet zekâ, tebliğ duyurmak, ismet günahsızlık demektir.',
];
export const ELCILER_DONE = ['Doğru! Peygamberler doğru sözlü, güvenilir, akıllı ve günahsızdır; Allah’ın mesajını eksiksiz iletirler.'];

export const NUH_LESSON = [
  'Hz. Nuh, kavmini yıllarca tek Allah’a inanmaya çağırdı. Çok azı ona inandı.',
  'Kıssanın olaylarını baştan sona sırala. Bittiğinde kıssanın öğüdü parlayacak.',
];
/** farz: kıssanın öğüdünü (sabır ve sebat) taşıyan, sonunda parlayan kartlar. */
export const NUH = [
  { card: 'Davet', text: 'Hz. Nuh, kavmini yıllarca sabırla tek Allah’a inanmaya çağırdı.', farz: true },
  { card: 'Alay', text: 'Kavminin çoğu onu dinlemedi, onunla alay etti.', farz: false },
  { card: 'Gemi', text: 'Allah’ın emriyle, alaylara aldırmadan büyük bir gemi yaptı.', farz: true },
  { card: 'Binme', text: 'İnananlar ve her canlıdan birer çift gemiye bindi.', farz: false },
  { card: 'Kurtuluş', text: 'Allah, gemideki inananları kurtardı.', farz: false },
];
export const NUH_HINTS = [
  'Kıssa davetle başlar, kurtuluşla biter.',
  'Gemi yapılmadan kimse binemez. Alay edenler, davetten sonra gelir.',
];
export const NUH_DONE = ['Kıssanın öğüdü: sabır ve sebat. Hz. Nuh, alaylara rağmen yolundan dönmedi.'];

export const IBRAHIM_LESSON = [
  'Hz. İbrahim, putlara tapan bir toplum içinde yalnızca Allah’a inandı.',
  'Ateş, Allah’ın emriyle onun için serin ve esenlik oldu. Her olayı bize verdiği öğütle eşle.',
];
/** name: kıssadaki olay; meaning: olayın öğüdü. */
export const IBRAHIM = [
  { name: 'Putlar yerine tek Allah’a inandı', meaning: 'Yalnızca Allah’a inanmak ve O’na kulluk etmek' },
  { name: 'Ateş, Allah’ın emriyle onu yakmadı', meaning: 'Allah’a güvenip dayanmak (tevekkül)' },
  { name: 'Misafirlerini güzelce ağırladı', meaning: 'Misafirperver olmak' },
  { name: 'Kâbe’yi oğlu Hz. İsmail ile yaptı', meaning: 'Birlikte çalışmak ve yardımlaşmak' },
];
export const IBRAHIM_HINTS = [
  'Tevekkül, elinden geleni yapıp Allah’a güvenmektir.',
  'Kâbe’yi baba oğul birlikte yaptılar. Misafir ağırlamak cömertliktir.',
];
export const IBRAHIM_DONE = ['Maşallah evlat! Allah’a güvenen Hz. İbrahim’e ateş serin ve esenlik oldu. O bize tevhidi, tevekkülü ve cömertliği öğretir.'];

export const MUSA_ISA_LESSON = [
  'Hz. Musa’ya Tevrat, Hz. İsa’ya İncil verildi. İkisi de insanları tek Allah’a çağırdı.',
  'Her kartı ait olduğu peygamberin kâsesine koy.',
];
export const MUSA_ISA_BINS = { musa: 'Hz. Musa', isa: 'Hz. İsa' } as const;
export const MUSA_ISA_CARDS: { text: string; bin: keyof typeof MUSA_ISA_BINS }[] = [
  { text: 'Asa', bin: 'musa' },
  { text: 'Firavun’u tek Allah’a davet', bin: 'musa' },
  { text: 'Denizin Allah’ın izniyle yarılması', bin: 'musa' },
  { text: 'Tevrat', bin: 'musa' },
  { text: 'Gökten inen sofra', bin: 'isa' },
  { text: 'İncil', bin: 'isa' },
  { text: 'Hastaları Allah’ın izniyle iyileştirmesi', bin: 'isa' },
  { text: 'Hz. Meryem’in oğlu', bin: 'isa' },
];
export const MUSA_ISA_HINTS = [
  'Hz. Musa’nın kıssasında Firavun, asa ve deniz vardır.',
  'Hz. İsa’nın annesi Hz. Meryem’dir; ona İncil verilmiştir.',
];
export const MUSA_ISA_DONE = ['Maşallah! Mucizeler Allah’ın izniyle gerçekleşir ve peygamberin doğruluğunu gösterir.'];

export const ULULAZM_LESSON = [
  'Peygamberlerin içinde zorluklara en çok sabreden beş peygambere ülülazm denir.',
  'Fenerin her ışığı için bir peygamberin adını harflerden diz.',
];
export const ULULAZM = ['NUH', 'İBRAHİM', 'MUSA', 'İSA', 'MUHAMMED'];
export const ULULAZM_HINTS = [
  'Bu ünitede kıssalarını öğrendiğin peygamberleri hatırla.',
  'Sonuncusu bizim peygamberimizdir.',
];
export const ULULAZM_DONE = ['Fenerin beş ışığı yandı! Hz. Nuh, Hz. İbrahim, Hz. Musa, Hz. İsa ve Hz. Muhammed ülülazm peygamberlerdir.'];

export const KUREYS_LESSON = [
  'Kureyş, Peygamberimizin kabilesidir. Mekke’de yaşarlardı ve kışın, yazın ticaret yolculuğuna çıkarlardı.',
  'Anlamındaki boşlukları doldur, mühür açılacak.',
];
/** Diyanet meali (Kureyş, 1-4). parts boşluklarla sırayla birleşir. */
export const KUREYS = {
  parts: [
    'Kureyş’e kolaylaştırıldığı, kış ve ',
    ' yolculukları onlara kolaylaştırıldığı için, onlar da bu evin (Kâbe’nin) ',
    ' kulluk etsinler. O Rab ki, onları açlıktan kurtarıp ',
    ' ve her türlü korkudan emin kıldı.',
  ],
  blanks: ['YAZ', 'RABBİNE', 'DOYURDU'],
  others: ['BAHAR', 'GÜNEŞE', 'UYUTTU'],
};
export const KUREYS_HINTS = [
  'Kış yolculuğunun karşılığı hangi mevsimdir?',
  '“Bu ev” Kâbe’dir. Kulluk yalnızca onun Rabbine yapılır. Açlığın karşıtı doymaktır.',
];
export const KUREYS_DONE = ['Kureyş Mührü açıldı! Bize verilen güven ve bolluk için Allah’a şükrederiz.'];

export const UNIT4_OUTRO = [
  'Fenerin ışığı bütün denize yayıldı evlat.',
  'Peygamberlerin kıssaları bize sabrı, tevekkülü ve doğruluğu öğretir.',
  'Dördüncü üniteyi de tamamladın. Mimar Ocağı’nın ustaları seni bekliyor.',
];

export const SUMMARY4: { title: string; points: string[] }[] = [
  {
    title: 'Allah’ın elçileri',
    points: [
      'Peygamberler, Allah’ın mesajını insanlara ileten elçilerdir.',
      'Ortak özellikleri: sıdk (doğruluk), emanet (güvenilirlik), fetânet (akıllılık), tebliğ (iletmek), ismet (günahsızlık).',
    ],
  },
  {
    title: 'Hz. Nuh',
    points: ['Kavmini yıllarca sabırla tek Allah’a çağırdı, alaylara rağmen gemiyi yaptı.', 'Allah, gemideki inananları kurtardı. Öğüdü: sabır ve sebat.'],
  },
  {
    title: 'Hz. İbrahim',
    points: ['Putlar yerine yalnızca Allah’a inandı. Ateş, Allah’ın emriyle onu yakmadı.', 'Misafirperverdi; Kâbe’yi oğlu Hz. İsmail ile birlikte yaptı.'],
  },
  {
    title: 'Hz. Musa ve Hz. İsa',
    points: ['Hz. Musa’ya Tevrat verildi; Firavun’u tek Allah’a davet etti.', 'Hz. İsa, Hz. Meryem’in oğludur; ona İncil verildi.'],
  },
  {
    title: 'Ülülazm peygamberler ve Kureyş suresi',
    points: [
      'Ülülazm peygamberler: Hz. Nuh, Hz. İbrahim, Hz. Musa, Hz. İsa ve Hz. Muhammed.',
      'Kureyş suresi, Allah’ın verdiği güven ve bolluk için O’na kulluk etmeyi öğretir.',
    ],
  },
];
