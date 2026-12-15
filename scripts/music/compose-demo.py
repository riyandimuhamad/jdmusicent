import numpy as np, wave
SR = 44100
BPM = 68
beat = 60 / BPM
rng = np.random.default_rng(7)

def midi_hz(m): return 440 * 2 ** ((m - 69) / 12)

def piano(m, dur, vel=0.6):
    """Soft felt-piano tone: few harmonics, slight inharmonicity, per-harmonic decay."""
    f = midi_hz(m)
    n = int(SR * (dur + 2.5))
    t = np.arange(n) / SR
    out = np.zeros(n)
    B = 0.0004
    for k, amp in [(1, 1.0), (2, 0.5), (3, 0.26), (4, 0.14), (5, 0.07), (6, 0.04), (7, 0.02)]:
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > SR / 2.2: break
        decay = (1.1 + 0.35 * k) * (f / 261) ** 0.35
        out += amp * np.exp(-t * decay) * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28))
    att = np.minimum(1, t / 0.006)
    rel = np.ones(n)
    off = int(SR * dur)
    rel[off:] = np.exp(-(t[off:] - dur) * 3.2)
    # felt: gentle low-pass via moving average on bright notes
    out = out * att * rel
    return out * vel * (0.9 if m > 76 else 1.0)

def pad(ms, dur, vel=0.05):
    n = int(SR * (dur + 1.5)); t = np.arange(n) / SR
    out = np.zeros(n)
    for m in ms:
        f = midi_hz(m)
        for det in (-0.12, 0.12):
            ff = f * 2 ** (det / 12)
            out += np.sin(2 * np.pi * ff * t) + 0.25 * np.sin(4 * np.pi * ff * t)
    env = np.minimum(1, t / 1.2) * np.where(t < dur, 1, np.exp(-(t - dur) * 2))
    return out * env * vel / len(ms)

# D major: progression with voicings (bass, chord tones)
D, A, Bm, G, Em, Fs = 50, 45, 47, 43, 40, 42
prog = [
    (D,  [62, 66, 69, 74]),        # D
    (45, [61, 64, 69, 73]),        # A/C# feel (A)
    (Bm, [62, 66, 71, 74]),        # Bm
    (G,  [62, 67, 71, 74]),        # G
    (Fs, [62, 66, 69, 74]),        # D/F#
    (G,  [62, 67, 71, 76]),        # Gadd
    (Em, [62, 67, 71, 74]),        # Em7
    (A,  [61, 64, 69, 76]),        # A
]
bars = prog * 2
bar_len = 4 * beat
total = len(bars) * bar_len
N = int(SR * (total + 4))
L = np.zeros(N); R = np.zeros(N)

def add(sig, start, pan=0.0):
    i = int(start * SR); j = min(N, i + len(sig))
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:j] += sig[: j - i] * l; R[i:j] += sig[: j - i] * r

# arpeggio pattern in eighths: indices into chord tones
pattern = [0, 1, 2, 3, 2, 1, 2, 1]
melody_cycle = [  # (bar, beat offset, midi, beats) — gentle melody on the second pass
    (0, 0, 78, 1.5), (0, 1.5, 76, 0.5), (0, 2, 74, 2),
    (1, 0, 76, 1.5), (1, 1.5, 73, 0.5), (1, 2, 69, 2),
    (2, 0, 74, 1), (2, 1, 76, 1), (2, 2, 78, 2),
    (3, 0, 79, 1.5), (3, 1.5, 78, 0.5), (3, 2, 76, 2),
    (4, 0, 78, 1), (4, 1, 74, 1), (4, 2, 76, 1), (4, 3, 78, 1),
    (5, 0, 79, 2), (5, 2, 83, 2),
    (6, 0, 81, 1.5), (6, 1.5, 79, 0.5), (6, 2, 78, 2),
    (7, 0, 76, 3), (7, 3, 73, 1),
]
for b, (bass, chord) in enumerate(bars):
    t0 = b * bar_len
    swing = lambda k: k * beat / 2 + (0.012 if k % 2 else 0)
    add(piano(bass - 12, bar_len * 0.95, 0.24), t0, -0.15)
    add(piano(bass, bar_len * 0.5, 0.14), t0 + 2 * beat, -0.1)
    for k, idx in enumerate(pattern):
        v = 0.17 + (0.05 if k == 0 else 0) + rng.uniform(-0.02, 0.02)
        add(piano(chord[idx], beat * 0.9, v), t0 + swing(k) + rng.uniform(0, 0.008), 0.25 if idx % 2 else -0.05)
    add(pad([bass + 12] + chord[1:3], bar_len), t0, 0)
second = len(prog) * bar_len
for (b, off, m, ln) in melody_cycle:
    add(piano(m, ln * beat, 0.34), second + b * bar_len + off * beat, 0.1)
# soft opening melody hint on first pass, sparse
for (b, off, m, ln) in melody_cycle[::3]:
    add(piano(m, ln * beat, 0.16), b * bar_len + off * beat, 0.1)

# Reverb: two decorrelated exponential noise tails, applied circularly so the file loops cleanly.
def reverb(x, seed):
    r = np.random.default_rng(seed)
    n = int(SR * 2.6); t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-t * 2.4)
    ir = np.convolve(ir, np.ones(6) / 6, mode="same")  # darker tail
    ir[0] = 0
    ir /= np.sqrt(np.sum(ir ** 2))
    L_ = int(SR * total)
    loop = x[:L_].copy()
    loop[: len(x) - L_] += x[L_:]  # wrap note tails
    F = np.fft.rfft(loop, 2 * L_); G = np.fft.rfft(ir, 2 * L_)
    y = np.fft.irfft(F * G, 2 * L_)
    wet = y[:L_] + y[L_:2 * L_]  # circular
    return loop, wet

dl, wl = reverb(L, 1); dr, wr = reverb(R, 2)
outL = dl * 0.78 + wl * 0.32
outR = dr * 0.78 + wr * 0.32
# gentle high-shelf cut (one-pole low-pass blend)
def lp(x, a=0.55):
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += a * (x[i] - s); y[i] = s
    return y
outL = 0.8 * outL + 0.2 * lp(outL, 0.7); outR = 0.8 * outR + 0.2 * lp(outR, 0.7)
peak = max(np.abs(outL).max(), np.abs(outR).max())
outL /= peak / 0.82; outR /= peak / 0.82
st = np.stack([outL, outR], 1)
pcm = (np.tanh(st * 1.1) / np.tanh(1.1) * 32767 * 0.9).astype(np.int16)
with wave.open("demo.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("seconds", total)
