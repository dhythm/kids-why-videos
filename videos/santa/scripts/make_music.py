"""おんがく（public/bgm.wav）と こうかおん（public/sfx.wav）を つくる。

つかいかた: python3 scripts/make_music.py
- じかんは src/timeline.json から とる（ばめんの ながさに しょうせつを ぴったり あわせる）
- がっきは macOS の GM おんげん（scripts/play_notes.swift）。のこりは numpy で ごうせい
- 「ほしの テーマ」は オリジナル。ジングルベル（1857年）と きよしこの夜（1818年）は 著作権が きれた 曲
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
THEME = [  # ほしの テーマ（8しょうせつ・4びょうし）
    (0, 76, 1), (1, 79, 1), (2, 84, 2), (4, 83, 1), (5, 81, 1), (6, 76, 2), (8, 77, 1), (9, 81, 1), (10, 84, 1.5), (11.5, 83, 0.5), (12, 81, 1), (13, 79, 3),
    (16, 76, 1), (17, 79, 1), (18, 84, 2), (20, 86, 1), (21, 84, 1), (22, 81, 2), (24, 77, 1), (25, 81, 1), (26, 79, 1), (27, 83, 1), (28, 84, 4),
]
THEME_CH = ["C", "Am", "F", "G", "C", "Am", "Dm", "C"]
JINGLE = [
    (0, 76, 1), (1, 76, 1), (2, 76, 2), (4, 76, 1), (5, 76, 1), (6, 76, 2), (8, 76, 1), (9, 79, 1), (10, 72, 1.5), (11.5, 74, 0.5), (12, 76, 4),
    (16, 77, 1), (17, 77, 1), (18, 77, 1.5), (19.5, 77, 0.5), (20, 77, 1), (21, 76, 1), (22, 76, 1), (23, 76, 0.5), (23.5, 76, 0.5), (24, 79, 1), (25, 79, 1), (26, 77, 1), (27, 74, 1), (28, 72, 4),
]
JINGLE_CH = ["C", "C", "C", "C", "F", "C", "G7", "C"]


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


def compose():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    # まど: オルゴールで そっと
    a = Sec(s("window"), e("window"), 7)
    a.mel("box", THEME, 74, 0, to=16)
    a.mel("box", THEME, 74, 0, start=16, frm=16, to=24)
    a.mel("box", [(24, 79, 1), (25, 83, 1), (26, 86, 2)], 72)
    a.arp("harp", ["C", "Am", "F", "G", "C", "Am", "G"], 38, 1, 0, order=(0, 2, 1, 2))
    a.chords("slow", ["C", "Am", "F", "G", "C", "Am", "G"], 34)
    gliss("harp", end("a02") + 0.1, 60, 96, 0.8, 62)
    gliss("glock", end("a02") + 0.5, 84, 103, 0.5, 50)
    gliss("harp", e("window") - 0.9, 55, 91, 0.9, 62)
    # まち → ちきゅう: ふわっと とぶ
    t1 = at("c02") - 0.1
    b = Sec(s("town"), t1, 6)
    ch = ["C", "Em", "F", "G", "Am", "G"]
    b.mel("flute", THEME, 82, 0, to=16)
    b.mel("flute", [(16, 81, 1), (17, 84, 1), (18, 88, 2), (20, 86, 1), (21, 83, 1), (22, 79, 2)], 84)
    b.arp("harp", ch, 54)
    b.arp("celesta", ch, 36, 1, 24, order=(2, 1, 0, 1))
    b.chords("strings", ch, 56)
    b.bass("pizz", ch, 78, (0, 2), 12)
    b.bass("bass", ch, 56, (0,), 0, d=3.6)
    # フィンランド とうちゃく
    c = Sec(t1, e("globe"), 3)
    gliss("harp", t1 - 0.7, 48, 88, 0.7, 70)
    c.chords("strings", ["F", "G", "C"], 70)
    c.chords("horn", ["F", "G", "C"], 60)
    c.bass("bass", ["F", "G", "C"], 70, (0,), d=3.6)
    c.mel("glock", [(0, 84, 1), (1, 88, 1), (2, 93, 2), (4, 91, 1), (5, 86, 1), (6, 91, 2), (8, 96, 2)], 74, -12)
    c.mel("flute", [(0, 84, 1), (1, 88, 1), (2, 93, 2), (4, 91, 1), (5, 86, 1), (6, 91, 2), (8, 88, 3)], 78, -12)
    note("timp", t1, 1.4, 41, 86)
    # もり: ピチカートと ファゴットで おどける。くしゃみの まえで ぴたっと とまる
    stop = at("d02") + 2.0
    d = Sec(s("forest"), stop, 5)
    ch = ["C", "F", "C", "G7", "C"]
    d.bass("bassoon", ch, 82, (0, 2), 0, d=0.5)
    d.offbeat("pizz", ch, 66)
    d.mel("clar", [(4, 72, 0.5), (4.5, 76, 0.5), (5, 79, 1), (6, 77, 0.5), (6.5, 74, 0.5), (7, 71, 1), (8, 72, 0.5), (8.5, 76, 0.5), (9, 79, 0.5), (9.5, 84, 0.5), (10, 83, 0.5), (10.5, 79, 0.5), (11, 76, 1), (12, 77, 0.5), (12.5, 74, 0.5), (13, 71, 0.5), (13.5, 74, 0.5), (14, 67, 1)], 78, legato=0.6)
    sn = at("d02") + 3.28
    for i in range(10):  # は、は、… の ふるえ
        note("strings", stop + i * (sn - stop) / 10, 0.12, 71 + i * 0.7, 34 + 6 * i)
    land = end("d02") + 0.9
    gliss("celesta", land + 0.15, 96, 72, 0.6, 52)
    d2 = Sec(land + 0.9, e("forest"), 2)
    d2.bass("bassoon", ["F", "G7"], 82, (0, 2), d=0.5)
    d2.offbeat("pizz", ["F", "G7"], 64)
    d2.mel("clar", [(0, 81, 0.5), (0.5, 77, 0.5), (1, 72, 1), (2, 74, 0.5), (2.5, 77, 0.5), (3, 81, 1), (4, 79, 0.5), (4.5, 74, 0.5), (5, 71, 1), (6, 79, 1.5)], 78, legato=0.6)
    # オーロラ
    f = Sec(s("aurora"), e("aurora"), 3)
    ch = ["F", "Em", "Dm"]
    f.chords("choir", ch, 70)
    f.chords("slow", ch, 64)
    f.arp("harp", ch, 56, 0.5, 12, order=(0, 1, 2, 3, 4, 5, 4, 3))
    f.mel("celesta", [(0, 88, 1.5), (2, 91, 2), (4, 86, 1.5), (6, 83, 2), (8, 84, 1), (9, 86, 1), (10, 89, 2)], 56)
    f.bass("bass", ch, 58, (0,), d=3.8)
    # みみの やま: 「あっ！」で ひらける
    w = at("f01")
    for i in range(12):
        note("timp", s("mountain") + 0.1 + i * (w - s("mountain") - 0.1) / 12, 0.1, 43, 26 + 5 * i)
    g = Sec(w, e("mountain"), 7)
    ch = ["C", "Ab", "F", "G", "C", "F", "G"]
    g.chords("strings", ch, 66)
    g.chords("horn", ch[:4], 58)
    g.bass("bass", ch, 66, (0,), d=3.8)
    g.arp("harp", ch, 46)
    g.mel("horn", THEME, 78, -12, to=4)
    g.mel("flute", [(4, 80, 1), (5, 84, 1), (6, 87, 2), (8, 84, 1.5), (9.5, 81, 0.5), (10, 77, 2), (12, 79, 1), (13, 83, 1), (14, 86, 2)], 70, 0)
    g.mel("celesta", THEME, 60, 0, start=16, frm=16, to=28)
    note("timp", w, 1.6, 48, 90)
    # こえが あつまる: だんだん もりあがる
    h = Sec(s("voices"), e("voices"), 4)
    ch = ["Am", "F", "C", "G"]
    h.arp("celesta", ch, 58, 0.25, 12, order=(0, 2, 1, 3, 2, 4, 3, 5))
    h.arp("harp", ch, 56, 0.5, 0)
    for i, c_ in enumerate(ch):
        for p in CH[c_][1]:
            for inst, v in (("strings", 48), ("choir", 52)):
                note(inst, h.t(i * 4), 4.1 * h.b, p, v + 12 * i)
    h.bass("bass", ch, 62, (0, 2), d=1.9)
    h.mel("glock", [(8, 84, 1), (9, 88, 1), (10, 91, 2), (12, 86, 1), (13, 91, 1), (14, 95, 2)], 66)
    gliss("harp", e("voices") - 0.8, 55, 91, 0.8, 66)
    # サンタさんの いえ: あたたかい ワルツ
    k = Sec(s("cabin"), e("cabin"), 10, 3)
    ch = ["C", "C", "F", "C", "G7", "Am", "F", "C", "G7", "C"]
    k.bass("bass", ch, 70, (0,), d=0.9)
    k.offbeat("pizz", ch, 48)
    k.chords("slow", ch, 38)
    k.mel("clar", [(0, 67, 1), (1, 72, 1), (2, 76, 1), (3, 79, 2), (5, 76, 1), (6, 77, 1), (7, 81, 1), (8, 77, 1), (9, 76, 3), (12, 74, 1), (13, 77, 1), (14, 74, 1), (15, 72, 2), (17, 76, 1), (18, 81, 1), (19, 79, 1), (20, 77, 1), (21, 76, 2), (23, 72, 1), (24, 74, 1), (25, 71, 1), (26, 74, 1), (27, 72, 3)], 70)
    k.mel("celesta", [(9, 88, 1), (10, 91, 1), (11, 96, 1), (21, 88, 1), (22, 91, 1), (23, 96, 1)], 50)
    note("glock", end("h01") - 0.55, 1.0, 96, 84)
    # じゅんび → しゅっぱつ
    y = Sec(s("yard"), e("yard"), 6)
    ch = ["C", "C", "C", "C", "F", "G7"]
    y.bass("tuba", ch, 74, (0, 2), -0, d=0.5)
    y.offbeat("pizz", ch, 66)
    y.mel("clar", JINGLE, 76, 0, to=16, legato=0.6)
    y.mel("glock", JINGLE, 60, 12, to=16)
    for i in range(16):
        drum(y.t(16 + i * 0.5), 38, 24 + 4.5 * i)
        note("strings", y.t(16 + i * 0.5), 0.5 * y.b, 60 + i, 50 + 3 * i)
    gliss("harp", y.t(22), 55, 96, y.b * 2, 74)
    # そらを とぶ: ジングルベル（ぜんいん）
    j = Sec(s("flight"), e("flight"), 8)
    ch = JINGLE_CH
    j.mel("strings", JINGLE, 88, 0)
    j.mel("trumpet", JINGLE, 80, 0, legato=0.75)
    j.mel("glock", JINGLE, 72, 12)
    j.mel("flute", JINGLE, 72, 12)
    j.chords("horn", ch, 62)
    j.offbeat("pizz", ch, 78)
    j.offbeat("piano", ch, 58)
    j.bass("tuba", ch, 84, (0, 2), d=0.6)
    j.bass("bass", ch, 78, (0, 2), d=0.9)
    j.arp("harp", ch, 46, 0.5, 12)
    for i in range(8):
        for b_ in range(4):
            drum(j.t(i * 4 + b_), 36 if b_ % 2 == 0 else 38, 74 if b_ % 2 == 0 else 52)
        note("timp", j.t(i * 4), 0.5, 48 if ch[i] != "G7" else 43, 78)
    drum(j.t(0), 49, 84)
    # よる: きよしこの夜
    n = Sec(s("night"), e("night"), 4, 3)
    n.mel("box", [(0, 79, 1.5), (1.5, 81, 0.5), (2, 79, 1), (3, 76, 3), (6, 79, 1.5), (7.5, 81, 0.5), (8, 79, 1), (9, 76, 3)], 66)
    n.chords("slow", ["C", "C", "C", "C"], 34)
    n.arp("harp", ["C", "C", "C", "C"], 30, 1, 0, order=(0, 1, 2))
    # あさ: ほしの テーマを あかるく。みんなで いう ところは しずかに まつ
    call = end("l03") - 0.9
    m = Sec(s("morning"), call, 7)
    ch = ["C", "Am", "F", "G", "C", "Am", "G"]
    m.mel("flute", THEME, 76, 0, to=16)
    m.mel("celesta", THEME, 66, 0, to=16)
    m.mel("clar", THEME, 66, -12, start=16, frm=16, to=24)
    m.arp("harp", ch, 46)
    m.bass("pizz", ch, 76, (0, 2), 12)
    m.offbeat("pizz", ch, 48)
    m.chords("strings", ch, 44)
    for i in range(6):
        note("strings", call + i * (at("l04") - call) / 6, 0.14, 67 + i, 40 + 8 * i)
    note("glock", at("l04"), 1.5, 96, 78)
    for p in (60, 64, 67, 72, 76):
        note("strings", at("l04"), e("morning") - at("l04"), p, 58)
    gliss("harp", at("l04") + 0.4, 60, 100, 1.4, 66)
    # またね: テーマの おしまい + じゃーん
    fin = end("m02") + 0.05
    q = Sec(s("goodbye"), fin, 4)
    ch = ["C", "Am", "Dm", "G7"]
    q.mel("strings", THEME, 78, 0, frm=16, to=28)
    q.mel("flute", THEME, 72, 0, frm=16, to=28)
    q.mel("celesta", THEME, 58, 12, frm=16, to=28)
    q.mel("strings", [(12, 83, 1), (13, 86, 1), (14, 83, 2)], 78)
    q.chords("horn", ch, 58)
    q.arp("harp", ch, 48)
    q.bass("bass", ch, 74, (0, 2), d=1.8)
    q.offbeat("pizz", ch, 56)
    for p in (60, 64, 67, 72, 76, 84):
        note("strings", fin, 2.6, p, 88)
        note("horn", fin, 2.4, p - 12, 70)
    for i, p in enumerate((72, 76, 79, 84, 88, 91, 96)):
        note("glock", fin + 0.09 * i, 1.8, p, 78)
        note("celesta", fin + 0.09 * i, 1.8, p, 74)
    note("timp", fin, 2.0, 48, 96)
    drum(fin, 49, 80)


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


def effects():
    s = lambda i: SHOT[i]["start"]
    tr = Track()
    twinkle = lambda t, n=7, g=0.09, up=True: [tr.add(t + i * 0.075, ting(1568 * 2 ** ((i if up else n - i) * 2 / 12), 1.0, 6), g, np.sin(i * 2.1) * 0.7) for i in range(n)]
    twinkle(end("a02") + 0.15, 9, 0.11)
    tr.add(end("a03") - 0.4, whoosh(1.3), 0.10, -0.3)
    tr.add(s("town") + 0.3, whoosh(2.6, 200, 1500), 0.10)
    tr.add(s("globe") + 0.4, whoosh(4.6, 160, 1100), 0.10)
    twinkle(at("c02") - 0.05, 8, 0.11)
    tr.add(at("c02") + 0.5, boing(300, 700), 0.16, 0.1)  # はたが ぴょこん
    sn = at("d02") + 3.28
    tr.add(sn - 0.05, whoosh(0.7, 400, 5000), 0.34)
    tr.add(sn + 0.15, whoosh(1.1, 500, 3000), 0.12, -0.7)
    land = end("d02") + 0.9
    tr.add(land - 0.55, whoosh(0.6, 250, 1200), 0.14)
    tr.add(land - 0.02, thump(), 0.62)
    for i in range(6):
        tr.add(land + 0.10 + i * 0.07, thump(0.3), 0.13, rng.uniform(-0.5, 0.5))
    twinkle(s("aurora") + 0.4, 6, 0.05)
    f = end("f01") - 0.1
    for k in range(3):
        tr.add(f + 0.1 + k * 0.34, boing(260 + 30 * k, 560), 0.17, (-0.5, 0.5, 0)[k])
    for k in range(2):
        tr.add(at("f02") + 3.1 + k * 0.34, boing(260, 540), 0.13, (-0.5, 0.5)[k])
    v0, v1 = at("g02") + 0.3, s("voices") + SHOT["voices"]["duration"]
    n = 64
    for i in range(n):
        u = i / n
        t = v0 + 1.6 + (v1 - v0 - 2.4) * u**0.8
        tr.add(t, ting(rng.choice([1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637]), 0.8, 8), 0.028 + 0.03 * u, rng.uniform(-0.8, 0.8))
    tr.add(s("cabin") + 0.1, whoosh(1.6, 500, 2600), 0.05, 0.6)
    twinkle(end("h01") - 0.55, 4, 0.12)
    for k in range(2):
        tr.add(end("h01") - 0.35 + k * 0.32, boing(320, 640), 0.13, 0.3)
    c0, c1 = s("cabin"), s("yard")
    for _ in range(int((c1 - c0) * 9)):  # だんろの ぱちぱち
        tr.add(rng.uniform(c0, c1 - 0.1), noise(0.02, 1200, 7000) * np.exp(-tv(0.02) * 220), rng.uniform(0.01, 0.05), -0.5)
    for i in range(5):  # プレゼントを ぽい
        t = s("yard") + 0.45 + i * 0.85
        tr.add(t, whoosh(0.5, 500, 2200), 0.07)
        tr.add(t + 0.78, boing(420 + 50 * i, 760, 0.22), 0.12, 0.3)
    # すず: トナカイが はしる あいだ
    fl0, fl1 = s("flight"), s("night")
    beat = (fl1 - fl0) / 32
    go = end("i02") - 0.4
    t = go
    while t < fl0 - 0.05:
        tr.add(t, jingle(0.6 + 0.5 * (t - go)), 0.30, -0.1)
        t += 0.2
    tr.add(end("i02") - 0.3, whoosh(1.5, 250, 2200), 0.22, -0.2)
    for i in range(64):
        tr.add(fl0 + i * beat / 2, jingle(1.0 if i % 2 == 0 else 0.55), 0.24, 0.15)
    tr.add(fl0, whoosh(2.0, 200, 1500), 0.12)
    tr.add(s("night") + 0.0, jingle(0.4), 0.12, 0.6)
    twinkle(end("k01") - 0.45, 5, 0.07)
    twinkle(at("l04") + 0.6, 8, 0.10)
    g = s("goodbye")
    twinkle(g + 0.2, 5, 0.09)
    for k in range(3):
        tr.add(g + 0.55 + k * 0.34, boing(260 + 30 * k, 560), 0.13, (-0.5, 0.5, 0)[k])
    twinkle(end("m02") + 0.3, 10, 0.08)
    # そとの かぜ
    for a, b in (("window", "globe"), ("forest", "cabin"), ("yard", "night")):
        d = s(b) - s(a)
        w = noise(d, 120, 520) * (0.6 + 0.4 * np.sin(tv(d)[: int(d * SR)] * 0.9)) * np.minimum(1, tv(d) / 1.0) * np.minimum(1, (d - tv(d)) / 1.0)
        tr.add(s(a), w, 0.035)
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
