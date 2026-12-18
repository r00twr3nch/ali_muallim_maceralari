import '@fontsource-variable/baloo-2';
import '@fontsource-variable/nunito';
import { loadQuestions, type Question } from './core/questions';
import { store } from './core/store';
import { GameFlow } from './game';
import './style.css';
import { button, h, ui } from './ui/dom';
import { chooseKervan } from './ui/kervan';
import { Engine } from './world/engine';

async function questionsOrRetry(): Promise<Question[]> {
  for (;;) {
    try {
      return await loadQuestions();
    } catch (e) {
      console.error(e);
      await new Promise<void>((again) => {
        const box = h('div', 'load-error', h('p', '', 'Sorular yüklenemedi. İnternet bağlantını kontrol et.'),
          button('btn gold', () => { box.remove(); again(); }, 'Tekrar dene'));
        ui().append(box);
      });
    }
  }
}

function openEngine(): Engine | null {
  try {
    return new Engine(document.getElementById('world')!);
  } catch (e) {
    console.error(e);
    ui().append(h('div', 'load-error', h('p', '', 'Bu tarayıcı 3 boyutlu görüntüyü açamadı. Chrome veya Edge’in güncel sürümüyle dene.')));
    return null;
  }
}

async function main(): Promise<void> {
  // Tabelalar bu yazı tipiyle çizilir; hazır olmadan şehir kurulmaz.
  const font = document.fonts.load('700 50px "Baloo 2 Variable"', 'Ağış').catch(() => []);
  const [questions] = await Promise.all([questionsOrRetry(), font]);
  const engine = openEngine();
  if (!engine) return;
  let flow = new GameFlow(engine, questions);
  const expose = () => import.meta.env.DEV && Object.assign(window, { oyun: { engine, flow } }); // Tarayıcı konsolundan inceleme için
  expose();
  const title = h('div', 'title',
    h('h1', '', h('span', '', 'Ali Muallim'), 'Bilgelik Şehri'),
    h('div', 'title-foot', h('p', '', 'Şehrini kur, gökyüzünün sırlarını çöz.'),
      button('btn gold big', async () => {
        title.remove();
        const before = store.state;
        await chooseKervan();
        // Başka kervan seçildiyse onun şehri kurulur.
        if (store.state !== before) {
          flow.dispose();
          flow = new GameFlow(engine, questions);
          expose();
        }
        void flow.start();
      }, store.state.introSeen || store.file.kervanlar.length > 1 ? 'Devam et' : 'Oyuna başla')));
  document.getElementById('loading')?.remove();
  ui().append(title);
}

void main();
