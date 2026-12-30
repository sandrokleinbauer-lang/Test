"""Kleine Blender-Bibliothek: Spielzeug-Look, Sprites mit transparentem Hintergrund."""
import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix, Euler, noise
OUT = os.environ.get('OUT', 'render'); os.makedirs(OUT, exist_ok=True)
PX = 96; ELEV = math.radians(13)
_m = {}
def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (1,)
def mat(col, rough=.42, metal=0, bump=.12, scale=9, coat=.0, sss=.0, emit=0, alpha=1, var=0.0):
    k = (col, rough, metal, bump, scale, coat, sss, emit, alpha, var)
    if k in _m: return _m[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = hexc(col); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    p.inputs['Coat Weight'].default_value = coat; p.inputs['Subsurface Weight'].default_value = sss; p.inputs['Alpha'].default_value = alpha
    if sss: p.inputs['Subsurface Radius'].default_value = (.1, .06, .04)
    if emit: p.inputs['Emission Color'].default_value = hexc(col); p.inputs['Emission Strength'].default_value = emit
    if bump or var:
        g = nt.nodes.new('ShaderNodeNewGeometry'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 3
        nt.links.new(g.outputs['Position'], n.inputs['Vector'])
        if bump:
            b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .08
            nt.links.new(n.outputs['Factor' if 'Factor' in n.outputs else 'Fac'], b.inputs['Height']); nt.links.new(b.outputs['Normal'], p.inputs['Normal'])
        if var:
            n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.3; nt.links.new(g.outputs['Position'], n2.inputs['Vector'])
            mx = nt.nodes.new('ShaderNodeHueSaturation'); mx.inputs['Color'].default_value = hexc(col)
            mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = 1 - var; mr.inputs[4].default_value = 1 + var
            nt.links.new(n2.outputs['Factor' if 'Factor' in n2.outputs else 'Fac'], mr.inputs[0]); nt.links.new(mr.outputs[0], mx.inputs['Value']); nt.links.new(mx.outputs[0], p.inputs['Base Color'])
    _m[k] = m; return m
def reset():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for d in (bpy.data.meshes, bpy.data.curves, bpy.data.lights, bpy.data.cameras):
        for x in list(d): d.remove(x)
def add(me, m, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), smooth=True, parent=None, bev=0, seg=3, sub=0):
    o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; o.scale = sc if hasattr(sc, '__len__') else (sc,) * 3
    if m: me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if bev:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(35)
        o.modifiers.new('w', 'WEIGHTED_NORMAL').keep_sharp = False
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = sub; s.render_levels = sub
    if parent: o.parent = parent
    return o
def bm_mesh(fn):
    bm = bmesh.new(); fn(bm); me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); return me
def box(m, loc, size, rot=(0, 0, 0), bev=.06, parent=None, seg=3):
    me = bm_mesh(lambda bm: (bmesh.ops.create_cube(bm, size=1), bmesh.ops.scale(bm, vec=size, verts=bm.verts)))
    return add(me, m, loc, rot, bev=min(bev, min(size) * .49), parent=parent, seg=seg)
def cyl(m, loc, r, h, rot=(0, 0, 0), r2=None, bev=.03, n=40, parent=None):
    me = bm_mesh(lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h))
    return add(me, m, loc, rot, bev=bev, parent=parent)
def sph(m, loc, r, sc=(1, 1, 1), rot=(0, 0, 0), parent=None, n=32):
    me = bm_mesh(lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=n // 2, radius=r))
    return add(me, m, loc, rot, sc, parent=parent)
def torus(m, loc, R, r, rot=(0, 0, 0), parent=None, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=56, minor_segments=18, location=loc, rotation=[math.radians(a) for a in rot])
    o = bpy.context.object; o.scale = sc; o.data.materials.append(m)
    for c in list(o.users_collection): c.objects.unlink(o)
    bpy.context.scene.collection.objects.link(o); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.parent = parent; return o
def tube(m, pts, r, parent=None, taper=None):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True
    s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = min(4, len(pts))
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = 1 if taper is None else taper[i]
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); o.parent = parent; return o
def prism(m, pts, depth, loc=(0, 0, 0), rot=(0, 0, 0), bev=.04, parent=None):
    """Extrudiertes Polygon in der XZ-Ebene"""
    def f(bm):
        vs = [bm.verts.new((x, -depth / 2, z)) for x, z in pts]; fc = bm.faces.new(vs)
        r = bmesh.ops.extrude_face_region(bm, geom=[fc]); bmesh.ops.translate(bm, vec=(0, depth, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return add(bm_mesh(f), m, loc, rot, bev=bev, parent=parent)
def rock(m, loc, r, seed=0, sc=(1, 1, 1), rot=(0, 0, 0), rough=.35, flat=False, parent=None, facet=5):
    """Knuffiger Stein mit gerundeten Facetten"""
    rnd = random.Random(seed)
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
        pl = [(Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(), rnd.uniform(.72, .95)) for _ in range(facet * 3)]
        for v in bm.verts:
            d = v.co.normalized(); s = 1
            for n, k in pl:
                c = d.dot(n)
                if c > .05: s = min(s, k / c)
            v.co = d * (s * .93 + .07) * (1 + .05 * noise.noise(d * 2.2 + Vector((seed, 0, 0)))) * r
        for _ in range(2): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    return add(bm_mesh(f), m, loc, rot, sc, parent=parent)
def blob(m, loc, r, seed=0, amp=.12, freq=1.6, sc=(1, 1, 1), parent=None):
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
        for v in bm.verts: v.co = v.co.normalized() * r * (1 + amp * noise.noise(v.co * freq + Vector((seed * 7.1, seed, 0))))
    return add(bm_mesh(f), m, loc, (0, 0, 0), sc, parent=parent)
def empty(loc=(0, 0, 0), rot=(0, 0, 0), sc=1, parent=None):
    o = bpy.data.objects.new('e', None); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; o.scale = (sc,) * 3 if not hasattr(sc, '__len__') else sc; o.parent = parent; return o
def scene(key='#fff3df', sun=3.2, amb='#cfe3ff', ambs=.75, sunrot=(48, 8, -32), fill=.7):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces = 5; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .03
    s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('THR', '2'))
    w = s.world or bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bgn = [n for n in w.node_tree.nodes if n.type == 'BACKGROUND'][0]
    bgn.inputs[0].default_value = hexc(amb); bgn.inputs[1].default_value = ambs
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = sun; l.angle = math.radians(18); l.color = hexc(key)[:3]
    o = bpy.data.objects.new('sun', l); s.collection.objects.link(o); o.rotation_euler = [math.radians(a) for a in sunrot]
    if fill:
        l2 = bpy.data.lights.new('f', 'SUN'); l2.energy = fill; l2.angle = 1.5; o2 = bpy.data.objects.new('f', l2); s.collection.objects.link(o2); o2.rotation_euler = [math.radians(a) for a in (70, 0, 40)]
def shot(name, x0, x1, y0, y1, px=PX, spp=40, elev=ELEV):
    """Rendert Bildschirmrechteck (Kacheln). Ursprung = Bodenpunkt."""
    s = bpy.context.scene; W, H = x1 - x0, y1 - y0
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(W, H); c.clip_end = 400
    o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o
    up = Vector((0, math.sin(elev), math.cos(elev))); fw = Vector((0, math.cos(elev), -math.sin(elev)))
    o.location = Vector(((x0 + x1) / 2, 0, 0)) + up * ((y0 + y1) / 2) - fw * 100; o.rotation_euler = (math.pi / 2 - elev, 0, 0)
    s.render.resolution_x = round(W * px); s.render.resolution_y = round(H * px); s.render.resolution_percentage = 100; s.cycles.samples = spp
    s.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)
    with open(os.path.join(OUT, name + '.txt'), 'w') as f: f.write(f'{x0} {y1} {px}')
    bpy.data.objects.remove(o, do_unlink=True)
