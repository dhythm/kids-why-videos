"""おんがく（public/bgm.wav）と こうかおん（public/sfx.wav）を つくる。

つかいかた: npm run music（uv が numpy を よういする）
- じかんは src/timeline.json から とる（ばめんの ながさに しょうせつを ぴったり あわせる）
- がっきは macOS の GM おんげん（scripts/play_notes.swift）。のこりは numpy で ごうせい
- 曲は ぜんぶ オリジナル（ちょろちょろの テーマ）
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
BEAT = json.loads((ROOT / "src/beats.json").read_text())
rng = np.random.default_rng(12)


def at(i):
    return LINE[i]["start"]


def end(i):
    return LINE[i]["start"] + LINE[i]["duration"]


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
# ちょろちょろの テーマ（オリジナル・8しょうせつ・4びょうし）
THEME = [
    (0, 72, 0.5), (0.5, 76, 0.5), (1, 79, 0.5), (1.5, 76, 0.5), (2, 81, 1), (3, 79, 1), (4, 77, 0.5), (4.5, 76, 0.5), (5, 74, 0.5), (5.5, 77, 0.5), (6, 76, 2),
    (8, 69, 0.5), (8.5, 72, 0.5), (9, 77, 0.5), (9.5, 72, 0.5), (10, 81, 1), (11, 77, 1), (12, 79, 0.5), (12.5, 77, 0.5), (13, 74, 0.5), (13.5, 71, 0.5), (14, 72, 2),
    (16, 72, 0.5), (16.5, 76, 0.5), (17, 79, 0.5), (17.5, 76, 0.5), (18, 84, 1), (19, 81, 1), (20, 79, 0.5), (20.5, 77, 0.5), (21, 76, 0.5), (21.5, 74, 0.5), (22, 76, 2),
    (24, 77, 1), (25, 81, 1), (26, 79, 0.5), (26.5, 77, 0.5), (27, 74, 1), (28, 72, 1), (29, 79, 1), (30, 84, 2),
]
THEME_CH = ["C", "G7", "F", "G7", "C", "C", "F", "C"]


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


def groove(sec, ch, v=70):
    """ファゴットと ピチカートの ちょこちょこ あるき"""
    sec.bass("bassoon", ch, v + 10, (0, 2), 0, d=0.5)
    sec.offbeat("pizz", ch, v - 6)


def compose():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    # おにわ: ちょろちょろの テーマ
    a = Sec(s("garden"), e("garden"), 4)
    groove(a, THEME_CH[:4])
    a.mel("clar", THEME, 78, 0, to=16, legato=0.6)
    a.mel("glock", THEME, 44, 12, to=16)
    # とりさん: こっそり ちかづく
    b = Sec(s("bird"), at("b02"), 3)
    ch = ["Am", "Dm", "Am"]
    b.bass("bassoon", ch, 84, (0, 1, 2, 3), 0, d=0.4)
    b.mel("clar", [(0, 57, 0.5), (1, 60, 0.5), (2, 64, 0.5), (3, 63, 0.5), (4, 62, 0.5), (5, 65, 0.5), (6, 69, 0.5), (7, 68, 0.5), (8, 69, 0.5), (9, 72, 0.5), (10, 76, 0.5), (11, 75, 0.5)], 76, legato=0.7)
    # あぶなーい → ぷちん（きれる まえに ぴたっと とまる）
    cut = at("b03") + 0.05
    n = 22
    for i in range(n):
        note("strings", at("b02") + i * (cut - 0.35 - at("b02")) / n, 0.14, 57 + i * 0.75, 40 + 2.4 * i)
        if i % 2 == 0:
            note("timp", at("b02") + i * (cut - 0.35 - at("b02")) / n, 0.12, 45, 40 + 2 * i)
    gliss("glock", cut + 0.05, 103, 79, 0.6, 56)
    c = Sec(cut + 0.9, e("snap"), 1)
    c.mel("clar", [(0, 72, 0.4), (1, 68, 0.4), (2, 65, 0.4), (3, 62, 1)], 72)
    # どうして？
    d = Sec(s("title"), e("title"), 3)
    ch = ["F", "D7", "G"]
    d.chords("strings", ch, 58)
    d.arp("harp", ch, 52)
    d.mel("celesta", [(0, 77, 1), (1, 81, 1), (2, 84, 2), (4, 86, 1), (5, 84, 1), (6, 81, 2), (8, 83, 1), (9, 86, 1), (10, 91, 2)], 66)
    # しっぽの ダンス → すたこら さっさ
    m = at("d02") - 0.1
    f = Sec(s("trick"), m, 3)
    ch = ["C", "G7", "C"]
    f.bass("tuba", ch, 74, (0, 2), 0, d=0.4)
    f.offbeat("piano", ch, 64)
    f.mel("clar", [(0, 79, 0.5), (0.5, 80, 0.5), (1, 79, 0.5), (1.5, 76, 0.5), (2, 79, 0.5), (2.5, 80, 0.5), (3, 79, 1), (4, 77, 0.5), (4.5, 78, 0.5), (5, 77, 0.5), (5.5, 74, 0.5), (6, 77, 0.5), (6.5, 78, 0.5), (7, 77, 1), (8, 76, 0.5), (8.5, 79, 0.5), (9, 84, 0.5), (9.5, 79, 0.5), (10, 88, 1.5)], 84, legato=0.6)
    g = Sec(m, e("trick"), 4)
    groove(g, ["F", "G7", "C", "C"], 76)
    g.mel("flute", THEME, 80, 0, start=0, frm=8, to=16, legato=0.6)
    g.mel("flute", THEME, 80, 0, start=8, frm=16, to=24, legato=0.6)
    g.mel("glock", THEME, 52, 12, start=8, frm=16, to=24)
    # かくれんぼ: そっと
    h = Sec(s("hide"), e("hide"), 2)
    h.arp("harp", ["F", "C"], 48)
    h.chords("slow", ["F", "C"], 42)
    h.mel("celesta", [(0, 81, 1), (1, 84, 1), (2, 89, 2), (4, 88, 1), (5, 84, 1), (6, 79, 2)], 60)
    # しっぽの なか: ふしぎな かんじ
    sq = at("e03") + BEAT["squeeze"]
    k = Sec(s("inside"), at("e03"), 5)
    ch = ["Am", "F", "C", "G", "F"]
    k.arp("celesta", ch, 44, 0.5, 12, order=(0, 2, 1, 3, 2, 4, 3, 1))
    k.chords("slow", ch, 46)
    k.bass("pizz", ch, 66, (0, 2), 12)
    for i, p in enumerate((60, 63, 66, 69)):
        note("strings", at("e03") + 0.1 + i * 0.4, 0.4, p, 52)
    k2 = Sec(sq + 0.3, e("inside"), 2)
    k2.chords("strings", ["F", "C"], 60)
    k2.arp("harp", ["F", "C"], 54)
    k2.mel("flute", [(0, 77, 1), (1, 81, 1), (2, 84, 2), (4, 83, 1), (5, 79, 1), (6, 84, 2)], 72)
    # にょきにょき: まいかい ひとつ うえへ
    q = Sec(s("grow"), e("grow"), 5)
    ch = ["C", "Dm", "Em", "F", "G"]
    q.arp("harp", ch, 52)
    q.chords("strings", ch, 54)
    q.bass("bass", ch, 66, (0, 2), d=1.8)
    q.mel("celesta", [(0, 76, 1), (1, 79, 1), (2, 84, 2), (4, 77, 1), (5, 81, 1), (6, 86, 2), (8, 79, 1), (9, 83, 1), (10, 88, 2), (12, 81, 1), (13, 84, 1), (14, 89, 2), (16, 83, 1), (17, 86, 1), (18, 91, 2)], 64)
    # あたらしい しっぽ
    r = Sec(s("newtail"), e("newtail"), 4)
    groove(r, ["C", "C", "F", "C"], 62)
    r.mel("clar", THEME, 72, 0, frm=16, to=32, legato=0.65)
    # えだの うえ: ゆらゆら
    u = Sec(s("balance"), e("balance"), 6, 3)
    ch = ["F", "C", "Dm", "Am", "G7", "C"]
    u.bass("bass", ch, 70, (0,), d=0.9)
    u.offbeat("pizz", ch, 56)
    u.mel("flute", [(0, 81, 2), (2, 77, 1), (3, 79, 2), (5, 76, 1), (6, 77, 2), (8, 74, 1), (9, 76, 3), (12, 74, 1), (13, 77, 1), (14, 83, 1), (15, 84, 3)], 74)
    w = Sec(s("gentle"), e("gentle"), 2)
    w.chords("slow", ["F", "G"], 46)
    w.mel("box", [(0, 81, 1), (1, 77, 1), (2, 84, 2), (4, 83, 1), (5, 79, 1), (6, 86, 2)], 66)
    # またね
    fin = end("h02") + 0.05
    x = Sec(s("goodbye"), fin, 4)
    ch = ["C", "C", "F", "G7"]
    groove(x, ch, 72)
    x.chords("strings", ch, 56)
    x.mel("flute", THEME, 80, 0, frm=16, to=24)
    x.mel("flute", [(8, 77, 1), (9, 81, 1), (10, 84, 2), (12, 83, 1), (13, 79, 1), (14, 86, 2)], 80)
    x.mel("glock", THEME, 54, 12, frm=16, to=24)
    for p in (60, 64, 67, 72, 76, 84):
        note("strings", fin, 2.2, p, 84)
        note("horn", fin, 2.0, p - 12, 64)
    for i, p in enumerate((72, 76, 79, 84, 88, 91, 96)):
        note("glock", fin + 0.09 * i, 1.6, p, 76)
        note("celesta", fin + 0.09 * i, 1.6, p, 72)
    note("timp", fin, 1.6, 48, 92)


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


def pluck_pop():
    """ぷちん！（こわく ならない、かるい おと）"""
    t = tv(0.22)
    f = 900 * np.exp(-t * 14) + 260
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 20) + 0.5 * noise(0.22, 900, 7000) * np.exp(-t * 90)


def patter(tr, a, b, step=0.085, g=0.10, pan0=-0.5, pan1=0.5):
    """ちょろちょろ はしる あしおと"""
    n = int((b - a) / step)
    for i in range(n):
        d = 0.05
        tr.add(a + i * step, noise(d, 500, 2600) * np.exp(-tv(d) * 90), g * (1 if i % 2 else 0.7), pan0 + (pan1 - pan0) * i / max(1, n))


def chirp(f0=2300, d=0.14):
    t = tv(d)
    f = f0 + 900 * np.sin(np.pi * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2


def effects():
    s = lambda i: SHOT[i]["start"]
    tr = Track()
    twinkle = lambda t, n=7, g=0.09: [tr.add(t + i * 0.075, ting(1568 * 2 ** (i * 2 / 12), 1.0, 6), g, np.sin(i * 2.1) * 0.7) for i in range(n)]
    dur = lambda i: LINE[i]["duration"]
    a1 = at("a01")
    patter(tr, a1 - 0.9, a1 + 0.9, pan0=-0.8, pan1=0)
    patter(tr, a1 + 1.7, a1 + 2.9, pan0=0, pan1=0.3)
    tr.add(at("a02") - 0.55, boing(300, 640), 0.16, -0.3)
    # とりさん: ばさばさ → ぴょん ぴょん ぴょん
    b0 = s("bird")
    land = at("b01") + 1.3
    for i in range(7):
        tr.add(b0 + 0.1 + i * 0.24, whoosh(0.2, 250, 1500), 0.16, 0.6 - 0.12 * i)
    tr.add(land - 0.02, thump(0.4), 0.22, 0.1)
    for i in range(3):
        tr.add(land + 0.35 + i * 0.567, boing(360, 620, 0.2), 0.10, -0.1 * i)
    for k in (0, 0.17):
        tr.add(b0 + 0.35 + k, chirp(), 0.10, 0.5)
    patter(tr, at("b02") + 0.9, at("b03"), pan0=0.1, pan1=0.2)
    # ぷちん！
    cut = at("b03") + 0.05
    t = tv(0.55)
    creak = np.sin(2 * np.pi * np.cumsum(170 + 260 * (t / 0.55) ** 2) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 26 * t))) * np.sin(np.pi * t / 0.55)
    tr.add(cut - 0.6, creak, 0.07)
    tr.add(cut, pluck_pop(), 0.85)
    tr.add(cut + 0.05, whoosh(0.6, 500, 3200), 0.16)
    tr.add(cut + 0.72, boing(200, 380, 0.4), 0.2)
    for k in (0.12, 0.27):
        tr.add(cut + k, chirp(2700, 0.12), 0.11, -0.5)
    twinkle(at("c01") + BEAT["titleRows"][0], 8, 0.05)
    # しっぽの ダンス（ぴょん の たびに）
    t0, t1 = s("trick"), s("hide")
    k = int(np.ceil(t0 * 4.6 / np.pi))
    while k * np.pi / 4.6 < t1:
        tr.add(k * np.pi / 4.6, boing(250 + 60 * (k % 3), 480, 0.26), 0.11 if k * np.pi / 4.6 < at("d02") else 0.05, -0.2)
        k += 1
    patter(tr, at("d02") + 1.7, at("d02") + 4.3, pan0=0.1, pan1=0.8)
    h = s("hide")
    for i in range(3):
        tr.add(h + 0.2 + 0.13 * i, noise(0.16, 1200, 6000) * np.exp(-tv(0.16) * 20), 0.10, 0.2)
    twinkle(at("d03") + 1.9, 5, 0.07)
    # しっぽの なか
    m = at("e02") + BEAT["marks"]
    for i in range(5):
        tr.add(m + 0.12 * i, ting(1047 * 2 ** (i * 2 / 12), 0.8, 8), 0.10, (-1) ** i * 0.1 * i)
    c2 = at("e03") + 0.15
    tr.add(c2, pluck_pop(), 0.55)
    tr.add(c2 + 0.05, whoosh(0.9, 300, 2000), 0.12, 0.4)
    sq = at("e03") + BEAT["squeeze"]
    t = tv(0.5)
    tr.add(sq, np.sin(2 * np.pi * np.cumsum(420 - 240 * t / 0.5) / SR) * np.sin(np.pi * t / 0.5) ** 0.6, 0.13)
    twinkle(sq + 0.5, 6, 0.06)
    # にょき・にょき・にょき
    for i, k in enumerate(BEAT["grow"]):
        u = at("f01") + k
        t = tv(0.32)
        f = (260 + 70 * i) * (1 + 0.9 * t / 0.32)
        tr.add(u, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.32), 0.2)
        tr.add(u + 0.26, ting(1319 * 2 ** (i * 2 / 12), 0.7, 8), 0.09)
    twinkle(at("f04") + 1.5, 7, 0.07)
    g = at("g01") + dur("g01") * 0.18
    for i in range(6):
        tr.add(g + 0.35 + i * 0.13, ting(988 * 2 ** (i * 2 / 12), 0.7, 9), 0.08, -0.4)
    twinkle(at("g02") + 1.2, 4, 0.05)
    bye = at("h02") + BEAT["wave"]
    for i in range(5):
        tr.add(bye + 0.3 + i * 0.75, chirp(2300 + 200 * (i % 2)), 0.07, 0.6)
    twinkle(end("h02") + 0.3, 9, 0.07)
    # そよかぜと ことり
    n = noise(TOTAL, 150, 700) * (0.6 + 0.4 * np.sin(tv(TOTAL)[: int(TOTAL * SR)] * 0.7))
    tr.add(0, n, 0.018)
    for x in (1.0, 1.25, 38.2, 70.0, 70.2, 86.0):
        tr.add(min(x, TOTAL - 1), chirp(3100, 0.12), 0.035, -0.6)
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
