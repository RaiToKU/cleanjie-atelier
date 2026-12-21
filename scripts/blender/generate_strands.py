import bpy
import math
import os
import random
from mathutils import Vector


def find_project_root():
    configured = os.environ.get("CLEANJIE_ROOT")
    candidates = [configured] if configured else []
    if "__file__" in globals():
        candidates.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
    candidates.append(os.getcwd())
    for candidate in candidates:
        if os.path.isfile(os.path.join(candidate, "package.json")):
            return candidate
    raise RuntimeError("Unable to locate project root. Set CLEANJIE_ROOT to the repository directory.")


ROOT = find_project_root()
OUT_DIR = os.path.join(ROOT, "public", "assets")
PREVIEW_DIR = os.path.join(ROOT, "output", "blender")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(PREVIEW_DIR, exist_ok=True)


def smoothstep(a, b, x):
    if a == b:
        return 1.0 if x >= b else 0.0
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3.0 - 2.0 * t)


def hex_lin(value):
    raw = value.lstrip("#")
    channels = [int(raw[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]

    def to_linear(channel):
        if channel <= 0.04045:
            return channel / 12.92
        return ((channel + 0.055) / 1.055) ** 2.4

    return tuple(to_linear(channel) for channel in channels)


def mix_color(a, b, factor):
    return tuple(a[i] + (b[i] - a[i]) * factor for i in range(3))


def sample_stops(stops, t):
    if t <= stops[0][0]:
        return stops[0][1]
    if t >= stops[-1][0]:
        return stops[-1][1]
    for index in range(len(stops) - 1):
        left_t, left_c = stops[index]
        right_t, right_c = stops[index + 1]
        if left_t <= t <= right_t:
            span = max(1e-6, right_t - left_t)
            return mix_color(left_c, right_c, (t - left_t) / span)
    return stops[-1][1]


SPECS = [
    {
        "name": "blackhead",
        "label": "黑头",
        "length": 4.08,
        "radius": 0.122,
        "head": 0.095,
        "head_t": 0.90,
        "head_w": 0.115,
        "tail": 0.08,
        "lump": 1.05,
        "lump_freq": 25.0,
        "bend": 0.12,
        "hook": -0.15,
        "tail_hook": 0.045,
        "phase": 0.35,
        "spiral": {"radius": 0.04, "turns": 2.0, "t0": 0.12, "t1": 0.84},
        "bumps": [
            (0.86, 0.045, 0.06),
            (0.73, 0.032, 0.075),
            (0.46, 0.036, 0.08),
            (0.18, 0.026, 0.06),
        ],
        "stops": [
            (0.00, "#C79958"),
            (0.20, "#A8713A"),
            (0.50, "#764523"),
            (0.78, "#402616"),
            (0.90, "#27160D"),
            (1.00, "#1C0F09"),
        ],
        "rough": 0.46,
        "sss": 0.12,
        "coat": 0.26,
        "coat_rough": 0.24,
        "bump": 0.42,
        "bump_scale": 9.0,
        "mottle": 0.62,
    },
    {
        "name": "deep",
        "label": "深层角栓",
        "length": 4.25,
        "radius": 0.145,
        "head": 0.105,
        "head_t": 0.90,
        "head_w": 0.13,
        "tail": 0.06,
        "lump": 1.15,
        "lump_freq": 21.0,
        "bend": 0.09,
        "hook": 0.12,
        "tail_hook": -0.03,
        "phase": 1.25,
        "spiral": {"radius": 0.048, "turns": 1.85, "t0": 0.11, "t1": 0.85},
        "bumps": [
            (0.90, 0.06, 0.055),
            (0.62, 0.055, 0.075),
            (0.35, 0.046, 0.075),
            (0.16, 0.032, 0.055),
        ],
        "stops": [
            (0.00, "#E5D4AA"),
            (0.22, "#CFB986"),
            (0.52, "#BDA06A"),
            (0.78, "#8A6C44"),
            (0.90, "#4B3522"),
            (1.00, "#302014"),
        ],
        "rough": 0.44,
        "sss": 0.18,
        "coat": 0.22,
        "coat_rough": 0.22,
        "bump": 0.38,
        "bump_scale": 8.2,
        "mottle": 0.58,
    },
    {
        "name": "deep-outer",
        "label": "深层外层",
        "length": 3.42,
        "radius": 0.14,
        "head": 0.065,
        "head_t": 0.89,
        "head_w": 0.13,
        "tail": 0.12,
        "lump": 1.25,
        "lump_freq": 25.0,
        "bend": 0.10,
        "hook": -0.11,
        "phase": 2.1,
        "spiral": {"radius": 0.042, "turns": 1.55, "t0": 0.12, "t1": 0.84},
        "bumps": [
            (0.78, 0.065, 0.075),
            (0.56, 0.06, 0.08),
            (0.33, 0.058, 0.075),
            (0.14, 0.03, 0.055),
        ],
        "stops": [
            (0.00, "#A58B66"),
            (0.30, "#816A4E"),
            (0.65, "#5B4632"),
            (0.88, "#423122"),
            (1.00, "#2B1E14"),
        ],
        "rough": 0.54,
        "sss": 0.10,
        "coat": 0.14,
        "coat_rough": 0.32,
        "bump": 0.48,
        "bump_scale": 10.0,
        "mottle": 0.72,
    },
    {
        "name": "pimple",
        "label": "红肿痘",
        "length": 4.18,
        "radius": 0.14,
        "head": 0.17,
        "head_t": 0.91,
        "head_w": 0.10,
        "tail": 0.075,
        "lump": 1.2,
        "lump_freq": 22.0,
        "bend": 0.11,
        "hook": 0.07,
        "phase": 0.8,
        "spiral": {"radius": 0.046, "turns": 1.8, "t0": 0.10, "t1": 0.78},
        "dips": [(0.79, 0.035, 0.045)],
        "bumps": [
            (0.80, 0.045, 0.055),
            (0.54, 0.042, 0.07),
            (0.29, 0.036, 0.07),
        ],
        "stops": [
            (0.00, "#9E3538"),
            (0.10, "#BE4D4D"),
            (0.24, "#D17C70"),
            (0.42, "#E3B18D"),
            (0.64, "#F0D193"),
            (0.83, "#F6DF9F"),
            (1.00, "#E9C77E"),
        ],
        "rough": 0.30,
        "sss": 0.32,
        "coat": 0.62,
        "coat_rough": 0.08,
        "bump": 0.26,
        "bump_scale": 7.8,
        "mottle": 0.54,
    },
    {
        "name": "whitehead",
        "label": "白头",
        "length": 3.74,
        "radius": 0.12,
        "head": 0.115,
        "head_t": 0.91,
        "head_w": 0.085,
        "tail": 0.08,
        "lump": 0.72,
        "lump_freq": 19.0,
        "bend": 0.07,
        "hook": -0.05,
        "phase": 1.7,
        "dips": [(0.82, 0.028, 0.045)],
        "bumps": [(0.48, 0.026, 0.065), (0.7, 0.024, 0.055)],
        "stops": [
            (0.00, "#CDB78C"),
            (0.22, "#DFCCA6"),
            (0.58, "#EDDEBE"),
            (0.85, "#F6EACF"),
            (1.00, "#EAD9B7"),
        ],
        "rough": 0.32,
        "sss": 0.28,
        "coat": 0.48,
        "coat_rough": 0.10,
        "bump": 0.18,
        "bump_scale": 7.0,
        "mottle": 0.42,
    },
    {
        "name": "milia",
        "label": "米粒粒",
        "length": 3.3,
        "radius": 0.13,
        "head": 0.155,
        "head_t": 0.90,
        "head_w": 0.062,
        "tail": 0.035,
        "lump": 0.35,
        "lump_freq": 17.0,
        "bend": 0.06,
        "hook": 0.02,
        "phase": 2.5,
        "dips": [(0.79, 0.045, 0.04)],
        "bumps": [(0.2, 0.018, 0.05)],
        "stops": [
            (0.00, "#C6B088"),
            (0.18, "#DAC7A1"),
            (0.52, "#EBDDBD"),
            (0.84, "#F7EED6"),
            (1.00, "#EFE2C4"),
        ],
        "rough": 0.30,
        "sss": 0.30,
        "coat": 0.52,
        "coat_rough": 0.09,
        "bump": 0.14,
        "bump_scale": 6.5,
        "mottle": 0.35,
    },
    {
        "name": "sebum",
        "label": "油脂粒",
        "length": 4.05,
        "radius": 0.118,
        "head": 0.07,
        "head_t": 0.93,
        "head_w": 0.10,
        "tail": 0.06,
        "lump": 0.75,
        "lump_freq": 16.0,
        "bend": 0.18,
        "hook": -0.12,
        "tail_hook": 0.04,
        "phase": 0.1,
        "bumps": [(0.34, 0.032, 0.07), (0.57, 0.036, 0.075), (0.75, 0.02, 0.05)],
        "stops": [
            (0.00, "#F1D070"),
            (0.24, "#E4AE3C"),
            (0.58, "#D29125"),
            (0.84, "#B67518"),
            (1.00, "#E0A531"),
        ],
        "rough": 0.14,
        "sss": 0.38,
        "coat": 0.78,
        "coat_rough": 0.06,
        "bump": 0.16,
        "bump_scale": 6.8,
        "mottle": 0.40,
    },
    {
        "name": "glitter",
        "label": "星屑",
        "length": 3.95,
        "radius": 0.125,
        "head": 0.085,
        "head_t": 0.90,
        "head_w": 0.12,
        "tail": 0.09,
        "lump": 0.95,
        "lump_freq": 22.0,
        "bend": 0.12,
        "hook": 0.10,
        "phase": 1.1,
        "spiral": {"radius": 0.038, "turns": 1.75, "t0": 0.12, "t1": 0.84},
        "flecks": 20,
        "bumps": [(0.3, 0.032, 0.065), (0.62, 0.036, 0.075), (0.78, 0.035, 0.06)],
        "stops": [
            (0.00, "#E5B24C"),
            (0.24, "#D3932E"),
            (0.54, "#B9721E"),
            (0.80, "#8B5319"),
            (0.94, "#D99E34"),
            (1.00, "#EBC15B"),
        ],
        "rough": 0.20,
        "sss": 0.24,
        "coat": 0.55,
        "coat_rough": 0.10,
        "bump": 0.32,
        "bump_scale": 8.0,
        "mottle": 0.58,
    },
    {
        "name": "hair",
        "label": "杂毛",
        "length": 4.34,
        "radius": 0.048,
        "head": 0.075,
        "head_t": 0.94,
        "head_w": 0.055,
        "tail": 0.58,
        "lump": 0.12,
        "lump_freq": 14.0,
        "bend": 0.11,
        "hook": 0.17,
        "phase": 1.95,
        "stops": [
            (0.00, "#241812"),
            (0.30, "#352318"),
            (0.62, "#2B1C14"),
            (0.88, "#493121"),
            (1.00, "#1E130E"),
        ],
        "rough": 0.22,
        "sss": 0.05,
        "coat": 0.42,
        "coat_rough": 0.08,
        "bump": 0.07,
        "bump_scale": 14.0,
        "flatten": 0.86,
        "mottle": 0.28,
    },
]


def center_at(t, spec):
    z = 0.16 + t * spec["length"]
    phase = spec.get("phase", 0.4)
    bend = spec.get("bend", 0.1)
    x = bend * math.sin(t * math.pi * 1.25 + phase) * (0.12 + 0.88 * t)
    hook = spec.get("hook", 0.0)
    if hook:
        shaped = smoothstep(0.6, 1.0, t)
        x += hook * shaped * shaped
    tail_hook = spec.get("tail_hook", 0.0)
    if tail_hook:
        tail_shaped = 1.0 - smoothstep(0.0, 0.28, t)
        x += tail_hook * tail_shaped * tail_shaped
    y = 0.065 * math.sin(t * math.pi * 2.1 + phase * 1.6)
    return Vector((x, y, z))


def radius_at(t, spec):
    radius = spec["radius"]
    tail = spec.get("tail", 0.11)
    radius *= tail + (1.0 - tail) * smoothstep(0.0, 0.12, t)
    radius *= 1.0 - 0.12 * t
    head_t = spec.get("head_t", 0.93)
    head_w = spec.get("head_w", 0.095)
    radius += spec.get("head", 0.14) * math.exp(-((t - head_t) / head_w) ** 2)
    phase = spec.get("phase", 0.4)
    freq = spec.get("lump_freq", 22.0)
    lump = (
        0.5 * math.sin(t * freq + phase * 3.0)
        + 0.3 * math.sin(t * freq * 2.13 + phase * 5.0)
        + 0.2 * math.sin(t * freq * 0.47 - phase)
    )
    radius *= 1.0 + spec.get("lump", 0.7) * lump * 0.18 * smoothstep(0.02, 0.2, t)
    for bump_t, amp, width in spec.get("bumps", []):
        radius += amp * math.exp(-((t - bump_t) / width) ** 2)
    for dip_t, amp, width in spec.get("dips", []):
        radius -= amp * math.exp(-((t - dip_t) / width) ** 2)
    if t > 0.968:
        k = min(1.0, (t - 0.968) / 0.032)
        radius *= max(0.04, math.sqrt(max(0.0, 1.0 - k * k)))
    return max(0.004, radius)


def frame_at(t, spec, delta=0.012):
    center = center_at(t, spec)
    before = center_at(max(0.0, t - delta), spec)
    after = center_at(min(1.0, t + delta), spec)
    tangent = after - before
    if tangent.length < 1e-6:
        tangent = Vector((0.0, 0.0, 1.0))
    tangent.normalize()
    side = tangent.cross(Vector((0.0, 1.0, 0.0)))
    if side.length < 1e-4:
        side = Vector((1.0, 0.0, 0.0))
    side.normalize()
    depth = tangent.cross(side).normalized()
    return center, tangent, side, depth


def make_color_fn(spec):
    stops = [(t, hex_lin(value)) for t, value in spec["stops"]]
    phase = spec.get("phase", 0.4)
    cream = hex_lin("#F5DB9B")
    inflamed = hex_lin("#A8383C")
    soot = hex_lin("#1B0E08")
    body_gold = hex_lin("#FFC94F")

    def color(t, theta, _t2):
        base = sample_stops(stops, t)
        variation = (
            1.0
            + 0.075 * math.sin(t * 31.0 + theta * 2.0 + phase)
            + 0.05 * math.sin(t * 67.0 - theta * 3.0 + phase * 2.0)
        )
        r, g, b = [max(0.0, min(1.0, channel * variation)) for channel in base]
        result = (r, g, b)
        name = spec["name"]
        if name in ("blackhead", "deep-outer"):
            streak = math.sin(t * 92.0 + theta * 4.0 + phase)
            if streak > 0.78:
                result = mix_color(result, soot, 0.5)
            if name == "blackhead" and 0.62 < t < 0.9 and math.sin(t * 41.0 + theta) > 0.25:
                result = mix_color(result, soot, 0.22)
        elif name == "deep":
            if 0.68 < t < 0.9 and math.sin(theta * 3.0 + t * 36.0) > 0.12:
                result = mix_color(result, hex_lin("#5B4028"), 0.32)
        elif name == "pimple":
            streak = math.sin(theta * 2.0 + t * 27.0 + phase)
            if 0.42 < t < 0.86 and streak > 0.35:
                result = mix_color(result, cream, 0.36)
            if 0.03 < t < 0.42 and math.sin(theta * 3.0 + t * 34.0) > 0.1:
                result = mix_color(result, inflamed, 0.46)
        elif name == "glitter":
            streak = math.sin(t * 64.0 + theta * 5.0 + phase)
            if streak > 0.58:
                result = mix_color(result, body_gold, 0.48)
        elif name == "hair":
            sheen = math.sin(theta * 2.0 - 0.8) * 0.5 + 0.5
            result = mix_color(result, hex_lin("#6A4C36"), sheen * 0.25)
        return result

    return color


def make_tube(centers, radii, color_fn, sides, flatten=0.92, twist=0.0, start_t=0.0, end_t=1.0):
    verts = []
    faces = []
    colors = []
    count = len(centers)
    for index, center in enumerate(centers):
        local_t = index / max(1, count - 1)
        global_t = start_t + (end_t - start_t) * local_t
        prev_center = centers[max(0, index - 1)]
        next_center = centers[min(count - 1, index + 1)]
        tangent = next_center - prev_center
        if tangent.length < 1e-6:
            tangent = Vector((0.0, 0.0, 1.0))
        tangent.normalize()
        side = tangent.cross(Vector((0.0, 1.0, 0.0)))
        if side.length < 1e-4:
            side = Vector((1.0, 0.0, 0.0))
        side.normalize()
        depth = tangent.cross(side).normalized()
        radius = radii[index]
        for j in range(sides):
            theta = 2.0 * math.pi * j / sides + twist * local_t
            section = (
                1.0
                + 0.06 * math.sin(3.0 * theta + global_t * 22.0)
                + 0.035 * math.sin(5.0 * theta - global_t * 9.0)
            )
            rr = radius * section
            point = center + side * (math.cos(theta) * rr) + depth * (math.sin(theta) * rr * flatten)
            verts.append(tuple(point))
            colors.append(color_fn(global_t, theta, local_t))
    for index in range(count - 1):
        for j in range(sides):
            a = index * sides + j
            b = index * sides + (j + 1) % sides
            c = (index + 1) * sides + (j + 1) % sides
            d = (index + 1) * sides + j
            faces.append((a, b, c, d))
    bottom_center = len(verts)
    verts.append(tuple(centers[0]))
    colors.append(color_fn(start_t, 0.0, 0.0))
    top_center = len(verts)
    verts.append(tuple(centers[-1]))
    colors.append(color_fn(end_t, 0.0, 1.0))
    for j in range(sides):
        faces.append((bottom_center, (j + 1) % sides, j))
        top_base = (count - 1) * sides
        faces.append((top_center, top_base + j, top_base + (j + 1) % sides))
    return verts, faces, colors


ICO_BASE = [
    (-1, 1.618, 0),
    (1, 1.618, 0),
    (-1, -1.618, 0),
    (1, -1.618, 0),
    (0, -1, 1.618),
    (0, 1, 1.618),
    (0, -1, -1.618),
    (0, 1, -1.618),
    (1.618, 0, -1),
    (1.618, 0, 1),
    (-1.618, 0, -1),
    (-1.618, 0, 1),
]
ICO_FACES = [
    (0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11),
    (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8),
    (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9),
    (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1),
]


def append_icosphere(verts, faces, colors, mat_indices, center, radius, mat_index):
    offset = len(verts)
    norm = math.sqrt(1.0 + 1.618 * 1.618)
    gold = hex_lin("#F5C65A")
    for x, y, z in ICO_BASE:
        verts.append((
            center.x + x / norm * radius,
            center.y + y / norm * radius,
            center.z + z / norm * radius,
        ))
        colors.append(gold)
    for a, b, c in ICO_FACES:
        faces.append((offset + a, offset + b, offset + c))
        mat_indices.append(mat_index)


def build_strand_mesh(spec):
    color_fn = make_color_fn(spec)
    rings = 116
    sides = 20
    centers = []
    radii = []
    for index in range(rings + 1):
        t = index / rings
        centers.append(center_at(t, spec))
        radii.append(radius_at(t, spec))
    verts, faces, colors = make_tube(
        centers,
        radii,
        color_fn,
        sides,
        flatten=spec.get("flatten", 0.92),
        twist=spec.get("phase", 0.4) * 0.4,
    )
    mat_indices = [0] * len(faces)

    spiral = spec.get("spiral")
    if spiral:
        spiral_count = 72
        spiral_centers = []
        spiral_radii = []
        for index in range(spiral_count):
            u = index / (spiral_count - 1)
            t = spiral["t0"] + (spiral["t1"] - spiral["t0"]) * u
            center, _tangent, side, depth = frame_at(t, spec)
            angle = u * math.pi * 2.0 * spiral["turns"] + spec.get("phase", 0.4)
            orbit = radius_at(t, spec) * 0.82 + spiral["radius"] * 0.25
            spiral_centers.append(
                center + side * (math.cos(angle) * orbit) + depth * (math.sin(angle) * orbit * 0.92)
            )
            fade = min(1.0, smoothstep(0.0, 0.12, u) * smoothstep(0.0, 0.12, 1.0 - u))
            spiral_radii.append(spiral["radius"] * (0.42 + 0.58 * fade))
        s_verts, s_faces, s_colors = make_tube(
            spiral_centers,
            spiral_radii,
            color_fn,
            10,
            flatten=0.9,
            start_t=spiral["t0"],
            end_t=spiral["t1"],
        )
        offset = len(verts)
        verts.extend(s_verts)
        colors.extend(s_colors)
        for face in s_faces:
            faces.append(tuple(offset + index for index in face))
            mat_indices.append(0)

    flecks = spec.get("flecks", 0)
    if flecks:
        rng = random.Random(9217)
        for index in range(flecks):
            t = 0.14 + rng.random() * 0.68
            angle = rng.random() * math.pi * 2.0
            center, _tangent, side, depth = frame_at(t, spec)
            orbit = radius_at(t, spec) * (0.86 + rng.random() * 0.08)
            position = (
                center
                + side * (math.cos(angle) * orbit)
                + depth * (math.sin(angle) * orbit * 0.9)
            )
            append_icosphere(
                verts,
                faces,
                colors,
                mat_indices,
                position,
                0.014 + rng.random() * 0.018,
                1,
            )
    return verts, faces, colors, mat_indices


def set_input(bsdf, name, value):
    socket = bsdf.inputs.get(name)
    if socket is None:
        return
    try:
        socket.default_value = value
    except Exception:
        pass


def make_strand_material(spec):
    name = "CleaningFX_Mat_" + spec["name"]
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    tree.nodes.clear()
    output = tree.nodes.new("ShaderNodeOutputMaterial")
    bsdf = tree.nodes.new("ShaderNodeBsdfPrincipled")
    tree.links.new(bsdf.outputs["BSDF"], output.inputs["Surface"])

    attribute = tree.nodes.new("ShaderNodeAttribute")
    attribute.attribute_type = "GEOMETRY"
    attribute.attribute_name = "Col"

    texcoord = tree.nodes.new("ShaderNodeTexCoord")
    mottle_noise = tree.nodes.new("ShaderNodeTexNoise")
    mottle_noise.noise_dimensions = "3D"
    mottle_noise.inputs["Scale"].default_value = spec.get("bump_scale", 8.0) * 0.55
    mottle_noise.inputs["Detail"].default_value = 6.0
    mottle_noise.inputs["Roughness"].default_value = 0.68
    mottle_noise.inputs["Distortion"].default_value = 0.7
    mottle_ramp = tree.nodes.new("ShaderNodeValToRGB")
    mottle_ramp.color_ramp.elements[0].position = 0.32
    mottle_ramp.color_ramp.elements[0].color = (0.55, 0.55, 0.55, 1.0)
    mottle_ramp.color_ramp.elements[1].position = 0.72
    mottle_ramp.color_ramp.elements[1].color = (1.16, 1.16, 1.16, 1.0)
    tree.links.new(texcoord.outputs["Object"], mottle_noise.inputs["Vector"])
    tree.links.new(mottle_noise.outputs["Fac"], mottle_ramp.inputs["Fac"])

    multiply = tree.nodes.new("ShaderNodeMixRGB")
    multiply.blend_type = "MULTIPLY"
    multiply.inputs["Fac"].default_value = spec.get("mottle", 0.4)
    tree.links.new(attribute.outputs["Color"], multiply.inputs[1])
    tree.links.new(mottle_ramp.outputs["Color"], multiply.inputs[2])
    tree.links.new(multiply.outputs["Color"], bsdf.inputs["Base Color"])

    set_input(bsdf, "Roughness", spec.get("rough", 0.4))
    set_input(bsdf, "IOR", 1.42)
    set_input(bsdf, "Specular IOR Level", 0.52)
    set_input(bsdf, "Subsurface Weight", spec.get("sss", 0.2))
    set_input(bsdf, "Subsurface Radius", (1.0, 0.38, 0.2))
    set_input(bsdf, "Subsurface Scale", 0.075)
    set_input(bsdf, "Coat Weight", spec.get("coat", 0.3))
    set_input(bsdf, "Coat Roughness", spec.get("coat_rough", 0.16))
    set_input(bsdf, "Coat IOR", 1.46)
    set_input(bsdf, "Anisotropic", 0.35 if spec["name"] == "hair" else 0.0)

    noise = tree.nodes.new("ShaderNodeTexNoise")
    noise.noise_dimensions = "3D"
    noise.inputs["Scale"].default_value = spec.get("bump_scale", 8.0) * 2.1
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.7
    noise.inputs["Distortion"].default_value = 0.45
    bump = tree.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = spec.get("bump", 0.2)
    bump.inputs["Distance"].default_value = 0.085
    tree.links.new(texcoord.outputs["Object"], noise.inputs["Vector"])
    tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    tree.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def make_fleck_material():
    name = "CleaningFX_Mat_Fleck"
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        set_input(bsdf, "Base Color", (*hex_lin("#F7C65B"), 1.0))
        set_input(bsdf, "Metallic", 0.92)
        set_input(bsdf, "Roughness", 0.18)
    return mat


def make_backdrop_material():
    name = "CleaningFX_Mat_Backdrop"
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    tree.nodes.clear()
    output = tree.nodes.new("ShaderNodeOutputMaterial")
    bsdf = tree.nodes.new("ShaderNodeBsdfPrincipled")
    tree.links.new(bsdf.outputs["BSDF"], output.inputs["Surface"])
    noise = tree.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 2.2
    noise.inputs["Detail"].default_value = 4.0
    ramp = tree.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.3
    ramp.color_ramp.elements[0].color = (*hex_lin("#B98262"), 1.0)
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.elements[1].color = (*hex_lin("#D8A582"), 1.0)
    tree.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    tree.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    set_input(bsdf, "Roughness", 0.52)
    bump = tree.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.22
    bump.inputs["Distance"].default_value = 0.06
    tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    tree.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def add_area_light(scene, name, location, target, energy, color, size):
    data = bpy.data.lights.get(name) or bpy.data.lights.new(name, "AREA")
    data.type = "AREA"
    data.energy = energy
    data.color = color
    data.shape = "DISK"
    data.size = size
    obj = bpy.data.objects.get(name)
    if obj is None:
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
    obj.location = location
    direction = Vector(target) - Vector(location)
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return obj


def create_scene():
    scene = bpy.data.scenes.get("CleaningFX")
    if scene is None:
        scene = bpy.data.scenes.new("CleaningFX")
    bpy.context.window.scene = scene
    for obj in list(scene.collection.objects):
        bpy.data.objects.remove(obj, do_unlink=True)

    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 160
    scene.render.resolution_y = 640
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.render.image_settings.compression = 88
    scene.render.fps = 24
    if hasattr(scene, "eevee"):
        scene.eevee.taa_render_samples = 32
    try:
        scene.view_settings.view_transform = "Standard"
        scene.view_settings.look = "None"
        scene.view_settings.exposure = -0.05
        scene.view_settings.gamma = 1.0
    except Exception as error:
        print("view settings:", error)

    world = bpy.data.worlds.get("CleaningFX_World") or bpy.data.worlds.new("CleaningFX_World")
    world.use_nodes = True
    background = world.node_tree.nodes.get("Background")
    if background:
        background.inputs[0].default_value = (*hex_lin("#3D2C20"), 1.0)
        background.inputs[1].default_value = 0.34
    scene.world = world

    camera_data = bpy.data.cameras.new("CleaningFX_Camera")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = 4.95
    camera = bpy.data.objects.new("CleaningFX_Camera", camera_data)
    scene.collection.objects.link(camera)
    camera.location = (0.0, -8.0, 2.24)
    camera.rotation_euler = (math.pi / 2.0, 0.0, 0.0)
    scene.camera = camera

    add_area_light(
        scene,
        "CleaningFX_Key",
        (-2.1, -3.0, 4.1),
        (0.0, 0.0, 2.15),
        335.0,
        (1.0, 0.90, 0.78),
        2.3,
    )
    add_area_light(
        scene,
        "CleaningFX_Rim",
        (2.1, 1.45, 3.5),
        (0.0, 0.0, 2.35),
        505.0,
        (1.0, 0.93, 0.84),
        1.7,
    )
    add_area_light(
        scene,
        "CleaningFX_Fill",
        (1.6, -2.6, 0.9),
        (0.0, 0.0, 1.8),
        46.0,
        (0.78, 0.88, 1.0),
        3.0,
    )
    add_area_light(
        scene,
        "CleaningFX_Bounce",
        (0.0, -2.1, -0.2),
        (0.0, 0.0, 1.2),
        30.0,
        (1.0, 0.82, 0.68),
        2.0,
    )
    return scene, camera


def create_strand_object(scene, spec, name=None):
    verts, faces, colors, mat_indices = build_strand_mesh(spec)
    mesh = bpy.data.meshes.new((name or spec["name"]) + "_Mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    if spec.get("flecks"):
        mesh.polygons.foreach_set("material_index", mat_indices)
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    attribute = mesh.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="POINT")
    flat_colors = []
    for r, g, b in colors:
        flat_colors.extend((r, g, b, 1.0))
    attribute.data.foreach_set("color", flat_colors)
    try:
        mesh.color_attributes.active_color_index = 0
        mesh.color_attributes.render_color_index = 0
    except Exception:
        pass

    main_material = make_strand_material(spec)
    mesh.materials.append(main_material)
    if spec.get("flecks"):
        mesh.materials.append(make_fleck_material())

    obj = bpy.data.objects.new(name or ("Strand_" + spec["name"]), mesh)
    scene.collection.objects.link(obj)
    return obj


def render_strands(scene):
    rendered = []
    for spec in SPECS:
        obj = create_strand_object(scene, spec)
        path = os.path.join(OUT_DIR, "strand-" + spec["name"] + ".png")
        scene.render.filepath = path
        bpy.ops.render.render(write_still=True)
        size = os.path.getsize(path) if os.path.exists(path) else 0
        rendered.append((spec["name"], path, size))
        print("RENDERED", spec["name"], size)
        bpy.data.objects.remove(obj, do_unlink=True)
    return rendered


def render_lineup(scene, camera):
    scene.render.film_transparent = False
    scene.render.resolution_x = 1440
    scene.render.resolution_y = 720
    camera.data.ortho_scale = 7.2
    camera.location = (0.0, -10.0, 0.78)
    camera.rotation_euler = (math.pi / 2.0, 0.0, 0.0)

    backdrop_mesh = bpy.data.meshes.new("CleaningFX_BackdropMesh")
    backdrop_mesh.from_pydata(
        [(-6.0, 0.85, -2.0), (6.0, 0.85, -2.0), (6.0, 0.85, 4.2), (-6.0, 0.85, 4.2)],
        [],
        [(0, 1, 2, 3)],
    )
    backdrop_mesh.update()
    backdrop = bpy.data.objects.new("CleaningFX_Backdrop", backdrop_mesh)
    backdrop_mesh.materials.append(make_backdrop_material())
    scene.collection.objects.link(backdrop)

    lineup_objects = []
    count = len(SPECS)
    for index, spec in enumerate(SPECS):
        obj = create_strand_object(scene, spec, name="Lineup_" + spec["name"])
        obj.location = ((index - (count - 1) / 2.0) * 0.70, 0.0, -0.55)
        obj.scale = (0.58, 0.58, 0.62)
        obj.rotation_euler = (0.0, (index % 3 - 1) * 0.10, 0.0)
        lineup_objects.append(obj)

    path = os.path.join(PREVIEW_DIR, "strand-lineup.png")
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("LINEUP", path, os.path.getsize(path) if os.path.exists(path) else 0)

    for obj in lineup_objects:
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.objects.remove(backdrop, do_unlink=True)
    scene.render.film_transparent = True
    scene.render.resolution_x = 160
    scene.render.resolution_y = 640
    camera.data.ortho_scale = 4.95
    camera.location = (0.0, -8.0, 2.24)


def main():
    scene, camera = create_scene()
    rendered = render_strands(scene)
    render_lineup(scene, camera)
    blend_path = os.path.join(PREVIEW_DIR, "cleaning-fx.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print("SUMMARY", [(name, size) for name, _path, size in rendered])
    print("BLEND", blend_path)


main()
