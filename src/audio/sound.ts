/** Müzik ve efektler dosya kullanmadan tarayıcıda üretilir. */

const LOOKAHEAD = 0.3;
const BEAT = 0.44;
// Hicaz dizisi (re): gizemli tınısını ikinci ve üçüncü ses arasındaki geniş aralık verir.
const HICAZ = [146.83, 155.56, 185, 196, 220, 233.08, 261.63, 293.66];
const MELODY = [0, -1, 2, 1, 0, -1, -1, 3, 4, -1, 3, 2, 1, -1, 0, -1, 4, 5, 4, -1, 3, 2, -1, 1, 2, -1, 1, -1, 0, -1, -1, -1];

class Sound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private echo!: ConvolverNode;
  private timer = 0;
  private stopTimer = 0;
  private next = 0;
  private beat = 0;
  private enabled = true;
  private voice: SpeechSynthesisVoice | null = null;

  /** Tarayıcılar sesi ancak bir dokunuştan sonra açar. */
  unlock(): void {
    this.pickVoice();
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
      } catch {
        return;
      }
      const c = this.ctx;
      this.master = c.createGain();
      this.master.gain.value = this.enabled ? 1 : 0;
      this.master.connect(c.destination);
      this.music = c.createGain();
      this.music.gain.value = 0;
      this.music.connect(this.master);
      this.echo = c.createConvolver();
      const ir = c.createBuffer(2, c.sampleRate * 2.4, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
      }
      this.echo.buffer = ir;
      const wet = c.createGain();
      wet.gain.value = 0.32;
      this.echo.connect(wet).connect(this.music);
      this.drone();
    }
    void this.ctx.resume();
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (this.ctx) this.master.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.05);
    if (!on) this.hush();
  }

  private pickVoice(): void {
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      const tr = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('tr'));
      this.voice = tr.find((v) => /tolga|ahmet|cem|male/i.test(v.name)) ?? tr[0] ?? null;
    };
    pick();
    speechSynthesis.onvoiceschanged = pick;
  }

  /** Geçici ses: cihazdaki Türkçe sesi yavaş ve kalın okur. Türkçe ses yoksa susar. */
  speak(text: string, onEnd: () => void): void {
    this.hush();
    if (!this.enabled || !this.voice) return onEnd();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = this.voice;
    u.lang = this.voice.lang;
    u.rate = 0.88;
    u.pitch = 0.55;
    u.onend = u.onerror = () => onEnd();
    speechSynthesis.speak(u);
    this.level(0.35);
  }

  hush(): void {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    if (this.timer) this.level(0.6);
  }

  private level(v: number): void {
    if (this.ctx) this.music.gain.setTargetAtTime(v, this.ctx.currentTime, 0.5);
  }

  startMusic(): void {
    if (!this.ctx) return;
    clearTimeout(this.stopTimer);
    this.level(0.6);
    if (this.timer) return;
    this.next = this.ctx.currentTime + 0.1;
    this.beat = 0;
    this.timer = window.setInterval(() => this.schedule(), 100);
  }

  stopMusic(): void {
    if (!this.ctx) return;
    this.level(0);
    clearTimeout(this.stopTimer);
    this.stopTimer = window.setTimeout(() => {
      clearInterval(this.timer);
      this.timer = 0;
    }, 2500);
  }

  private schedule(): void {
    const c = this.ctx!;
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05; // Sekme uyuduysa yetişmeye çalışma.
    while (this.next < c.currentTime + LOOKAHEAD) {
      const i = this.beat % MELODY.length;
      if (MELODY[i] >= 0) this.pluck(HICAZ[MELODY[i]] * 2, this.next, 0.16, this.music);
      if (i % 8 === 0) this.drum(72, this.next, 0.5);
      if (i % 8 === 3 || i % 8 === 6) this.drum(125, this.next, 0.22);
      this.next += BEAT;
      this.beat++;
    }
  }

  private drone(): void {
    const c = this.ctx!;
    const low = c.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 320;
    const lfo = c.createOscillator();
    const depth = c.createGain();
    lfo.frequency.value = 0.07;
    depth.gain.value = 140;
    lfo.connect(depth).connect(low.frequency);
    lfo.start();
    const g = c.createGain();
    g.gain.value = 0.07;
    low.connect(g).connect(this.music);
    for (const f of [73.42, 73.8, 110, 146.83]) {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(low);
      o.start();
    }
  }

  private pluck(freq: number, at: number, gain: number, out: AudioNode): void {
    const c = this.ctx!;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.3);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq * 7, at);
    f.frequency.exponentialRampToValueAtTime(freq * 1.5, at + 0.5);
    f.connect(g);
    g.connect(out);
    g.connect(this.echo);
    for (const detune of [-4, 5]) {
      const o = c.createOscillator();
      o.type = 'triangle';
      o.frequency.value = freq;
      o.detune.value = detune;
      o.connect(f);
      o.start(at);
      o.stop(at + 1.4);
    }
  }

  private drum(freq: number, at: number, gain: number): void {
    const c = this.ctx!;
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(freq * 1.6, at);
    o.frequency.exponentialRampToValueAtTime(freq, at + 0.08);
    g.gain.setValueAtTime(gain, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.4);
    o.connect(g).connect(this.music);
    o.start(at);
    o.stop(at + 0.45);
  }

  private notes(freqs: number[], gap: number, gain: number): void {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + 0.01;
    freqs.forEach((f, i) => this.pluck(f, t + i * gap, gain, this.master));
  }

  tap = () => this.notes([587], 0, 0.08);
  good = () => this.notes([587, 740, 880, 1175], 0.09, 0.2);
  wrong = () => this.notes([233, 196], 0.13, 0.2);
  coin = () => this.notes([1175, 1568], 0.07, 0.16);
  win = () => this.notes([587, 740, 880, 1175, 880, 1175, 1480], 0.14, 0.24);
}

export const sound = new Sound();
