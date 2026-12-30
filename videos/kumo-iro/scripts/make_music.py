"""おんがく（public/bgm.wav）と こうかおん（public/sfx.wav）を つくる。

つかいかた: python3 scripts/make_music.py
- じかんは src/timeline.json から とる（ばめんの ながさに しょうせつを ぴったり あわせる）
- がっきは macOS の GM おんげん（scripts/play_notes.swift）。のこりは numpy で ごうせい
- 「そらの テーマ」は オリジナル。しろい くもは フルート、くろい くもは ファゴット、ゆうがたは ホルンと チェロで おなじ メロディを かなでる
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
rng = np.random.default_rng(21)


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
THEME = [  # そらの テーマ（8しょうせつ・4びょうし）。ふわっと のぼって、ゆっくり おりる
    (0, 72, 1.5), (1.5, 74, .5), (2, 76, 1), (3, 79, 1), (4, 81, 1.5), (5.5, 79, .5), (6, 77, 2),
    (8, 76, 1.5), (9.5, 77, .5), (10, 79, 1), (11, 76, 1), (12, 74, 3),
    (16, 72, 1.5), (17.5, 74, .5), (18, 76, 1), (19, 79, 1), (20, 84, 1.5), (21.5, 83, .5), (22, 81, 2),
    (24, 79, 1), (25, 77, 1), (26, 76, 1), (27, 74, 1), (28, 72, 3),
]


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
    # おそらに ぷかぷか → しろ・くろ・ピンク
    a2 = at("a02")
    a = Sec(s("found") + 0.2, a2 - 0.1, 2)
    a.arp("harp", ["C", "F"], 46, 0.5, 12)
    a.chords("slow", ["C", "F"], 38)
    a.mel("flute", THEME, 62, 0, to=8)
    hit(a2, "C", 62)
    hit(a2 + 0.8, "Fm", 72)
    note("bassoon", a2 + 0.8, 0.9, 41, 78)
    hit(a2 + 2.05, "F", 70)
    gliss("harp", a2 + 2.1, 65, 93, 0.6, 50)
    b = Sec(a2 + 3.0, e("found"), 1)
    b.chords("strings", ["G7"], 46)
    # タイトル
    f = Sec(s("title"), e("title"), 2)
    bloom(f, ["C", "F"], 76)
    f.mel("flute", THEME, 76, 0, to=8)
    f.mel("glock", THEME, 44, 12, to=8)
    # くもの なかへ
    c = Sec(s("zoom"), e("zoom"), 1)
    c.chords("slow", ["Dm"], 44)
    gliss("harp", s("zoom") + 1.4, 60, 96, SHOT["zoom"]["duration"] - 1.5, 44)
    # つぶつぶ: ちいさな おとが ぽろぽろ
    many = at("c02") + 3.2
    d = Sec(s("tsubu"), many, 2)
    d.arp("celesta", ["C", "Am"], 50, 0.5, 12)
    d.bass("pizz", ["C", "Am"], 58, (0, 2), 12)
    d2 = Sec(many, e("tsubu"), 1)
    d2.arp("celesta", ["F"], 62, 0.25, 12)
    d2.chords("strings", ["F"], 48)
    # ひかりが やって くる → ぴかっ！
    go = at("d02") + 0.75
    g = Sec(s("shine"), go, 3)
    g.chords("slow", ["Dm", "Em", "F"], 44)
    g.arp("harp", ["Dm", "Em", "F"], 42, 0.5, 12)
    for i in range(10):
        note("strings", go - 1.0 + i * 0.1, 0.12, 62 + i, 34 + 5 * i)
    hit(go, "C", 84)
    h = Sec(go + 0.4, e("shine"), 2)
    h.arp("celesta", ["C", "G7"], 60, 0.25, 12)
    h.bass("pizz", ["C", "G7"], 70, (0, 1, 2, 3), 12, d=0.4)
    h.mel("xylo", THEME, 56, 0, to=8, legato=0.5)
    # まっしろ
    k = Sec(s("white"), e("white"), 4)
    ch = ["C", "F", "C", "G7"]
    bloom(k, ch, 68)
    k.mel("flute", THEME, 72, 0, to=16)
    hit(at("e02") + 1.5, "C", 64)
    # もくもく … だんだん ひくく、くらく
    f1, f2, f3, f4 = at("f01"), at("f02"), at("f03"), at("f04")
    m = Sec(s("dark"), f1 + 1.4, 1)
    m.bass("pizz", ["C"], 66, (0, 2), 12)
    m.chords("strings", ["C"], 40)
    n = Sec(f1 + 1.4, f3 - 0.1, 4)
    ch = ["Am", "F", "Dm", "Fm"]
    n.chords("slow", ch, 54, -12)
    n.bass("bassoon", ch, 78, (0, 1, 2, 3), 0, d=0.5)
    n.mel("bassoon", THEME, 66, -24, to=16)
    for i in range(6):
        note("tuba", f1 + 1.5 + i * 0.32, 0.26, 43 + i, 62 + 3 * i)
    hit(f3 - 0.05, "Fm", 84)
    hit(f4 - 0.05, "G7", 60)
    o = Sec(f4 + 0.3, e("dark"), 1)
    o.mel("clar", [(0, 67, .5), (.5, 71, .5), (1, 74, .5), (2, 71, 1)], 60)
    # くもの うえへ → まっしろ！
    g2 = at("g02")
    p = Sec(s("above"), g2 - 0.05, 3)
    ch = ["Am", "Dm", "G7"]
    p.chords("strings", ch, 48)
    p.arp("harp", ch, 46, 0.25, 0)
    for i in range(14):
        note("flute", g2 - 1.5 + i * 0.1, 0.13, 65 + i, 40 + 3 * i)
    hit(g2, "C", 94)
    gliss("harp", g2, 60, 98, 0.8, 64)
    q = Sec(g2 + 0.4, e("above"), 2)
    bloom(q, ["F", "C"], 76)
    q.mel("flute", THEME, 78, 0, frm=20, to=24)
    q.mel("strings", THEME, 66, 0, start=4, frm=24, to=28)
    # ザーザー
    pr = at("h01") + 2.75
    r = Sec(s("rain"), pr, 2)
    r.bass("pizz", ["Am", "Dm"], 64, (0, 1, 2, 3), 12, d=0.35)
    r.offbeat("clar", ["Am", "Dm"], 40)
    u = Sec(pr, e("rain"), 3)
    ch = ["F", "G7", "C"]
    u.arp("marimba", ch, 66, 0.25, 0)
    u.arp("pizz", ch, 54, 0.5, 12)
    u.chords("strings", ch, 44)
    # ゆうがた
    i1 = at("i01")
    v = Sec(s("evening"), e("evening"), 3)
    ch = ["F", "C", "Dm"]
    v.chords("slow", ch, 54)
    v.arp("harp", ch, 42, 0.5, 0)
    v.mel("horn", THEME, 62, -12, to=12)
    # ながい みち
    j2, j3 = at("j02"), at("j03")
    w = Sec(s("path"), j2 - 0.2, 2)
    ch = ["Bb", "F"]
    w.chords("slow", ch, 48)
    w.arp("celesta", ch, 44, 0.5, 12)
    x = Sec(j2 - 0.2, j3 - 0.2, 2)
    x.chords("slow", ["Dm", "G7"], 46)
    x.arp("glock", ["Dm", "G7"], 40, 0.5, 12, order=(5, 4, 3, 2, 1, 0, 1, 2))
    y = Sec(j3 - 0.2, e("path"), 2)
    y.chords("strings", ["F", "G7"], 56)
    y.arp("harp", ["F", "G7"], 52, 0.5, 0)
    y.mel("horn", [(0, 69, 2), (2, 72, 2), (4, 74, 2), (6, 77, 1.9)], 64)
    # ぽっ！ → きれーい！
    k1, k2 = at("k01"), at("k02")
    z = Sec(s("pink"), k1 - 0.1, 1)
    z.chords("slow", ["G7"], 46)
    hit(k1, "C", 82)
    aa = Sec(k1 + 0.4, k2 + 1.3, 2)
    bloom(aa, ["C", "F"], 66)
    aa.mel("horn", THEME, 64, -12, to=8)
    bb = Sec(k2 + 1.3, e("pink"), 2)
    hit(k2 + 1.3, "F", 80)
    bloom(bb, ["F", "C"], 82)
    bb.mel("strings", THEME, 80, 0, frm=20, to=24)
    bb.mel("flute", THEME, 78, 0, frm=20, to=24)
    bb.mel("strings", THEME, 76, 0, start=4, frm=24, to=28)
    # おさらい: しろ・くろ・オレンジ
    l1, l2, l3 = at("l01"), at("l02"), at("l03")
    for d0, pp, inst in ((-0.05, 72, "flute"), (0.65, 48, "bassoon"), (1.7, 65, "horn")):
        note(inst, l1 + d0, 0.7, pp, 86)
        note(inst, l1 + d0, 0.7, pp + (4 if pp != 48 else -5), 74)
        note("pizz", l1 + d0, 0.4, pp - 12 if pp > 60 else pp, 82)
    cc = Sec(l2 - 0.4, l3 - 0.4, 3)
    ch = ["F", "Dm", "G7"]
    cc.arp("harp", ch, 48, 0.5, 12)
    cc.bass("pizz", ch, 62, (0, 2), 12)
    cc.mel("clar", THEME, 58, 0, frm=4, to=16)
    hit(l3 - 0.1, "C", 74)
    dd = Sec(l3 + 0.4, e("recap"), 2)
    walk(dd, ["C", "G7"], 74)
    dd.mel("xylo", THEME, 64, 0, frm=16, to=24, legato=0.5)
    # またねー！
    fin = at("m02") - 0.1
    ee = Sec(s("goodbye"), fin, 2)
    bloom(ee, ["F", "G7"], 72)
    ee.mel("flute", THEME, 70, 0, frm=20, to=28)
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


def rise(d, f0, f1):
    t = tv(d)
    return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (t / d) ** 1.4) / SR) * np.sin(np.pi * t / d) ** 0.7


def effects():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    tr = Track()
    twinkle = lambda t, n=7, g=0.09: [tr.add(t + i * 0.075, ting(1568 * 2 ** (i * 2 / 12), 1.0, 6), g, np.sin(i * 2.1) * 0.7) for i in range(n)]
    # そよかぜ
    for i in ("found", "white", "above", "goodbye"):
        tr.add(s(i), whoosh(SHOT[i]["duration"], 180, 900), 0.10, -0.2)
    a2 = at("a02")
    for i, d0 in enumerate((0.68, 1.93)):  # いろが かわる ぽよん
        tr.add(a2 + d0, boing(300 - 90 * (i == 0), 640 - 200 * (i == 0), 0.34), 0.24, 0.3)
    v = at("b01") + 1.7
    for i in range(4):
        tr.add(v + (i + 0.6) / 1.25 - 0.1, boing(320 + 40 * i, 640 + 60 * i, 0.26), 0.12, 0.3)
    twinkle(at("b01") + 1.05, 6, 0.06)
    tr.add(s("zoom") + 1.2, whoosh(SHOT["zoom"]["duration"] - 1.0, 250, 2200), 0.3)
    # つぶが ぽこぽこ
    c2 = at("c02")
    for i in range(5):
        tr.add(s("tsubu") + 0.1 + i * 0.28, plop(520 + 70 * i, 0.14), 0.24, (-0.4, 0.4)[i % 2])
    for i in range(18):
        tr.add(c2 + 0.4 + i * 0.08, plop(640 + 260 * ((i * 0.618) % 1), 0.09), 0.10, np.sin(i * 1.9) * 0.7)
    for i in range(34):
        tr.add(c2 + 3.2 + 0.6 * ((i * 0.618) % 1), plop(600 + 420 * ((i * 0.381) % 1), 0.09), 0.10, np.sin(i * 1.9) * 0.7)
    # ひかりが ぶつかって ぴかっ
    go = at("d02") + 0.75
    tr.add(at("d01") + 1.0, rise(go - at("d01") - 1.0, 600, 1500), 0.03, -0.4)
    for i, d0 in enumerate((0.0, 1.05, 2.65)):
        tr.add(go + d0, ting(2093 * 2 ** (i * 3 / 12), 1.4, 4), 0.2, (-0.5, -0.3, 0.5)[i])
    for i in range(24):
        tr.add(go + 0.4 + i * (e("shine") - go - 0.7) / 24, ting(1760 * 2 ** ([0, 4, 7, 12, 9][i % 5] / 12), 0.7, 9), 0.045, np.sin(i * 2.3) * 0.8)
    twinkle(at("e02") + 1.5, 8, 0.08)
    # もくもく ふえる
    f1, f2, f3, f4 = at("f01"), at("f02"), at("f03"), at("f04")
    for i in range(10):
        tr.add(f1 + 1.5 + i * (f2 + 0.2 - f1 - 1.5) / 10, boing(230 - 9 * i, 400 - 16 * i, 0.3), 0.17, 0.25)
    tr.add(f2, whoosh(f3 - f2, 90, 420), 0.22)
    tr.add(f4, boing(420, 640, 0.4), 0.14, 0.3)
    # うえへ すーっ
    g2 = at("g02")
    tr.add(at("g01") + 0.7, whoosh(g2 - at("g01") - 0.4, 300, 2600), 0.3)
    twinkle(g2, 11, 0.1)
    # くっついて ザーザー
    h1 = at("h01")
    for i in range(6):
        tr.add(h1 + 1.4 + i * 0.07, plop(520 - 40 * i, 0.16), 0.24, -0.5 + 0.2 * i)
    pr = h1 + 2.75
    d = e("rain") - pr
    t = tv(d)
    tr.add(pr, noise(d, 900, 6500) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.7), 0.17)
    for i in range(60):
        tr.add(pr + 0.2 + i * (d - 0.8) / 60, plop(700 + 500 * ((i * 0.618) % 1), 0.06), 0.06, np.sin(i * 1.7) * 0.8)
    for i in range(3):  # あめあがりの しずく
        tr.add(s("evening") + 0.2 + i * 0.45, plop(760 - 60 * i, 0.12), 0.16, -0.3 + 0.3 * i)
    tr.add(at("i01") + 0.5, rise(2.8, 520, 260), 0.05, -0.4)
    # ながい みち。あおい ひかりは ころころ ちらばる
    j1, j2, j3 = at("j01"), at("j02"), at("j03")
    tr.add(j1 + 0.8, whoosh(j2 - j1, 300, 1500), 0.12, -0.3)
    for i in range(22):
        tr.add(j2 + i * (j3 - j2) / 22, ting(1175 * 2 ** ([12, 7, 9, 4, 14][i % 5] / 12), 0.6, 10), 0.06, np.sin(i * 2.6) * 0.8)
    for i in range(8):
        tr.add(j3 + 0.3 + i * 0.4, plop(330 + 25 * i, 0.16), 0.14, 0.4)
    k1, k2 = at("k01"), at("k02")
    tr.add(k1 - 0.1, boing(280, 760, 0.4), 0.3, 0.2)
    tr.add(k2 - 0.9, whoosh(1.0, 300, 2000), 0.18)
    twinkle(k2 + 1.3, 12, 0.1)
    for i, d0 in enumerate((-0.05, 0.65, 1.7)):
        tr.add(at("l01") + d0, boing((380, 190, 300)[i], (720, 340, 640)[i], 0.3), 0.2, -0.6 + 0.6 * i)
    for i in range(9):
        tr.add(at("l03") + 0.55 + (i // 3) * 0.12 + (i % 3) * 0.08, plop(560 + 60 * i, 0.12), 0.2, -0.6 + 0.6 * (i // 3))
    twinkle(at("l03") + 0.6, 8, 0.07)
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
