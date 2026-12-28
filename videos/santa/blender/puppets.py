"""とうじょうする 人形たち。かおは -Y（カメラの ほう）を むく。"""

import math
import random

from kit import *

SKIN = "#f7c9a8"
BLUSH = "#f08a84"
RED = "#d0252b"
CREAM = "#fff6e6"
DARK = "#2a1c1a"


class Face:
    """め・くち。amp（こえの おおきさ 0〜1）で くちが ひらく"""

    def __init__(self, head, r, eye_y, eye_dx, eye_z, eye_r, mouth_z, mouth_y, mouth_w, seed=0, lashes=False):
        self.seed = seed
        self.openg = grp(head)
        self.happy = grp(head)
        self.sleep = grp(head)
        bead = plain("#17100f", 0.12, coat=1.0)
        self.eyes = []
        for s in (-1, 1):
            e = grp(self.openg, (s * eye_dx, eye_y, eye_z))
            obj(ball(eye_r, eye_r * 0.6, eye_r * 1.15, 20, 12), bead, e)
            obj(ball(eye_r * 0.3, eye_r * 0.2, eye_r * 0.3, 10, 6), glow("#ffffff", 1.4), e, (-eye_r * 0.3, -eye_r * 0.52, eye_r * 0.45))
            obj(ball(eye_r * 0.14, eye_r * 0.1, eye_r * 0.14, 8, 5), glow("#ffffff", 1.0), e, (eye_r * 0.32, -eye_r * 0.55, -eye_r * 0.3))
            if lashes:
                for k in (0, 1):
                    a = math.radians(38 + 24 * k)
                    p = Vector((s * math.cos(a) * eye_r * 1.0, -eye_r * 0.2, math.sin(a) * eye_r * 1.1))
                    obj(tube([p, p * 1.3 + Vector((0, 0, eye_r * 0.12))], eye_r * 0.09, 3, 6), bead, e)
            self.eyes.append(e)
            w = eye_r * 1.25
            up = [(-w, 0, -w * 0.35), (0, -eye_r * 0.25, w * 0.55), (w, 0, -w * 0.35)]
            dn = [(-w, 0, w * 0.25), (0, -eye_r * 0.25, -w * 0.5), (w, 0, w * 0.25)]
            obj(tube(up, eye_r * 0.2, 6, 8), bead, self.happy, (s * eye_dx, eye_y - eye_r * 0.15, eye_z))
            obj(tube(dn, eye_r * 0.18, 6, 8), bead, self.sleep, (s * eye_dx, eye_y - eye_r * 0.15, eye_z))
        w = mouth_w
        self.smile = grp(head, (0, mouth_y, mouth_z))
        curve = [(w * k / 4, w * (0.24 * (k / 4) ** 2 - 0.12), w * (0.5 * (k / 4) ** 2 - 0.18)) for k in range(-4, 5)]
        obj(tube(curve, w * 0.12, 3, 10), felt("#a03a35", 0.1), self.smile)
        self.mouth = grp(head, (0, mouth_y, mouth_z))
        obj(ball(w * 0.95, w * 0.35, w * 0.8, 20, 12), plain("#7a1f22", 0.7), self.mouth)
        obj(ball(w * 0.6, w * 0.3, w * 0.36, 16, 10), felt("#ef7f7f", 0.1), self.mouth, (0, -w * 0.12, -w * 0.38))
        self.set(0, 0)

    def set(self, t, amp=0.0, mood="open", look=(0, 0)):
        blink = ((t + self.seed * 0.77) % 3.3) < 0.13
        if mood == "open" and blink:
            mood = "sleep"
        show(self.openg, mood == "open")
        show(self.happy, mood == "happy")
        show(self.sleep, mood == "sleep")
        for e in self.eyes:
            e.delta_location = (look[0] * 0.02, 0, look[1] * 0.02)
        on = amp > 0.12
        show(self.smile, not on)
        show(self.mouth, on)
        self.mouth.scale = (0.75 + 0.3 * amp, 1, 0.35 + 0.85 * amp)


class Santa:
    def __init__(self, parent=None, loc=(0, 0, 0), hat=True):
        g = self.root = grp(parent, loc, name="santa")
        red, white, skin = felt(RED), felt("#fbf7f0", 0.5), felt(SKIN, 0.15, sheen=0.25)
        blk = felt("#2b2627", 0.3)
        # からだ
        self.body = grp(g)
        prof = smooth_profile([(0.02, 0.30), (0.55, 0.30), (0.72, 0.42), (0.76, 0.66), (0.66, 0.98), (0.47, 1.26), (0.32, 1.42), (0.02, 1.46)])
        obj(lathe(prof, 48, 1, 0.88), red, self.body, fuzz=0.022)
        obj(lathe(smooth_profile([(0.60, 0.26), (0.76, 0.27), (0.80, 0.36), (0.76, 0.45), (0.60, 0.46)]), 48, 1, 0.9), white, self.body, fuzz=0.045)
        obj(lathe(smooth_profile([(0.70, 0.66), (0.775, 0.67), (0.785, 0.74), (0.755, 0.81), (0.68, 0.82)]), 48, 1, 0.88), blk, self.body, fuzz=0.01)
        obj(rbox(0.28, 0.07, 0.24, 0.05), plain("#f2b632", 0.28, 1.0), self.body, (0, -0.695, 0.745), (4, 0, 0))
        obj(rbox(0.16, 0.08, 0.13, 0.03), blk, self.body, (0, -0.70, 0.745), (4, 0, 0))
        # あし
        for s in (-1, 1):
            obj(tube([(s * 0.27, 0, 0.38), (s * 0.28, 0, 0.16)], 0.17, 4), red, g)
            obj(ball(0.21, 0.29, 0.17), plain("#2a2224", 0.45), g, (s * 0.29, -0.07, 0.14))
        # あたま
        self.head = grp(self.body, (0, 0, 1.44))
        h = self.head
        obj(ball(0.42, 0.39, 0.40), skin, h, (0, 0, 0.30))
        self.ears = []
        for s in (-1, 1):
            e = grp(h, (s * 0.43, -0.03, 0.335))
            obj(ball(0.095, 0.14, 0.175), skin, e, (s * 0.07, 0, 0), (0, 0, s * 25))
            obj(ball(0.055, 0.07, 0.115), felt("#ee8f80", 0.15), e, (s * 0.10, -0.095, 0), (0, 0, s * 25))
            self.ears.append(e)
        for s in (-1, 1):
            obj(ball(0.085, 0.04, 0.07), felt(BLUSH, 0.1), h, (s * 0.235, -0.31, 0.26), (0, 0, s * 32))
        obj(ball(0.092, 0.09, 0.083), felt("#ef8f7d", 0.15), h, (0, -0.42, 0.29), fuzz=0.008)
        self.face = Face(h, 0.42, -0.375, 0.155, 0.375, 0.056, 0.085, -0.478, 0.098, seed=1)
        wool = felt("#fdfbf6", 0.7, 0.7)
        rnd = random.Random(4)
        # ひげ（ふわふわの たま を かさねる）
        self.beard = grp(h, (0, 0, 0.16))
        for row, (z, w, y, r) in enumerate([(0.07, 0.36, -0.13, 0.13), (-0.06, 0.33, -0.25, 0.155), (-0.20, 0.25, -0.31, 0.16), (-0.33, 0.14, -0.33, 0.14), (-0.44, 0.02, -0.33, 0.10)]):
            cnt = [7, 6, 5, 3, 1][row]
            for i in range(cnt):
                u = 0 if cnt == 1 else i / (cnt - 1) * 2 - 1
                if row == 0 and abs(u) < 0.5:
                    continue
                a = u * 1.25
                x = math.sin(a) * w * 1.12
                yy = y * math.cos(a * 0.9) - 0.03
                obj(ball(r * rnd.uniform(0.92, 1.08), r * 0.9, r * 1.05, 20, 12), wool, self.beard, (x, yy, z + 0.05 * u * u), fuzz=0.05, dens=0.9, seed=row * 9 + i)
        self.mous = []
        for s in (-1, 1):
            q = grp(h, (0, -0.42, 0.215))
            obj(tube([(s * 0.02, 0, 0), (s * 0.13, 0.0, -0.005), (s * 0.27, 0.08, 0.045)], [0.062, 0.07, 0.03], 6), wool, q, fuzz=0.035, dens=1.2)
            self.mous.append(q)
            obj(tube([(s * 0.075, -0.375, 0.475), (s * 0.15, -0.365, 0.51), (s * 0.23, -0.315, 0.475)], [0.026, 0.034, 0.02], 5, 10), wool, h, fuzz=0.03, dens=1.4)
        obj(ball(0.36, 0.30, 0.26, 24, 16), wool, h, (0, 0.13, 0.20), fuzz=0.04)
        # ぼうし
        self.hat = grp(h, (0, 0.02, 0.52), (-9, 0, 0))
        obj(lathe(smooth_profile([(0.36, -0.06), (0.435, -0.04), (0.455, 0.03), (0.43, 0.10), (0.34, 0.12)]), 40), white, self.hat, fuzz=0.045)
        obj(lathe(smooth_profile([(0.40, 0.04), (0.385, 0.18), (0.30, 0.36), (0.20, 0.50)]), 40), red, self.hat, fuzz=0.02)
        self.tip = grp(self.hat, (0, 0, 0.46))
        obj(tube([(0, 0, 0.0), (0.05, 0, 0.12), (0.20, -0.01, 0.17), (0.34, -0.03, 0.05)], [0.215, 0.165, 0.11, 0.065], 6, 24), red, self.tip, fuzz=0.02)
        obj(ball(0.105), white, self.tip, (0.39, -0.04, -0.03), fuzz=0.05)
        # うで
        self.arms = []
        for s in (-1, 1):
            a = grp(self.body, (s * 0.44, -0.04, 1.20))
            obj(tube([(0, 0, 0), (0, 0, -0.26), (0, 0, -0.48)], [0.17, 0.165, 0.15], 6, 20), red, a, fuzz=0.02)
            obj(ball(0.185, 0.185, 0.085), white, a, (0, 0, -0.50), fuzz=0.045)
            obj(ball(0.135, 0.12, 0.155), felt("#3f7d4a"), a, (0, 0, -0.64), fuzz=0.015)
            obj(ball(0.055, 0.055, 0.085), felt("#3f7d4a"), a, (-s * 0.11, -0.03, -0.59), (0, s * 28, 0), fuzz=0.012)
            self.arms.append(a)
        self.rest()

    def rest(self, t=0):
        for s, a in zip((-1, 1), self.arms):
            aim(a, (s * 0.45, -0.25, -1))

    def set(self, t, amp=0, mood="open", look=(0, 0)):
        self.face.set(t, amp, mood, look)
        self.beard.rotation_euler.x = -0.10 * amp
        for s, m in zip((-1, 1), self.mous):
            m.rotation_euler.y = -s * 0.22 * amp
            m.location.z = 0.215 + 0.018 * amp
        self.tip.rotation_euler.y = 0.07 * wob(t, 0.55)


class Girl:
    def __init__(self, parent=None, loc=(0, 0, 0)):
        g = self.root = grp(parent, loc, name="girl")
        pink, purple, skin = felt("#f58db4"), felt("#7a68c8"), felt("#fbd2b4", 0.12, sheen=0.25)
        hair = felt("#5b3423", 0.6, 1.2)
        self.legs = []
        for s in (-1, 1):
            l = grp(g, (s * 0.13, 0, 0.42))
            obj(tube([(0, 0, 0), (0, 0, -0.26)], 0.105, 4), purple, l, fuzz=0.012)
            obj(ball(0.115, 0.165, 0.085), felt("#ffffff"), l, (0, -0.045, -0.345), fuzz=0.025)
            self.legs.append(l)
        self.body = grp(g, (0, 0, 0.36))
        obj(lathe(smooth_profile([(0.02, 0), (0.30, 0.0), (0.345, 0.06), (0.30, 0.25), (0.21, 0.44), (0.12, 0.54), (0.02, 0.56)]), 40, 1, 0.85), pink, self.body, fuzz=0.018)
        obj(lathe(smooth_profile([(0.10, 0.49), (0.17, 0.48), (0.185, 0.53), (0.15, 0.57), (0.08, 0.57)]), 30), felt("#fff3f6"), self.body, fuzz=0.02)
        for k in range(2):
            obj(ball(0.028, 0.015, 0.028, 12, 8), felt("#fff3f6"), self.body, (0, -0.245 - 0.02 * (1 - k), 0.32 - 0.12 * k))
        self.head = grp(self.body, (0, 0, 0.55))
        h = self.head
        obj(ball(0.40, 0.37, 0.37), skin, h, (0, 0, 0.32))
        for s in (-1, 1):
            obj(ball(0.05, 0.065, 0.075), skin, h, (s * 0.395, -0.02, 0.28))
            obj(ball(0.07, 0.03, 0.052), felt(BLUSH, 0.1), h, (s * 0.225, -0.305, 0.215), (0, 0, s * 32))
        obj(ball(0.028, 0.025, 0.022, 14, 8), felt("#f3ab8e", 0.1), h, (0, -0.375, 0.265))
        self.face = Face(h, 0.4, -0.335, 0.145, 0.315, 0.056, 0.165, -0.345, 0.062, seed=2, lashes=True)
        # かみのけ：うしろの ドーム + まえがみ + よこ と うしろの ながい ふさ
        cap = ball(0.435, 0.415, 0.405, 40, 28)
        import bmesh

        bm = bmesh.new()
        bm.from_mesh(cap)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -0.10 and v.co.z < 0.13 or v.co.z < -0.26], context="VERTS")
        bm.to_mesh(cap)
        bm.free()
        obj(cap, hair, h, (0, 0.03, 0.345), fuzz=0.022)
        obj(ball(0.375, 0.36, 0.20), hair, h, (0, 0.01, 0.645), fuzz=0.022)
        for i in range(7):
            a = -1.05 + i * 0.35
            x0, y0 = math.sin(a) * 0.20, -math.cos(a) * 0.20 + 0.0
            x1, y1 = math.sin(a) * 0.385, -math.cos(a) * 0.36
            x2, y2 = math.sin(a) * 0.40, -math.cos(a) * 0.385
            zz = 0.455 - 0.05 * abs(i - 3) / 3 - (0.02 if i % 2 else 0)
            obj(tube([(x0, y0, 0.735), (x1, y1, 0.625), (x2, y2, zz)], [0.06, 0.075, 0.032], 6, 14), hair, h, fuzz=0.018)
        self.locks = []
        for i in range(11):
            a = math.radians(-112 + i * 22.4)
            q = grp(h, (math.sin(a) * 0.36, 0.06 + math.cos(a) * 0.32, 0.36))
            L = 0.62 if 1 < i < 9 else 0.54
            ox, oy = math.sin(a) * 0.05, math.cos(a) * 0.05
            obj(tube([(0, 0, 0.1), (ox, oy, -0.12), (ox * 1.5, oy * 1.5, -0.36), (ox * 0.4, oy * 0.6, -L)], [0.085, 0.10, 0.09, 0.035], 6, 14), hair, q, fuzz=0.02)
            self.locks.append(q)
        # おはなの かみどめ
        f = grp(h, (0.31, -0.335, 0.60), (-22, 22, 38))
        for i in range(5):
            a = i * 2 * math.pi / 5
            obj(ball(0.058, 0.03, 0.058, 16, 10), felt("#ff6fa5"), f, (math.sin(a) * 0.062, 0, math.cos(a) * 0.062), fuzz=0.01)
        obj(ball(0.04, 0.035, 0.04, 16, 10), felt("#ffd24a"), f, (0, -0.015, 0), fuzz=0.01)
        self.arms = []
        for s in (-1, 1):
            a = grp(self.body, (s * 0.20, -0.02, 0.44))
            obj(tube([(0, 0, 0), (0, 0, -0.15), (0, 0, -0.29)], [0.075, 0.08, 0.085], 5), pink, a, fuzz=0.014)
            obj(ball(0.068, 0.062, 0.075), skin, a, (0, 0, -0.37))
            self.arms.append(a)
        self.rest()

    def rest(self, t=0):
        for s, a in zip((-1, 1), self.arms):
            aim(a, (s * 0.55, -0.12, -1))

    def set(self, t, amp=0, mood="open", look=(0, 0)):
        self.face.set(t, amp, mood, look)
        for i, q in enumerate(self.locks):
            q.rotation_euler.x = 0.03 * wob(t, 0.4, i * 0.5)


class Reindeer:
    def __init__(self, parent=None, loc=(0, 0, 0), scarf="#d0252b", seed=0, tone="#a06a42"):
        g = self.root = grp(parent, loc, name="reindeer")
        fur, cream = felt(tone, 0.6), felt("#f3e3cc", 0.6)
        hoof, horn = felt("#3f2a22", 0.2), felt("#e9d2a8", 0.3)
        self.body = grp(g, (0, 0, 0.72))
        obj(ball(0.36, 0.60, 0.36), fur, self.body, (0, 0.12, 0.05), fuzz=0.035)
        obj(ball(0.25, 0.24, 0.29), cream, self.body, (0, -0.36, -0.01), fuzz=0.05)
        self.tail = grp(self.body, (0, 0.68, 0.16))
        obj(ball(0.09, 0.11, 0.13), cream, self.tail, (0, 0.05, 0.04), fuzz=0.05)
        self.legs = []
        for y in (-0.24, 0.48):
            for s in (-1, 1):
                l = grp(g, (s * 0.20, y, 0.66))
                obj(tube([(0, 0, 0), (0, 0.01, -0.28), (0, 0, -0.50)], [0.115, 0.085, 0.075], 5), fur, l, fuzz=0.02)
                obj(ball(0.095, 0.105, 0.075), hoof, l, (0, -0.01, -0.585))
                self.legs.append(l)
        self.neck = grp(self.body, (0, -0.36, 0.16))
        obj(tube([(0, 0.04, -0.08), (0, -0.05, 0.16), (0, -0.10, 0.36)], [0.22, 0.17, 0.16], 6, 20), fur, self.neck, fuzz=0.03)
        obj(lathe(smooth_profile([(0.15, -0.07), (0.225, -0.06), (0.25, 0), (0.225, 0.06), (0.15, 0.07)]), 32), felt(scarf), self.neck, (0, -0.04, 0.14), (14, 0, 0), fuzz=0.02)
        obj(ball(0.065), plain("#f2b632", 0.25, 1.0), self.neck, (0, -0.30, 0.05))
        self.head = grp(self.neck, (0, -0.12, 0.44))
        h = self.head
        obj(ball(0.27, 0.27, 0.27), fur, h, (0, 0, 0.06), fuzz=0.022)
        obj(ball(0.185, 0.21, 0.155), cream, h, (0, -0.22, -0.02), fuzz=0.02)
        self.nose = grp(h, (0, -0.425, 0.055))
        obj(ball(0.082, 0.065, 0.065), plain("#4a2a26", 0.25, coat=0.6), self.nose)
        for s in (-1, 1):
            obj(ball(0.06, 0.03, 0.045), felt(BLUSH, 0.1), h, (s * 0.195, -0.215, 0.02), (0, 0, s * 38))
        self.face = Face(h, 0.27, -0.225, 0.125, 0.135, 0.045, -0.085, -0.375, 0.055, seed=3 + seed)
        self.ears = []
        for s in (-1, 1):
            e = grp(h, (s * 0.21, 0.04, 0.20))
            obj(ball(0.15, 0.045, 0.075), fur, e, (s * 0.12, 0, 0.02), (0, -s * 18, 0), fuzz=0.02)
            obj(ball(0.10, 0.02, 0.045), felt("#f0b7a0", 0.2), e, (s * 0.12, -0.035, 0.02), (0, -s * 18, 0))
            self.ears.append(e)
            a = grp(h, (s * 0.10, 0.04, 0.28))
            obj(tube([(0, 0, 0), (s * 0.12, 0.05, 0.20), (s * 0.22, 0.03, 0.38), (s * 0.18, -0.02, 0.58)], [0.045, 0.042, 0.036, 0.024], 6, 12), horn, a, fuzz=0.008)
            obj(tube([(s * 0.10, 0.04, 0.16), (s * 0.05, -0.06, 0.29), (s * 0.06, -0.09, 0.36)], [0.034, 0.03, 0.022], 5, 10), horn, a, fuzz=0.008)
            obj(tube([(s * 0.20, 0.03, 0.34), (s * 0.32, 0.0, 0.42), (s * 0.36, -0.02, 0.52)], [0.034, 0.03, 0.022], 5, 10), horn, a, fuzz=0.008)

    def set(self, t, amp=0, mood="open", look=(0, 0)):
        self.face.set(t, amp, mood, look)
        self.tail.rotation_euler.x = 0.15 * wob(t, 1.3)

    def run(self, t, f=1.6, k=1.0, ph=0.0):
        for i, l in enumerate(self.legs):
            l.rotation_euler.x = k * 0.7 * wob(t, f, ph + (0 if i < 2 else math.pi * 0.85) + (0.5 if i % 2 else 0))
        self.body.location.z = 0.72 + k * 0.05 * wob(t, f, ph + 1)
        self.body.rotation_euler.x = k * 0.06 * wob(t, f, ph)


class Elf:
    """トントゥ（こびと）。ぼうしと はなと ひげ"""

    def __init__(self, parent=None, loc=(0, 0, 0), hat="#d0252b", coat="#5f7f8f", beard="#f4efe6", braids=False, seed=0):
        g = self.root = grp(parent, loc, name="elf")
        self.body = grp(g)
        obj(lathe(smooth_profile([(0.02, 0.06), (0.24, 0.06), (0.27, 0.14), (0.23, 0.36), (0.15, 0.52), (0.02, 0.56)]), 32), felt(coat), self.body, fuzz=0.02)
        for s in (-1, 1):
            obj(ball(0.10, 0.14, 0.075), felt("#4a3228", 0.2), g, (s * 0.12, -0.05, 0.06), fuzz=0.01)
        self.head = grp(self.body, (0, 0, 0.50))
        h = self.head
        skin = felt(SKIN, 0.15)
        obj(ball(0.20, 0.19, 0.18), skin, h, (0, 0, 0.10))
        obj(ball(0.062, 0.06, 0.056), felt("#f0957d", 0.15), h, (0, -0.215, 0.09), fuzz=0.008)
        self.face = Face(h, 0.2, -0.175, 0.075, 0.135, 0.026, 0.015, -0.20, 0.04, seed=5 + seed)
        w = felt(beard, 0.7)
        if braids:
            for s in (-1, 1):
                for k in range(4):
                    obj(ball(0.062 - 0.006 * k, 0.055, 0.055), w, h, (s * (0.17 + 0.012 * k), -0.09, 0.03 - 0.085 * k), fuzz=0.02)
                obj(ball(0.035), felt("#ffd24a"), h, (s * 0.22, -0.09, -0.29), fuzz=0.01)
        else:
            for i, (x, z, r) in enumerate([(-0.13, 0.0, 0.08), (0.13, 0.0, 0.08), (-0.07, -0.08, 0.09), (0.07, -0.08, 0.09), (0, -0.17, 0.085), (0, -0.26, 0.05)]):
                obj(ball(r, r * 0.8, r * 1.1, 16, 10), w, h, (x, -0.15, z - 0.03), fuzz=0.035, seed=i)
        self.hat = grp(h, (0, 0.0, 0.17))
        obj(lathe(smooth_profile([(0.17, -0.02), (0.235, -0.01), (0.225, 0.05), (0.15, 0.28), (0.07, 0.50), (0.015, 0.62)]), 32, bend=0.22 if seed % 2 else -0.22), felt(hat), self.hat, fuzz=0.018)
        self.arms = []
        for s in (-1, 1):
            a = grp(self.body, (s * 0.17, -0.02, 0.42))
            obj(tube([(0, 0, 0), (0, 0, -0.20)], 0.062, 5), felt(coat), a, fuzz=0.014)
            obj(ball(0.062), felt(hat), a, (0, 0, -0.27), fuzz=0.012)
            self.arms.append(a)
            aim(a, (s * 0.5, -0.2, -1))

    def set(self, t, amp=0, mood="open", look=(0, 0)):
        self.face.set(t, amp, mood, look)


class Star:
    """こえの ほし。ちいさい かおが ついている"""

    n = 0

    def __init__(self, parent=None, loc=(0, 0, 0), r=0.16, color="#ffd84a", light=30, face=True, halo=1.0):
        Star.n += 1
        g = self.root = grp(parent, loc, name="star")
        self.spin = grp(g)
        k = f"star{Star.n}"
        self.mat = star_mat(color, k)
        obj(star_mesh(r), self.mat, self.spin)  # のびちぢみ するので けは つけない
        if face:
            bead = plain("#1e0f06", 0.6, spec=0.1)
            for s in (-1, 1):
                obj(ball(r * 0.10, r * 0.05, r * 0.14, 12, 8), bead, self.spin, (s * r * 0.24, -r * 0.40, r * 0.08))
                obj(ball(r * 0.09, r * 0.03, r * 0.06, 12, 8), glow("#ff9a6a", 1.2), self.spin, (s * r * 0.42, -r * 0.355, -r * 0.07))
            obj(tube([(-r * 0.12, -r * 0.40, -r * 0.09), (0, -r * 0.415, -r * 0.17), (r * 0.12, -r * 0.40, -r * 0.09)], r * 0.028, 5, 6), bead, self.spin)
        for o in self.spin.children:  # じぶんの ひかりで かげを つくらない
            o.visible_shadow = False
        self.halo = obj(_disc(), halo_mat(color, 0.75 * halo, k + "h"), g)
        self.halo.scale = (r * 4.2,) * 3
        self.r = r
        self.halo.visible_shadow = False
        for a in ("visible_diffuse", "visible_glossy"):
            setattr(self.halo, a, False)
        self.light = None
        if light:
            ld = bpy.data.lights.new(k, "POINT")
            ld.energy = light
            ld.color = lin("#ffc75a")[:3]
            ld.shadow_soft_size = r
            self.light = bpy.data.objects.new(k, ld)
            bpy.context.scene.collection.objects.link(self.light)
            self.light.parent = g
            self.light.location = (0, -r * 1.2, 0)
            self.energy = light

    def set(self, t, cam=None, s=1.0):
        self.root.scale = (max(s, 0.001),) * 3
        self.spin.rotation_euler.y = 0.22 * wob(t, 0.7)
        self.spin.rotation_euler.z = 0.25 * wob(t, 0.45, 1)
        if cam:
            d = cam.matrix_world.translation - self.root.matrix_world.translation
            self.halo.rotation_mode = "QUATERNION"
            q = d.to_track_quat("Y", "Z")
            self.halo.location = -(self.root.matrix_world.to_quaternion().inverted() @ d.normalized()) * self.r * 0.6
            self.halo.rotation_quaternion = self.root.matrix_world.to_quaternion().inverted() @ q
            # かおを だいたい カメラへ
            self.spin.rotation_euler.z += math.atan2(d.x, -d.y)
        self.halo.scale = (self.r * (4.2 + 0.25 * wob(t, 1.1)),) * 3
        if self.light:
            self.light.data.energy = self.energy * s * s


def _disc():
    seg = 48
    v = [(math.cos(2 * math.pi * i / seg), 0, math.sin(2 * math.pi * i / seg)) for i in range(seg)]
    me = bpy.data.meshes.new("disc")
    me.from_pydata(v, [], [tuple(range(seg))])
    return me


class Trail:
    """ほしの うしろに のこる きらきら"""

    def __init__(self, n=60, r=0.035, colors=("#ffe27a", "#fff6cf", "#ffc0d8")):
        self.n, self.items = n, []
        rnd = random.Random(11)
        mats = [glow(c, 3.0) for c in colors]
        for i in range(n):
            o = obj(ball(r * rnd.uniform(0.4, 1.0), seg=8, rings=6), mats[i % len(mats)])
            o.visible_shadow = False
            self.items.append((o, Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1)))))

    def set(self, t, posfn, life=1.4, spread=0.16, t0=0.0, fall=0.12):
        """posfn(t) が ほしの ばしょ。i ばんめの つぶは t より すこし まえに うまれた"""
        period = life
        for i, (o, d) in enumerate(self.items):
            phase = i / self.n
            age = ((t / period + phase) % 1.0) * period
            born = t - age
            if born < t0:
                o.hide_render = True
                continue
            o.hide_render = False
            k = age / life
            p = posfn(born)
            o.location = Vector(p) + d * spread * (0.3 + k) - Vector((0, 0, fall * k))
            s = (1 - k) * (0.65 + 0.35 * math.sin(t * 14 + i))
            o.scale = (max(0.01, s),) * 3
