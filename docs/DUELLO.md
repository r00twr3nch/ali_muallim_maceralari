# Düello: Bilgelik Arenası

Öğrenciler arası bilgi düellosu. Bu belge yönergeyi ve oyunda şu an ne kadarının çalıştığını anlatır.

## Yönerge

**Arena ve eşleşme**
- Şehirdeki Bilgelik Arenası binası, sis dağılınca açılır.
- *Rastgele Düello:* Aynı okul kodundaki, çevrim içi ve benzer seviyedeki bir öğrenciyle anında eşleşir.
- *Arkadaşına Meydan Oku:* Okul listesinden veya sınıf kodundan bir kervan ismi seçilir, davet gönderilir.

**Düello**
- Ekran ikiye bölünür: solda oyuncunun kervan başı, sağda rakibi.
- Öğretmenin yüklediği havuzdan rastgele soru gelir. Soru başına 20 saniye vardır.
- `Tur Puanı = Doğruluk (0 veya 1) × (20 − Cevap Süresi)`
- Turu, doğruyu daha hızlı bilen kazanır ve rakibinin enerjisini azaltır.
- 3 veya 5 tur sürer. Rakibin enerjisini bitiren ya da sonunda puanı yüksek olan kazanır.

**Öğretmen paneli (bilgeliksehri.com)**
- "Düello Soru Bankası" sekmesinden o haftanın konusuyla ilgili 10 yeni soru girilir.
- "Düelloyu Güncelle" düğmesi `Duel_Questions_Active` klasörünü anında yeniler.

**Ödül**
- Kazanan +200 Hazine ve +50 İyilik Enerjisi alır.
- Üst üste kazananlar "Düello Kralları" listesine girer. Liste okulun dijital panosunda da görünür.

**Altyapı:** Firebase Realtime Database ve Cloud Messaging (FCM).

## Oyunda çalışan kısım

| Özellik | Durum |
|---|---|
| Arena binası, sis dağılınca açılma | Var |
| Bölünmüş ekran, 20 saniye, puan formülü, enerji çubuğu, 3/5 tur | Var |
| Aynı ekranda iki kişi (akıllı tahtada aynı anda dokunma) | Var |
| Bilgisayar rakip | Var |
| Ödül ve Düello Kralları listesi | Var, yalnızca bu cihazda |
| Soru bankası | `public/icerik/sorular.csv`, `duello` satırları |
| İnternetten eşleşme, davet, bildirim | Yok |
| Öğretmen paneli, okul panosu | Yok |

İnternet üzerinden düello için önce okul hesapları, bir Firebase projesi ve çocuk verisi (KVKK) kararı gerekir.

## Yönergeden ayrılan kararlar (onay bekliyor)

- **Kılıç-kalkan simgesi kullanılmadı.** Tasarım dokümanı "silah kesinlikle yok" diyor. Arenanın simgesi açık kitap ve ışık. "Hasar" yerine "enerji" deniyor.
- **Enerji:** Başlangıç değeri yönergede yoktu. Tur sayısı × 12 seçildi (3 turda 36, 5 turda 60).
- **Günde 3 ödül:** Sınır olmasa tekrar tekrar düello yapıp sınırsız Hazine toplanabilirdi.
- **Eşit puan:** Turda kimsenin enerjisi azalmaz, düello berabere biter.
- **Kervan adları hazır listeden seçilir.** Çocuklar gerçek adını yazmaz.
- **14 düello sorusu 1. Ünite'den yazıldı.** Öğretmen onayı gerekir.
- **Şehir sahibi soldaki oyuncudur.** Ödül yalnızca o kazanınca verilir.
