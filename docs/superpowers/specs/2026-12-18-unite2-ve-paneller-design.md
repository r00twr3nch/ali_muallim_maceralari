# 2. Ünite, çoklu kervan, öğretmen ve yönetici paneli

**Durum:** Taslak, onay bekliyor (2026-12-18)

## Amaç
Oyun okulda akıllı tahtada denenebilsin: sınıftaki gruplar kendi kervanlarıyla 2. Ünite'yi (Namaz
İbadeti) oynar. Öğretmen ve okul yöneticisi aynı cihazda, şifreyle açılan panelden ilerlemeyi görür,
görev ve puan verir. İnternet, hesap ve kişisel veri yok.

## Kapsam
1. **Çoklu kervan:** Bir cihazda en fazla 12 kervan, her birinin kendi şehri ve ilerlemesi.
2. **2. Ünite:** Ulu Cami ve Şadırvan, 8 görev, Miraç ışığı ile kapanış, kilitli 3. Ünite.
3. **Öğretmen paneli:** Kervanların ilerlemesi, görev verme, puan verme, kervan yönetimi.
4. **Yönetici paneli:** Temizlik seferberliği anonsu, temizlik puanı, sınıfa puan.
5. **Etkinlik sekmesi:** Çocukların öğretmen görevlerini ve temizlik tablosunu gördüğü yer.

## Kapsam dışı
İnternetten eşleşme ve senkron, okul kodu, veli paneli, süre sınırı, LGS tahmini, ödeme. 2. Ünite'nin
yeni replikleri için seslendirme (proje sahibi sesi şimdilik bekletti; replikler yazıyla akar).

## Olmaması gerekenler
Gerçek ad, e-posta veya başka kişisel veri istemek. Şiddet ve korkutucu öge. Dini içerikte uydurma:
her metin ve cevap öğretmen onayına işaretlenir.

## Yaklaşımlar (panel)
- **İnternetli panel (Firebase):** Puan öğrencinin kendi cihazına ulaşır. Hesap, KVKK kararı ve
  ek iş ister. Sonraya kaldı.
- **Cihaz içi panel (seçilen):** Şifreli panel aynı cihazdaki kervanları yönetir. Veri cihazdan
  çıkmaz, hemen kullanılır; evdeki cihaza ulaşmaz.
- **Örnek verili görünüm:** Gösterim için iyi, gerçek iş görmez.

Kervan düzeni için "tek şehir" yerine "birden çok kervan" seçildi: öğretmenin sınıfı tek ekranda
görmesi buna dayanıyor.

## 1. Çoklu kervan
- Kayıt `v: 2` olur: `{ kervanlar: Kayıt[], aktif, ogretmen, yonetici, temizlik }`. Eski `v: 1` kayıt
  kaybolmadan "Yıldız Kervanı" adıyla ilk kervana taşınır.
- Kervan adları düellodaki hazır listeden seçilir (12 ad); serbest ad yazılmaz.
- Açılışta 2 veya daha fazla kervan varsa "Hangi kervan oynuyor?" ekranı çıkar: ad, seviye,
  hangi ünitede olduğu. Tek kervanlı cihazda (evdeki telefon) bu ekran atlanır.
- Profil düğmesinde "Kervan değiştir" ve "Yeni kervan" bulunur. Kervan silme yalnızca öğretmen
  panelinde.
- Düelloda soldaki taraf oynayan kervandır. İki kişilik düelloda sağ taraf cihazdaki diğer
  kervanlardan ya da hazır listeden seçilir. Ödül yalnızca oynayan kervana gider (bugünkü kural).
- Her kervan için soru istatistiği tutulur: görev başına ilk denemede doğru mu, kaç yanlış, ipucu
  aldı mı. Öğretmen panelinin "zorlandığı konular" sütunu buradan gelir.

## 2. 2. Ünite: Namaz İbadeti
Esma-i Hüsna Kilidi açılınca Eski Kapı açılır, Ali Muallim 2. Ünite'yi anlatır. Kapının ardındaki
kumlu alanda Ulu Cami kurulur; Şadırvan avlusundadır.

| # | Görev | Mekanik | Ödül |
|---|---|---|---|
| 1 | Ulu Cami'yi kur | 600 Hazine öde. Saatte +10 İyilik, +5 Bilgi üretir. | — |
| 2 | Namazın şartları | 6 şart kartı tanımlarına sürüklenir veya dokunarak eşlenir. | +100 Bilgi |
| 3 | Abdest sırası | 9 adım sıraya dizilir. Doğruysa 4 farz kartı (Yüz, Kollar, Baş, Ayaklar) altın parlar. | +150 Hazine |
| 4 | Teyemmüm ve gusül | Kartlar Toprak ve Su kâselerine ayrılır, sonra "Su bulununca teyemmüm ……" boşluğuna BOZULUR yazılır. | +100 İyilik |
| 5 | Cemaat terazisi | Terazinin kilidine 27 girilir. | +150 Hazine |
| 6 | Minber bulmacası | Karışık harflerden HUTBE kurulur. | +100 Bilgi |
| 7 | Cemaat safı | Davranış kartları "Safta yapılır" ve "Safta yapılmaz" diye ayrılır. | +150 İyilik |
| 8 | Tahiyyat ve Miraç Mührü | Duanın mealindeki 4 boşluk sözcük kartlarıyla doldurulur: ALLAH, KULLARININ, İLAH, ELÇİSİDİR. | +1000 Hazine |

- Şartlar: Hadesten taharet, Necasetten taharet, Setr-i avret, İstikbal-i kıble, Vakit, Niyet.
- Abdest: niyet ve besmele, eller, ağız, burun, yüz, kollar, başın meshi, kulak ve ense, ayaklar.
- Tahiyyat meali Diyanet çevirisinden alınır.
- Görev sonlarında 1. Ünite'deki gibi pekiştirme sorusu (CSV'de bölüm adıyla), 2 hatadan sonra ipucu.
- Kapanış: Miraç ışığı, +1000 Hazine, Ali Muallim'in kapanışı. Haritada "3. Ünite: Adap ve Nezaket,
  yakında" kilitli görünür. Konu Özeti'ne 2. Ünite eklenir. 2. Ünite'den 10 düello sorusu eklenir.

## 3. Öğretmen paneli
- İlk açılışta 4 haneli öğretmen şifresi iki kez girilerek belirlenir. Sonra her açılışta sorulur.
  5 yanlıştan sonra 1 dakika bekletir. Şifre cihazda tuzlu özet olarak saklanır. Bu yalnızca
  çocukların paneli kurcalamasını önler; gerçek güvenlik değildir (belgeye yazılır).
- **Sınıf tablosu:** Her kervan için ünite ilerlemesi, son oynama günü, doğru/yanlış sayısı ve
  zorlandığı görevler.
- **Görev ver:** Kısa metin (en fazla 80 harf, hazır örneklerden seçilebilir) ve ödül (Hazine,
  Bilgi veya İyilik, en fazla 500). Bir kervana ya da hepsine. Görev çocuğun Görev Defteri'nde
  "Öğretmen görevi" olarak görünür. Ödül, öğretmen panelde "Tamamlandı" deyince verilir; Ali
  Muallim bunu o kervan açıldığında duyurur.
- **Puan ver:** Gerekçeyle birlikte doğrudan puan (en fazla 500). Çocuk kervanını açınca görür.
- **Kervanlar:** Ad değiştir, sil (onay ister), ilerlemeyi sıfırla. Öğretmen şifresini değiştir.

## 4. Yönetici paneli
- Kendi 4 haneli şifresi var, öğretmeninkiyle aynı kurallar.
- **Temizlik seferberliği:** "Anonsu başlat" Ali Muallim'i tam ekranda çağırır: "Kervan başları!
  Şehrimizde temizlik seferberliği başlıyor, akıllı tahta başına geçin!" Ardından sınıfa 0-100
  puan girilir. Günde bir puan.
- Puan 85 veya üstündeyse her kervana puan × 10 Hazine ve "Temizlik Muhafızı" unvanı (profilde
  görünür) verilir. Altındaysa teşvik eden bir mesaj çıkar, ödül yok.
- **Sınıfa puan:** Bütün kervanlara gerekçeyle puan.

## 5. Etkinlik sekmesi
Çocuklar için: açık öğretmen görevleri, Temizlik tablosu (son puanlar ve tarihleri), Temizlik
Muhafızı unvanı ve Düello Kralları.

## Kurucuya bırakılanlar
Yeni yer ve modellerin görünüşü, ekran yerleşimleri, Ali Muallim'in yeni replik metinleri (eğitim
dilinde, kısa), pekiştirme ve düello soruları.

## Onay bekleyecek içerik kararları
- Ulu Cami'nin maliyeti ve üretimi, görev ödülleri (dokümanda yok).
- "BOZULUR" sözcüğünün teyemmüm boşluğunda kullanılması.
- "Cemaat safı filtreleme"nin davranış kartı ayırma olarak yorumlanması.
- Tahiyyat boşluklarının yazma yerine sözcük kartlarıyla doldurulması (akıllı tahtada klavye yok).
- Şartların ve abdest adımlarının sırası ve tanımları, bütün yeni sorular.

## Doğrulama
- Testler: v1 kaydın taşınması, kervan ekleme ve silme, 2. Ünite görev sırası ve ödülleri, şifre
  deneme sınırı, temizlik kuralı (84 ve 85 sınırı, günde bir), öğretmen görev ödülünün bir kez
  verilmesi.
- Tarayıcıda: 2. Ünite'yi baştan sona oynamak, iki kervanla geçiş yapmak, her iki paneli denemek,
  telefon boyutu.
