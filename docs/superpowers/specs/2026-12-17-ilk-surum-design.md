# İlk sürüm tasarımı: 1. Ünite, üyeliksiz web oyunu

**Durum:** Onaylandı (2026-12-17)

## Amaç
5. sınıf öğrencisi bir bağlantıya tıklayıp 1. Ünite'yi (Allah İnancı) baştan sona oynar. Çocuk verisi
toplamadan önce oyun gerçek bir sınıfta denenebilir.

## Kapsam
- Telefon, bilgisayar ve akıllı tahtada tarayıcıda açılır. Kurulum ve üyelik yok.
- İzometrik şehir, 5 bina, zamanla biriken kaynaklar. Rasathane 200 Hazine.
- Akış: Rasathane inşası → Yörünge Düzenleyici → Ayet Avı → Tevhit Mührü → Esma-i Hüsna Kilidi.
- Ali Muallim yazıyla ve geçici tarayıcı sesiyle konuşur; gizemli müzik eşlik eder.
- İki hatadan sonra ipucu. Sorular `public/icerik/sorular.csv` içinde.
- İlerleme cihazda saklanır. Üstte beş buton; Konu Özeti çalışır, diğerleri "Yakında".

## Kapsam dışı
Hesap, veli/öğretmen/idare panelleri, düello, ödeme, 2. Ünite.

## Olmaması gerekenler
Şiddet, korkutucu öge, reklam, kişisel veri toplama, dini içerikte uydurma.

## Yaklaşımlar
- **Phaser + HTML arayüz (seçilen):** Şehir, teleskop ve yörünge Phaser'da; metin, düğme ve bulmacalar HTML'de. Yazılar net, düğmeler erişilebilir.
- **Tamamı Phaser:** Tek teknoloji, ama metin ve ekran boyutu uyumu zahmetli.
- **Tamamı HTML/SVG:** Daha hafif, ama hareketli şehir için zayıf.

## Geliştirirken verilen kararlar
- "Maneviyat" ödülü İyilik Enerjisi'ne yazılır.
- ARI şifresi "B S İ" olarak düzeltildi; "ÂLİM" yerine "ALÎM" kullanıldı.
- Mülk 3 ayeti gökte çatlak olmadığını söyler. Bu yüzden çatlaklar gökte değil, teleskobun merceğindedir.
- 4-6-3 şifresi, numaralı isim taşlarından anlamı verilen isimleri bularak çözülür.
- Doğru cevabı belirsiz olan Kudret/Tekvin/İlim sorusu konmadı.
- Belirtilmeyen ödüller: ARI ve TOHUM 100'er Hazine, Yörünge 150 Hazine, Tevhit 200 Hazine.
- Başlangıç 250 Hazine. Binalar en fazla 24 saatlik üretim biriktirir.
