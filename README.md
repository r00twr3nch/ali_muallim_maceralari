# Ali Muallim Maceraları: Bilgelik Şehri

5. sınıf Din Kültürü ve Ahlak Bilgisi dersi için şehir kurma ve bulmaca oyunu.
Öğrenci şehrini kurar, bilge Ali Muallim'den dersi dinler, mini oyunlarla pekiştirir.

**Durum:** 1. Ünite (Allah İnancı) baştan sona oynanıyor. Üyelik yok, ilerleme cihazda saklanır.

## Çalıştırma

Node.js 22 veya üstü gerekir.

```
npm install
npm run dev
```

| Komut | İşi |
|---|---|
| `npm test` | Oyun mantığı testleri |
| `npm run build` | Yayına hazır dosyaları `dist` klasörüne yazar |

## Soruları değiştirme

Sorular [public/icerik/sorular.csv](public/icerik/sorular.csv) dosyasındadır ve Excel ile açılabilir.
Kaydederken biçimi CSV olarak bırakın. Hatalı satırlar atlanır, nedeni tarayıcı konsolunda yazar.

| Sütun | Anlamı |
|---|---|
| `bolum` | `yorunge`, `ayet-rahman`, `ayet-mulk`, `ayet-nahl`, `ayet-enam`, `tevhit` veya `esma` |
| `soru`, `a`, `b`, `c` | Soru ve şıklar |
| `dogru` | `A`, `B` veya `C` |
| `ipucu1`, `ipucu2` | İki hatadan sonra gösterilen ipuçları (boş olabilir) |
| `aciklama` | Doğru cevaptan sonra görünen cümle (boş olabilir) |

Bir bölüme birden fazla satır eklenirse sorular sırayla sorulur.

## Kod düzeni

- `src/core`: kaynaklar, kayıt, sorular, ipuçları
- `src/content/story.ts`: Ali Muallim'in sözleri, ayet mealleri, konu özeti
- `src/scenes`: şehir, yörünge ve teleskop (Phaser)
- `src/ui`: menüler, konuşma kutusu, bulmacalar
- `src/art`, `src/audio`: kodla üretilen çizimler ve müzik

## Dokümanlar

- [Oyun tasarım dokümanı](docs/GDD.md)
- [İlk sürüm tasarımı](docs/superpowers/specs/2026-12-17-ilk-surum-design.md)
- [Açık konular ve düzeltilecekler](docs/ACIK_KONULAR.md)
