"""おんがく（public/bgm.wav）と こうかおん（public/sfx.wav）を つくる。

つかいかた: python3 scripts/make_music.py
- じかんは src/timeline.json から とる（ばめんの ながさに しょうせつを ぴったり あわせる）
- がっきは macOS の GM おんげん（scripts/play_notes.swift）。のこりは numpy で ごうせい
- 「へんしんの テーマ」は オリジナル。あおむしは もっきん、さなぎは チェレスタ、ちょうちょは フルートで おなじ メロディを かなでる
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
THEME = [  # へんしんの テーマ（8しょうせつ・4びょうし）
    (0, 67, .5), (.5, 72, .5), (1, 76, 1), (2, 74, .5), (2.5, 72, .5), (3, 74, 1), (4, 76, .5), (4.5, 77, .5), (5, 81, 1), (6, 79, 2),
    (8, 77, .5), (8.5, 76, .5), (9, 74, 1), (10, 77, 1), (11, 81, 1), (12, 79, .5), (12.5, 77, .5), (13, 74, 1), (14, 71, 2),
    (16, 67, .5), (16.5, 72, .5), (17, 76, 1), (18, 79, .5), (18.5, 76, .5), (19, 79, 1), (20, 81, .5), (20.5, 83, .5), (21, 84, 1), (22, 81, 2),
    (24, 77, .5), (24.5, 81, .5), (25, 79, 1), (26, 76, .5), (26.5, 72, .5), (27, 74, 1), (28, 76, .5), (28.5, 74, .5), (29, 72, 1), (30, 72, 2),
]
THEME_CH = ["C", "F", "Dm", "G", "C", "F", "G7", "C"]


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


def walk(sec, ch, v=74, start=0):
    """もこもこ あるく: ファゴット ＋ うらの ピチカート"""
    sec.bass("bassoon", ch, v, (0, 2), 12, start=start, d=0.5)
    sec.offbeat("pizz", ch, v - 16, start=start)


def bloom(sec, ch, v=70, start=0):
    """ひろがる: ハープ ＋ ストリングス"""
    sec.arp("harp", ch, v - 18, 0.5, 12, start=start)
    sec.chords("strings", ch, v - 20, start=start)
    sec.bass("bass", ch, v, (0, 2), start=start)


def hit(t, ch="C", v=92):
    for p in CH[ch][1]:
        note("strings", t, 0.5, p, v)
        note("harp", t, 1.2, p + 12, v - 6)
    note("timp", t, 0.9, CH[ch][0], v)


def compose():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    # はたけ: もぞもぞ → みつけた！
    see = at("a02") - 0.5
    a = Sec(s("found") + 0.3, see, 3)
    walk(a, ["C", "F", "G7"], 70)
    a.mel("marimba", THEME, 74, 0, to=12, legato=0.5)
    hit(see, "C", 76)
    b = Sec(see + 0.4, e("found"), 2)
    walk(b, ["C", "G7"], 72)
    b.mel("clar", THEME, 62, 0, frm=16, to=24)
    # タイトル
    f = Sec(s("title"), e("title"), 2)
    bloom(f, ["C", "F"], 78)
    f.mel("flute", THEME, 76, 0, to=8)
    f.mel("xylo", THEME, 62, 0, to=8, legato=0.5)
    # たまご
    out = at("c02") + 1.25
    c = Sec(s("egg"), out - 0.1, 3)
    c.arp("celesta", ["F", "C", "G"], 42, 0.5, 12)
    c.chords("slow", ["F", "C", "G"], 40)
    hit(out, "C", 80)
    d = Sec(out + 0.4, e("egg"), 1)
    d.mel("glock", [(0, 79, .5), (.5, 84, .5), (1, 88, 1), (2, 86, .5), (2.5, 84, .5), (3, 88, 1)], 58)
    # もぐもぐ → どんどん おおきく（だんだん たかく なる）
    m1, m2 = at("d02") + 0.85, at("d02") + 3.0
    g = Sec(s("eat"), m1, 3)
    walk(g, ["C", "F", "G7"], 76)
    g.mel("marimba", THEME, 80, 0, to=12, legato=0.45)
    for t0, base in ((m1, 60), (m2, 65)):
        for i, p in enumerate((0, 4, 7, 12, 16, 19)):
            note("clar", t0 + i * 0.14, 0.16, base + p, 62 + 4 * i)
    h = Sec(m1 + 1.0, m2, 1)
    walk(h, ["F"], 78)
    k = Sec(m2 + 0.95, e("eat"), 1)
    walk(k, ["C"], 84)
    k.mel("horn", [(0, 72, 1), (1, 76, 1), (2, 79, 1.8)], 74)
    # いと → さいごの かわ → さなぎ
    s0, s1 = end("e03") + 0.1, at("e04") - 0.1
    j = Sec(s("sanagi"), at("e03") - 0.4, 4)
    ch = ["C", "Am", "F", "G"]
    j.bass("pizz", ch, 66, (0, 2), 12)
    j.arp("harp", ch, 40, 0.5, 12)
    j.mel("clar", THEME, 58, 0, to=16)
    l = Sec(at("e03") - 0.3, s0, 1)
    l.chords("slow", ["Dm"], 48)
    n = Sec(s0, s1, 2)  # かわを ぬぐ あいだ、ひくい おとから たかい おとへ
    n.chords("slow", ["F", "G7"], 56)
    for i in range(24):
        note("celesta", s0 + (s1 - s0) * i / 24, 0.4, [53, 57, 60, 65, 69, 72, 55, 59, 62, 67, 71, 74][i % 12] + 12 * (i // 12), 46 + i)
    hit(s1 + 0.05, "C", 84)
    o = Sec(s1 + 0.6, e("sanagi"), 2)
    bloom(o, ["C", "F"], 64)
    o.mel("celesta", THEME, 60, 0, to=8)
    # しーん
    big = at("f02") + 2.1
    p = Sec(s("still"), big - 0.1, 2)
    p.mel("celesta", [(0, 76, 2), (2, 72, 2), (4, 77, 2), (6, 74, 1.8)], 46)
    p.chords("slow", ["Am", "Dm"], 36)
    hit(big, "G7", 74)
    q = Sec(big + 0.3, e("still"), 1)
    q.chords("strings", ["G7"], 50)
    # さなぎの なか
    r1 = end("g01") + 0.4
    r = Sec(s("inside"), r1, 4)
    ch = ["F", "Em", "Dm", "G7"]
    r.arp("harp", ch, 52, 0.25, 12)
    r.chords("choir", ch, 46)
    r.mel("celesta", [(0, 81, 1), (1, 84, 1), (2, 88, 2), (4, 83, 1), (5, 79, 1), (6, 76, 2), (8, 77, 1), (9, 81, 1), (10, 86, 2), (12, 83, 1), (13, 86, 1), (14, 89, 1.8)], 54)
    hit(r1, "C", 80)
    u = Sec(r1 + 0.4, e("inside"), 1)
    u.mel("flute", [(0, 72, .5), (.5, 76, .5), (1, 79, 1), (2, 84, 1.8)], 62)
    # ひると よる
    stop = at("h02") - 1.0
    v = Sec(s("days"), stop, 3)
    for i in range(3):
        for c0, b0 in (("C", 0), ("Am", 2)):
            for pp in CH[c0][1]:
                note("slow", v.t(i * 4 + b0), 2 * v.b, pp, 48)
        v.mel("glock", [(i * 4 + x, y, .9) for x, y in ((0, 84), (1, 88), (2, 81), (3, 76))], 44)
        v.mel("pizz", [(i * 4 + x, y, .4) for x, y in ((0, 48), (1, 55), (2, 45), (3, 52))], 66)
    for i in range(10):
        note("strings", stop + i * 0.09, 0.12, 60 + i, 36 + 4 * i)
    hit(at("h02") - 0.05, "F", 72)
    w = Sec(at("h02") + 0.4, e("days"), 1)
    w.chords("strings", ["G7"], 46)
    # うか: よいしょ よいしょ → でたー！
    i2, ot = at("i02"), at("i02") + 1.63
    x = Sec(s("emerge"), i2 - 0.1, 2)
    x.bass("pizz", ["Am", "Dm"], 70, (0, 1, 2, 3), 12, d=0.4)
    for i in range(9):
        note("strings", i2 - 0.1 + i * (ot - i2) / 9, 0.16, 62 + i, 42 + 5 * i)
    hit(ot, "C", 94)
    gliss("harp", ot, 60, 96, 0.6, 60)
    y = Sec(ot + 0.5, at("i03") - 0.05, 1)
    y.mel("flute", [(0, 79, 1), (1, 84, 1.5)], 62)
    i4, i5 = at("i04"), at("i05")
    z = Sec(at("i03"), i4 - 0.1, 1)  # あれれ？
    z.mel("clar", [(0, 72, .7), (1, 71, .7), (2, 70, .7), (3, 69, 1)], 62)
    # はねが のびる: ゆっくり ふくらむ
    aa = Sec(i4, i5 - 0.05, 4)
    ch = ["F", "C", "Dm", "G7"]
    aa.chords("slow", ch, 54)
    aa.arp("harp", ch, 48, 0.5, 12)
    aa.mel("horn", [(0, 69, 2), (2, 72, 2), (4, 72, 2), (6, 76, 2), (8, 74, 2), (10, 77, 2), (12, 79, 2), (14, 83, 1.9)], 54)
    for i in range(12):
        note("strings", i5 - 1.2 + i * 0.1, 0.14, 65 + i, 34 + 5 * i)
    hit(i5, "C", 100)
    gliss("harp", i5, 60, 98, 0.8, 70)
    # ちょうちょ！ → とぶ（つづけて おおきく）
    bb = Sec(i5 + 0.5, e("fly"), 6)
    ch = ["C", "F", "G", "C", "F", "G7"]
    bloom(bb, ch, 80)
    bb.mel("flute", THEME, 80, 12, to=8)
    bb.mel("strings", THEME, 72, 0, to=8)
    bb.mel("flute", THEME, 82, 0, start=8, frm=16, to=32)
    bb.mel("strings", THEME, 74, 0, start=8, frm=16, to=32)
    # はなの みつ
    cc = Sec(s("nectar"), e("nectar"), 4)
    ch = ["F", "C", "Dm", "C"]
    cc.arp("harp", ch, 44, 0.5, 12)
    cc.bass("pizz", ch, 62, (0, 2), 12)
    cc.mel("flute", [(0, 81, 1), (1, 77, 1), (2, 84, 2), (4, 79, 1), (5, 76, 1), (6, 72, 2), (8, 74, 1), (9, 77, 1), (10, 81, 1), (11, 79, 1), (12, 76, 1), (13, 74, 1), (14, 72, 2)], 62)
    # おさらい: ひとつ でる たびに 1おん
    for d0, pp, inst in ((0, 60, "marimba"), (1.2, 64, "marimba"), (2.44, 67, "celesta"), (3.65, 72, "flute")):
        for o2 in (0, 12):
            note(inst, at("l01") + d0 - 0.05, 0.8, pp + o2, 80)
        note("pizz", at("l01") + d0 - 0.05, 0.4, pp - 12, 84)
    hit(at("l02") - 0.1, "F", 78)
    dd = Sec(at("l02") + 0.4, e("recap"), 2)
    walk(dd, ["F", "G7"], 74)
    dd.mel("xylo", THEME, 62, 0, frm=16, to=24, legato=0.5)
    # またねー！
    fin = at("m02") - 0.1
    ee = Sec(s("goodbye"), fin, 3)
    bloom(ee, ["C", "F", "G7"], 74)
    ee.mel("flute", THEME, 70, 0, to=12)
    hit(fin, "C", 88)
    en = end("m02") + 0.1
    ff = Sec(en, en + 1.0, 1)
    ff.mel("xylo", [(0, 79, .5), (.5, 81, .5), (1, 83, .5), (1.5, 86, .5), (2, 84, 1)], 88)
    t = en + 0.75
    hit(t, "C", 96)
    for i, pp in enumerate((72, 76, 79, 84, 88, 91, 96)):
        note("glock", t + 0.07 * i, 1.4, pp, 72)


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


def plop(f0=420, d=0.13):
    """ぽとっ"""
    t = tv(d)
    f = f0 * np.exp(-t * 9)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26) * np.minimum(1, t / 0.003) + 0.3 * noise(d, 200, 1400) * np.exp(-t * 50)


def crunch(d=0.11):
    """しゃくっ（はっぱを かじる）"""
    return noise(d, 1400, 7000) * np.exp(-tv(d) * 34) + 0.5 * plop(300, d)


def flutter(d, hz=6.4):
    """ぱたぱた"""
    t = tv(d)
    return noise(d, 250, 1500) * np.maximum(0, np.sin(2 * np.pi * hz * t)) ** 3 * np.sin(np.pi * t / d) ** 0.5


def rise(d, f0, f1):
    t = tv(d)
    return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (t / d) ** 1.4) / SR) * np.sin(np.pi * t / d) ** 0.7


def effects():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    tr = Track()
    twinkle = lambda t, n=7, g=0.09: [tr.add(t + i * 0.075, ting(1568 * 2 ** (i * 2 / 12), 1.0, 6), g, np.sin(i * 2.1) * 0.7) for i in range(n)]
    for i in range(8):  # もぞもぞ
        tr.add(s("found") + 0.5 + i * 0.42, plop(260 + 30 * (i % 2), 0.12), 0.16, -0.3 + i * 0.05)
    tr.add(at("a02") - 0.6, boing(330, 700, 0.3), 0.18)
    twinkle(at("b01") + 1.05, 6, 0.07)
    # たまご ゆらゆら → ぱかっ
    out = at("c02") + 1.25
    for i in range(6):
        tr.add(out - 1.7 + i * 0.24, plop(520 + 20 * i, 0.09), 0.16, (-0.2, 0.2)[i % 2])
    tr.add(out - 0.03, crunch(0.16), 0.35)
    tr.add(out, boing(420, 900, 0.32), 0.2)
    twinkle(out + 0.1, 7, 0.08)
    # もぐもぐ
    m1, m2 = at("d02") + 0.85, at("d02") + 3.0
    for t0, t1 in ((s("eat") + 0.3, end("d01")), (m1 + 1.0, m2 - 0.1), (m2 + 1.1, e("eat") - 0.2)):
        for i, t in enumerate(np.arange(t0, t1, 0.42)):
            tr.add(t, crunch(), 0.2, 0.3)
    for m in (m1, m2):  # かわが するする
        tr.add(m, whoosh(0.9, 700, 4200), 0.2, 0.1)
        tr.add(m + 0.85, boing(300, 620, 0.3), 0.2)
    # いと → ぎゅっ → かわを ぬぐ
    e1, e2 = at("e01"), at("e02")
    for i in range(5):
        tr.add(s("sanagi") + 0.2 + i * 0.35, plop(250 + 20 * i, 0.12), 0.15, 0.2)
    tr.add(e1 + 1.1, rise(max(0.6, e2 + 0.7 - e1 - 1.1), 700, 1300), 0.035)
    tr.add(e2 + 0.85, boing(500, 260, 0.25), 0.2)
    s0, s1 = end("e03") + 0.1, at("e04") - 0.1
    tr.add(s0, whoosh(s1 - s0, 500, 3400), 0.26)
    for i in range(12):
        tr.add(s0 + 0.2 + i * (s1 - s0 - 0.3) / 12, noise(0.09, 900, 4200) * np.exp(-tv(0.09) * 40), 0.14, (-0.2, 0.2)[i % 2])
    twinkle(s1, 8, 0.09)
    tr.add(s1 + 0.95, plop(300, 0.16), 0.22, -0.1)
    big = at("f02") + 2.1
    tr.add(big, rise(1.2, 220, 700), 0.09)
    twinkle(big, 7, 0.07)
    # なかみが くるくる
    g0, g1 = at("g01") + 0.6, end("g01") + 0.3
    tr.add(g0, whoosh(g1 - g0, 250, 1500), 0.16)
    for i in range(22):
        tr.add(g0 + i * (g1 - g0) / 22, plop(420 + 160 * ((i * 0.618) % 1) + 10 * i, 0.1), 0.12, np.sin(i * 1.9) * 0.6)
    twinkle(g1, 9, 0.09)
    stop = at("h02") - 1.0
    for i in range(3):
        tr.add(s("days") + (stop - s("days")) * i / 3, whoosh((stop - s("days")) / 3, 250, 1500), 0.14, (-0.4, 0.4)[i % 2])
    twinkle(at("h02") - 0.3, 6, 0.08)
    # ぴしっ → よいしょ よいしょ → でたー！
    i1, i2 = at("i01"), at("i02")
    for i in range(5):
        tr.add(s("emerge") + 0.4 + i * 0.22, plop(330, 0.09), 0.14)
    tr.add(i1 - 0.35, crunch(0.2), 0.4)
    tr.add(i2 - 0.35, crunch(0.24), 0.36)
    for t in (i2 + 0.05, i2 + 0.85):
        tr.add(t, rise(0.4, 260, 420), 0.1)
    tr.add(i2 + 1.6, boing(330, 900, 0.4), 0.28)
    twinkle(i2 + 1.7, 7, 0.08)
    i4, i5 = at("i04"), at("i05")
    tr.add(at("i03") - 0.1, boing(420, 240, 0.4), 0.14)
    tr.add(i4 + 0.3, rise(i5 - i4 - 0.3, 260, 1040), 0.05)
    tr.add(i4 + 0.3, whoosh(i5 - i4 - 0.3, 300, 1700), 0.13)
    tr.add(i5 - 0.02, whoosh(0.7, 500, 4200), 0.3)
    twinkle(i5 + 0.05, 12, 0.1)
    tr.add(s("fly") + 0.05, flutter(SHOT["fly"]["duration"] - 0.3), 0.2, 0.1)
    twinkle(at("j01"), 9, 0.08)
    tr.add(s("nectar"), flutter(0.9), 0.18, -0.2)
    k1 = at("k01") + 2.0
    tr.add(k1, rise(0.8, 420, 860), 0.08)
    for i in range(7):  # ちゅーちゅー
        tr.add(k1 + 1.2 + i * 0.3, plop(760 + 40 * (i % 2), 0.09), 0.12, 0.2)
    for i, d0 in enumerate((0, 1.2, 2.44, 3.65)):
        tr.add(at("l01") + d0 - 0.05, boing(300 + 70 * i, 620 + 90 * i, 0.28), 0.16, -0.5 + 0.33 * i)
    twinkle(at("l02"), 8, 0.08)
    tr.add(s("goodbye") + 0.1, flutter(SHOT["goodbye"]["duration"] - 1.2, 6.0), 0.11, 0.3)
    twinkle(at("m02") + 0.2, 8, 0.08)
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
