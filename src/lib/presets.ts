export type PresetCategory = "机械" | "建筑" | "工业";

export interface ParamSpec {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface ModelPreset {
  id: string;
  name: string;
  category: PresetCategory;
  ops: string;
  summary: string;
  unit: "mm" | "m";
  code: string;
  params: ParamSpec[];
}

export const MODEL_PRESETS: ModelPreset[] = [
  {
    id: "nobita-house",
    name: "日式二层小屋",
    category: "建筑",
    ops: "extrude2d · cut · emissive",
    summary: "多部件建筑装配：坡屋顶、门廊雨棚、自发光障子窗与庭院围墙",
    unit: "m",
    params: [
      { key: "w", label: "主屋面宽", unit: "m", min: 5.2, max: 8.0, step: 0.2, defaultValue: 6.4 },
      { key: "d", label: "进深尺寸", unit: "m", min: 3.8, max: 5.8, step: 0.2, defaultValue: 4.6 },
      { key: "h1", label: "一层层高", unit: "m", min: 2.1, max: 3.0, step: 0.1, defaultValue: 2.5 },
      { key: "h2", label: "二层层高", unit: "m", min: 1.8, max: 2.8, step: 0.1, defaultValue: 2.2 },
    ],
    code: `units("m")
w = 6.4
d = 4.6
h1 = 2.5
h2 = 2.2
z1 = 0.35
z2 = z1 + h1

foundation = box(w + 0.5, d + 0.5, z1, z0=0)
  | bevel(top_rim, 0.04, segs=1)
  | mat("concrete", color=(0.72, 0.73, 0.75), metallic=0.0, roughness=0.86)

first_floor = box(w, d, h1, z0=z1)
  | cut(box(1.26, 0.42, 2.02), at=(-1.7, -d / 2, z1 + 1.01))
  | cut(box(1.76, 0.42, 1.16), at=(1.35, -d / 2, z1 + 1.32))
  | mat("plaster_wall", color=(0.95, 0.92, 0.86), metallic=0.0, roughness=0.80)

door = box(1.22, 0.10, 1.98, z0=z1)
  | move(-1.7, -d / 2 + 0.10, 0)
  | mat("cedar_wood", color=(0.56, 0.36, 0.20), metallic=0.0, roughness=0.62)

porch_roof = extrude2d([(0, 0), (1.05, 0), (1.05, 0.12), (0, 0.38)], -0.95, 0.95)
  | rot(90, 0, -90)
  | move(-1.7, -d / 2, z1 + 2.08)
  | mat("porch_slate", color=(0.24, 0.35, 0.50), metallic=0.12, roughness=0.52)

window_1 = box(1.72, 0.08, 1.12, z0=z1 + 0.76)
  | move(1.35, -d / 2 + 0.10, 0)
  | mat("shoji_glow_1", color=(0.98, 0.88, 0.64), emissive=(1.0, 0.80, 0.45), emissive_strength=1.4, roughness=0.30)

second_floor = box(w * 0.70, d * 0.88, h2, z0=z2)
  | move(0.96, 0.12, 0)
  | cut(box(1.56, 0.42, 1.08), at=(0.96, -d * 0.44 + 0.12, z2 + 1.14))
  | mat("upper_wall", color=(0.93, 0.90, 0.84), metallic=0.0, roughness=0.80)

window_2 = box(1.52, 0.08, 1.04, z0=z2 + 0.62)
  | move(0.96, -d * 0.44 + 0.22, 0)
  | mat("shoji_glow_2", color=(0.98, 0.88, 0.64), emissive=(1.0, 0.80, 0.45), emissive_strength=1.4, roughness=0.30)

main_roof = extrude2d([(-d * 0.55, 0), (d * 0.55, 0), (0, 1.55)], -(w * 0.40), w * 0.40)
  | rot(90, 0, 90)
  | move(0.96, 0.12, z2 + h2)
  | mat("gable_roof", color=(0.22, 0.33, 0.48), metallic=0.14, roughness=0.50)

lower_roof = extrude2d([(-0.35, 0), (w * 0.30, 0), (w * 0.30, 0.72), (-0.35, 0.14)], -d / 2 - 0.18, d / 2 + 0.18)
  | rot(90, 0, 0)
  | move(-w / 2, 0, z2)
  | mat("side_roof", color=(0.24, 0.35, 0.50), metallic=0.14, roughness=0.50)

balcony = box(1.88, 0.52, 0.10, z0=z2)
  | move(0.96, -d * 0.44 + 0.12 - 0.26, 0)
  | mat("balcony_deck", color=(0.52, 0.35, 0.21), roughness=0.68)

balcony_rail = box(1.88, 0.08, 0.48, z0=z2 + 0.10)
  | move(0.96, -d * 0.44 + 0.12 - 0.48, 0)
  | mat("balcony_rail", color=(0.48, 0.32, 0.18), roughness=0.68)

fence_left = box(1.35, 0.16, 0.90, z0=0)
  | move(-3.18, -d / 2 - 1.25, 0)
  | mat("garden_wall_l", color=(0.80, 0.76, 0.70), roughness=0.88)

fence_right = box(4.75, 0.16, 0.90, z0=0)
  | move(1.48, -d / 2 - 1.25, 0)
  | mat("garden_wall_r", color=(0.80, 0.76, 0.70), roughness=0.88)

pillar_l = box(0.24, 0.24, 1.08, z0=0)
  | move(-2.38, -d / 2 - 1.25, 0)
  | mat("gate_pillar_l", color=(0.66, 0.62, 0.58), roughness=0.85)

pillar_r = box(0.24, 0.24, 1.08, z0=0)
  | move(-1.02, -d / 2 - 1.25, 0)
  | mat("gate_pillar_r", color=(0.66, 0.62, 0.58), roughness=0.85)`,
  },
  {
    id: "spur-gears",
    name: "啮合正齿轮组",
    category: "机械",
    ops: "gear · radial · cut",
    summary: "渐开线齿轮、环形减重孔与中心距自动啮合计算",
    unit: "mm",
    params: [
      { key: "m", label: "模数 m", unit: "mm", min: 1.5, max: 3.0, step: 0.25, defaultValue: 2.0 },
      { key: "z1", label: "小齿轮齿数", unit: "齿", min: 10, max: 18, step: 1, defaultValue: 12 },
      { key: "z2", label: "大齿轮齿数", unit: "齿", min: 18, max: 32, step: 2, defaultValue: 24 },
      { key: "h", label: "齿宽厚度", unit: "mm", min: 4.0, max: 16.0, step: 1.0, defaultValue: 8.0 },
    ],
    code: `units("mm")
m = 2.0
z1 = 12
z2 = 24
h = 8.0
cd = m * (z1 + z2) / 2

def ring(n, r, z=0) = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n), z) for i in range(n)]

_hole = cyl(m * 1.25, h + 4)
pinion = gear(z1, module=m, h=h, bore=m * 1.6, z0=0)
  | mat("steel", color=(0.62, 0.69, 0.78), metallic=0.88, roughness=0.25)
wheel = gear(z2, module=m, h=h, bore=m * 2.1, z0=0)
  | cut(_hole, at=ring(6, m * z2 * 0.28, h / 2))
  | rot(0, 0, 180 / z2)
  | move(cd, 0, 0)
  | mat("brass", color=(0.82, 0.66, 0.28), metallic=0.86, roughness=0.28)
clearance(pinion, wheel)`,
  },
  {
    id: "beveled-enclosure",
    name: "倒角抽壳机箱",
    category: "工业",
    ops: "bevel · shell · array",
    summary: "外轮廓竖向倒角、空腔抽壳、阵列散热槽与内嵌黄铜螺柱",
    unit: "mm",
    params: [
      { key: "w", label: "机箱宽度", unit: "mm", min: 76, max: 120, step: 4, defaultValue: 92 },
      { key: "d", label: "机箱深度", unit: "mm", min: 52, max: 84, step: 4, defaultValue: 62 },
      { key: "h", label: "机箱高度", unit: "mm", min: 20, max: 44, step: 2, defaultValue: 28 },
      { key: "wall", label: "壳体壁厚", unit: "mm", min: 2.0, max: 5.0, step: 0.4, defaultValue: 3.2 },
    ],
    code: `units("mm")
w = 92
d = 62
h = 28
wall = 3.2
r_fillet = 6.0

_vent = box(2.4, 14, h * 0.36)
enclosure = box(w, d, h, z0=0)
  | bevel(vertical, r_fillet, segs=4)
  | shell(wall, open_top=true)
  | cut(_vent, at=[(-24 + i * 6, -d / 2, h * 0.58) for i in range(9)])
  | mat("anodized_teal", color=(0.14, 0.52, 0.58), metallic=0.72, roughness=0.34)

_boss = pipe(4.6, 2.0, h * 0.45, segs=24, z0=wall)
bx = w / 2 - 12
by = d / 2 - 12
boss_fl = _boss | move(-bx, -by, 0) | mat("brass_1", color=(0.80, 0.64, 0.28), metallic=0.86, roughness=0.28)
boss_fr = _boss | move(bx, -by, 0) | mat("brass_2", color=(0.80, 0.64, 0.28), metallic=0.86, roughness=0.28)
boss_bl = _boss | move(-bx, by, 0) | mat("brass_3", color=(0.80, 0.64, 0.28), metallic=0.86, roughness=0.28)
boss_br = _boss | move(bx, by, 0) | mat("brass_4", color=(0.80, 0.64, 0.28), metallic=0.86, roughness=0.28)`,
  },
  {
    id: "hex-bolt",
    name: "螺旋螺纹六角螺栓",
    category: "机械",
    ops: "cyl(6) · thread · align_z0",
    summary: "六角法兰头倒角与水密螺旋外螺纹布尔合并",
    unit: "mm",
    params: [
      { key: "head_r", label: "螺头半径", unit: "mm", min: 8.5, max: 14.0, step: 0.5, defaultValue: 10.5 },
      { key: "head_h", label: "螺头高度", unit: "mm", min: 4.5, max: 9.5, step: 0.5, defaultValue: 6.5 },
      { key: "pitch", label: "螺距", unit: "mm", min: 1.6, max: 3.2, step: 0.2, defaultValue: 2.4 },
      { key: "turns", label: "螺纹圈数", unit: "圈", min: 4, max: 12, step: 1, defaultValue: 7 },
    ],
    code: `units("mm")
head_r = 10.5
head_h = 6.5
pitch = 2.4
turns = 7

_head = cyl(head_r, head_h, segs=6, z0=0) | bevel(top_rim, 0.9, segs=2)
_shank = thread(4.6, 6.0, pitch, turns) | align_z0(head_h - 0.3)
bolt = _head | add(_shank)
  | mat("titanium", color=(0.74, 0.78, 0.84), metallic=0.92, roughness=0.22)`,
  },
  {
    id: "steel-flange",
    name: "拉丝钢五孔法兰",
    category: "机械",
    ops: "box · cut · section",
    summary: "单次批量布尔钻孔与中平面截面面积查询",
    unit: "mm",
    params: [
      { key: "w", label: "法兰长度", unit: "mm", min: 96, max: 150, step: 6, defaultValue: 120 },
      { key: "d", label: "法兰宽度", unit: "mm", min: 52, max: 88, step: 4, defaultValue: 68 },
      { key: "t", label: "板材厚度", unit: "mm", min: 6, max: 22, step: 2, defaultValue: 12 },
      { key: "r_center", label: "中心孔径", unit: "mm", min: 10, max: 22, step: 2, defaultValue: 16 },
    ],
    code: `units("mm")
w = 120
d = 68
t = 12
r_center = 16
r_bolt = 6.5
dx = w * 0.35
dy = d * 0.26

flange = box(w, d, t, z0=0)
  | bevel(vertical, 6, segs=3)
  | cut(cyl(r_center, t + 10, segs=48), at=(0, 0, t / 2))
  | cut(cyl(r_bolt, t + 10, segs=24), at=[(-dx, -dy, t / 2), (-dx, dy, t / 2), (dx, -dy, t / 2), (dx, dy, t / 2)])
  | mat("brushed_steel", color=(0.58, 0.68, 0.80), metallic=0.90, roughness=0.24)
section(flange, t / 2)`,
  },
  {
    id: "twisted-vessel",
    name: "扭曲渐缩花瓶",
    category: "工业",
    ops: "loft · twist · taper · unwrap",
    summary: "多截面放样、轴向扭曲与渐缩变形、抽壳及 LSCM UV 展开",
    unit: "mm",
    params: [
      { key: "twist_deg", label: "扭转角度", unit: "°", min: 0, max: 150, step: 6, defaultValue: 72 },
      { key: "taper_k", label: "顶部渐缩", unit: "×", min: 0.55, max: 1.15, step: 0.05, defaultValue: 0.76 },
      { key: "h", label: "器物高度", unit: "mm", min: 68, max: 132, step: 4, defaultValue: 96 },
    ],
    code: `units("mm")
twist_deg = 72
taper_k = 0.76
h = 96

def poly(n, r) = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n)) for i in range(n)]

vessel = loft([
  (0, poly(10, 22)),
  (h * 0.35, poly(10, 32)),
  (h * 0.75, poly(10, 25)),
  (h, poly(10, 29))
])
  | deform("twist", axis=z, angle=twist_deg, subdivs=5)
  | deform("taper", axis=z, factor=taper_k, subdivs=2)
  | shell(3.2, open_top=true)
  | unwrap(angle=45)
  | mat("glazed_cobalt", color=(0.20, 0.38, 0.68), metallic=0.18, roughness=0.28)`,
  },
  {
    id: "ceramic-mug",
    name: "曲面把手陶瓷杯",
    category: "工业",
    ops: "cyl · shell · arc_tube",
    summary: "薄壁旋转杯身与曲线扫描环形手柄无缝合并",
    unit: "mm",
    params: [
      { key: "r_cup", label: "杯身半径", unit: "mm", min: 30, max: 48, step: 2, defaultValue: 38 },
      { key: "h_cup", label: "杯身高度", unit: "mm", min: 68, max: 112, step: 4, defaultValue: 88 },
      { key: "wall", label: "杯壁厚度", unit: "mm", min: 3.0, max: 7.0, step: 0.4, defaultValue: 4.8 },
    ],
    code: `units("mm")
r_cup = 38
h_cup = 88
wall = 4.8

_body = cyl(r_cup, h_cup, segs=40, z0=0) | shell(wall, open_top=true)
_handle = arc_tube(center=(r_cup - 2, 0, h_cup * 0.5), rx=21, rz=24, start=-82, end=82, r=5.2)
mug = _body | add(_handle)
  | mat("terracotta", color=(0.72, 0.36, 0.24), metallic=0.0, roughness=0.72)`,
  },
];

export interface MaterialSwatch {
  id: string;
  label: string;
  rgb: [number, number, number];
  metallic: number;
  roughness: number;
  hex: string;
}

export const MATERIAL_SWATCHES: MaterialSwatch[] = [
  { id: "steel", label: "拉丝精钢", rgb: [0.60, 0.68, 0.78], metallic: 0.9, roughness: 0.24, hex: "#99adc7" },
  { id: "brass", label: "精密黄铜", rgb: [0.82, 0.66, 0.28], metallic: 0.88, roughness: 0.28, hex: "#d1a847" },
  { id: "teal", label: "阳极青铝", rgb: [0.14, 0.52, 0.58], metallic: 0.72, roughness: 0.34, hex: "#248594" },
  { id: "cobalt", label: "釉面钴蓝", rgb: [0.20, 0.38, 0.68], metallic: 0.18, roughness: 0.28, hex: "#3361ad" },
  { id: "terracotta", label: "赤陶哑釉", rgb: [0.72, 0.36, 0.24], metallic: 0.0, roughness: 0.74, hex: "#b85c3d" },
  { id: "obsidian", label: "深墨磨砂", rgb: [0.16, 0.19, 0.24], metallic: 0.35, roughness: 0.52, hex: "#29303d" },
];

export const PIPE_SNIPPETS: { label: string; snippet: string }[] = [
  { label: "+ bevel", snippet: "\n  | bevel(vertical, 2.0, segs=2)" },
  { label: "+ shell", snippet: "\n  | shell(2.5, open_top=true)" },
  { label: "+ cut 钻孔", snippet: "\n  | cut(cyl(5, 40), at=(0, 0, 10))" },
  { label: "+ twist", snippet: '\n  | deform("twist", axis=z, angle=45, subdivs=4)' },
  { label: "+ decimate", snippet: "\n  | decimate(0.6)" },
  { label: "+ unwrap", snippet: "\n  | unwrap(angle=45)" },
];

export function readScalarParam(code: string, key: string, fallback: number): number {
  const re = new RegExp(`^\\s*${key}\\s*=\\s*(-?\\d+(?:\\.\\d+)?)`, "m");
  const match = code.match(re);
  if (!match) return fallback;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function updateScalarParam(code: string, key: string, value: number): string {
  const formatted = Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
  const re = new RegExp(`(^\\s*${key}\\s*=\\s*)(-?\\d+(?:\\.\\d+)?)`, "m");
  if (re.test(code)) {
    return code.replace(re, `$1${formatted}`);
  }
  return `${key} = ${formatted}\n${code}`;
}

export function patchFirstMaterial(
  code: string,
  rgb: [number, number, number],
  metallic: number,
  roughness: number
): string {
  const colorTuple = `(${rgb[0].toFixed(2)}, ${rgb[1].toFixed(2)}, ${rgb[2].toFixed(2)})`;
  const matRegex = /mat\(\s*"([^"]+)"[^)]*\)/;
  if (matRegex.test(code)) {
    return code.replace(
      matRegex,
      `mat("$1", color=${colorTuple}, metallic=${metallic.toFixed(2)}, roughness=${roughness.toFixed(2)})`
    );
  }
  return `${code}\n  | mat("custom", color=${colorTuple}, metallic=${metallic.toFixed(2)}, roughness=${roughness.toFixed(2)})`;
}
