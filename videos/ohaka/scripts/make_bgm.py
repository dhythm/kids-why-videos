"""こども向け BGM を numpy だけで合成する（しずかで あたたかい オルゴール）。

つかいかた: python3 scripts/make_bgm.py public/bgm.wav

曲の構成（秒）は動画のシーンに合わせている（シーンの はじまり = src/lib/durations.ts から計算）:
  0     - 15.3  あたたか（おかあさんと おでかけ → おはかって なあに？）
  15.3  - 52.3  しずか（いきものは いつか しぬ・おはかは だいじな ひとの ばしょ）
  52.3  - 69.0  あたたか（おまいり）
  69.0  - 79.3  しずか（こころの なかで おはなし）
  79.3  - 107.7 あたたか（おもいでは きえない・おぼん と おひがん）
  107.7 - 121.0 あたたか（ふりかえり・またね）＋ おわりの わおん
ドラムは つかわない。テンポは ゆっくり（72）。
"""

import sys
import wave

import numpy as np

SR = 44100
BPM = 72
BEAT = 60 / BPM
BAR = BEAT * 4
TOTAL = 121.0

rng = np.random.default_rng(11)


def midi_hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


class Track:
    def __init__(self, seconds: float):
        self.buf = np.zeros((int(seconds * SR) + SR * 4, 2))

    def add(self, t: float, sig: np.ndarray, gain: float = 1.0, pan: float = 0.0) -> None:
        i = int(t * SR)
        if i < 0 or i >= len(self.buf):
            return
        sig = sig[: len(self.buf) - i]
        left = np.cos((pan + 1) * np.pi / 4)
        right = np.sin((pan + 1) * np.pi / 4)
        self.buf[i : i + len(sig), 0] += sig * gain * left
        self.buf[i : i + len(sig), 1] += sig * gain * right


def tvec(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


# ---------- がっき ----------
def marimba(m: float, dur: float = 0.6) -> np.ndarray:
    t = tvec(dur + 0.4)
    f = midi_hz(m)
    env = np.exp(-t * 6)
    sig = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 25)
    attack = np.minimum(1, t / 0.003)
    return sig * env * attack


def bell(m: float, dur: float = 1.5) -> np.ndarray:
    t = tvec(dur + 1.0)
    f = midi_hz(m)
    env = np.exp(-t * 2.2)
    sig = (
        np.sin(2 * np.pi * f * t)
        + 0.4 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 3)
        + 0.2 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6)
    )
    return sig * env * np.minimum(1, t / 0.002)


def bass(m: float, dur: float) -> np.ndarray:
    t = tvec(dur)
    f = midi_hz(m)
    env = np.exp(-t * 3) * np.minimum(1, t / 0.005) * np.minimum(1, (dur - t) / 0.03)
    sig = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2 * t)
    return np.tanh(sig * 1.5) * env


def pad(ms: list[float], dur: float, bright: float = 0.4) -> np.ndarray:
    t = tvec(dur)
    out = np.zeros_like(t)
    for m in ms:
        for det in (-0.08, 0.0, 0.08):
            f = midi_hz(m + det)
            for h in range(1, 6):
                out += (bright ** (h - 1)) / h * np.sin(2 * np.pi * f * h * t + rng.random() * 6)
    att = min(0.8, dur / 3)
    env = np.minimum(1, t / att) * np.minimum(1, (dur - t) / att)
    return out * env / (len(ms) * 3)


# ---------- がくふ ----------
C5, D5, E5, F5, G5, A5, B5, C6, D6 = 72, 74, 76, 77, 79, 81, 83, 84, 86
CHORDS = [  # Fmaj7 → C/E → Dm7 → Gsus4 → C（やさしい しんこう）
    (41, [65, 69, 72, 76]),
    (40, [64, 67, 72, 76]),
    (38, [62, 65, 69, 72]),
    (43, [62, 65, 67, 72]),
]
MELODY = [  # 4しょうせつ（はく, おと, ながさ）
    (0, A5, 1), (1, G5, 1), (2, F5, 1), (3, E5, 1),
    (4, G5, 1.5), (5.5, E5, 0.5), (6, C5, 2),
    (8, D5, 1), (9, F5, 1), (10, A5, 1), (11, C6, 1),
    (12, B5, 1.5), (13.5, A5, 0.5), (14, G5, 2),
]


def warm(tr: Track, t0: float, t1: float, melody: bool = True) -> None:
    """あたたか: パッド + ベース + オルゴールの メロディ"""
    bar = 0
    while t0 + bar * BAR < t1 - 0.5:
        tb = t0 + bar * BAR
        root, chord = CHORDS[bar % 4]
        length = min(BAR, t1 - tb)
        tr.add(tb, pad(chord, length + 0.8, bright=0.3), 0.12)
        tr.add(tb, bass(root, length * 0.95), 0.16)
        for k in range(4):
            tt = tb + k * BEAT
            if tt < t1:
                tr.add(tt, marimba(chord[k % len(chord)], 0.8), 0.07, pan=(-0.4 if k % 2 else 0.4))
        if melody:
            for beat, m, d in MELODY:
                bt = beat - (bar % 4) * 4
                if 0 <= bt < 4:
                    tt = tb + bt * BEAT
                    if tt < t1 - 0.3:
                        tr.add(tt, bell(m, d * BEAT + 0.6), 0.13)
        bar += 1


def quiet(tr: Track, t0: float, t1: float) -> None:
    """しずか: パッドと、ゆっくりの オルゴールの アルペジオだけ"""
    bar = 0
    while t0 + bar * BAR < t1 - 0.5:
        tb = t0 + bar * BAR
        root, chord = CHORDS[bar % 4]
        length = min(BAR, t1 - tb)
        tr.add(tb, pad(chord, length + 0.8, bright=0.25), 0.11)
        tr.add(tb, bass(root, length * 0.9), 0.1)
        notes = [c + 12 for c in chord]
        for k, idx in enumerate([0, 2, 1, 3]):
            tt = tb + k * BEAT
            if tt < t1:
                tr.add(tt, bell(notes[idx], 1.6), 0.05, pan=(-0.5 if k % 2 else 0.5))
        bar += 1


def reverb(x: np.ndarray, seconds: float = 2.2, wet: float = 0.22) -> np.ndarray:
    t = tvec(seconds)
    out = np.zeros_like(x)
    for ch in range(2):
        ir = rng.standard_normal(len(t)) * np.exp(-t * 3.2)
        ir /= np.sqrt((ir**2).sum())
        n = len(x) + len(ir)
        size = 1 << (n - 1).bit_length()
        y = np.fft.irfft(np.fft.rfft(x[:, ch], size) * np.fft.rfft(ir, size), size)[: len(x)]
        out[:, ch] = x[:, ch] + wet * y
    return out


def main(path: str) -> None:
    tr = Track(TOTAL)
    warm(tr, 0.0, 15.3)
    quiet(tr, 15.3, 52.3)
    warm(tr, 52.3, 69.0)
    quiet(tr, 69.0, 79.3)
    warm(tr, 79.3, 107.7)
    warm(tr, 107.7, 117.5)
    # おわりの わおん（C）
    tr.add(117.5, pad([60, 64, 67, 72], 3.5, bright=0.4), 0.14)
    tr.add(117.5, bell(84, 3.0), 0.12)
    tr.add(117.5, bass(36, 3.0), 0.2)

    mix = reverb(tr.buf[: int(TOTAL * SR)], seconds=2.8, wet=0.3)
    # フェードイン・アウト
    n = len(mix)
    fade_in = np.minimum(1, np.arange(n) / (SR * 1.5))
    fade_out = np.minimum(1, (n - np.arange(n)) / (SR * 2.5))
    mix *= (fade_in * fade_out)[:, None]
    mix = np.tanh(mix * 1.1)
    mix *= 0.85 / np.max(np.abs(mix))

    data = (mix * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print(f"wrote {path} ({n / SR:.1f}s)")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("usage: python3 scripts/make_bgm.py <out.wav>", file=sys.stderr)
        sys.exit(1)
    try:
        main(sys.argv[1])
    except Exception as e:  # noqa: BLE001
        print(f"BGM generation failed: {e}", file=sys.stderr)
        sys.exit(1)
