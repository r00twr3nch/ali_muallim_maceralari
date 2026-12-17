import { sound } from '../audio/sound';
import { aliPortrait } from '../world/portrait';
import { button, h, ui } from './dom';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Ali Muallim satırları sırayla söyler. Konuşma boyunca gizemli müzik çalar. */
export async function say(lines: string[]): Promise<void> {
  sound.music('gizem');
  const text = h('p', 'speech-text');
  text.setAttribute('aria-live', 'polite');
  let advance = () => {};
  let skipped = false;
  const next = button('btn gold', () => advance(), 'Devam');
  const skip = button('btn quiet', () => { skipped = true; advance(); }, 'Geç');
  let typing = false;
  // Ses kaydı çalmıyorsa ağız yazıyla birlikte oynar.
  const face = aliPortrait('speech-face', () => sound.loudness() || (typing ? 0.25 + 0.25 * Math.sin(performance.now() / 55) : 0));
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
    text.replaceChildren(h('span', 'unwritten', line));
    let hurry = false;
    advance = () => { hurry = true; };
    const seconds = await sound.speak(line, lines[i + 1]);
    if (skipped) break;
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
        typing = false;
      };
      const step = () => {
        shown.textContent = line.slice(0, ++n);
        rest.textContent = line.slice(n);
        if (n >= line.length) finish();
      };
      typing = seconds === null;
      const timer = window.setInterval(step, seconds ? Math.min(90, (seconds * 1000 * 0.92) / line.length) : 34);
      if (reduced.matches || hurry) finish();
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
