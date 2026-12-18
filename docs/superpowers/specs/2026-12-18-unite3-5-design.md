# 3., 4. ve 5. Üniteler: Tasarım

**Durum:** Uygulandı (2026-12-18, `unite3-5` dalı); metinler öğretmen onayı bekliyor, bkz. [ACIK_KONULAR.md](../../ACIK_KONULAR.md)

## Amaç

Oyun, 5. sınıf Din Kültürü ve Ahlak Bilgisi dersinin bütün yılını kapsasın. Çocuk sınıfta gördüğü
üniteyi şehrinde de oynasın. Kaynak: MEB Türkiye Yüzyılı Maarif Modeli 5. sınıf programı
(tymm.meb.gov.tr). Proje sahibi bu programın esas alınmasına karar verdi; tasarım belgesindeki
"3. Ünite: Adap ve Nezaket" kalkar.

| Ünite | Program başlığı | Oyunda |
|---|---|---|
| 1 | Allah İnancı | Var |
| 2 | Namaz | Var |
| 3 | Kur'an-ı Kerim | Yeni: Kur'an Evi |
| 4 | Peygamber Kıssaları | Yeni: Kıssalar Limanı |
| 5 | Mimarimizde Dinî Motifler | Yeni: Mimar Atölyesi |

## Kapsam

- Üç yeni ünite, 2. Ünite ile aynı kalıpta: bir bina kurulur, Ali Muallim anlatır, her görev bir
  bulmaca ve ardından CSV'den bir sorudur, son görev bir mühür ve ışık gösterisidir (+1000 Hazine).
- Her ünite bir öncekinin bitmesiyle açılır. Harita beş üniteyi gösterir; "Yakında" yazısı kalkar.
- Her yeni ünitenin konu özeti, düello soruları ve öğretmen tablosundaki sütunu olur.
- Programda olup oyunda eksik iki küçük parça eklenir (kararım): 1. Ünite'ye İhlas suresi, 2. Ünite'ye
  farz / vacip / nafile ayrımı. İkisi de ilgili ünitenin sonuna, mühürden önce bir görev olarak girer.
  Bu iki ünitesi bitmiş kervanlar için ünite "tamamlandı" sayılmaya devam eder; yeni görevler
  Görev Defteri'nde isteğe bağlı olarak görünür (kararım: kimsenin ilerlemesi geri gitmesin).

## Kapsam dışı

- Yeni sesler (yeni cümleler yalnızca yazıyla).
- 6. sınıf ve sonrası, internet, hesaplar.
- Arapça metin; sureler Türkçe mealleriyle verilir.

## Olmaması gerekenler

- Peygamberlerin, Hz. Meryem'in ya da sahabenin yüzü olan bir figürü. Kıssalar nesnelerle ve
  manzarayla anlatılır (gemi, ateşin gül bahçesine dönmesi yerine yeşeren bahçe, asa, sofra).
- Şiddet, korkutucu sahne. Tufan, sakin bir yağmur ve yükselen su olarak gösterilir.
- Program dışına taşan ya da tartışmalı bilgi. Her metin ACIK_KONULAR'a "onay bekliyor" diye yazılır.

## Yaklaşım

Tek makul yol, 2. Ünite'nin altyapısını genişletmek: `Unit` 1-5 olur, her ünite görev listesine
`unit` alanıyla girer, bina `canBuild` ile önceki ünite bitince açılır. Bulmacalar mevcut türlerle
(eşleme, sıralama, kâseye ayırma, boşluk doldurma, harf dizme, sayı kilidi) kurulur; her ünite en
fazla bir yeni bulmaca türü getirir. Ayrı bir "ünite motoru" yazmak bu ölçekte gereksiz.

## 3. Ünite: Kur'an Evi (Kur'an-ı Kerim)

Bina: kitaplık rafları, rahle, kubbeli küçük okuma evi. 1. Ünite'den sonraki gibi maliyet ve üretim.

| Görev | Bulmaca | Program |
|---|---|---|
| Kur'an Evi'ni kur | İnşa | |
| Ayet, sure, cüz | **Yeni: iç içe kutular** — ayet kartları sureye, sureler cüze yerleşir; 114 sure, 30 cüz sayı kilidi | 5.3.1 |
| Kur'an'ın özellikleri | Doğru / yanlış kâseleri (ör. "Hz. Peygamber'e indirildi", "Arapçadır", "Korunmuştur") | 5.3.2 |
| Ana konular | Ayet meallerini inanç / ibadet / ahlak / kıssa kâselerine ayırma | 5.3.3 |
| Kevser Mührü | Kevser suresi mealinde boşluk doldurma | 5.3.4 |

## 4. Ünite: Kıssalar Limanı (Peygamber Kıssaları)

Bina: iskele ve fener. Limandaki mevcut tekne, Nuh kıssasında gemiye dönüşür.

| Görev | Bulmaca | Program |
|---|---|---|
| Limanı kur | İnşa | |
| Allah'ın elçileri | Peygamberlerin özelliklerini (doğruluk, güvenilirlik, akıllılık, tebliğ) eşleme | 5.4.1 |
| Hz. Nuh | Gemi yapımından kurtuluşa olay sıralama; öğüdü: sabır ve sebat | 5.4.2 |
| Hz. İbrahim | Putlar yerine tek Allah'a inanma kıssası; öğüt eşleme | 5.4.2 |
| Hz. Musa ve Hz. İsa | Her kıssaya ait nesneyi (asa, sofra) ve öğüdü kâselere ayırma | 5.4.2 |
| Ülülazm | **Yeni: fenerde beş ışık** — beş ülülazm peygamberin adını harflerden dizme | 5.4.1 |
| Kureyş Mührü | Kureyş suresi mealinde boşluk doldurma | 5.4.3 |

## 5. Ünite: Mimar Atölyesi (Mimarimizde Dinî Motifler)

Bina: iskeleli bir atölye. Ünite boyunca Ulu Cami'ye ve şehre parçalar eklenir.

| Görev | Bulmaca | Program |
|---|---|---|
| Atölyeyi kur | İnşa | |
| Dinin mimariye etkisi | Külliye yapılarını (cami, medrese, çeşme, kervansaray) görevleriyle eşleme | 5.5.1 |
| Caminin içi | **Yeni: caminin içinde yer gösterme** — mihrap, minber, vaaz kürsüsü doğru yere dokunularak konur | 5.5.2 |
| Caminin dışı | Şerefe, kubbe, minare, şadırvan; Ulu Cami üzerinde yer gösterme | 5.5.2 |
| Süsleme sanatları | Hat, tezhip, çini, ebru, oymacılık: tarif ile görseli eşleme | 5.5.1 |
| Cami örnekleri | Mescid-i Nebevi ve Mescid-i Aksa'yı özelliklerine göre kâselere ayırma | 5.5.3 |
| Usta Mührü | Son görev; şehre bir külliye halkası eklenir, ışık gösterisi | |

## Ödüller ve ekonomi (kararım, onay bekler)

- Her ünitenin binası bir önceki ünitenin kazandırdığıyla kurulabilecek bedelde (600-800 Hazine).
- Ara görevler 100-150 arası, son görev +1000 Hazine; 2. Ünite ile aynı ölçek.
- Her yeni ünite için en az bir görev sorusu ve 6 düello sorusu (CSV).

## Ekranlara etkisi

- **Harita:** beş ünite; kilitli olanlar "Önceki üniteyi bitirince açılır".
- **Görev Defteri, Konu Özeti, öğretmen tablosu:** beş ünite. Tablo telefonda yana kayar (mevcut).
- **Kervan seçimi:** "3. Ünite, 2 / 7 görev" gibi yazılar zaten genel.
- Bütün ünitelerin sonunda Ali Muallim yılı kapatan bir konuşma yapar.

## Kurucuya bırakılanlar

Binaların şekli ve yeri (adada kıyıdan yeterli uzaklıkta), yeni bulmaca türlerinin ayrıntısı,
metinlerin ifadesi (5. sınıf düzeyi, kısa cümleler), soru ve ipucu yazımı.

## Onay bekleyecek içerik kararları

- Bütün yeni metinler, mealler, kıssa özetleri, öğütler ve sorular.
- Peygamberlerin dört özelliğinin bu biçimde verilmesi; Hz. İbrahim ve Hz. Musa kıssalarından seçilen olaylar.
- İhlas suresi ve farz / vacip / nafile görevlerinin eski ünitelere eklenmesi.
- Bina bedelleri ve ödüller.

## Doğrulama

- Mantık testleri: ünite kilitleri, görev sırası, ödül toplamları, eski kayıtların bozulmaması
  (2. Ünite'yi bitirmiş kervan 3. Ünite'ye geçer; eklenen İhlas ve farz/vacip görevleri bitmiş üniteyi geri açmaz).
- Tarayıcıda her ünite uçtan uca, telefon boyunda da; konsolda hata yok.
