"""おんがく（public/bgm.wav）と こうかおん（public/sfx.wav）を つくる。

つかいかた: python3 scripts/make_music.py
- じかんは src/timeline.json から とる（ばめんの ながさに しょうせつを ぴったり あわせる）
- がっきは macOS の GM おんげん（scripts/play_notes.swift）。のこりは numpy で ごうせい
- 「カバの テーマ」は オリジナル（チューバが あるいて、しっぽは もっきんと スネア）
"""

import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
PLAN = json.loads((ROOT / "src/timeline.json").read_text())
SHOT = {s["id"]: s for s in PLAN["shots"]}
LINE = {x["id"]: x for x in PLAN["lines"]}
TOTAL = PLAN["duration"]
rng = np.random.default_rng(12)


def at(i):
    return LINE[i]["start"]


def end(i):
    return LINE[i]["start"] + LINE[i]["duration"]


def sides(n=4):
    """「みぎ、ひだり…」の ことばの はじまり（src/lib/words.ts と おなじ きまり）"""
    env, out, quiet = json.loads((ROOT / "src/envelope.json").read_text())["d02"], [], 9
    for i, v in enumerate(env):
        if v < 0.08:
            quiet += 1
        else:
            if quiet >= 2:
                out.append(i / PLAN["fps"])
            quiet = 0
    if len(out) != n:
        out = [i * LINE["d02"]["duration"] / n for i in range(n)]
    return [at("d02") + x for x in out]


# ---------- がくふ ----------
INST = {  # なまえ: (GM ばんごう, おおきさ, パン)
    "celesta": (8, 0.62, 0.2),
    "glock": (9, 0.40, 0.3),
    "box": (10, 0.75, 0.0),
    "harp": (46, 0.72, -0.35),
    "pizz": (45, 0.80, -0.15),
    "strings": (48, 0.50, -0.05),
    "slow": (49, 0.46, 0.1),
    "choir": (52, 0.36, 0.0),
    "flute": (73, 0.52, 0.15),
    "clar": (71, 0.52, -0.2),
    "bassoon": (70, 0.62, 0.2),
    "horn": (60, 0.46, -0.3),
    "xylo": (13, 0.62, 0.25),
    "marimba": (12, 0.70, -0.2),
    "trumpet": (56, 0.36, 0.25),
    "tuba": (58, 0.55, 0.1),
    "bass": (43, 0.62, 0.0),
    "timp": (47, 0.60, 0.0),
    "piano": (0, 0.42, -0.1),
}
parts = {k: [] for k in INST}
drums = []


def note(inst, t, d, p, v=80):
    parts[inst].append({"t": round(max(0, t), 4), "d": round(max(0.04, d), 4), "p": int(p), "v": int(max(1, min(127, v)))})


def drum(t, p, v=80):
    drums.append({"t": round(max(0, t), 4), "d": 0.2, "p": int(p), "v": int(max(1, min(127, v)))})


CH = {
    "C": (48, [60, 64, 67]), "Am": (45, [60, 64, 69]), "F": (41, [60, 65, 69]), "G": (43, [59, 62, 67]),
    "Dm": (38, [62, 65, 69]), "Em": (40, [59, 64, 67]), "G7": (43, [59, 62, 65]), "Fm": (41, [60, 65, 68]),
    "Ab": (44, [60, 63, 68]), "Bb": (46, [58, 62, 65]), "Cadd": (48, [62, 64, 67]), "D7": (38, [60, 62, 66]),
}
THEME = [  # カバの テーマ（8しょうせつ・4びょうし）。のっしのっし ＋ ぴょこん
    (0, 72, .5), (.5, 76, .5), (1, 79, 1), (2, 76, .5), (2.5, 79, .5), (3, 84, 1), (4, 81, .5), (4.5, 77, .5), (5, 81, 1), (6, 79, 2),
    (8, 77, .5), (8.5, 74, .5), (9, 77, 1), (10, 76, .5), (10.5, 72, .5), (11, 76, 1), (12, 74, .5), (12.5, 76, .5), (13, 78, .5), (13.5, 74, .5), (14, 79, 2),
    (16, 72, .5), (16.5, 76, .5), (17, 79, 1), (18, 76, .5), (18.5, 79, .5), (19, 84, 1), (20, 81, .5), (20.5, 77, .5), (21, 81, .5), (21.5, 84, .5), (22, 86, 2),
    (24, 84, .5), (24.5, 81, .5), (25, 77, 1), (26, 79, .5), (26.5, 76, .5), (27, 74, 1), (28, 72, 1), (29, 79, .5), (29.5, 79, .5), (30, 84, 2),
]
THEME_CH = ["C", "F", "Dm", "G", "C", "F", "Dm", "C"]


class Sec:
    """t0〜t1 を bars しょうせつに ぴったり わける"""

    def __init__(self, t0, t1, bars, beats=4):
        self.t0, self.b = t0, (t1 - t0) / (bars * beats)
        self.bars, self.beats = bars, beats

    def t(self, beat):
        return self.t0 + beat * self.b

    def mel(self, inst, notes, v=80, shift=0, start=0, frm=0, to=999, legato=0.95):
        for b, p, d in notes:
            if frm <= b < to:
                note(inst, self.t(b - frm + start), d * self.b * legato, p + shift, v + (6 if b % 4 == 0 else 0))

    def chords(self, inst, chs, v=50, shift=0, start=0):
        for i, c in enumerate(chs):
            for p in CH[c][1]:
                note(inst, self.t((start + i) * self.beats), self.beats * self.b * 1.02, p + shift, v)

    def bass(self, inst, chs, v=70, pat=(0, 2), shift=0, start=0, d=0.8):
        for i, c in enumerate(chs):
            for k, b in enumerate(pat):
                note(inst, self.t((start + i) * self.beats + b), d * self.b, CH[c][0] + shift + (7 if k % 2 else 0), v)

    def arp(self, inst, chs, v=55, step=0.5, shift=12, start=0, order=(0, 1, 2, 3, 4, 3, 2, 1)):
        for i, c in enumerate(chs):
            ns = CH[c][1] + [x + 12 for x in CH[c][1]]
            for k in range(int(self.beats / step)):
                note(inst, self.t((start + i) * self.beats + k * step), step * self.b * 2.2, ns[order[k % len(order)]] + shift, v)

    def offbeat(self, inst, chs, v=55, shift=0, start=0):
        for i, c in enumerate(chs):
            for b in range(1, self.beats, 2 if self.beats == 4 else 1):
                for p in CH[c][1]:
                    note(inst, self.t((start + i) * self.beats + b), 0.35 * self.b, p + shift, v)


def gliss(inst, t, lo, hi, dur, v=60):
    sc = [p for p in range(lo, hi + 1) if p % 12 in (0, 2, 4, 7, 9)]
    if hi < lo:
        sc = [p for p in range(hi, lo + 1) if p % 12 in (0, 2, 4, 7, 9)][::-1]
    for i, p in enumerate(sc):
        note(inst, t + dur * i / len(sc), 0.9, p, v + 25 * i / len(sc))


def walk(sec, ch, v=84, start=0):
    """チューバの のっしのっし ＋ うらの ピチカート"""
    sec.bass("tuba", ch, v, (0, 2), 0, start=start, d=0.55)
    sec.offbeat("pizz", ch, v - 22, start=start)


def roll(t0, t1, lo=60, v0=46, v1=96):
    """しっぽ ぶるぶる: もっきんと スネアの れんだ"""
    n = max(4, int((t1 - t0) * 13))
    for i in range(n):
        u, t = i / n, t0 + (t1 - t0) * i / n
        note("xylo", t, 0.09, lo + (12 if i % 2 else 19) + int(u * 5), v0 + (v1 - v0) * u)
        note("marimba", t, 0.09, lo + (0 if i % 2 else 7) + int(u * 5), v0 + (v1 - v0) * u)
        drum(t, 38, 18 + 34 * u)


def hit(t, ch="C", v=92):
    for p in CH[ch][1]:
        note("strings", t, 0.5, p, v)
        note("trumpet", t, 0.35, p + 12, v - 14)
    note("tuba", t, 0.6, CH[ch][0] - 12 if CH[ch][0] > 45 else CH[ch][0], v)
    note("timp", t, 0.9, CH[ch][0], v)
    drum(t, 49, v - 20)


def compose():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    # かわ: そろり そろり → ざばーっ
    up = at("a02") + 0.05
    a = Sec(s("river") + 0.6, up, 4)
    a.bass("bassoon", ["C", "F", "C", "G7"], 74, (0, 2), d=0.45)
    a.mel("pizz", [(1, 76, .5), (1.5, 79, .5), (3, 76, .5), (3.5, 72, .5), (5, 77, .5), (5.5, 81, .5), (7, 77, .5), (9, 76, .5), (9.5, 79, .5), (11, 84, .5), (12, 74, .5), (13, 77, .5), (14, 79, .5), (15, 83, .5)], 76)
    gliss("harp", up - 0.45, 50, 96, 0.5, 74)
    hit(up)
    b = Sec(up + 0.5, e("river"), 2)
    walk(b, ["C", "G7"], 80)
    b.mel("clar", THEME, 74, 0, to=8, legato=0.6)
    # くるり
    c = Sec(s("turn"), e("turn"), 2)
    walk(c, ["F", "G7"], 82)
    c.mel("clar", [(0, 81, .5), (.5, 77, .5), (1, 72, 1), (2, 77, .5), (2.5, 81, .5), (3, 84, 1), (4, 83, .5), (4.5, 79, .5), (5, 74, 1), (6, 77, .5), (6.5, 74, .5), (7, 71, .8)], 78, legato=0.6)
    # ぶるぶる！
    roll(at("b02") - 0.05, e("spin") - 0.45)
    d = Sec(at("b02") - 0.05, e("spin") - 0.4, 3)
    d.bass("tuba", ["C", "F", "G7"], 88, (0, 1, 2, 3), d=0.4)
    d.offbeat("pizz", ["C", "F", "G7"], 74)
    hit(e("spin") - 0.05, "G7", 84)
    # タイトル
    f = Sec(s("title") + 0.5, e("title"), 4)
    walk(f, ["C", "F", "Dm", "G"], 84)
    f.mel("flute", THEME, 80, 0, to=16, legato=0.75)
    f.mel("xylo", THEME, 66, 0, to=16, legato=0.5)
    # ゆっくり
    g = Sec(s("slow"), at("d02") - 0.1, 3)
    g.chords("slow", ["Am", "F", "G"], 48)
    g.mel("celesta", [(0, 76, 2), (2, 72, 2), (4, 77, 2), (6, 81, 2), (8, 79, 2), (10, 74, 2)], 52)
    for i, t in enumerate(sides()):
        note("marimba", t, 0.4, 72 if i % 2 == 0 else 67, 92)
        note("tuba", t, 0.35, 48 if i % 2 == 0 else 43, 80)
    h = Sec(at("d03") - 0.1, e("slow"), 3)
    walk(h, ["C", "F", "G7"], 80)
    h.mel("clar", THEME, 72, 0, to=12, legato=0.6)
    # どうして？ → ここだよー！
    cut = at("e02") - 0.45
    k = Sec(s("why"), cut, 2)
    k.bass("pizz", ["Am", "G7"], 76, (0, 2), 12)
    k.mel("clar", [(0, 81, 1), (2, 76, 1), (4, 79, 1), (6, 83, 1.5)], 66)
    hit(at("e02") - 0.1, "C", 84)
    for i in range(7):  # うんちくんが ぽこぽこ
        note("xylo", end("e02") - 0.3 + i * 0.2, 0.2, [72, 74, 76, 79, 81, 84, 88][i], 88)
    m = Sec(end("e02") + 0.2, e("why"), 4)
    walk(m, ["C", "Am", "F", "G"], 78)
    m.mel("flute", THEME, 70, 0, start=0, frm=16, to=30, legato=0.8)
    m.arp("harp", ["C", "Am", "F", "G"], 42)
    # しらない カバさん
    st, wo = at("f01") + 1.5, at("f02") - 0.05
    n = Sec(s("visitor"), wo - 0.05, 4)
    n.bass("bassoon", ["Am", "Am", "Dm", "G7"], 84, (0, 2), 0, d=0.5)
    n.offbeat("pizz", ["Am", "Am", "Dm", "G7"], 56)
    n.mel("clar", [(4, 69, .5), (4.5, 72, .5), (5, 76, 1), (6, 75, .5), (6.5, 76, 1), (8, 77, .5), (8.5, 74, .5), (9, 69, 1), (12, 71, .5), (13, 74, .5), (14, 77, .5)], 66, legato=0.6)
    hit(wo, "F", 70)
    o = Sec(wo + 0.6, e("visitor"), 2)
    walk(o, ["F", "C"], 76)
    o.mel("clar", [(0, 77, .5), (.5, 81, .5), (1, 84, 1), (2, 81, .5), (2.5, 77, .5), (3, 81, 1), (4, 79, .5), (4.5, 76, .5), (5, 72, 1), (6, 79, .5), (7, 84, .8)], 72, legato=0.6)
    # とおくの こえ
    hear, go = end("g01") + 0.15, at("g02") - 0.1
    q = Sec(s("voice"), hear, 3)
    q.chords("slow", ["F", "Em", "Dm"], 46)
    q.mel("celesta", [(0, 84, 2), (2, 81, 2), (4, 79, 2), (6, 76, 2), (8, 77, 3)], 44)
    for i in range(12):
        note("strings", hear + 0.4 + i * (go - hear - 0.4) / 12, 0.1, 62 + i, 38 + 5 * i)
    hit(go, "C", 96)
    roll(go + 0.05, e("voice") - 0.5, 64, 70, 112)
    u = Sec(go, e("voice") - 0.45, 3)
    u.bass("tuba", ["C", "F", "G7"], 92, (0, 1, 2, 3), d=0.4)
    u.mel("trumpet", THEME, 82, 0, to=12, legato=0.6)
    u.offbeat("pizz", ["C", "F", "G7"], 80)
    # おなまえ → かんばん
    v = Sec(s("name"), e("sign"), 6)
    ch = ["F", "C", "Dm", "G", "C", "C"]
    v.bass("pizz", ch, 78, (0, 2), 12)
    v.arp("celesta", ch, 44, 0.5, 12)
    v.mel("flute", [(0, 81, 1), (1, 84, 1), (2, 81, 2), (4, 79, 1), (5, 76, 1), (6, 72, 2), (8, 77, 1), (9, 81, 1), (10, 77, 2), (12, 79, 1), (13, 83, 1), (14, 86, 2), (16, 84, 1), (17, 79, 1), (18, 76, 2), (20, 72, 3)], 68)
    # みずの なか
    x = Sec(s("fish"), e("fish"), 4)
    ch = ["F", "Am", "Dm", "G"]
    x.arp("harp", ch, 58, 0.5, 12)
    x.chords("choir", ch, 50)
    x.mel("marimba", [(0, 77, 1), (1, 81, 1), (2, 84, 2), (4, 83, 1), (5, 81, 1), (6, 76, 2), (8, 77, 1), (9, 74, 1), (10, 81, 2), (12, 79, 1), (13, 74, 1), (14, 71, 2)], 76)
    x.bass("bass", ch, 60, (0,), d=3.6)
    # トイレ
    go = at("j02") - 0.05
    y = Sec(s("toilet"), go - 0.6, 3)
    y.bass("bassoon", ["C", "F", "G7"], 80, (0, 2), d=0.45)
    y.offbeat("pizz", ["C", "F", "G7"], 60)
    y.mel("clar", [(4, 72, .5), (4.5, 74, .5), (5, 77, 1), (8, 74, .5), (8.5, 77, .5), (9, 83, 1)], 64, legato=0.6)
    for i in range(6):
        note("strings", go - 0.6 + i * 0.1, 0.1, 67 + i, 44 + 9 * i)
    hit(go, "C", 92)
    roll(go + 0.05, e("toilet") - 0.9, 62, 60, 104)
    z = Sec(go, e("toilet") - 0.85, 3)
    z.bass("tuba", ["C", "F", "G7"], 90, (0, 1, 2, 3), d=0.4)
    z.offbeat("pizz", ["C", "F", "G7"], 78)
    # またね
    fin = at("k02") - 0.1
    r = Sec(s("goodbye"), fin, 4)
    ch = ["C", "F", "Dm", "G7"]
    walk(r, ch, 84)
    r.mel("flute", THEME, 78, 0, to=14, legato=0.8)
    r.mel("strings", THEME, 66, 0, to=14)
    r.arp("harp", ch, 44)
    en = end("k02") + 0.1
    hit(fin, "C", 84)
    j = Sec(en, en + 1.0, 1)
    j.mel("xylo", [(0, 79, .5), (.5, 81, .5), (1, 83, .5), (1.5, 86, .5), (2, 84, 1)], 92)
    t = en + 0.75
    hit(t, "C", 96)
    for i, p in enumerate((72, 76, 79, 84, 88, 91, 96)):
        note("glock", t + 0.07 * i, 1.4, p, 76)


# ---------- こうかおん ----------
def tv(d):
    return np.arange(int(d * SR)) / SR


def noise(d, lo, hi):
    n = int(d * SR)
    spec = np.fft.rfft(rng.standard_normal(n))
    fr = np.fft.rfftfreq(n, 1 / SR)
    spec *= 1 / (1 + (lo / np.maximum(fr, 1)) ** 4) * 1 / (1 + (fr / hi) ** 4)
    x = np.fft.irfft(spec, n)
    return x / (np.abs(x).max() + 1e-9)


class Track:
    def __init__(self):
        self.b = np.zeros((int((TOTAL + 1) * SR), 2))

    def add(self, t, x, g=1.0, pan=0.0):
        i = max(0, int(t * SR))
        x = x[: max(0, len(self.b) - i)]
        self.b[i : i + len(x), 0] += x * g * np.cos((pan + 1) * np.pi / 4)
        self.b[i : i + len(x), 1] += x * g * np.sin((pan + 1) * np.pi / 4)


def ting(f, d=1.2, k=5):
    t = tv(d)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)) * np.exp(-t * k) * np.minimum(1, t / 0.002)


def whoosh(d, lo=300, hi=2600):
    t = tv(d) / d
    return noise(d, lo, hi) * np.sin(np.pi * t) ** 2


def boing(f0=240, f1=520, d=0.34):
    t = tv(d)
    f = f0 + (f1 - f0) * (0.5 - 0.5 * np.cos(2 * np.pi * 9 * t)) * np.exp(-t * 4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * np.minimum(1, t / 0.006)


def thump(d=0.7):
    t = tv(d)
    f = 60 + 90 * np.exp(-t * 22)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) + 0.55 * noise(d, 200, 1500) * np.exp(-t * 11)


def jingle(v=1.0):
    t = tv(0.32)
    x = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) * rng.uniform(0.6, 1) for f in (5200, 6130, 7040, 7900, 8850, 9700))
    return v * x / 6 * np.exp(-t * 17) * np.minimum(1, t / 0.004)


def plop(f0=420, d=0.13):
    """ぽとっ"""
    t = tv(d)
    f = f0 * np.exp(-t * 9)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26) * np.minimum(1, t / 0.003) + 0.3 * noise(d, 200, 1400) * np.exp(-t * 50)


def splat(d=0.32):
    """べちゃっ"""
    t = tv(d)
    return noise(d, 180, 2600) * np.exp(-t * 15) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t)) + 0.8 * plop(260, d)


def flutter(d, hz=10.6):
    """しっぽが かぜを きる おと"""
    t = tv(d)
    n = noise(d, 250, 1900)[: len(t)]
    return n * (0.5 + 0.5 * np.sin(2 * np.pi * hz * t)) ** 2 * np.minimum(1, t / 0.12) * np.minimum(1, (d - t) / 0.25)


def honk(d=1.1, f0=112):
    """とおくの カバの「ブオー」"""
    t = tv(d)
    f = f0 * (1 + 0.22 * np.sin(np.pi * t / d)) * (1 + 0.015 * np.sin(2 * np.pi * 27 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(ph * k) / k**0.85 * np.exp(-(((k * f0 - 420) / 420) ** 2)) for k in range(1, 14))
    return x / np.abs(x).max() * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.35)


def effects():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    tr = Track()
    twinkle = lambda t, n=7, g=0.09: [tr.add(t + i * 0.075, ting(1568 * 2 ** (i * 2 / 12), 1.0, 6), g, np.sin(i * 2.1) * 0.7) for i in range(n)]

    def spray(t0, t1, g=1.0, n=9):
        tr.add(t0, flutter(t1 - t0), 0.30 * g)
        for k in range(int((t1 - t0) * n)):
            tr.add(t0 + 0.35 + k / n + rng.uniform(0, 0.08), plop(rng.uniform(300, 620)), rng.uniform(0.10, 0.22) * g, rng.uniform(-0.8, 0.8))

    # かわ
    up = at("a02") + 0.05
    for i in range(6):
        tr.add(0.9 + i * 0.75, plop(700 + 80 * (i % 3), 0.1), 0.06, -0.3 + 0.1 * i)
    for k in range(4):
        tr.add(1.2 + k * 0.3, boing(420, 760, 0.18), 0.06, (-0.4, 0.4)[k % 2])
    tr.add(up - 0.05, whoosh(1.5, 300, 6000), 0.42)
    tr.add(up + 0.1, thump(0.8), 0.4)
    for i in range(22):
        tr.add(up + 0.55 + rng.uniform(0, 1.3), plop(rng.uniform(600, 1300), 0.09), rng.uniform(0.04, 0.12), rng.uniform(-0.8, 0.8))
    # のっしのっし
    for t0, t1, n in ((at("b01") + 0.35, end("b01") - 0.2, 6), (s("visitor"), at("f01") + 1.5, 6), (at("g02") - 0.85, at("g02") - 0.15, 4), (end("k01") - 1.3, at("k02") - 0.15, 5)):
        for i in range(n):
            tr.add(t0 + (t1 - t0) * (i + 0.5) / n, thump(0.35), 0.26, 0.2 * (-1) ** i)
    # ぶるぶる
    spray(at("b02") - 0.05, e("spin") - 0.6)
    for d in (0.75, 1.15, 1.6, 2.0, 2.45, 2.9, 3.2):  # レンズに べちゃ（KabaVideo の SPLATS）
        tr.add(s("spin") + d * SHOT["spin"]["duration"] / 5.25, splat(), 0.36, rng.uniform(-0.6, 0.6))
    tr.add(e("spin") - 0.3, splat(0.5), 0.6)
    tr.add(e("spin") + 0.08, whoosh(0.6, 200, 1200), 0.14)
    spray(s("title") + 0.5, e("title") - 0.2, 0.35, 4)
    # ゆっくり
    for i, t in enumerate(sides()):
        tr.add(t - 0.05, whoosh(0.42, 250, 1500), 0.22, (0.6, -0.6)[i % 2])
    tr.add(at("d03") + 0.1, boing(300, 620), 0.13, 0.5)
    t, i = at("d03") + 0.2, 0
    while t < e("slow") - 0.3:
        tr.add(t, whoosh(0.3, 300, 1700), 0.15, (0.4, -0.4)[i % 2])
        t += 1 / 3.0
        i += 1
    for i in range(14):
        tr.add(at("d03") + 1.6 + i * 0.27, plop(rng.uniform(320, 560)), 0.13, rng.uniform(-0.7, 0.7))
    # うんちくん
    for i in range(7):
        tr.add(end("e02") - 0.3 + i * 0.2, plop(520 + 60 * i, 0.16), 0.26, (-0.6, 0.6, -0.8, 0.8, 0, -0.5, 0.5)[i])
    twinkle(at("e03") + 0.9, 7, 0.07)
    # くんくん
    for i in range(6):
        tr.add(at("f01") + 2.0 + i * 0.26, noise(0.12, 900, 4200) * np.sin(np.pi * tv(0.12) / 0.12), 0.07, 0.1)
    tr.add(at("f02") - 0.05, boing(260, 720, 0.4), 0.2, 0.3)
    # ブオー！
    hear = end("g01") + 0.15
    tr.add(hear - 0.05, honk(), 0.30, -0.75)
    tr.add(hear + 0.4, boing(400, 860, 0.25), 0.13)
    spray(at("g02") - 0.1, e("voice") - 0.7, 1.35, 16)
    # おなまえ ぺた
    for k in (0.9, 1.4):
        tr.add(at("h01") + k, plop(760, 0.12), 0.24, -0.4 + (k - 0.9) * 1.6)
    tr.add(at("h02") + 0.4, plop(420, 0.2), 0.3)
    tr.add(at("h02") + 1.0, boing(240, 560), 0.22, 0.4)
    # みずの なか
    for i in range(34):
        t = s("fish") + 0.2 + i * (e("fish") - s("fish") - 0.5) / 34
        d = 0.09
        f = np.linspace(380, 900, len(tv(d))) * rng.uniform(0.7, 1.4)
        tr.add(t + rng.uniform(0, 0.1), np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tv(d) / d), rng.uniform(0.03, 0.09), rng.uniform(-0.8, 0.8))
    for i in range(8):
        tr.add(at("i01") + 1.9 + i * 0.36, plop(900, 0.07), 0.12, rng.uniform(-0.5, 0.5))
    # トイレ
    go = at("j02") - 0.05
    for i in range(6):
        tr.add(go - 0.95 + i * 0.13, boing(180 + 22 * i, 230 + 24 * i, 0.12), 0.10)
    spray(go, e("toilet") - 0.9, 1.1, 10)
    for i in range(16):
        tr.add(go + 0.35 + i * (e("toilet") - 0.9 - go) / 16, splat(), 0.24, rng.uniform(-0.8, 0.8))
    twinkle(at("k01") + 1.0, 6, 0.06)
    tr.add(e("goodbye") - 1.0, whoosh(0.9, 250, 1600), 0.10)
    # かわべの かぜ
    for a, b in (("river", "name"), ("goodbye", None)):
        d = (s(b) if b else TOTAL) - s(a)
        wv = noise(d, 120, 520) * (0.6 + 0.4 * np.sin(tv(d)[: int(d * SR)] * 0.9)) * np.minimum(1, tv(d) / 1.0) * np.minimum(1, (d - tv(d)) / 1.0)
        tr.add(s(a), wv, 0.03)
    return tr.b[: int(TOTAL * SR)]


def reverb(x, sec=2.0, wet=0.2):
    t = tv(sec)
    out = x.copy()
    size = 1 << int(np.ceil(np.log2(len(x) + len(t))))
    for c in range(2):
        ir = rng.standard_normal(len(t)) * np.exp(-t * 3.4) * np.minimum(1, t / 0.012)
        ir /= np.sqrt((ir**2).sum())
        out[:, c] += wet * np.fft.irfft(np.fft.rfft(x[:, c], size) * np.fft.rfft(ir, size), size)[: len(x)]
    return out


def save(path, x, peak=0.89):
    x = x * (peak / max(1e-9, np.abs(x).max()))
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def main():
    compose()
    song = {"seconds": TOTAL, "parts": [{"program": INST[k][0], "drum": False, "gain": INST[k][1], "pan": INST[k][2], "notes": v} for k, v in parts.items() if v]}
    song["parts"].append({"program": 0, "drum": True, "gain": 0.4, "pan": 0.0, "notes": drums})
    with tempfile.TemporaryDirectory() as d:
        (Path(d) / "n.json").write_text(json.dumps(song))
        subprocess.run(["swift", str(ROOT / "scripts/play_notes.swift"), f"{d}/n.json", f"{d}/o.wav"], check=True)
        with wave.open(f"{d}/o.wav") as w:
            x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2) / 32768
    x = reverb(x, 2.0, 0.22)
    n = len(x)
    x *= np.minimum(1, np.arange(n) / (0.3 * SR))[:, None] * np.minimum(1, (n - np.arange(n)) / (0.8 * SR))[:, None]
    x = np.tanh(x / np.percentile(np.abs(x), 99.7) * 0.8)
    save(ROOT / "public/bgm.wav", x)
    save(ROOT / "public/sfx.wav", reverb(effects(), 1.4, 0.16), 0.8)
    print(f"wrote bgm.wav / sfx.wav ({n / SR:.1f}s)")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001
        print(f"make_music failed: {e}", file=sys.stderr)
        sys.exit(1)
