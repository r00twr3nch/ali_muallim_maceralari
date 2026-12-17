# Ali Muallim Maceraları: Bilgelik Şehri

5. sınıf Din Kültürü ve Ahlak Bilgisi dersi için şehir kurma ve bulmaca oyunu.
Öğrenci şehrini kurar, bilge Ali Muallim'den dersi dinler, mini oyunlarla pekiştirir.

**Durum:** 1. Ünite (Allah İnancı) baştan sona oynanıyor, Bilgelik Arenası'nda düello yapılıyor. Üyelik yok, ilerleme cihazda saklanır.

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
| `bolum` | `yorunge`, `ayet-rahman`, `ayet-mulk`, `ayet-nahl`, `ayet-enam`, `tevhit`, `esma` veya `duello` |
| `soru`, `a`, `b`, `c` | Soru ve şıklar |
| `dogru` | `A`, `B` veya `C` |
| `ipucu1`, `ipucu2` | İki hatadan sonra gösterilen ipuçları (boş olabilir) |
| `aciklama` | Doğru cevaptan sonra görünen cümle (boş olabilir) |

Bir bölüme birden fazla satır eklenirse sorular sırayla sorulur. `duello` satırları arenada karışık sırayla gelir; en az 5 soru olmalıdır.

## Ses ve müzik

Dosyalar `public/ses` altındadır ve bu bilgisayarda ücretsiz araçlarla üretilir.

- Müzik ve efektler: `python tools/muzik_uret.py`
- Ali Muallim'in cümleleri: `node tools/satirlar.mjs satirlar.json`, ardından `python tools/ses_uret.py satirlar.json`

`story.ts` içinde bir cümle değişirse ses dosyası da yeniden üretilmelidir. Dosyası olmayan cümle yalnızca yazıyla görünür.
Ses, açık kaynak Chatterbox modeliyle üretildi (MIT lisansı). Gerçek bir kişinin sesi kopyalanmadı.

## Kod düzeni

- `src/core`: kaynaklar, kayıt, sorular, ipuçları
- `src/content/story.ts`: Ali Muallim'in sözleri, ayet mealleri, konu özeti
- `src/scenes`: şehir, yörünge, teleskop ve arena
- `src/world`: 3B motor, arazi, binalar, karakterler (Three.js)
- `src/ui`: menüler, konuşma kutusu, bulmacalar
- `src/audio`: ses ve müzik çalma
- `tools`: ses ve müzik üretimi

## Dokümanlar

- [Oyun tasarım dokümanı](docs/GDD.md)
- [İlk sürüm tasarımı](docs/superpowers/specs/2026-12-17-ilk-surum-design.md)
- [Düello yönergesi](docs/DUELLO.md)
- [Açık konular ve düzeltilecekler](docs/ACIK_KONULAR.md)
