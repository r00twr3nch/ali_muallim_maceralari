import type { StepId } from '../core/state';

/** Ali Muallim'in bütün sözleri ve ders metinleri. Ayetler meal olarak verilir. */

export const INTRO = [
  'Hoş geldin evlat. Ben Ali Muallim. Seni uzun zamandır bekliyordum.',
  'Burası Bilgelik Şehri. Bir zamanlar ilimle, iyilikle ışıldardı. Şimdi bir köşesini Çöl Sisi kapladı.',
  'Sisin ardında eski bir kapı var. Onu ancak öğrenen ve düşünen biri açabilir.',
  'Önce bir Rasathane kuralım. Gökyüzüne bakmayı öğrenen, sisin içinde de yolunu bulur.',
];

/** Şehirde Ali Muallim'e dokununca söylenir. */
export const REMINDERS: Partial<Record<StepId, string>> = {
  insa: 'Sağdaki boş arsayı görüyor musun evlat? Oraya bir Rasathane kuralım.',
  yorunge: 'Rasathane hazır. Teleskoba dokun, gezegenler seni bekliyor.',
  'ayet-rahman': 'Gökyüzünde dört ayetin izi saklı. Rasathaneye dön ve ilkini bul.',
  'ayet-mulk': 'Sıradaki iz, göğün kusursuzluğunu anlatıyor. Teleskoba geri dön.',
  'ayet-nahl': 'Minik bir canlının adı şifrelenmiş. Rasathanede onu çözelim.',
  'ayet-enam': 'Son iz toprağın altında başlıyor. Teleskobu bir kez daha çevir.',
  tevhit: 'Sis dağıldı, eski kapı göründü. Üzerindeki Tevhit Mührü’nü tamamlamalısın.',
  esma: 'Mühür parlıyor. Geriye kapının üç taşlı kilidi kaldı.',
};
export const ALL_DONE = [
  'Birinci üniteyi tamamladın evlat. Şehrin seninle güzelleşiyor.',
  'Binalarını kurmaya devam et. Arınma Şadırvanı’nın yolu yakında açılacak.',
];

export const BUILT = [
  'Maşallah, Rasathane yükseldi! Bak, sis de dağılıyor.',
  'Teleskoba dokun evlat. Gökyüzünün sana anlatacakları var.',
];

export const ORBIT_LESSON = [
  'Evrendeki her şey mükemmel bir ölçü ve uyum içindedir evlat.',
  'Dünyamız güneşe biraz daha yakın olsaydı kavrulurduk, uzak olsaydı donardık.',
  'Yaratıcının koyduğu bu kusursuz ölçüye biz kader deriz.',
  'Şu gezegenlere bak, yörüngelerinden çıkmışlar. Çekim sürgüsüyle onları yerlerine oturt.',
];
export const ORBIT_DONE = ['İşte düzen! Her gezegen kendi yolunda. Şimdi sana bir sorum var.'];

export const SKY_LESSON = [
  'Şimdi Ayet Avı’na çıkıyoruz. Gökyüzünde dört iz saklı, her biri bir ayete götürür.',
  'Teleskobu parmağınla kaydır. Yazan koordinatları tam ortaya getir ve biraz bekle.',
];

export const VERSES: Partial<Record<StepId, { title: string; text: string; source: string; after: string }>> = {
  'ayet-rahman': {
    title: 'Güneş ve Ay',
    text: 'Güneş ve Ay bir hesaba göre hareket eder.',
    source: 'Rahmân suresi, 5. ayet',
    after: 'Güneş bir gün bile yolunu şaşırmaz evlat. Bu düzen, bir düzenleyeni gösterir.',
  },
  'ayet-mulk': {
    title: 'Kusursuz Gök',
    text: 'Rahmân’ın yaratmasında hiçbir uyumsuzluk göremezsin. Gözünü çevir de bak, bir bozukluk görebiliyor musun?',
    source: 'Mülk suresi, 3. ayet',
    after: 'Gördün mü? Çatlak gökte değil, bizim merceğimizdeymiş. Gök kusursuz.',
  },
  'ayet-nahl': {
    title: 'Şifreli Canlı',
    text: 'Rabbin ona şöyle ilham etti: “Dağlardan, ağaçlardan ve insanların yaptığı çardaklardan kendine evler edin.”',
    source: 'Nahl suresi, 68. ayet',
    after: 'Arı! Peteğini şaşmaz bir ölçüyle örer. Bunu ona öğreten Allah’tır.',
  },
  'ayet-enam': {
    title: 'Topraktaki Sır',
    text: 'Şüphesiz Allah, taneyi ve çekirdeği yarıp filizlendirendir.',
    source: 'En’âm suresi, 95. ayet',
    after: 'Küçücük bir tohumdan koca bir ağaç çıkar. Ne büyük bir sanat, değil mi?',
  },
};
export const SKY_DONE = [
  'Dört izi de buldun! Çölün ortasındaki eski kapı artık seni tanıyor.',
  'Kapıya dokun evlat. Üzerindeki mühür tamamlanmayı bekliyor.',
];

export const TEVHIT_LESSON = [
  'Bu, Tevhit Mührü. Tevhit, Allah’ın bir ve tek olduğuna inanmaktır.',
  'Dört köşesindeki cümleler yarım kalmış. Doğru sözcükleri yerlerine taşı.',
];
export const TEVHIT = [
  { before: 'Yalnızca Allah’a', word: 'İBADET', after: 'edilir.' },
  { before: 'Allah’a hiçbir', word: 'ORTAK', after: 'koşulmaz.' },
  { before: 'Evrenin yaratıcısı ve', word: 'SAHİBİ', after: 'Allah’tır.' },
  { before: 'Allah, yarattıklarına', word: 'BENZEMEZ', after: '' },
];
export const TEVHIT_HINTS = [
  'Her cümleyi sözcükle birlikte sesli oku. Kulağına doğru geliyor mu?',
  '“Koşulmaz” sözcüğünün önüne ORTAK, “edilir” sözcüğünün önüne İBADET yakışır.',
];
export const TEVHIT_DONE = ['Mühür tamamlandı! Allah birdir, eşi ve benzeri yoktur.'];

export const ESMA_LESSON = [
  'Son kilide geldik. Esma-i Hüsna, Allah’ın en güzel isimleridir.',
  'Taşların üzerinde numaralı isimler var. Anlamı verilen ismi bul, taşına dokun.',
];
/** Taş numarası, sıradaki yerdir. Şifre: 4 - 6 - 3. */
export const ESMA_STONES = [
  { name: 'RAHMÂN', meaning: 'Çok merhametli olan' },
  { name: 'HÂLIK', meaning: 'Yaratan' },
  { name: 'SEMÎ', meaning: 'Her şeyi işiten' },
  { name: 'KADÎR', meaning: 'Her şeye gücü yeten' },
  { name: 'BASÎR', meaning: 'Her şeyi gören' },
  { name: 'ALÎM', meaning: 'Her şeyi bilen' },
];
export const ESMA_CODE = [4, 6, 3];
export const ESMA_HINTS = [
  'İsimlerin benzerlerini düşün: kudret güç demektir, ilim bilgi demektir.',
  'KADÎR gücü yeten, ALÎM bilen, SEMÎ işiten demektir.',
];

export const OUTRO = [
  'Kapı açıldı evlat! İlminle sisi dağıttın, mührü tamamladın.',
  'Unutma: evrendeki her düzen, bize onu yaratanı hatırlatır.',
  'Sırada Arınma Şadırvanı var. Namazın sırlarını orada birlikte öğreneceğiz.',
];

export const ARENA_LESSON = [
  'Burası Bilgelik Arenası evlat. Burada kılıç değil, bilgi konuşur.',
  'Doğru cevap vermek yetmez, çabuk da olmalısın. Her saniye puanından eksilir.',
];
export const DUEL_WON = ['Maşallah! Bilgin de yüreğin gibi parlıyor.'];
export const DUEL_LOST = ['Üzülme evlat. Yanlışını gören, doğruya bir adım daha yaklaşır.'];

export const SUMMARY: { title: string; points: string[] }[] = [
  {
    title: 'Evrendeki ölçü ve düzen',
    points: [
      'Güneş, Ay ve gezegenler belirli bir ölçüye göre hareket eder.',
      'Allah her şeyi bir ölçüye göre yaratmıştır (Furkan, 2).',
      'Gökyüzünden küçücük bir arıya kadar her şey bu düzenin parçasıdır.',
    ],
  },
  {
    title: 'Kader',
    points: ['Kader; ölçü, uyum ve düzen anlamına gelir.', 'Allah’ın evrene koyduğu ölçüyü anlatır.'],
  },
  {
    title: 'Tevhit',
    points: [
      'Tevhit, Allah’ın bir ve tek olduğuna inanmaktır.',
      'Yalnızca Allah’a ibadet edilir, O’na ortak koşulmaz.',
      'Allah yarattıklarına benzemez.',
    ],
  },
  {
    title: 'Esma-i Hüsna',
    points: [
      'Esma-i Hüsna, Allah’ın en güzel isimleridir.',
      'Kadîr: her şeye gücü yeten. Alîm: her şeyi bilen. Semî: her şeyi işiten.',
      'Basîr: her şeyi gören. Hâlık: yaratan. Rahmân: çok merhametli olan.',
    ],
  },
];
