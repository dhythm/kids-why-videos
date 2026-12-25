"""ばめんの セット（まど・へや・まち・ちきゅうぎ・やまごや・そり）"""

import math
import random
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

from kit import *
from kit import _mesh
from puppets import *
from stage import *

HERE = Path(__file__).parent


def moon(loc, r=1.6, cam=None):
    g = grp(None, loc, name="moon")
    m = star_mat("#ffe9b0", "moonm")
    obj(ball(r), m, g).visible_shadow = False
    h = obj(_disc_mesh(), halo_mat("#ffe2a0", 0.35, "moonh"), g)
    h.scale = (r * 4.5,) * 3
    h.visible_shadow = False
    h.location = (0, r * 0.8, 0)
    return g


def _disc_mesh():
    import puppets

    return puppets._disc()


class XmasTree:
    def __init__(self, loc=(0, 0, 0), s=1.0, seed=2):
        self.g = tree(None, loc, s, seed, "#2c7a50", snowy=False, fuzz=0.05)
        self.g.rotation_euler = (0, 0, 0)
        self.bulbs = []
        cols = ["#ffcf4a", "#ff5a5a", "#6fd0ff", "#ff9ad0", "#8dff9a"]
        rnd = random.Random(seed)
        for i in range(34):
            u = i / 34
            a = i * 2.4
            z = 0.42 + u * 1.45
            r = 0.74 * (1 - u) ** 0.85 + 0.05
            c = i % len(cols)
            m = glow(cols[c], 4.0, f"bulb{seed}{c}")
            o = obj(ball(0.036, seg=10, rings=7), m, self.g, (math.cos(a) * r, math.sin(a) * r, z))
            self.bulbs.append(m)
        for i in range(9):
            a, z = rnd.uniform(3.4, 6.0), rnd.uniform(0.5, 1.4)
            r = 0.72 * (1 - (z - 0.4) / 1.6) ** 0.85 + 0.05
            obj(ball(0.07, seg=16, rings=10), plain(["#e63b45", "#f2b632", "#f4f0ff"][i % 3], 0.25, 0.3), self.g, (math.cos(a) * r, math.sin(a) * r, z))
        obj(star_mesh(0.17), star_mat("#ffd84a", "topstar"), self.g, (0, -0.02, 2.23))

    def set(self, t):
        for i, m in enumerate(self.bulbs[:5]):
            set_glow(m, 3.2 + 2.4 * wob(t, 0.5, i * 1.3))


def flag(parent, s=1.0):
    """フィンランドの はた（しろに あおい じゅうじ）"""
    g = grp(parent, name="flag")
    g.scale = (s, s, s)
    obj(tube([(0, 0, 0), (0, 0, 1.0)], 0.028, 3, 10), felt("#d9b88a"), g)
    obj(ball(0.045), plain("#f2b632", 0.3, 1.0), g, (0, 0, 1.04))
    f = grp(g, (0.03, 0, 0.78))
    obj(rbox(0.72, 0.03, 0.44, 0.012), felt("#ffffff", 0.25), f, (0.36, 0, 0))
    b = felt("#1f4fa8", 0.25)
    obj(rbox(0.725, 0.045, 0.12, 0.012), b, f, (0.36, 0, 0))
    obj(rbox(0.12, 0.045, 0.445, 0.012), b, f, (0.24, 0, 0))
    return g, f


# ---------- ちきゅうぎ ----------
def latlon(lat, lon, r=1.0):
    a, b = math.radians(lat), math.radians(lon)
    return Vector((math.cos(a) * math.cos(b), math.cos(a) * math.sin(b), math.sin(a))) * r


class Globe:
    R = 3.0

    def __init__(self):
        import numpy as np

        im = bpy.data.images.load(str(HERE / "globe_mask.png"))
        im.colorspace_settings.name = "Non-Color"
        W, H = im.size
        px = np.empty(W * H * 4, dtype=np.float32)
        im.pixels.foreach_get(px)
        px = px.reshape(H, W, 4)
        self.px, self.W, self.H = px, W, H
        nu, nv = 720, 360
        verts, faces = [], []
        for j in range(nv + 1):
            la = -90 + 180 * j / nv
            for i in range(nu + 1):
                lo = -180 + 360 * i / nu
                k = self.mask(la, lo)
                verts.append(latlon(la, lo, self.R + 0.05 * k[0] + 0.03 * k[1]))
        for j in range(nv):
            for i in range(nu):
                a = j * (nu + 1) + i
                faces.append((a, a + 1, a + nu + 2, a + nu + 1))
        me = _mesh("globe", verts, faces)
        uv = me.uv_layers.new(name="uv")
        idx = np.empty(len(me.loops), dtype=np.int32)
        me.loops.foreach_get("vertex_index", idx)
        co = np.stack([(idx % (nu + 1)) / nu, (idx // (nu + 1)) / nv], 1).astype(np.float32)
        uv.data.foreach_set("uv", co.ravel())
        m = felt("#ffffff", 0.45, 0.7).copy()
        nt = m.node_tree
        b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        col = nt.nodes.new("ShaderNodeTexImage")
        col.image = bpy.data.images.load(str(HERE / "globe_color.png"))
        mk = nt.nodes.new("ShaderNodeTexImage")
        mk.image = im
        sp = nt.nodes.new("ShaderNodeSeparateColor")
        self.gain = nt.nodes.new("ShaderNodeMath")
        self.gain.operation = "MULTIPLY"
        self.gain.inputs[1].default_value = 0
        mx = nt.nodes.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        ma, mb = [i for i in mx.inputs if i.type == "RGBA"]
        mb.default_value = lin("#ff7a00")
        nt.links.new(col.outputs["Color"], ma)
        nt.links.new(self.gain.outputs[0], next(i for i in mx.inputs if i.type == "VALUE"))
        nt.links.new(next(o for o in mx.outputs if o.type == "RGBA"), b.inputs["Base Color"])
        nt.links.new(mk.outputs["Color"], sp.inputs[0])
        nt.links.new(sp.outputs["Green"], self.gain.inputs[0])
        b.inputs["Emission Color"].default_value = lin("#ffb52e")
        half = nt.nodes.new("ShaderNodeMath")
        half.operation = "MULTIPLY"
        half.inputs[1].default_value = 0.22
        nt.links.new(self.gain.outputs[0], half.inputs[0])
        nt.links.new(half.outputs[0], b.inputs["Emission Strength"])
        self.o = obj(me, m, name="globe")
        # シベリアの もり
        rnd = random.Random(5)
        gm, wm = felt("#3d8a5a", 0.5), snow_mat()
        c1 = lathe([(0.075, 0), (0.06, 0.03), (0.002, 0.19)], 12)
        c1.materials.append(gm)
        c2 = lathe([(0.05, 0.075), (0.045, 0.09), (0.002, 0.21)], 12)
        c2.materials.append(wm)
        n = 0
        while n < 230:
            la, lo = rnd.uniform(46, 71), rnd.uniform(34, 138)
            k = self.mask(la, lo)
            if k[0] < 0.9 or k[1] > 0.1 or k[2] > 0.1:
                continue
            p = latlon(la, lo, self.R + 0.045)
            q = p.to_track_quat("Z", "Y")
            s = rnd.uniform(0.7, 1.25)
            for c in (c1, c2):
                o = bpy.data.objects.new("gt", c)
                bpy.context.scene.collection.objects.link(o)
                o.location = p
                o.rotation_mode = "QUATERNION"
                o.rotation_quaternion = q
                o.scale = (s,) * 3
            n += 1
        # わたの くも
        w = felt("#ffffff", 0.7, 0.7)
        self.clouds = []
        for la, lo in ((22, 118), (30, 165), (8, 140), (48, 150), (36, 70), (45, 5), (58, -20), (74, 80), (52, 40), (20, 30)):
            g = grp(None)
            g.location = latlon(la, lo, self.R + 0.42)
            g.rotation_mode = "QUATERNION"
            g.rotation_quaternion = g.location.to_track_quat("Z", "Y")
            for k in range(4):
                obj(ball(0.13 - 0.02 * abs(k - 1.5), 0.10, 0.085, 16, 10), w, g, (0.13 * (k - 1.5), 0.03 * (k % 2), 0.02 * (k % 2)), fuzz=0.02)
            self.clouds.append((g, la, lo))

    def mask(self, la, lo):
        x = int((lo + 180) / 360 * (self.W - 1)) % self.W
        y = min(self.H - 1, max(0, int((la + 90) / 180 * (self.H - 1))))
        return self.px[y, x]

    def set(self, t, fin=0.0):
        self.gain.inputs[1].default_value = fin
        for i, (g, la, lo) in enumerate(self.clouds):
            g.location = latlon(la, lo + t * 0.9, self.R + 0.42)
            g.rotation_quaternion = g.location.to_track_quat("Z", "Y")


# ---------- まど（そとから みる） ----------
class WindowFront:
    def __init__(self):
        wall = felt("#d98f6c", 0.4)
        x0, x1, z0, z1 = -1.15, 1.15, 0.78, 2.32
        for (cx, cz, w, h) in ((-3.6, 1.6, 4.9, 6.4), (3.6, 1.6, 4.9, 6.4), (0, z0 - 1.5, 2.3, 3.0), (0, z1 + 1.2, 2.3, 2.4)):
            obj(rbox(w, 0.24, h, 0.02), wall, None, (cx, 0.12, cz))
        # いたの すじ
        ln = felt("#c47a58", 0.3)
        for k in range(12):
            z = -0.6 + k * 0.36
            for cx, w in (((-3.6), 4.9), (3.6, 4.9)):
                obj(rbox(w, 0.02, 0.022, 0.008), ln, None, (cx, -0.005, z))
        fr = felt("#fff4e2", 0.3)
        obj(rbox(2.62, 0.2, 0.16, 0.05), fr, None, (0, -0.03, z1 + 0.04), fuzz=0.012)
        obj(rbox(0.16, 0.2, 1.7, 0.05), fr, None, (x0 - 0.05, -0.03, 1.55), fuzz=0.012)
        obj(rbox(0.16, 0.2, 1.7, 0.05), fr, None, (x1 + 0.05, -0.03, 1.55), fuzz=0.012)
        obj(rbox(2.8, 0.42, 0.14, 0.05), fr, None, (0, -0.1, z0 - 0.04), fuzz=0.012)
        # まどわくの ゆき
        rnd = random.Random(2)
        for i in range(15):
            x = -1.32 + i * 0.19
            if abs(x) < 0.62:
                continue
            obj(ball(0.15, 0.13, rnd.uniform(0.06, 0.10), 18, 10), snow_mat(), None, (x, -0.2, z0 + 0.04))
        for i in range(16):
            obj(ball(0.15, 0.13, rnd.uniform(0.07, 0.12), 18, 10), snow_mat(), None, (-1.38 + i * 0.184, -0.05, z1 + 0.13))
        # あかい りぼんと ひいらぎ、でんきゅう
        self.bulbs = []
        cols = ["#ffcf4a", "#ff5a5a", "#6fd0ff", "#ff9ad0", "#8dff9a"]
        pts = []
        for i in range(41):
            u = i / 40
            x = -2.9 + 5.8 * u
            pts.append((x, -0.16, 2.80 - 0.16 * abs(math.sin(u * math.pi * 5))))
        obj(tube(pts, 0.012, 2, 6), felt("#2f5b43"), None)
        for i in range(1, 40, 2):
            c = (i // 2) % 5
            m = glow(cols[c], 4, f"wb{c}")
            p = Vector(pts[i])
            obj(ball(0.05, 0.05, 0.065, 12, 8), m, None, p + Vector((0, -0.01, -0.07)))
            self.bulbs.append(m)
        # へやの なか
        cream = felt("#ffe3b8", 0.2)
        obj(rbox(6, 0.1, 5, 0.02), cream, None, (0, 3.0, 1.6))
        obj(rbox(6, 3, 0.1, 0.02), felt("#b07a4e"), None, (0, 1.6, -0.05))
        obj(rbox(0.1, 3, 5, 0.02), cream, None, (-2.2, 1.6, 1.6))
        obj(rbox(0.1, 3, 5, 0.02), cream, None, (2.2, 1.6, 1.6))
        obj(rbox(6, 3, 0.1, 0.02), cream, None, (0, 1.6, 3.3))
        self.tree = XmasTree((-0.95, 2.1, 0.12), 0.95)
        # カーテン
        for s in (-1, 1):
            for k in range(4):
                x = s * (1.10 - 0.085 * k)
                obj(tube([(x, 0.34, 2.45), (x - s * 0.02, 0.36, 1.9), (x + s * 0.10 * (k / 3), 0.34, 1.45), (x + s * 0.02, 0.36, 0.6)], [0.07, 0.075, 0.055, 0.08], 6, 14), felt("#e4606e" if k % 2 else "#ec7480"), None, fuzz=0.012)
        lamp("AREA", (0.3, 1.7, 3.0), 95, "#ffc981", 1.6, (0, 1.2, 0.8))
        lamp("POINT", (0.75, -0.0, 2.15), 9, "#ffd9a0", 0.25)

    def set(self, t):
        self.tree.set(t)
        for i, m in enumerate(self.bulbs[:5]):
            set_glow(m, 3.5 + 2.6 * wob(t, 0.45, i * 1.3))


# ---------- こどもべや ----------
class Bedroom:
    def __init__(self, day=False):
        wall = felt("#fff0d2" if day else "#cfd3ee", 0.15, mottle=0.05)
        obj(rbox(9, 0.1, 4.4, 0.02), wall, None, (0, 2.45, 2.1))
        dot = felt("#ffc2cf" if day else "#aeb4e0", 0.15)
        for i in range(17):
            for k in range(6):
                x = -4 + i * 0.5 + 0.25 * (k % 2)
                z = 0.75 + k * 0.55
                if 0.75 < x < 2.65 and 0.9 < z < 2.9:
                    continue
                obj(ball(0.055, 0.012, 0.055, 12, 6), dot, None, (x, 2.395, z))
        obj(rbox(9, 0.06, 0.2, 0.03), felt("#fff8ee"), None, (0, 2.38, 0.12))
        for i in range(12):
            obj(rbox(0.74, 7, 0.1, 0.015), felt(["#c08a58", "#b98150", "#c69263"][i % 3], 0.2), None, (-4.1 + i * 0.75, 0, -0.05))
        obj(lathe(smooth_profile([(0.02, 0), (1.5, 0), (1.55, 0.03), (1.5, 0.05), (0.02, 0.05)], 4), 60, 1.25, 0.62), felt("#f9b9c8"), None, (-0.1, -0.95, 0.0), fuzz=0.04, dens=0.5)
        obj(lathe(smooth_profile([(0.02, 0), (1.12, 0), (1.15, 0.03), (1.12, 0.06), (0.02, 0.06)], 4), 60, 1.25, 0.62), felt("#fff1f3"), None, (-0.1, -0.95, 0.012), fuzz=0.04, dens=0.5)
        # まど
        self.win = grp(None, (1.7, 2.36, 1.9))
        obj(rbox(1.5, 0.03, 1.5, 0.01), glow("#a9dcff" if day else "#1c2f6e", 2.6 if day else 0.8), self.win, (0, 0.02, 0))
        fr = felt("#fffaf0", 0.2)
        for x in (-0.76, 0, 0.76):
            obj(rbox(0.1 if x else 0.06, 0.12, 1.62, 0.03), fr, self.win, (x, -0.03, 0))
        for z in (-0.76, 0, 0.76):
            obj(rbox(1.62, 0.12, 0.1 if z else 0.06, 0.03), fr, self.win, (0, -0.03, z))
        for i in range(8):
            obj(ball(0.13, 0.03, 0.09, 14, 8), snow_mat(), self.win, (-0.62 + i * 0.178, -0.02, -0.66))
        for s in (-1, 1):
            for k in range(4):
                x = s * (0.98 - 0.09 * k)
                obj(tube([(x, -0.12, 0.98), (x, -0.1, 0.2), (x + s * 0.05 * k, -0.12, -0.35), (x, -0.1, -1.05)], [0.07, 0.075, 0.055, 0.08], 6, 14), felt("#ffb13d" if k % 2 else "#ffbd58"), self.win, fuzz=0.012)
        obj(tube([(-1.2, -0.12, 1.02), (1.2, -0.12, 1.02)], 0.03, 3, 10), felt("#b07a4e"), self.win)
        self.tree = XmasTree((-2.15, 1.55, 0), 1.18)
        for i, (x, y, c, r) in enumerate(((-2.75, 0.85, "#5a8fd8", "#ffffff"), (-1.55, 0.9, "#e8484f", "#ffe08a"))):
            gift(None, (x, y, 0), (0.38, 0.34, 0.3), c, r, 20 * (1 - 2 * i))

    def bed(self, x=0.75, y=0.75):
        g = grp(None, (x, y, 0), name="bed")
        wood = felt("#d9a066", 0.25)
        obj(rbox(2.5, 1.25, 0.24, 0.06), wood, g, (0, 0, 0.26))
        obj(rbox(0.14, 1.32, 1.05, 0.07), wood, g, (-1.27, 0, 0.55))
        obj(rbox(0.14, 1.32, 0.72, 0.07), wood, g, (1.27, 0, 0.38))
        obj(rbox(2.36, 1.14, 0.24, 0.1), felt("#fffaf2"), g, (0, 0, 0.46), fuzz=0.01)
        obj(ball(0.36, 0.48, 0.15), felt("#ffffff"), g, (-0.85, 0, 0.64), (0, 14, 0), fuzz=0.015)
        return g

    def set(self, t):
        self.tree.set(t)


def blanket(parent):
    """ねている こどもの うえの もうふ（キルト）"""
    nx, ny = 60, 40
    v, f = [], []
    x0 = -0.64
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = x0 + 1.85 * i / nx, -0.66 + 1.32 * j / ny
            e = clamp(1 - (abs(y) / 0.40) ** 2.2) ** 0.6 if abs(y) < 0.40 else 0
            h = 0.62 + 0.45 * e * (1 - 0.45 * clamp((x + 0.3) / 1.3)) * ease((1.15 - x) / 0.4 + 0.2)
            q = 0.025 * abs(math.sin(x * 9)) ** 0.5 + 0.025 * abs(math.sin(y * 9)) ** 0.5
            edge = clamp((abs(y) - 0.52) / 0.14)
            v.append((x, y, h + q - 0.26 * edge**1.5))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            f.append((a, a + 1, a + nx + 2, a + nx + 1))
    b = obj(_mesh("blanket", v, f), felt("#7fb4e8"), parent, fuzz=0.016)
    m = b.modifiers.new("s", "SOLIDIFY")
    m.thickness = 0.05
    obj(tube([(x0, -0.62, 0.52), (x0 - 0.02, -0.40, 0.70), (x0 - 0.02, 0, 1.12), (x0 - 0.02, 0.40, 0.70), (x0, 0.62, 0.52)], 0.075, 8, 14), felt("#fff6e0"), parent, fuzz=0.025)
    for i, (x, y) in enumerate(((0.0, -0.32), (0.45, -0.38), (0.9, -0.34), (0.22, 0.0), (0.68, 0.02))):
        h = 0.62 + 0.45 * clamp(1 - (abs(y) / 0.40) ** 2.2) ** 0.6 * (1 - 0.45 * clamp((x + 0.3) / 1.3))
        s = obj(star_mesh(0.085, 0.25), felt("#ffe27a", 0.2), parent, (x, y - 0.035, h + 0.055), (-58 if y < -0.2 else -90, 0, 0))
    return b


# ---------- サンタさんの いえ ----------
class CabinRoom:
    def __init__(self):
        logs = ["#a8703f", "#9c6637", "#b07a48"]
        for k in range(13):
            obj(tube([(-5, 2.5, 0.15 + k * 0.3), (5, 2.5, 0.15 + k * 0.3)], 0.165, 2, 14), felt(logs[k % 3], 0.4), None)
        for i in range(14):
            obj(rbox(0.74, 7, 0.1, 0.015), felt(["#8a5a34", "#7f512d", "#93623b"][i % 3], 0.3), None, (-4.8 + i * 0.75, 0, -0.05))
        obj(lathe(smooth_profile([(0.02, 0), (1.5, 0), (1.55, 0.03), (1.5, 0.05), (0.02, 0.05)], 4), 60, 1.2, 0.65), felt("#c43a3f"), None, (0, -0.2, 0), fuzz=0.04, dens=0.5)
        obj(lathe(smooth_profile([(0.02, 0), (1.18, 0), (1.2, 0.03), (1.18, 0.06), (0.02, 0.06)], 4), 60, 1.2, 0.65), felt("#f6ead6"), None, (0, -0.2, 0.01), fuzz=0.04, dens=0.5)
        # だんろ
        f = grp(None, (-2.05, 1.95, 0))
        st = ["#8f8f9c", "#a3a3ae", "#7f7f8d"]
        rnd = random.Random(3)
        for s in (-1, 1):
            for k in range(5):
                obj(rbox(0.36, 0.5, 0.27, 0.09), felt(st[(k + s) % 3], 0.6), f, (s * 0.66, 0, 0.14 + k * 0.27))
        for i in range(5):
            obj(rbox(0.36, 0.52, 0.28, 0.09), felt(st[i % 3], 0.6), f, (-0.68 + i * 0.34, 0, 1.46))
        for k in range(6):
            obj(rbox(1.2, 0.42, 0.27, 0.08), felt(st[k % 3], 0.6), f, (0, 0.1, 1.95 + k * 0.27))
        obj(rbox(1.9, 0.7, 0.13, 0.05), felt("#7a4a2a", 0.4), f, (0, -0.06, 1.68))
        obj(rbox(1.0, 0.1, 1.3, 0.02), plain("#1c1210", 0.9), f, (0, 0.24, 0.65))
        self.fl = []
        for i, (x, h, c) in enumerate(((-0.24, 0.52, "#ff7a1f"), (0.0, 0.78, "#ff9a2a"), (0.24, 0.56, "#ff7a1f"), (-0.10, 0.42, "#ffd24a"), (0.13, 0.46, "#ffd24a"))):
            o = obj(lathe(smooth_profile([(0.02, 0), (0.15, 0.06), (0.17, 0.2), (0.10, 0.5), (0.01, 0.95)]), 20, 1, 0.5), glow(c, 1.35), f, (x, -0.02 - 0.05 * (i > 2), 0.16))
            o.scale = (1, 1, h)
            self.fl.append((o, h))
        for x in (-0.2, 0.2):
            obj(tube([(x - 0.25, -0.05, 0.1), (x + 0.25, -0.02, 0.12)], 0.075, 3, 12), felt("#6b4326", 0.6), f)
        for i, c in enumerate(("#d0252b", "#3f7d4a", "#d0252b")):  # くつした
            q = grp(f, (-0.55 + i * 0.55, -0.42, 1.60))
            obj(tube([(0, 0, 0), (0, 0, -0.26), (0.03, -0.02, -0.36), (0.14, -0.04, -0.40)], [0.075, 0.08, 0.09, 0.07], 5, 14), felt(c), q, fuzz=0.012)
            obj(ball(0.10, 0.10, 0.055), felt("#ffffff"), q, (0, 0, 0.0), fuzz=0.025)
        self.fire = lamp("POINT", (-2.0, 1.2, 0.7), 90, "#ff8a3a", 0.3)
        # まど
        w = grp(None, (1.95, 2.28, 2.0))
        obj(rbox(1.3, 0.05, 1.3, 0.01), glow("#20357c", 0.9), w)
        fr = felt("#f6ead6", 0.3)
        for x in (-0.66, 0, 0.66):
            obj(rbox(0.12 if x else 0.06, 0.16, 1.44, 0.03), fr, w, (x, -0.04, 0))
        for z in (-0.66, 0, 0.66):
            obj(rbox(1.44, 0.16, 0.12 if z else 0.06, 0.03), fr, w, (0, -0.04, z))
        for i in range(8):
            obj(ball(0.13, 0.05, 0.10, 14, 8), snow_mat(), w, (-0.55 + i * 0.157, -0.02, -0.56))
        # たな
        for z in (1.35, 2.15):
            obj(rbox(1.25, 0.34, 0.07, 0.02), felt("#7a4a2a", 0.4), None, (3.45, 2.15, z))
        for i in range(3):
            gift(None, (3.1 + i * 0.36, 2.12, 1.385), (0.27, 0.24, 0.2 + 0.07 * (i % 2)), ["#5a8fd8", "#ffb13d", "#8d6fd0"][i], "#ffffff", 8 * i)
        for i in range(2):
            gift(None, (3.2 + i * 0.42, 2.12, 2.185), (0.3, 0.25, 0.26), ["#3f9a68", "#e8609a"][i], "#ffe08a", -9 * i)
        # つくえ
        obj(rbox(1.5, 0.75, 0.09, 0.03), felt("#b9824c", 0.3), None, (2.05, 0.35, 0.62))
        for x in (1.42, 2.68):
            for y in (0.08, 0.62):
                obj(tube([(x, y, 0), (x, y, 0.6)], 0.05, 2, 10), felt("#8a5a34"), None)
        self.tree = XmasTree((-3.55, 1.35, 0), 1.2)

    def set(self, t):
        self.tree.set(t)
        for i, (o, h) in enumerate(self.fl):
            o.scale.z = h * (1 + 0.16 * wob(t, 2.3, i * 1.9))
            o.scale.x = 1 + 0.10 * wob(t, 3.1, i)
        self.fire.data.energy = 90 * (1 + 0.10 * wob(t, 2.7) + 0.06 * wob(t, 4.3))


def log_house(loc=(0, 0, 0), s=1.0, rotz=0):
    """サンタさんの いえ（そとがわ）"""
    g = house(None, loc, s, "#a8703f", "#8c3b30", rotz, True, True, 1.7, 1.3, 1.0)
    for k in range(5):
        z = 0.1 + k * 0.2
        obj(tube([(-0.88, -0.66, z), (0.88, -0.66, z)], 0.075, 2, 10), felt(["#a8703f", "#96602f"][k % 2], 0.4), g, (0, 0.045, 0))
    obj(lathe(smooth_profile([(0.10, -0.02), (0.135, 0), (0.10, 0.02)], 4), 24), felt("#3f7d4a", 0.6), g, (0, -0.70, 0.52), (90, 0, 0), fuzz=0.02)
    return g


# ---------- そり ----------
def _extrude(profile, width, bev=0.03):
    """よこがお（y, z）を x に あつみを つけて のばす"""
    n = len(profile)
    v = [(-width / 2, y, z) for y, z in profile] + [(width / 2, y, z) for y, z in profile]
    f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    me = _mesh("ext", v, f)
    return me


class Sleigh:
    def __init__(self, parent=None):
        g = self.root = grp(parent, name="sleigh")
        red = felt("#c8202a", 0.3)
        gold = plain("#f2b632", 0.3, 1.0)
        side = catmull([(0, y, z) for y, z in ((-0.95, 0.98), (-0.78, 0.62), (-0.45, 0.62), (-0.05, 0.72), (0.45, 1.05), (0.85, 1.38), (0.98, 1.28), (0.92, 0.75), (0.72, 0.36), (0.2, 0.28), (-0.45, 0.28), (-0.88, 0.45), (-1.12, 0.85), (-1.08, 1.02))], 5)
        prof = [(p.y, p.z) for p in side]
        for s in (-1, 1):
            o = obj(_extrude(prof, 0.09), red, g, (s * 0.56, 0, 0))
            b = o.modifiers.new("b", "BEVEL")
            b.width, b.segments, b.limit_method = 0.025, 3, "ANGLE"
            top = [(s * 0.56, p.y, p.z + 0.015) for p in side[: 5 * 6 + 1]]
            obj(tube(top, 0.045, 1, 10), gold, g)
            run = [(s * 0.5, -1.25, 0.42), (s * 0.5, -1.38, 0.22), (s * 0.5, -1.05, 0.05), (s * 0.5, 0, 0.03), (s * 0.5, 1.05, 0.05)]
            obj(tube(run, 0.04, 8, 10), gold, g)
            for y in (-0.55, 0.45):
                obj(tube([(s * 0.5, y, 0.04), (s * 0.53, y, 0.32)], 0.032, 2, 8), gold, g)
            obj(star_mesh(0.14, 0.2), felt("#ffd84a", 0.2), g, (s * 0.615, 0.45, 0.72), (0, 0, s * 90))
        obj(rbox(1.08, 1.7, 0.1, 0.04), red, g, (0, 0.0, 0.36))
        obj(rbox(1.08, 0.1, 0.62, 0.04), red, g, (0, -0.98, 0.70), (22, 0, 0))
        obj(rbox(1.08, 0.12, 0.98, 0.05), red, g, (0, 0.88, 0.86), (-8, 0, 0))
        # プレゼントの ふくろ
        self.sack = grp(g, (0, 0.52, 0.42))
        obj(lathe(smooth_profile([(0.02, 0), (0.42, 0.02), (0.52, 0.3), (0.50, 0.62), (0.40, 0.88), (0.43, 1.0)]), 32, 0.95, 0.72), felt("#a9713f", 0.6), self.sack, fuzz=0.02)
        self.gifts = []
        for i, (x, y, z, c, r) in enumerate(((-0.2, 0, 0.86, "#5a8fd8", "#ffffff"), (0.17, -0.06, 0.90, "#ff9fc0", "#ffffff"), (0.0, 0.1, 1.06, "#ffcf4a", "#e8484f"), (-0.02, -0.16, 0.84, "#57b27a", "#ffe08a"))):
            q = gift(self.sack, (x, y, z), (0.3, 0.28, 0.27), c, r, 25 * i)
            q.rotation_euler.x = math.radians([12, -14, 8, 20][i])
            self.gifts.append(q)


class Team:
    """そり + サンタさん + トナカイ 2とう。-Y へ すすむ"""

    def __init__(self, loc=(0, 0, 0), rotz=0, santa=True):
        g = self.root = grp(None, loc, (0, 0, rotz), name="team")
        self.sl = Sleigh(g)
        self.santa = None
        if santa:
            q = grp(self.sl.root, (0, -0.22, 0.32))
            q.scale = (0.82,) * 3
            self.santa = Santa(q)
        self.deer = [Reindeer(g, (-0.46, -2.75, 0), "#d0252b", 0), Reindeer(g, (0.46, -2.55, 0), "#2f8a57", 1, "#b27a4e")]
        gold = felt("#c98a2e")
        for d, x in zip(self.deer, (-0.46, 0.46)):
            obj(tube([(x, -2.35 if x < 0 else -2.15, 0.95), (x * 0.95, -1.7, 0.78), (x * 0.8, -1.05, 0.78)], 0.025, 6, 8), gold, g)
            obj(lathe([(0.365, -0.05), (0.385, 0), (0.365, 0.05)], 32), gold, d.body, (0, 0.05, 0.05), (90, 0, 0))

    def set(self, t, amp=0, mood="open", run=1.0, f=1.7):
        for i, d in enumerate(self.deer):
            d.set(t + i, 0, "open")
            d.run(t, f, run, i * 1.1)
            d.neck.rotation_euler.x = 0.10 + 0.07 * run * wob(t, f, i)
        if self.santa:
            self.santa.set(t, amp, mood)
