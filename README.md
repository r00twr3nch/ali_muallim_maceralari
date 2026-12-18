# Ali Muallim Maceraları: Bilgelik Şehri

5. sınıf Din Kültürü ve Ahlak Bilgisi dersi için şehir kurma ve bulmaca oyunu.
Öğrenci şehrini kurar, bilge Ali Muallim'den dersi dinler, mini oyunlarla pekiştirir.

**Durum:** MEB 5. sınıf programının beş ünitesi baştan sona oynanıyor: Allah İnancı, Namaz İbadeti, Kur’an-ı Kerim, Peygamber Kıssaları, Mimarimizde Dinî Motifler. Bilgelik Arenası'nda düello yapılıyor.
Yeni üç bina (Kur’an Evi, Kıssalar Limanı, Mimar Ocağı) bir önceki ünite bitince açılır. Bitmiş üniteye sonradan eklenen görevler (İhlas suresi, farz/vacip/nafile) Görev Defteri'nde "İsteğe bağlı" bölümünden oynanır.
Bir cihazda 12'ye kadar kervan oynayabilir. Öğretmen ve yönetici panelleri şifreyle açılır. Üyelik ve internet yok, her şey cihazda saklanır.

## Öğretmen ve yönetici

Üst menüdeki **Öğretmen** ve **Yönetici** düğmeleri ilk açılışta dört haneli bir şifre ister; şifre iki kez girilerek belirlenir.

- **Öğretmen:** Sınıf tablosu (ünite ilerlemesi, doğru/yanlış, zorlanılan görevler), görev verme ve tamamlama, puan verme, kervan adını değiştirme, sıfırlama ve silme.
- **Yönetici:** Duyuru, günlük temizlik puanı (85 ve üstü bütün kervanlara puanın on katı Hazine ve Temizlik Muhafızı unvanı), sınıfa puan.
- **Etkinlik:** Açık görevler, temizlik tablosu, unvanlar ve Düello Kralları. Şifresizdir.

Verilen ödüller kervan açıldığında Ali Muallim tarafından duyurulur. Beş yanlış şifreden sonra panel bir dakika kilitlenir.
Şifre yalnızca çocukların paneli kurcalamasını önler; kayıt tarayıcıda durduğu için gerçek bir güvenlik sağlamaz.
Kayıtlar yalnızca o cihazdadır: başka bir tahtadaki ya da tarayıcıdaki ilerleme görünmez.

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
| `bolum` | 1. Ünite: `yorunge`, `ayet-rahman`, `ayet-mulk`, `ayet-nahl`, `ayet-enam`, `tevhit`, `esma`. 2. Ünite: `sartlar`, `abdest`, `teyemmum`, `cemaat`, `hutbe`, `saf`, `tahiyyat`. İsteğe bağlı: `ihlas` (1. Ünite), `namaz-cesit` (2. Ünite). 3. Ünite: `ic-duzen`, `ozellik`, `ana-konu`, `kevser`. 4. Ünite: `elciler`, `nuh`, `ibrahim`, `musa-isa`, `ululazm`, `kureys`. 5. Ünite: `kulliye`, `cami-ic`, `cami-dis`, `sanatlar`, `ornekler`, `usta`. Arena: `duello` |
| `soru`, `a`, `b`, `c` | Soru ve şıklar |
| `dogru` | `A`, `B` veya `C` |
| `ipucu1`, `ipucu2` | İki hatadan sonra gösterilen ipuçları (boş olabilir) |
| `aciklama` | Doğru cevaptan sonra görünen cümle (boş olabilir) |

Bir bölüme birden fazla satır eklenirse sorular sırayla sorulur. `duello` satırları arenada karışık sırayla gelir; en az 5 soru olmalıdır.

## Ses ve müzik

Dosyalar `public/ses` altındadır ve bu bilgisayarda ücretsiz araçlarla üretilir.

- Müzik ve efektler: `python tools/muzik_uret.py`
- Ali Muallim'in cümleleri: `node tools/satirlar.mjs satirlar.json`, ardından `python tools/ses_uret.py satirlar.json`

`story.ts` içinde bir cümle değişirse ses dosyası da yeniden üretilmelidir. Dosyası olmayan cümle yalnızca yazıyla görünür. 2. ile 5. Ünite cümlelerinin (`unit2.ts`, `unit3.ts`, `unit4.ts`, `unit5.ts`) ve `extras.ts` içindeki İhlas hatırlatmasının sesi üretilmedi; bilerek yalnızca yazıyla görünür.
Ses, açık kaynak Chatterbox modeliyle üretildi (MIT lisansı). Gerçek bir kişinin sesi kopyalanmadı.

## Kod düzeni

- `src/core`: kaynaklar, kayıt ve kervanlar, şifre kilidi, okul kuralları, sorular
- `src/content/story.ts`, `unit2.ts`-`unit5.ts`, `extras.ts`: Ali Muallim'in sözleri, mealler, konu özetleri (`extras.ts` isteğe bağlı görevlerin metni)
- `src/lessons.ts`: adım başına bir kayıt tutan görev akışı tablosu
- `src/ui/puzzles3.ts`: 3.-5. Ünite bulmacaları
- `src/scenes`: şehir, yörünge, teleskop ve arena
- `src/world`: 3B motor, arazi, binalar, karakterler (Three.js)
- `src/ui`: menüler, konuşma kutusu, bulmacalar, kervan seçimi, öğretmen ve yönetici panelleri
- `src/audio`: ses ve müzik çalma
- `tools`: ses ve müzik üretimi

## Dokümanlar

- [Oyun tasarım dokümanı](docs/GDD.md)
- [İlk sürüm tasarımı](docs/superpowers/specs/2026-12-17-ilk-surum-design.md)
- [2. Ünite ve paneller tasarımı](docs/superpowers/specs/2026-12-18-unite2-ve-paneller-design.md)
- [3.-5. Üniteler tasarımı](docs/superpowers/specs/2026-12-18-unite3-5-design.md)
- [Düello yönergesi](docs/DUELLO.md)
- [Açık konular ve düzeltilecekler](docs/ACIK_KONULAR.md)
