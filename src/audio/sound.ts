/** Sesler public/ses altındadır; tools/ses_uret.py ve tools/muzik_uret.py ile üretilir. */

export type Track = 'sehir' | 'gizem' | 'duello';
type Effect = 'dokun' | 'dogru' | 'yanlis' | 'altin' | 'insa' | 'kazan' | 'isik';

/** Döngü uzunluğu (sn). Dosyanın kalanı yankı kuyruğudur, sonraki turun üstüne biner. */
const LOOP: Record<Track, number> = { gizem: 50.5263, sehir: 41.7391, duello: 29.0909 };
const LEVEL: Record<Track, number> = { gizem: 0.42, sehir: 0.26, duello: 0.42 };
const EFFECTS: Effect[] = ['dokun', 'dogru', 'yanlis', 'altin', 'insa', 'kazan', 'isik'];

/** Cümlenin ses dosyası adı (FNV-1a); tools/ses_uret.py ile aynıdır. */
export function voiceKey(text: string): string {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(text)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}

class Sound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private duck!: GainNode;
  private meter!: AnalyserNode;
  private wave = new Uint8Array(256);
  private files = new Map<string, Promise<AudioBuffer | null>>();
  private enabled = true;
  private playing: { track: Track; gain: GainNode; timer: number; sources: AudioBufferSourceNode[] } | null = null;
  private wanted: Track | null = null;
  private voice: AudioBufferSourceNode | null = null;
  private turn = 0;

  /** Tarayıcılar sesi ancak bir dokunuştan sonra açar. */
  unlock(): void {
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
      this.duck = c.createGain();
      this.duck.connect(this.master);
      this.meter = c.createAnalyser();
      this.meter.fftSize = 256;
      this.meter.connect(this.master);
      EFFECTS.forEach((e) => void this.load(`efekt/${e}`));
      document.addEventListener('visibilitychange', () => void (document.hidden ? c.suspend() : c.resume()));
    }
    void this.ctx.resume();
    if (this.wanted && !this.playing) this.music(this.wanted);
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (this.ctx) this.master.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.05);
  }

  private load(name: string): Promise<AudioBuffer | null> {
    let file = this.files.get(name);
    if (!file) {
      file = fetch(`${import.meta.env.BASE_URL}ses/${name}.mp3`)
        .then(async (r) => (r.ok && r.headers.get('content-type')?.startsWith('audio') ? this.ctx!.decodeAudioData(await r.arrayBuffer()) : null))
        .catch(() => null);
      this.files.set(name, file);
      // Bağlantı koptuysa sonraki sefer yeniden denensin.
      void file.then((b) => b ?? this.files.delete(name));
    }
    return file;
  }

  music(track: Track): void {
    this.wanted = track;
    if (!this.ctx || this.playing?.track === track) return;
    const c = this.ctx;
    const old = this.playing;
    if (old) {
      clearTimeout(old.timer);
      old.gain.gain.setTargetAtTime(0, c.currentTime, 0.5);
      setTimeout(() => old.sources.forEach((s) => s.stop()), 2500);
    }
    const gain = c.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(LEVEL[track], c.currentTime + 0.2, 0.7);
    gain.connect(this.duck);
    const mine = (this.playing = { track, gain, timer: 0, sources: [] as AudioBufferSourceNode[] });
    void this.load(`muzik/${track}`).then((buffer) => {
      if (!buffer || this.playing !== mine) return;
      const round = (at: number) => {
        const s = c.createBufferSource();
        s.buffer = buffer;
        s.connect(gain);
        s.start(at);
        mine.sources = [...mine.sources.slice(-1), s];
        // Ses saati sekme uyuyunca da durur; bu yüzden sonraki tur ona göre kurulur.
        const queue = () => {
          const left = at + LOOP[track] - c.currentTime;
          if (left < 1.5) round(at + LOOP[track]);
          else mine.timer = window.setTimeout(queue, Math.max(200, (left - 1) * 1000));
        };
        queue();
      };
      round(c.currentTime + 0.1);
    });
  }

  /** Ali Muallim'in cümlesini çalar; süresini (sn) döndürür. Kaydı yoksa ya da ses kapalıysa null. */
  async speak(text: string, next?: string): Promise<number | null> {
    this.hush();
    const turn = this.turn;
    if (!this.ctx || !this.enabled) return null;
    const buffer = await Promise.race([this.load(`ali/${voiceKey(text)}`), new Promise<null>((r) => setTimeout(() => r(null), 1500))]);
    if (next) void this.load(`ali/${voiceKey(next)}`);
    if (!buffer || turn !== this.turn) return null;
    const s = this.ctx.createBufferSource();
    s.buffer = buffer;
    s.connect(this.meter);
    s.onended = () => {
      if (this.voice !== s) return;
      this.voice = null;
      this.dim(1);
    };
    s.start();
    this.voice = s;
    this.dim(0.45);
    return buffer.duration;
  }

  hush(): void {
    this.turn++;
    const s = this.voice;
    this.voice = null;
    s?.stop();
    if (this.ctx) this.dim(1);
  }

  /** Konuşmanın o anki şiddeti (0-1); ağız hareketi bununla sürülür. */
  loudness = (): number => {
    if (!this.voice) return 0;
    this.meter.getByteTimeDomainData(this.wave);
    let sum = 0;
    for (const v of this.wave) sum += ((v - 128) / 128) ** 2;
    return Math.min(1, Math.sqrt(sum / this.wave.length) * 5);
  };

  private dim(v: number): void {
    this.duck.gain.setTargetAtTime(v, this.ctx!.currentTime, 0.25);
  }

  private effect(name: Effect, volume = 0.6): void {
    if (!this.ctx || !this.enabled) return;
    void this.load(`efekt/${name}`).then((b) => {
      if (!b) return;
      const s = this.ctx!.createBufferSource();
      const g = this.ctx!.createGain();
      g.gain.value = volume;
      s.buffer = b;
      s.connect(g).connect(this.master);
      s.start();
    });
  }

  tap = () => this.effect('dokun', 0.5);
  good = () => this.effect('dogru');
  wrong = () => this.effect('yanlis');
  coin = () => this.effect('altin');
  raise = () => this.effect('insa', 0.75);
  light = () => this.effect('isik');
  win = () => this.effect('kazan', 0.8);
}

export const sound = new Sound();
