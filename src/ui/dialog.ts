import { ALI_MUALLIM } from '../art/svg';
import { sound } from '../audio/sound';
import { button, h, svg, ui } from './dom';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Ali Muallim satırları sırayla söyler. Konuşma boyunca müzik çalar. */
export async function say(lines: string[]): Promise<void> {
  sound.startMusic();
  const text = h('p', 'speech-text');
  text.setAttribute('aria-live', 'polite');
  let advance = () => {};
  let skipped = false;
  const next = button('btn gold', () => advance(), 'Devam');
  const skip = button('btn quiet', () => { skipped = true; advance(); }, 'Geç');
  const face = svg(ALI_MUALLIM, 'speech-face');
  const box = h('div', 'speech', face,
    h('div', 'speech-box', h('strong', 'speech-name', 'Ali Muallim'), text,
      h('div', 'speech-actions', lines.length > 1 ? skip : null, next)));
  const layer = h('div', 'speech-layer', box);
  layer.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('button')) advance();
  });
  ui().append(layer);
  next.focus({ preventScroll: true });

  for (const [i, line] of lines.entries()) {
    if (skipped) break;
    next.textContent = i === lines.length - 1 ? 'Tamam' : 'Devam';
    face.classList.add('talking');
    sound.speak(line, () => {});
    await new Promise<void>((done) => {
      // Metnin tamamı yerini baştan kaplar, böylece satırlar yazılırken zıplamaz.
      const shown = h('span');
      const rest = h('span', 'unwritten');
      text.replaceChildren(shown, rest);
      let n = 0;
      const finish = () => {
        clearInterval(timer);
        n = line.length;
        shown.textContent = line;
        rest.textContent = '';
        face.classList.remove('talking');
      };
      const step = () => {
        shown.textContent = line.slice(0, ++n);
        rest.textContent = line.slice(n);
        if (n >= line.length) finish();
      };
      const timer = window.setInterval(step, 34);
      if (reduced.matches) finish();
      advance = () => {
        if (n < line.length && !skipped) return finish();
        finish();
        done();
      };
    });
  }
  sound.hush();
  layer.remove();
}
