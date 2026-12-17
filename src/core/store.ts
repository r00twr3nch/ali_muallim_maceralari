import { parseSave, type State } from './state';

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
  state: State = parseSave(read());
  private listeners = new Set<Listener>();

  set(next: State): void {
    const before = this.state;
    if (next === before) return;
    this.state = next;
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* kayıt yapılamıyor, oyun devam eder */
    }
    this.listeners.forEach((l) => l(next, before));
  }

  subscribe(l: Listener): void {
    this.listeners.add(l);
  }
}

export const store = new Store();
