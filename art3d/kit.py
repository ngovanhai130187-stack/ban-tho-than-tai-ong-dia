"""Bộ đồ nghề dựng hình cho Blender (bpy): vật liệu và các khối cơ bản. Mặt trước của mọi vật hướng về -y."""
import math
import random

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

groups = {}
_current = None
_origin = Matrix.Identity(4)


def group(name, at=(0, 0, 0), scale=1.0, turn=0.0):
    """Các khối tạo sau lệnh này thuộc nhóm `name`, đặt tại `at`."""
    global _current, _origin
    _current = name
    groups.setdefault(name, [])
    _origin = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Scale(scale, 4)


def _add(data, material, matrix=Matrix.Identity(4)):
    obj = bpy.data.objects.new(_current, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.matrix_world = _origin @ matrix
    if material is not None:
        if not data.materials:
            data.materials.append(None)
        obj.material_slots[0].link = 'OBJECT'
        obj.material_slots[0].material = material
    groups[_current].append(obj)
    return obj


def rgb(hex_color):
    c = [int(hex_color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]


def mat(color, rough=0.45, metal=0.0, sss=0.0, coat=0.0, glass=0.0, glow=0.0, bump=0.0, bump_scale=30, mottled=None):
    m = bpy.data.materials.new('m')
    m.use_nodes = True
    n = m.node_tree.nodes
    link = m.node_tree.links.new
    p = n['Principled BSDF']
    p.inputs['Base Color'].default_value = rgb(color)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Coat Roughness'].default_value = 0.08
    p.inputs['Transmission Weight'].default_value = glass
    if glass:
        p.inputs['IOR'].default_value = 1.2
    if sss:
        p.inputs['Subsurface Weight'].default_value = sss
        p.inputs['Subsurface Radius'].default_value = (1, 0.35, 0.18)
        p.inputs['Subsurface Scale'].default_value = 0.05
    if glow:
        p.inputs['Emission Color'].default_value = rgb(color)
        p.inputs['Emission Strength'].default_value = glow
    if bump or mottled:
        noise = n.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = bump_scale
        coords = n.new('ShaderNodeTexCoord')
        link(coords.outputs['Object'], noise.inputs['Vector'])
        if bump:
            b = n.new('ShaderNodeBump')
            b.inputs['Strength'].default_value = bump
            b.inputs['Distance'].default_value = 0.02
            link(noise.outputs['Fac'], b.inputs['Height'])
            link(b.outputs['Normal'], p.inputs['Normal'])
        if mottled:
            ramp = n.new('ShaderNodeValToRGB')
            ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.35, 0.65
            ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = rgb(color), rgb(mottled)
            link(noise.outputs['Fac'], ramp.inputs['Fac'])
            link(ramp.outputs['Color'], p.inputs['Base Color'])
    return m


def wood(dark, light, rough=0.3, coat=0.6, stretch=(1, 8, 8), scale=2.2):
    m = mat(light, rough, coat=coat)
    n, link = m.node_tree.nodes, m.node_tree.links.new
    coords, mapping, noise, ramp = (n.new(t) for t in ('ShaderNodeTexCoord', 'ShaderNodeMapping', 'ShaderNodeTexNoise', 'ShaderNodeValToRGB'))
    mapping.inputs['Scale'].default_value = stretch
    noise.inputs['Scale'].default_value = scale
    noise.inputs['Detail'].default_value = 6
    noise.inputs['Distortion'].default_value = 1.2
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.36, 0.66
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = rgb(dark), rgb(light)
    link(coords.outputs['Object'], mapping.inputs['Vector'])
    link(mapping.outputs['Vector'], noise.inputs['Vector'])
    link(noise.outputs['Fac'], ramp.inputs['Fac'])
    link(ramp.outputs['Color'], n['Principled BSDF'].inputs['Base Color'])
    return m


_sphere = None


def ball(at, r, material, rot=(0, 0, 0)):
    """Cầu hoặc bầu dục: r là số hoặc (rx, ry, rz)."""
    global _sphere
    if _sphere is None:
        _sphere = bpy.data.meshes.new('sphere')
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=1)
        for f in bm.faces:
            f.smooth = True
        bm.to_mesh(_sphere)
        bm.free()
    r = (r, r, r) if isinstance(r, (int, float)) else r
    m = Matrix.Translation(at) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4() @ Matrix.Diagonal((*r, 1))
    return _add(_sphere, material, m)


def tube(points, radius, material, closed=False, resolution=8, flat=1.0, tilt=0.0):
    """Ống mềm đi qua các điểm; radius là số hoặc danh sách bán kính tại từng điểm."""
    curve = bpy.data.curves.new('tube', 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = 1
    curve.bevel_resolution = 6
    curve.resolution_u = resolution
    curve.use_fill_caps = True
    s = curve.splines.new('NURBS')
    s.points.add(len(points) - 1)
    radii = [radius] * len(points) if isinstance(radius, (int, float)) else radius
    for p, co, r in zip(s.points, points, radii):
        p.co = (*co, 1)
        p.radius = r
        p.tilt = tilt
    s.use_cyclic_u = closed
    s.use_endpoint_u = not closed
    s.order_u = min(4, len(points))
    if flat != 1.0:  # tiết diện dẹt
        profile = bpy.data.curves.new('profile', 'CURVE')
        ps = profile.splines.new('NURBS')
        ps.points.add(7)
        for i, p in enumerate(ps.points):
            a = i * math.pi / 4
            p.co = (math.cos(a), math.sin(a) * flat, 0, 1)
        ps.use_cyclic_u = True
        holder = bpy.data.objects.new('profile', profile)
        curve.bevel_mode = 'OBJECT'
        curve.bevel_object = holder
    for sp in curve.splines:
        sp.use_smooth = True
    return _add(curve, material)


def ring(at, r, thick, material, rot=(0, 0, 0), squash=1.0, segments=24):
    pts = []
    turn = Euler([math.radians(a) for a in rot]).to_matrix()
    for i in range(segments):
        a = 2 * math.pi * i / segments
        pts.append(Vector(at) + turn @ Vector((math.cos(a) * r, math.sin(a) * r * squash, 0)))
    return tube(pts, thick, material, closed=True, resolution=4)


def _mesh(verts, faces, material, smooth=True, matrix=Matrix.Identity(4), subsurf=0, bevel=0.0):
    me = bpy.data.meshes.new('mesh')
    me.from_pydata(verts, [], faces)
    me.update()
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons))
    o = _add(me, material, matrix)
    if bevel:
        mod = o.modifiers.new('bevel', 'BEVEL')
        mod.width = bevel
        mod.segments = 4
        mod.limit_method = 'ANGLE'
    if subsurf:
        mod = o.modifiers.new('sub', 'SUBSURF')
        mod.levels = mod.render_levels = subsurf
    return o


def mesh(verts, faces, material, thick):
    """Tấm mỏng cong tự do, dày `thick`."""
    o = _mesh(verts, faces, material)
    mod = o.modifiers.new('thick', 'SOLIDIFY')
    mod.thickness = thick
    mod.offset = 0
    return o


def lathe(profile, material, at=(0, 0, 0), folds=0, depth=0.0, squash=1.0, segments=96, rot=(0, 0, 0), fold_at=lambda t: 1.0):
    """Khối tiện tròn từ biên dạng [(bán kính, cao)]; folds/depth tạo nếp gấp quanh thân."""
    fine = []
    for i in range(len(profile) - 1):  # nội suy Catmull-Rom cho mượt
        p0, p1, p2, p3 = (Vector(profile[max(0, min(len(profile) - 1, i + k))]) for k in (-1, 0, 1, 2))
        steps = 1 if (p2 - p1).length < 1e-4 else 5
        for s in range(steps):
            t = s / steps
            fine.append(0.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    fine.append(Vector(profile[-1]))
    verts, faces = [], []
    for j, (r, z) in enumerate(fine):
        k = fold_at(j / (len(fine) - 1))
        for i in range(segments):
            a = 2 * math.pi * i / segments
            rr = max(0, r) * (1 + depth * k * math.cos(folds * a))
            verts.append((math.cos(a) * rr, math.sin(a) * rr * squash, z))
    for j in range(len(fine) - 1):
        for i in range(segments):
            b = (i + 1) % segments
            faces.append((j * segments + i, j * segments + b, (j + 1) * segments + b, (j + 1) * segments + i))
    m = Matrix.Translation(at) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()
    return _mesh(verts, faces, material, matrix=m)


def box(at, size, material, bevel=0.01, rot=(0, 0, 0)):
    x, y, z = (s / 2 for s in size)
    verts = [(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    m = Matrix.Translation(at) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()
    return _mesh(verts, faces, material, smooth=False, matrix=m, bevel=bevel)


def plate(outline, thick, material, at=(0, 0, 0), rot=(90, 0, 0), bevel=0.008):
    """Miếng phẳng theo đường viền 2D, dày `thick`, mặc định dựng đứng quay ra trước."""
    curve = bpy.data.curves.new('plate', 'CURVE')
    curve.dimensions = '2D'
    curve.fill_mode = 'BOTH'
    curve.extrude = thick / 2
    curve.bevel_depth = bevel
    curve.bevel_resolution = 3
    s = curve.splines.new('POLY')
    s.points.add(len(outline) - 1)
    for p, co in zip(s.points, outline):
        p.co = (*co, 0, 1)
    s.use_cyclic_u = True
    m = Matrix.Translation(at) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()
    return _add(curve, material, m)


def text(words, at, size, font, material, thick=0.012, rot=(90, 0, 0)):
    curve = bpy.data.curves.new('text', 'FONT')
    curve.body = words
    curve.font = font
    curve.size = size
    curve.extrude = thick
    curve.bevel_depth = 0.003
    curve.align_x = 'CENTER'
    curve.align_y = 'CENTER'
    m = Matrix.Translation(at) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()
    return _add(curve, material, m)


def cut(target, cutter):
    """Khoét `cutter` khỏi `target`."""
    mod = target.modifiers.new('cut', 'BOOLEAN')
    mod.object = cutter
    mod.operation = 'DIFFERENCE'
    mod.solver = 'EXACT'
    cutter.hide_render = True
    groups[_current].remove(cutter)


rnd = random.Random(8)
