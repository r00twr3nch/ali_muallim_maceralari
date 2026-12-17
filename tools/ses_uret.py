"""Ali Muallim'in cümlelerini seslendirir (Chatterbox, MIT lisanslı, ücretsiz, bu bilgisayarda çalışır).

Kurulum:  pip install torch==2.6.0 chatterbox-tts soundfile
Kullanım: node tools/satirlar.mjs satirlar.json && python tools/ses_uret.py satirlar.json
Yalnızca dosyası olmayan cümleler üretilir. tools/ali-referans.wav yapay olarak üretilmiştir, gerçek bir kişinin sesi değildir.
"""
import difflib, json, re, sys
from pathlib import Path
import librosa, numpy as np, soundfile as sf, torch
from scipy.signal import butter, sosfilt
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from transformers import pipeline

HERE = Path(__file__).parent
OUT = HERE.parent / "public/ses/ali"
SLOW = 0.94  # Biraz daha kalın ve ağırbaşlı.

def key(text):  # src/audio/sound.ts ile aynı FNV-1a
    h = 0x811C9DC5
    for b in text.encode("utf-8"):
        h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"

def spoken(t):  # Kısaltma ve işaretleri okunur hale getirir.
    for a, b in {"Esma-i Hüsna": "Esmâi Hüsna", "“": "", "”": "", "’": "", "'": ""}.items():
        t = t.replace(a, b)
    return t

def norm(t):
    t = t.replace("İ", "i").replace("I", "ı").lower()
    for a, b in {"â": "a", "î": "i", "û": "u", "-": " "}.items():
        t = t.replace(a, b)
    return re.sub(r"[^a-zçğıöşü ]", "", t).split()

def trim(y):
    y, _ = librosa.effects.trim(y, top_db=38, frame_length=1024, hop_length=256)
    return y

def warm(y, sr):
    y = librosa.resample(y, orig_sr=int(sr * SLOW), target_sr=sr)
    y = sosfilt(butter(2, 65, "highpass", fs=sr, output="sos"), y)
    y = y + 0.35 * sosfilt(butter(1, 260, "lowpass", fs=sr, output="sos"), y)
    n = int(sr * 0.9)  # Hafif, taş odalı bir yankı
    ir = np.random.default_rng(3).normal(size=n) * np.exp(-np.arange(n) / (sr * 0.16))
    wet = np.convolve(np.pad(y, (0, int(sr * 0.4))), ir)[: len(y) + int(sr * 0.4)]
    y = np.pad(y, (0, int(sr * 0.4))) + wet / (np.abs(wet).max() + 1e-9) * np.abs(y).max() * 0.1
    rms = np.sqrt(np.mean(y[np.abs(y) > 0.02] ** 2))
    return np.tanh(y * 0.16 / rms * 1.1) * 0.9

lines = [t for t in json.load(open(sys.argv[1], encoding="utf-8")) if not (OUT / f"{key(t)}.mp3").exists()]
tts = ChatterboxMultilingualTTS.from_pretrained(device="cuda")
tts.prepare_conditionals(str(HERE / "ali-referans.wav"), exaggeration=0.45)
asr = pipeline("automatic-speech-recognition", "openai/whisper-large-v3-turbo", device=0, dtype=torch.float16)
weak = []
for text in lines:
    best = (-1, None, "")
    for seed in range(1, 7):
        torch.manual_seed(seed)
        y = trim(tts.generate(spoken(text), language_id="tr", exaggeration=0.45, cfg_weight=0.4, temperature=0.65).squeeze().cpu().numpy())
        heard = asr({"raw": librosa.resample(y, orig_sr=tts.sr, target_sr=16000), "sampling_rate": 16000}, generate_kwargs={"language": "turkish", "task": "transcribe"})["text"]
        a, b = " ".join(norm(text)), " ".join(norm(heard))
        score = difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()
        pace = len(a) / (len(y) / tts.sr)
        if not 8 < pace < 21:  # Uzayan ya da yutulan cümle
            score -= 0.2
        if score > best[0]:
            best = (score, y, heard)
        if score > 0.985:
            break
    sf.write(OUT / f"{key(text)}.mp3", warm(best[1], tts.sr), tts.sr, format="MP3")
    print(f"{best[0]:.3f} | {text} | {best[2].strip()}", flush=True)
    if best[0] < 0.93:
        weak.append(text)
print("ZAYIF:", json.dumps(weak, ensure_ascii=False))
