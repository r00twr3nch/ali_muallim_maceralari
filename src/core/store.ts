import { parseSaveFile, type Save } from './save';
import type { State } from './state';

const KEY = 'ali-muallim-kayit';
type Listener = (s: State, before: State) => void;

const read = (): string | null => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // Gizli sekme veya kapalı depolama: oyun kayıtsız çalışır.
  }
};

class Store {
  file: Save = parseSaveFile(read());
  private listeners = new Set<Listener>();

  /** Oynayan kervan. */
  get state(): State {
    return this.file.kervanlar[this.file.aktif];
  }

  set(next: State): void {
    if (next === this.state) return;
    this.setFile({ ...this.file, kervanlar: this.file.kervanlar.map((k, i) => (i === this.file.aktif ? next : k)) });
  }

  /** Bütün kaydı değiştirir: kervan ekleme, panel işlemleri. */
  setFile(next: Save): void {
    const before = this.state;
    if (next === this.file) return;
    this.file = next;
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* kayıt yapılamıyor, oyun devam eder */
    }
    this.listeners.forEach((l) => l(this.state, before));
  }

  subscribe(l: Listener): () => void {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }
}

export const store = new Store();
