import '@fontsource-variable/baloo-2';
import '@fontsource-variable/nunito';
import * as Phaser from 'phaser';
import { artCanvas, type ArtId } from './art/buildings';
import { DECOR_KINDS, decorCanvas, groundCanvas, personCanvas } from './art/ground';
import { shade } from './art/iso';
import { ALI_MUALLIM, ICONS } from './art/svg';
import { loadQuestions, type Question } from './core/questions';
import { RESOURCES } from './core/state';
import { store } from './core/store';
import { GameFlow } from './game';
import { CityScene } from './scenes/CityScene';
import { OrbitScene } from './scenes/OrbitScene';
import { TelescopeScene, lensCanvas } from './scenes/TelescopeScene';
import { DPR, canvas, glow, nightSky } from './scenes/view';
import './style.css';
import { button, h, svg, ui } from './ui/dom';

async function iconCanvas(markup: string): Promise<HTMLCanvasElement> {
  const img = new Image();
  img.src = `data:image/svg+xml,${encodeURIComponent(markup.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" '))}`;
  await img.decode();
  return canvas(128, 128, (c) => c.drawImage(img, 0, 0, 128, 128));
}

function planet(base: string, paint: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  return canvas(256, 256, (c) => {
    c.beginPath();
    c.arc(128, 128, 124, 0, 7);
    c.clip();
    c.fillStyle = base;
    c.fillRect(0, 0, 256, 256);
    paint(c);
    const g = c.createRadialGradient(90, 80, 20, 128, 128, 140);
    g.addColorStop(0, 'rgba(255,255,255,.35)');
    g.addColorStop(0.45, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,10,40,.6)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}

async function textures(): Promise<Record<string, HTMLCanvasElement>> {
  const spots = (color: string, list: number[][]) => (c: CanvasRenderingContext2D) => {
    c.fillStyle = color;
    for (const [x, y, rx, ry, a] of list) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, a, 0, 7);
      c.fill();
    }
  };
  const out: Record<string, HTMLCanvasElement> = {
    ground: groundCanvas(),
    sky: nightSky(1600, 1100),
    lens: lensCanvas(),
    puff: glow(256, [[0, 'rgba(250,236,205,1)'], [0.45, 'rgba(247,228,190,.85)'], [1, 'rgba(247,228,190,0)']]),
    spark: glow(32, [[0, 'rgba(255,245,200,1)'], [1, 'rgba(255,205,90,0)']]),
    sunglow: glow(256, [[0, 'rgba(255,200,90,.9)'], [1, 'rgba(255,150,40,0)']]),
    sun: glow(256, [[0, '#fff8d8'], [0.7, '#ffd35c'], [0.95, '#f5a833'], [0.99, 'rgba(245,168,51,0)']]),
    beam: canvas(128, 512, (c) => {
      const g = c.createLinearGradient(0, 0, 128, 0);
      g.addColorStop(0, 'rgba(255,214,110,0)');
      g.addColorStop(0.5, 'rgba(255,246,210,.95)');
      g.addColorStop(1, 'rgba(255,214,110,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 512);
      c.globalCompositeOperation = 'destination-in';
      const v = c.createLinearGradient(0, 0, 0, 512);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(0.4, '#000');
      c.fillStyle = v;
      c.fillRect(0, 0, 128, 512);
    }),
    wave: canvas(64, 16, (c) => {
      c.strokeStyle = '#d8f6f0';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(4, 10);
      c.quadraticCurveTo(18, 0, 32, 9);
      c.quadraticCurveTo(46, 16, 60, 7);
      c.stroke();
    }),
    bubble: canvas(128, 144, (c) => {
      c.beginPath();
      c.arc(64, 62, 54, 0.32 * Math.PI, 2.68 * Math.PI);
      c.lineTo(64, 138);
      c.closePath();
      c.fillStyle = '#fffaf0';
      c.fill();
      c.lineWidth = 7;
      c.strokeStyle = '#e9b44c';
      c.stroke();
    }),
    marker: canvas(96, 120, (c) => {
      c.beginPath();
      c.moveTo(48, 112);
      c.lineTo(10, 58);
      c.lineTo(34, 58);
      c.lineTo(34, 12);
      c.lineTo(62, 12);
      c.lineTo(62, 58);
      c.lineTo(86, 58);
      c.closePath();
      c.lineJoin = 'round';
      c.lineWidth = 14;
      c.strokeStyle = '#fffaf0';
      c.stroke();
      c.fillStyle = '#e07b39';
      c.fill();
    }),
    'g-dunya': planet('#2c86c9', spots('#5bb56c', [[80, 90, 46, 30, 0.5], [170, 150, 40, 54, 0.2], [100, 200, 30, 18, 0], [190, 60, 26, 14, 0.4]])),
    'g-mars': planet('#cf6a41', spots('#a84c2c', [[90, 100, 40, 18, 0.3], [170, 160, 46, 22, -0.3], [100, 190, 24, 12, 0], [180, 70, 20, 14, 0]])),
    'g-jupiter': planet('#e0b88a', (c) => {
      ['#c98f62', '#f0d8b4', '#b87a50', '#ecd0a8', '#c4895c'].forEach((color, i) => {
        c.fillStyle = color;
        c.fillRect(0, 30 + i * 42, 256, 22);
      });
      spots(shade('#c4563a', 0), [[170, 165, 28, 16, 0]])(c);
    }),
    'p-ali': personCanvas('#1f7f82', '#1f7a5a', true),
    'p-0': personCanvas('#c4643f', '#e9b44c'),
    'p-1': personCanvas('#2f9468', '#f6ecd6'),
    'p-2': personCanvas('#7a6bb0', '#c4643f'),
    'p-3': personCanvas('#d99a3c', '#2aa7a1'),
  };
  for (const id of ['konak', 'kapi', 'arsa', 'rasathane', 'beytulhikme', 'asevi', 'atolye'] as ArtId[]) out[`b-${id}`] = artCanvas(id);
  for (const kind of DECOR_KINDS) out[`d-${kind}`] = decorCanvas(kind);
  for (const r of RESOURCES) out[`i-${r}`] = await iconCanvas(ICONS[r]);
  return out;
}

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

async function main(): Promise<void> {
  const [art, questions] = await Promise.all([textures(), questionsOrRetry()]);
  const size = () => [Math.round(innerWidth * DPR), Math.round(innerHeight * DPR)] as const;
  const [width, height] = size();

  class Boot extends Phaser.Scene {
    constructor() {
      super('boot');
    }
    create(): void {
      for (const [key, el] of Object.entries(art)) this.textures.addCanvas(key, el);
      this.scene.start('city');
    }
  }
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'world',
    backgroundColor: '#4fb9bd',
    scale: { mode: Phaser.Scale.NONE, width, height, zoom: 1 / DPR },
    scene: [Boot, CityScene, OrbitScene, TelescopeScene],
    input: { windowEvents: false },
    audio: { noAudio: true },
    banner: false,
  });
  window.addEventListener('resize', () => game.scale.resize(...size()));
  await new Promise<void>((r) => game.events.once('ready', () => r()));

  const flow = new GameFlow(game, questions);
  const title = h('div', 'title', h('div', 'title-card', svg(ALI_MUALLIM, 'title-face'),
    h('h1', '', h('span', '', 'Ali Muallim'), 'Bilgelik Şehri'),
    h('p', '', 'Şehrini kur, gökyüzünün sırlarını çöz.'),
    button('btn gold big', () => {
      title.remove();
      void flow.start();
    }, store.state.introSeen ? 'Devam et' : 'Oyuna başla')));
  document.getElementById('loading')?.remove();
  ui().append(title);
}

void main();
