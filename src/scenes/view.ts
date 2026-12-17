/** Yoğun ekranlarda net görüntü için çizim oranı. */
export const DPR = Math.min(window.devicePixelRatio || 1, 2);

export function canvas(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d')!);
  return el;
}

export function glow(size: number, stops: [number, string][]): HTMLCanvasElement {
  return canvas(size, size, (c) => {
    const r = size / 2;
    const g = c.createRadialGradient(r, r, 0, r, r, r);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
  });
}

/** Gece göğü zemini: koyu mavi geçiş ve sabit yıldızlar. */
export function nightSky(w: number, h: number): HTMLCanvasElement {
  return canvas(w, h, (c) => {
    const g = c.createLinearGradient(0, 0, w * 0.3, h);
    g.addColorStop(0, '#0b1d3a');
    g.addColorStop(0.6, '#123a56');
    g.addColorStop(1, '#17606b');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      c.globalAlpha = 0.25 + Math.random() * 0.7;
      c.fillStyle = i % 9 ? '#eaf6ff' : '#ffe2a0';
      c.beginPath();
      c.arc(Math.random() * w, Math.random() * h, (0.4 + Math.random() * 1.3) * (w / 1000), 0, 7);
      c.fill();
    }
  });
}
