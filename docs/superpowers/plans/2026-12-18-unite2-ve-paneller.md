# 2. Ünite, çoklu kervan ve paneller: uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bir cihazda birden çok kervanla 2. Ünite oynanır; öğretmen ve yönetici şifreli panelden ilerlemeyi görür, görev ve puan verir.

**Architecture:** Kayıt dosyası kervan listesi tutan `Save` olur; `store.state` oynayan kervanın `State`'i olarak kalır, böylece mevcut oyun kodu az değişir. Kurallar `src/core` içinde saf fonksiyonlardır ve Vitest ile sınanır. Yeni ekranlar mevcut `panel`/`h`/`button` yardımcılarıyla DOM'da, yeni yerler mevcut 3B `Builder` ile kurulur.

**Tech Stack:** TypeScript 7, Vite 8, Vitest 5, Three.js 0.187, localStorage, Web Crypto (SHA-256).

**Spec:** `docs/superpowers/specs/2026-12-18-unite2-ve-paneller-design.md`

## Global Constraints
- Kişisel veri yok: kervan adı yalnızca `CARAVANS` listesinden (12 ad). Serbest metin yalnızca öğretmen görevinde, en fazla 80 harf.
- En fazla 12 kervan. Puan ve görev ödülü en fazla 500. Temizlik puanı 0-100, tam sayı, günde bir; 85 ve üstü → her kervana puan × 10 Hazine ve "Temizlik Muhafızı".
- Şifre 4 rakam; 5 yanlıştan sonra 60 sn kilit; tuz + SHA-256 özeti saklanır.
- Eski `v: 1` kayıt "Yıldız Kervanı" olarak taşınır, hiçbir alan kaybolmaz.
- 2. Ünite görev sırası ve ödülleri spec tablosundaki gibi. Ulu Cami 600 Hazine, saatte +10 İyilik +5 Bilgi; 1. Ünite bitmeden kurulamaz.
- Türkçe karşılaştırma `sameWord` ile. Silah/şiddet yok. Yeni repliklerin sesi yok (`speak` dosya bulamazsa yazıyla akar).

## Review Focus
- Bozuk ya da elle düzenlenmiş kayıt: parse etmeli, tanınmayan kervanı atmalı, oyunu açmalı → `tests/save.test.ts` "bozuk kervan atılır".
- Son kervanı silmek: cihaz kervansız kalmamalı → silme sonrası en az bir taze kervan kalır.
- Oynayan kervan silinirse `aktif` geçerli bir kervanı göstermeli.
- Aynı öğretmen görevini iki kez "Tamamlandı" yapmak ödülü iki kez vermemeli.
- Temizlik puanı aynı gün ikinci kez girilmemeli; 84 ödülsüz, 85 ödüllü.

---

### Task 1: Kayıt dosyası ve çoklu kervan çekirdeği
**Files:** Create `src/core/save.ts`, `tests/save.test.ts`. Modify `src/core/state.ts`, `src/core/store.ts`, `src/core/duel.ts`, `tests/duel.test.ts`.

**Interfaces (Produces):**
- `State` += `name: string; stats: Partial<Record<StepId, Stat>>; titles: string[]; inbox: Notice[]; played: string` ; `Stat = { right: number; wrong: number; hints: number }`; `Notice = { text: string; reward: Amounts }`. `State.duel` = `{ day; rewarded }` (kings çıkar).
- `Save = { v: 2; kervanlar: State[]; aktif: number; kings: Kings; ogretmen: Lock | null; yonetici: Lock | null; gorevler: TeacherTask[]; temizlik: { day: string; score: number }[] }`
- `TeacherTask = { id: string; text: string; reward: Amounts; to: string[]; done: boolean }`
- `parseSaveFile(raw: string | null): Save` (v1 taşır), `addKervan(s, name): Save | null`, `removeKervan(s, name): Save`, `resetKervan(s, name): Save`, `useKervan(s, name): Save`, `freeNames(s): string[]`
- `store.state` (aktif kervan), `store.set(State)`, `store.file: Save`, `store.setFile(Save)`; anahtar `ali-muallim-kayit` aynı.
- duel: `settle(s: State, winner, day)` ödül; `crown(k: Kings, names, winner): Kings`.

- [ ] Testler: v1 kayıt → tek kervan "Yıldız Kervanı", kaynakları ve `done` aynı; bozuk kervan atılır, hiç kalmazsa taze tek kervan; 13. kervan `null`; aynı ad `null`; oynayan kervan silinince `aktif` 0; son kervan silinince taze "Yıldız Kervanı"; `crown` serileri eski `settle` testleriyle aynı sonuçları verir.
- [ ] Çalıştır: `npx vitest run tests/save.test.ts tests/duel.test.ts` → FAIL.
- [ ] Uygula; `CARAVANS` `src/core/save.ts`'e taşınır ve `arena.ts` oradan alır.
- [ ] `npm test` ve `npx tsc --noEmit` → PASS. Commit.

### Task 2: Şifre kilidi
**Files:** Create `src/core/lock.ts`, `tests/lock.test.ts`.
**Produces:** `Lock = { salt: string; hash: string; fails: number; until: number }`; `makeLock(pin: string): Promise<Lock>`; `tryPin(l: Lock, pin: string, now: number): Promise<{ ok: boolean; lock: Lock; wait: number }>`; `validPin(pin): boolean` (tam 4 rakam).
- [ ] Testler: doğru şifre `ok`, `fails` sıfırlanır; 5. yanlışta `until = now + 60000`, kilitliyken doğru şifre de `ok: false` ve `wait > 0`; süre geçince yeniden denenir; "12a4", "123" geçersiz.
- [ ] FAIL → uygula (`crypto.subtle.digest`, tuz `crypto.getRandomValues`) → PASS. Commit.

### Task 3: Öğretmen ve yönetici kuralları
**Files:** Create `src/core/school.ts`, `tests/school.test.ts`.
**Produces:** `giveTask(s: Save, text, reward, to: string[]): Save` (metin kırpılır 80, ödül 0-500'e sıkıştırılır), `finishTask(s, id): Save` (bir kez; alıcılara ödül + `inbox` bildirimi), `givePoints(s, to: string[], reward, reason): Save`, `cleaning(s, score, day): { file: Save; rewarded: boolean } | null` (aynı gün `null`), `CLEAN_LIMIT = 85`, `CLEAN_TITLE = 'Temizlik Muhafızı'`, `readInbox(st: State): { state: State; notices: Notice[] }`, `progress(st: State): { unit1: number; unit2: number; right: number; wrong: number; hard: StepId[] }` (hard = yanlış ≥ 2 veya ipucu almış görevler).
- [ ] Testler: Review Focus'taki çift tamamlama ve 84/85/aynı gün; puan 600 → 500; metin 100 harf → 80; olmayan kervana giden görev yok sayılır; `progress` sayımları.
- [ ] FAIL → uygula → PASS. Commit.

### Task 4: 2. Ünite kuralları ve içerik
**Files:** Modify `src/core/state.ts`, `src/core/questions.ts`, `public/icerik/sorular.csv`, `tests/content.test.ts`. Create `src/content/unit2.ts`.
**Produces:** `StepId` += `'cami-insa' | 'sartlar' | 'abdest' | 'teyemmum' | 'cemaat' | 'hutbe' | 'saf' | 'tahiyyat'`; `BuildingId` += `'cami'`; `STEPS[i].unit: 1 | 2`; `unitSteps(u)`, `unitDone(s, u)`, `canBuild(s, id)` (cami yalnız `esma` sonrası); `recordAnswer(s, step, right, hint): State`. `unit2.ts`: `SARTLAR` (6 ad-tanım), `ABDEST` (9 adım, `farz: boolean`), `TEYEMMUM_CARDS` (kart → 'toprak' | 'su'), `SAF_CARDS` (kart → yapılır/yapılmaz), `TAHIYYAT` (meal parçaları + 4 boşluk + 3 çeldirici), lesson/done/reminder metinleri, `SUMMARY2`.
- [ ] Testler: `esma` öncesi cami kurulamaz; cami kurulunca `cami-insa` biter; `currentStep` 1. Ünite bitince `cami-insa`; 16 görev ödülleri spec ile aynı; her 2. Ünite görevinin CSV'de en az bir sorusu var; CSV'de en az 24 `duello` sorusu.
- [ ] FAIL → uygula (CSV'ye her görev için 1 pekiştirme, 10 düello sorusu) → PASS. Commit.

### Task 5: Kervan seçimi ve kayıt kullanan arayüz
**Files:** Create `src/ui/kervan.ts`. Modify `src/main.ts`, `src/ui/hud.ts`, `src/ui/arena.ts`, `src/game.ts`.
**Produces:** `chooseKervan(): Promise<void>` (2+ kervanda açılışta), `kervanMenu(onChange: () => void)` (profil düğmesinden: değiştir, yeni). Görev Defteri ünite başlıklı ve öğretmen görevleri ayrı bölümde; Harita 2. Ünite açık, 3. Ünite "Yakında"; profil kervan adı ve unvanlar; düelloda sol ad oynayan kervan, sağ ad diğer kervanlardan/listeden; `GameFlow.start` önce `readInbox` bildirimlerini Ali Muallim'e söyletir; cevaplar `recordAnswer` ile işlenir (`quiz` ve `Attempt` bir `onResult` geri çağrısı alır).
- [ ] Tarayıcıda: 2 kervan oluştur, geçiş yap, kaynakların ayrı olduğunu ve yenilemede korunduğunu gör. `npm test`, `tsc`. Commit.

### Task 6: 2. Ünite yerleri (3B)
**Files:** Modify `src/world/terrain.ts`, `src/world/models.ts`, `src/scenes/CityScene.ts`, `src/world/portrait.ts` gerekirse.
**Produces:** `PLACES.cami` (Eski Kapı'nın ardındaki kum alan), `model('cami')` (kubbe, minare, revak, avluda şadırvan), kapı `esma` sonrası açık görünür, `CityTarget` += `'cami'`, `focusTarget` 2. Ünite görevinde camiyi gösterir, tabelası "Ulu Cami".
- [ ] Tarayıcıda genel görünüm, telefon boyu ve dükkân resmi; üçgen sayısı yeni modelle 600 binin altında. Commit.

### Task 7: 2. Ünite bulmacaları ve akışı
**Files:** Create `src/ui/puzzles2.ts`. Modify `src/game.ts`, `src/ui/puzzles.ts` (`anagram` başlık/soru parametreli olur), `src/style.css`.
**Produces:** `match(title, pairs)`, `order(title, steps)`, `sort(title, cards, bins)`, `numberLock(title, answer)`, `fill(title, parts, words)`, hepsi `Promise<boolean>`; `GameFlow.play` 2. Ünite görevleri: sartlar→match, abdest→order (farz kartları parlar), teyemmum→sort + fill("BOZULUR"), cemaat→numberLock(27), hutbe→anagram, saf→sort, tahiyyat→fill → Miraç ışığı → kapanış.
- [ ] Tarayıcıda 2. Ünite'yi baştan sona oyna; sürükleme ve dokunma ikisi de çalışır; 2 hatada ipucu. Commit.

### Task 8: Öğretmen, yönetici ve etkinlik ekranları
**Files:** Create `src/ui/school.ts`. Modify `src/ui/hud.ts`, `src/style.css`.
**Produces:** `teacher()`, `admin()`, `activities()`; ortak `unlock(role): Promise<boolean>` şifre tuş takımı (ilk açılışta iki kez belirle). Öğretmen: sınıf tablosu, görev ver/tamamla, puan ver, kervan ad değiştir/sil/sıfırla, şifre değiştir. Yönetici: anons (Ali Muallim tam ekran), temizlik puanı, sınıfa puan. Etkinlik: açık görevler, temizlik tablosu, unvanlar, Düello Kralları.
- [ ] Tarayıcıda: şifre belirle, yanlış gir ×5 → bekletir; görev ver → çocuk tarafında görünür → tamamla → kervan açılınca Ali duyurur ve ödül bir kez gelir; temizlik 84 ve 85. Commit.

### Task 9: Belgeler, son kontrol, gönderim
**Files:** Modify `README.md`, `docs/ACIK_KONULAR.md`, spec "Durum".
- [ ] `npm test`, `npx tsc --noEmit`, `npm run build`; tarayıcıda 1. Ünite bitmiş kayıtla 2. Ünite, iki kervan, iki panel, telefon boyu; konsolda hata yok. Test kaydını sil, commit, push.
