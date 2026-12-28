"""おんがく（public/bgm.wav）と こうかおん（public/sfx.wav）を つくる。

つかいかた: python3 scripts/make_music.py
- じかんは src/timeline.json から とる（ばめんの ながさに しょうせつを ぴったり あわせる）
- がっきは macOS の GM おんげん（scripts/play_notes.swift）。のこりは numpy で ごうせい
- 「おしょうがつの テーマ」は オリジナル（ことと しゃくはちの ごおんかい、たいこ）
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
    "koto": (107, 0.85, -0.25),
    "shami": (106, 0.62, 0.3),
    "shaku": (77, 0.55, 0.15),
    "taiko": (116, 0.80, 0.0),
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
THEME = [  # おしょうがつの テーマ（8しょうせつ・4びょうし）。ド レ ミ ソ ラ の おとだけ
    (0, 76, 1), (1, 79, 1), (2, 81, 1.5), (3.5, 79, .5), (4, 76, 1), (5, 74, .5), (5.5, 76, .5), (6, 79, 2),
    (8, 81, 1), (9, 84, 1), (10, 81, .5), (10.5, 79, .5), (11, 76, 1), (12, 74, 1), (13, 76, .5), (13.5, 74, .5), (14, 72, 2),
    (16, 76, 1), (17, 79, 1), (18, 81, 1.5), (19.5, 84, .5), (20, 86, 1), (21, 84, .5), (21.5, 81, .5), (22, 79, 2),
    (24, 81, .5), (24.5, 84, .5), (25, 81, 1), (26, 79, .5), (26.5, 76, .5), (27, 74, 1), (28, 76, .5), (28.5, 74, .5), (29, 72, 1), (30, 72, 2),
]
THEME_CH = ["C", "C", "F", "G", "C", "Dm", "F", "C"]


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


def matsuri(sec, ch, v=78, start=0):
    """ことの アルペジオ ＋ たいこ どん・どどん ＋ しゃみせんの うらうち"""
    sec.bass("koto", ch, v, (0, 2), 12, start=start, d=1.2)
    sec.offbeat("shami", ch, v - 24, start=start)
    for i in range(len(ch)):
        for b, k in ((0, 1), (2, .7), (2.5, .55), (3, .8)):
            note("taiko", sec.t((start + i) * sec.beats + b), 0.5, 48 if b == 0 else 52, v * k)


def hit(t, ch="C", v=92):
    for p in CH[ch][1]:
        note("strings", t, 0.5, p, v)
        note("koto", t, 1.2, p + 12, v - 6)
    note("taiko", t, 0.8, 45, v)
    note("timp", t, 0.9, CH[ch][0], v)


def compose():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    # おうち: しずかな ゆきの あさ → みつけた！
    see = at("a02") - 0.55
    gliss("koto", s("gate") + 0.3, 57, 93, 0.9, 62)
    a = Sec(s("gate") + 1.2, see, 3)
    a.mel("shaku", THEME, 66, 0, to=12)
    a.arp("koto", ["C", "C", "F"], 46, 0.5, 0)
    hit(see, "C", 74)
    b = Sec(see + 0.5, e("gate"), 2)
    matsuri(b, ["C", "G"], 66)
    b.mel("glock", THEME, 52, 12, to=8)
    # タイトル
    f = Sec(s("title"), e("title"), 2)
    matsuri(f, ["C", "G"], 84)
    f.mel("koto", [(0, 76, 1), (1, 79, 1), (2, 81, 1), (3, 84, 1), (4, 86, 1), (5, 84, .5), (5.5, 81, .5), (6, 79, 2)], 86)
    f.mel("flute", [(0, 76, 1), (1, 79, 1), (2, 81, 1), (3, 84, 1), (4, 86, 1), (5, 84, .5), (5.5, 81, .5), (6, 79, 2)], 64)
    # くもの うえ
    c = Sec(s("cloud"), e("cloud"), 4)
    ch = ["F", "C", "Dm", "G"]
    c.chords("slow", ch, 48)
    c.arp("harp", ch, 46, 0.5, 12)
    c.mel("shaku", [(b, p, d) for b, p, d in THEME if b < 16], 72)
    # まち: うろうろ
    g = Sec(s("town"), e("town"), 3)
    g.bass("pizz", ["Am", "Dm", "G7"], 74, (0, 1, 2, 3), 12, d=0.5)
    g.mel("clar", [(0, 76, .5), (1, 74, .5), (2, 72, .5), (3, 69, .5), (4, 74, .5), (5, 77, .5), (6, 74, .5), (7, 69, .5), (8, 71, .5), (9, 74, .5), (10, 77, 1.5)], 64)
    # ここだよー！
    hit(at("e01") - 0.1, "C", 92)
    h = Sec(at("e01") + 0.5, at("e03") - 0.1, 3)
    matsuri(h, ["C", "F", "G"], 74)
    h.mel("flute", THEME, 64, 0, frm=16, to=28)
    hit(at("e03") - 0.1, "C", 88)
    k = Sec(at("e03") + 0.4, e("sign"), 1)
    k.mel("koto", [(0, 79, .5), (.5, 81, .5), (1, 84, .5), (1.5, 86, .5), (2, 88, 2)], 80)
    # まつ → たけ
    cut = at("f02") - 0.4
    p = Sec(s("pine"), cut, 2)
    p.chords("slow", ["F", "C"], 50)
    p.arp("koto", ["F", "C"], 56, 0.5, 0)
    p.mel("shaku", [(0, 81, 2), (2, 84, 1), (3, 81, 1), (4, 79, 2), (6, 76, 2)], 68)
    up = at("f02") + 0.6
    for i in range(14):  # ぐんぐん
        note("marimba", up + i * 0.15, 0.2, [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91][i], 58 + 3 * i)
        note("pizz", up + i * 0.15, 0.2, [48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76, 79][i], 52 + 3 * i)
    hit(up + 2.15, "C", 80)
    q = Sec(up + 2.4, e("pine"), 1)
    matsuri(q, ["G"], 66)
    q.mel("flute", [(0, 79, 1), (1, 81, .5), (1.5, 79, .5), (2, 74, 1.5)], 66)
    # わら → ねじねじ
    g3 = at("g03")
    r = Sec(s("straw"), g3 - 0.1, 4)
    ch = ["C", "Am", "F", "G"]
    r.bass("pizz", ch, 68, (0, 2), 12)
    r.arp("koto", ch, 50, 0.5, 0)
    r.mel("clar", THEME, 58, 0, to=16)
    for i in range(16):
        note("shami", g3 + i * 0.19, 0.15, [60, 64, 62, 67][i % 4] + (i // 4) * 2, 66 + 2 * i)
        if i % 2 == 0:
            note("taiko", g3 + i * 0.19, 0.3, 55, 50 + 2 * i)
    hit(g3 + 3.15, "C", 90)
    u = Sec(g3 + 3.5, e("straw"), 1)
    u.mel("koto", [(0, 84, .5), (.5, 81, .5), (1, 79, .5), (1.5, 81, .5), (2, 84, 2)], 80)
    # じんじゃ
    v = Sec(s("shrine"), e("shrine"), 3)
    ch = ["Dm", "Am", "C"]
    v.chords("slow", ch, 50)
    v.chords("choir", ch, 36)
    v.mel("shaku", [(0, 81, 2), (2, 79, 1), (3, 74, 1), (4, 76, 3), (8, 79, 1), (9, 81, 1), (10, 84, 2)], 78)
    for i in range(3):
        note("taiko", v.t(i * 4), 1.0, 43, 76)
    v.arp("koto", ch, 46, 1, 0)
    # しめかざり → もやもや → ぽよーん
    i2, hitp = at("i02"), at("i03") + 0.05
    w = Sec(s("moya"), i2 - 0.9, 2)
    matsuri(w, ["C", "F"], 62)
    w.mel("koto", THEME, 68, 0, to=8)
    x = Sec(i2 - 0.8, hitp - 0.1, 2)
    x.bass("bassoon", ["Am", "Dm"], 86, (0, 1, 2, 3), 0, d=0.4)
    x.mel("clar", [(0, 69, .5), (1, 70, .5), (2, 69, .5), (3, 68, .5), (4, 69, .5), (5, 72, .5), (6, 75, .5), (7, 76, .8)], 66)
    hit(hitp, "C", 98)
    y = Sec(hitp + 0.4, e("moya"), 2)
    matsuri(y, ["C", "G"], 76)
    y.mel("xylo", THEME, 74, 0, frm=16, to=24)
    # いらっしゃい！ → おさらい
    op = at("j02") - 0.75
    z = Sec(s("visit"), op, 2)
    ch = ["F", "G"]
    z.arp("harp", ch, 50, 0.5, 12)
    z.chords("slow", ch, 48)
    z.mel("shaku", [(0, 81, 2), (2, 84, 2), (4, 83, 1), (5, 81, 1), (6, 79, 2)], 66)
    gliss("koto", op - 0.55, 60, 96, 0.55, 66)
    hit(op + 0.05, "C", 72)  # 「としがみさま」の あたまに かさねない
    aa = Sec(end("j02"), e("recap"), 5)
    ch = ["C", "F", "G", "C", "F"]
    matsuri(aa, ch, 68)
    aa.mel("flute", THEME, 62, 0, to=20)
    # またねー！
    fin = at("l02") - 0.1
    ab = Sec(s("goodbye"), fin, 2)
    matsuri(ab, ["Dm", "G7"], 76)
    ab.mel("koto", THEME, 78, 0, frm=24, to=28)
    ab.mel("flute", [(4, 76, 1), (5, 79, 1), (6, 81, 1), (7, 83, .9)], 68)
    hit(fin, "C", 88)
    en = end("l02") + 0.1
    j = Sec(en, en + 1.0, 1)
    j.mel("koto", [(0, 79, .5), (.5, 81, .5), (1, 84, .5), (1.5, 86, .5), (2, 88, 1)], 92)
    t = en + 0.75
    hit(t, "C", 98)
    for i, p in enumerate((72, 76, 79, 84, 88, 91, 96)):
        note("glock", t + 0.07 * i, 1.4, p, 72)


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


def effects():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    tr = Track()
    twinkle = lambda t, n=7, g=0.09: [tr.add(t + i * 0.075, ting(1568 * 2 ** (i * 2 / 12), 1.0, 6), g, np.sin(i * 2.1) * 0.7) for i in range(n)]
    # ゆきの うえを さくさく あるく
    for i in range(13):
        tr.add(s("gate") + 0.35 + i * 0.36, noise(0.14, 1200, 6000) * np.exp(-tv(0.14) * 26), 0.13, 0.7 - i * 0.06)
    tr.add(at("a02") - 0.55, boing(380, 760, 0.3), 0.16)
    twinkle(at("b01") + 1.5, 6, 0.07)
    # くもに のって ふわーっ
    tr.add(s("cloud") + 0.1, whoosh(2.4, 250, 1800), 0.24, 0.3)
    twinkle(s("cloud") + 2.5, 8, 0.07)
    tr.add(at("c02") - 0.15, whoosh(0.6, 400, 2600), 0.14)
    # きょろきょろ
    for i in range(4):
        tr.add(s("town") + 0.9 + i * 1.2, boing(330 + 50 * (i % 2), 520, 0.2), 0.08, (-0.5, 0.5)[i % 2])
    # かどまつが めを さます → ここだよー！
    for i in (0, 1):
        tr.add(at("e01") - 0.5 + i * 0.07, plop(620 + 120 * i, 0.16), 0.3, (-0.6, 0.6)[i])
    for i in range(5):
        tr.add(at("e01") + i * 0.38, ting(1046 * 1.122 ** (i * 2), 1.3, 4), 0.09, (-0.5, 0.5)[i % 2])
    tr.add(at("e03") - 2.2, whoosh(2.6, 250, 1700), 0.2, 0.4)
    tr.add(at("e03") - 0.05, boing(420, 840, 0.3), 0.15)
    # さむい かぜ → たけが ぐんぐん
    tr.add(s("pine") + 0.1, whoosh(3.2, 300, 1100), 0.16, -0.3)
    up = at("f02") + 0.6
    t = tv(2.0)
    tr.add(up, np.sin(2 * np.pi * np.cumsum(180 + 420 * (t / 2.0) ** 1.5) / SR) * np.sin(np.pi * t / 2.0) ** 0.7, 0.07)
    for i in range(9):
        tr.add(up + 0.1 + i * 0.2, plop(380 + 45 * i, 0.12), 0.2, rng.uniform(-0.6, 0.6))
    # いね ぽんっ → ねじねじ
    tr.add(at("g02") - 0.1, boing(300, 620), 0.18, -0.4)
    for i in range(16):
        tr.add(at("g03") + i * 0.19, noise(0.17, 700, 3800) * np.sin(np.pi * tv(0.17) / 0.17), 0.12, (-0.3, 0.3)[i % 2])
    tr.add(at("g03") + 3.1, thump(0.4), 0.3)
    twinkle(at("g03") + 3.2, 7, 0.08)
    # すずの おと（じんじゃ）
    for k in (0.5, 0.75, 1.0, at("h01") - s("shrine") + 2.0):
        for q in range(3):
            tr.add(s("shrine") + k + q * 0.05, jingle(1.0), 0.2, 0.1 * q)
    # もやもや → ぽよーん！
    i2, hitp = at("i02"), at("i03") + 0.05
    for i in range(5):
        tr.add(i2 - 0.9 + i * 0.22, boing(130 + 12 * i, 170 + 14 * i, 0.2), 0.16, 0.7 - 0.1 * i)
    tr.add(hitp - 0.45, whoosh(0.45, 300, 2400), 0.25, 0.3)
    tr.add(hitp, boing(170, 620, 0.9), 0.5)
    tr.add(hitp + 0.02, thump(0.5), 0.35)
    tr.add(hitp + 0.22, whoosh(1.4, 300, 3000), 0.24, 0.6)
    twinkle(hitp + 0.1, 8, 0.08)
    # とを がらがらっ
    op = at("j02") - 0.75
    for i in range(9):
        tr.add(op + i * 0.045, noise(0.06, 250, 1800) * np.exp(-tv(0.06) * 40), 0.3, (-0.2, 0.2)[i % 2])
    tr.add(op + 0.4, thump(0.25), 0.12)
    twinkle(end("j02") + 0.1, 7, 0.08)
    twinkle(at("k01") + 0.7, 5, 0.07)
    twinkle(at("k02") + 0.3, 7, 0.07)
    tr.add(s("goodbye") + 1.2, boing(200, 330, 0.25), 0.1, 0.5)
    twinkle(at("l02") + 0.2, 8, 0.08)
    tr.add(e("goodbye") - 1.0, whoosh(0.9, 250, 1600), 0.10)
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
