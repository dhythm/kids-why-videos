"""ぶたい（そら・あかり・カメラ・ゆき・き・いえ・おやま）と かきだしの せってい"""

import math
import random

import bpy
from mathutils import Vector, noise

from kit import *


def reset(engine="CYCLES", samples=40, size=(1920, 1080)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import kit

    kit._mats.clear()
    sc = bpy.context.scene
    sc.render.engine = engine
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.image_settings.file_format = "JPEG"
    sc.render.image_settings.quality = 95
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = "AgX"
    looks = [i.identifier for i in sc.view_settings.bl_rna.properties["look"].enum_items]
    for want in ("AgX - Medium High Contrast", "Medium High Contrast"):
        try:
            sc.view_settings.look = want
            break
        except TypeError:
            continue
    if engine == "CYCLES":
        c = sc.cycles
        c.samples = samples
        c.use_adaptive_sampling = True
        c.adaptive_threshold = 0.05
        c.use_denoising = True
        c.denoiser = "OPENIMAGEDENOISE"
        c.denoising_use_gpu = True
        c.max_bounces = 5
        c.diffuse_bounces = 3
        c.glossy_bounces = 2
        c.transparent_max_bounces = 12
        c.sample_clamp_indirect = 4
        c.caustics_reflective = c.caustics_refractive = False
        p = bpy.context.preferences.addons["cycles"].preferences
        p.compute_device_type = "METAL"
        p.get_devices()
        for d in p.devices:
            d.use = d.type == "METAL"
        c.device = "GPU"
    return sc


def sky(top="#0c1638", mid="#233a78", low="#6f86c9", strength=0.6, stars=True):
    """そら（うえから したへ グラデーション + ほし）"""
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    N, L = nt.nodes, nt.links
    out = N.new("ShaderNodeOutputWorld")
    bg = N.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    tc = N.new("ShaderNodeTexCoord")
    sp = N.new("ShaderNodeSeparateXYZ")
    r = N.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position, e[0].color = 0.0, lin(low)
    e[1].position, e[1].color = 0.75, lin(top)
    m = e.new(0.22)
    m.color = lin(mid)
    L.new(tc.outputs["Generated"], sp.inputs[0])
    L.new(sp.outputs["Z"], r.inputs["Fac"])
    if stars:
        v = N.new("ShaderNodeTexVoronoi")
        v.inputs["Scale"].default_value = 45
        lt = N.new("ShaderNodeMapRange")
        lt.inputs["From Min"].default_value = 0.0
        lt.inputs["From Max"].default_value = 0.17
        lt.inputs["To Min"].default_value = 1.6
        lt.inputs["To Max"].default_value = 0.0
        n = N.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = 9
        gt = N.new("ShaderNodeMath")
        gt.operation = "GREATER_THAN"
        gt.inputs[1].default_value = 0.47
        mu = N.new("ShaderNodeMath")
        mu.operation = "MULTIPLY"
        ad = N.new("ShaderNodeVectorMath")
        ad.operation = "ADD"
        L.new(tc.outputs["Generated"], v.inputs["Vector"])
        L.new(tc.outputs["Generated"], n.inputs["Vector"])
        L.new(v.outputs["Distance"], lt.inputs["Value"])
        L.new(n.outputs["Fac"], gt.inputs[0])
        L.new(lt.outputs[0], mu.inputs[0])
        L.new(gt.outputs[0], mu.inputs[1])
        L.new(r.outputs[0], ad.inputs[0])
        L.new(mu.outputs[0], ad.inputs[1])
        L.new(ad.outputs[0], bg.inputs["Color"])
    else:
        L.new(r.outputs[0], bg.inputs["Color"])
    L.new(bg.outputs[0], out.inputs["Surface"])
    return bg


def lamp(kind, loc, energy, color="#ffffff", size=2.0, target=None, parent=None):
    d = bpy.data.lights.new("lamp", kind)
    d.energy = energy
    d.color = lin(color)[:3]
    if kind == "AREA":
        d.size = size
    elif kind == "SUN":
        d.angle = math.radians(size)
    else:
        d.shadow_soft_size = size
    o = bpy.data.objects.new("lamp", d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    if target is not None:
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y")
    return o


class Cam:
    def __init__(self, lens=50, fstop=2.0):
        d = bpy.data.cameras.new("cam")
        d.lens = lens
        d.dof.use_dof = fstop is not None
        if fstop:
            d.dof.aperture_fstop = fstop
        d.clip_end = 800
        self.o = bpy.data.objects.new("cam", d)
        bpy.context.scene.collection.objects.link(self.o)
        bpy.context.scene.camera = self.o
        self.d = d
        self.o.rotation_mode = "QUATERNION"

    def look(self, pos, target, focus=None, roll=0.0, lens=None):
        pos, target = Vector(pos), Vector(target)
        self.o.location = pos
        q = (target - pos).to_track_quat("-Z", "Y")
        self.o.rotation_quaternion = q @ Quaternion((0, 0, 1), roll)
        self.d.dof.focus_distance = ((Vector(focus) if focus is not None else target) - pos).length
        if lens:
            self.d.lens = lens
        bpy.context.view_layer.update()


class Snowfall:
    """ふる ゆき。時間だけで ばしょが きまる"""

    def __init__(self, n=260, box=((-5, 5), (-4, 6), (0, 6)), r=0.022, speed=0.55, seed=3):
        rnd = random.Random(seed)
        self.box, self.speed = box, speed
        me = [ball(r * k, seg=8, rings=5) for k in (0.6, 0.9, 1.3)]
        m = felt("#ffffff", 0.1, sheen=0.2)
        for x in me:
            x.materials.append(m)
        self.items = []
        for i in range(n):
            o = bpy.data.objects.new("flake", me[i % 3])
            bpy.context.scene.collection.objects.link(o)
            self.items.append((o, rnd.random(), rnd.random(), rnd.random(), rnd.uniform(0.7, 1.3), rnd.random() * 6.28))

    def set(self, t, wind=0.0):
        (x0, x1), (y0, y1), (z0, z1) = self.box
        for o, a, b, c, v, ph in self.items:
            z = z1 - ((c * (z1 - z0) + t * self.speed * v) % (z1 - z0))
            x = x0 + ((a * (x1 - x0) + wind * t + 0.18 * math.sin(t * 0.9 * v + ph)) % (x1 - x0))
            o.location = (x, y0 + b * (y1 - y0) + 0.12 * math.cos(t * 0.7 + ph), z)


def ground(w=40, d=40, n=140, amp=0.35, scale=0.18, seed=0, flat=2.5, mat=None, center=(0, 0), fn=None, bump=0.03):
    """ゆきの じめん。まんなかは たいらに"""
    verts, faces = [], []

    def height(x, y):
        k = ease((math.hypot(x, y) - flat) / 5)
        h = amp * k * (noise.noise(Vector((x * scale + seed, y * scale, 0))) + 0.6)
        h += bump * noise.noise(Vector((x * 1.1 + seed, y * 1.1, 3)))
        return h + (fn(x, y) if fn else 0)

    for j in range(n + 1):
        for i in range(n + 1):
            x = (i / n - 0.5) * w + center[0]
            y = (j / n - 0.5) * d + center[1]
            verts.append((x, y, height(x, y)))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            faces.append((a, a + 1, a + n + 2, a + n + 1))
    from kit import _mesh

    o = obj(_mesh("ground", verts, faces), mat or snow_mat(), name="ground")
    return o, height


_tree_cache = {}


def tree(parent=None, loc=(0, 0, 0), s=1.0, seed=0, color="#2f6b52", snowy=True, fuzz=0.035):
    """もこもこの もみの き。おなじ かたちは つかいまわす"""
    g = grp(parent, loc, (0, 0, seed * 47 % 360), name="tree")
    g.scale = (s, s, s)
    key = (seed % 3, color, snowy, fuzz)
    if key not in _tree_cache or _tree_cache[key][0].name not in bpy.data.meshes:
        rnd = random.Random(seed % 3)
        ms = []
        for k in range(4):
            r, z = 0.72 - 0.16 * k, 0.35 + 0.42 * k
            h = 0.62 - 0.03 * k
            seg = 48
            pr = [(r * 0.55, z - 0.02), (r * 0.93, z - 0.03), (r, z + 0.04), (r * 0.86, z + 0.15), (r * 0.5, z + h * 0.62), (0.03, z + h)]
            me = lathe(smooth_profile(pr, 5), seg)
            for v in me.vertices:
                a = math.atan2(v.co.y, v.co.x)
                w = 1 + 0.07 * math.sin(a * 7 + k + seed) * clamp(1 - (v.co.z - z) / h)
                v.co.x *= w
                v.co.y *= w
                v.co.z -= 0.05 * math.sin(a * 7 + k + seed) * clamp(1 - (v.co.z - z) / h)
            ms.append(me)
            if snowy:
                pr2 = [(r * 0.90, z + 0.125), (r * 0.94, z + 0.15), (r * 0.80, z + 0.235), (r * 0.48, z + h * 0.70), (0.03, z + h + 0.05)]
                m2 = lathe(smooth_profile(pr2, 5), seg)
                for v in m2.vertices:
                    a = math.atan2(v.co.y, v.co.x)
                    q = clamp(1 - (v.co.z - z) / h)
                    v.co.z += (0.06 * math.sin(a * 5 + k * 2) + 0.03 * math.sin(a * 11 + seed)) * q
                    w = 1 + 0.07 * math.sin(a * 7 + k + seed) * q
                    v.co.x *= w
                    v.co.y *= w
                ms.append(m2)
        _tree_cache[key] = ms
        for i, me in enumerate(ms):
            me.materials.append(snow_mat() if (snowy and i % 2) else felt(color, 0.6))
    ms = _tree_cache[key]
    for i, me in enumerate(ms):
        o = bpy.data.objects.new("leaf", me)
        bpy.context.scene.collection.objects.link(o)
        o.parent = g
        if fuzz and not (snowy and i % 2):
            import kit

            if kit.FUZZ:
                add_fuzz(o, fuzz, 0.35)
    obj(tube([(0, 0, 0), (0, 0, 0.4)], 0.12, 3, 12), felt("#6b4630"), g)
    return g


def house(parent=None, loc=(0, 0, 0), s=1.0, wall="#e8b48a", roof="#b5523f", rotz=0, lit=True, chimney=True, w=1.2, d=1.0, h=0.85):
    g = grp(parent, loc, (0, 0, rotz), name="house")
    g.scale = (s, s, s)
    obj(rbox(w, d, h, 0.05), felt(wall), g, (0, 0, h / 2))
    from kit import _mesh

    def prism(ex, th, up):
        W, D = w / 2 + ex, d / 2 + ex
        z0, z1 = h - 0.05 + up, h + 0.55 + up
        v = []
        for y in (-D, D):
            v += [(-W, y, z0), (0, y, z1), (W, y, z0), (W, y, z0 + th), (0, y, z1 + th * 1.25), (-W, y, z0 + th)]
        f = [(0, 1, 4, 5), (1, 2, 3, 4), (6, 11, 10, 7), (7, 10, 9, 8), (0, 6, 7, 1), (1, 7, 8, 2), (3, 9, 10, 4), (4, 10, 11, 5), (0, 5, 11, 6), (2, 8, 9, 3)]
        return _mesh("roof", v, f, False)

    def soft(o, r):
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments = r, 4
        b.limit_method = "NONE"
        for p in o.data.polygons:
            p.use_smooth = True
        return o

    v = [(-w / 2 + 0.02, y, h - 0.06) for y in (-d / 2 + 0.02, d / 2 - 0.02)]
    gab = _mesh("gable", [(-w / 2, -d / 2 + 0.01, h - 0.04), (w / 2, -d / 2 + 0.01, h - 0.04), (0, -d / 2 + 0.01, h + 0.5), (-w / 2, d / 2 - 0.01, h - 0.04), (w / 2, d / 2 - 0.01, h - 0.04), (0, d / 2 - 0.01, h + 0.5)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)], False)
    obj(gab, felt(wall), g)
    soft(obj(prism(0.10, 0.07, 0.0), felt(roof), g), 0.02)
    soft(obj(prism(0.085, 0.10, 0.075), snow_mat(), g), 0.045)
    win = glow("#ffcf6e", 3.2) if lit else plain("#33426b", 0.3)
    fr = felt("#fff3dc", 0.2)
    for x in ((-0.30, 0.30) if w > 1 else (0,)):
        obj(rbox(0.30, 0.05, 0.32, 0.03), fr, g, (x * w / 1.2, -d / 2 - 0.005, h * 0.62))
        obj(rbox(0.23, 0.05, 0.25, 0.02), win, g, (x * w / 1.2, -d / 2 - 0.016, h * 0.62))
        obj(rbox(0.02, 0.05, 0.25, 0.005), fr, g, (x * w / 1.2, -d / 2 - 0.026, h * 0.62))
        obj(rbox(0.23, 0.05, 0.02, 0.005), fr, g, (x * w / 1.2, -d / 2 - 0.026, h * 0.62))
    obj(rbox(0.23, 0.05, 0.42, 0.05), felt("#7c4a34"), g, (0, -d / 2 - 0.012, 0.21))
    if chimney:
        obj(rbox(0.17, 0.17, 0.42, 0.03), felt("#a65b48"), g, (w * 0.26, 0.12, h + 0.48))
        obj(rbox(0.21, 0.21, 0.08, 0.035), snow_mat(), g, (w * 0.26, 0.12, h + 0.70))
    return g


def gift(parent=None, loc=(0, 0, 0), size=(0.3, 0.3, 0.26), color="#e8484f", ribbon="#ffe08a", rotz=0):
    g = grp(parent, loc, (0, 0, rotz), name="gift")
    x, y, z = size
    obj(rbox(x, y, z, 0.03), felt(color, 0.25), g, (0, 0, z / 2), fuzz=0.008, dens=0.6)
    r = felt(ribbon, 0.2)
    obj(rbox(x * 0.18, y * 1.03, z * 1.03, 0.012), r, g, (0, 0, z / 2))
    obj(rbox(x * 1.03, y * 0.18, z * 1.03, 0.012), r, g, (0, 0, z / 2))
    for s in (-1, 1):
        k = min(x, y)
        obj(tube([(0, 0, 0), (s * k * 0.26, 0, k * 0.22), (s * k * 0.40, 0, k * 0.06), (s * k * 0.05, 0, 0.0)], k * 0.055, 6, 10), r, g, (0, 0, z * 1.02))
    obj(ball(min(x, y) * 0.09), r, g, (0, 0, z * 1.05))
    return g


class Aurora:
    """ひかりの カーテン"""

    COL = [("#38f5a0", "#4fd8ff"), ("#5bffb8", "#b07bff"), ("#7af0ff", "#ff8fd8")]

    def __init__(self, loc=(0, 30, 6), width=60, height=16, n=3, gain=1.0):
        self.rib = []
        self.loc, self.w, self.h = Vector(loc), width, height
        self.mats = []
        from kit import _mesh, _new_mat

        nx, nz = 180, 10
        for r in range(n):
            verts = [(0, 0, 0)] * ((nx + 1) * (nz + 1))
            faces = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]
            me = _mesh("aur", verts, faces)
            uv = me.uv_layers.new(name="uv")
            for li, l in enumerate(me.loops):
                vi = l.vertex_index
                uv.data[li].uv = ((vi % (nx + 1)) / nx, (vi // (nx + 1)) / nz)
            m, nt, out = _new_mat(f"aurora{r}")
            N, L = nt.nodes, nt.links
            tc = N.new("ShaderNodeTexCoord")
            sp = N.new("ShaderNodeSeparateXYZ")
            cr = N.new("ShaderNodeValToRGB")
            a, b = self.COL[r % 3]
            cr.color_ramp.elements[0].color = lin(a)
            cr.color_ramp.elements[1].color = lin(b)
            cr.color_ramp.elements[0].position = 0.15
            al = N.new("ShaderNodeValToRGB")
            e = al.color_ramp.elements
            e[0].position, e[0].color = 0.0, (0, 0, 0, 1)
            e[1].position, e[1].color = 1.0, (0, 0, 0, 1)
            q = e.new(0.10)
            q.color = (1, 1, 1, 1)
            q = e.new(0.45)
            q.color = (0.25, 0.25, 0.25, 1)
            wv = N.new("ShaderNodeTexNoise")  # たての すじ
            wv.noise_dimensions = "2D"
            mp = N.new("ShaderNodeMapping")
            mp.inputs["Scale"].default_value = (46, 0.4, 1)
            mp.name = "map"
            wv.inputs["Scale"].default_value = 1.0
            edge = N.new("ShaderNodeMath")  # はしを けす: 4u(1-u)
            edge.operation = "MULTIPLY"
            inv = N.new("ShaderNodeMath")
            inv.operation = "SUBTRACT"
            inv.inputs[0].default_value = 4
            m4 = N.new("ShaderNodeMath")
            m4.operation = "MULTIPLY"
            m4.inputs[1].default_value = 4
            mu1 = N.new("ShaderNodeMath")
            mu1.operation = "MULTIPLY"
            mu2 = N.new("ShaderNodeMath")
            mu2.operation = "MULTIPLY"
            gn = N.new("ShaderNodeMath")
            gn.operation = "MULTIPLY"
            gn.name = "gain"
            gn.inputs[1].default_value = gain
            em = N.new("ShaderNodeEmission")
            tr = N.new("ShaderNodeBsdfTransparent")
            ad = N.new("ShaderNodeAddShader")
            L.new(tc.outputs["UV"], sp.inputs[0])
            L.new(tc.outputs["UV"], mp.inputs["Vector"])
            L.new(mp.outputs[0], wv.inputs["Vector"])
            L.new(sp.outputs["Y"], cr.inputs["Fac"])
            L.new(sp.outputs["Y"], al.inputs["Fac"])
            L.new(sp.outputs["X"], m4.inputs[0])
            L.new(m4.outputs[0], inv.inputs[1])
            L.new(sp.outputs["X"], edge.inputs[0])
            L.new(inv.outputs[0], edge.inputs[1])
            L.new(al.outputs["Color"], mu1.inputs[0])
            L.new(wv.outputs["Fac"], mu1.inputs[1])
            L.new(mu1.outputs[0], mu2.inputs[0])
            L.new(edge.outputs[0], mu2.inputs[1])
            L.new(mu2.outputs[0], gn.inputs[0])
            L.new(gn.outputs[0], em.inputs["Strength"])
            L.new(cr.outputs["Color"], em.inputs["Color"])
            L.new(em.outputs[0], ad.inputs[0])
            L.new(tr.outputs[0], ad.inputs[1])
            L.new(ad.outputs[0], out.inputs["Surface"])
            o = obj(me, m, name="aurora")
            o.visible_shadow = False
            self.rib.append((o, nx, nz, r))
            self.mats.append(m)

    def set(self, t, gain=1.0):
        for o, nx, nz, r in self.rib:
            co = []
            for j in range(nz + 1):
                v = j / nz
                for i in range(nx + 1):
                    u = i / nx
                    x = (u - 0.5) * self.w
                    a = u * 9 + r * 2.1
                    y = 2.6 * math.sin(a + t * 0.55) + 1.1 * math.sin(a * 2.3 - t * 0.8 + r) + r * 4
                    z = v * self.h * (0.75 + 0.25 * math.sin(u * 7 + t * 0.6 + r * 2)) + 1.3 * math.sin(u * 5 + t * 0.4 + r)
                    co += [x + v * 1.5 * math.sin(a + t * 0.3), y, z + r * 1.6]
            o.data.vertices.foreach_set("co", co)
            o.data.update()
            o.location = self.loc
            for n in self.mats[r].node_tree.nodes:
                if n.name == "gain":
                    n.inputs[1].default_value = gain
                if n.name == "map":
                    n.inputs["Location"].default_value = (t * 0.5 * (1 if r % 2 else -1), t * 0.1, 0)


class EarMountain:
    """みみの やま。ふたつの みみが ぴくっと うごく"""

    def __init__(self, loc=(0, 26, -0.6), s=1.0):
        g = self.root = grp(None, loc, name="earmt")
        g.scale = (s, s, s)
        from kit import _mesh

        n, W = 110, 34
        verts, faces = [], []
        for j in range(n + 1):
            for i in range(n + 1):
                x, y = (i / n - 0.5) * W, (j / n - 0.5) * W * 0.8
                r = math.hypot(x / 9.2, y / 7.5)
                z = 7.4 * math.exp(-(r**2) * 1.35)
                z += 1.0 * noise.noise(Vector((x * 0.25, y * 0.25, 1))) * ease(r * 1.3)
                z += 0.18 * noise.noise(Vector((x * 0.9, y * 0.9, 5)))
                verts.append((x, y, z))
        for j in range(n):
            for i in range(n):
                a = j * (n + 1) + i
                faces.append((a, a + 1, a + n + 2, a + n + 1))
        obj(_mesh("mt", verts, faces), snow_mat(), g)
        self.ears = []
        for s_ in (-1, 1):
            e = grp(g, (s_ * 3.0, -0.4, 5.6), (0, s_ * 17, 0), name="ear")
            obj(self._ear(1.95, 4.3, 0.95), snow_mat(), e)
            obj(self._ear(1.28, 3.1, 0.55), felt("#f6a9bd", 0.5, 0.35), e, (0, -0.72, 0.35))
            self.ears.append((e, s_))
        # ふもとの き
        rnd = random.Random(8)
        for i in range(34):
            a = rnd.uniform(math.pi * 1.05, math.pi * 1.95)
            r = rnd.uniform(1.02, 1.4)
            x, y = math.cos(a) * 9.5 * r, math.sin(a) * 7.4 * r
            z = 7.4 * math.exp(-(math.hypot(x / 9.2, y / 7.5) ** 2) * 1.35)
            tree(g, (x, y, z - 0.25), rnd.uniform(0.55, 0.95), i, fuzz=0)

    @staticmethod
    def _ear(w, h, d):
        """みみの かたち（まるい さんかく）"""
        rings, seg = 26, 40
        v, f = [], []
        for j in range(rings + 1):
            k = j / rings
            r = math.sin(math.pi * (0.30 + 0.70 * k)) ** 0.62 if k < 1 else 0.001
            for i in range(seg):
                a = 2 * math.pi * i / seg
                v.append((math.cos(a) * w * r, math.sin(a) * d * r, h * (1 - (1 - k) ** 1.15)))
        for j in range(rings):
            for i in range(seg):
                q = (i + 1) % seg
                f.append((j * seg + i, j * seg + q, (j + 1) * seg + q, (j + 1) * seg + i))
        f.append(tuple(rings * seg + i for i in range(seg)))
        from kit import _mesh

        return _mesh("ear", v, f)

    def set(self, t, twitch=0.0):
        for e, s in self.ears:
            e.rotation_euler.y = math.radians(s * (17 + 13 * twitch * math.sin(t * 17 + (0 if s > 0 else 0.7))))
            k = 1 + 0.05 * twitch * math.sin(t * 17 + 1)
            e.scale = (1, 1, k)
