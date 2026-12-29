"""おんがく（public/bgm.wav）と こうかおん（public/sfx.wav）を つくる。

つかいかた: python3 scripts/make_music.py
- じかんは src/timeline.json から とる（ばめんの ながさに しょうせつを ぴったり あわせる）
- がっきは macOS の GM おんげん（scripts/play_notes.swift）。のこりは numpy で ごうせい
- 「おはなの テーマ」は オリジナル（フルート・ハープ・マリンバ・オルゴール）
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
THEME = [  # おはなの テーマ（8しょうせつ・4びょうし）。めが でて、のびて、ひらく ように のぼって いく
    (0, 67, .5), (.5, 72, .5), (1, 76, 1), (2, 74, .5), (2.5, 72, .5), (3, 74, 1), (4, 76, .5), (4.5, 79, .5), (5, 79, 1), (6, 76, 2),
    (8, 77, .5), (8.5, 76, .5), (9, 77, .5), (9.5, 81, .5), (10, 79, 1), (11, 76, 1), (12, 74, .5), (12.5, 76, .5), (13, 74, .5), (13.5, 71, .5), (14, 67, 2),
    (16, 67, .5), (16.5, 72, .5), (17, 76, 1), (18, 79, .5), (18.5, 81, .5), (19, 79, 1), (20, 81, .5), (20.5, 84, .5), (21, 84, 1), (22, 81, 2),
    (24, 81, .5), (24.5, 79, .5), (25, 77, .5), (25.5, 76, .5), (26, 74, 1), (27, 79, 1), (28, 76, .5), (28.5, 74, .5), (29, 72, 1), (30, 72, 2),
]
THEME_CH = ["C", "C", "F", "G", "C", "F", "Dm", "C"]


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


def niwa(sec, ch, v=70, start=0):
    """おにわの さんぽ：ピチカートの ベース ＋ マリンバの うらうち ＋ ハープ"""
    sec.bass("pizz", ch, v, (0, 2), 12, start=start, d=0.6)
    sec.offbeat("marimba", ch, v - 20, start=start)
    sec.arp("harp", ch, v - 28, 0.5, 12, start=start)


def hit(t, ch="C", v=88):
    for p in CH[ch][1]:
        note("strings", t, 0.6, p, v - 8)
        note("harp", t, 1.2, p + 12, v)
        note("celesta", t, 1.0, p + 12, v - 14)
    note("timp", t, 0.9, CH[ch][0], v - 16)


def compose():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    # おにわ
    see = at("a02") - 0.5
    gliss("harp", s("garden") + 0.2, 60, 96, 0.9, 56)
    a = Sec(s("garden") + 1.1, see, 4)
    niwa(a, THEME_CH[:4], 66)
    a.mel("flute", THEME, 68, 0, to=16)
    hit(see, "C", 78)
    b = Sec(see + 0.45, e("garden"), 1)
    niwa(b, ["G"], 64)
    b.mel("glock", [(0, 79, .5), (.5, 81, .5), (1, 83, .5), (1.5, 86, .5), (2, 91, 2)], 52)
    # タイトル
    f = Sec(s("title"), e("title"), 2)
    niwa(f, ["C", "G"], 82)
    for inst, v in (("flute", 78), ("xylo", 58)):
        f.mel(inst, [(0, 72, .5), (.5, 76, .5), (1, 79, 1), (2, 81, .5), (2.5, 79, .5), (3, 76, 1), (4, 77, .5), (4.5, 79, .5), (5, 81, .5), (5.5, 83, .5), (6, 84, 2)], v)
    # たね：オルゴール
    c = Sec(s("seed"), at("c03") - 0.5, 5)
    ch = ["F", "C", "Dm", "G", "C"]
    c.chords("slow", ch, 42)
    c.arp("box", ch, 56, 0.5, 12)
    c.mel("clar", [(q, p - 5 if p > 76 else p, d) for q, p, d in THEME if q < 16], 58)
    d = Sec(at("c03") - 0.4, e("seed"), 2)
    niwa(d, ["F", "G"], 60)
    d.mel("flute", [(0, 77, 1), (1, 81, 1), (2, 84, 2), (4, 83, 1), (5, 81, .5), (5.5, 79, .5), (6, 83, 2)], 60)
    # つちの なか：ひくい ところで もぞもぞ → うえへ
    rt, up = at("d02") + 1.6, at("d02") + 4.1
    g = Sec(s("under"), rt, 3)
    ch = ["Am", "Dm", "Am"]
    g.bass("bassoon", ch, 74, (0, 1, 2, 3), 0, d=0.4)
    g.offbeat("marimba", ch, 48, -12)
    g.mel("clar", [(0, 57, .5), (1, 60, .5), (2, 64, 1), (4, 62, .5), (5, 65, .5), (6, 69, 1), (8, 64, .5), (9, 60, .5), (10, 57, 1)], 60)
    for i in range(9):
        note("bassoon", rt + i * 0.09, 0.14, [69, 67, 64, 62, 60, 57, 55, 52, 48][i], 70)
    for i in range(14):
        note("marimba", up - 1.2 + i * 0.17, 0.2, [48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76, 79][i], 50 + 3 * i)
        note("pizz", up - 1.2 + i * 0.17, 0.2, [36, 38, 40, 43, 45, 48, 50, 52, 55, 57, 60, 62, 64, 67][i], 52 + 2 * i)
    # ぽんっ！
    po = at("e01") - 0.05
    for i in range(4):
        note("pizz", s("sprout") + 0.15 + i * (po - s("sprout") - 0.15) / 4, 0.12, 55 + i, 50 + 6 * i)
    hit(po, "C", 84)
    h = Sec(po + 0.45, e("sprout"), 3)
    niwa(h, ["C", "F", "C"], 62)
    h.mel("celesta", THEME, 66, 12, frm=16, to=28)
    # まいにち おせわ → ぐんぐん
    gu = at("f02") + 1.95
    k = Sec(s("grow"), gu - 0.1, 3)
    niwa(k, ["F", "G", "G7"], 66)
    k.mel("flute", [(0, 81, .5), (.5, 79, .5), (1, 77, .5), (1.5, 79, .5), (2, 81, 1), (3, 84, 1), (4, 83, .5), (4.5, 81, .5), (5, 79, .5), (5.5, 81, .5), (6, 83, 2), (8, 74, .5), (8.5, 77, .5), (9, 79, .5), (9.5, 83, .5), (10, 86, 2)], 64)
    for j in (0, 0.72):
        for i in range(8):
            note("xylo", gu + j + i * 0.075, 0.12, [60, 64, 67, 72, 76, 79, 84, 88][i] + (5 if j else 0), 62 + 4 * i)
    hit(gu + 1.4, "C", 82)
    note("strings", gu + 1.6, e("grow") - gu - 1.6, 67, 52)
    # つぼみ：そっと、わくわく
    m = Sec(s("bud"), e("bud"), 5)
    ch = ["Am", "F", "C", "Dm", "G7"]
    m.chords("slow", ch, 44)
    m.arp("harp", ch, 46, 0.5, 12)
    m.mel("box", [(0, 81, 1), (1, 84, 1), (2, 83, 1), (3, 81, 1), (4, 77, 1), (5, 81, 1), (6, 84, 2), (8, 79, 1), (9, 76, 1), (10, 79, 2), (12, 77, 1), (13, 81, 1), (14, 86, 2), (16, 83, 1), (17, 86, 1), (18, 89, 2)], 66)
    # ひらく：だんだん もりあがる → さいたよー！
    pa = at("h02") - 0.12
    q = Sec(s("bloom"), pa, 4)
    ch = ["F", "Fm", "C", "G7"]
    q.chords("slow", ch, 52)
    q.chords("choir", ch, 40)
    q.arp("harp", ch, 54, 0.25, 12)
    q.mel("strings", [(0, 72, 2), (2, 77, 2), (4, 77, 2), (6, 80, 2), (8, 79, 2), (10, 84, 2), (12, 83, 2), (14, 86, 1.8)], 64)
    gliss("harp", pa - 0.6, 60, 100, 0.6, 66)
    hit(pa, "C", 100)
    w = Sec(pa + 0.35, e("bloom"), 1)
    niwa(w, ["C"], 78)
    for inst in ("flute", "glock"):
        w.mel(inst, [(0, 84, .5), (.5, 88, .5), (1, 91, 1), (2, 88, .5), (2.5, 91, .5), (3, 96, 1)], 62)
    # ほしいなあ → まって！
    st = at("i02") - 0.05
    x = Sec(s("want"), st - 0.1, 3)
    x.bass("pizz", ["C", "Am", "Dm"], 66, (0, 2), 12, d=0.4)
    x.mel("clar", [(0, 76, 1), (1, 79, 1), (2, 76, 2), (4, 72, .5), (5, 74, .5), (6, 72, .5), (7, 69, .5), (8, 65, .5), (9, 66, .5), (10, 67, .5), (11, 68, .8)], 62)
    for p in (60, 63, 66, 69):
        note("pizz", st, 0.3, p, 92)
        note("xylo", st, 0.2, p + 12, 74)
    for i in range(6):
        note("xylo", st + 0.45 + i * 0.16, 0.12, 75 + (i % 2) * 3, 56)
    # もしも：しずかに
    y = Sec(s("moshimo"), e("moshimo"), 4)
    ch = ["Am", "Dm", "Fm", "C"]
    y.chords("slow", ch, 44)
    y.mel("clar", [(0, 76, 2), (2, 72, 2), (4, 77, 2), (6, 74, 2), (8, 72, 2), (10, 68, 2), (12, 67, 4)], 62)
    y.arp("box", ch, 40, 1, 0)
    # やくそく
    z = Sec(s("promise"), e("promise"), 4)
    ch = ["C", "G", "F", "C"]
    niwa(z, ch, 62)
    z.mel("flute", [(q, p, d) for q, p, d in THEME if q < 16], 62)
    # おばあちゃんと
    ya = at("l02") - 0.1
    aa = Sec(s("gift"), ya, 3)
    ch = ["F", "C", "G7"]
    aa.chords("slow", ch, 48)
    aa.arp("harp", ch, 50, 0.5, 12)
    aa.mel("horn", [(0, 69, 2), (2, 72, 2), (4, 76, 2), (6, 72, 2), (8, 74, 2), (10, 77, 2)], 58)
    hit(ya, "C", 90)
    ab = Sec(ya + 0.4, e("gift"), 1)
    niwa(ab, ["C"], 76)
    ab.mel("xylo", [(0, 84, .5), (.5, 88, .5), (1, 84, .5), (1.5, 88, .5), (2, 91, 2)], 66)
    # おさらい：ことばの ところで 1だんずつ あがる
    t0 = at("m01")
    for i, off in enumerate((-0.1, 1.6, 3.1, 4.5)):
        hit(t0 + off, ("C", "F", "G", "C")[i], 66 + 7 * i)
        nx = (1.6, 3.1, 4.5, e("recap") - t0)[i]
        r = Sec(t0 + off + 0.05, t0 + nx, 1)
        niwa(r, [("C", "F", "G", "C")[i]], 58 + 4 * i)
    # またねー！
    fin = at("n02") - 0.1
    ac = Sec(s("goodbye"), fin, 2)
    niwa(ac, ["Dm", "G7"], 72)
    ac.mel("flute", [(0, 81, .5), (.5, 79, .5), (1, 77, .5), (1.5, 76, .5), (2, 74, 1), (3, 77, 1), (4, 79, .5), (4.5, 81, .5), (5, 83, 1), (6, 86, 1.8)], 68)
    hit(fin, "C", 86)
    en = end("n02") + 0.1
    j = Sec(en, en + 1.0, 1)
    j.mel("xylo", [(0, 79, .5), (.5, 81, .5), (1, 83, .5), (1.5, 86, .5), (2, 88, 1)], 80)
    t = en + 0.75
    hit(t, "C", 96)
    for i, p in enumerate((72, 76, 79, 84, 88, 91, 96)):
        note("glock", t + 0.07 * i, 1.4, p, 70)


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

    def chirp(t, g=0.05, pan=0.5):  # ことり
        for i in range(3):
            q = tv(0.09)
            tr.add(t + i * 0.13, np.sin(2 * np.pi * np.cumsum(3000 + 1500 * np.sin(np.pi * q / 0.09)) / SR) * np.sin(np.pi * q / 0.09) ** 2, g, pan)

    def water(t0, t1, g=0.12):  # じょうろの みず
        d = t1 - t0
        tr.add(t0, noise(d, 1800, 6500) * np.minimum(1, np.minimum(tv(d), d - tv(d)) / 0.2), g * 0.5)
        for i in range(int(d * 9)):
            tr.add(t0 + i / 9 + rng.uniform(0, 0.08), plop(rng.uniform(700, 1300), 0.09), g, rng.uniform(-0.4, 0.4))

    for i, (n, o) in enumerate((("garden", 0.8), ("garden", 5.5), ("title", 0.4), ("grow", 0.5), ("promise", 0.5), ("gift", 0.4), ("goodbye", 0.5))):
        chirp(s(n) + o, 0.045, (-0.6, 0.6)[i % 2])
    see = at("a02") - 0.5
    for i in range(14):  # てくてく
        tr.add(s("garden") + 0.4 + i * (see - 2.0 - s("garden")) / 14, noise(0.1, 500, 2600) * np.exp(-tv(0.1) * 38), 0.09, 0.6 - i * 0.04)
    tr.add(see, boing(380, 760, 0.3), 0.15)
    twinkle(at("b01") + 1.4, 6, 0.07)
    # たね → ぽとん → つちを かける → みず
    twinkle(s("seed") + 0.3, 5, 0.06)
    tr.add(at("c02") + 0.6, noise(0.4, 300, 1800) * np.sin(np.pi * tv(0.4) / 0.4), 0.16)
    tr.add(at("c02") + 2.2, plop(480, 0.2), 0.5)
    for i in range(4):
        tr.add(end("c02") + 0.4 + i * 0.2, noise(0.16, 250, 1500) * np.exp(-tv(0.16) * 20), 0.2, (-0.2, 0.2)[i % 2])
    water(at("c03") + 0.2, e("seed") - 0.3)
    # ごくごく → ねっこ にょきっ → めが にょきにょき
    for i in range(12):
        tr.add(s("under") + 0.5 + i * 0.32, plop(620 + 160 * (i % 3), 0.12), 0.14, (-0.4, 0, 0.4)[i % 3])
    for i in range(3):
        tr.add(at("d01") + 2.95 + i * 0.37, plop(260, 0.2), 0.4)
    tr.add(at("d02") + 1.6, boing(420, 180, 0.6), 0.2)
    tr.add(at("d02") + 3.0, boing(200, 330, 0.4), 0.12)
    tr.add(at("d02") + 4.1, boing(260, 620, 0.9), 0.2)
    # ぽんっ！ → ぼうしが とぶ → ふたば
    po = at("e01") - 0.05
    for i in range(6):
        tr.add(po - 0.7 + i * 0.11, noise(0.1, 200, 1200) * np.exp(-tv(0.1) * 25), 0.12)
    tr.add(po, plop(720, 0.22), 0.6)
    tr.add(po, boing(320, 820, 0.4), 0.2)
    tr.add(at("e02") + 0.75, whoosh(0.7, 500, 3000), 0.12, 0.4)
    twinkle(at("e02") + 1.45, 7, 0.08)
    # まいにち みずやり → ぐんぐん
    water(s("grow") + 0.3, at("f02") - 0.1, 0.09)
    for j in (0, 0.72):
        q = tv(0.65)
        tr.add(at("f02") + 1.95 + j, np.sin(2 * np.pi * np.cumsum(200 + 420 * (q / 0.65) ** 1.4 + 90 * j) / SR) * np.sin(np.pi * q / 0.65) ** 0.7, 0.09)
        tr.add(at("f02") + 2.0 + j, whoosh(0.5, 400, 2600), 0.14)
    # つぼみ → ぎゅーっ
    tr.add(at("g01") + 4.7, boing(400, 700, 0.3), 0.13)
    tr.add(at("g02") + 0.7, whoosh(1.2, 500, 2600), 0.08)
    for i in range(5):
        tr.add(at("g02") + 2.45 + i * 0.2, boing(210 + 16 * i, 250 + 18 * i, 0.18), 0.12)
    # ひらく → さいた！
    for i, o in enumerate((1.1, 2.7, 3.5, 4.3)):
        tr.add(at("h01") + o, whoosh(0.7, 400 + 150 * i, 2600 + 400 * i), 0.11)
        twinkle(at("h01") + o + 0.1, 3 + i, 0.05)
    pa = at("h02") - 0.15
    tr.add(pa, plop(560, 0.2), 0.4)
    twinkle(pa + 0.05, 12, 0.09)
    # まって！
    tr.add(at("i01") + 2.0, boing(300, 380, 0.25), 0.08)
    tr.add(at("i02") - 0.05, boing(500, 1000, 0.35), 0.18)
    # もしも：すぽっ → しおしお
    tr.add(s("moshimo"), whoosh(0.8, 300, 1800), 0.12)
    tr.add(at("j01") + 0.75, plop(380, 0.25), 0.55)
    q = tv(2.0)
    tr.add(at("j01") + 1.8, np.sin(2 * np.pi * np.cumsum(420 - 190 * (q / 2.0) + 8 * np.sin(2 * np.pi * 5 * q)) / SR) * np.sin(np.pi * q / 2.0) ** 0.8, 0.06)
    tr.add(end("j01") + 0.25, noise(0.3, 200, 1300) * np.exp(-tv(0.3) * 14), 0.14, -0.3)
    # やくそく → くんくん
    tr.add(at("k01") + 0.2, boing(330, 440, 0.2), 0.07)
    for i in range(2):
        tr.add(at("k02") + 1.5 + i * 0.35, noise(0.2, 900, 3600) * np.sin(np.pi * tv(0.2) / 0.2) ** 2, 0.06)
    twinkle(end("k02"), 7, 0.07)
    for i in range(3):
        tr.add(at("l01") + 1.25 + i * 0.12, plop(700 + 130 * i, 0.14), 0.24, (-0.3, 0, 0.3)[i])
    twinkle(at("l02"), 9, 0.08)
    for i, o in enumerate((-0.1, 1.6, 3.1, 4.5)):
        tr.add(at("m01") + o, plop(480 + 110 * i, 0.18), 0.32, -0.6 + 0.4 * i)
    twinkle(at("m01") + 4.8, 8, 0.08)
    tr.add(at("n01") + 1.8, plop(700, 0.16), 0.2)
    twinkle(at("n02") + 0.2, 8, 0.08)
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
