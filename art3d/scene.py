"""Bàn thờ 3D: khung, hai ông, đồ thờ và lễ vật. Đơn vị: 1 = 100 điểm ảnh trên khung 420x340."""
import math

import bpy
from kit import ball, box, cut, group, lathe, mat, mesh, plate, ring, rnd, text, tube, wood

M = {}


def materials():
    M.update(
        night=mat('#3a100a', 0.8), letter=mat('#ffd060', 0.35, 0.6, glow=0.45),
        gold=mat('#f7b733', 0.24, 1, bump=0.05, bump_scale=14), gold_soft=mat('#ffc957', 0.38, 0.9),
        bronze=mat('#d18a35', 0.3, 1, bump=0.12, bump_scale=18), lacquer=mat('#9c120c', 0.3, coat=0.35), lacquer_dark=mat('#6a0d0a', 0.3, coat=0.6),
        tile=mat('#b3200f', 0.38, coat=0.3), wall=mat('#7d130e', 0.6, mottled='#8f1a12', bump_scale=5), black=mat('#1a0e0c', 0.35, coat=0.5),
        robe=mat('#bd170b', 0.42, bump=0.06, bump_scale=60), green=mat('#0f7a58', 0.42, bump=0.06, bump_scale=60), purple=mat('#7a1f4a', 0.45),
        trousers=mat('#8a3a1c', 0.55), cream=mat('#fff0d2', 0.6), skin=mat('#f6b98c', 0.42, sss=0.35), skin_belly=mat('#f8c096', 0.4, sss=0.35),
        blush=mat('#f28a6c', 0.5, sss=0.4), white=mat('#fffaf0', 0.5, sss=0.15), brow=mat('#3a1b10', 0.5), eye=mat('#160906', 0.08, coat=1),
        shine=mat('#ffffff', 0.3, glow=2.5), lip=mat('#a8241d', 0.35, coat=0.5), tongue=mat('#ef6d63', 0.4), jade=mat('#2fa37c', 0.15, coat=1, sss=0.3),
        ruby=mat('#e02018', 0.1, coat=1), bead=mat('#7a3512', 0.25, coat=0.8), straw=mat('#e2bd62', 0.6), porcelain=mat('#f6f8fb', 0.12, coat=1, sss=0.1),
        cobalt=mat('#2458ad', 0.2, coat=1), wax=mat('#e02414', 0.35, sss=0.4), wood=wood('#4a1a0c', '#8e4322'), wood_dark=wood('#35120a', '#5e2412'),
        ash=mat('#cfc4b4', 0.95, bump=0.6, bump_scale=60), leaf=mat('#2f8a35', 0.4, coat=0.3), leaf_dark=mat('#1c5b2a', 0.45, coat=0.3), stem=mat('#6b4a1f', 0.7),
        apple=mat('#d81f1a', 0.18, coat=0.9), orange=mat('#f7861b', 0.4, bump=0.35, bump_scale=90), banana=mat('#f8cf2f', 0.4, sss=0.2),
        grape=mat('#6a2c93', 0.2, coat=0.6, sss=0.2), dragon=mat('#e8326b', 0.35, sss=0.2), dragon_leaf=mat('#7cb83c', 0.4), petal=mat('#ffc61a', 0.55, sss=0.2), petal_deep=mat('#f59a10', 0.55, sss=0.2),
        glass=mat('#ffffff', 0.02, glass=1), ice=mat('#fdf6ee', 0.12, glass=0.75), coffee=mat('#4a2210', 0.12, coat=0.6), coffee_milk=mat('#a9683a', 0.15, coat=0.6), milk=mat('#f7e6c8', 0.2, coat=0.5),
        milktea=mat('#d9a36e', 0.18, coat=0.6), pearl=mat('#1c0d09', 0.1, coat=1), red_straw=mat('#ff3b2f', 0.3, coat=0.5), pink=mat('#ff6fa0', 0.3, coat=0.5),
        bamboo=mat('#dca75a', 0.55, bump=0.2, bump_scale=40), bun=mat('#fffaf0', 0.55, sss=0.35), rice=mat('#f0481a', 0.35, sss=0.3), wrap=mat('#2d7436', 0.45, coat=0.25, mottled='#3f8f3c', bump_scale=5),
        roast=mat('#b8501a', 0.2, coat=0.9, mottled='#c4601f', bump_scale=1.2), roast_dark=mat('#7a2c10', 0.25, coat=0.8), mo=wood('#6e2c12', '#c9712f', 0.22, 0.8, (1, 4, 6), 1.6),
        lotus=mat('#f58ba6', 0.42, sss=0.3), lotus_deep=mat('#d9486f', 0.42, sss=0.25),
        slot=mat('#1d0a05', 0.9), paper=mat('#ff4a26', 0.5, glow=1.1), dark=mat('#210a07', 0.8))


# ---------------------------------------------------------------- Khung bàn thờ
def back(font):
    group('back')
    box((0, 1.42, 1.0), (6, 0.1, 3.6), M['wall'], 0)
    box((0, 1.36, 2.75), (6, 0.04, 2.1), M['night'], 0)
    for s in (-1, 1):
        box((s * 0.62, 1.35, 1.1), (0.035, 0.05, 2.4), M['gold_soft'])
        box((s * 1.26, 1.35, 1.1), (0.035, 0.05, 2.4), M['gold_soft'])
    # Mặt nguyệt giữa hai ông
    lathe([(0, 0), (0.46, 0), (0.5, 0.03), (0.5, 0.06), (0, 0.06)], M['lacquer'], (0, 1.38, 1.18), rot=(90, 0, 0))
    ring((0, 1.31, 1.18), 0.5, 0.032, M['gold'], (90, 0, 0), segments=32)
    ring((0, 1.31, 1.18), 0.41, 0.01, M['gold'], (90, 0, 0), segments=32)
    text('Phúc', (0, 1.31, 1.2), 0.42, font, M['letter'], 0.02)
    for i in range(24):
        a = i * math.pi / 12
        ball((math.cos(a) * 0.455, 1.31, 1.18 + math.sin(a) * 0.455), 0.013, M['gold'])
    # Mặt bàn
    box((0, 0.2, -0.05), (5.6, 2.5, 0.1), M['wood'], 0.012)
    box((0, -1.02, -0.045), (5.6, 0.05, 0.075), M['gold'], 0.02)
    box((0, -1.0, -0.4), (5.6, 0.06, 0.66), M['wood_dark'], 0)
    for s in (-1, 1):
        for k in range(3):
            x = s * (0.98 + k * 0.42)
            tube([(x + s * 0.17 * math.cos(t) * (1 - t / 9), -1.045, -0.17 + 0.07 * math.sin(t) * (1 - t / 9)) for t in [i * 0.55 for i in range(13)]], 0.013, M['gold'])
    plate([(-0.62, 0.02), (0.62, 0.02), (0.52, -0.14), (0.3, -0.22), (0, -0.26), (-0.3, -0.22), (-0.52, -0.14)], 0.03, M['lacquer'], (0, -1.06, -0.09))
    tube([(-0.62, -1.085, -0.08), (-0.53, -1.085, -0.23), (-0.3, -1.085, -0.31), (0, -1.085, -0.35), (0.3, -1.085, -0.31), (0.53, -1.085, -0.23), (0.62, -1.085, -0.08)], 0.014, M['gold'])
    coin((0, -1.1, -0.2), 0.085, (90, 0, 0))
    # Câu đối
    for s, words in ((-1, ['Thổ', 'Năng', 'Sinh', 'Bạch', 'Ngọc']), (1, ['Địa', 'Khả', 'Xuất', 'Hoàng', 'Kim'])):
        x = s * 1.58
        box((x, 1.3, 0.93), (0.31, 0.06, 1.06), M['lacquer'], 0.02)
        for dx in (-0.155, 0.155):
            tube([(x + dx, 1.265, 0.45), (x + dx, 1.265, 1.51)], 0.014, M['gold'])
        for z in (0.45, 1.51):
            tube([(x - 0.19, 1.265, z), (x + 0.19, 1.265, z)], 0.02, M['gold'])
        for i, w in enumerate(words):
            text(w, (x, 1.255, 1.38 - i * 0.2), 0.16, font, M['letter'], 0.01)


def shadow_planes():
    """Mặt bàn, tường và gối trơn, chỉ để hứng bóng đổ cho các lớp ảnh rời."""
    group('hứng:bàn')
    box((0, 0.2, -0.05), (5.6, 2.5, 0.1), M['wood'], 0)
    box((0, 1.42, 1.0), (6, 0.1, 3.6), M['wall'], 0)
    group('hứng:gối')
    lathe(CUSHION, M['robe'], squash=0.72, folds=22, depth=0.012)


CUSHION = [(0, 0.0), (0.5, 0.0), (0.56, 0.05), (0.56, 0.1), (0.48, 0.15), (0.3, 0.13), (0, 0.11)]


def coin(at, r, rot):
    ring(at, r, r * 0.13, M['gold'], rot)
    lathe([(0, -r * 0.08), (r, -r * 0.08), (r, r * 0.08), (0, r * 0.08)], M['gold'], at, rot=rot, segments=40)
    box(at, (r * 0.5, r * 0.5, r * 0.24), M['lacquer_dark'], 0.002, rot)


def dragon(points, radii, head_dir):
    """Rồng: thân ống thuôn, vây lưng, đầu có mõm, sừng và râu."""
    tube(points, radii, M['gold'])
    for i in range(2, len(points) - 1):
        p, r = points[i], radii[i]
        ball((p[0], p[1] - r * 0.3, p[2] + r), (r * 0.7, r * 0.35, r * 0.8), M['gold_soft'])
    x, y, z = points[0]
    r = radii[0]
    d = head_dir
    ball((x + d * r * 0.8, y, z + r * 0.4), (r * 1.8, r * 1.4, r * 1.4), M['gold'])
    ball((x + d * r * 2.5, y, z + r * 0.15), (r * 1.2, r * 1.05, r * 0.7), M['gold'])
    ball((x + d * r * 2.2, y, z - r * 0.65), (r * 1.1, r * 0.9, r * 0.35), M['gold'])
    ball((x + d * r * 1.5, y - r * 1.1, z + r * 1.0), r * 0.42, M['ruby'])
    for dy in (-1, 1):
        tube([(x, y + dy * r * 0.6, z + r * 1.4), (x - d * r * 1.6, y + dy * r, z + r * 2.6), (x - d * r * 3, y + dy * r, z + r * 2.7)], [r * 0.4, r * 0.3, r * 0.06], M['gold_soft'])
        tube([(x + d * r * 3, y + dy * r * 0.6, z + r * 0.2), (x + d * r * 4, y + dy * r, z - r * 0.6), (x + d * r * 4.8, y + dy * r, z + r * 0.4)], [r * 0.16, r * 0.12, r * 0.04], M['gold_soft'])


def frame(font):
    group('frame')
    # Mái ngói cong
    def eave(x):
        return 2.03 + 0.3 * (abs(x) / 2.15) ** 3.2
    n = 31
    for i in range(n):
        x = -2.2 + 4.4 * i / (n - 1)
        top, low = (x * 0.66, 0.5, 2.37), (x, -0.42, eave(x))
        mid1 = (x * 0.77, 0.2, 2.21 + 0.06 * (abs(x) / 2.2) ** 3)
        mid2 = (x * 0.91, -0.12, 2.09 + 0.16 * (abs(x) / 2.2) ** 3)
        tube([top, mid1, mid2, low], [0.06, 0.07, 0.078, 0.082], M['tile'])
        lathe([(0, 0), (0.07, 0), (0.078, 0.02), (0.06, 0.035), (0.03, 0.03), (0, 0.045)], M['gold'], (low[0], low[1] - 0.005, low[2]), rot=(90, 0, 0), segments=32)
    xs = [-2.3 + 4.6 * i / 40 for i in range(41)]
    tube([(x, -0.36, eave(x) - 0.085) for x in xs], 0.035, M['gold'])
    tube([(x, -0.28, eave(x) - 0.15) for x in xs], 0.05, M['lacquer'])
    for s in (-1, 1):
        tube([(s * 2.0, -0.4, 2.26), (s * 2.2, -0.42, 2.4), (s * 2.16, -0.42, 2.58), (s * 2.02, -0.42, 2.55), (s * 2.05, -0.42, 2.46)], [0.07, 0.06, 0.045, 0.03, 0.012], M['gold'])
    # Bờ nóc, rồng chầu ngọc lửa
    tube([(-1.5, 0.5, 2.41), (0, 0.5, 2.39), (1.5, 0.5, 2.41)], 0.06, M['gold'])
    for s in (-1, 1):
        pts = [(s * (0.3 + 0.095 * k), 0.44, 2.49 + 0.045 * math.sin(k * 1.35 + 1.4)) for k in range(12)]
        dragon(pts, [0.036, 0.038, 0.04, 0.04, 0.038, 0.036, 0.033, 0.03, 0.026, 0.02, 0.013, 0.006], -s)
    # Cột sơn son quấn rồng
    for s in (-1, 1):
        x, y = s * 1.95, 0.1
        lathe([(0.115, 0), (0.115, 2.15)], M['lacquer'], (x, y, 0))
        lathe([(0.0, 0), (0.17, 0), (0.17, 0.05), (0.14, 0.09), (0.15, 0.13), (0.118, 0.17), (0.11, 0.17)], M['gold'], (x, y, 0))
        lathe([(0.11, 0), (0.13, 0.02), (0.13, 0.05), (0.17, 0.12), (0.17, 0.17), (0, 0.17)], M['gold'], (x, y, 1.83))
        pts, radii = [], []
        for k in range(46):
            t = k / 45
            a = -1.4 + s * t * math.pi * 5.4
            pts.append((x + math.cos(a) * 0.145, y + math.sin(a) * 0.145, 1.66 - t * 1.42))
            radii.append(0.042 * (1 - t) ** 0.6 + 0.008)
        dragon(pts, radii, -s)
    # Hoành phi
    box((0, -0.56, 2.0), (1.36, 0.06, 0.29), M['lacquer'], 0.02)
    for z in (1.86, 2.14):
        tube([(-0.7, -0.6, z), (0.7, -0.6, z)], 0.02, M['gold'])
    for x in (-0.69, 0.69):
        tube([(x, -0.6, 1.85), (x, -0.6, 2.15)], 0.02, M['gold'])
    text('Tụ Bảo Đường', (0, -0.6, 2.005), 0.235, font, M['letter'], 0.014)


def lantern():
    group('lantern', (-1.17, 0.1, 1.71), 0.8)
    tube([(0, 0, 0.42), (0, 0, 0.15)], 0.008, M['gold'])
    lathe([(0.06, -0.13), (0.125, -0.09), (0.15, 0), (0.125, 0.09), (0.06, 0.13)], M['paper'], folds=14, depth=0.035)
    for z in (-0.135, 0.135):
        lathe([(0, -0.015), (0.07, -0.015), (0.07, 0.015), (0, 0.015)], M['gold'], (0, 0, z))
    for i in range(7):
        a = i * 0.9
        tube([(math.cos(a) * 0.02, math.sin(a) * 0.02, -0.14), (math.cos(a) * 0.028, math.sin(a) * 0.028, -0.3)], 0.007, M['gold_soft'])


# ---------------------------------------------------------------- Hai ông
def seat():
    lathe([(0, -0.18), (0.62, -0.18), (0.62, -0.13), (0.56, -0.1), (0.54, -0.05), (0.56, 0)], M['lacquer'], squash=0.8)
    ring((0, 0, -0.14), 0.625, 0.018, M['gold'], squash=0.8, segments=32)
    lathe([(0, 0), (0.56, 0), (0.58, 0.03), (0.56, 0.06), (0.53, 0.07), (0.53, 0.1), (0, 0.1)], M['lacquer'], squash=0.8)
    ring((0, 0, 0.035), 0.575, 0.016, M['gold'], squash=0.8, segments=32)


def face(name, y0, brow, brow_r, mouth_z):
    """Ba nét mặt: thường, chớp mắt, cười tươi; vẽ thành ba nhóm riêng."""
    base = name + ':head'
    z = 1.14
    ball((0, y0 - 0.245, z - 0.03), (0.05, 0.05, 0.042), M['skin'])
    for s in (-1, 1):
        ball((s * 0.165, y0 - 0.175, z - 0.055), (0.075, 0.06, 0.06), M['blush'])
        ball((s * 0.28, y0 + 0.02, z), (0.045, 0.06, 0.09), M['skin'])
        ball((s * 0.285, y0, z - 0.08), 0.034, M['skin'])
        tube([(s * 0.045, y0 - 0.235, z + 0.1), (s * 0.1, y0 - 0.23, z + 0.135), (s * 0.17, y0 - 0.19, z + 0.1)], [brow_r * 0.7, brow_r, brow_r * 0.5], M[brow])
    here = kit_origin()
    for mood in ('calm', 'blink', 'happy'):
        restore(f'{name}:{mood}', here)
        for s in (-1, 1):
            x = s * 0.1
            if mood == 'calm':
                ball((x, y0 - 0.232, z + 0.03), (0.027, 0.02, 0.037), M['eye'])
                ball((x + 0.009, y0 - 0.252, z + 0.045), 0.0085, M['shine'])
            else:
                k = 0.032 if mood == 'happy' else -0.018
                tube([(x - 0.042, y0 - 0.222, z + 0.02), (x - 0.02, y0 - 0.24, z + 0.02 + k), (x + 0.02, y0 - 0.24, z + 0.02 + k), (x + 0.042, y0 - 0.222, z + 0.02)], 0.0105, M['eye'])
        if mood == 'happy':
            ball((0, y0 - 0.215, mouth_z - 0.02), (0.085, 0.035, 0.06), M['lip'])
            ball((0, y0 - 0.238, mouth_z + 0.012), (0.066, 0.02, 0.018), M['white'])
            ball((0, y0 - 0.238, mouth_z - 0.05), (0.042, 0.02, 0.02), M['tongue'])
        else:
            tube([(-0.07, y0 - 0.215, mouth_z + 0.018), (-0.03, y0 - 0.24, mouth_z - 0.018), (0.03, y0 - 0.24, mouth_z - 0.018), (0.07, y0 - 0.215, mouth_z + 0.018)], [0.006, 0.014, 0.014, 0.006], M['lip'])
    restore(base, here)


def kit_origin():
    import kit
    return kit._origin.copy()


def restore(name, origin):
    import kit
    group(name)
    kit._origin = origin


def ingot(at, s, turn=0):
    m = M['gold']
    lathe([(0, -0.5), (0.55, -0.5), (0.8, -0.3), (1.0, 0.1), (0.86, 0.16), (0.5, 0.1), (0, 0.1)], m, at, squash=0.6).scale = [s * v for v in (1, 1, 1)]
    a = math.radians(turn)
    for d in (-1, 1):
        ball((at[0] + d * s * 0.78 * math.cos(a), at[1] + d * s * 0.78 * math.sin(a), at[2] + s * 0.18), (s * 0.34, s * 0.3, s * 0.3), m, (0, 0, turn))
    ball((at[0], at[1], at[2] + s * 0.16), (s * 0.5, s * 0.4, s * 0.42), m)


def arm(s, points, radii, sleeve, cuff):
    tube([(s * x, y, z) for x, y, z in points], radii, sleeve)
    x, y, z = points[-1]
    ring((s * x, y, z), radii[-1] * 0.93, 0.024, cuff, (70, 0, s * 38), segments=16)


CHARS = {'thanTai': (-0.72, 0.72, 0.17), 'ongDia': (0.66, 0.72, 0.17)}


def than_tai():
    at = CHARS['thanTai']
    group('thanTai:body', at, 0.93)
    seat()
    lathe([(0.5, 0.1), (0.545, 0.16), (0.52, 0.27), (0.42, 0.44), (0.355, 0.62), (0.32, 0.78), (0.22, 0.89), (0.1, 0.94), (0, 0.95)], M['robe'], folds=15, depth=0.03, squash=0.76, fold_at=lambda t: max(0, 1 - t * 1.8))
    ring((0, 0, 0.13), 0.53, 0.026, M['gold'], squash=0.76, segments=32)
    ring((0, 0, 0.2), 0.545, 0.009, M['gold'], squash=0.76, segments=32)
    ring((0, 0, 0.5), 0.405, 0.036, M['jade'], squash=0.76, segments=32)
    for s in (-1, 1):
        tube([(s * 0.16, -0.17, 0.92), (s * 0.12, -0.27, 0.78), (s * 0.015, -0.3, 0.6)], 0.024, M['gold'])
        tube([(s * 0.05, -0.36, 0.42), (s * 0.07, -0.415, 0.28), (s * 0.08, -0.42, 0.13)], 0.015, M['gold'])
        for k in range(3):  # mây thêu trên vạt áo
            x, z = s * (0.2 + 0.1 * k), 0.27 - 0.015 * k
            y = -0.4 * math.sqrt(max(0.05, 1 - (x / 0.56) ** 2)) - 0.015
            ring((x, y, z), 0.032, 0.008, M['gold'], (90, 0, s * 25), segments=12)
        arm(s, [(0.27, 0, 0.8), (0.42, -0.06, 0.68), (0.42, -0.26, 0.5), (0.22, -0.42, 0.45)], [0.12, 0.155, 0.16, 0.135], M['robe'], M['gold'])
        ball((s * 0.13, -0.49, 0.46), (0.075, 0.06, 0.055), M['skin'], (0, 0, s * 20))
    ingot((0, -0.56, 0.52), 0.17)
    group('thanTai:head', at, 0.93)
    y0 = -0.03
    ball((0, y0, 1.13), (0.275, 0.25, 0.245), M['skin'])
    face('thanTai', y0, 'white', 0.024, 1.045)
    # Râu dài nhiều lọn
    for k in range(-5, 6):
        x = k * 0.043
        length = 0.4 - abs(k) * 0.036
        tube([(x * 1.05, y0 - 0.15 - 0.05 * math.cos(k * 0.3), 1.03 + abs(k) * 0.014), (x * 1.15, y0 - 0.26 + abs(k) * 0.012, 0.95), (x * 0.8, y0 - 0.33 + abs(k) * 0.01, 0.95 - length * 0.55), (x * 0.3, y0 - 0.31, 0.98 - length)],
             [0.032, 0.05, 0.036, 0.004], M['white'])
    for s in (-1, 1):
        tube([(0, y0 - 0.265, 1.075), (s * 0.07, y0 - 0.275, 1.08), (s * 0.15, y0 - 0.25, 1.04), (s * 0.21, y0 - 0.21, 0.97)], [0.018, 0.03, 0.022, 0.004], M['white'])
    # Mũ cánh chuồn
    lathe([(0.262, 1.24), (0.282, 1.27), (0.278, 1.36), (0.25, 1.39), (0.2, 1.4), (0.195, 1.5), (0.17, 1.56), (0.09, 1.585), (0, 1.59)], M['black'], (0, y0 + 0.01, 0), squash=0.92)
    ring((0, y0 + 0.01, 1.255), 0.278, 0.024, M['gold'], squash=0.92, segments=32)
    ring((0, y0 + 0.01, 1.385), 0.25, 0.013, M['gold'], squash=0.92, segments=32)
    lathe([(0, 0), (0.06, 0), (0.065, 0.015), (0.045, 0.03), (0, 0.035)], M['gold'], (0, y0 - 0.245, 1.35), rot=(90, 0, 0), segments=40)
    ball((0, y0 - 0.285, 1.35), 0.031, M['ruby'])
    for s in (-1, 1):
        plate([(s * x, z) for x, z in ((0.24, 0.0), (0.34, 0.06), (0.47, 0.085), (0.56, 0.05), (0.57, 0.0), (0.5, -0.04), (0.36, -0.045), (0.25, -0.03))], 0.012, M['black'], (0, y0 + 0.06, 1.33))
        tube([(s * x, y0 + 0.045, 1.33 + z) for x, z in ((0.25, 0.0), (0.34, 0.065), (0.47, 0.095), (0.57, 0.05), (0.57, -0.01), (0.49, -0.05), (0.36, -0.05), (0.25, -0.03))], 0.011, M['gold'])
        ball((s * 0.46, y0 + 0.035, 1.35), 0.02, M['ruby'])


def ong_dia():
    at = CHARS['ongDia']
    group('ongDia:body', at, 0.93)
    seat()
    for s in (-1, 1):  # chân khoanh
        tube([(s * 0.12, 0.05, 0.24), (s * 0.4, -0.05, 0.24), (s * 0.44, -0.27, 0.2), (s * 0.12, -0.42, 0.17)], [0.15, 0.16, 0.14, 0.09], M['trousers'])
        ball((s * 0.17, -0.46, 0.15), (0.12, 0.065, 0.05), M['skin'], (0, 0, s * -8))
    shell = ball((0, 0.05, 0.53), (0.45, 0.33, 0.45), M['green'])
    hole = ball((0, -0.42, 0.52), (0.28, 0.42, 0.75), None)
    cut(shell, hole)
    ball((0, -0.08, 0.76), (0.27, 0.19, 0.18), M['skin_belly'])
    ball((0, -0.12, 0.48), (0.345, 0.32, 0.31), M['skin_belly'])
    ball((0, -0.438, 0.43), (0.02, 0.012, 0.026), M['blush'])
    ring((0, -0.02, 0.27), 0.37, 0.04, M['ruby'], squash=0.9, segments=32)
    for s in (-1, 1):
        tube([(s * 0.1, -0.12, 0.96), (s * 0.25, -0.24, 0.82), (s * 0.34, -0.27, 0.62), (s * 0.375, -0.24, 0.4), (s * 0.34, -0.2, 0.22)], [0.03, 0.035, 0.035, 0.035, 0.03], M['gold'])
    for i in range(15):
        a = math.pi * (0.04 + i * 0.92 / 14)
        ball((math.cos(a) * 0.23, -0.2 - 0.17 * math.sin(a) ** 0.7, 0.88 - math.sin(a) * 0.2), 0.03 if i != 7 else 0.044, M['bead'] if i != 7 else M['jade'])
    arm(-1, [(0.27, 0, 0.8), (0.44, -0.05, 0.66), (0.44, -0.24, 0.48), (0.3, -0.38, 0.46)], [0.12, 0.145, 0.14, 0.12], M['green'], M['gold'])
    ball((-0.2, -0.46, 0.46), (0.09, 0.05, 0.06), M['skin'], (0, 0, 12))
    arm(1, [(0.27, 0, 0.8), (0.46, -0.05, 0.68), (0.52, -0.2, 0.62), (0.5, -0.3, 0.72)], [0.12, 0.145, 0.135, 0.11], M['green'], M['gold'])
    # Quạt nan: ảnh riêng để phe phẩy
    group('ongDia:fan', at, 0.93)
    verts = 40
    fan = [(0.21 * math.cos(2 * math.pi * i / verts) * (1 + 0.05 * math.cos(8 * math.pi * i / verts)), 0.235 * math.sin(2 * math.pi * i / verts)) for i in range(verts)]
    plate(fan, 0.008, M['straw'], (0.55, -0.37, 1.15), (90, 0, -8), 0.006)
    ring((0.55, -0.37, 1.15), 0.222, 0.013, M['ruby'], (90, 0, -8), segments=32)
    for i in range(9):
        a = math.radians(25 + i * 130 / 8)
        tube([(0.54, -0.385, 0.95), (0.55 + 0.2 * math.cos(a), -0.392, 1.16 + 0.215 * math.sin(a))], [0.008, 0.005], M['bamboo'])
    tube([(0.505, -0.36, 0.66), (0.54, -0.38, 0.97)], 0.016, M['stem'])
    ball((0.515, -0.38, 0.79), (0.075, 0.07, 0.07), M['skin'])
    for k in range(3):
        ball((0.505, -0.44, 0.76 + k * 0.032), (0.045, 0.02, 0.018), M['skin'])
    group('ongDia:head', at, 0.93)
    y0 = -0.05
    ball((0, y0, 1.12), (0.285, 0.255, 0.25), M['skin'])
    ball((0, y0 - 0.08, 0.95), (0.19, 0.15, 0.085), M['skin'])
    face('ongDia', y0, 'brow', 0.018, 1.03)
    for s in (-1, 1):
        tube([(s * 0.012, y0 - 0.265, 1.07), (s * 0.06, y0 - 0.275, 1.07), (s * 0.13, y0 - 0.25, 1.035)], [0.012, 0.016, 0.003], M['brow'])
    # Khăn đóng nhiều lớp
    for k, (r, z) in enumerate(((0.275, 1.25), (0.277, 1.3), (0.268, 1.35), (0.245, 1.4))):
        ring((0, y0 + 0.02, z), r, 0.04, M['purple'], (-6, 0, 0), 0.92, 32)
        ring((0, y0 + 0.012, z + 0.025), r + 0.024, 0.008, M['gold'], (-6, 0, 0), 0.92, 32)
    ball((0, y0 + 0.03, 1.4), (0.235, 0.215, 0.09), M['purple'])
    ball((0, y0 - 0.29, 1.34), (0.05, 0.025, 0.05), M['gold'])
    ball((0, y0 - 0.312, 1.34), 0.028, M['jade'])


def halo():
    group('halo', (0, -6, 0))
    ring((0, 0, 0), 0.4, 0.014, M['letter'], (90, 0, 0), segments=48)
    ring((0, 0, 0), 0.33, 0.007, M['letter'], (90, 0, 0), segments=48)
    for i in range(24):
        a = i * 15
        k = 0.17 if i % 2 == 0 else 0.1
        plate([(-0.022, 0.43), (0, 0.43 + k), (0.022, 0.43)], 0.012, M['letter'], rot=(90, a, 0), bevel=0.004)


# ---------------------------------------------------------------- Đồ thờ
CANDLES = [(-1.22, -0.05), (1.22, -0.05)]


def props():
    group('props')
    # Bát hương
    lathe([(0, 0.1), (0.17, 0.1), (0.26, 0.17), (0.3, 0.28), (0.275, 0.37), (0.285, 0.4), (0.32, 0.41), (0.32, 0.455), (0.28, 0.455), (0.265, 0.41), (0, 0.41)], M['bronze'], (0, -0.12, 0))
    lathe([(0, 0.44), (0.12, 0.435), (0.27, 0.415)], M['ash'], (0, -0.12, 0))
    for a in (215, 325, 90):
        x, y = math.cos(math.radians(a)), math.sin(math.radians(a))
        tube([(x * 0.17, -0.12 + y * 0.17, 0.15), (x * 0.23, -0.12 + y * 0.23, 0.08), (x * 0.23, -0.12 + y * 0.23, 0.0)], [0.045, 0.04, 0.05], M['bronze'])
    for s in (-1, 1):
        tube([(s * 0.29, -0.12, 0.3), (s * 0.4, -0.12, 0.32), (s * 0.41, -0.12, 0.46), (s * 0.36, -0.12, 0.56), (s * 0.4, -0.12, 0.6)], [0.028, 0.026, 0.024, 0.022, 0.012], M['bronze'])
    ball((0, -0.415, 0.27), (0.05, 0.03, 0.05), M['gold'])
    ball((0, -0.44, 0.27), 0.03, M['ruby'])
    for s in (-1, 1):
        for k in range(2):
            x = s * (0.1 + k * 0.085)
            ring((x, -0.12 - math.sqrt(0.3 ** 2 - x * x) - 0.004, 0.27 + 0.02 * k), 0.03, 0.009, M['gold'], (90, 0, s * 18), segments=12)
    # Ba chén nước
    for x in (-0.21, 0, 0.21):
        cup((x, -0.68, 0))
    # Chân nến
    for x, y in CANDLES:
        lathe([(0, 0), (0.13, 0), (0.135, 0.03), (0.06, 0.06), (0.035, 0.1), (0.05, 0.13), (0.035, 0.16), (0.05, 0.2), (0.11, 0.215), (0.11, 0.24), (0.06, 0.235), (0, 0.235)], M['gold'], (x, y, 0))
        lathe([(0.058, 0.23), (0.058, 0.52), (0.05, 0.545), (0.02, 0.535), (0, 0.535)], M['wax'], (x, y, 0))
        for a, h in ((-60, 0.1), (-110, 0.16), (-140, 0.07)):
            r = math.radians(a)
            px, py = x + math.cos(r) * 0.056, y + math.sin(r) * 0.056
            tube([(px, py, 0.54), (px, py, 0.54 - h)], [0.012, 0.017], M['wax'])
        tube([(x, y, 0.53), (x, y, 0.58)], 0.007, M['slot'])


def cup(at):
    lathe([(0, 0), (0.045, 0), (0.05, 0.02), (0.085, 0.06), (0.1, 0.12), (0.095, 0.125), (0.085, 0.1), (0, 0.095)], M['porcelain'], at)
    ring((at[0], at[1], 0.085), 0.0945, 0.004, M['cobalt'], segments=24)
    ring((at[0], at[1], 0.022), 0.054, 0.004, M['cobalt'], segments=24)


def flames_and_sticks():
    """Điểm neo cho hiệu ứng vẽ bằng Canvas trong ứng dụng."""
    return {'ingot': [(-0.72, 0.2, 0.68)], 'candles': [(x, y, 0.6) for x, y in CANDLES], 'stickBase': [(0, -0.12, 0.44)], 'stickTop': [(0, -0.12, 1.1)],
            'cups': [(x, -0.68, 0.12) for x in (-0.21, 0, 0.21)], 'faces': [(-0.72, 0.6, 1.23), (0.66, 0.6, 1.23)], 'halo': [(-0.72, 0.95, 1.28)], 'fanPivot': [(1.14, 0.37, 0.9)],
            'headPivot': [(-0.72, 0.7, 1.03), (0.66, 0.7, 1.03)], 'lanternPivot': [(-1.17, 0.1, 2.04)]}


# ---------------------------------------------------------------- Lễ vật: tên → vị trí trên bàn
OFFERINGS = {
    'flowers': (-1.6, 0.12), 'fruit': (-0.74, -0.22), 'coffee': (0.56, -0.24), 'milktea': (0.87, -0.2),
    'gold': (-0.52, -0.76), 'xoi': (-0.92, -0.8), 'bao': (-1.32, -0.76), 'chung': (-1.72, -0.72),
    'pig': (0.72, -0.78), 'tea': (1.27, -0.74), 'banana': (1.7, -0.6),
}


def dish(r=0.24):
    lathe([(0, 0), (r * 0.6, 0), (r * 0.62, 0.02), (r, 0.055), (r * 1.02, 0.065), (r * 0.94, 0.06), (r * 0.55, 0.032), (0, 0.03)], M['porcelain'])
    ring((0, 0, 0.05), r * 0.965, 0.006, M['cobalt'], squash=1, segments=32)


def leaf(at, length, turn, lift, m='leaf'):
    a = math.radians(turn)
    d = (math.cos(a), math.sin(a))
    pts = [(at[0] + d[0] * length * t, at[1] + d[1] * length * t, at[2] + lift * math.sin(t * 2.2)) for t in (0, 0.35, 0.7, 1)]
    tube(pts, [0.006, length * 0.2, length * 0.17, 0.002], M[m], flat=0.12)


def mum(at, r, m):
    """Bông cúc: nhiều lớp cánh quanh tâm."""
    from mathutils import Vector
    golden = math.pi * (3 - math.sqrt(5))
    n = 70
    for i in range(n):
        z = 1 - i * 1.35 / n
        rr = math.sqrt(max(0, 1 - z * z))
        a = i * golden
        d = Vector((math.cos(a) * rr, math.sin(a) * rr, z))
        d = Vector((d.x, d.y * 0.86 - d.z * 0.5, d.z * 0.86 + d.y * 0.5))  # ngả về phía người xem
        q = d.to_track_quat('Z', 'Y').to_euler()
        ball(Vector(at) + d * r * 0.62, (r * 0.15, r * 0.085, r * 0.42), M[m], [math.degrees(v) for v in q])


def flowers(x):
    lathe([(0, 0), (0.07, 0), (0.075, 0.02), (0.11, 0.1), (0.12, 0.18), (0.075, 0.27), (0.055, 0.32), (0.08, 0.36), (0.07, 0.355), (0, 0.33)], M['porcelain'], (x, 0, 0))
    for z, r in ((0.06, 0.1), (0.3, 0.063)):
        ring((x, 0, z), r, 0.006, M['cobalt'], segments=24)
    for k in range(5):
        a = k * 1.256 - 1.57
        ball((x + math.cos(a) * 0.05, -0.12, 0.17 + math.sin(a) * 0.05), (0.02, 0.006, 0.028), M['cobalt'], (0, 90 - math.degrees(a), 0))
    blooms = [(0, -0.07, 0.56, 0.12, 'petal'), (-0.13, 0, 0.5, 0.1, 'petal_deep'), (0.13, 0, 0.51, 0.1, 'petal'), (-0.07, 0.05, 0.68, 0.1, 'petal'), (0.08, 0.05, 0.67, 0.1, 'petal_deep')]
    for bx, by, bz, r, m in blooms:
        tube([(x, 0, 0.33), (x + bx * 0.5, by * 0.5, (0.33 + bz) / 2), (x + bx, by, bz)], 0.009, M['leaf_dark'])
        mum((x + bx, by, bz), r, m)
    for t, l in ((200, 0.2), (340, 0.2), (250, 0.16), (290, 0.16), (170, 0.17), (10, 0.17)):
        leaf((x, 0, 0.36), l, t, 0.05)


def offerings():
    at = OFFERINGS['flowers']
    group('flowers', (0, at[1], 0))
    flowers(at[0])
    flowers(-at[0])

    def put(name, scale=1.0, turn=0):
        x, y = OFFERINGS[name]
        group(name, (x, y, 0), scale, turn)

    put('fruit')
    lathe([(0, 0), (0.12, 0), (0.12, 0.05), (0.09, 0.07), (0.2, 0.12), (0.31, 0.2), (0.32, 0.21), (0.29, 0.2), (0.15, 0.14), (0, 0.13)], M['porcelain'])
    ring((0, 0, 0.19), 0.305, 0.008, M['cobalt'], segments=32)
    ring((0, 0, 0.12), 0.205, 0.006, M['cobalt'], segments=32)
    for x, y, z, r, m in ((-0.15, -0.12, 0.28, 0.115, 'orange'), (0.13, -0.13, 0.285, 0.12, 'apple'), (0, 0.1, 0.3, 0.12, 'orange'), (-0.02, -0.03, 0.44, 0.115, 'apple')):
        ball((x, y, z), (r, r, r * 0.92), M[m])
        tube([(x, y - 0.01, z + r * 0.85), (x + 0.01, y - 0.015, z + r * 1.2)], 0.007, M['stem'])
    leaf((-0.02, -0.04, 0.545), 0.11, -20, 0.02)
    ball((0.19, 0.06, 0.4), (0.1, 0.1, 0.14), M['dragon'], (0, 25, 0))
    for i in range(12):
        a = i * 2.4
        z = 0.31 + i * 0.018
        leaf((0.19 + 0.09 * math.cos(a) + (z - 0.4) * 0.4, 0.06 + 0.09 * math.sin(a), z), 0.07, math.degrees(a), 0.05, 'dragon_leaf')
    for i in range(16):
        ball((-0.27 + rnd.uniform(-0.05, 0.06), -0.1 + rnd.uniform(-0.08, 0.05), 0.24 - i * 0.008 + 0.06), 0.034, M['grape'])

    put('pig', 1.0, 14)
    lathe([(0, 0), (0.36, 0), (0.4, 0.03), (0.38, 0.035), (0, 0.03)], M['lacquer'], squash=0.62)
    ring((0, 0, 0.03), 0.4, 0.012, M['gold'], squash=0.62, segments=32)
    for i in range(14):
        leaf((0.33 * math.cos(i * 0.45), 0.2 * math.sin(i * 0.45), 0.04), 0.09, i * 25.7, 0.03)
    ball((0.04, 0, 0.2), (0.27, 0.16, 0.155), M['roast'])
    ball((-0.23, -0.03, 0.25), (0.135, 0.125, 0.125), M['roast'])
    ball((-0.345, -0.055, 0.22), (0.05, 0.062, 0.05), M['roast'])
    ball((-0.39, -0.062, 0.222), (0.014, 0.05, 0.04), M['roast_dark'])
    for dy in (-0.02, 0.02):
        ball((-0.403, -0.062 + dy, 0.225), (0.006, 0.01, 0.014), M['slot'])
    for dy in (-1, 1):
        plate([(0, 0), (0.05, 0.1), (0.1, 0.0)], 0.02, M['roast_dark'], (-0.24, -0.03 + dy * 0.09, 0.34), (80, 0, 20 * dy))
        for x in (-0.13, 0.2):
            tube([(x, dy * 0.1, 0.14), (x - 0.06, dy * 0.15, 0.07), (x - 0.12, dy * 0.15, 0.06)], [0.06, 0.045, 0.035], M['roast'])
    tube([(-0.33, -0.12, 0.3), (-0.29, -0.15, 0.315), (-0.25, -0.155, 0.3)], 0.008, M['slot'])
    tube([(0.3, 0, 0.26), (0.36, -0.02, 0.3), (0.34, -0.04, 0.35), (0.31, -0.02, 0.31), (0.35, -0.02, 0.28)], [0.016, 0.014, 0.012, 0.01, 0.005], M['roast'])
    for k in range(4):
        ring((0.02 + k * 0.07, 0, 0.2), 0.157 - abs(k - 0.4) * 0.01, 0.004, M['roast_dark'], (0, 90, 0), segments=20)
    mum((-0.12, -0.13, 0.33), 0.06, 'petal')
    ball((-0.42, -0.07, 0.165), 0.045, M['apple'])

    put('gold')
    for x, y, z, s, t in ((-0.09, 0.02, 0.05, 0.1, 10), (0.1, 0.03, 0.05, 0.1, -14), (0.0, -0.08, 0.05, 0.1, 4), (0.01, -0.0, 0.145, 0.105, -6)):
        ingot((x, y, z), s, t)
    for x, y, t in ((-0.16, -0.12, 0), (0.17, -0.12, 0), (0.11, -0.17, 30)):
        coin((x, y, 0.012), 0.05, (0, 0, t))

    put('xoi')
    dish(0.22)
    for i in range(9):
        leaf((0, 0, 0.05), 0.23, i * 40, 0.02, 'leaf_dark')
    lathe([(0.165, 0.05), (0.16, 0.12), (0.12, 0.19), (0.06, 0.23), (0, 0.24)], M['rice'])
    for i in range(420):
        t, a = rnd.random() ** 0.7, rnd.uniform(0, 6.283)
        r = 0.168 * math.sqrt(max(0, 1 - (1 - t) ** 2)) if t < 1 else 0.168
        z = 0.06 + 0.185 * (1 - (r / 0.17) ** 2.4)
        ball((math.cos(a) * r, math.sin(a) * r, z), (0.0095, 0.0095, 0.021), M['rice'], (rnd.uniform(0, 180), rnd.uniform(0, 180), 0))
    text_mark = [(0, -0.09, 0.2), (0.0, -0.09, 0.2)]
    ball(text_mark[0], (0.03, 0.012, 0.03), M['gold_soft'])

    put('bao')
    lathe([(0, 0), (0.2, 0), (0.205, 0.01), (0.205, 0.1), (0.19, 0.1), (0.185, 0.07), (0, 0.07)], M['bamboo'])
    for z in (0.02, 0.085):
        ring((0, 0, z), 0.207, 0.01, M['straw'], segments=32)
    for x, y, z in ((-0.095, -0.05, 0.075), (0.095, -0.05, 0.075), (0, 0.09, 0.075), (0, -0.01, 0.19)):
        lathe([(0.0, 0), (0.08, 0.005), (0.1, 0.045), (0.085, 0.09), (0.04, 0.12), (0.012, 0.125), (0, 0.115)], M['bun'], (x, y, z), folds=11, depth=0.07, fold_at=lambda t: max(0, (t - 0.35) * 1.5))
        ball((x, y - 0.012, z + 0.122), (0.014, 0.014, 0.008), M['ruby'])

    put('chung', 1.0, 24)
    for z, t in ((0.075, 0), (0.225, 10)):
        box((0, 0, z), (0.3, 0.3, 0.145), M['wrap'], 0.022, (0, 0, t))
        c, s = math.cos(math.radians(t)), math.sin(math.radians(t))
        for k in (-0.05, 0.05):
            for ax in (0, 1):
                h, w = 0.076, 0.154
                loop = [(-w, 0, -h), (w, 0, -h), (w, 0, h), (-w, 0, h)]
                for i in range(4):
                    (x1, _, z1), (x2, _, z2) = loop[i], loop[(i + 1) % 4]
                    ends = [(x1, k, z1), (x2, k, z2)] if ax == 0 else [(k, x1, z1), (k, x2, z2)]
                    tube([(ex * c - ey * s, ex * s + ey * c, z + ez) for ex, ey, ez in ends], 0.0065, M['bamboo'])
    box((0, 0, 0.301), (0.1, 0.1, 0.008), M['ruby'], 0.002, (0, 0, 10))

    put('coffee')
    lathe([(0, 0), (0.075, 0), (0.082, 0.02), (0.105, 0.33), (0.099, 0.33), (0.077, 0.03), (0, 0.025)], M['glass'])
    lathe([(0, 0.028), (0.074, 0.03), (0.08, 0.09), (0, 0.09)], M['milk'])
    lathe([(0, 0.09), (0.08, 0.09), (0.086, 0.16), (0, 0.16)], M['coffee_milk'])
    lathe([(0, 0.16), (0.086, 0.16), (0.095, 0.275), (0, 0.275)], M['coffee'])
    for x, y, z, r in ((-0.035, -0.04, 0.285, 20), (0.04, -0.03, 0.29, 50), (0.0, 0.04, 0.3, 10), (-0.01, -0.05, 0.325, 35)):
        box((x, y, z), (0.055, 0.055, 0.055), M['ice'], 0.01, (r, r * 0.7, r))
    tube([(-0.03, 0.02, 0.05), (0.055, 0.02, 0.46)], 0.011, M['red_straw'])

    put('milktea')
    lathe([(0, 0), (0.08, 0), (0.115, 0.3), (0.112, 0.3), (0.077, 0.006), (0, 0.006)], M['glass'])
    lathe([(0, 0.008), (0.076, 0.01), (0.108, 0.27), (0, 0.27)], M['milktea'])
    for i in range(34):
        a, z = rnd.uniform(3.3, 6.1), rnd.uniform(0.018, 0.1)
        r = 0.074 + z * 0.115
        ball((math.cos(a) * r, math.sin(a) * r, z), 0.0165, M['pearl'])
    lathe([(0.118, 0.295), (0.12, 0.31), (0.11, 0.315), (0.095, 0.37), (0.05, 0.395), (0.02, 0.4)], M['glass'])
    ring((0, 0, 0.303), 0.118, 0.008, M['white'], segments=32)
    tube([(0, 0, 0.1), (0.04, -0.01, 0.52)], 0.017, M['pink'])
    ball((0, -0.107, 0.19), (0.04, 0.006, 0.04), M['pink'])

    put('tea', 1.0, -10)
    lathe([(0, 0), (0.1, 0), (0.11, 0.02), (0.18, 0.09), (0.19, 0.16), (0.14, 0.235), (0.09, 0.255), (0, 0.255)], M['jade'])
    lathe([(0.1, 0.25), (0.1, 0.265), (0.05, 0.3), (0, 0.305)], M['jade'])
    ball((0, 0, 0.325), 0.026, M['gold'])
    ring((0, 0, 0.255), 0.1, 0.008, M['gold'], segments=24)
    ring((0, 0, 0.012), 0.108, 0.008, M['gold'], segments=24)
    tube([(-0.15, 0, 0.1), (-0.25, 0, 0.13), (-0.26, 0, 0.22), (-0.33, 0, 0.26)], [0.045, 0.032, 0.024, 0.017], M['jade'])
    tube([(0.14, 0, 0.21), (0.28, 0, 0.24), (0.3, 0, 0.1), (0.16, 0, 0.08)], 0.02, M['jade'])
    ball((0, -0.18, 0.14), (0.07, 0.018, 0.07), M['ruby'])
    ring((0, -0.187, 0.14), 0.066, 0.007, M['gold'], (90, 0, 0), segments=24)

    put('banana', 1.0, -12)
    dish(0.24)
    for k in range(7):
        a = math.radians(-66 + k * 22)
        for row in range(2):
            r = 0.2 - row * 0.035
            sx, cx = math.sin(a), math.cos(a)
            y = 0.03 + row * 0.07
            tube([(sx * 0.02, y, 0.33 + row * 0.02), (sx * 0.09, y - 0.09 * cx, 0.3 + row * 0.03), (sx * (r + 0.02), y - 0.15 * cx, 0.2 + row * 0.05), (sx * (r + 0.03), y - 0.13 * cx, 0.09 + row * 0.06)],
                 [0.012, 0.036, 0.042, 0.012], M['banana'])
            ball((sx * (r + 0.03), y - 0.13 * cx, 0.088 + row * 0.06), 0.013, M['stem'])
    tube([(0, 0.06, 0.31), (0.0, 0.08, 0.4)], [0.035, 0.022], M['stem'])


# ---------------------------------------------------------------- Mõ
def wooden_fish():
    group('mo:cushion')
    # Đài sen: hai lớp cánh hồng viền vàng ôm lấy gối
    for row, (count, r, tall, lean) in enumerate(((18, 0.6, 0.15, 44), (18, 0.57, 0.185, 24))):
        for i in range(count):
            a = 2 * math.pi * (i + row * 0.5) / count
            x, y, turn = math.cos(a) * r, math.sin(a) * r * 0.74, math.degrees(math.atan2(math.sin(a) * 0.74, math.cos(a))) - 90
            z = -0.03 + row * 0.02
            lotus_petal((x, y, z), tall, lean, turn, M['lotus'] if row else M['lotus_deep'])
    lathe(CUSHION, M['robe'], squash=0.72, folds=22, depth=0.012)
    ring((0, 0, 0.075), 0.565, 0.02, M['gold'], squash=0.72, segments=40)
    for i in range(44):
        a = 2 * math.pi * i / 44
        ball((math.cos(a) * 0.52, math.sin(a) * 0.52 * 0.72, 0.128), 0.0115, M['gold'])

    group('mo:body')
    body = ball((0, 0, 0.47), (0.46, 0.38, 0.37), M['mo'])
    cut(body, ball((0, -0.36, 0.31), (0.6, 0.42, 0.045), None))
    ball((0, -0.02, 0.31), (0.38, 0.3, 0.1), M['slot'])

    def on(x, z, out=0.004):  # điểm trên mặt trước của mõ
        return (x, -0.38 * math.sqrt(max(0, 1 - (x / 0.46) ** 2 - ((z - 0.47) / 0.37) ** 2)) - out, z)

    # Miệng mõ viền vàng
    for edge in (0.362, 0.262):
        half = 0.46 * math.sqrt(1 - ((edge - 0.47) / 0.37) ** 2) * 0.93
        tube([on(half * math.sin(t * math.pi / 24), edge, 0.003) for t in range(-11, 12)], 0.0105, M['gold'])
    # Vảy cá khảm vàng phủ dần lên đỉnh
    for row in range(3):
        z, step = 0.665 + row * 0.052, 0.088
        for k in range(-4, 5):
            x = (k + (row % 2) * 0.5) * step
            if abs(x) < 0.09 - row * 0.02 or (x / 0.46) ** 2 + ((z - 0.45) / 0.37) ** 2 > 0.8:
                continue
            tube([on(x + 0.042 * math.cos(t), z - 0.04 * math.sin(t), 0.002) for t in [i * math.pi / 6 for i in range(7)]], 0.0058, M['gold'])
    # Đỉnh: đài sen vàng đỡ viên ngọc đỏ
    for i in range(10):
        a = 2 * math.pi * i / 10
        lotus_petal((math.cos(a) * 0.075, math.sin(a) * 0.065, 0.815), 0.075, 38, math.degrees(a) - 90, M['gold'], rim=False)
    ring((0, 0, 0.825), 0.1, 0.014, M['gold'], squash=0.85, segments=24)
    ball((0, 0, 0.885), (0.068, 0.068, 0.06), M['ruby'])
    # Hoa sen giữa trán
    for angle, size in ((-62, 0.05), (62, 0.05), (-33, 0.062), (33, 0.062), (0, 0.07)):
        t = math.radians(angle)
        x, z = 0.036 * math.sin(t), 0.632 + 0.036 * math.cos(t)
        px, py, pz = on(x, z, 0.002)
        ball((px, py, pz), (size * 0.3, 0.012, size * 0.62), M['gold'], (-28, angle, 0))
    ball(on(0, 0.622, 0.008), 0.014, M['ruby'])
    for s in (-1, 1):
        tube([on(s * 0.09, 0.55), on(s * 0.13, 0.515), on(s * 0.19, 0.515), on(s * 0.23, 0.55)], 0.011, M['brow'])
        ball(on(s * 0.27, 0.46), (0.045, 0.02, 0.028), M['blush'], (0, 0, s * 35))
        # Mây cuộn hai bên
        spiral = [on(s * (0.335 + 0.06 * (1 - i / 14) * math.cos(i * 0.75)), 0.575 + 0.06 * (1 - i / 14) * math.sin(i * 0.75)) for i in range(13)]
        tube(spiral, 0.0095, M['gold'])
        tube([on(s * 0.39, 0.52), on(s * 0.4, 0.47), on(s * 0.36, 0.425), on(s * 0.31, 0.41)], [0.0095, 0.009, 0.008, 0.004], M['gold'])
    tube([on(-0.045, 0.47), on(-0.02, 0.445), on(0.02, 0.445), on(0.045, 0.47)], 0.01, M['brow'])

    group('mo:mallet')
    tube([(0.18, -0.16, 0.93), (0.45, -0.25, 0.82), (0.84, -0.36, 0.58)], [0.018, 0.02, 0.026], M['mo'])
    ball((0.15, -0.15, 0.995), (0.105, 0.09, 0.09), M['ruby'], (0, 30, 0))
    for d, r in ((-0.035, 0.088), (0.0, 0.094), (0.035, 0.088)):
        ring((0.15 + d * 0.86, -0.15 - d * 0.2, 0.995 - d * 0.5), r, 0.006, M['gold'], (0, -60, 0), segments=20)
    ring((0.225, -0.175, 0.95), 0.045, 0.016, M['gold'], (0, -60, 0), segments=16)
    for x, y, z in ((0.45, -0.25, 0.81), (0.5, -0.265, 0.787), (0.75, -0.335, 0.642)):
        ring((x, y, z), 0.022, 0.009, M['gold'], (0, -60, 0), segments=12)
    ball((0.85, -0.363, 0.574), 0.034, M['gold'])
    # Tua rua đỏ ở chuôi
    tube([(0.86, -0.37, 0.56), (0.885, -0.375, 0.5), (0.88, -0.375, 0.44)], 0.007, M['gold_soft'])
    ball((0.88, -0.375, 0.425), 0.026, M['jade'])
    ball((0.88, -0.375, 0.39), (0.022, 0.022, 0.016), M['gold'])
    for i in range(12):
        a = 2 * math.pi * i / 12
        dx, dy = math.cos(a), math.sin(a)
        tube([(0.88 + dx * 0.01, -0.375 + dy * 0.01, 0.385), (0.88 + dx * 0.022, -0.375 + dy * 0.02, 0.32), (0.88 + dx * 0.03, -0.375 + dy * 0.025, 0.225)], 0.0075, M['ruby'])


def lotus_petal(at, tall, lean, turn, material, rim=True):
    """Cánh sen nhọn đầu, ngả ra ngoài `lean` độ rồi hơi cong lên."""
    rows, cols, wide = 9, 8, tall * 0.5
    tilt, spin = math.radians(lean), math.radians(turn)

    def point(u, v):  # u: -1..1 bề ngang, v: 0..1 từ gốc lên ngọn
        w = wide * (math.sin(math.pi * min(1, 0.18 + v * 0.82)) ** 0.75) if v < 1 else 0
        out = math.sin(tilt) * tall * v * (1.25 - 0.45 * v) - (u * w) ** 2 * 1.6 / wide * 0.5
        x, y, z = u * w, out, math.cos(tilt) * tall * v
        return (at[0] + x * math.cos(spin) - y * math.sin(spin), at[1] + x * math.sin(spin) + y * math.cos(spin), at[2] + z)

    grid = [[point(-1 + 2 * c / cols, r / rows) for c in range(cols + 1)] for r in range(rows + 1)]
    mesh([p for line in grid for p in line], [(r * (cols + 1) + c, r * (cols + 1) + c + 1, (r + 1) * (cols + 1) + c + 1, (r + 1) * (cols + 1) + c) for r in range(rows) for c in range(cols)], material, thick=tall * 0.06)
    if rim:
        tube([line[0] for line in grid] + [line[-1] for line in reversed(grid[:-1])], 0.0055, M['gold'], resolution=4)
