"""おんがく（public/bgm.wav）と こうかおん（public/sfx.wav）を つくる。

つかいかた: python3 scripts/make_music.py
- じかんは src/timeline.json から とる（ばめんの ながさに しょうせつを ぴったり あわせる）
- がっきは macOS の GM おんげん（scripts/play_notes.swift）。のこりは numpy で ごうせい
- 「まめの テーマ」は オリジナル（ピチカート・マリンバ・クラリネットの はずむ きょく）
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
THEME = [  # まめの テーマ（8しょうせつ・4びょうし）。ころころ はずむ
    (0, 72, .5), (.5, 76, .5), (1, 79, 1), (2, 76, .5), (2.5, 79, .5), (3, 84, 1), (4, 83, .5), (4.5, 81, .5), (5, 79, 1), (6, 76, 1.5),
    (8, 77, .5), (8.5, 81, .5), (9, 84, 1), (10, 81, .5), (10.5, 77, .5), (11, 81, 1), (12, 79, .5), (12.5, 77, .5), (13, 76, .5), (13.5, 74, .5), (14, 79, 1.5),
    (16, 72, .5), (16.5, 76, .5), (17, 79, 1), (18, 76, .5), (18.5, 79, .5), (19, 88, 1), (20, 86, .5), (20.5, 84, .5), (21, 81, 1), (22, 84, 1.5),
    (24, 81, .5), (24.5, 84, .5), (25, 81, .5), (25.5, 77, .5), (26, 79, 1), (27, 76, 1), (28, 74, .5), (28.5, 76, .5), (29, 77, .5), (29.5, 71, .5), (30, 72, 2),
]
THEME_CH = ["C", "Am", "F", "G", "C", "F", "F", "C"]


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


def hop(sec, ch, v=74, start=0, perc=True):
    """ピチカートの ベース ＋ マリンバの うらうち ＋ シェイカー"""
    sec.bass("pizz", ch, v, (0, 2), 0, start=start, d=0.6)
    sec.offbeat("marimba", ch, v - 22, start=start)
    if perc:
        for i in range(len(ch)):
            for b in range(8):
                drum(sec.t((start + i) * sec.beats + b / 2), 82, v * (0.62 if b % 2 else 0.42))


def hit(t, ch="C", v=92):
    for p in CH[ch][1]:
        note("strings", t, 0.5, p, v)
        note("xylo", t, 0.4, p + 12, v - 10)
    note("timp", t, 0.9, CH[ch][0], v - 8)


def bars(t0, t1, beat=0.5):
    """1ぱくが だいたい beat びょうに なる しょうせつの かず"""
    return max(1, round((t1 - t0) / (4 * beat)))


def loop(t0, t1, inst, v, frm=0, vol=70, slow=False, shift=0):
    """テーマを frm しょうせつめ から、t0〜t1 に ぴったり"""
    n = bars(t0, t1, 0.62 if slow else 0.5)
    sec = Sec(t0, t1, n)
    chs = [THEME_CH[(frm + i) % 8] for i in range(n)]
    if slow:
        sec.chords("slow", chs, vol - 20)
        sec.arp("harp", chs, vol - 24, 0.5, 0)
    else:
        hop(sec, chs, vol)
    for i in range(n):
        k = (frm + i) % 8
        sec.mel(inst, THEME, v, shift, start=i * 4, frm=k * 4, to=k * 4 + 4)
    return sec


def compose():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    gliss("harp", s("table") + 0.3, 60, 96, 0.8, 56)
    jump = at("a03") + 1.7
    loop(s("table") + 1.1, jump, "clar", 62, 0, 64)
    hit(jump, "C", 66)
    loop(jump + 0.4, e("table"), "glock", 54, 2, 60)
    # タイトル
    f = Sec(s("title"), e("title"), 2)
    hop(f, ["C", "G"], 84)
    fan = [(0, 72, .5), (.5, 76, .5), (1, 79, 1), (2, 84, 1), (3, 83, 1), (4, 81, .5), (4.5, 83, .5), (5, 84, .5), (5.5, 86, .5), (6, 88, 2)]
    f.mel("xylo", fan, 80)
    f.mel("flute", fan, 66)
    # おみず：ゆらゆら
    puku = at("c02") + 2.0
    loop(s("soak"), at("c02") - 0.1, "flute", 60, 0, 62)
    g = Sec(at("c02"), puku, 1)
    for i, p in enumerate((48, 55, 48, 55)):
        note("bassoon", g.t(i), 0.35, p, 82)
    gliss("harp", puku, 55, 91, 0.7, 70)
    hit(puku + 0.55, "C", 82)
    loop(puku + 0.95, e("soak"), "clar", 62, 4, 62)
    # ゆげ：ほかほか
    loop(s("steam"), e("steam"), "clar", 64, 2, 68, slow=True, shift=-12)
    # なっとうきん とうじょう：そろり そろり → おじゃましまーす
    e2 = at("e02")
    k = Sec(s("kin"), e2 - 0.1, bars(s("kin"), e2 - 0.1, 0.5))
    ch = (["Am", "Dm", "F", "G7"] * 3)[: k.bars]
    k.bass("pizz", ch, 70, (0, 1, 2, 3), 12, d=0.4)
    k.arp("celesta", ch, 56, 0.5, 12)
    hit(e2 - 0.1, "C", 72)
    loop(e2 + 0.3, e("kin"), "xylo", 62, 4, 66)
    # あったかい へや：とけいが チクタク
    r = Sec(s("room"), e("room"), bars(s("room"), e("room"), 0.5))
    ch = (["F", "C", "Dm", "G7"] * 3)[: r.bars]
    r.chords("slow", ch, 46)
    r.arp("box", ch, 54, 1, 12)
    for i in range(r.bars * 4):
        drum(r.t(i), 76 if i % 2 == 0 else 77, 46)
    # もぐもぐ → ふえる
    g3 = at("g03")
    loop(s("eat"), g3 - 0.1, "bassoon", 78, 0, 72, shift=-24)
    for i, t in enumerate((0.95, 3.0, 3.9, 4.5, 5.1)):  # わかれる たびに たかく、あつく
        for q in range(i + 1):
            for p in (60, 64, 67):
                note("marimba", g3 + t + q * 0.07, 0.3, p + 3 * i + (12 if q % 2 else 0), 62 + 6 * i)
    u = Sec(g3 + 0.95, g3 + 5.1, 2)
    u.bass("pizz", ["C", "G"], 70, (0, 1, 2, 3), 0, d=0.4)
    hit(g3 + 5.6, "C", 88)
    loop(g3 + 5.9, e("eat"), "flute", 66, 7, 70)
    # チョキチョキ → うまみ！ → ネバネバ
    cut, um = at("h01") + 2.35, at("h01") + 5.2
    c = Sec(s("change"), cut, bars(s("change"), cut, 0.5))
    ch = (["Dm", "G7", "Em", "Am"])[: c.bars]
    hop(c, ch, 64, perc=False)
    c.arp("clar", ch, 48, 1, 0)
    for i in range(10):
        note("xylo", cut + 0.12 + i * 0.2, 0.15, [72, 76, 79, 74, 77, 81, 76, 79, 83, 86][i], 66 + 2 * i)
    gliss("harp", um - 0.4, 60, 96, 0.5, 72)
    hit(um + 0.15, "C", 84)
    loop(um + 0.5, e("change"), "horn", 66, 2, 66, shift=-12)
    # れいぞうこ：こもりうた
    z = Sec(s("rest"), e("rest"), 3, 4)
    ch = ["F", "C", "C"]
    z.chords("slow", ch, 44)
    z.mel("box", [(0, 81, 1.5), (1.5, 84, .5), (2, 81, 1), (3, 77, 1), (4, 79, 1.5), (5.5, 76, .5), (6, 72, 2), (8, 74, 1), (9, 76, 1), (10, 72, 2)], 68)
    # ぱかっ！ のびーる！ だいせいこう！
    pa, j2, j3 = at("j01") + 1.2, at("j02"), at("j03")
    w = Sec(s("open"), pa, 1)
    for i in range(8):
        note("timp", w.t(i / 2), 0.2, 43, 40 + 5 * i)
    w.chords("strings", ["G7"], 50)
    hit(pa, "C", 92)
    loop(pa + 0.4, j2 + 0.35, "xylo", 60, 0, 60)
    for i, p in enumerate(range(60, 85)):  # のびーる
        if p % 12 in (0, 2, 4, 5, 7, 9, 11):
            note("clar", j2 + 0.35 + (p - 60) * 0.05, 0.14, p, 60 + i)
            note("strings", j2 + 0.35 + (p - 60) * 0.05, 0.16, p, 46 + i)
    loop(j2 + 1.7, j3 - 0.1, "flute", 60, 4, 62)
    for i, (t, p) in enumerate(((0, 79), (.14, 79), (.28, 79), (.42, 84))):
        note("trumpet", end("j03") - 0.05 + t, 0.12 if i < 3 else 0.7, p, 84)
    hit(end("j03") + 0.37, "C", 92)
    # おさらい
    loop(s("recap"), e("recap"), "flute", 64, 0, 70)
    # またねー！
    fin = at("l02") - 0.1
    loop(s("goodbye"), fin, "clar", 68, 5, 70)
    hit(fin, "C", 86)
    en = end("l02") + 0.1
    j = Sec(en, en + 1.0, 1)
    j.mel("xylo", [(0, 79, .5), (.5, 81, .5), (1, 83, .5), (1.5, 86, .5), (2, 88, 1)], 88)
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


def snip():
    """チョキッ"""
    d = 0.09
    x = noise(d, 2500, 9000) * np.exp(-tv(d) * 55)
    y = np.zeros(int(0.16 * SR))
    y[: len(x)] += 0.6 * x
    k = int(0.055 * SR)
    y[k : k + len(x)] += x[: len(y) - k]
    return y + 0.25 * ting(3100, 0.16, 40)[: len(y)]


def stretch(d=1.2):
    """のびーる"""
    t = tv(d)
    f = 220 + 420 * (t / d) ** 1.6 + 14 * np.sin(2 * np.pi * 13 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.6


def effects():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    tr = Track()
    twinkle = lambda t, n=7, g=0.08: [tr.add(t + i * 0.075, ting(1568 * 2 ** (i * 2 / 12), 1.0, 6), g, np.sin(i * 2.1) * 0.7) for i in range(n)]
    # ころころ → ネバー → まめちゃん ぴょこん
    for i in range(6):
        tr.add(at("a02") + 0.1 + i * 0.13, plop(900 - 60 * i, 0.08), 0.12, -0.5)
    tr.add(at("a02") + 1.9, stretch(0.9), 0.05, 0.5)
    tr.add(at("a03") + 1.7, boing(380, 760, 0.3), 0.2, -0.3)
    tr.add(at("a03") + 2.3, plop(520), 0.25)
    twinkle(at("b01") + 1.4, 6)
    # カチカチ → ちゃぽん → ごっくん → ぷくーっ
    for i in range(4):
        tr.add(at("c01") + 1.7 + i * 0.3, ting(2300, 0.1, 60), 0.12, -0.5)
    dive = at("c01") + 3.95
    tr.add(dive, whoosh(0.5, 500, 3000), 0.14, -0.4)
    tr.add(dive + 0.5, noise(0.6, 500, 4200) * np.exp(-tv(0.6) * 7), 0.24)
    tr.add(dive + 0.52, plop(300, 0.25), 0.5)
    c2 = at("c02")
    for i, t in enumerate(np.arange(dive + 0.9, e("soak") - 0.4, 0.42)):
        tr.add(t, plop(700 + 260 * np.sin(i * 2.3), 0.1), 0.09, np.sin(i * 1.7) * 0.6)
    for k in (0.1, 1.0):
        tr.add(c2 + k, plop(210, 0.3), 0.4)
    t = tv(0.8)
    tr.add(c2 + 1.95, np.sin(2 * np.pi * np.cumsum(160 + 420 * (t / 0.8) ** 2) / SR) * np.sin(np.pi * t / 0.8) ** 0.6, 0.12)
    tr.add(c2 + 2.65, boing(300, 520, 0.4), 0.16)
    # ゆげ しゅわー
    n = SHOT["steam"]["duration"]
    tt = tv(n)
    tr.add(s("steam"), noise(n, 1800, 7000) * np.minimum(1, tt / 0.6) * np.minimum(1, (n - tt) / 0.6) * (0.8 + 0.2 * np.sin(tt * 3)), 0.05)
    for i in range(9):
        tr.add(s("steam") + 0.4 + i * 1.05, plop(240 + 30 * (i % 3), 0.12), 0.14, 0.3 * (-1) ** i)
    # ぱらぱら → ふわふわ → ちゃくち
    e1, e2 = at("e01"), at("e02")
    for i in range(20):
        tr.add(e1 + 0.7 + i * 0.14, ting(1900 + 130 * (i * 7 % 11), 0.3, 16), 0.035, np.sin(i * 1.9) * 0.7)
    for i in range(1, 8):
        tr.add(e1 + 0.9 + i * 0.33 + 2.6, plop(600 + 50 * i, 0.1), 0.18, np.sin(i * 2) * 0.6)
    tr.add(e2 - 0.4, boing(420, 820, 0.28), 0.18, 0.3)
    # とけい くるくる
    for i in range(24):
        tr.add(at("f01") + 0.8 + i * 0.21, ting(1500 if i % 2 else 1900, 0.06, 70), 0.06, 0.5)
    tr.add(at("f02") + 0.1, whoosh(1.8, 300, 1800), 0.12)
    # もぐもぐ
    for i in range(int((at("g03") - 0.4 - s("eat") - 0.4) / 0.349)):
        tr.add(s("eat") + 0.4 + i * 0.349, noise(0.1, 350, 2200) * np.exp(-tv(0.1) * 34) + 0.5 * plop(260, 0.1), 0.10)
    for i, k in enumerate((0.95, 3.0, 3.9, 4.5, 5.1)):
        for q in range(min(6, i + 1)):
            tr.add(at("g03") + k + q * 0.06, plop(420 + 90 * i + 60 * q, 0.16), 0.3, (-1) ** q * 0.15 * i)
    twinkle(at("g03") + 5.2, 7)
    # チョキチョキ → うまみ → ネバネバ
    h1, h2 = at("h01"), at("h02")
    for i in range(10):
        tr.add(h1 + 2.35 + 0.05 + i * 0.2, snip(), 0.22, (-0.6, 0, 0.6)[i % 3])
    twinkle(h1 + 5.2, 10, 0.09)
    tr.add(h2 + 0.2, stretch(1.5), 0.06)
    tr.add(h2 + 1.0, stretch(1.0), 0.04, 0.5)
    # れいぞうこ：ひんやり、ドアが ぱたん
    twinkle(s("rest") + 0.3, 6, 0.05)
    tr.add(end("i02") + 0.35, whoosh(0.9, 200, 1400), 0.14, 0.4)
    tr.add(e("rest") - 0.28, thump(0.35), 0.3)
    # ぱかっ！ のびーる！ だいせいこう！
    pa = at("j01") + 1.2
    tr.add(pa, plop(700, 0.12), 0.45)
    tr.add(pa + 0.02, whoosh(0.4, 500, 3500), 0.16)
    twinkle(pa + 0.15, 6)
    tr.add(at("j02") + 0.35, stretch(1.25), 0.09, 0.3)
    tr.add(at("j03") - 0.45, boing(330, 760, 0.45), 0.2, -0.4)
    twinkle(at("j03") + 0.2, 9, 0.08)
    # おさらい
    k1, k2 = at("k01"), at("k02")
    for i, t in enumerate((k1 - 0.3, k1 + 2.3, k2, k2 + 3.1)):
        tr.add(t - 0.05, plop(420 + 90 * i, 0.16), 0.32, -0.6 + 0.4 * i)
    twinkle(k2 + 3.2, 7)
    tr.add(at("l01") + 1.5, boing(420, 780, 0.28), 0.14, 0.4)
    twinkle(at("l02") + 0.2, 8)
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
