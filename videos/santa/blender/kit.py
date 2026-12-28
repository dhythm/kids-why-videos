"""フェルト人形の 部品ばこ。ざいりょう（マテリアル）・かたち（メッシュ）・くみたて（グループ）。

ぜんぶ コードで つくるので、外部の 3D素材は つかわない。
"""

import math
import random

import bpy
from mathutils import Euler, Matrix, Quaternion, Vector

FUZZ = True  # けばだち（ヘア）。したがきでは False に する


# ---------- いろ ----------
def lin(hexcolor, a=1.0):
    h = hexcolor.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i : i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, a)


_mats = {}


def _new_mat(key):
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    return m, nt, out


def felt(color, bump=0.35, scale=1.0, sheen=0.4, rough=0.95, mottle=0.16):
    """ようもうフェルト。むら + こまかい でこぼこ + ふちの ひかり"""
    key = f"felt{color}{bump}{scale}{sheen}{rough}{mottle}"
    if key in _mats:
        return _mats[key]
    m, nt, out = _new_mat(key)
    N, L = nt.nodes, nt.links
    b = N.new("ShaderNodeBsdfPrincipled")
    tc = N.new("ShaderNodeTexCoord")
    n1 = N.new("ShaderNodeTexNoise")
    n1.inputs["Scale"].default_value = 7 * scale
    n1.inputs["Detail"].default_value = 5
    n2 = N.new("ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = 55 * scale
    n2.inputs["Detail"].default_value = 4
    n2.inputs["Distortion"].default_value = 1.6
    ramp = N.new("ShaderNodeValToRGB")
    c = lin(color)
    ramp.color_ramp.elements[0].position = 0.3
    ramp.color_ramp.elements[1].position = 0.7
    ramp.color_ramp.elements[0].color = tuple(x * (1 - mottle) for x in c[:3]) + (1,)
    ramp.color_ramp.elements[1].color = tuple(min(1, x * (1 + mottle * 0.7)) for x in c[:3]) + (1,)
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump
    bp.inputs["Distance"].default_value = 0.02
    L.new(tc.outputs["Object"], n1.inputs["Vector"])
    L.new(tc.outputs["Object"], n2.inputs["Vector"])
    L.new(n1.outputs["Fac"], ramp.inputs["Fac"])
    L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    L.new(n2.outputs["Fac"], bp.inputs["Height"])
    L.new(bp.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Sheen Weight"].default_value = sheen
    b.inputs["Sheen Roughness"].default_value = 0.45
    L.new(b.outputs["BSDF"], out.inputs["Surface"])
    _mats[key] = m
    return m


def plain(color, rough=0.5, metal=0.0, coat=0.0, spec=0.5):
    key = f"plain{color}{rough}{metal}{coat}{spec}"
    if key in _mats:
        return _mats[key]
    m, nt, out = _new_mat(key)
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Specular IOR Level"].default_value = spec
    nt.links.new(b.outputs["BSDF"], out.inputs["Surface"])
    _mats[key] = m
    return m


def glow(color, strength=5.0, key=None):
    """ひかる ざいりょう。key を わけると あとから つよさを かえられる"""
    k = key or f"glow{color}{strength}"
    if k in _mats:
        return _mats[k]
    m, nt, out = _new_mat(k)
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = lin(color)
    e.inputs["Strength"].default_value = strength
    nt.links.new(e.outputs["Emission"], out.inputs["Surface"])
    _mats[k] = m
    return m


def star_mat(color, key):
    if key in _mats:
        return _mats[key]
    m, nt, out = _new_mat(key)
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = 0.9
    b.inputs["Emission Color"].default_value = lin(color)
    b.inputs["Emission Strength"].default_value = 0.85
    nt.links.new(b.outputs["BSDF"], out.inputs["Surface"])
    _mats[key] = m
    return m


def set_glow(mat, strength):
    for n in mat.node_tree.nodes:
        if n.type == "EMISSION":
            n.inputs["Strength"].default_value = strength


def halo_mat(color, strength, key):
    """まるい ぼんやりした ひかり（いたに はる）"""
    if key in _mats:
        return _mats[key]
    m, nt, out = _new_mat(key)
    N, L = nt.nodes, nt.links
    tc = N.new("ShaderNodeTexCoord")
    ln = N.new("ShaderNodeVectorMath")
    ln.operation = "LENGTH"
    mr = N.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0
    mr.inputs["From Max"].default_value = 1
    mr.inputs["To Min"].default_value = 1
    mr.inputs["To Max"].default_value = 0
    pw = N.new("ShaderNodeMath")
    pw.operation = "POWER"
    pw.inputs[1].default_value = 2.8
    e = N.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = lin(color)
    ml = N.new("ShaderNodeMath")
    ml.operation = "MULTIPLY"
    ml.name = "gain"
    ml.inputs[1].default_value = strength
    tr = N.new("ShaderNodeBsdfTransparent")
    ad = N.new("ShaderNodeAddShader")
    L.new(tc.outputs["Object"], ln.inputs[0])
    L.new(ln.outputs["Value"], mr.inputs["Value"])
    L.new(mr.outputs["Result"], pw.inputs[0])
    L.new(pw.outputs[0], ml.inputs[0])
    L.new(ml.outputs[0], e.inputs["Strength"])
    L.new(e.outputs[0], ad.inputs[0])
    L.new(tr.outputs[0], ad.inputs[1])
    L.new(ad.outputs[0], out.inputs["Surface"])
    _mats[key] = m
    return m


def snow_mat():
    key = "snow"
    if key in _mats:
        return _mats[key]
    m, nt, out = _new_mat(key)
    N, L = nt.nodes, nt.links
    b = N.new("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = lin("#eef3ff")
    b.inputs["Roughness"].default_value = 0.8
    b.inputs["Sheen Weight"].default_value = 0.3
    tc = N.new("ShaderNodeTexCoord")
    n = N.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 28
    n.inputs["Detail"].default_value = 6
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.35
    bp.inputs["Distance"].default_value = 0.03
    # きらきら（ゆきの つぶ）
    v = N.new("ShaderNodeTexVoronoi")
    v.inputs["Scale"].default_value = 60
    lt = N.new("ShaderNodeMath")
    lt.operation = "LESS_THAN"
    lt.inputs[1].default_value = 0.07
    ml = N.new("ShaderNodeMath")
    ml.operation = "MULTIPLY"
    ml.inputs[1].default_value = 0.5
    L.new(tc.outputs["Object"], n.inputs["Vector"])
    L.new(tc.outputs["Object"], v.inputs["Vector"])
    L.new(n.outputs["Fac"], bp.inputs["Height"])
    L.new(bp.outputs["Normal"], b.inputs["Normal"])
    L.new(v.outputs["Distance"], lt.inputs[0])
    L.new(lt.outputs[0], ml.inputs[0])
    b.inputs["Emission Color"].default_value = lin("#ffffff")
    L.new(ml.outputs[0], b.inputs["Emission Strength"])
    L.new(b.outputs["BSDF"], out.inputs["Surface"])
    _mats[key] = m
    return m


# ---------- かたち ----------
def _mesh(name, verts, faces, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    return me


def lathe(profile, seg=40, sx=1.0, sy=1.0, bend=0.0):
    """(はんけい, たかさ) を くるっと まわす。bend で うえに いくほど x へ まがる"""
    verts, faces = [], []
    z0 = profile[0][1]
    for r, z in profile:
        for i in range(seg):
            a = 2 * math.pi * i / seg
            verts.append((r * math.cos(a) * sx + bend * (z - z0) ** 2, r * math.sin(a) * sy, z))
    for j in range(len(profile) - 1):
        for i in range(seg):
            k = (i + 1) % seg
            faces.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    faces.append(tuple(reversed(range(seg))))
    faces.append(tuple((len(profile) - 1) * seg + i for i in range(seg)))
    return _mesh("lathe", verts, faces)


def smooth_profile(pts, n=8):
    """まばらな 点を Catmull-Rom で なめらかに"""
    return [tuple(p) for p in catmull([Vector((r, z, 0)) for r, z in pts], n, two=True)]


def catmull(pts, n=8, two=False):
    pts = [Vector(p) for p in pts]
    if len(pts) == 2:
        out = [pts[0].lerp(pts[1], i / n) for i in range(n + 1)]
        return [(p.x, p.y) for p in out] if two else out
    ext = [pts[0] * 2 - pts[1], *pts, pts[-1] * 2 - pts[-2]]
    out = []
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1 : i + 3]
        for k in range(n):
            t = k / n
            out.append(
                0.5
                * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t**3)
            )
    out.append(pts[-1])
    return [(max(0.0005, p.x), p.y) for p in out] if two else out


def ball(rx, ry=None, rz=None, seg=32, rings=20):
    ry = rx if ry is None else ry
    rz = rx if rz is None else rz
    prof = [(max(0.0008, math.sin(math.pi * j / rings)), -math.cos(math.pi * j / rings)) for j in range(rings + 1)]
    me = lathe(prof, seg)
    me.transform(Matrix.Diagonal((rx, ry, rz, 1)))
    return me


def tube(points, radius, n=6, seg=16):
    """とちゅうの 点を とおる まるい くだ。はしは まるく とじる。radius は 数か リスト"""
    path = catmull(points, n)
    m = len(path)
    rs = radius if isinstance(radius, (list, tuple)) else [radius] * len(points)
    rad = []
    for i in range(m):
        u = i / (m - 1) * (len(rs) - 1)
        k = min(int(u), len(rs) - 2)
        rad.append(rs[k] + (rs[k + 1] - rs[k]) * (u - k))
    t0 = (path[1] - path[0]).normalized()
    t1 = (path[-1] - path[-2]).normalized()
    rows = []
    for a in (80, 60, 40, 20):
        s = math.radians(a)
        rows.append((path[0] - t0 * rad[0] * math.sin(s), rad[0] * math.cos(s)))
    rows += list(zip(path, rad))
    for a in (20, 40, 60, 80):
        s = math.radians(a)
        rows.append((path[-1] + t1 * rad[-1] * math.sin(s), rad[-1] * math.cos(s)))
    nrm = t0.orthogonal().normalized()
    verts, faces = [], []
    for i, (p, r) in enumerate(rows):
        a = rows[max(0, i - 1)][0]
        b = rows[min(len(rows) - 1, i + 1)][0]
        t = (b - a).normalized()
        nrm = (nrm - t * nrm.dot(t)).normalized()
        bi = t.cross(nrm)
        for k in range(seg):
            an = 2 * math.pi * k / seg
            verts.append(p + (nrm * math.cos(an) + bi * math.sin(an)) * r)
    for j in range(len(rows) - 1):
        for i in range(seg):
            k = (i + 1) % seg
            faces.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    faces.append(tuple(reversed(range(seg))))
    faces.append(tuple((len(rows) - 1) * seg + i for i in range(seg)))
    return _mesh("tube", verts, faces)


def rbox(x, y, z, r=0.06):
    """かどの まるい はこ"""
    import bmesh

    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * x, v.co.y * y, v.co.z * z))
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(r, x * 0.49, y * 0.49, z * 0.49), segments=5, profile=0.5, affect="EDGES")
    me = bpy.data.meshes.new("rbox")
    bm.to_mesh(me)
    bm.free()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    return me


def star_mesh(r=1.0, depth=0.42, inner=0.56):
    """ぷっくりした ほし（極座標で まるい かどに）"""
    rings, seg = 14, 100
    verts, faces = [], []
    for j in range(rings + 1):
        ph = math.pi * j / rings
        k = math.sin(ph) ** 0.8 if 0 < j < rings else 0.002
        for i in range(seg):
            a = 2 * math.pi * i / seg
            c = (math.cos(5 * a) + 1) / 2
            rad = r * (inner + (1 - inner) * c**1.35)
            verts.append((math.sin(a) * rad * k, -math.cos(ph) * depth * r * (0.75 + 0.25 * k), math.cos(a) * rad * k))
    for j in range(rings):
        for i in range(seg):
            k = (i + 1) % seg
            faces.append((j * seg + i, (j + 1) * seg + i, (j + 1) * seg + k, j * seg + k))
    return _mesh("star", verts, faces)


# ---------- くみたて ----------
def obj(me, mat=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), fuzz=0.0, dens=1.0, name=None, fuzzmat=None, seed=1):
    o = bpy.data.objects.new(name or me.name, me)
    bpy.context.scene.collection.objects.link(o)
    if mat:
        me.materials.append(mat)
    if parent:
        o.parent = parent
    o.location = loc
    o.rotation_euler = Euler([math.radians(a) for a in rot])
    if fuzz and FUZZ:
        add_fuzz(o, fuzz, dens, seed)
    return o


def add_fuzz(o, length, dens=1.0, seed=1):
    me = o.data
    area = sum(p.area for p in me.polygons)
    m = o.modifiers.new("fuzz", "PARTICLE_SYSTEM")
    s = m.particle_system.settings
    s.type = "HAIR"
    s.count = int(max(120, min(26000, area * 11000 * dens)))
    s.hair_length = 1.0
    s.hair_step = 3
    s.render_step = 2
    s.display_step = 2
    s.use_advanced_hair = True
    # けの ながさは「はじめの はやさ x 4」で きまる（じっそくした）
    s.normal_factor = length / 4
    s.factor_random = length / 4 * 0.75
    s.brownian_factor = length / 4 * 0.5
    s.root_radius = 1.0
    s.tip_radius = 0.3
    s.radius_scale = 0.0028
    m.particle_system.seed = seed


def grp(parent=None, loc=(0, 0, 0), rot=(0, 0, 0), name="grp"):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    if parent:
        e.parent = parent
    e.location = loc
    e.rotation_euler = Euler([math.radians(a) for a in rot])
    return e


def deg(o, x=None, y=None, z=None):
    r = o.rotation_euler
    if x is not None:
        r.x = math.radians(x)
    if y is not None:
        r.y = math.radians(y)
    if z is not None:
        r.z = math.radians(z)


def show(o, on):
    o.hide_render = not on
    o.hide_viewport = not on
    for c in o.children:
        show(c, on)


def aim(o, d):
    """グループの -Z を d の むきへ（うでを のばす）"""
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector(d).normalized().to_track_quat("-Z", "Y")


# ---------- うごきの どうぐ ----------
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def ramp(t, a, b):
    """t が a→b の あいだに 0→1（なめらか）"""
    return ease((t - a) / (b - a)) if b > a else float(t >= a)


def pulse(t, a, b, soft=0.25):
    return ramp(t, a, a + soft) * (1 - ramp(t, b - soft, b))


def pop(t, a, d=0.45):
    """ぽよんと でる（すこし いきすぎて もどる）"""
    x = clamp((t - a) / d)
    if x <= 0:
        return 0.0
    c = 1.9
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


def mix(a, b, k):
    return a + (b - a) * k


def vmix(a, b, k):
    return Vector(a).lerp(Vector(b), k)


def path(pts, u):
    """点を とおる みち（u: 0〜1）"""
    n = len(pts) - 1
    x = clamp(u) * n
    i = min(int(x), n - 1)
    f = x - i
    p = [Vector(pts[max(0, min(n, i + k))]) for k in (-1, 0, 1, 2)]
    if i == 0:
        p[0] = p[1] * 2 - p[2]
    if i == n - 1:
        p[3] = p[2] * 2 - p[1]
    return 0.5 * (2 * p[1] + (p[2] - p[0]) * f + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * f * f + (3 * p[1] - p[0] - 3 * p[2] + p[3]) * f**3)


def wob(t, f=1.0, ph=0.0):
    return math.sin(2 * math.pi * f * t + ph)
