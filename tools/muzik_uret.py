"""Oyunun müziklerini ve efektlerini üretir. Örnek kayıt kullanmaz; teller, ney ve bendir fiziksel olarak hesaplanır.

Kullanım: pip install numpy scipy soundfile && python tools/muzik_uret.py
"""
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

SR = 44100
OUT = Path(__file__).parent.parent / "public/ses/muzik"
rng = np.random.default_rng(571)
NOTE = {"C": 0, "C#": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}

def hz(n):
    return 440 * 2 ** ((NOTE[n[:-1]] + 12 * int(n[-1]) - 57) / 12)
def band(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, "highpass", fs=SR, output="sos"), x)
    if hi: x = sosfilt(butter(o, hi, "lowpass", fs=SR, output="sos"), x)
    return x

def string(f, dur, decay=1.6, bright=0.5, pick=0.16):
    """Karplus-Strong tel: mızrap gürültüsü tel boyunca dolaşıp söner."""
    n = int(dur * SR)
    period = SR / f - 0.5
    N = int(period); frac = period - N
    g = 10 ** (-3 / (decay * f))
    x = np.zeros(n)
    burst = band(rng.uniform(-1, 1, N + 1), hi=1200 + 7000 * bright, o=1)
    x[: N + 1] = burst - burst.mean()
    p = max(1, int(N * pick))
    x[p:] -= 0.85 * x[:-p].copy()
    a = np.zeros(N + 3); a[0] = 1
    for k, w in ((0, 1 - frac), (1, frac)):
        a[N + k] -= g * w * 0.5; a[N + k + 1] -= g * w * 0.5
    y = lfilter([1], a, x)
    y *= np.minimum(1, np.arange(n) / 40) * np.minimum(1, (n - np.arange(n)) / 900)
    return y / (np.abs(y).max() + 1e-9)

def oud(f, dur=1.8, v=1.0):
    y = string(f, dur, 1.1, 0.12 + 0.28 * v, 0.2) + 0.8 * string(f * 1.0016, dur, 1.0, 0.1 + 0.25 * v, 0.17)
    body = band(y, 90, 210) * 0.9 + band(y, 300, 520) * 0.5
    return (band(y, 60, 3800) + body) * 0.42 * v

def kanun(f, dur=2.4, v=1.0):
    y = sum(string(f * d, dur, 2.2, 0.75, 0.08) for d in (0.9992, 1, 1.0009))
    return band(y, 160, 9000) * 0.3 * v

def ney(f, dur, v=1.0, f0=None):
    n = int(dur * SR); t = np.arange(n) / SR
    glide = (f0 / f if f0 else 0.965) ** np.exp(-t / (0.07 if f0 else 0.045))
    vib = 1 + 0.0065 * np.sin(2 * np.pi * (4.7 + 0.3 * np.sin(t)) * t) * np.clip((t - 0.35) * 2, 0, 1)
    drift = 1 + 0.0015 * band(rng.normal(size=n), hi=3, o=1) * 40
    ph = 2 * np.pi * np.cumsum(f * glide * vib * np.clip(drift, 0.996, 1.004)) / SR
    env = np.clip(t / 0.11, 0, 1) ** 1.5 * np.clip((dur - t) / 0.22, 0, 1) * (0.86 + 0.14 * np.sin(2 * np.pi * 0.35 * t + 1))
    env *= 1 + 0.1 * np.sin(2 * np.pi * 4.7 * t) * np.clip((t - 0.35) * 2, 0, 1)
    y = sum(a * np.sin(k * ph + k) * env ** (1 + 0.25 * k) for k, a in enumerate((1, 0.42, 0.26, 0.09, 0.05, 0.02), 1))
    noise = rng.normal(size=n)
    breath = band(noise, f * 0.9, min(f * 3.2, 9000)) * 0.22 + band(noise, 2500, 7000) * 0.05
    return (y * 0.36 + breath * env * (0.5 + np.exp(-t / 0.07))) * v

def bendir(v=1.0, kind="dum"):
    n = int(0.9 * SR); t = np.arange(n) / SR
    if kind == "dum":
        y = sum(a * np.sin(2 * np.pi * np.cumsum(78 * r * (1 + 0.22 * np.exp(-t / 0.03))) / SR) * np.exp(-t / d) for r, a, d in ((1, 1, 0.26), (1.59, 0.45, 0.15), (2.14, 0.25, 0.1), (2.65, 0.14, 0.08)))
        y += band(rng.normal(size=n), 120, 2200) * np.exp(-t / 0.02) * 0.35
        y += band(rng.normal(size=n), 900, 3500) * np.exp(-t / 0.16) * 0.035  # Derinin altındaki tel
    else:
        y = sum(a * np.sin(2 * np.pi * 300 * r * t) * np.exp(-t / 0.045) for r, a in ((1, 0.35), (1.6, 0.3), (2.3, 0.2)))
        y += band(rng.normal(size=n), 1400, 7500) * np.exp(-t / 0.028) * 0.5
    return y * 0.55 * v

def zil(v=1.0):
    n = int(0.25 * SR); t = np.arange(n) / SR
    return band(rng.normal(size=n), 6500, 13000) * np.exp(-t / 0.05) * 0.16 * v

def pad(freqs, dur, v=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for f in freqs:
        for d in (-0.0035, -0.001, 0.0015, 0.004):
            ph = 2 * np.pi * f * (1 + d) * t + rng.uniform(0, 6.28)
            out += sum(np.sin(k * ph) / k ** 1.7 for k in range(1, 8))
    env = np.clip(t / 1.4, 0, 1) * np.clip((dur - t) / 1.6, 0, 1)
    return band(out, 70, 900, 1) * env * 0.03 * v

class Song:
    def __init__(s, bpm, beats):
        s.beat = 60 / bpm; s.len = int(beats * s.beat * SR); s.tail = int(4 * SR)
        s.dry = np.zeros((2, s.len + s.tail)); s.send = np.zeros_like(s.dry)
    def put(s, y, beat, pan=0.0, gain=1.0, rev=0.3, loose=0.008):
        i = max(0, int((beat * s.beat + rng.normal(0, loose)) * SR)); e = min(s.dry.shape[1], i + len(y)); y = y[: e - i]
        for c, g in ((0, np.cos((pan + 1) * np.pi / 4)), (1, np.sin((pan + 1) * np.pi / 4))):
            s.dry[c, i:e] += y * g * gain; s.send[c, i:e] += y * g * gain * rev
    def render(s, name, peak=0.82):
        n = int(2.6 * SR); t = np.arange(n) / SR; mix = s.dry.copy()
        for c in (0, 1):
            ir = np.random.default_rng(c + 5).normal(size=n) * np.exp(-t / 0.55) * np.clip(t / 0.018, 0, 1)
            ir = band(ir, 180, 4200, 1); ir /= np.sqrt((ir ** 2).sum())
            mix[c] += fftconvolve(s.send[c], ir)[: mix.shape[1]]
        end = int(1.5 * SR)
        mix[:, -end:] *= np.linspace(1, 0, end) ** 2
        mix = np.tanh(mix / np.abs(mix).max() * 1.35); mix *= peak / np.abs(mix).max()
        sf.write(OUT / f"{name}.mp3", mix.T, SR, format="MP3", compression_level=0.45)
        print(name, "döngü", round(s.len / SR, 4), "sn", "rms", round(float(np.sqrt((mix ** 2).mean())), 3))

def phrase(song, fn, notes, start, **kw):
    """notes: [(nota|None, vuruş)]"""
    b = start
    for n, d in notes:
        if n: song.put(fn(hz(n), d), b, **kw)
        b += d

def gizem():
    """Ali Muallim konuşurken: re hicaz, ağır ve gizemli."""
    s = Song(76, 64); q = s.beat
    for bar, chord in enumerate((["D2", "A2", "D3"], ["D2", "A2", "F#3"], ["C2", "G2", "D3"], ["D2", "A2", "D3"], ["G2", "D3", "Bb3"], ["Eb2", "Bb2", "G3"], ["C2", "G2", "Eb3"], ["D2", "A2", "D3"])):
        s.put(pad([hz(x) for x in chord], 8 * q + 1.4, 1.5), bar * 8, rev=0.5)
    ost = ["D3", None, "A3", "D3", "Eb3", None, "D3", "A2", "D3", None, "F#3", "G3", "F#3", "Eb3", "D3", None]
    for bar in range(8):
        for i, n in enumerate(ost):
            if n and not (bar % 4 == 3 and i > 9): s.put(oud(hz(n), 1.7, 0.62 + 0.3 * (i % 4 == 0) + rng.uniform(-.08, .08)), bar * 8 + i / 2, pan=-0.35, rev=0.28)
    for n, b, d in (("A4", 0, 3), ("Bb4", 3, .5), ("A4", 3.5, 1), ("G4", 4.5, .5), ("F#4", 5, 2.5), ("G4", 16, 1), ("A4", 17, 3), ("D5", 20, 2), ("C5", 22, .5), ("Bb4", 22.5, .5), ("A4", 23, 3.5),
                    ("D5", 32, 3), ("Eb5", 35, .5), ("D5", 35.5, 1), ("C5", 36.5, .5), ("Bb4", 37, 1), ("A4", 38, 3), ("G4", 48, 1.5), ("A4", 49.5, .5), ("Bb4", 50, 1), ("A4", 51, 1), ("G4", 52, .5), ("F#4", 52.5, .5), ("Eb4", 53, 1), ("D4", 54, 4.5)):
        s.put(ney(hz(n), d * q + 0.16, 0.7), b, pan=0.2, rev=0.75, loose=0.015)
    for b0, run in ((10, "D5 Eb5 F#5 G5 A5 G5 F#5 Eb5"), (27, "A4 Bb4 C5 D5 Eb5 D5 C5 Bb4"), (42, "F#5 G5 A5 Bb5 A5 G5 F#5 Eb5"), (59, "D5 C5 Bb4 A4 G4 F#4 Eb4 D4")):
        for i, n in enumerate(run.split()): s.put(kanun(hz(n), 2.4, 0.5 + i * 0.04), b0 + i / 4 + i * i * 0.012, pan=0.5, rev=0.5)
    for bar in range(16):
        for b, k, v in ((0, "dum", 1), (1.5, "tek", .34), (2, "dum", .62), (3, "tek", .5), (3.5, "tek", .22)): s.put(bendir(v * 0.85, k), bar * 4 + b, pan=0.05, rev=0.2)
    s.render("gizem")

def sehir():
    """Şehirde gezerken: sıcak, sakin, hafif neşeli."""
    s = Song(92, 64); q = s.beat
    chords = (["D3", "A3", "F#4"], ["G2", "D3", "B3"], ["E3", "B3", "G4"], ["A2", "E3", "C#4"], ["B2", "F#3", "D4"], ["G2", "D3", "B3"], ["A2", "E3", "C#4"], ["D3", "A3", "F#4"])
    for bar in range(8):
        c = chords[bar]
        s.put(pad([hz(x) for x in c], 8 * q + 1.2, 0.95), bar * 8, rev=0.5)
        for i, k in enumerate((0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 2, 1, 0, 2, 1, 1)): s.put(oud(hz(c[k]), 1.6, 0.5 + 0.22 * (i % 4 == 0)), bar * 8 + i / 2, pan=-0.35, rev=0.25)
    mel = (("F#5", 0, 1), ("A5", 1, 1), ("G5", 2, .5), ("F#5", 2.5, .5), ("E5", 3, 1), ("D5", 4, 2), ("B4", 8, 1), ("D5", 9, 1), ("G5", 10, 1.5), ("F#5", 11.5, .5), ("E5", 12, 2.5), ("G5", 16, 1), ("F#5", 17, .5), ("E5", 17.5, .5), ("B4", 18, 2), ("E5", 24, 1), ("F#5", 25, .5), ("E5", 25.5, .5), ("C#5", 26, 1), ("A4", 27, 2))
    for n, b, d in mel:
        s.put(kanun(hz(n), 2.2, 0.62), b, pan=0.35, rev=0.45)
        if d >= 1.5: s.put(kanun(hz(n), 2, 0.3), b + 1, pan=0.35, rev=0.5)
    for n, b, d in (("D5", 32, 2), ("F#5", 34, 1), ("E5", 35, 1), ("D5", 36, 3), ("B4", 40, 2), ("D5", 42, 1), ("C#5", 43, 1), ("B4", 44, 3), ("A4", 48, 1.5), ("B4", 49.5, .5), ("C#5", 50, 1), ("E5", 51, 1), ("D5", 52, .5), ("C#5", 52.5, .5), ("A4", 53, 2), ("F#4", 56, 1), ("A4", 57, 1), ("D5", 58, 4)):
        s.put(ney(hz(n), d * q + 0.14, 0.55), b, pan=0.1, rev=0.7, loose=0.014)
    for bar in range(16):
        for b, k, v in ((0, "dum", .6), (1, "tek", .24), (1.5, "tek", .16), (2, "dum", .36), (3, "tek", .3)): s.put(bendir(v * 0.8, k), bar * 4 + b, rev=0.2)
        for b in range(8): s.put(zil(0.22 + 0.16 * (b % 2)), bar * 4 + b / 2, pan=0.5, rev=0.2)
    s.render("sehir")

def duello():
    """Arenada: hızlı, heyecanlı."""
    s = Song(132, 64); q = s.beat
    roots = ("D", "D", "C", "D", "G", "Eb", "C", "D")
    for bar in range(8):
        r = roots[bar]
        s.put(pad([hz(r + "2"), hz(r + "3"), hz(r + "2") * 1.4983], 8 * q + 0.8, 1.2), bar * 8, rev=0.4)
        base = hz(r + "3")
        for i, st in enumerate((0, 0, 7, 0, 12, 7, 0, 7, 0, 0, 7, 0, 10, 7, 5, 7)): s.put(oud(base * 2 ** (st / 12), 0.9, 0.62 + 0.3 * (i % 4 == 0)), bar * 8 + i / 2, pan=-0.3, rev=0.18, loose=0.004)
        for b, k, v in ((0, "dum", 1), (.5, "tek", .35), (1, "tek", .62), (2, "dum", .85), (2.5, "dum", .5), (3, "tek", .7), (3.5, "tek", .35), (3.75, "tek", .3)):
            for h in (0, 4): s.put(bendir(v * 0.95, k), bar * 8 + h + b, rev=0.14, loose=0.004)
        for b in range(16): s.put(zil(0.3 + 0.3 * (b % 2)), bar * 8 + b / 2, pan=0.4, rev=0.1, loose=0.004)
    for rep in (0, 32):
        for n, b, d in (("D5", 0, .5), ("Eb5", .5, .5), ("F#5", 1, 1), ("G5", 2, .5), ("F#5", 2.5, .5), ("Eb5", 3, .5), ("D5", 3.5, 1.5), ("A5", 8, 1), ("G5", 9, .5), ("F#5", 9.5, .5), ("G5", 10, 1), ("Eb5", 11, 1), ("D5", 12, 2), ("C5", 16, .5), ("D5", 16.5, .5), ("Eb5", 17, 1), ("D5", 18, .5), ("C5", 18.5, .5), ("Bb4", 19, 1), ("A4", 20, 2), ("D5", 24, 1), ("F#5", 25, .5), ("Eb5", 25.5, .5), ("D5", 26, 3)):
            s.put(kanun(hz(n), 1.5, 0.7), rep + b, pan=0.35, rev=0.35, loose=0.004)
            if rep: s.put(ney(hz(n) / 1, d * q + 0.1, 0.4), rep + b, pan=0, rev=0.6)
    s.render("duello")

def effect(name, hits, dur=1.6, peak=0.6):
    n = int((dur + 0.6) * SR); y = np.zeros(n)
    for at, x in hits:
        i = int(at * SR); e = min(n, i + len(x)); y[i:e] += x[: e - i]
    t = np.arange(int(1.2 * SR)) / SR
    ir = band(np.random.default_rng(9).normal(size=len(t)) * np.exp(-t / 0.25), 300, 6000, 1); ir /= np.sqrt((ir ** 2).sum())
    y += 0.28 * fftconvolve(y, ir)[:n]; y[-9000:] *= np.linspace(1, 0, 9000)
    sf.write(OUT.parent / "efekt" / f"{name}.mp3", y / np.abs(y).max() * peak, SR, format="MP3", compression_level=0.5)

def effects():
    (OUT.parent / "efekt").mkdir(parents=True, exist_ok=True)
    run = lambda notes, gap, v=0.8: [(i * gap, kanun(hz(n), 1.4, v)) for i, n in enumerate(notes.split())]
    effect("dokun", [(0, bendir(0.6, "tek")[:9000])], 0.2, 0.25)
    effect("dogru", run("D5 F#5 A5 D6", 0.075))
    effect("yanlis", [(0, oud(hz("Bb2"), 0.8)), (0.14, oud(hz("G2"), 1.0))], 1.1, 0.5)
    effect("altin", [(i * 0.055, kanun(hz(n), 1.0, 0.6)) for i, n in enumerate(("A5", "D6", "A6"))], 1.0, 0.45)
    effect("insa", [(0, bendir(1)), (0.22, bendir(0.8)), (0.44, bendir(1)), *[(0.6 + a, x) for a, x in run("D4 A4 D5 F#5 A5", 0.07)]], 2.0, 0.75)
    effect("kazan", [*run("D5 F#5 A5 D6 A5 D6 F#6", 0.12), *[(b, bendir(1)) for b in (0, 0.36, 0.72)], (0.84, ney(hz("D6") / 2, 1.5, 0.8))], 2.8, 0.8)
    t = np.arange(int(0.9 * SR)) / SR
    effect("isik", [(0, sum(np.sin(2 * np.pi * f * t * (1 + 0.15 * t)) for f in (880, 1320, 1760)) * np.exp(-t / 0.3) * np.clip(t / 0.15, 0, 1) * 0.3), (0.85, bendir(1))], 1.5, 0.6)

OUT.mkdir(parents=True, exist_ok=True)
gizem(); sehir(); duello(); effects()
