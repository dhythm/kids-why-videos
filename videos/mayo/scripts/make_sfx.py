"""こうかおん（ぽちゃん・あわ・ピンポン など）を numpy だけで合成する。

つかいかた: python3 scripts/make_sfx.py public/sfx
<name>.wav を かきだす（mp3 への へんかんは npm run audio が ffmpeg で する）。
"""

import os
import sys
import wave

import numpy as np

SR = 44100
rng = np.random.default_rng(11)


def tvec(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def band(n: np.ndarray, lo: float, hi: float) -> np.ndarray:
    """ノイズを lo〜hi Hz だけ のこす"""
    spec = np.fft.rfft(n)
    freq = np.fft.rfftfreq(len(n), 1 / SR)
    spec[(freq < lo) | (freq > hi)] = 0
    return np.fft.irfft(spec, len(n))


def chirp(f0: float, f1: float, dur: float, decay: float) -> np.ndarray:
    t = tvec(dur)
    f = f0 + (f1 - f0) * (t / dur) ** 0.7
    env = np.exp(-t * decay) * np.minimum(1, t / 0.004)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env


def place(buf: np.ndarray, t: float, sig: np.ndarray, gain: float = 1.0) -> None:
    i = int(t * SR)
    sig = sig[: len(buf) - i]
    buf[i : i + len(sig)] += sig * gain


def bell(hz: float, dur: float) -> np.ndarray:
    t = tvec(dur)
    sig = np.sin(2 * np.pi * hz * t) + 0.35 * np.sin(2 * np.pi * hz * 2.01 * t) * np.exp(-t * 5)
    return sig * np.exp(-t * 4.5) * np.minimum(1, t / 0.003)


def plop() -> np.ndarray:
    """ぽちゃ（しずく）"""
    return chirp(260, 900, 0.16, 16)


def pop() -> np.ndarray:
    """ぽん！"""
    return chirp(520, 1300, 0.09, 30)


def splash() -> np.ndarray:
    buf = np.zeros(int(0.9 * SR))
    t = tvec(0.9)
    n = band(rng.standard_normal(len(t)), 500, 6500)
    place(buf, 0, n * np.exp(-t * 7) * np.minimum(1, t / 0.01), 0.7)
    place(buf, 0, chirp(180, 70, 0.25, 12), 0.8)
    for k in range(6):
        place(buf, 0.08 + k * 0.07 + rng.random() * 0.03, chirp(400 + rng.random() * 500, 1200 + rng.random() * 600, 0.07, 30), 0.3)
    return buf


def bubbles() -> np.ndarray:
    buf = np.zeros(int(1.8 * SR))
    for k in range(26):
        f = 300 + rng.random() * 700
        place(buf, 0.02 + k * 0.062 + rng.random() * 0.03, chirp(f, f * 2.2, 0.06, 28), 0.35 * (1 - k / 40))
    return buf


def pour() -> np.ndarray:
    t = tvec(2.2)
    n = band(rng.standard_normal(len(t)), 900, 5000)
    env = np.minimum(1, t / 0.15) * np.minimum(1, (2.2 - t) / 0.3)
    buf = n * env * 0.35
    for k in range(30):
        f = 500 + rng.random() * 900
        place(buf, 0.1 + k * 0.065, chirp(f, f * 1.8, 0.05, 35), 0.22)
    return buf


def tick() -> np.ndarray:
    t = tvec(0.08)
    return np.sin(2 * np.pi * 1150 * t) * np.exp(-t * 70) + 0.4 * np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 90)


def ding() -> np.ndarray:
    """ピンポン（せいかい）"""
    buf = np.zeros(int(1.2 * SR))
    place(buf, 0, bell(1318.5, 0.6), 0.6)
    place(buf, 0.16, bell(1046.5, 1.0), 0.6)
    return buf


def thud() -> np.ndarray:
    """こつん（そこに つく）"""
    t = tvec(0.3)
    n = band(rng.standard_normal(len(t)), 80, 600)
    return chirp(150, 55, 0.3, 14) * 0.9 + n * np.exp(-t * 40) * 0.5


def whoosh() -> np.ndarray:
    t = tvec(0.6)
    n = rng.standard_normal(len(t))
    lo = band(n, 300, 1200)
    hi = band(n, 1200, 4000)
    k = t / 0.6
    env = np.sin(np.pi * k) ** 2
    return (lo * (1 - k) + hi * k) * env * 0.6


def twinkle() -> np.ndarray:
    buf = np.zeros(int(1.4 * SR))
    for k, hz in enumerate([1568, 1976, 2349, 3136, 2637]):
        place(buf, k * 0.085, bell(hz, 0.7), 0.35)
    return buf


def wonder() -> np.ndarray:
    """ん？（ふしぎ）"""
    buf = np.zeros(int(0.9 * SR))
    place(buf, 0, bell(659.3, 0.3), 0.5)
    place(buf, 0.14, bell(784, 0.3), 0.5)
    place(buf, 0.28, bell(1046.5, 0.6), 0.5)
    return buf


def crunch() -> np.ndarray:
    buf = np.zeros(int(0.7 * SR))
    for k in range(14):
        t = tvec(0.05)
        n = band(rng.standard_normal(len(t)), 1500, 9000) * np.exp(-t * 80)
        place(buf, k * 0.03 + rng.random() * 0.02, n, 0.6 * (1 - k / 20))
    place(buf, 0, chirp(200, 80, 0.2, 18), 0.6)
    return buf


SOUNDS = {
    "plop": plop,
    "pop": pop,
    "splash": splash,
    "bubbles": bubbles,
    "pour": pour,
    "tick": tick,
    "ding": ding,
    "thud": thud,
    "whoosh": whoosh,
    "twinkle": twinkle,
    "wonder": wonder,
    "crunch": crunch,
}


def main(out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    for name, make in SOUNDS.items():
        sig = make()
        sig = np.concatenate([sig, np.zeros(int(0.05 * SR))])
        sig = sig / np.max(np.abs(sig)) * 0.8
        fade = np.minimum(1, (len(sig) - np.arange(len(sig))) / (SR * 0.03))
        data = (sig * fade * 32767).astype(np.int16)
        with wave.open(os.path.join(out_dir, f"{name}.wav"), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(data.tobytes())
    print(f"wrote {len(SOUNDS)} sounds to {out_dir}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("usage: python3 scripts/make_sfx.py <out_dir>", file=sys.stderr)
        sys.exit(1)
    try:
        main(sys.argv[1])
    except Exception as e:  # noqa: BLE001
        print(f"SFX generation failed: {e}", file=sys.stderr)
        sys.exit(1)
