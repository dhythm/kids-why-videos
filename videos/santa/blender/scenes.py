"""13の ばめん。それぞれ build して、update(t) を かえす（t は ばめんの はじめからの びょう）。"""

import math
import random

from mathutils import Matrix, Vector, noise

from kit import *
from kit import _mesh
from puppets import *
from sets import *
from stage import *

CHEER = ["#ffd84a", "#ff8fb6", "#7fd0ff", "#a6e87a", "#c9a0ff", "#ffab5a"]


def night_lights(key=420, color="#ffe0b8", rim=300):
    lamp("AREA", (-4.5, -6, 6.5), key, color, 3.5, (0, 0, 1))
    lamp("AREA", (5, 4, 5), rim, "#8fb0ff", 3, (0, 0, 1))


def star_glide(star, t, cam, pos, s=1.0):
    star.root.location = pos
    bpy.context.view_layer.update()
    star.set(t, cam.o, s)


# 1 ------------------------------------------------------------------
def window(T):
    sky()
    w = WindowFront()
    girl = Girl(None, (0, 0.62, 0.24))
    st = Star(None, r=0.17, light=16)
    tr = Trail(46, 0.026)
    snow = Snowfall(230, ((-3.6, 3.6), (-2.4, -0.35), (-0.6, 3.8)), 0.022, 0.5)
    lamp("AREA", (-3.5, -6, 4.5), 130, "#9db8ff", 3, (0, 0, 1.5))
    lamp("AREA", (2.2, -5, 3), 150, "#ffdcb8", 2, (0, 0, 1.6))
    cam = Cam(50, 2.2)
    ask, end, a3 = T.at("a02"), T.end("a02"), T.at("a03")
    born = end + 0.15
    away = T.end("a03") - 0.5

    def pos(t):
        p = path([(0, 0.05, 1.42), (0.18, -0.35, 1.62), (0.62, -0.6, 1.92), (0.60, -0.62, 1.78)], clamp((t - born) / 2.2))
        p = p + Vector((0.05 * wob(t, 0.5), 0, 0.05 * wob(t, 0.8)))
        k = ramp(t, away, T.dur + 0.4)
        return p + Vector((-1.2 * k, -0.9 * k, 1.9 * k * k))

    def update(t):
        w.set(t)
        snow.set(t, 0.08)
        amp = T.amp("girl", t)
        talk = pulse(t, ask - 0.2, end + 0.1)
        seen = ramp(t, born + 0.3, born + 0.8)
        mood = "happy" if t > a3 + 1.3 and t < a3 + 3.0 else "open"
        girl.set(t, amp, mood, (0.9 * seen, 0.5 * seen + 0.5 * (1 - seen)))
        deg(girl.head, -7 * (1 - seen) - 5 * seen + 3 * wob(t, 0.35), 4 * wob(t, 0.27) + 5 * talk * wob(t, 0.8), 14 * seen + 5 * wob(t, 0.21) * (1 - seen))
        for s, a in zip((-1, 1), girl.arms):
            up = seen * pulse(t, born + 0.4, T.dur + 1)
            aim(a, vmix((s * 0.10 - s * 0.25 * talk, -1, -0.12), (s * 0.35, -0.75, 0.75), up))
        cam.look(vmix((0.75, -7.0, 1.95), (0.12, -4.7, 1.72), ease(t / (T.dur * 0.62))), vmix((0, 0, 1.72), (0.08, 0, 1.66), ease(t / 8)), (0, 0.3, 1.5))
        star_glide(st, t, cam, pos(max(t, born)), pop(t, born, 0.6))
        tr.set(t, pos, 1.3, 0.09, born)

    return update


# 2 ------------------------------------------------------------------
def town(T):
    sky()
    rnd = random.Random(7)
    walls = ["#f0b48a", "#f6d6a0", "#a9c7e8", "#f2a7a7", "#c7dba6", "#d9b8e6"]
    roofs = ["#b5523f", "#4f6fa8", "#7d5aa0", "#3f8a6a"]
    ground(70, 90, 170, 0.8, 0.12, 4, 3.2, center=(0, 28))
    i = 0
    for row in range(15):
        for sx in (-1, 1):
            for col in range(3):
                x = sx * (1.75 + col * 2.0 + rnd.uniform(-0.2, 0.2))
                y = 0.6 + row * 2.6 + rnd.uniform(-0.3, 0.3)
                house(None, (x, y, 0.0 + 0.12 * col), rnd.uniform(0.85, 1.12), walls[i % 6], roofs[(i * 7 + row) % 4], -sx * rnd.uniform(8, 38), rnd.random() < 0.85)
                i += 1
    for k in range(44):
        sx = -1 if k % 2 else 1
        tree(None, (sx * rnd.uniform(0.8, 7.6), 1.8 + (k // 2) * 2.0, 0.05), rnd.uniform(0.35, 0.6), k, fuzz=0)
    for k in range(6):  # がいとう
        for sx in (-1, 1):
            x, y = sx * 0.72, 1.5 + k * 3.2
            obj(tube([(x, y, 0), (x, y, 0.8)], 0.025, 2, 8), felt("#3c4460"), None)
            obj(ball(0.085), glow("#ffd98a", 5), None, (x, y, 0.86))
    # おおきな ゆきやま
    prof = [(19, -1), (13, 1.0), (8.4, 3.6), (5.0, 7.0), (2.9, 10.6), (2.0, 12.4), (1.75, 12.7), (0.2, 12.45)]
    obj(lathe(smooth_profile(prof), 72), felt("#5c74b4", 0.4, 0.3), None, (-10, 62, -1))
    cap = lathe(smooth_profile([(4.0, 8.5), (3.4, 9.75), (2.95, 10.75), (2.08, 12.5), (1.8, 12.85), (0.2, 12.6)]), 72)
    for v in cap.vertices:  # ゆきの はしを ギザギザに
        an = math.atan2(v.co.y, v.co.x)
        e = clamp((10.8 - v.co.z) / 2.3)
        v.co.z += e * (0.95 * math.sin(an * 9) + 0.5 * math.sin(an * 17 + 1)) * 0.9
        r = 2.98 + (10.7 - v.co.z) * 0.60 if v.co.z < 10.7 else None
        if r:
            k = r / max(0.01, math.hypot(v.co.x, v.co.y))
            v.co.x *= k
            v.co.y *= k
    obj(cap, snow_mat(), None, (-10, 62, -1))
    moon((9, 60, 21), 2.6)
    st = Star(None, r=0.24, light=60)
    tr = Trail(90, 0.045)
    snow = Snowfall(420, ((-7, 7), (-4, 16), (0, 8)), 0.028, 0.6)
    lamp("SUN", (-5, -5, 10), 1.1, "#a9bfff", 8, (2, 12, 0))
    cam = Cam(32, 4.0)

    def pos(t):
        u = t / T.dur
        return path([(0.5, -1.2, 1.0), (-0.5, 1.6, 1.75), (0.7, 5.2, 2.6), (-0.4, 10, 4.6), (1.2, 17, 8.6), (3.0, 27, 14.5)], u) + Vector((0, 0, 0.08 * wob(t, 0.9)))

    def update(t):
        snow.set(t)
        u = t / T.dur
        c = path([(0.1, -5.2, 1.5), (0, -2.6, 2.3), (0, 1.0, 3.3), (0, 4.4, 4.7), (0.1, 7.4, 6.2)], u)
        p = pos(t)
        cam.look(c, vmix(p, (0.3, 14, 5), 0.35), p)
        star_glide(st, t, cam, p)
        tr.set(t, pos, 1.6, 0.14, -9)

    return update


# 3 ------------------------------------------------------------------
def globe(T):
    sky("#0a1236", "#101c4c", "#1a2c68", 0.7)
    g = Globe()
    R = g.R
    A, B = latlon(36, 138), latlon(65.5, 26.5)
    ang = A.angle(B)
    arrive = T.at("c02") - 0.1

    def gc(u):
        return (A * math.sin((1 - u) * ang) + B * math.sin(u * ang)) / math.sin(ang)

    def pos(t):
        u = ease((t - 0.35) / (arrive - 0.35))
        h = 0.34 + 0.55 * math.sin(math.pi * u)
        return gc(u) * (R + h)

    st = Star(None, r=0.17, light=22)
    tr = Trail(110, 0.032)
    # とおった みちに のこる いと
    dots = []
    for i in range(46):
        u = i / 45
        o = obj(ball(0.021, seg=8, rings=6), glow("#ffe27a", 2.2), None, gc(u) * (R + 0.10 + 0.5 * math.sin(math.pi * u)))
        dots.append((u, o))
    n = B
    q = grp(None, B * (R + 0.05))
    q.rotation_mode = "QUATERNION"
    fg, fl = flag(q, 0.62)
    # にほんの ちいさい おうち
    hq = grp(None, A * (R + 0.05))
    hq.rotation_mode = "QUATERNION"
    house(hq, (0, 0, 0), 0.14)
    cam = Cam(50, 5.0)
    key = lamp("AREA", (0, 0, 0), 900, "#fff0dc", 5, (0, 0, 0))
    rim = lamp("AREA", (0, 0, 0), 500, "#7fa0ff", 4, (0, 0, 0))

    def upright(o, nrm, view):
        """nrm を うえに、カメラを むいて たてる"""
        z = nrm.normalized()
        y = -(view - z * view.dot(z)).normalized()
        x = y.cross(z)
        o.rotation_quaternion = Matrix((x, y, z)).transposed().to_quaternion()

    def update(t):
        u = ease((t - 0.35) / (arrive - 0.35))
        k = ramp(t, arrive - 1.6, arrive + 1.2)
        look = gc(clamp(u * 0.94 + 0.03))
        south = Vector((0, 0, -1))
        d = (look + south * mix(0.28, 0.62, k)).normalized()
        dist = mix(mix(13.0, 9.4, ease(t / 3.2)), 6.0, k) - 0.35 * ramp(t, arrive + 1, T.dur)
        c = d * dist
        tgt = look * R * mix(0.42, 0.98, k)
        cam.look(c, tgt, look * R)
        right = cam.o.matrix_world.to_3x3() @ Vector((1, 0, 0))
        up = cam.o.matrix_world.to_3x3() @ Vector((0, 1, 0))
        for l, o, e in ((key, c * 1.0 - right * 4 + up * 4.0, None), (rim, -c * 0.4 + right * 7 + up * 5, None)):
            l.location = o
            l.rotation_quaternion = (look * R - o).to_track_quat("-Z", "Y")
        upright(q, B, c)
        upright(hq, A, c)
        f = pop(t, arrive + 0.55, 0.6)
        fg.scale = (max(0.001, 0.62 * f),) * 3
        deg(fl, z=10 * wob(t, 0.9))
        g.set(t, ramp(t, arrive, arrive + 0.5) * (0.82 + 0.18 * wob(t, 0.9)))
        p = pos(t)
        hop = 0.10 * abs(math.sin((t - arrive) * 4.2)) * ramp(t, arrive, arrive + 0.2) * (1 - ramp(t, arrive + 1.7, arrive + 2.2))
        side = right * (-0.42 * ramp(t, arrive + 0.2, arrive + 0.9)) + B * hop
        # うえから みおろすので、ほしを まるごと カメラへ むける
        m = cam.o.matrix_world.to_3x3().normalized()
        st.root.rotation_mode = "QUATERNION"
        st.root.rotation_quaternion = Matrix((m.col[0], -m.col[2], m.col[1])).transposed().to_quaternion()
        star_glide(st, t, cam, p + side)
        st.spin.rotation_euler.z = 0.25 * wob(t, 0.45, 1)
        tr.set(t, pos, 1.5, 0.09, 0.0)
        for uu, o in dots:
            o.hide_render = uu > u - 0.01

    return update


# 4 ------------------------------------------------------------------
def forest_set(seed=3, n=46, r0=3.4):
    gr, h = ground(46, 46, 170, 0.7, 0.16, seed, 2.6)
    rnd = random.Random(seed)
    k = 0
    while k < n:
        x, y = rnd.uniform(-13, 13), rnd.uniform(1.8, 17)
        if math.hypot(x, y) < r0 or (abs(x) < 1.5 and y < 5):
            continue
        tree(None, (x, y, h(x, y) - 0.05), rnd.uniform(1.0, 1.8), k, ["#2f6b52", "#35785a", "#2a5f58"][k % 3], fuzz=0.04 if y < 7 else 0)
        k += 1
    return h


def forest(T):
    sky()
    forest_set()
    big = tree(None, (1.25, 1.35, 0), 1.75, 4)
    moon((-9, 40, 15), 1.9)
    deer = Reindeer(None, (0.55, 0.1, 0))
    st = Star(None, r=0.17, light=18)
    tr = Trail(46, 0.026)
    snow = Snowfall(240, ((-5, 5), (-2.5, 5), (0, 5.2)), 0.022, 0.5)
    night_lights(430)
    sn = snow_mat()
    # おちて くる ゆき
    rnd = random.Random(12)
    lumps = []
    for i in range(34):
        o = obj(ball(rnd.uniform(0.05, 0.15), seg=14, rings=9), sn, None)
        lumps.append((o, rnd.uniform(-0.55, 0.55), rnd.uniform(-0.5, 0.45), rnd.uniform(0, 0.35), rnd.uniform(0, 6.28)))
    cap = grp(deer.head, (0, 0.0, 0.29))
    for x, y, z, r in ((0, 0, 0.07, 0.26), (-0.14, -0.07, 0.02, 0.19), (0.15, -0.04, 0.03, 0.19), (0.01, 0.02, 0.24, 0.19), (0.02, 0.0, 0.40, 0.12)):
        obj(ball(r, r, r * 0.72, 20, 12), sn, cap, (x, y, z))
    back = grp(deer.body, (0, 0.18, 0.34))
    for x, y, z, r in ((0, 0, 0.05, 0.38), (0.02, 0.28, 0.0, 0.29), (-0.02, -0.24, 0.04, 0.28), (0.0, 0.05, 0.24, 0.25)):
        obj(ball(r, r * 1.1, r * 0.6, 20, 12), sn, back, (x, y, z))
    nosecap = grp(deer.head, (0, -0.33, 0.125))
    obj(ball(0.11, 0.11, 0.085, 16, 10), sn, nosecap)
    pile = grp(None, (0.55, -0.1, 0))
    for i in range(12):
        a = i * 2.4
        obj(ball(0.24, 0.22, 0.15, 18, 10), sn, pile, (math.cos(a) * 0.55, math.sin(a) * 0.62, 0.02))
    s0 = T.at("d02")
    sneeze = s0 + 3.28
    drop = T.end("d02") + 0.35
    land = drop + 0.55
    cam = Cam(45, 2.2)
    nose = Vector((0.02, -0.98, 1.30))

    def pos(t):
        p = path([(-3.6, -1.2, 2.5), (-2.0, -1.4, 1.75), (-1.0, -1.35, 1.75), (-0.32, -1.18, 1.42)], ease(t / (s0 - 0.1)))
        k = ramp(t, sneeze - 0.02, sneeze + 0.35)  # くしゃみで ふきとばされる
        b = ramp(t, sneeze + 0.9, land + 0.9)
        a = (1 - b) * k
        spin = a * 6
        return p + Vector((-1.35 * a + 0.12 * math.cos(spin), 0.0, 0.55 * a)) + Vector((-0.45, 0, 0.45)) * b + Vector((0.03 * wob(t, 0.7), 0, 0.05 * wob(t, 1.0)))

    def update(t):
        snow.set(t, 0.05)
        look = ramp(t, 0.8, 1.6)
        sn_ = pulse(t, s0 - 0.1, s0 + 1.9, 0.2)
        a1 = pulse(t, s0 + 1.95, s0 + 2.5, 0.2)
        a2 = ramp(t, s0 + 2.55, s0 + 2.8) * (1 - ramp(t, sneeze - 0.06, sneeze + 0.08))
        go = ramp(t, sneeze - 0.06, sneeze + 0.08) * (1 - ramp(t, sneeze + 0.55, sneeze + 1.1))
        squash = ramp(t, land - 0.05, land + 0.08) * (1 - ramp(t, land + 0.12, land + 0.7))
        shy = ramp(t, land + 0.9, land + 1.4)
        deg(deer.root, z=mix(-14, -34, look))
        deg(deer.neck, 5 + 9 * sn_ + 4 * sn_ * wob(t, 3.2) - 15 * a1 - 27 * a2 + 40 * go + 16 * squash + 3 * wob(t, 0.4), 0, 6 * shy * wob(t, 0.7))
        deg(deer.head, 5 * sn_ * wob(t, 3.2, 1) - 8 * a2 + 10 * go)
        deer.nose.scale = (1 + 0.16 * sn_ * wob(t, 3.2),) * 3
        mood = "sleep" if (a1 > 0.3 or a2 > 0.3 or go > 0.4 or squash > 0.2) else ("happy" if shy > 0.5 and t < land + 2.6 else "open")
        amp = 0.9 * go + 0.55 * a2 if t < land else 0
        deer.set(t, amp, mood, (-0.8 * look, 0))
        for s, e in zip((-1, 1), deer.ears):
            deg(e, y=s * (10 * wob(t, 0.6) * (1 - shy) + 22 * a2 - 30 * go + 24 * squash))
        deer.body.scale = (1 + 0.10 * squash, 1, 1 - 0.14 * squash)
        shake = pulse(t, sneeze, drop + 0.3, 0.1)
        big.rotation_euler.y = 0.025 * shake * wob(t, 6)
        for o, x, y, dly, ph in lumps:
            u = t - drop - dly
            on = 0 < u < 0.95
            o.hide_render = not on
            z = 3.4 - 7.5 * u * u
            floor = 1.45 if abs(x) < 0.3 else 0.1
            if z < floor:
                o.scale = (max(0.02, 1 - (u - 0.5) * 3),) * 3
                z = floor
            else:
                o.scale = (1, 1, 1)
            o.location = (0.5 + x, 0.0 + y, z)
        g = pop(t, land - 0.05, 0.35)
        for c in (cap, back, nosecap, pile):
            c.scale = (max(0.001, g),) * 3
            show(c, g > 0.01)
        k = ease((t - 0.5) / 5)
        k2 = ramp(t, land - 0.4, land + 1.2)
        shk = 0.03 * squash * wob(t, 11)
        cam.look(vmix((-1.6, -8.4, 1.7), (-0.35, -5.3, 1.45), k) + Vector((0.35, -0.5, 0.25)) * k2, vmix((-0.3, 0.5, 1.55), (0.12, 0, 1.22), k) + Vector((0.12, 0, shk + 0.16 * k2)), (0.3, -0.5, 1.2))
        star_glide(st, t, cam, pos(t))
        tr.set(t, pos, 1.2, 0.09, -9)

    return update


# 5 ------------------------------------------------------------------
def aurora(T):
    sky("#081030", "#0f1e4e", "#1d3a70", 0.55)
    forest_set(9, 40, 3.2)
    au = Aurora((0, 34, 8.0), 82, 22, 3)
    deer = Reindeer(None, (-1.15, 0.1, 0))
    deg(deer.root, z=-158)
    deg(deer.neck, -20)
    cap = grp(deer.head, (0, 0.0, 0.29))
    obj(ball(0.2, 0.2, 0.13), snow_mat(), cap, (0, 0, 0.05))
    st = Star(None, r=0.17, light=14)
    tr = Trail(30, 0.022)
    lamp("AREA", (0, 12, 11), 1500, "#5dffc0", 12, (0, 0, 0.5))
    lamp("AREA", (-4, -6, 5), 260, "#ffd9b0", 3, (0, 0, 1))
    cam = Cam(26, 4.0)

    def pos(t):
        return Vector((0.55 + 0.2 * wob(t, 0.23), -0.1, 1.55 + 0.12 * wob(t, 0.45) + 0.4 * ramp(t, 3, 7)))

    def update(t):
        au.set(t, 2.6 * ramp(t, -0.6, 2.2) + 0.25)
        deer.set(t, 0, "open")
        deg(deer.neck, -18 - 6 * ramp(t, 0.5, 2) + 2 * wob(t, 0.3), 5 * wob(t, 0.22))
        u = ease(t / T.dur)
        cam.look((0.5 * u - 0.2, -5.6 + 0.5 * u, 1.0), vmix((0, 10, 2.6), (0, 10, 5.6), u), (-0.6, 0, 1.4))
        star_glide(st, t, cam, pos(t))
        tr.set(t, pos, 1.2, 0.10, -9)

    return update


# 6, 7, 13 で つかう おやま --------------------------------------------
def mountain_set(gain=1.3, n=30, clear=2.2):
    sky("#0a1238", "#152a66", "#3a5aa6", 0.75)
    gr, h = ground(80, 70, 170, 0.9, 0.10, 6, 5, center=(0, 14))
    mt = EarMountain((0, 27, -0.5))
    au = Aurora((0, 62, 9), 130, 20, 2, gain)
    rnd = random.Random(21)
    k = 0
    while k < n:
        x, y = rnd.uniform(-15, 15), rnd.uniform(-1, 15)
        if abs(x) < clear + 0.17 * max(0, y + 2):
            continue
        tree(None, (x, y, h(x, y) - 0.05), rnd.uniform(0.9, 1.6), k, fuzz=0.04 if y < 4 else 0)
        k += 1
    lamp("SUN", (-8, -14, 14), 1.7, "#c9d6ff", 6, (2, 24, 0))
    return mt, au, h


def mountain(T):
    mt, au, h = mountain_set()
    hs = log_house((0.0, 13.2, 0.0), 1.55, 0)
    lamp("POINT", (0, 10.6, 1.0), 120, "#ffb95a", 0.5)
    st = Star(None, r=0.22, light=40)
    tr = Trail(60, 0.04)
    snow = Snowfall(300, ((-7, 7), (-3, 12), (0, 7)), 0.026, 0.5)
    cam = Cam(35, 4.0)
    wow, nm, live = T.at("f01"), T.at("f02"), T.at("f03")

    def pos(t):
        a = path([(-1.6, -2.4, 1.4), (-0.6, 1.5, 2.0), (1.6, 5.0, 3.4), (2.5, 7.0, 4.3)], t / 2.4)
        b = path([(2.5, 7.0, 4.3), (2.9, 8.5, 3.4), (1.7, 10.4, 2.6)], ramp(t, live - 0.3, live + 2.4))
        return (a if t < live - 0.3 else b) + Vector((0.08 * wob(t, 0.5), 0, 0.10 * wob(t, 0.8)))

    def update(t):
        snow.set(t, 0.06)
        au.set(t, 1.1)
        tw = pulse(t, T.end("f01") - 0.1, T.end("f01") + 1.0, 0.2) + pulse(t, nm + 3.0, nm + 4.2, 0.2) + pulse(t, live + 2.6, live + 3.4, 0.2)
        mt.set(t, tw)
        k2 = ramp(t, live - 0.4, T.dur + 0.6)
        k = ramp(t, 0.35, wow + 0.35)  # おうちから うえへ みあげると、みみ！
        in_ = ease((t - wow) / (live - wow))
        c = vmix(vmix((0, -5.5, 1.1), (0, -3.4, 2.4), k), (0, -0.6, 3.0), in_)
        c = vmix(c, (0, 1.6, 2.2), k2)
        tg = vmix(vmix((0, 14, 0.9), (0, 26, 6.0), k), (0, 26, 6.2), in_)
        tg = vmix(tg, (0, 26, 4.3), k2)
        cam.look(c, tg, (0, 14, 3) if t < live else vmix((0, 20, 4), (0, 13, 2), k2))
        star_glide(st, t, cam, pos(t))
        tr.set(t, pos, 1.4, 0.12, -9)

    return update


def voices(T):
    mt, au, h = mountain_set(1.3, 22)
    log_house((0.0, 13.2, 0.0), 1.55, 0)
    lamp("POINT", (0, 10.6, 1.0), 120, "#ffb95a", 0.5)
    hero = Star(None, r=0.24, light=30)
    rnd = random.Random(31)
    ears = [Vector((-3.75, 25.4, 8.4)), Vector((3.75, 25.4, 8.4))]
    go = T.at("g02") + 0.3
    flock = []
    for i in range(58):
        s = Star(None, r=rnd.uniform(0.30, 0.50), color=CHEER[i % 6], light=0, halo=1.0)
        e = ears[i % 2] + Vector((rnd.uniform(-0.4, 0.4), 0, rnd.uniform(-0.5, 0.5)))
        a = rnd.uniform(0, 2 * math.pi)
        if i % 3 == 0:
            st0 = Vector((rnd.uniform(-5, 5), -9, rnd.uniform(0.5, 7)))
        else:
            st0 = Vector((math.cos(a) * 21, 14 + 5 * math.sin(a * 2), 7 + 11 * math.sin(a) * (1 if math.sin(a) > 0 else 0.3)))
        md = st0.lerp(e, 0.5) + Vector((rnd.uniform(-3, 3), -3, rnd.uniform(1, 4)))
        t0 = go + rnd.uniform(0, max(1.5, T.dur - go - 3.4))
        flock.append((s, st0, md, e, t0, rnd.uniform(2.6, 3.6)))
    glows = [lamp("POINT", e + Vector((0, -2.2, 0)), 0, "#ffd27a", 0.8) for e in ears]
    tiny = []
    gm = [glow(c, 3) for c in CHEER]
    for i in range(170):
        o = obj(ball(0.06, seg=8, rings=6), gm[i % 6])
        o.visible_shadow = False
        tiny.append((o, i % 58, 0.035 + 0.035 * (i // 58), rnd.uniform(-0.1, 0.1), rnd.uniform(-0.1, 0.1)))
    cam = Cam(33, 5.6)

    def at(i, t):
        s, a, m, e, t0, d = flock[i]
        return path([a, m, e], ease((t - t0) / d) ** 1.0)

    def update(t):
        au.set(t + 15, 1.2)
        inn = sum(1 for f in flock if t > f[4] + f[5] * 0.9) / len(flock)
        mt.set(t, 0.75 * ramp(t, go + 2.0, go + 2.8) + pulse(t, 0.1, 1.2, 0.2) * 0.6)
        u = ease(t / T.dur)
        cam.look(vmix((0, 0.2, 4.4), (0, 3.4, 6.2), u), vmix((0, 26, 7.4), (0, 26, 8.4), u), (0, 22, 7))
        for l in glows:
            l.data.energy = 2200 * inn * (0.8 + 0.2 * wob(t, 1.5))
        for i, (s, a, m, e, t0, d) in enumerate(flock):
            k = (t - t0) / d
            on = 0 < k < 1
            show(s.root, on)
            if on:
                star_glide_fast(s, t + i, cam, at(i, t), min(1, k * 6) * (1 - ramp(k, 0.86, 1.0)))
        for o, i, lag, dx, dz in tiny:
            t0, d = flock[i][4], flock[i][5]
            k = (t - lag * 3 - t0) / d
            o.hide_render = not 0.02 < k < 0.97
            o.location = at(i, t - lag * 3) + Vector((dx, 0, dz))
        hp = path([(0.95, 6.0, 5.3), (1.05, 6.4, 5.5)], t / 2) + Vector((0, 0, 0.12 * wob(t, 0.8)))
        k = ramp(t, go + 0.6, go + 3.2)
        hp = path([hp, (2.4, 14, 9), ears[1]], k) if k > 0 else hp
        star_glide(hero, t, cam, hp, 1 - ramp(k, 0.88, 1.0))

    return update


def star_glide_fast(star, t, cam, pos, s=1.0):
    star.root.location = pos
    star.root.scale = (max(s, 0.001),) * 3
    star.spin.rotation_euler.y = 0.3 * wob(t, 0.7)
    d = cam.o.location - star.root.location
    star.halo.rotation_mode = "QUATERNION"
    star.halo.rotation_quaternion = d.to_track_quat("Y", "Z")
    star.halo.location = -d.normalized() * star.r * 0.6


# 8 ------------------------------------------------------------------
def cabin(T):
    sky()
    room = CabinRoom()
    sa = Santa(None, (0, 0.1, 0))
    e1 = Elf(None, (1.75, 0.95, 0.35), "#3f8a57", "#c98a3a", braids=True, beard="#e9b86a", seed=1)
    e2 = Elf(None, (2.55, 0.92, 0.30), "#d0252b", "#5f7f8f", seed=2)
    e3 = Elf(None, (-1.75, 0.0, 0), "#e8a02c", "#7a5fa8", seed=3)
    gb = [gift(None, (1.72, 0.32, 0.67), (0.36, 0.3, 0.27), "#e8609a", "#ffffff", 10), gift(None, (2.45, 0.3, 0.67), (0.32, 0.3, 0.3), "#5a8fd8", "#ffe08a", -14)]
    held = gift(e3.root, (0, -0.36, 0.22), (0.34, 0.28, 0.25), "#57b27a", "#ffffff")
    st = Star(None, r=0.135, light=7)
    tr = Trail(46, 0.02)
    lamp("AREA", (-2.8, -5, 4.6), 260, "#ffd9a8", 2.6, (0, 0, 1.2))
    lamp("AREA", (3.2, -2.5, 4.2), 120, "#ffc98a", 2, (0.4, 0, 1.2))
    lamp("AREA", (1.5, 2.0, 3.4), 60, "#9db8ff", 1.2, (0, 0, 1.4))
    cam = Cam(45, 2.2)
    land = T.end("h01") - 0.55
    h2, h2e, h3, h3e = T.at("h02"), T.end("h02"), T.at("h03"), T.end("h03")
    seat = Vector((0.60, -0.02, 2.02))

    def pos(t):
        u = ease(t / land)
        p = path([(2.3, 1.7, 2.35), (1.7, 0.2, 2.75), (0.4, -0.9, 2.45), (1.15, -0.55, 2.35), tuple(seat)], u)
        return p + Vector((0, 0, 0.05 * abs(math.sin((t - land) * 5)) * pulse(t, land, land + 0.9, 0.1)))

    def update(t):
        room.set(t)
        amp = T.amp("santa", t)
        hear = ramp(t, h2 - 0.2, h2 + 0.3) * (1 - ramp(t, h2e, h3 + 0.1))
        laugh = pulse(t, h3, h3 + 1.75, 0.15)
        tell = ramp(t, h3 + 1.8, h3 + 2.3)
        feel = pulse(t, land - 0.05, land + 0.8, 0.1)
        mood = "happy" if laugh > 0.4 or t > h3e + 0.1 else "open"
        sa.set(t, amp, mood, (0.9 * hear + 0.7 * feel, 0.5 * (hear + feel)))
        bounce = 0.035 * laugh * abs(math.sin(t * 11))
        sa.body.location.z = bounce
        sa.body.scale = (1 + 0.02 * laugh * wob(t, 3.5), 1 + 0.02 * laugh * wob(t, 3.5), 1)
        deg(sa.head, -6 * laugh + 2 * wob(t, 0.4), 7 * hear + 3 * feel, 9 * hear + 8 * feel - 7 * pulse(t, 0.3, land - 0.4, 0.4) + 3 * tell * wob(t, 0.35))
        e = sa.ears[1]
        tw = feel + 0.7 * hear
        deg(e, 10 * tw * wob(t, 5), 16 * tw * wob(t, 6))
        e.scale = (1 + 0.22 * max(feel, hear),) * 3
        sa.root.rotation_euler.z = math.radians(4 * wob(t, 0.2))
        aim(sa.arms[1], vmix(vmix((0.5, -0.3, -1), (0.95, -0.75, 0.75), hear), (0.75, -0.8, 0.10 + 0.10 * wob(t, 0.8)), max(0, tell - hear)))
        aim(sa.arms[0], vmix(vmix((-0.45, -0.3, -1), (-0.05, -1, -0.45), laugh), (-0.8, -0.8, 0.0 + 0.10 * wob(t, 0.7, 1)), tell))
        for i, q in enumerate((e1, e2)):
            q.set(t, 0, "open", (-0.6 if t > land else 0, 0))
            q.body.rotation_euler.y = 0.05 * wob(t, 0.8, i * 2)
            for s, a in zip((-1, 1), q.arms):
                aim(a, (s * 0.12 - s * 0.05, -1, 0.05 + 0.35 * wob(t, 1.6, i + s)))
            deg(q.head, 6 * wob(t, 0.8, i), 0, 12 * wob(t, 0.3, i) - 22 * ramp(t, h3, h3 + 0.5))
        e3.set(t, 0, "happy" if laugh > 0.3 else "open", (0.7, 0.3))
        walk = ramp(t, 0.2, 2.8)
        e3.root.location = (mix(-3.2, -1.72, walk), -0.1, 0.05 * abs(math.sin(t * 9)) * (1 - walk) * (t > 0.2) + 0.03 * laugh * abs(math.sin(t * 11)))
        deg(e3.root, z=mix(70, 22, ramp(t, 2.0, 3.0)))
        for s, a in zip((-1, 1), e3.arms):
            aim(a, (s * 0.10, -1, -0.35))
        k = ramp(t, 0.6, land + 0.6)
        k2 = ramp(t, h3 - 0.2, h3 + 1.2)
        cam.look(vmix(vmix((0.5, -7.2, 2.0), (0.42, -4.3, 1.95), k), (0.05, -5.4, 1.75), k2), vmix(vmix((0.2, 0.3, 1.45), (0.24, 0, 1.72), k), (0.05, 0, 1.36), k2), (0.1, -0.35, 1.7))
        star_glide(st, t, cam, pos(t), 1 + 0.14 * T.amp("echo", t))
        tr.set(t, pos, 1.1, 0.07, -9)

    return update


# 9 ------------------------------------------------------------------
def yard(T):
    sky()
    forest_set(14, 40, 5.5)
    log_house((2.9, 3.4, 0), 1.9, -14)
    lamp("POINT", (2.6, 1.4, 1.3), 60, "#ffb95a", 0.4)
    au = Aurora((0, 40, 9), 80, 12, 2)
    tm = Team((1.0, 0, 0), -90)
    es = [Elf(None, (2.95, -1.0, 0), "#3f8a57", "#c98a3a", braids=True, beard="#e9b86a", seed=1), Elf(None, (1.75, -2.0, 0), "#e8a02c", "#7a5fa8", seed=3), Elf(None, (-0.55, -2.0, 0), "#d0252b", "#5f7f8f", seed=2)]
    cols = [("#e8609a", "#ffffff"), ("#5a8fd8", "#ffe08a"), ("#ffcf4a", "#e8484f"), ("#57b27a", "#ffffff"), ("#c9a0ff", "#ffffff")]
    fly = [gift(None, (0, 0, 0), (0.3, 0.28, 0.26), *c) for c in cols]
    st = Star(None, r=0.16, light=14)
    tr = Trail(40, 0.024)
    snow = Snowfall(240, ((-6, 6), (-3, 5), (0, 5.2)), 0.022, 0.5)
    night_lights(520)
    cam = Cam(38, 2.8)
    i2, i2e = T.at("i02"), T.end("i02")
    leave = i2e - 0.25

    def pos(t):
        g = ramp(t, leave, T.dur + 0.5)
        return Vector((-2.9 - 3.8 * g, -0.6, 2.25 + 1.6 * g + 0.10 * wob(t, 0.8)))

    def update(t):
        snow.set(t)
        au.set(t, 1.0)
        g = clamp((t - leave) / (T.dur - leave + 0.2)) ** 1.8
        tm.root.location = (1.0 - 7.5 * g, 0, 1.9 * g)
        tm.root.rotation_euler.y = 0.0
        tm.root.rotation_euler.x = -0.28 * g
        wind = ramp(t, i2 - 0.2, leave + 0.2)
        tm.set(t, T.amp("santa", t), "happy" if t > i2e else "open", 0.12 + 0.95 * wind)
        s = tm.santa
        deg(s.head, 0, 0, 46 * (1 - 0.35 * wind))
        up = ramp(t, i2 - 0.1, i2 + 0.35)
        aim(s.arms[0], vmix((-0.6, -0.8, -0.2), (-0.35, -0.75, 1.1), up))
        aim(s.arms[1], vmix((0.45, -1, -0.35), (0.35, 0.95, 0.62 + 0.3 * wob(t, 1.6)), up))
        for i, e in enumerate(es):
            e.set(t, 0, "happy" if t > i2 else "open")
            j = abs(math.sin(t * 7 + i * 1.3)) * ramp(t, i2 - 0.1, i2 + 0.2)
            e.root.location.z = 0.16 * j
            deg(e.root, z=[-150, 172, 150][i] + 0 if t < i2 else [-35, 12, 25][i])
            toss = max(pulse(t, 0.35 + n * 0.85 + 0.0, 0.35 + n * 0.85 + 0.6, 0.15) if n % 3 == i else 0 for n in range(5))
            for sd, a in zip((-1, 1), e.arms):
                aim(a, vmix((sd * 0.4, -0.6, -0.8), (sd * 0.25, -0.35, 1), max(toss, ramp(t, i2 - 0.1, i2 + 0.2) * (0.7 + 0.3 * wob(t, 1.8, i)))))
        sack = Vector((1.55, 0, 1.75))
        for n, q in enumerate(fly):
            u = (t - (0.45 + n * 0.85)) / 0.8
            show(q, 0 < u < 1)
            e = es[n % 3].root.location
            a = Vector((e.x, e.y, 1.15))
            q.location = a.lerp(sack, clamp(u)) + Vector((0, 0, 1.5 * 4 * u * (1 - u)))
            q.rotation_euler.x = u * 5
            q.scale = (1 - 0.35 * ramp(u, 0.8, 1),) * 3
        k = ease(t / T.dur)
        cam.look(vmix((0.5, -9.0, 2.2), (-0.2, -8.6, 2.3), k), vmix((0.25, 0, 1.25), (-0.7, 0, 1.55), k), (0.6, -0.6, 1.2))
        star_glide(st, t, cam, pos(t))
        tr.set(t, pos, 1.2, 0.09, -9)

    return update


# 10 -----------------------------------------------------------------
def flight(T):
    sky("#081030", "#13255c", "#35559c", 0.7)
    au = Aurora((-6, 58, 1.0), 190, 24, 3)
    mo = moon((-17, 66, 10.5), 3.0)
    tm = Team((0, 0, 0), -90)
    st = Star(None, r=0.2, light=25)
    tr = Trail(150, 0.05, ("#ffe27a", "#fff6cf", "#ffc0d8", "#a8e8ff"))
    tr2 = Trail(40, 0.03)
    snow = Snowfall(260, ((-9, 9), (-4, 9), (-3, 7)), 0.03, 0.35)
    lamp("AREA", (-5, -7, 6), 620, "#ffe0b8", 4, (0, 0, 1))
    lamp("AREA", (6, 8, 7), 700, "#7fd8ff", 5, (0, 0, 1))
    lamp("SUN", (-3, -6, 12), 1.0, "#a9bfff", 8, (0, 12, -6))
    V = 7.2
    L = V * T.dur + 60
    land = grp(None, (0, 0, -6.2))
    sea0, sea1 = V * (T.at("j01") + 1.4), V * (T.at("j02") - 0.1)

    def height(x, y):
        """すすむ むきは -x。d = すすんだ きょり"""
        d = -x
        k = ease((d - sea0) / 5) * (1 - ease((d - sea1) / 5))
        return 1.1 * (noise.noise(Vector((x * 0.13, y * 0.13, 2))) + 0.25) * (1 - k) - 1.5 * k

    nx, ny = 300, 70
    X0, X1 = 45, -L + 5
    v = []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = mix(X0, X1, i / nx), mix(-9, 58, (j / ny) ** 1.4)
            v.append((x, y, height(x, y)))
    f = [(j * (nx + 1) + i + 1, j * (nx + 1) + i, (j + 1) * (nx + 1) + i, (j + 1) * (nx + 1) + i + 1) for j in range(ny) for i in range(nx)]
    obj(_mesh("land", v, f), snow_mat(), land)
    sea = obj(_mesh("sea", [(X0, -9, -0.45), (X1, -9, -0.45), (X1, 58, -0.45), (X0, 58, -0.45)], [(3, 2, 1, 0)], False), felt("#2358a0", 0.6, 0.5, 0.6), land)
    rnd = random.Random(9)
    for i in range(330):
        x, y = rnd.uniform(X1, X0), rnd.uniform(-4, 40)
        d = -x
        if height(x, y) < -0.3 or d > sea1:
            continue
        tree(land, (x, y, height(x, y) - 0.1), rnd.uniform(0.8, 1.4), i, ["#2f6b52", "#35785a", "#2a5f58"][i % 3], fuzz=0)
    for i in range(40):  # なみの わた
        x, y = -rnd.uniform(sea0 + 3, sea1 + 2), rnd.uniform(-3, 26)
        obj(tube([(x, y, -0.42), (x - 0.5, y, -0.36), (x - 1.0, y, -0.42)], [0.04, 0.09, 0.04], 5, 8), felt("#e8f4ff", 0.5), land)
    walls = ["#f0b48a", "#f6d6a0", "#a9c7e8", "#f2a7a7", "#c7dba6", "#d9b8e6"]
    roofs = ["#b5523f", "#4f6fa8", "#7d5aa0", "#3f8a6a"]
    for i in range(64):
        x, y = -rnd.uniform(sea1 + 4, L - 12), rnd.uniform(-2, 24)
        house(land, (x, y, height(x, y) - 0.12), rnd.uniform(1.0, 1.35), walls[i % 6], roofs[i % 4], rnd.uniform(-30, 30), rnd.random() < 0.9)
    cam = Cam(36, 4.5)

    def root(t):
        return Vector((0.3 * wob(t, 0.13), 0, 0.28 * wob(t, 0.32)))

    def update(t):
        snow.set(t, 1.6)
        au.set(t, 2.0 - 0.9 * ramp(t, T.at("j02") - 1, T.dur))
        land.location.x = V * t
        r = root(t)
        tm.root.location = r
        tm.root.rotation_euler.x = 0.06 * wob(t, 0.32, 1.2)
        wave = ramp(t, T.at("j02") - 0.3, T.at("j02") + 0.3)
        tm.set(t, 0, "happy" if (t % 4.2) > 2.9 or wave > 0.5 else "open", 1.0)
        s = tm.santa
        deg(s.head, 0, 0, mix(26, 60, wave) + 4 * wob(t, 0.3))
        aim(s.arms[1], vmix((0.45, -1, -0.35), (0.35, 0.95, 0.62 + 0.3 * wob(t, 1.4)), wave))
        aim(s.arms[0], (-0.5, -0.9, -0.3))
        u = t / T.dur
        c = path([(-8.5, -7.2, 0.6), (-5.0, -9.6, 1.4), (-1.0, -10.2, 2.6), (1.2, -9.6, 3.2), (-1.2, -8.4, 2.6)], ease(u) * 0.5 + u * 0.5)
        cam.look(c, vmix((-1.0, 0, 0.7), (-0.9, 0, 0.95), u), r + Vector((-0.5, -0.4, 1)))
        star_glide(st, t, cam, r + Vector((-4.35, -0.2, 1.75 + 0.2 * wob(t, 0.7))))
        tr.set(t, lambda b: root(b) + Vector((1.3 + V * 0.45 * (t - b), 0, 0.35)), 2.2, 0.22, -9)
        tr2.set(t, lambda b: root(b) + Vector((-4.2 + V * 0.4 * (t - b), -0.2, 1.75)), 0.8, 0.06, -9)

    return update


# 11 -----------------------------------------------------------------
def lie(girl, x, y, z, face=0.62):
    """あおむけ（すこし カメラの ほうへ かおを むける）。あたまは -x"""
    f = Vector((0, -math.sin(face), math.cos(face)))
    lz = Vector((-1, 0, 0))
    ly = -f
    lx = ly.cross(lz)
    girl.root.rotation_mode = "QUATERNION"
    girl.root.rotation_quaternion = Matrix((lx, ly, lz)).transposed().to_quaternion()
    girl.root.location = (x, y, z)


def night(T):
    sky()
    rm = Bedroom(False)
    b = rm.bed(0.55, 0.35)
    girl = Girl()
    lie(girl, 0.75, 0.33, 0.75, 0.95)
    for a in girl.arms:
        show(a, False)
    blanket(b)
    sa = Santa(None, (2.6, 1.55, 0))
    gf = gift(None, (0, 0, 0), (0.42, 0.36, 0.32), "#ff8fb6", "#ffffff")
    st = Star(None, r=0.13, light=5)
    tr = Trail(24, 0.016)
    lamp("AREA", (1.7, 1.9, 3.4), 55, "#9fb6ff", 1.4, (0, 0, 0.6))
    lamp("AREA", (-3.0, -4.2, 4), 150, "#ffd2a0", 3, (0, 0.3, 0.8))
    lamp("POINT", (-1.9, 0.5, 1.5), 48, "#ffb866", 0.4)
    lamp("AREA", (3.5, -4, 3.5), 100, "#a9b8ff", 3, (0.5, 0.3, 0.8))
    cam = Cam(42, 2.4)
    k1, k2, k2e = T.at("k01"), T.at("k02"), T.end("k02")
    put = T.end("k01") - 0.5

    def update(t):
        rm.set(t)
        br = wob(t, 0.3)
        girl.set(t, 0, "sleep")
        deg(girl.head, 0, 9 + 1.5 * br, 8)
        w = ramp(t, 0.0, k1 + 0.1)
        sh = pulse(t, k1 - 0.15, k1 + 1.2, 0.2)
        lean = ramp(t, k1 + 1.1, put) * (1 - ramp(t, put + 0.4, put + 1.0))
        x = mix(2.9, 1.30, w)
        sa.root.location = (x - 0.35 * lean, 1.42, 0.05 * abs(math.sin(t * 6)) * (1 - w))
        deg(sa.root, z=-10)
        deg(sa.body, 9 * lean, -5 * lean)
        deg(sa.head, 6 + 10 * lean, 5 * sh, -14)
        sa.set(t, T.amp("santa", t), "happy" if t > k2e - 0.1 or (k1 + 0.9 < t < put) else "open", (-0.6, -0.6))
        aim(sa.arms[1], vmix((0.45, -0.3, -1), (-0.62, -0.92, 0.62), sh))
        aim(sa.arms[0], vmix((-0.25, -1, -0.15), (-0.75, -1, -0.45), lean))
        carry = Vector((x - 0.62, 0.72, 1.06))
        rest = Vector((0.82, 0.12, 1.00))
        k = ramp(t, k1 + 1.1, put)
        gf.location = carry.lerp(rest, k) + Vector((0, 0, 0.22 * math.sin(math.pi * k)))
        deg(gf, z=mix(-10, 12, k))
        cam.look(vmix((0.1, -6.2, 2.2), (0.2, -5.1, 2.05), ease(t / T.dur)), vmix((0.35, 0.5, 1.28), (0.36, 0.5, 1.3), ease(t / T.dur)), (0.1, 0.5, 1.0))
        star_glide(st, t, cam, Vector((-0.78 + 0.05 * wob(t, 0.3), -0.1, 1.72 + 0.05 * wob(t, 0.5))))
        tr.set(t, lambda b_: Vector((-0.78, -0.1, 1.72)), 1.4, 0.10, -9)

    return update


# 12 -----------------------------------------------------------------
def morning(T):
    sky("#8fc8ff", "#bfe2ff", "#fff0d8", 1.0, stars=False)
    rm = Bedroom(True)
    b = rm.bed(1.9, 1.15)
    blanket(b)
    girl = Girl(None, (0, -0.55, 0.06))
    gf = gift(None, (0, 0, 0), (0.40, 0.30, 0.30), "#ff8fb6", "#ffffff")
    gf.scale = (1, 1, 1)
    st = Star(None, r=0.17, light=8)
    tr = Trail(46, 0.026)
    lamp("AREA", (3.4, -3.4, 4.6), 620, "#ffe6b8", 2.6, (0, 0, 0.9))
    lamp("AREA", (-4, -4.5, 3.4), 300, "#ffe3d6", 3.4, (0, 0, 0.9))
    lamp("AREA", (1.7, 2.0, 2.4), 90, "#fff2d0", 1.4, (0, -0.5, 0.7))
    lamp("AREA", (-0.5, -1.5, 4.3), 170, "#fff1dc", 3.5, (-0.5, 2.4, 1.6))
    cam = Cam(45, 2.4)
    l1e, l2, l2b, l3, l4 = T.end("l01"), T.at("l02"), T.at("l02b"), T.at("l03"), T.at("l04")
    l4e = T.end("l04")
    seno = T.end("l03") - 0.75
    born = l4 + 0.55

    def pos(t):
        k = clamp((t - born) / 2.6)
        return path([(0, -0.95, 1.16), (0.72, -1.15, 1.45), (0.92, -1.3, 1.75), (1.6, -2.2, 3.3)], k)

    def update(t):
        rm.set(t)
        joy = pulse(t, 0.4, l1e, 0.3)
        call = ramp(t, l4 - 0.12, l4 + 0.1) * (1 - ramp(t, T.dur - 0.7, T.dur + 0.3))
        crouch = pulse(t, seno, l4 + 0.05, 0.18)
        listen = pulse(t, l2 - 0.1, l3 + 2.6, 0.4)
        jump = abs(math.sin((t - 0.4) * 5.2)) * joy * (1 - ramp(t, 2.4, 3.0))
        girl.root.location.z = 0.06 + 0.16 * jump
        girl.body.location.z = 0.36 - 0.05 * crouch
        girl.body.scale = (1 + 0.05 * crouch, 1 + 0.05 * crouch, 1 - 0.07 * crouch + 0.05 * call)
        amp = T.amp("girl", t)
        mood = "happy" if (0.4 < t < 1.6) or t > l4 or (l2b < t < l2b + 1.6) else "open"
        girl.set(t, amp, mood, (0, 0.2))
        deg(girl.head, -4 - 9 * call + 7 * crouch, 9 * listen * wob(t, 0.33) + 4 * joy * wob(t, 1.2), 5 * wob(t, 0.25))
        down = ramp(t, l3 + 0.1, l3 + 0.9)
        hold = 1 - down
        cup = ramp(t, l4 - 0.25, l4 + 0.05)
        for s, a in zip((-1, 1), girl.arms):
            aim(a, vmix(vmix((-s * 0.30, -1, -0.12), (s * 0.55, -0.15, -1), down), (-s * 0.02 + s * 0.35, -0.62, 1.05), cup))
        hp = Vector((0, -0.55 - 0.40, 0.06 + 0.16 * jump + 0.56))
        fl = Vector((-0.78, -0.75, 0.06))
        gf.location = hp.lerp(fl, down) + Vector((0, -0.12, 0.12)) * math.sin(math.pi * down)
        deg(gf, x=0, z=mix(4 * wob(t, 0.6), 18, down))
        k = ramp(t, l1e - 0.2, l2 + 0.8)
        k2 = ramp(t, l3, l4)
        cam.look(vmix(vmix((-0.5, -5.9, 1.55), (0.28, -4.5, 1.32), k), (0.0, -4.0, 1.25), k2), vmix(vmix((0.05, 0, 1.05), (0.12, 0, 1.10), k), (0.02, 0, 1.16), k2), (0, -0.85, 1.1))
        star_glide(st, t, cam, pos(max(t, born)), pop(t, born, 0.5))
        tr.set(t, pos, 1.2, 0.09, born)

    return update


# 13 -----------------------------------------------------------------
def goodbye(T):
    mt, au, h = mountain_set(1.6, 26, 3.4)
    sa = Santa(None, (0, 0, 0))
    deer = [Reindeer(None, (-1.65, 0.45, 0), "#d0252b", 0), Reindeer(None, (-2.75, 1.1, 0), "#2f8a57", 1, "#b27a4e")]
    es = [Elf(None, (1.3, -0.15, 0), "#3f8a57", "#c98a3a", braids=True, beard="#e9b86a", seed=1), Elf(None, (2.0, 0.25, 0), "#e8a02c", "#7a5fa8", seed=3), Elf(None, (2.65, 0.75, 0), "#d0252b", "#5f7f8f", seed=2)]
    st = Star(None, r=0.17, light=16)
    tr = Trail(60, 0.028)
    snow = Snowfall(300, ((-6, 6), (-3.5, 7), (0, 6)), 0.022, 0.5)
    night_lights(560)
    cam = Cam(36, 3.2)
    m1, m1e, m2, m2e = T.at("m01"), T.end("m01"), T.at("m02"), T.end("m02")

    def pos(t):
        p = path([(-3.2, -3.6, 3.6), (-0.6, -1.6, 2.9), (0.95, -0.5, 2.55), (0.62, -0.12, 2.0)], ease(t / 1.0))
        k = ramp(t, m1e, m2 + 0.8)
        return vmix(p, (0.95, -0.35, 2.55), k) + Vector((0.12 * k * wob(t, 0.5), 0, 0.09 * k * wob(t, 1.0)))

    def update(t):
        snow.set(t, 0.05)
        au.set(t + 30, 1.5)
        mt.set(t, pulse(t, 0.5, 2.2, 0.3) + pulse(t, m2 + 0.5, m2 + 2.0, 0.3) + ramp(t, m2e, m2e + 0.3) * (1 - ramp(t, T.dur - 1, T.dur)))
        amp = T.amp("santa", t)
        laugh = pulse(t, m1, m1 + 1.6, 0.15)
        wave = ramp(t, m1e - 0.4, m1e + 0.2)
        sa.set(t, amp, "happy" if laugh > 0.4 or t > m2e - 0.4 else "open", (0, 0))
        sa.body.location.z = 0.035 * laugh * abs(math.sin(t * 11)) + 0.02 * wave * abs(math.sin(t * 5))
        deg(sa.head, -5 * laugh, 5 * wave * wob(t, 0.5) + 6 * pulse(t, 0.6, m1 + 0.2), 3 * wob(t, 0.3))
        hear = pulse(t, 0.4, m1 + 2.0, 0.3)
        deg(sa.ears[1], 0, 14 * hear * wob(t, 6))
        aim(sa.arms[1], vmix((0.5, -0.3, -1), (0.95, -0.75, 0.75), hear * (1 - wave)))
        aim(sa.arms[0], vmix((-0.45, -0.3, -1), (-0.75 + 0.35 * wob(t, 1.25), -0.45, 1), wave))
        for i, d in enumerate(deer):
            d.set(t + i, 0, "happy" if t > m2 + 1 else "open")
            deg(d.root, z=22)
            deg(d.neck, 4 + 3 * wob(t, 0.5, i) + 5 * wave * wob(t, 1.1, i), 6 * wave * wob(t, 0.8, i))
            for s, e in zip((-1, 1), d.ears):
                deg(e, y=s * 12 * wob(t, 0.9, i))
        for i, e in enumerate(es):
            e.set(t, 0, "happy" if t > m1 else "open")
            deg(e.root, z=-10 - 5 * i)
            e.root.location.z = 0.13 * abs(math.sin(t * 6 + i)) * wave
            for sd, a in zip((-1, 1), e.arms):
                aim(a, vmix((sd * 0.5, -0.2, -1), (sd * (0.6 + 0.3 * wob(t, 1.4, i)), -0.3, 1), wave))
        k, k2 = ramp(t, 0, 2.5), ramp(t, m2, T.dur)
        cam.look(vmix(vmix((0.2, -5.6, 1.75), (0.0, -7.4, 1.55), k), (0, -9.6, 1.6), k2), vmix(vmix((0.1, 0, 1.75), (0, 2, 2.05), k), (0, 4, 2.75), k2), (0, -0.3, 1.5))
        star_glide(st, t, cam, pos(t))
        tr.set(t, pos, 1.3, 0.09, -9)

    return update


SCENES = dict(window=window, town=town, globe=globe, forest=forest, aurora=aurora, mountain=mountain, voices=voices, cabin=cabin, yard=yard, flight=flight, night=night, morning=morning, goodbye=goodbye)
ON_ONES = {"town", "globe", "flight", "voices"}  # カメラが はやく うごくので 24コマ/びょう
