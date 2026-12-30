"""おんがく（public/bgm.wav）と こうかおん（public/sfx.wav）を つくる。

つかいかた: python3 scripts/make_music.py
- じかんは src/timeline.json から とる（ばめんの ながさに しょうせつを ぴったり あわせる）
- がっきは macOS の GM おんげん（scripts/play_notes.swift）。のこりは numpy で ごうせい
- ふしは「かどまつ」の オリジナル テーマを じんじゃに つかい、おてらは あたらしい ふし（もくぎょ・しゃくはち）
- swift が ない とき（Linux）は tinysoundfont と GM の SoundFont（SF2=…）で かわりに ならす。ねいろは すこし ちがう
"""

import json
import os
import shutil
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
THEME = [  # じんじゃの テーマ（8しょうせつ・4びょうし）。ド レ ミ ソ ラ の おとだけ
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


def mokugyo(sec, ch, v=58, start=0):
    """おてら: もくぎょ ぽく・ぽく ＋ しずかな ことの アルペジオ"""
    sec.arp("koto", ch, v - 10, 1, 0, start=start)
    sec.chords("slow", ch, v - 16, start=start)
    for i in range(len(ch)):
        for b in range(sec.beats):
            drum(sec.t((start + i) * sec.beats + b), 77 if b % 2 == 0 else 76, v + (8 if b == 0 else 0))


OTERA = [  # おてらの テーマ（レ ミ ソ ラ シ の ゆっくりした ふし）
    (0, 74, 2), (2, 76, 1), (3, 79, 1), (4, 81, 3), (7, 79, 1), (8, 76, 2), (10, 74, 1), (11, 76, 1), (12, 74, 3),
]


def compose():
    s = lambda i: SHOT[i]["start"]
    e = lambda i: SHOT[i]["start"] + SHOT[i]["duration"]
    # おさんぽ → ふたつ みつけた
    see = at("a02") - 0.5
    gliss("koto", s("walk") + 0.3, 57, 93, 0.9, 60)
    a = Sec(s("walk") + 1.1, see, 4)
    a.bass("pizz", ["C", "Am", "F", "G"], 66, (0, 2), 12)
    a.offbeat("marimba", ["C", "Am", "F", "G"], 44)
    a.mel("flute", THEME, 60, 0, to=16)
    hit(see, "C", 70)
    b = Sec(see + 0.4, e("walk"), 3)
    b.bass("pizz", ["C", "F", "G"], 68, (0, 2), 12)
    b.arp("koto", ["C", "F", "G"], 48, 0.5, 0)
    # タイトル
    f = Sec(s("title"), e("title"), 2)
    matsuri(f, ["C", "G"], 82)
    f.mel("koto", [(0, 76, 1), (1, 79, 1), (2, 81, 1), (3, 84, 1), (4, 86, 1), (5, 84, .5), (5.5, 81, .5), (6, 79, 2)], 84)
    f.mel("flute", [(0, 76, 1), (1, 79, 1), (2, 81, 1), (3, 84, 1), (4, 86, 1), (5, 84, .5), (5.5, 81, .5), (6, 79, 2)], 62)
    # じんじゃ: たいこと こと
    c = Sec(s("torii"), e("torii"), 5)
    matsuri(c, ["C", "F", "G", "Dm", "C"], 74)
    c.mel("shaku", THEME, 66, 0, to=20)
    d2 = at("d02")
    d = Sec(s("kami"), d2 - 0.1, 2)
    d.chords("slow", ["F", "C"], 50)
    d.chords("choir", ["F", "C"], 36)
    d.arp("harp", ["F", "C"], 48, 0.5, 12)
    g = Sec(d2, e("kami"), 4)
    ch = ["Dm", "Am", "F", "C"]
    g.chords("slow", ch, 50)
    g.arp("koto", ch, 50, 0.5, 0)
    g.mel("shaku", [(0, 81, 2), (2, 79, 1), (3, 74, 1), (4, 76, 3), (8, 81, 1), (9, 84, 1), (10, 81, 2), (12, 79, 1), (13, 76, 1), (14, 72, 2)], 70)
    # おまいり: おじぎと てを じゃま しないように すくなく
    h = Sec(s("clap"), at("e02") - 0.3, 2)
    h.arp("koto", ["C", "F"], 50, 1, 0)
    h.bass("pizz", ["C", "F"], 58, (0, 2), 12)
    done = end("e03") + 0.35
    k = Sec(at("e02") + 1.2, done, 2)
    k.arp("koto", ["Dm", "G"], 50, 1, 0)
    k.chords("slow", ["Dm", "G"], 40)
    hit(done, "C", 86)
    # おてら: もくぎょと しゃくはち
    m = Sec(s("gate"), e("gate"), 4)
    ch = ["G", "Em", "Am", "Dm"]
    mokugyo(m, ch, 62)
    m.mel("shaku", OTERA, 70)
    n = Sec(s("hotoke"), e("hotoke"), 3)
    ch = ["G", "Am", "G"]
    n.chords("slow", ch, 50)
    n.chords("choir", ch, 40)
    n.arp("harp", ch, 46, 1, 12)
    n.mel("shaku", OTERA, 58, 0, to=12)
    h3 = at("h03")
    o = Sec(s("gassho"), h3 - 0.2, 4)
    mokugyo(o, ["G", "Em", "Am", "G"], 54)
    o.mel("clar", [(0, 74, 1), (1, 76, 1), (2, 79, 2), (4, 76, 1), (5, 74, 1), (6, 71, 2)], 52)
    p = Sec(h3, e("gassho"), 2)
    p.chords("slow", ["Am", "G"], 40)
    p.arp("harp", ["Am", "G"], 38, 1, 12)
    # かね: つくまえは たいこを だんだん、あとは しずかな よる
    hb = at("i01")
    for i in range(4):
        note("taiko", hb - 1.25 + i * 0.28, 0.3, 48, 40 + 9 * i)
    q = Sec(at("i02") - 0.6, e("bell"), 4)
    ch = ["Am", "F", "Dm", "G"]
    q.chords("slow", ch, 44)
    q.arp("box", ch, 46, 1, 12)
    q.mel("shaku", OTERA, 54)
    # クイズ: かんがえちゅう → せいかい！
    for a0, ans, nxt, th in ((s("quiz"), "j02", at("j03") - 0.2, 4), (at("j03") - 0.1, "j04", e("quiz"), 3)):
        t = Sec(a0, at(ans) - 0.15, th)
        t.bass("pizz", ["C", "Am", "Dm", "G7"][-th:], 70, (0, 1, 2, 3), 12, d=0.4)
        t.offbeat("marimba", ["C", "Am", "Dm", "G7"][-th:], 46)
        hit(at(ans) - 0.08, "C", 84)
        u = Sec(at(ans) + 0.35, nxt, 1)
        u.mel("xylo", [(0, 79, .5), (.5, 81, .5), (1, 84, .5), (1.5, 86, .5), (2, 88, 1.8)], 74)
    # おさらい: じんじゃの おと → おてらの おと → いっしょに
    k1 = at("k01") + 2.7
    v = Sec(s("recap"), k1, 2)
    matsuri(v, ["C", "F"], 68)
    v.mel("koto", THEME, 70, 0, to=8)
    k2 = at("k02") - 0.2
    w = Sec(k1, k2, 2)
    mokugyo(w, ["G", "Am"], 60)
    w.mel("shaku", OTERA, 66, 0, to=8)
    x = Sec(k2, e("recap"), 2)
    x.chords("slow", ["F", "C"], 52)
    x.arp("koto", ["F", "C"], 54, 0.5, 0)
    x.mel("flute", THEME, 62, 0, frm=16, to=24)
    # またねー！
    fin = at("l02") - 0.1
    ab = Sec(s("goodbye"), fin, 2)
    matsuri(ab, ["Dm", "G7"], 74)
    ab.mel("koto", THEME, 76, 0, frm=24, to=28)
    ab.mel("flute", [(4, 76, 1), (5, 79, 1), (6, 81, 1), (7, 83, .9)], 66)
    hit(fin, "C", 86)
    en = end("l02") + 0.1
    j = Sec(en, en + 1.0, 1)
    j.mel("koto", [(0, 79, .5), (.5, 81, .5), (1, 84, .5), (1.5, 86, .5), (2, 88, 1)], 90)
    t = en + 0.75
    hit(t, "C", 96)
    for i, pp in enumerate((72, 76, 79, 84, 88, 91, 96)):
        note("glock", t + 0.07 * i, 1.4, pp, 70)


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


def kashiwade():
    """ぱんっ（てを たたく おと）"""
    t = tv(0.22)
    return noise(0.22, 900, 5200) * np.exp(-t * 48) + 0.5 * noise(0.22, 400, 1300) * np.exp(-t * 34)


def bonsho(d=7.5):
    """ゴーン（ひくい おとが うなりながら ながく のこる）"""
    t = tv(d)
    x = np.zeros_like(t)
    for f, g, k in ((98, 1.0, 0.42), (98.9, 0.7, 0.42), (196, 0.75, 0.7), (237, 0.6, 0.95), (294.5, 0.5, 1.2), (392, 0.4, 1.7), (531, 0.3, 2.6), (742, 0.2, 4.5), (1040, 0.12, 8)):
        x += g * np.sin(2 * np.pi * f * t) * np.exp(-t * k)
    x += 0.5 * noise(d, 150, 1200) * np.exp(-t * 26)
    return x / np.abs(x).max() * np.minimum(1, t / 0.004)


def effects():
    s = lambda i: SHOT[i]["start"]
    tr = Track()
    twinkle = lambda t, n=7, g=0.09: [tr.add(t + i * 0.075, ting(1568 * 2 ** (i * 2 / 12), 1.0, 6), g, np.sin(i * 2.1) * 0.7) for i in range(n)]
    steps = lambda t, n, gap, g=0.1: [tr.add(t + i * gap, noise(0.1, 500, 3200) * np.exp(-tv(0.1) * 40), g, 0.1 * (-1) ** i) for i in range(n)]
    steps(s("walk") + 0.5, 14, 0.24)
    tr.add(at("a02") - 1.6, boing(380, 760, 0.3), 0.16)
    twinkle(at("b01") + 1.7, 6, 0.07)
    # こまちゃん ぴょん！ → とりいを くぐる
    jump = at("c01") + 0.55
    tr.add(jump, boing(300, 640, 0.34), 0.2, -0.4)
    tr.add(jump + 0.55, thump(0.35), 0.22, -0.3)
    steps(at("c02") + 1.5, 9, 0.26, 0.09)
    twinkle(at("c02") + 0.6, 6, 0.06)
    # すずを しゃらしゃら
    for k in (0.35, 0.55, 0.75, 0.95, 1.2):
        for q in range(3):
            tr.add(s("kami") + k + q * 0.04, jingle(1.0), 0.2, 0.1 * q)
    twinkle(s("kami") + 1.5, 8, 0.07)
    d2 = at("d02")
    for i, k in enumerate((0.1, 0.8, 1.75)):
        tr.add(d2 + k, ting(1318 * 1.122 ** (i * 2), 1.4, 4), 0.1, (-0.6, 0, 0.6)[i])
    tr.add(d2 + 0.35, whoosh(1.5, 300, 2400), 0.17)
    tr.add(d2 + 2.9, whoosh(1.2, 250, 1500), 0.13)
    # ぺこり ぺこり ぱん ぱん ぺこり
    soft = lambda t: tr.add(t, whoosh(0.4, 250, 1200), 0.13)
    soft(at("e01") + 1.0), soft(at("e01") + 1.92), soft(at("e03") + 1.85)
    for k in (0.06, 0.7):
        tr.add(at("e02") + k + 0.02, kashiwade(), 0.5)
    twinkle(end("e03") + 0.35, 7, 0.08)
    # ほうきで さっさっ
    for i in range(3):
        tr.add(s("gate") + 0.1 + i * 0.3, noise(0.2, 1500, 7000) * np.sin(np.pi * tv(0.2) / 0.2) ** 2, 0.12, -0.3)
    twinkle(at("f02") + 0.8, 7, 0.07)
    # おりん ちーん
    tr.add(s("hotoke") + 0.25, ting(1174, 3.4, 1.3), 0.13, 0.2)
    twinkle(at("g01") + 1.2, 6, 0.05)
    tr.add(at("h03") + 0.75, ting(1174, 3.4, 1.3), 0.1, 0.1)
    soft(at("h03") + 2.4)
    # ゴーン！
    hit_ = at("i01")
    tr.add(s("bell") + 0.2, whoosh(1.0, 200, 900), 0.1, -0.4)
    tr.add(hit_ - 0.02, bonsho(), 0.27)
    tr.add(hit_ - 0.02, thump(0.4), 0.14)
    # クイズ
    for k, ans in (("j01", "j02"), ("j03", "j04")):
        for i in range(3):
            tr.add(end(k) + 0.15 + i * 0.42, plop(760, 0.1), 0.2, (-0.3, 0.3)[i % 2])
        for i, f in enumerate((1318, 1046, 1318, 1046)):  # ピンポンピンポン
            tr.add(at(ans) + 0.75 + i * 0.16, ting(f, 0.7, 7), 0.1)
    tr.add(at("k01") + 2.45, whoosh(0.6, 300, 2200), 0.14)
    tr.add(at("k01") + 4.4, boing(420, 780, 0.28), 0.1, 0.4)
    twinkle(at("k02") + 0.8, 7, 0.06)
    for i in range(8):
        tr.add(s("goodbye") + 0.4 + i * 0.28, plop(420 + 30 * (i % 2), 0.1), 0.12, -0.4 + 0.05 * i)
    twinkle(at("l02"), 9, 0.08)
    return tr.b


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


def play_soundfont(song):
    """swift が ない ときの かわり。パートごとに ならして まぜる"""
    import tinysoundfont

    n = int(song["seconds"] * SR)
    out = np.zeros((n, 2))
    for p in song["parts"]:
        syn = tinysoundfont.Synth(samplerate=SR)
        font = syn.sfload(os.environ.get("SF2", "/usr/share/sounds/sf2/default-GM.sf2"))
        syn.program_select(0, font, 128 if p["drum"] else 0, p["program"], p["drum"])
        evs = sorted([(int(q["t"] * SR), 1, q["p"], q["v"]) for q in p["notes"]] + [(int((q["t"] + q["d"]) * SR), 0, q["p"], 0) for q in p["notes"]])
        pos, bits = 0, []
        for f, on, key, vel in [*evs, (n, 0, 0, 0)]:
            f = min(f, n)
            if f > pos:
                bits.append(np.frombuffer(bytes(syn.generate(f - pos)), "<f4").reshape(-1, 2))
                pos = f
            syn.noteon(0, key, vel) if on else syn.noteoff(0, key)
        a = (p["pan"] + 1) * np.pi / 4
        out += np.concatenate(bits)[:n] * p["gain"] * np.array([np.cos(a), np.sin(a)]) * 1.41
    return out


def main():
    compose()
    song = {"seconds": TOTAL, "parts": [{"program": INST[k][0], "drum": False, "gain": INST[k][1], "pan": INST[k][2], "notes": v} for k, v in parts.items() if v]}
    song["parts"].append({"program": 0, "drum": True, "gain": 0.4, "pan": 0.0, "notes": drums})
    with tempfile.TemporaryDirectory() as d:
        (Path(d) / "n.json").write_text(json.dumps(song))
        if shutil.which("swift"):
            subprocess.run(["swift", str(ROOT / "scripts/play_notes.swift"), f"{d}/n.json", f"{d}/o.wav"], check=True)
            with wave.open(f"{d}/o.wav") as w:
                x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2) / 32768
        else:
            x = play_soundfont(song)
    x = reverb(x, 2.0, 0.22)
    n = len(x)
    x *= np.minimum(1, np.arange(n) / (0.3 * SR))[:, None] * np.minimum(1, (n - np.arange(n)) / (0.8 * SR))[:, None]
    x = np.tanh(x / np.percentile(np.abs(x), 99.7) * 0.8)
    save(ROOT / "public/bgm.wav", x)
    fx = reverb(effects(), 1.4, 0.16) * 1.7  # かねだけ ちいさく しても、ほかの おとが つられて おおきく ならない ように、きまった ばいりつ
    save(ROOT / "public/sfx.wav", fx, min(0.89, float(np.abs(fx).max())))
    print(f"wrote bgm.wav / sfx.wav ({n / SR:.1f}s)")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001
        print(f"make_music failed: {e}", file=sys.stderr)
        sys.exit(1)
