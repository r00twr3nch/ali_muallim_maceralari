import { CLEAN_LIMIT, CLEAN_TITLE, MAX_POINTS, MAX_TEXT, cleaning, finishTask, givePoints, giveTask, progress } from '../core/school';
import { freeNames, removeKervan, renameKervan, resetKervan, type Save } from '../core/save';
import { makeLock, tryPin, validPin, type Lock } from '../core/lock';
import { RESOURCES, RESOURCE_NAMES, STEPS, UNIT_NAMES, unitSteps, type Amounts, type Resource, type Unit } from '../core/state';
import { store } from '../core/store';
import { kings } from './arena';
import { say } from './dialog';
import { button, h, icon, panel, wait } from './dom';

// Öğretmen ve yönetici panelleri. Her şey bu cihazdaki kayıtta durur; internete bir şey gönderilmez.

type Role = 'ogretmen' | 'yonetici';
const ROLE_NAME: Record<Role, string> = { ogretmen: 'Öğretmen', yonetici: 'Okul Yöneticisi' };
const today = () => new Date().toLocaleDateString('sv');

/** Kayıt değişti; oynanan kervan silinir, sıfırlanır ya da adı değişirse şehir yeniden kurulur. */
function save(next: Save, rebuild = false): void {
  store.setFile(next);
  if (rebuild) location.reload();
}

/** Dört haneli şifre tuş takımı. Her dört hanede onEnter çağrılır. */
function pinPad(onEnter: (pin: string) => void): { el: HTMLElement; clear(): void; lock(on: boolean): void } {
  let typed = '';
  const boxes = [0, 1, 2, 3].map(() => h('b', 'digit', ''));
  const draw = () => boxes.forEach((b, i) => {
    b.textContent = i < typed.length ? '●' : '';
    b.classList.toggle('now', i === typed.length);
  });
  const press = (d: string) => {
    if (typed.length >= 4) return;
    typed += d;
    draw();
    if (typed.length === 4) onEnter(typed);
  };
  const keys = '1234567890'.split('').map((d) => button('key', () => press(d), d));
  const del = button('key wide', () => { typed = typed.slice(0, -1); draw(); }, 'Sil');
  draw();
  return {
    el: h('div', 'pin', h('div', 'digits', ...boxes), h('div', 'keypad', ...keys, del)),
    clear: () => { typed = ''; draw(); },
    lock: (on) => [...keys, del].forEach((k) => (k.disabled = on)),
  };
}

/** Şifre sorar; ilk açılışta şifre iki kez girilerek belirlenir. */
export function unlock(role: Role): Promise<boolean> {
  const p = panel(`${ROLE_NAME[role]} girişi`);
  const say_ = h('p', 'feedback');
  say_.setAttribute('role', 'status');
  const lead = h('p', 'question');
  const stored = store.file[role];
  if (!stored) {
    let first = '';
    lead.textContent = 'Bu cihaz için dört haneli bir şifre belirle.';
    const pad = pinPad(async (pin) => {
      if (!validPin(pin)) return;
      if (!first) {
        first = pin;
        lead.textContent = 'Şifreyi bir kez daha gir.';
        return pad.clear();
      }
      if (pin !== first) {
        first = '';
        lead.textContent = 'İki şifre aynı değil. Baştan belirle.';
        return pad.clear();
      }
      save({ ...store.file, [role]: await makeLock(pin) });
      p.close(true);
    });
    p.body.append(lead, pad.el, say_, h('p', 'note', 'Şifreyi unutma. Bu şifre panelin çocuklarca açılmasını önler.'));
  } else {
    lead.textContent = 'Şifreni gir.';
    const pad = pinPad(async (pin) => {
      const r = await tryPin(store.file[role] as Lock, pin, Date.now());
      save({ ...store.file, [role]: r.lock });
      if (r.ok) return p.close(true);
      pad.clear();
      if (!r.wait) {
        say_.textContent = 'Şifre yanlış.';
        return;
      }
      say_.textContent = `Çok fazla yanlış deneme. ${Math.ceil(r.wait / 1000)} saniye bekle.`;
      pad.lock(true);
      void wait(r.wait).then(() => {
        pad.lock(false);
        say_.textContent = '';
      });
    });
    p.body.append(lead, pad.el, say_);
  }
  return p.closed;
}

/** Evet / vazgeç sorusu. */
function confirm(title: string, text: string, yes: string): Promise<boolean> {
  const p = panel(title);
  p.body.append(h('p', 'question', text),
    h('div', 'row', button('btn dark', () => p.close(false), 'Vazgeç'), button('btn gold', () => p.close(true), yes)));
  return p.closed;
}

/** Puan seçici: kaynak türü ve miktar (1-500). */
function rewardField(): { el: HTMLElement; value(): Amounts } {
  const kind = h('select');
  for (const r of RESOURCES) kind.append(new Option(RESOURCE_NAMES[r], r));
  const amount = h('input');
  Object.assign(amount, { type: 'number', min: '1', max: String(MAX_POINTS), value: '50', inputMode: 'numeric' });
  amount.setAttribute('aria-label', 'Miktar');
  kind.setAttribute('aria-label', 'Puan türü');
  return {
    el: h('div', 'row', amount, kind),
    value: () => ({ [kind.value as Resource]: Number(amount.value) }),
  };
}

/** Kervan seçimi için onay kutuları; "Hepsi" kutusu hepsini işaretler. */
function pickKervans(): { el: HTMLElement; value(): string[] } {
  const boxes = store.file.kervanlar.map((k) => {
    const c = h('input');
    c.type = 'checkbox';
    c.value = k.name;
    return h('label', 'check', c, k.name);
  });
  const all = h('input');
  all.type = 'checkbox';
  all.addEventListener('change', () => boxes.forEach((b) => ((b.firstChild as HTMLInputElement).checked = all.checked)));
  return {
    el: h('div', 'checks', h('label', 'check all', all, 'Hepsi'), ...boxes),
    value: () => boxes.map((b) => b.firstChild as HTMLInputElement).filter((c) => c.checked).map((c) => c.value),
  };
}

function textField(placeholder: string): HTMLInputElement {
  const t = h('input');
  Object.assign(t, { type: 'text', maxLength: MAX_TEXT, placeholder });
  t.setAttribute('aria-label', placeholder);
  return t;
}

function section(title: string, ...body: (Node | string)[]): HTMLElement {
  return h('section', 'admin-part', h('h3', '', title), ...body);
}

/** Kısa bilgi satırı; birkaç saniye sonra silinir. */
function flash(el: HTMLElement, text: string): void {
  el.textContent = text;
  void wait(3500).then(() => { if (el.textContent === text) el.textContent = ''; });
}

function changePin(role: Role): HTMLElement {
  return button('btn dark', async () => {
    if (await confirm('Şifreyi değiştir', 'Yeni şifreyi şimdi iki kez gireceksin.', 'Değiştir')) {
      save({ ...store.file, [role]: null });
      await unlock(role);
    }
  }, 'Şifreyi değiştir');
}

// ----------------------------------------------------------------- öğretmen

export async function teacher(): Promise<void> {
  if (!(await unlock('ogretmen'))) return;
  const p = panel('Öğretmen Paneli', 'wide school');
  const draw = () => {
    p.body.replaceChildren(classTable(draw), taskForm(draw), openTasks(draw), pointsForm(), section('Şifre', changePin('ogretmen')));
  };
  draw();
}

const UNIT_LIST: Unit[] = [1, 2, 3, 4, 5];

function classTable(redraw: () => void): HTMLElement {
  const rows = store.file.kervanlar.map((k) => {
    const pr = progress(k);
    const hard = pr.hard.map((id) => STEPS.find((s) => s.id === id)!.title);
    const active = k.name === store.state.name;
    const rename = button('mini', async () => {
      const names = freeNames(store.file);
      const p = panel(`${k.name}: yeni ad`, 'wide');
      p.body.append(h('div', 'name-list', ...names.map((n) => button('choice', () => {
        p.close(true);
        save(renameKervan(store.file, k.name, n), active);
        redraw();
      }, h('strong', '', n)))));
    }, 'Ad');
    const reset = button('mini', async () => {
      if (!(await confirm('Kervanı sıfırla', `${k.name} baştan başlayacak. Binaları, puanları ve görevleri silinir.`, 'Sıfırla'))) return;
      save(resetKervan(store.file, k.name), active);
      redraw();
    }, 'Sıfırla');
    const del = button('mini danger', async () => {
      if (!(await confirm('Kervanı sil', `${k.name} bu cihazdan silinecek. Bu geri alınamaz.`, 'Sil'))) return;
      save(removeKervan(store.file, k.name), active);
      redraw();
    }, 'Sil');
    return h('tr', active ? 'active' : '',
      h('th', '', k.name),
      ...UNIT_LIST.map((u, i) => h('td', '', `${pr.units[i]} / ${unitSteps(u).length}`)),
      h('td', '', `${pr.right} / ${pr.wrong}`),
      h('td', 'hard', hard.join(', ') || '—'),
      h('td', 'acts', rename, reset, del));
  });
  const table = h('table', 'class-table',
    h('thead', '', h('tr', '', ...['Kervan', ...UNIT_LIST.map((u) => UNIT_NAMES[u].split(':')[0]), 'Doğru / Yanlış', 'Zorlandığı görevler', ''].map((t) => h('th', '', t)))),
    h('tbody', '', ...rows));
  return section('Sınıf', h('div', 'table-wrap', table),
    h('p', 'note', 'Zorlandığı görevler: iki kez yanlış yaptığı ya da ipucu aldığı görevler.'));
}

function taskForm(redraw: () => void): HTMLElement {
  const text = textField('Görev, örneğin: Bu hafta bir büyüğüne yardım et');
  const reward = rewardField();
  const who = pickKervans();
  const out = h('p', 'feedback ok');
  const give = button('btn gold', () => {
    const next = giveTask(store.file, text.value, reward.value(), who.value(), `g${Date.now()}`);
    if (next === store.file) return flash(out, 'Görev yazısı ve en az bir kervan gerekli.');
    save(next);
    redraw();
  }, 'Görevi ver');
  return section('Görev ver', text, h('p', 'note', 'Ödül, görevi tamamlandı olarak işaretlediğinde verilir.'), reward.el, who.el, give, out);
}

function openTasks(redraw: () => void): HTMLElement {
  const open = store.file.gorevler.filter((t) => !t.done);
  if (!open.length) return section('Açık görevler', h('p', 'note', 'Şu an açık görev yok.'));
  return section('Açık görevler', h('ul', 'open-tasks', ...open.map((t) => h('li', '',
    h('span', '', h('strong', '', t.text), h('small', '', t.to.join(', '))),
    button('mini ok', () => {
      save(finishTask(store.file, t.id));
      redraw();
    }, icon('tamam'), 'Tamamlandı')))));
}

function pointsForm(): HTMLElement {
  const reason = textField('Neden? Örneğin: Sınıf panosunu güzel hazırladı');
  const reward = rewardField();
  const who = pickKervans();
  const out = h('p', 'feedback ok');
  return section('Puan ver', reason, reward.el, who.el, button('btn gold', () => {
    const to = who.value();
    if (!to.length || !reason.value.trim()) return flash(out, 'Bir neden yaz ve en az bir kervan seç.');
    save(givePoints(store.file, to, reward.value(), reason.value));
    reason.value = '';
    flash(out, 'Puan verildi. Kervan açıldığında Ali Muallim duyuracak.');
  }, 'Puanı ver'), out);
}

// ----------------------------------------------------------------- yönetici

export async function admin(): Promise<void> {
  if (!(await unlock('yonetici'))) return;
  const p = panel('Okul Yöneticisi', 'wide school');
  const all = () => store.file.kervanlar.map((k) => k.name);

  const notice = textField('Duyuru, örneğin: Cuma günü kermesimiz var');
  const noticeOut = h('p', 'feedback ok');
  const announce = button('btn gold', async () => {
    const text = notice.value.trim();
    if (!text) return flash(noticeOut, 'Önce duyuruyu yaz.');
    save(givePoints(store.file, all(), {}, `Okul yönetiminden duyuru: ${text}`));
    p.close(true);
    await say([`Okul yönetiminden duyuru var: ${text}`]);
  }, 'Duyur');

  const score = h('input');
  Object.assign(score, { type: 'number', min: '0', max: '100', placeholder: '0-100', inputMode: 'numeric' });
  score.setAttribute('aria-label', 'Temizlik puanı');
  const cleanOut = h('p', 'feedback ok');
  const done = () => store.file.temizlik.some((t) => t.day === today());
  const record = button('btn gold', () => {
    const r = cleaning(store.file, Number(score.value), today());
    if (!r) return flash(cleanOut, done() ? 'Bugünün puanı zaten girildi.' : '0 ile 100 arasında bir puan gir.');
    save(r.file);
    record.disabled = true;
    cleanOut.textContent = r.rewarded
      ? `Bütün kervanlar ${Number(score.value) * 10} Hazine ve ${CLEAN_TITLE} unvanı aldı.`
      : `Puan kaydedildi. Ödül için en az ${CLEAN_LIMIT} gerekir.`;
  }, 'Kaydet');
  record.disabled = done();
  if (done()) cleanOut.textContent = 'Bugünün puanı girildi. Yarın yeniden girebilirsin.';

  const reason = textField('Neden? Örneğin: Okul gezisinde çok düzenliydiniz');
  const reward = rewardField();
  const pointsOut = h('p', 'feedback ok');
  const points = button('btn gold', () => {
    if (!reason.value.trim()) return flash(pointsOut, 'Bir neden yaz.');
    save(givePoints(store.file, all(), reward.value(), reason.value));
    reason.value = '';
    flash(pointsOut, 'Bütün kervanlar puan aldı.');
  }, 'Sınıfa puan ver');

  p.body.append(
    section('Duyuru', notice, h('p', 'note', 'Ali Muallim duyuruyu şimdi okur. Her kervan açıldığında da okunur.'), announce, noticeOut),
    section('Temizlik seferberliği', h('p', 'note', `Günde bir kez puan girilir. ${CLEAN_LIMIT} ve üstünde her kervan puanın on katı Hazine ve ${CLEAN_TITLE} unvanı alır.`),
      h('div', 'row', score, record), cleanOut),
    section('Sınıfa puan', reason, reward.el, points, pointsOut),
    section('Şifre', changePin('yonetici')));
}

// ----------------------------------------------------------------- etkinlik

export function activities(): void {
  const p = panel('Etkinlik', 'wide school');
  const open = store.file.gorevler.filter((t) => !t.done);
  p.body.append(section('Öğretmenin verdiği görevler', open.length
    ? h('ul', 'open-tasks', ...open.map((t) => h('li', '', h('span', '', h('strong', '', t.text), h('small', '', t.to.join(', '))))))
    : h('p', 'note', 'Şu an açık görev yok.')));

  const days = store.file.temizlik.slice(-7).reverse();
  p.body.append(section('Temizlik seferberliği', days.length
    ? h('ul', 'clean-list', ...days.map((d) => h('li', d.score >= CLEAN_LIMIT ? 'won' : '',
      h('span', '', d.day.split('-').reverse().join('.')), h('b', '', String(d.score)), d.score >= CLEAN_LIMIT ? icon('tamam') : '')))
    : h('p', 'note', 'Henüz temizlik puanı girilmedi.')));

  const titled = store.file.kervanlar.filter((k) => k.titles.length);
  p.body.append(section('Unvanlar', titled.length
    ? h('ul', 'title-list', ...titled.map((k) => h('li', '', h('strong', '', k.name), ...k.titles.map((t) => h('span', 'badge', t)))))
    : h('p', 'note', 'Henüz unvan kazanan yok.')));

  p.body.append(kings() ?? section('Düello Kralları', h('p', 'note', 'Arenada henüz düello yapılmadı.')));
}
