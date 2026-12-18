# Bilgelik Şehri: Oyun Tasarım Dokümanı

Proje sahibinin anlattıklarının düzenlenmiş hâlidir. Çelişkili veya eksik noktalar burada
değiştirilmedi; [ACIK_KONULAR.md](ACIK_KONULAR.md) dosyasında listelendi.

## 1. Genel bakış

| | |
|---|---|
| Tür | Şehir kurma + eğitici mini oyunlar |
| Teknoloji | Web. İlk taslaktaki Unity (C#) kararından vazgeçildi. |
| Platform | Web tarayıcısı: telefon, tablet, bilgisayar, akıllı tahta |
| İlk sürüm kapsamı | 5. sınıf Din Kültürü ve Ahlak Bilgisi, 1.-5. ünite (3.-5. üniteler MEB programına göre eklendi) |
| Bütçe modeli | Yapay zekâ destekli düşük bütçeli üretim (~70.000 TL) |

### Oyun döngüsü

1. **Keşif ve inşa:** Maliyeti öde, binayı kur.
2. **Canlı ders (hikâye):** Ali Muallim ile konuş.
3. **Aksiyon (mini oyun):** Görevi tamamla, kaynağı katla.

### Ali Muallim ve ses

- Oyundaki seslendirmeleri ve konuşmaları Ali Muallim yapar.
- Sesi bilge, yaşlı ve gizemlidir.
- Görev verilirken veya Ali Muallim konuşurken gizemli, heyecanlı bir müzik çalar.

### Görsel dil

- Stylized 2.5D izometrik vektör / low poly; temiz, pastel, gözü yormayan (örnek: Clash of Clans, Monument Valley).
- Palet: turkuaz, zümrüt yeşili, altın sarısı, sıcak toprak tonları.
- Karakterler: büyük gözlü, sevimli, chibi tarzı tarihî ve kurgusal figürler.
- Şiddet, silah ve korkutucu öge kesinlikle yok.
- MEB / TÜBİTAK onayına uygun olmalı.

## 2. Ana şehir ekranı

- **Üst butonlar (hep açık):** Öğretmen, Okul Yöneticisi, Konu Özeti, Etkinlik, Düello. Öğretmen ve yönetici buradan görev ve puan ekler.
- **Sol üst:** profil resmi (seçilen karakter), seviye barı, sınıf.
- **Üst orta (ekonomi):**
  - Hazine: dönen altın animasyonu
  - Bilgi Puanı: parıldayan mavi atom / küre
  - İyilik Enerjisi: şehrin ahlak durumuna göre dolup boşalan yeşil kalp
- **Sağ üst:** Ebeveyn / Öğretmen Girişi.
- **Sağ alt:** İnşa Et, Görev Defteri (Ali Muallim'in aktif ödevleri), Harita / Sefer (üst sınıflar ve diğer tarihî şehirler).

## 3. Binalar ve ekonomi

| Bina | Maliyet | Üretim / fayda | Müfredat ilişkisi |
|---|---|---|---|
| Köy Konağı (merkez) | Başlangıçta var | Şehir sınırlarını belirler | Genel ilerleme, sınıf seçimi |
| Beytülhikme (kütüphane) | 300 Hazine | Saatte +10 Bilgi | İnanç ve ibadet |
| Aşevi ve Şifahane | 500 Hazine | Saatte +15 İyilik | Zekât, sadaka, yardımlaşma |
| Zanaat Atölyesi | 200 Bilgi | Saatte +20 Hazine | Helal kazanç, emek, rızık |
| Rasathane | 400 Hazine | Saatte +5 Bilgi, +5 İyilik | Kader, kaza, evrendeki düzen |

## 4. Seviye 1: Allah İnancı (Evrendeki Düzen)

**1.1 İnşa.** Ali Muallim'in giriş sesi çalar. Oyuncu 200 Hazine harcayarak Rasathane kurar.

**1.2 Ayet Avı.** 2.5D teleskop vizöründe koordinat bazlı odaklama.

| Kaynak | Görev | Ödül |
|---|---|---|
| s. 23, Rahmân 5 | Doğru cevap: "Ölçü ve Hesap" | +100 Bilgi |
| s. 25, Mülk 3 | Ekrandaki çatlaklar kaydırma hareketiyle tamir edilir | +150 Maneviyat |
| Nahl 68 | "B R I", 1 harf geri kaydırma → ARI | |
| En'âm 95 | "M U H O T" anagramı → TOHUM | |

**1.3 Tevhit Mührü (s. 27).** Tevhit çarkının 4 köşesine tanımlar sürüklenir: İBADET, ORTAK, SAHİBİ, BENZEMEZ.

**1.4 Esma-i Hüsna Kilidi (s. 41).** Kapıya 4 - 6 - 3 girilir (KADÎR, ÂLİM, SEMÎ) ve Seviye 2 açılır.

### Kader ve evrendeki düzen bölümü

- Rasathane, kilitli "Çöl Sisi" bölgesini açar.
- **Ders ekranı:** Kitap arayüzünde dönen güneş sistemi. Ali Muallim: "Evlat, eğer dünyamız güneşe biraz daha yakın olsaydı kavrulurduk, uzak olsaydı donardık. Yaratıcının koyduğu bu kusursuz dengeye ve ölçüye ne diyoruz?" Ekranda "KADER = ÖLÇÜ, UYUM, MÜKEMMELLİK" parlar.
- **Alternatif ders metni:** "Evrendeki her şey mükemmel bir ölçü ve uyum içindedir evlat. Gezegenlerin yörüngeleri, suyun kaldırma kuvveti, hücrelerimizin yapısı... İslam'da biz bu ilahi ölçüye Kader deriz. Şimdi teleskobu ayarla ve gökyüzündeki bu muazzam düzeni keşfet!"
- **Mini oyun, Yörünge Düzenleyici:** Sabit güneşin etrafında yörüngesinden çıkmış Dünya, Mars ve Jüpiter. Gezegenlerde hız değeri yazar (V=40, V=90). Alttaki Yerçekimi Sürgüsü ile gezegenler doğru yörüngeye oturtulur; oturan gezegen yeşil parlar. (İlk taslakta gezegenler parmakla sürükleniyordu.)
- **Pekiştirme soruları:**
  - "O, her şeyi yaratmış ve bir ölçüye göre düzenlemiştir" ayeti hangi surededir? **A) Furkan** B) Bakara C) Yasin
  - Gök cisimlerinin düzenli hareketi Allah'ın hangi sıfatıyla ilgilidir? A) Kudret B) Tekvin C) İlim
- Doğru cevapta Rasathane çalışır ve şehre Bilgi Puanı saçılır.

## 5. Seviye 2: Namaz İbadeti (Arınma ve Cemaat)

**2.1 Arınma Şadırvanı**
- Namazın dışındaki 6 şart, sürükle-bırak ile tanımlarına eşleştirilir.
- Abdestin 9 adımı doğru sıraya dizilir. Başarıda 4 farz kartı (Yüz, Kollar, Baş, Ayaklar) altın parlar.
- Teyemmüm ve gusül: toprak / su kâseleri ayrılır. Doğrulama sözcüğü: BOZULUR.

**2.2 Ulu Cami Terazisi**
- Cemaat sevabı kilidi: 27. Minber bulmacası: HUTBE. Cemaat safı filtreleme.

**2.3 Tahiyyat Duası ve Miraç Mührü**
- Boşluklar sırasıyla: ALLAH, KULLARININ, İLAH, ELÇİSİDİR (büyük/küçük harf duyarsız).

## 6. Bölüm sonu

- Tüm görevler bitince dikey altın ışık hüzmesi (Miraç ışığı) oynar.
- +1000 Hazine yazılır, Ali Muallim'in kapanış sesi çalar.
- 3. Ünite (Adap ve Nezaket) haritada "Yakında" olarak kilitli görünür.

> **Not (2026-12-18):** "3. Ünite: Adap ve Nezaket" geçersiz kaldı. Proje sahibi "MEB programı olsun" dedi; 3.-5. üniteler MEB 5. sınıf programındaki Kur’an-ı Kerim, Peygamber Kıssaları ve Mimarimizde Dinî Motifler üniteleridir. Ayrıntı: [3.-5. Üniteler tasarımı](superpowers/specs/2026-12-18-unite3-5-design.md).

## 7. Yazılım mimarisi

- Modüler MVC.
- Sorular kod içinde değil, dışarıdaki `Sorular.csv` dosyasındadır; proje sahibi kendisi günceller.
- İlerleme (seviye, Hazine, Bilgi) Firebase veya PlayFab'a kaydedilir.
- **Yapay zekâ yardımcı:** Öğrenci bir bulmacada 2 veya daha fazla hata yaparsa düzeyine uygun ipucu verilir.

## 8. Giriş ve hesaplar: "Tek hesap, çift arayüz"

- **Kayıt:** Veli e-posta ve şifreyle başlatır; çocuğun adını ve sınıfını (5-8) girer.
- **Öğrenci:** E-posta veya T.C. istenmez. Velinin ürettiği QR kod bir kez okutulur ya da 4 haneli PIN girilir.
- **Veli:** Şifre veya parmak izi / yüz tanıma ile korumalı panele girer.
- **Okul:** Okul kodu (örnek: TED-ANKARA-2026) ile öğrenciler okula bağlanır; öğretmen sınıfını tek ekranda görür.
- KVKK ve COPPA uyumu hedeflenir.

## 9. Veli ve öğretmen paneli

- Haftalık ders dinleme ve ünite bitirme yüzdesi, konu bazlı hata analizi, haftalık rapor.
- LGS başarı tahmini: cevap hızı ve doğruluk oranına göre.
- Günlük süre sınırı (örnek: 45 dakika). Süre dolunca Ali Muallim: "Bugünlük kervanımız mola veriyor, gidip gerçek hayatta ailene yardım et ve iyilik puanı kazan!"
- Sonraki sınıf paketini satın alma.

## 10. Okul idaresi modülü

- İdareci web paneline okul koduyla girer (bilgeliksehri.com).
- Teneffüste akıllı tahtadan Ali Muallim anonsu: "Kervan başları! Şehrimizde temizlik seferberliği başlıyor, akıllı tahta başına geçin!"
- İdareci sınıfa 0-100 temizlik puanı verir. Puan 85 ve üzerindeyse sınıftaki her öğrenciye puan × 10 Hazine ve "Temizlik Muhafızı" unvanı verilir; akıllı tahtadaki liderlik tablosu güncellenir.

## 11. Gelir modeli

- 5. sınıf tamamen ücretsiz ve reklamsız.
- 6-7-8. sınıf (LGS) paketi: tek seferlik 299 TL, yurt dışında 19,99 $.
- Okullara toplu lisans.

## 12. Süreç

- Geliştiriciyle paylaşmadan önce gizlilik sözleşmesi (NDA) imzalanır.
- 16 haftalık teslimat planı. 1.-4. hafta (%25 ödeme): ana menü, Firebase kayıt altyapısı, QR/PIN giriş. Devamı elimize ulaşmadı.
