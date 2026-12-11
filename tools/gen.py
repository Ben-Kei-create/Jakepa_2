# ジャン・マネー キャラ生成: .bbmodel(Blockbench) + .glb(Godot/three.js) + テクスチャPNG
import json, math, uuid, struct, base64, io, random, sys
import numpy as np
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/jan-money/characters"
PX = 2            # 1ブロック単位あたりのテクスチャ画素
SCALE = 1/16      # glb は 1単位 = 1/16 m

def hexc(h):
    h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], float)

def uid(seed):  # 再生成しても同じuuid
    return str(uuid.uuid5(uuid.NAMESPACE_URL, "janmoney/" + seed))

# ---------------- モデル定義 ----------------
class Cube:
    def __init__(s, name, frm, to, col, rot=None, origin=None, paint=None):
        s.name, s.frm, s.to, s.col = name, list(map(float, frm)), list(map(float, to)), col
        s.rot = rot or [0, 0, 0]
        s.origin = origin or [(a + b) / 2 for a, b in zip(s.frm, s.to)]
        s.paint = paint or {}   # dir -> fn(img, x, y, w, h)

class Group:
    def __init__(s, name, origin, children, rot=None):
        s.name, s.origin, s.children = name, list(map(float, origin)), children
        s.rot = rot or [0, 0, 0]   # 休みの姿勢での回転（度）。アニメはこれを上書きする

def body_common(P, hand_paint, chest_paint, throw='r'):
    sk, mn, pa, sh = P['skin'], P['main'], P['pants'], P['shoe']
    legs = [
        Cube('shoe_r', [-4, 0, -2], [-0.5, 2, 3], sh, paint={'*': paint_shoe}),
        Cube('leg_r', [-3.5, 2, -1.5], [-1, 5, 1.5], pa),
        Cube('shoe_l', [0.5, 0, -2], [4, 2, 3], sh, paint={'*': paint_shoe}),
        Cube('leg_l', [1, 2, -1.5], [3.5, 5, 1.5], pa),
    ]
    torso = Cube('torso', [-4.5, 5, -3], [4.5, 13, 3], mn, paint={'south': chest_paint})
    belt = Cube('belt', [-4.75, 6.5, -3.25], [4.75, 7.5, 3.25], P['belt'], paint={'south': paint_buckle})
    # 右腕(投げる腕)。手は hand_r の中で「指が上(+Y)・手のひらが前(+Z)・親指が体の内側(+X)」の向きで作る。
    # 腕を相手へ X-90° 伸ばし、手首を HAND_OUT に回すと、指が相手を向き手の甲が外を向く。休みは X180°(指が下)。
    W = [-6, 7, 0]; WL = [6, 7, 0]
    # じゃんけんの手（グー・チョキ・パー）は throw 側の腕に付ける。反対の手はグーのまま
    if throw == 'r':
        hands = [Group('hand_' + k, W, make_hand(k, W, sk)) for k in ('rock', 'paper', 'scissors')]
        hand_r = Group('hand_r', W, hands, rot=[180, 0, 0])
        hand_l = Group('hand_l', WL, make_hand('rock', WL, sk, mirror=True), rot=[180, 0, 0])
    else:
        hands = [Group('hand_' + k, WL, make_hand(k, WL, sk, mirror=True)) for k in ('rock', 'paper', 'scissors')]
        hand_l = Group('hand_l', WL, hands, rot=[180, 0, 0])
        hand_r = Group('hand_r', W, make_hand('rock', W, sk), rot=[180, 0, 0])
    arm_r = Group('arm_r', [-5.5, 12, 0], [Cube('sleeve_r', [-7, 7, -1.25], [-4.5, 12.5, 1.25], P['sleeve']), hand_r])
    arm_l = Group('arm_l', [5.5, 12, 0], [Cube('sleeve_l', [4.5, 7, -1.25], [7, 12.5, 1.25], P['sleeve']), hand_l])
    return legs, [torso, belt], arm_r, arm_l

# ---------------- リアルな手 ----------------
HS = 1.15  # 手全体の大きさ（じゃんけんで大きく見せる）
# 指: (名前, 手のひら上のx, 付け根のy, [基節, 中節, 末節]の長さ, 太さ)
FINGERS = [('index', 1.2, 3.0, [1.2, 0.8, 0.65], 0.74), ('middle', 0.4, 3.12, [1.3, 0.9, 0.7], 0.76),
           ('ring', -0.4, 3.0, [1.2, 0.85, 0.65], 0.72), ('pinky', -1.2, 2.72, [0.95, 0.65, 0.55], 0.64)]
CURL = [90, 100, 62]          # 握るときの各関節の曲げ（X軸、手のひら側へ）
SPREAD = {'index': -9, 'middle': -2, 'ring': 5, 'pinky': 12}   # パーの開き（Z軸）

def seg_chain(prefix, base, lens, thick, axis, angles, col, paint_last=None):
    """関節ごとに角度を足しながら、節を1本ずつ並べる。各節は自分の付け根を中心に回す。"""
    cubes, p, tot = [], np.array(base, float), 0.0
    for i, (L, ang) in enumerate(zip(lens, angles)):
        tot += ang
        w = thick * (1 - 0.07 * i); h = thick * (0.96 - 0.06 * i)
        frm = [p[0] - w / 2, p[1] - 0.06, p[2] - h / 2]; to = [p[0] + w / 2, p[1] + L + 0.04, p[2] + h / 2]
        rot = [0, 0, 0]; rot['xyz'.index(axis)] = tot
        cubes.append((f'{prefix}_{i + 1}', frm, to, rot, p.tolist(), paint_last if i == len(lens) - 1 else None))
        r = math.radians(tot)
        d = np.array([0, math.cos(r), math.sin(r)]) if axis == 'x' else np.array([-math.sin(r), math.cos(r), 0])
        p = p + d * L
    return cubes

def paint_crease(img, x, y, w, h, d):
    if d == 'south' and h >= 2:
        img[y + h - 1:y + h, x:x + w, :3] *= 0.86

def make_hand(kind, W, sk, mirror=False):
    """kind: rock / paper / scissors。W は手首。座標は手首からのずれ×HSで足す。mirror で左手。"""
    parts = []
    def cube(name, frm, to, rot=(0, 0, 0), origin=None, paint=None, col=sk):
        parts.append((name, frm, to, list(rot), origin, paint, col))
    # 手首・手のひら・親指の付け根のふくらみ
    cube('wrist', [-1.05, -0.7, -0.55], [1.05, 0.3, 0.55])
    cube('palm', [-1.6, 0.0, -0.62], [1.6, 3.0, 0.62], paint={'south': paint_crease})
    cube('palm_top', [-1.55, 2.6, -0.5], [1.55, 3.15, 0.55])          # 指の付け根の盛り上がり
    cube('thenar', [0.75, 0.15, -0.35], [1.95, 2.0, 0.95], rot=(0, 0, -12), origin=[1.3, 0.2, 0.3])
    shade = hexc('#000000')
    for name, x, y0, lens, t in FINGERS:
        if kind == 'paper' or (kind == 'scissors' and name in ('index', 'middle')):
            if kind == 'paper': ang, axis = [SPREAD[name], 0, 0], 'z'
            else: ang, axis = [{'index': -13, 'middle': 9}[name], 0, 0], 'z'
            angs = [ang[0], 4, 4] if axis == 'z' else ang
            # Z軸で開く。節の曲げはわずか（指の節の段差は太さの違いで見せる）
            for c in seg_chain(name, [x, y0, 0.0], lens, t, 'z', [ang[0], 0, 0], sk):
                cube(c[0], c[1], c[2], c[3], c[4])
        else:
            for c in seg_chain(name, [x, y0, 0.05], lens, t, 'x', CURL, sk):
                cube(c[0], c[1], c[2], c[3], c[4])
    # 親指
    if kind == 'paper':
        for c in seg_chain('thumb', [1.7, 1.3, 0.35], [1.25, 1.0], 0.82, 'z', [-38, -12], sk):
            cube(c[0], c[1], c[2], c[3], c[4])
    else:
        # 握った指の前を横切る親指（グーは人差し指と中指、チョキは薬指と小指の上）
        yy = 1.95 if kind == 'rock' else 1.7
        x_end = -0.55 if kind == 'rock' else -1.35
        x_mid = 0.35 if kind == 'rock' else -0.45
        cube('thumb_1', [x_mid, yy, 1.3], [1.95, yy + 0.8, 2.05])
        cube('thumb_2', [x_end, yy + 0.04, 1.4], [x_mid + 0.05, yy + 0.74, 2.0])
        cube('thumb_base', [1.35, yy - 0.7, 0.6], [2.05, yy + 0.75, 1.75])
    out = []
    for name, frm, to, rot, origin, paint, col in parts:
        f = [W[i] + frm[i] * HS * (-1 if (mirror and i == 0) else 1) for i in range(3)]
        t = [W[i] + to[i] * HS * (-1 if (mirror and i == 0) else 1) for i in range(3)]
        lo = [min(a, b) for a, b in zip(f, t)]; hi = [max(a, b) for a, b in zip(f, t)]
        if origin is not None:
            o = [W[i] + origin[i] * HS * (-1 if (mirror and i == 0) else 1) for i in range(3)]
        else: o = None
        r = list(rot)
        if mirror: r = [r[0], -r[1], -r[2]]
        out.append(Cube(name, lo, hi, col, rot=r if any(r) else None, origin=o,
                        paint=paint))
    return out

def head_group(P, face_paint, extras):
    head = Cube('head', [-6, 13, -5.5], [6, 24, 5.5], P['skin'], paint={'south': face_paint})
    return Group('head', [0, 13, 0], [head] + extras)

# ---------------- 塗り ----------------
def put(img, x, y, c):
    if 0 <= y < img.shape[0] and 0 <= x < img.shape[1]: img[y, x, :3] = c

def paint_shoe(img, x, y, w, h, d):
    if d in ('north', 'south', 'east', 'west'):
        img[y + h - 1:y + h, x:x + w, :3] = hexc('#2b2233')

def paint_buckle(img, x, y, w, h, d):
    cx = x + w // 2
    img[y:y + h, cx - 2:cx + 2, :3] = hexc('#fff3a0'); img[y + 1:y + h - 1, cx - 1:cx + 1, :3] = hexc('#c98a00')

def paint_knuckle(img, x, y, w, h, d):
    for i in range(1, w - 1, 2): put(img, x + i, y + 1, hexc('#d99a78'))

def sprite(img, x, y, rows, pal):
    for r, line in enumerate(rows):
        for c, ch in enumerate(line):
            if ch in pal: put(img, x + c, y + r, hexc(pal[ch]))

INK, WH, BL = '#1d1530', '#ffffff', '#ff8fa3'

def face_jan(img, x, y, w, h, d):
    rows = [
        "........................",  # 0 前髪
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "....KKK..........KKK....",  # 8 まゆ(きりっと)
        ".....KKK........KKK.....",
        "......KK.......KK.......",
        "......KKK......KKK......",
        "......KWK......KWK......",
        "......KKK......KKK......",
        "...BB..KK......KK..BB...",
        "...BB..............BB...",
        ".........MMMMMM.........",
        ".........MWWWWM.........",
        "..........MRRM..........",
        "...........MM...........",
        "........................",
        "........................",
    ]
    sprite(img, x, y, rows, {'K': INK, 'W': WH, 'B': BL, 'M': '#5a1020', 'R': '#e8505a'})

def face_mane(img, x, y, w, h, d):
    rows = [
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "...GGGGGGG..GGGGGGG.....",  # 9 めがね
        "...G.....GGGG.....G.....",
        "...G..KK.G..G..KK.G.....",
        "...G..KW.G..G..KW.G.....",
        "...G..KK.G..G..KK.G.....",
        "...GGGGGGG..GGGGGGG.....",
        "..BB...............BB...",
        "................K.......",
        "..........KKKKKK........",
        "........................",
        "........................",
        "........................",
        "........................",
    ]
    sprite(img, x, y, rows, {'K': INK, 'W': WH, 'B': BL, 'G': '#22305a'})

def face_kin(img, x, y, w, h, d):
    rows = [
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        "........................",
        ".....KKKK......KKKK.....",  # 10 にっこり目
        "....K....K....K....K....",
        "........................",
        "...BB..............BB...",
        "........................",
        "......CC..CCCC..CC......",
        ".....C..CCCCCCCC..C.....",  # ひげ
        ".........CC..CC.........",
        "...........MM...........",
        "........................",
        "........................",
        "........................",
    ]
    sprite(img, x, y, rows, {'K': INK, 'B': BL, 'C': '#fff6dc', 'M': '#7a2030'})

def chest_star(img, x, y, w, h, d):
    rows = ["...Y...", "...Y...", "YYYYYYY", ".YYYYY.", "..YYY..", ".YY.YY.", "YY...YY"]
    sprite(img, x + 5, y + 2, rows, {'Y': '#ffd23f'})

def chest_shirt(img, x, y, w, h, d):
    img[y:y + h - 1, x + 7:x + 11, :3] = hexc('#f4f6ff')
    for r in (5, 9, 13): img[y + r, x + 8:x + 10, :3] = hexc('#ffd23f')

def chest_sash(img, x, y, w, h, d):
    for r in range(h):
        c = int(r * (w / h)) - 2
        img[y + r, max(x, x + c):min(x + w, x + c + 4), :3] = hexc('#8a2fd1')
    put(img, x + 9, y + 8, hexc('#ff3355')); put(img, x + 10, y + 8, hexc('#ff3355'))

def hinomaru(img, x, y, w, h, d):
    cx, cy = x + w // 2, y + h // 2
    sprite(img, cx - 2, cy - 2, [".RR.", "RRRR", "RRRR", ".RR."], {'R': '#e8343a'})

def coin(img, x, y, w, h, d):
    img[y:y + h, x:x + w, :3] = hexc('#ffd23f')
    img[y, x:x + w, :3] = hexc('#c98a00'); img[y + h - 1, x:x + w, :3] = hexc('#c98a00')
    img[y:y + h, x, :3] = hexc('#c98a00'); img[y:y + h, x + w - 1, :3] = hexc('#c98a00')
    sprite(img, x + 2, y + 1, ["JJ", ".J", ".J", "JJ"], {'J': '#8a5a00'})

# ---------------- キャラ（増やすときは build_xxx を1つ足す：色・頭の飾り・顔の絵・胸の絵） ----------------
CHARS = {}

def build_jan():
    P = dict(skin='#ffd2a8', main='#e8343a', sleeve='#e8343a', pants='#2e3a8c', shoe='#ffffff', belt='#ffd23f', hair='#2b2233')
    legs, torso, arm_r, arm_l = body_common(P, None, chest_star)
    hr = P['hair']
    extras = [
        Cube('hair_back', [-6.5, 14, -6], [6.5, 23, -3.5], hr),
        Cube('hair_side_r', [-6.5, 17, -3.5], [-5.5, 23, 2], hr),
        Cube('hair_side_l', [5.5, 17, -3.5], [6.5, 23, 2], hr),
        Cube('hair_top', [-6.5, 23, -6], [6.5, 25.5, 5.5], hr),
        Cube('fringe', [-6.5, 22.5, 5], [6.5, 24, 6], hr),
        Cube('spike_r', [-5.5, 24.5, -3], [-2.5, 28, 1], hr, rot=[0, 0, 18], origin=[-4, 24.5, -1]),
        Cube('spike_c', [-1.5, 25, -3.5], [1.5, 29.5, 0.5], hr),
        Cube('spike_l', [2.5, 24.5, -3], [5.5, 28, 1], hr, rot=[0, 0, -18], origin=[4, 24.5, -1]),
        Cube('spike_back', [-2, 22, -7.5], [2, 25.5, -5], hr, rot=[-25, 0, 0], origin=[0, 23, -6]),
        Cube('hachimaki', [-6.75, 20.5, -6.25], [6.75, 22.5, 5.75], '#f6f6f6', paint={'south': hinomaru}),
        Cube('tail_1', [-1.5, 18.5, -9], [-0.5, 21.5, -6], '#f6f6f6', rot=[30, 0, 0], origin=[-1, 21.5, -6]),
        Cube('tail_2', [0.5, 19, -8.5], [1.5, 21.5, -6], '#f6f6f6', rot=[50, 0, 0], origin=[1, 21.5, -6]),
    ]
    head = head_group(P, face_jan, extras)
    return Group('jan', [0, 0, 0], [Group('body', [0, 0, 0], legs + torso + [head, arm_r, arm_l])])

def build_mane():
    P = dict(skin='#f6cfa3', main='#2f6fe0', sleeve='#2f6fe0', pants='#1f2a44', shoe='#2b2233', belt='#1f2a44', hair='#6b3f2a')
    legs, torso, arm_r, arm_l = body_common(P, None, chest_shirt, throw='l')
    hr, cap = P['hair'], '#2f6fe0'
    extras = [
        Cube('hair_back', [-6.5, 14, -6], [6.5, 22, -3.5], hr),
        Cube('hair_side_r', [-6.5, 16, -3.5], [-5.5, 22, 1.5], hr),
        Cube('hair_side_l', [5.5, 16, -3.5], [6.5, 22, 1.5], hr),
        Cube('fringe', [-6.5, 20.5, 5], [6.5, 21.75, 6], hr),
        Cube('cap', [-6.75, 21.5, -6.25], [6.75, 25.75, 6.25], cap),
        Cube('cap_brim', [-6, 21.5, 6], [6, 22.5, 10], '#1d4fb0'),
        Cube('cap_button', [-1, 25.75, -1], [1, 26.5, 1], '#ffd23f'),
        Cube('cap_coin', [-1.75, 22.75, 6.25], [1.75, 25.25, 6.75], '#ffd23f', paint={'south': coin}),
    ]
    head = head_group(P, face_mane, extras)
    bow = [Cube('bow_r', [-2.5, 11, 3], [-0.5, 12.75, 3.75], '#ffd23f'), Cube('bow_l', [0.5, 11, 3], [2.5, 12.75, 3.75], '#ffd23f'),
           Cube('bow_knot', [-0.5, 11.25, 3.1], [0.5, 12.5, 4], '#c98a00')]
    return Group('mane', [0, 0, 0], [Group('body', [0, 0, 0], legs + torso + bow + [head, arm_r, arm_l])])

# ---------------- テクスチャ詰め ----------------
DIRS = ['north', 'east', 'south', 'west', 'up', 'down']

def face_size(c, d):
    dx, dy, dz = (b - a for a, b in zip(c.frm, c.to))
    return {'north': (dx, dy), 'south': (dx, dy), 'east': (dz, dy), 'west': (dz, dy), 'up': (dx, dz), 'down': (dx, dz)}[d]

def all_cubes(g):
    for ch in g.children:
        if isinstance(ch, Group): yield from all_cubes(ch)
        else: yield ch

def make_texture(root, seed):
    rnd = random.Random(seed)
    rects, cubes = [], list(all_cubes(root))
    for c in cubes:
        for d in DIRS:
            fw, fh = face_size(c, d)
            rects.append((c, d, max(1, math.ceil(fw * PX)), max(1, math.ceil(fh * PX)), fw, fh))
    order = sorted(range(len(rects)), key=lambda i: -rects[i][3])
    W = 128; x = y = rowh = 0; place = {}
    for i in order:
        _, _, w, h, _, _ = rects[i]
        if x + w > W: x, y, rowh = 0, y + rowh, 0
        place[i] = (x, y); x += w; rowh = max(rowh, h)
    H = 1 << math.ceil(math.log2(y + rowh))
    img = np.zeros((H, W, 4), float); img[..., 3] = 255
    uv = {}
    for i, (c, d, w, h, fw, fh) in enumerate(rects):
        px, py = place[i]
        base = hexc(c.col)
        for r in range(h):
            for q in range(w):
                k = 1 + rnd.uniform(-0.035, 0.035)
                if d in ('north', 'south', 'east', 'west'):
                    if r == 0 and h > 2: k *= 1.12
                    if r == h - 1 and h > 2: k *= 0.8
                elif d == 'up': k *= 1.06
                else: k *= 0.78
                if (q in (0, w - 1) or r in (0, h - 1)) and w > 3 and h > 3: k *= 0.9
                img[py + r, px + q, :3] = np.clip(base * k, 0, 255)
        fn = c.paint.get(d) or c.paint.get('*')
        if fn: fn(img, px, py, w, h, d) if fn.__code__.co_argcount == 6 else fn(img, px, py, w, h)
        uv[(id(c), d)] = [px / PX, py / PX, px / PX + fw, py / PX + fh]
    return Image.fromarray(img.astype(np.uint8), 'RGBA'), uv, W, H

# ---------------- アニメーション (度・単位) ----------------
# 各チャンネル: (ノード名, 'rot'|'pos', [(時刻, (x,y,z))])
# 腕を相手へまっすぐ(X-90°)伸ばしたとき、指が相手を向き、手の甲が外(カメラ側)、親指が上になる手首の回転
HAND_OUT = (0, -90, 180)
ANIMS = {
    'idle': (1.2, True, [
        ('body', 'pos', [(0, (0, 0, 0)), (0.6, (0, 0.4, 0)), (1.2, (0, 0, 0))]),
        ('head', 'rot', [(0, (0, 0, -3)), (0.6, (0, 0, 3)), (1.2, (0, 0, -3))]),
        ('arm_r', 'rot', [(0, (6, 0, 0)), (0.6, (-6, 0, 0)), (1.2, (6, 0, 0))]),
        ('arm_l', 'rot', [(0, (-6, 0, 0)), (0.6, (6, 0, 0)), (1.2, (-6, 0, 0))]),
        ('hand_r', 'rot', [(0, (180, 0, 0)), (1.2, (180, 0, 0))]),
    ]),
    # 掛け声ごとの動き。「最初はグー」で手を前に出したら、ポンまで手はほんの少し揺れるだけ。
    # 前の動きの終わりの姿勢から次が始まるので、つなげても跳ねない。強化で省いたときは jan から始まる
    'saisho': (0.9, False, [
        ('arm_r', 'rot', [(0, (0, 0, 0)), (0.22, (-70, 0, 8)), (0.45, (-90, 0, 0)), (0.9, (-90, 0, 0))]),
        ('hand_r', 'rot', [(0, (180, 0, 0)), (0.4, HAND_OUT), (0.9, HAND_OUT)]),
        ('arm_l', 'rot', [(0, (0, 0, 0)), (0.45, (10, 0, 0)), (0.9, (10, 0, 0))]),
        ('body', 'pos', [(0, (0, 0, 0)), (0.22, (0, 0.4, 0)), (0.45, (0, 0, 0)), (0.9, (0, 0, 0))]),
    ]),
    'jan': (0.4, False, [
        ('arm_r', 'rot', [(0, (-90, 0, 0)), (0.08, (-93, 0, 0)), (0.22, (-90, 0, 0)), (0.4, (-90, 0, 0))]),
        ('hand_r', 'rot', [(0, HAND_OUT), (0.4, HAND_OUT)]),
        ('arm_l', 'rot', [(0, (10, 0, 0)), (0.4, (10, 0, 0))]),
        ('body', 'pos', [(0, (0, 0, 0)), (0.08, (0, 0.15, 0)), (0.22, (0, 0, 0)), (0.4, (0, 0, 0))]),
        ('head', 'rot', [(0, (0, 0, 0)), (0.08, (5, 0, 0)), (0.22, (0, 0, 0)), (0.4, (0, 0, 0))]),
    ]),
    'ken': (0.4, False, [
        ('arm_r', 'rot', [(0, (-90, 0, 0)), (0.08, (-93, 0, 0)), (0.22, (-90, 0, 0)), (0.4, (-90, 0, 0))]),
        ('hand_r', 'rot', [(0, HAND_OUT), (0.4, HAND_OUT)]),
        ('arm_l', 'rot', [(0, (10, 0, 0)), (0.4, (10, 0, 0))]),
        ('body', 'pos', [(0, (0, 0, 0)), (0.08, (0, 0.15, 0)), (0.22, (0, 0, 0)), (0.4, (0, 0, 0))]),
        ('head', 'rot', [(0, (0, 0, 0)), (0.08, (5, 0, 0)), (0.22, (0, 0, 0)), (0.4, (0, 0, 0))]),
    ]),
    'pon': (0.5, False, [
        ('arm_r', 'rot', [(0, (-90, 0, 0)), (0.08, (-93, 0, 0)), (0.22, (-90, 0, 0)), (0.5, (-90, 0, 0))]),
        ('hand_r', 'rot', [(0, HAND_OUT), (0.5, HAND_OUT)]),
        ('arm_l', 'rot', [(0, (10, 0, 0)), (0.5, (10, 0, 0))]),
        ('body', 'pos', [(0, (0, 0, 0)), (0.08, (0, 0.15, 0)), (0.22, (0, 0, 0)), (0.5, (0, 0, 0))]),
        ('head', 'rot', [(0, (0, 0, 0)), (0.08, (5, 0, 0)), (0.22, (0, 0, 0)), (0.5, (0, 0, 0))]),
    ]),
    'win': (0.8, True, [
        ('body', 'pos', [(0, (0, 0, 0)), (0.4, (0, 3, 0)), (0.8, (0, 0, 0))]),
        ('arm_r', 'rot', [(0, (0, 0, -150)), (0.4, (0, 0, -165)), (0.8, (0, 0, -150))]),
        ('arm_l', 'rot', [(0, (0, 0, 150)), (0.4, (0, 0, 165)), (0.8, (0, 0, 150))]),
        ('head', 'rot', [(0, (-8, 0, 0)), (0.4, (-14, 0, 0)), (0.8, (-8, 0, 0))]),
        ('hand_r', 'rot', [(0, (180, 0, 0)), (0.8, (180, 0, 0))]),
    ]),
    'lose': (0.8, False, [
        ('body', 'pos', [(0, (0, 0, 0)), (0.4, (0, -0.6, 0)), (0.8, (0, -0.6, 0))]),
        ('body', 'rot', [(0, (0, 0, 0)), (0.4, (-4, 0, 0)), (0.8, (-4, 0, 0))]),
        ('head', 'rot', [(0, (0, 0, 0)), (0.4, (18, 0, 0)), (0.8, (18, 0, 0))]),
        ('arm_r', 'rot', [(0, (0, 0, 0)), (0.4, (12, 0, 6)), (0.8, (12, 0, 6))]),
        ('arm_l', 'rot', [(0, (0, 0, 0)), (0.4, (12, 0, -6)), (0.8, (12, 0, -6))]),
        ('hand_r', 'rot', [(0, (180, 0, 0)), (0.8, (180, 0, 0))]),
    ]),
}

def anims_for(throw):
    if throw == 'r': return ANIMS
    sw = {'arm_r': 'arm_l', 'arm_l': 'arm_r', 'hand_r': 'hand_l', 'hand_l': 'hand_r'}
    out = {}
    for name, (L, loop, chans) in ANIMS.items():
        out[name] = (L, loop, [(sw.get(n, n), k, [(t, (v[0], -v[1], -v[2]) if k == 'rot' else v) for t, v in keys]) for n, k, keys in chans])
    return out

# ---------------- 幾何 ----------------
def rotmat(deg):  # 1軸のみ使う前提 (Z*Y*X)
    rx, ry, rz = (math.radians(v) for v in deg)
    X = np.array([[1, 0, 0], [0, math.cos(rx), -math.sin(rx)], [0, math.sin(rx), math.cos(rx)]])
    Y = np.array([[math.cos(ry), 0, math.sin(ry)], [0, 1, 0], [-math.sin(ry), 0, math.cos(ry)]])
    Z = np.array([[math.cos(rz), -math.sin(rz), 0], [math.sin(rz), math.cos(rz), 0], [0, 0, 1]])
    return Z @ Y @ X

def face_corners(c, d):
    x0, y0, z0 = c.frm; x1, y1, z1 = c.to
    return {  # 外から見て 左上, 右上, 右下, 左下
        'south': [(x0, y1, z1), (x1, y1, z1), (x1, y0, z1), (x0, y0, z1)],
        'north': [(x1, y1, z0), (x0, y1, z0), (x0, y0, z0), (x1, y0, z0)],
        'east': [(x1, y1, z1), (x1, y1, z0), (x1, y0, z0), (x1, y0, z1)],
        'west': [(x0, y1, z0), (x0, y1, z1), (x0, y0, z1), (x0, y0, z0)],
        'up': [(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)],
        'down': [(x0, y0, z1), (x1, y0, z1), (x1, y0, z0), (x0, y0, z0)],
    }[d]

NORM = {'south': (0, 0, 1), 'north': (0, 0, -1), 'east': (1, 0, 0), 'west': (-1, 0, 0), 'up': (0, 1, 0), 'down': (0, -1, 0)}

def cube_mesh(c, uv, tw, th, group_origin):
    R = rotmat(c.rot); o = np.array(c.origin); go = np.array(group_origin)
    P, N, T, I = [], [], [], []
    for d in DIRS:
        u1, v1, u2, v2 = uv[(id(c), d)]
        cs = [R @ (np.array(p) - o) + o - go for p in face_corners(c, d)]
        n = R @ np.array(NORM[d], float)
        base = len(P)
        for p, (u, v) in zip(cs, [(u1, v1), (u2, v1), (u2, v2), (u1, v2)]):
            P.append(p); N.append(n); T.append((u * PX / tw, v * PX / th))
        I += [base, base + 3, base + 2, base, base + 2, base + 1]
    return P, N, T, I

# ---------------- bbmodel ----------------
def bb_element(c, uv, key):
    e = {"name": c.name, "box_uv": False, "rescale": False, "locked": False, "render_order": "default",
         "allow_mirror_modeling": True, "from": c.frm, "to": c.to, "autouv": 0, "color": 0, "origin": c.origin,
         "faces": {d: {"uv": [round(v, 4) for v in uv[(id(c), d)]], "texture": 0} for d in DIRS},
         "type": "cube", "uuid": uid(key + "/" + c.name)}
    if any(c.rot): e["rotation"] = c.rot
    return e

def bb_outline(g, uv, key, elems, gids):
    gid = uid(key + "/g/" + g.name + str(len(gids))); gids.setdefault(g.name, gid)
    node = {"name": g.name, "origin": g.origin, "color": 0, "uuid": gid, "export": True, "mirror_uv": False,
            "isOpen": True, "locked": False, "visibility": g.name not in ('hand_paper', 'hand_scissors'), "autouv": 0, "children": []}
    if any(g.rot): node["rotation"] = g.rot
    for ch in g.children:
        if isinstance(ch, Group): node["children"].append(bb_outline(ch, uv, key, elems, gids))
        else:
            e = bb_element(ch, uv, key + "/" + g.name); elems.append(e); node["children"].append(e["uuid"])
    return node

def bb_anims(key, gids, rest, anims):
    out = []
    for name, (length, loop, chans) in anims.items():
        animators = {}
        for node, kind, keys in chans:
            a = animators.setdefault(gids[node], {"name": node, "type": "bone", "keyframes": []})
            for t, (x, y, z) in keys:
                if kind == 'rot':   # Blockbench のアニメは休みの回転への足し算なので差を書く
                    r0 = rest.get(node, [0, 0, 0]); x, y, z = x - r0[0], y - r0[1], z - r0[2]
                # Blockbench のボーン回転は X,Y が逆向き、位置は X が逆向き
                v = (-x, -y, z) if kind == 'rot' else (-x, y, z)
                a["keyframes"].append({"channel": "rotation" if kind == 'rot' else "position",
                                       "data_points": [{"x": str(round(v[0], 3)), "y": str(round(v[1], 3)), "z": str(round(v[2], 3))}],
                                       "uuid": uid(f"{key}/{name}/{node}/{kind}/{t}"), "time": t, "color": -1, "interpolation": "linear"})
        out.append({"uuid": uid(key + "/anim/" + name), "name": name, "loop": "loop" if loop else "hold", "override": False,
                    "length": length, "snapping": 20, "selected": False, "anim_time_update": "", "blend_weight": "",
                    "start_delay": "", "loop_delay": "", "animators": animators})
    return out

# ---------------- glb ----------------
def quat(deg):
    R = rotmat(deg); m = R; tr = m[0, 0] + m[1, 1] + m[2, 2]
    if tr > 0:
        s = math.sqrt(tr + 1) * 2; w = s / 4; x = (m[2, 1] - m[1, 2]) / s; y = (m[0, 2] - m[2, 0]) / s; z = (m[1, 0] - m[0, 1]) / s
    elif m[0, 0] > m[1, 1] and m[0, 0] > m[2, 2]:
        s = math.sqrt(1 + m[0, 0] - m[1, 1] - m[2, 2]) * 2; w = (m[2, 1] - m[1, 2]) / s; x = s / 4; y = (m[0, 1] + m[1, 0]) / s; z = (m[0, 2] + m[2, 0]) / s
    elif m[1, 1] > m[2, 2]:
        s = math.sqrt(1 + m[1, 1] - m[0, 0] - m[2, 2]) * 2; w = (m[0, 2] - m[2, 0]) / s; x = (m[0, 1] + m[1, 0]) / s; y = s / 4; z = (m[1, 2] + m[2, 1]) / s
    else:
        s = math.sqrt(1 + m[2, 2] - m[0, 0] - m[1, 1]) * 2; w = (m[1, 0] - m[0, 1]) / s; x = (m[0, 2] + m[2, 0]) / s; y = (m[1, 2] + m[2, 1]) / s; z = s / 4
    return [x, y, z, w]

class GLB:
    def __init__(s):
        s.bin = bytearray(); s.j = {"asset": {"version": "2.0", "generator": "jan-money gen.py"}, "buffers": [], "bufferViews": [],
                                   "accessors": [], "meshes": [], "nodes": [], "scenes": [{"nodes": []}], "scene": 0}
    def view(s, data, target=None):
        while len(s.bin) % 4: s.bin.append(0)
        bv = {"buffer": 0, "byteOffset": len(s.bin), "byteLength": len(data)}
        if target: bv["target"] = target
        s.bin += data; s.j["bufferViews"].append(bv); return len(s.j["bufferViews"]) - 1
    def acc(s, arr, ctype, typ, target=None, minmax=False):
        a = np.asarray(arr); fmt = {5126: np.float32, 5123: np.uint16}[ctype]
        bv = s.view(a.astype(fmt).tobytes(), target)
        d = {"bufferView": bv, "componentType": ctype, "count": len(a), "type": typ}
        if minmax: d["min"] = np.atleast_1d(a.min(axis=0)).tolist(); d["max"] = np.atleast_1d(a.max(axis=0)).tolist()
        s.j["accessors"].append(d); return len(s.j["accessors"]) - 1
    def save(s, path):
        s.j["buffers"] = [{"byteLength": len(s.bin)}]
        js = json.dumps(s.j, ensure_ascii=False).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
        b = bytes(s.bin) + b'\0' * ((4 - len(s.bin) % 4) % 4)
        total = 12 + 8 + len(js) + 8 + len(b)
        with open(path, 'wb') as f:
            f.write(struct.pack('<III', 0x46546C67, 2, total)); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
            f.write(struct.pack('<II', len(b), 0x004E4942)); f.write(b)

def build_glb(root, uv, tex_png, tw, th, path, anims):
    g = GLB()
    img_bv = g.view(tex_png)
    g.j["images"] = [{"bufferView": img_bv, "mimeType": "image/png", "name": root.name}]
    g.j["samplers"] = [{"magFilter": 9728, "minFilter": 9728, "wrapS": 33071, "wrapT": 33071}]
    g.j["textures"] = [{"sampler": 0, "source": 0}]
    g.j["materials"] = [{"name": root.name, "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": 1}}]
    names = {}
    def add(grp, parent_origin):
        ni = len(g.j["nodes"]); node = {"name": grp.name}; g.j["nodes"].append(node); names[grp.name] = ni
        t = [(a - b) * SCALE for a, b in zip(grp.origin, parent_origin)]
        if any(abs(v) > 1e-9 for v in t): node["translation"] = t
        if any(grp.rot): node["rotation"] = quat(grp.rot)
        P, N, T, I = [], [], [], []
        for ch in grp.children:
            if isinstance(ch, Cube):
                p, n, tt, ii = cube_mesh(ch, uv, tw, th, grp.origin); off = len(P)
                P += p; N += n; T += tt; I += [i + off for i in ii]
        if P:
            P = np.array(P) * SCALE
            prim = {"attributes": {"POSITION": g.acc(P, 5126, "VEC3", 34962, True), "NORMAL": g.acc(N, 5126, "VEC3", 34962),
                                   "TEXCOORD_0": g.acc(T, 5126, "VEC2", 34962)}, "indices": g.acc(I, 5123, "SCALAR", 34963), "material": 0}
            g.j["meshes"].append({"name": grp.name, "primitives": [prim]}); node["mesh"] = len(g.j["meshes"]) - 1
        kids = [add(ch, grp.origin) for ch in grp.children if isinstance(ch, Group)]
        if kids: node["children"] = kids
        return ni
    g.j["scenes"][0]["nodes"] = [add(root, [0, 0, 0])]
    g.j["animations"] = []
    for name, (length, loop, chans) in anims.items():
        samplers, channels = [], []
        for node, kind, keys in chans:
            times = [k[0] for k in keys]
            if kind == 'rot': vals = [quat(v) for _, v in keys]; path_ = "rotation"; typ = "VEC4"
            else:
                base = np.array(next(n.get("translation", [0, 0, 0]) for n in [g.j["nodes"][names[node]]]))
                vals = [(base + np.array(v) * SCALE).tolist() for _, v in keys]; path_ = "translation"; typ = "VEC3"
            ia = g.acc(np.array(times, float), 5126, "SCALAR", None, True); oa = g.acc(np.array(vals), 5126, typ)
            samplers.append({"input": ia, "output": oa, "interpolation": "LINEAR"})
            channels.append({"sampler": len(samplers) - 1, "target": {"node": names[node], "path": path_}})
        g.j["animations"].append({"name": name, "samplers": samplers, "channels": channels})
    g.save(path)

# ---------------- 出力 ----------------
for key, fn, throw in [('jan', build_jan, 'r'), ('mane', build_mane, 'l')]:
    anims = anims_for(throw)
    root = fn()
    img, uv, W, H = make_texture(root, key)
    buf = io.BytesIO(); img.save(buf, 'PNG'); png = buf.getvalue()
    img.save(f"{OUT}/{key}.png")
    elems, gids = [], {}
    rest = {}
    def _r(g):
        for ch in g.children:
            if isinstance(ch, Group): rest[ch.name] = ch.rot; _r(ch)
    _r(root)
    outl = [bb_outline(root, uv, key, elems, gids)]
    bb = {"meta": {"format_version": "4.10", "model_format": "free", "box_uv": False}, "name": key, "model_identifier": "",
          "visible_box": [1, 1, 0], "variable_placeholders": "", "variable_placeholder_buttons": [], "timeline_setups": [],
          "unhandled_root_fields": {}, "resolution": {"width": W // PX, "height": H // PX}, "elements": elems, "outliner": outl,
          "textures": [{"path": "", "name": f"{key}.png", "folder": "", "namespace": "", "id": "0", "width": W, "height": H,
                        "uv_width": W // PX, "uv_height": H // PX, "particle": False, "layers_enabled": False, "sync_to_project": "",
                        "render_mode": "default", "render_sides": "auto", "frame_time": 1, "frame_order_type": "loop", "frame_order": "",
                        "frame_interpolate": False, "visible": True, "internal": True, "saved": False, "uuid": uid(key + "/tex"),
                        "source": "data:image/png;base64," + base64.b64encode(png).decode()}],
          "animations": bb_anims(key, gids, rest, anims)}
    json.dump(bb, open(f"{OUT}/{key}.bbmodel", 'w'), ensure_ascii=False)
    build_glb(root, uv, png, W, H, f"{OUT}/{key}.glb", anims)
    print(key, "cubes", len(elems), "tex", W, H)
