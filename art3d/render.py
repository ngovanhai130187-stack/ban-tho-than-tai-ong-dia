"""Kết xuất bàn thờ 3D thành các lớp ảnh cho ứng dụng.

  python render.py xem.png                 xem thử cả cảnh
  python render.py --out <thư mục> [lớp…]  kết xuất các lớp (mặc định: tất cả) kèm layout.json
Cần: pip install bpy fonttools brotli pillow
"""
import argparse
import json
import math
import os
import sys
import tempfile
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
import kit
import scene as altar

HERE = Path(__file__).parent
STAGE = (420, 340)
MO = (212, 129.7)  # hiện trong khung 170x104
ELEVATION = math.radians(16)


def font():
    """Ghép font Charm (chữ thường + dấu tiếng Việt) từ bản web của ứng dụng."""
    from fontTools.merge import Merger
    from fontTools.ttLib import TTFont
    tmp = Path(tempfile.mkdtemp())
    parts = []
    for name in ('latin', 'vietnamese'):
        f = TTFont(HERE / f'../src/renderer/fonts/charm-{name}-700-normal.woff2')
        f.flavor = None
        for table in ('GSUB', 'GPOS', 'GDEF'):
            if table in f:
                del f[table]
        parts.append(str(tmp / f'{name}.ttf'))
        f.save(parts[-1])
    Merger().merge(parts).save(tmp / 'charm.ttf')
    return bpy.data.fonts.load(str(tmp / 'charm.ttf'))


def fade_shadow(image, scale, box, frame):
    """Phần chỉ có bóng (màu đen) tan dần về phía mép ảnh, trừ mép trùng với mép khung."""
    import numpy as np
    from PIL import Image
    pixels = np.asarray(image).astype(np.float32)
    height, width = pixels.shape[:2]
    reach = 16 * scale
    far = np.full(max(height, width), np.inf)
    x, y = np.arange(width), np.arange(height)
    left = x if box[0] > 0 else far[:width]
    right = width - 1 - x if box[2] < frame[0] else far[:width]
    top = y if box[1] > 0 else far[:height]
    bottom = height - 1 - y if box[3] < frame[1] else far[:height]
    edge = np.minimum(np.minimum(left, right)[None, :], np.minimum(top, bottom)[:, None])
    t = np.clip(edge / reach, 0, 1)
    ramp = t * t * (3 - 2 * t)
    shadow = np.clip(1 - pixels[..., :3].max(axis=2) / 24, 0, 1)
    pixels[..., 3] *= 1 - shadow * (1 - ramp)
    return Image.fromarray(pixels.round().astype(np.uint8))


def light(at, target, size, power, color):
    data = bpy.data.lights.new('area', 'AREA')
    data.shape = 'DISK'
    data.size, data.energy, data.color = size, power, color
    o = bpy.data.objects.new('light', data)
    o.location = at
    o.rotation_euler = (Vector(target) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


def camera(name, size, centre, distance=11):
    """Máy ảnh nhìn xuống nhẹ; `centre` là điểm nằm giữa khung hình."""
    data = bpy.data.cameras.new(name)
    data.sensor_fit = 'HORIZONTAL'
    data.lens = data.sensor_width * distance / (size[0] / 100)
    o = bpy.data.objects.new(name, data)
    back = Vector((0, -math.cos(ELEVATION), math.sin(ELEVATION)))
    o.location = Vector(centre) + back * distance
    o.rotation_euler = (-back).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


def setup(samples):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    s.cycles.film_transparent_glass = True
    s.cycles.max_bounces = 8
    s.render.film_transparent = True
    s.render.use_persistent_data = True
    s.view_settings.view_transform = 'Standard'
    s.view_settings.exposure = 0.0
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (1.0, 0.72, 0.5, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.3
    light((-3.2, -5, 5), (0, 0.2, 0.8), 2.2, 420, (1, 0.9, 0.76))
    light((4, -4.5, 2.6), (0, 0.3, 0.9), 2.6, 130, (1, 0.78, 0.6))
    light((0, -2.6, 3.6), (0, 0.6, 0.6), 1.2, 60, (1, 0.85, 0.6))
    for x, y in altar.CANDLES:
        d = bpy.data.lights.new('candle', 'POINT')
        d.energy, d.color, d.shadow_soft_size = 7, (1, 0.55, 0.2), 0.06
        o = bpy.data.objects.new('candle', d)
        o.location = (x, y - 0.12, 0.72)
        s.collection.objects.link(o)


# lớp: (các nhóm hiện, các nhóm chỉ hứng bóng, máy ảnh)
LAYERS = {
    'back': (['back'], [], 'stage'),
    'frame': (['frame'], [], 'stage'),
    'lantern': (['lantern'], [], 'stage'),
    'props': (['props'], ['hứng:bàn'], 'stage'),
    'halo': (['halo'], [], 'halo'),
    'mo-cushion': (['mo:cushion'], [], 'mo'),
    'mo-body': (['mo:body'], ['hứng:gối'], 'mo'),
    'mo-mallet': (['mo:mallet'], [], 'mo'),
}
for who in altar.CHARS:
    LAYERS[f'{who}-body'] = ([f'{who}:body'], ['hứng:bàn'], 'stage')
    for mood in ('calm', 'blink', 'happy'):
        LAYERS[f'{who}-{mood}'] = ([f'{who}:head', f'{who}:{mood}'], [f'{who}:body'], 'stage')
LAYERS['ongDia-fan'] = (['ongDia:fan'], [], 'stage')
for item in altar.OFFERINGS:
    LAYERS[f'le-{item}'] = ([item], ['hứng:bàn'], 'stage')


def main():
    args = argparse.ArgumentParser()
    args.add_argument('preview', nargs='?')
    args.add_argument('--out')
    args.add_argument('--only', nargs='*')
    args.add_argument('--scale', type=float, default=3)
    args.add_argument('--samples', type=int, default=48)
    args.add_argument('--view', default='stage')
    a = args.parse_args()

    bpy.ops.wm.read_factory_settings(use_empty=True)
    setup(a.samples)
    altar.materials()
    charm = font()
    altar.back(charm)
    altar.frame(charm)
    altar.lantern()
    altar.halo()
    altar.than_tai()
    altar.ong_dia()
    altar.props()
    altar.offerings()
    altar.wooden_fish()
    altar.shadow_planes()

    s = bpy.context.scene
    # Gốc toạ độ (giữa mặt bàn) nằm ở điểm (210, 278) trên khung 420x340.
    up = Vector((0, math.sin(ELEVATION), math.cos(ELEVATION)))
    cams = {'stage': (camera('stage', STAGE, up * 1.05), STAGE), 'mo': (camera('mo', MO, Vector((0.12, 0, 0)) + up * 0.435), MO), 'halo': (camera('halo', (130, 130), (0, -6, 0)), (130, 130))}
    cams['halo'][0].rotation_euler = (math.pi / 2, 0, 0)
    cams['halo'][0].location = (0, -17, 0)

    def show(visible, catchers, view, scale):
        for name, objects in kit.groups.items():
            for o in objects:
                o.hide_render = name not in visible and name not in catchers
                o.is_shadow_catcher = name in catchers
                o.visible_camera = True
                if name == 'frame' and visible == ['back']:  # mái và cột không hiện nhưng vẫn che sáng, đổ bóng lên tường
                    o.hide_render = o.visible_camera = False
        s.camera, size = cams[view]
        s.render.resolution_x, s.render.resolution_y = round(size[0] * scale), round(size[1] * scale)

    if a.preview:
        everything = [n for n in kit.groups if not n.startswith(('mo:', 'hứng')) and n != 'halo' and ':blink' not in n and ':calm' not in n]
        show(everything if a.view == 'stage' else [n for n in kit.groups if n.startswith('mo:')], [], a.view, a.scale)
        s.render.filepath = os.path.abspath(a.preview)
        bpy.ops.render.render(write_still=True)
        return

    from PIL import Image
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    layout_file = out / 'layout.json'
    layout = json.loads(layout_file.read_text()) if layout_file.exists() else {'layers': {}}
    for name in LAYERS if a.only is None else a.only:  # --only không kèm tên: chỉ tính lại layout.js
        visible, catchers, view = LAYERS[name]
        show(visible, catchers, view, a.scale)
        png = Path(tempfile.mkdtemp()) / 'x.png'
        s.render.filepath = str(png)

        def shoot(scale, samples):
            s.render.resolution_x, s.render.resolution_y = round(cams[view][1][0] * scale), round(cams[view][1][1] * scale)
            s.cycles.samples = samples
            bpy.ops.render.render(write_still=True)
            return Image.open(png).convert('RGBA')

        # Dò nhanh vùng có hình ở cỡ nhỏ, rồi chỉ kết xuất đúng vùng đó.
        s.render.use_border = False
        show(visible, [], view, 1)
        rough = shoot(1, 4)
        show(visible, catchers, view, a.scale)
        x1, y1, x2, y2 = rough.getchannel('A').point(lambda v: 255 if v > 14 else 0).getbbox()
        width, height = rough.size
        margin = 24 if catchers else 0  # chừa chỗ cho bóng, đổ về bên phải
        x1, y1, x2, y2 = max(0, x1 - 2 - margin // 3), max(0, y1 - 2 - margin // 3), min(width, x2 + 2 + margin), min(height, y2 + 2 + margin // 3)
        s.render.use_border = s.render.use_crop_to_border = True
        s.render.border_min_x, s.render.border_max_x = x1 / width, x2 / width
        s.render.border_min_y, s.render.border_max_y = 1 - y2 / height, 1 - y1 / height
        image = shoot(a.scale, a.samples)
        if catchers:
            image = fade_shadow(image, a.scale, (x1, y1, x2, y2), rough.size)
        image.putalpha(image.getchannel('A').point(lambda v: 0 if v < 7 else v))  # bỏ nhiễu ở rìa bóng
        if name == 'back':
            image = image.convert('RGB')
        image.save(out / f'{name}.webp', quality=88, method=6, alpha_quality=92)
        layout['layers'][name] = [x1, y1, x2 - x1, y2 - y1]
        layout_file.write_text(json.dumps(layout))
        print('LỚP', name, layout['layers'][name], (out / f'{name}.webp').stat().st_size // 1024, 'KB', flush=True)
    s.camera = cams['stage'][0]
    s.render.resolution_x, s.render.resolution_y = STAGE
    bpy.context.view_layer.update()
    points = {}
    for name, positions in altar.flames_and_sticks().items():
        points[name] = []
        for p in positions:
            v = world_to_camera_view(s, s.camera, Vector(p))
            points[name].append([round(v.x * STAGE[0], 1), round((1 - v.y) * STAGE[1], 1)])
    layout['points'] = points
    layout_file.write_text(json.dumps(layout))
    (out / 'layout.js').write_text("'use strict';\n/** Sinh bởi art3d/render.py: chỗ của các lớp [x, y, rộng, cao] và các điểm neo. */\nApp.layout = " + json.dumps(layout, indent=2) + ';\n')


main()
