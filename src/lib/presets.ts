export type PresetCategory = "简历" | "机械" | "建筑" | "工业";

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
    id: "lowkii-act1-dualtrack",
    name: "Act1 · 双轨演进雕塑",
    category: "简历",
    ops: "helix · louver · ring",
    summary: "适配 lowkii.exonflow.com 首屏（SYSTEMS BUILT TO Ship）：黑曜石生产轨 × 红铜标准轨 × 18 片暖石翼肋 × 香槟黄铜边界环",
    unit: "m",
    params: [
      { key: "twist_deg", label: "双轨盘旋角", unit: "°", min: 135, max: 315, step: 15, defaultValue: 225 },
      { key: "tilt_deg", label: "雕塑斜倾角", unit: "°", min: 0, max: 32, step: 2, defaultValue: 16 },
      { key: "r_helix", label: "双轨半径", unit: "m", min: 0.54, max: 0.88, step: 0.04, defaultValue: 0.68 },
    ],
    code: `units("m")
h_span = 2.50
r_helix = 0.68
twist_deg = 225
tilt_deg = 16
n_louvers = 18

def helix_path(phase, r, n) = [
  (
    r * (1.0 - 0.24 * sin(pi * i / n)) * cos(phase + (twist_deg * pi / 180) * i / n),
    r * (1.0 - 0.24 * sin(pi * i / n)) * sin(phase + (twist_deg * pi / 180) * i / n),
    (i / n - 0.5) * h_span
  )
  for i in range(n + 1)
]

rail_prof = [(0.044 * cos(2 * pi * i / 12), 0.044 * sin(2 * pi * i / 12)) for i in range(12)]
copper_prof = [(0.034 * cos(2 * pi * i / 12), 0.034 * sin(2 * pi * i / 12)) for i in range(12)]

# 黑曜石生产落地轨（一线写进生产）
track_prod = sweep(rail_prof, helix_path(0, r_helix, 64), twist=0, closed=false)
  | smooth(angle=55)
  | rot(tilt_deg, -10, 0)
  | mat("lowkii_obsidian_rail", color=(0.12, 0.11, 0.10), metallic=0.88, roughness=0.20)

# 拉丝红铜标准沉淀轨（单客解法沉淀为团队标准）
track_std = sweep(copper_prof, helix_path(pi, r_helix, 64), twist=0, closed=false)
  | smooth(angle=55)
  | rot(tilt_deg, -10, 0)
  | mat("lowkii_copper_rail", color=(0.86, 0.44, 0.24), metallic=0.95, roughness=0.15, emissive=(0.78, 0.32, 0.12), emissive_strength=0.24)

# 18 片渐扭暖石灰石工程翼肋（腰线双红铜核心交付枢纽）
def louver(k) = (
  box(2 * r_helix * (1.0 - 0.24 * sin(pi * (k + 0.5) / n_louvers)) - 0.12, 0.16, 0.034)
    | bevel(vertical, 0.028, segs=2)
    | rot(0, 0, twist_deg * (k + 0.5) / n_louvers)
    | move(0, 0, ((k + 0.5) / n_louvers - 0.5) * h_span)
    | rot(tilt_deg, -10, 0)
)

l00 = louver(0)  | mat("lk_lv_00", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l01 = louver(1)  | mat("lk_lv_01", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l02 = louver(2)  | mat("lk_lv_02", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l03 = louver(3)  | mat("lk_lv_03", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l04 = louver(4)  | mat("lk_lv_04", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l05 = louver(5)  | mat("lk_lv_05", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l06 = louver(6)  | mat("lk_lv_06", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l07 = louver(7)  | mat("lk_lv_07", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l08 = louver(8)  | mat("lk_lv_08", color=(0.86, 0.44, 0.24), metallic=0.92, roughness=0.18)
l09 = louver(9)  | mat("lk_lv_09", color=(0.86, 0.44, 0.24), metallic=0.92, roughness=0.18)
l10 = louver(10) | mat("lk_lv_10", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l11 = louver(11) | mat("lk_lv_11", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l12 = louver(12) | mat("lk_lv_12", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l13 = louver(13) | mat("lk_lv_13", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l14 = louver(14) | mat("lk_lv_14", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l15 = louver(15) | mat("lk_lv_15", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l16 = louver(16) | mat("lk_lv_16", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)
l17 = louver(17) | mat("lk_lv_17", color=(0.90, 0.87, 0.82), metallic=0.14, roughness=0.34)

# 香槟黄铜精密边界基准环（对应 #DFB27C 站内主题金）
datum_ring = pipe(1.38, 1.32, 0.044, segs=72)
  | bevel(outer_rim, 0.01, segs=1)
  | rot(-32, 24, 0)
  | mat("lowkii_champagne_ring", color=(0.87, 0.70, 0.49), metallic=0.94, roughness=0.18)`,
  },
  {
    id: "lowkii-act4b-smartnib",
    name: "Act4B · 知墨三层五轨",
    category: "简历",
    ops: "5-bus · glass · 3-sites",
    summary: "适配 Act 4B（三层承重，共用五大底座）：L1 精准 5 条底座铜总线（含笔尖数据中脊）× L2 蓝灰多租户玻璃窗 × L3 三端独立芯片晶粒",
    unit: "m",
    params: [
      { key: "gap", label: "三层悬浮间距", unit: "m", min: 0.24, max: 0.92, step: 0.04, defaultValue: 0.48 },
      { key: "w", label: "晶圆边长", unit: "m", min: 2.20, max: 3.00, step: 0.08, defaultValue: 2.64 },
    ],
    code: `units("m")
gap = 0.48
w = 2.64
h = 0.090

# L1 五大共享底座（用户·支付·笔尖数据·SSO·创作网关）：深墨黑曜石精准铣出 5 条总线凹槽
l1_bedrock = box(w, w, h, z0=0)
  | bevel(vertical, 0.34, segs=6)
  | bevel(top_rim, 0.018, segs=2)
  | cut(box(0.20, 1.78, 0.056), at=[(-0.76 + i * 0.38, 0, h - 0.024) for i in range(5)])
  | mat("sn_l1_obsidian", color=(0.10, 0.11, 0.14), metallic=0.80, roughness=0.22)

# 5 条独立命名的共享底座总线（bus_data 为第 5 站「笔尖数据」独立站兼中台）
bus_user    = box(0.14, 1.70, 0.040, z0=h - 0.048) | bevel(top_rim, 0.010, segs=2) | move(-0.76, 0, 0) | mat("bus_1", color=(0.86, 0.45, 0.25), metallic=0.92, roughness=0.18)
bus_pay     = box(0.14, 1.70, 0.040, z0=h - 0.048) | bevel(top_rim, 0.010, segs=2) | move(-0.38, 0, 0) | mat("bus_2", color=(0.86, 0.45, 0.25), metallic=0.92, roughness=0.18)
bus_data    = box(0.15, 1.74, 0.052, z0=h - 0.048) | bevel(top_rim, 0.012, segs=2) | move( 0.00, 0, 0) | mat("bus_3_core", color=(0.92, 0.52, 0.28), metallic=0.95, roughness=0.14, emissive=(0.80, 0.34, 0.12), emissive_strength=0.24)
bus_sso     = box(0.14, 1.70, 0.040, z0=h - 0.048) | bevel(top_rim, 0.010, segs=2) | move( 0.38, 0, 0) | mat("bus_4", color=(0.86, 0.45, 0.25), metallic=0.92, roughness=0.18)
bus_gateway = box(0.14, 1.70, 0.040, z0=h - 0.048) | bevel(top_rim, 0.010, segs=2) | move( 0.76, 0, 0) | mat("bus_5", color=(0.86, 0.45, 0.25), metallic=0.92, roughness=0.18)

# L2 应用商城·多租户中心（aiawaken.com）：超薄冰蓝磨砂玻璃 + businessId 黄铜隔离视窗
z2 = h + gap
l2_tenant = box(w * 0.94, w * 0.94, h * 0.80, z0=z2)
  | bevel(vertical, 0.30, segs=6)
  | bevel(top_rim, 0.015, segs=2)
  | cut(box(1.04, 1.04, 0.24) | bevel(vertical, 0.18, segs=4), at=(0, 0, z2 + h * 0.40))
  | mat("sn_l2_glass", color=(0.64, 0.75, 0.87), metallic=0.08, roughness=0.14, alpha=0.48, transmission=0.56, ior=1.46)

l2_portal_bezel = box(1.02, 1.02, h * 0.92, z0=z2 - 0.005)
  | bevel(vertical, 0.18, segs=4)
  | cut(box(0.90, 0.90, 0.26) | bevel(vertical, 0.14, segs=4), at=(0, 0, z2 + h * 0.40))
  | mat("sn_l2_brass", color=(0.87, 0.70, 0.49), metallic=0.92, roughness=0.18)

# L3 前台三端（智能笔尖 · 超级图图 · 觉醒学院）：暖白陶瓷晶圆 + 3 枚差异化独立站晶粒
z3 = (h + gap) * 2
l3_deck = box(w * 0.88, w * 0.88, h * 0.84, z0=z3)
  | bevel(vertical, 0.28, segs=6)
  | bevel(top_rim, 0.016, segs=2)
  | mat("sn_l3_ceramic", color=(0.94, 0.92, 0.89), metallic=0.05, roughness=0.30)

# 智能笔尖（主营收 20W+/月：赤陶红铜凹槽晶粒）
site_nib = box(0.92, 0.64, 0.058, z0=z3 + h * 0.84)
  | bevel(vertical, 0.09, segs=3)
  | bevel(top_rim, 0.012, segs=2)
  | cut(box(0.56, 0.08, 0.032), at=(0, 0, z3 + h * 0.84 + 0.052))
  | move(-0.34, -0.34, 0)
  | mat("sn_site_nib", color=(0.82, 0.36, 0.20), metallic=0.76, roughness=0.24)

# 超级图图（AI 作图：深墨光学圆孔晶粒）
site_tutu = box(0.68, 0.64, 0.052, z0=z3 + h * 0.84)
  | bevel(vertical, 0.09, segs=3)
  | bevel(top_rim, 0.012, segs=2)
  | cut(cyl(0.15, 0.06, segs=28), at=(0, 0, z3 + h * 0.84 + 0.044))
  | move(0.52, -0.34, 0)
  | mat("sn_site_tutu", color=(0.14, 0.18, 0.25), metallic=0.74, roughness=0.24)

# 觉醒学院（学习中心：暖石灰长条晶粒）
site_academy = box(1.52, 0.44, 0.044, z0=z3 + h * 0.84)
  | bevel(vertical, 0.08, segs=3)
  | bevel(top_rim, 0.010, segs=2)
  | move(0.06, 0.46, 0)
  | mat("sn_site_academy", color=(0.80, 0.77, 0.72), metallic=0.14, roughness=0.34)`,
  },
  {
    id: "lowkii-act5a-octacore",
    name: "Act5A · 八轨直纹核阵",
    category: "简历",
    ops: "8+8 ruled · loft core",
    summary: "适配 Act 5A（Go DDD 8 服务集群 & 8 大核心工程能力转轮）：8 根亮银业务服务杆 + 8 根暗钛链路杆编织沙漏，束腰悬停八棱红铜调度核",
    unit: "m",
    params: [
      { key: "twist_deg", label: "八轨交织扭角", unit: "°", min: 56, max: 144, step: 8, defaultValue: 112 },
      { key: "h_tot", label: "核阵高度", unit: "m", min: 1.80, max: 3.00, step: 0.10, defaultValue: 2.40 },
    ],
    code: `units("m")
r_ring = 0.94
h_tot = 2.40
twist_deg = 112
twist_rad = twist_deg * pi / 180
n_srv = 8

# 上下深墨黑曜石协议边界环
ring_bot = pipe(r_ring + 0.045, r_ring - 0.14, 0.072, segs=64, z0=-h_tot / 2)
  | bevel(outer_rim, 0.016, segs=2)
  | mat("octa_ring_bot", color=(0.12, 0.13, 0.15), metallic=0.90, roughness=0.18)

ring_top = pipe(r_ring + 0.045, r_ring - 0.14, 0.072, segs=64, z0=h_tot / 2 - 0.072)
  | bevel(outer_rim, 0.016, segs=2)
  | mat("octa_ring_top", color=(0.12, 0.13, 0.15), metallic=0.90, roughness=0.18)

# 精准 8 根顺时针亮银钛杆（Go DDD 8 服务 / 8 项核心能力）+ 8 根逆时针暗钛回流链路
def srv_cw(k) = tube([
  (r_ring * cos(2 * pi * k / n_srv), r_ring * sin(2 * pi * k / n_srv), -h_tot / 2 + 0.10),
  (r_ring * cos(2 * pi * k / n_srv + twist_rad), r_ring * sin(2 * pi * k / n_srv + twist_rad), h_tot / 2 - 0.10)
], r=0.028)

def srv_ccw(k) = tube([
  ((r_ring - 0.10) * cos(2 * pi * k / n_srv), (r_ring - 0.10) * sin(2 * pi * k / n_srv), -h_tot / 2 + 0.10),
  ((r_ring - 0.10) * cos(2 * pi * k / n_srv - twist_rad), (r_ring - 0.10) * sin(2 * pi * k / n_srv - twist_rad), h_tot / 2 - 0.10)
], r=0.022)

s0 = srv_cw(0) | mat("srv_0", color=(0.82, 0.84, 0.88), metallic=0.93, roughness=0.16)
s1 = srv_cw(1) | mat("srv_1", color=(0.82, 0.84, 0.88), metallic=0.93, roughness=0.16)
s2 = srv_cw(2) | mat("srv_2", color=(0.82, 0.84, 0.88), metallic=0.93, roughness=0.16)
s3 = srv_cw(3) | mat("srv_3", color=(0.82, 0.84, 0.88), metallic=0.93, roughness=0.16)
s4 = srv_cw(4) | mat("srv_4", color=(0.82, 0.84, 0.88), metallic=0.93, roughness=0.16)
s5 = srv_cw(5) | mat("srv_5", color=(0.82, 0.84, 0.88), metallic=0.93, roughness=0.16)
s6 = srv_cw(6) | mat("srv_6", color=(0.82, 0.84, 0.88), metallic=0.93, roughness=0.16)
s7 = srv_cw(7) | mat("srv_7", color=(0.92, 0.50, 0.28), metallic=0.95, roughness=0.14)

b0 = srv_ccw(0) | mat("bus_0", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
b1 = srv_ccw(1) | mat("bus_1", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
b2 = srv_ccw(2) | mat("bus_2", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
b3 = srv_ccw(3) | mat("bus_3", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
b4 = srv_ccw(4) | mat("bus_4", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
b5 = srv_ccw(5) | mat("bus_5", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
b6 = srv_ccw(6) | mat("bus_6", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
b7 = srv_ccw(7) | mat("bus_7", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)

# 中央八棱红铜调度核心（Consul / Gateway 统一调度枢纽）与束腰光环
def oct2d(r) = [(r * cos(2 * pi * i / 8), r * sin(2 * pi * i / 8)) for i in range(8)]
gateway_core = loft([
  (-0.34, oct2d(0.06)),
  (-0.14, oct2d(0.24)),
  ( 0.00, oct2d(0.28)),
  ( 0.14, oct2d(0.24)),
  ( 0.34, oct2d(0.06))
])
  | mat("gateway_copper_core", color=(0.92, 0.50, 0.28), metallic=0.95, roughness=0.14, emissive=(0.84, 0.34, 0.12), emissive_strength=0.34)

waist_r = (r_ring - 0.10) * cos(twist_rad / 2) - 0.08
waist_halo = pipe(waist_r, waist_r - 0.048, 0.048, segs=64, z0=-0.024)
  | bevel(outer_rim, 0.010, segs=1)
  | mat("gateway_waist_halo", color=(0.87, 0.70, 0.49), metallic=0.94, roughness=0.18)`,
  },
  {
    id: "lowkii-act2-triad",
    name: "Act2 · 边界三碑雕塑",
    category: "简历",
    ops: "triad · grooves · frame",
    summary: "适配 Act 2（三块核心实绩 × 在权限、成本与运维边界内）：三座微槽玄武岩/石灰石方碑立于暗台，外环一道悬空拉丝红铜秩序边界框",
    unit: "m",
    params: [
      { key: "frame_tilt", label: "红铜边界框倾角", unit: "°", min: -24, max: 28, step: 2, defaultValue: 14 },
    ],
    code: `units("m")
frame_tilt = 14

# 三座错落耸立的微倒角水平刻槽方碑（01 FDE 团队 / 02 标杆客户主碑 / 03 全栈自研）
pillar_01 = box(0.46, 0.46, 1.38, z0=0)
  | bevel(all, 0.026, segs=2)
  | cut(box(0.52, 0.05, 0.020), at=[(0, -0.23, 0.36 + i * 0.22) for i in range(4)])
  | cut(box(0.52, 0.05, 0.020), at=[(0,  0.23, 0.36 + i * 0.22) for i in range(4)])
  | move(-0.78, 0.22, 0)
  | mat("pillar_fde", color=(0.15, 0.14, 0.13), metallic=0.74, roughness=0.24)

pillar_02 = box(0.54, 0.54, 2.24, z0=0)
  | bevel(all, 0.028, segs=2)
  | cut(box(0.60, 0.055, 0.022), at=[(0, -0.27, 0.42 + i * 0.26) for i in range(6)])
  | cut(box(0.60, 0.055, 0.022), at=[(0,  0.27, 0.42 + i * 0.26) for i in range(6)])
  | move(0.02, -0.10, 0)
  | mat("pillar_clients", color=(0.88, 0.85, 0.80), metallic=0.12, roughness=0.38)

pillar_02_crown = box(0.42, 0.42, 0.048, z0=2.24)
  | bevel(top_rim, 0.012, segs=2)
  | move(0.02, -0.10, 0)
  | mat("pillar_crown_copper", color=(0.90, 0.48, 0.26), metallic=0.95, roughness=0.14, emissive=(0.82, 0.34, 0.12), emissive_strength=0.28)

pillar_03 = box(0.48, 0.48, 1.76, z0=0)
  | bevel(all, 0.026, segs=2)
  | cut(box(0.54, 0.05, 0.020), at=[(0, -0.24, 0.38 + i * 0.24) for i in range(5)])
  | cut(box(0.54, 0.05, 0.020), at=[(0,  0.24, 0.38 + i * 0.24) for i in range(5)])
  | move(0.80, 0.18, 0)
  | mat("pillar_builder", color=(0.22, 0.21, 0.20), metallic=0.78, roughness=0.22)

plinth = box(2.58, 1.54, 0.10, z0=-0.10)
  | bevel(vertical, 0.12, segs=3)
  | bevel(top_rim, 0.02, segs=2)
  | mat("triad_plinth", color=(0.10, 0.10, 0.11), metallic=0.84, roughness=0.14)

# 悬空环绕三碑的拉丝红铜秩序边界框（权限 · 成本 · 运维红线）
boundary_frame = box(2.42, 1.38, 0.064)
  | bevel(vertical, 0.10, segs=3)
  | cut(box(2.26, 1.22, 0.16) | bevel(vertical, 0.06, segs=3))
  | rot(frame_tilt, -8, 0)
  | move(0, 0.04, 1.18)
  | mat("boundary_copper_frame", color=(0.90, 0.48, 0.26), metallic=0.95, roughness=0.15, emissive=(0.76, 0.32, 0.12), emissive_strength=0.22)`,
  },
  {
    id: "spiral-stairwell",
    name: "黄金涡旋悬梯",
    category: "简历",
    ops: "sweep · spiral · treads",
    summary: "双螺旋翼肋塔的建筑诗学升级：无中柱 26 级悬臂暖石踏步，外裹黑曜石连续流线护壁，内嵌红铜斐波那契扶手（俯视呈完美涡旋天井）",
    unit: "m",
    params: [
      { key: "turns_deg", label: "螺旋盘升角度", unit: "°", min: 210, max: 420, step: 15, defaultValue: 320 },
      { key: "h_tot", label: "悬梯总高", unit: "m", min: 1.80, max: 3.30, step: 0.15, defaultValue: 2.65 },
      { key: "r_outer", label: "外环半径", unit: "m", min: 1.12, max: 1.48, step: 0.04, defaultValue: 1.28 },
    ],
    code: `units("m")
n_steps = 26
h_tot = 2.65
turns_deg = 320
r_inner = 0.36
r_outer = 1.28

# 连续扭转的哑光黑曜石外护壁带
outer_path = [
  (
    (r_outer - 0.14 * i / 72) * cos((turns_deg * pi / 180) * i / 72),
    (r_outer - 0.14 * i / 72) * sin((turns_deg * pi / 180) * i / 72),
    (i / 72 - 0.5) * h_tot + 0.18
  )
  for i in range(73)
]
wall_prof = [(-0.022, -0.22), (0.022, -0.22), (0.022, 0.22), (-0.022, 0.22)]
balustrade = sweep(wall_prof, outer_path, scale_end=0.92, twist=0, closed=false)
  | smooth(angle=45)
  | mat("obsidian_balustrade", color=(0.13, 0.14, 0.16), metallic=0.84, roughness=0.22)

# 内缘拉丝红铜斐波那契引光扶手
inner_path = [
  (
    (r_inner - 0.04 * i / 72) * cos((turns_deg * pi / 180) * i / 72),
    (r_inner - 0.04 * i / 72) * sin((turns_deg * pi / 180) * i / 72),
    (i / 72 - 0.5) * h_tot + 0.26
  )
  for i in range(73)
]
rail_prof = [(0.022 * cos(2 * pi * i / 12), 0.022 * sin(2 * pi * i / 12)) for i in range(12)]
copper_rail = sweep(rail_prof, inner_path, twist=0, closed=false)
  | smooth(angle=60)
  | mat("copper_handrail", color=(0.92, 0.50, 0.28), metallic=0.95, roughness=0.14, emissive=(0.80, 0.34, 0.12), emissive_strength=0.26)

# 26 级无立柱悬臂暖石灰石踏步（中段 1 级为红铜主踏步）
def tread(k) = (
  extrude2d([
    (r_inner - 0.04 * k / (n_steps - 1) + 0.05, -0.052),
    (r_outer - 0.14 * k / (n_steps - 1) - 0.16, -0.100),
    (r_outer - 0.14 * k / (n_steps - 1) - 0.16,  0.100),
    (r_inner - 0.04 * k / (n_steps - 1) + 0.05,  0.052)
  ], -0.018, 0.018)
    | rot(0, 0, turns_deg * k / (n_steps - 1))
    | move(0, 0, (k / (n_steps - 1) - 0.5) * h_tot)
)

s00 = tread(0)  | mat("st_00", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s01 = tread(1)  | mat("st_01", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s02 = tread(2)  | mat("st_02", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s03 = tread(3)  | mat("st_03", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s04 = tread(4)  | mat("st_04", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s05 = tread(5)  | mat("st_05", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s06 = tread(6)  | mat("st_06", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s07 = tread(7)  | mat("st_07", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s08 = tread(8)  | mat("st_08", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s09 = tread(9)  | mat("st_09", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s10 = tread(10) | mat("st_10", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s11 = tread(11) | mat("st_11", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s12 = tread(12) | mat("st_12", color=(0.90, 0.48, 0.26), metallic=0.92, roughness=0.18)
s13 = tread(13) | mat("st_13", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s14 = tread(14) | mat("st_14", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s15 = tread(15) | mat("st_15", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s16 = tread(16) | mat("st_16", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s17 = tread(17) | mat("st_17", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s18 = tread(18) | mat("st_18", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s19 = tread(19) | mat("st_19", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s20 = tread(20) | mat("st_20", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s21 = tread(21) | mat("st_21", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s22 = tread(22) | mat("st_22", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s23 = tread(23) | mat("st_23", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s24 = tread(24) | mat("st_24", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)
s25 = tread(25) | mat("st_25", color=(0.88, 0.85, 0.80), metallic=0.06, roughness=0.42)`,
  },
  {
    id: "ruled-hyperboloid",
    name: "直纹双曲弦网塔",
    category: "简历",
    ops: "tube · ruled · hyperboloid",
    summary: "数学建筑奇迹（舒霍夫塔 × 圣家堂直纹曲面）：28 根完全笔直的银钛与暗钛细杆，在空间交织出柔美沙漏双曲面，束腰悬停红铜环",
    unit: "m",
    params: [
      { key: "twist_deg", label: "斜杆交织扭角", unit: "°", min: 60, max: 148, step: 6, defaultValue: 116 },
      { key: "h_tot", label: "弦网总高", unit: "m", min: 1.80, max: 3.10, step: 0.10, defaultValue: 2.48 },
      { key: "r_ring", label: "端环半径", unit: "m", min: 0.72, max: 1.12, step: 0.04, defaultValue: 0.90 },
    ],
    code: `units("m")
r_ring = 0.90
h_tot = 2.48
twist_deg = 116
twist_rad = twist_deg * pi / 180
n_rods = 14

# 上下黑曜石精密张力定型环
ring_bot = pipe(r_ring + 0.045, r_ring - 0.135, 0.068, segs=64, z0=-h_tot / 2)
  | bevel(outer_rim, 0.015, segs=2)
  | mat("ring_obsidian_bot", color=(0.13, 0.14, 0.16), metallic=0.88, roughness=0.20)

ring_top = pipe(r_ring + 0.045, r_ring - 0.135, 0.068, segs=64, z0=h_tot / 2 - 0.068)
  | bevel(outer_rim, 0.015, segs=2)
  | mat("ring_obsidian_top", color=(0.13, 0.14, 0.16), metallic=0.88, roughness=0.20)

# 14 根顺时针亮银直线杆 + 14 根逆时针暗钛直线杆（双层错径零干涉织出双曲面）
def rod_cw(k) = tube([
  (r_ring * cos(2 * pi * k / n_rods), r_ring * sin(2 * pi * k / n_rods), -h_tot / 2 + 0.095),
  (r_ring * cos(2 * pi * k / n_rods + twist_rad), r_ring * sin(2 * pi * k / n_rods + twist_rad), h_tot / 2 - 0.095)
], r=0.022)

def rod_ccw(k) = tube([
  ((r_ring - 0.095) * cos(2 * pi * k / n_rods), (r_ring - 0.095) * sin(2 * pi * k / n_rods), -h_tot / 2 + 0.095),
  ((r_ring - 0.095) * cos(2 * pi * k / n_rods - twist_rad), (r_ring - 0.095) * sin(2 * pi * k / n_rods - twist_rad), h_tot / 2 - 0.095)
], r=0.020)

cw00 = rod_cw(0)  | mat("cw_00", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw01 = rod_cw(1)  | mat("cw_01", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw02 = rod_cw(2)  | mat("cw_02", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw03 = rod_cw(3)  | mat("cw_03", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw04 = rod_cw(4)  | mat("cw_04", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw05 = rod_cw(5)  | mat("cw_05", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw06 = rod_cw(6)  | mat("cw_06", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw07 = rod_cw(7)  | mat("cw_07", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw08 = rod_cw(8)  | mat("cw_08", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw09 = rod_cw(9)  | mat("cw_09", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw10 = rod_cw(10) | mat("cw_10", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw11 = rod_cw(11) | mat("cw_11", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw12 = rod_cw(12) | mat("cw_12", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)
cw13 = rod_cw(13) | mat("cw_13", color=(0.82, 0.84, 0.88), metallic=0.92, roughness=0.18)

cc00 = rod_ccw(0)  | mat("cc_00", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc01 = rod_ccw(1)  | mat("cc_01", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc02 = rod_ccw(2)  | mat("cc_02", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc03 = rod_ccw(3)  | mat("cc_03", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc04 = rod_ccw(4)  | mat("cc_04", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc05 = rod_ccw(5)  | mat("cc_05", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc06 = rod_ccw(6)  | mat("cc_06", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc07 = rod_ccw(7)  | mat("cc_07", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc08 = rod_ccw(8)  | mat("cc_08", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc09 = rod_ccw(9)  | mat("cc_09", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc10 = rod_ccw(10) | mat("cc_10", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc11 = rod_ccw(11) | mat("cc_11", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc12 = rod_ccw(12) | mat("cc_12", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)
cc13 = rod_ccw(13) | mat("cc_13", color=(0.24, 0.25, 0.28), metallic=0.88, roughness=0.22)

# 悬浮在双曲面束腰最细处的微发光红铜内环
waist_r = (r_ring - 0.095) * cos(twist_rad / 2) - 0.09
copper_waist = pipe(waist_r, waist_r - 0.055, 0.055, segs=64, z0=-0.0275)
  | bevel(outer_rim, 0.012, segs=2)
  | mat("copper_waist_ring", color=(0.92, 0.50, 0.28), metallic=0.95, roughness=0.14, emissive=(0.82, 0.34, 0.12), emissive_strength=0.30)`,
  },
  {
    id: "tensegrity-rings",
    name: "张拉悬衡环",
    category: "简历",
    ops: "bezier · pipe · tensegrity",
    summary: "反重力力学诗学雕塑：上下黑曜石与石灰石圆环零刚性接触，全靠中央那根微发光红铜悬索把整座上环拉在半空永恒平衡",
    unit: "m",
    params: [
      { key: "h_gap", label: "悬浮高度", unit: "m", min: 1.48, max: 2.05, step: 0.06, defaultValue: 1.72 },
      { key: "r_ring", label: "圆环半径", unit: "m", min: 0.80, max: 1.16, step: 0.04, defaultValue: 0.96 },
    ],
    code: `units("m")
h_gap = 1.72
r_ring = 0.96

# 下环与向上悬伸过中心线的哑光黑曜石弯臂
_bot_ring = pipe(r_ring, r_ring - 0.14, 0.085, segs=64, z0=0) | bevel(outer_rim, 0.018, segs=2)
_bot_hook = sweep(
  [(-0.045, -0.045), (0.045, -0.045), (0.045, 0.045), (-0.045, 0.045)],
  bezier([(-r_ring + 0.07, 0, 0.04), (-0.52, 0, 0.72), (-0.18, 0, 1.18), (0.0, 0, 1.16)], segs=32),
  scale_end=0.72, twist=0, closed=false
) | smooth(angle=45)
lower_tensegrity = _bot_ring | add(_bot_hook)
  | mat("tensegrity_obsidian", color=(0.14, 0.15, 0.17), metallic=0.88, roughness=0.20)

# 上环与向下探入下臂下方的悬浮暖石灰石弯臂（与下体零接触）
_top_ring = pipe(r_ring, r_ring - 0.14, 0.085, segs=64, z0=h_gap) | bevel(outer_rim, 0.018, segs=2)
_top_hook = sweep(
  [(-0.045, -0.045), (0.045, -0.045), (0.045, 0.045), (-0.045, 0.045)],
  bezier([(r_ring - 0.07, 0, h_gap + 0.04), (0.52, 0, h_gap - 0.68), (0.18, 0, 0.56), (0.0, 0, 0.58)], segs=32),
  scale_end=0.72, twist=0, closed=false
) | smooth(angle=45)
upper_tensegrity = _top_ring | add(_top_hook)
  | mat("tensegrity_limestone", color=(0.88, 0.85, 0.80), metallic=0.10, roughness=0.36)

# 中央承重拉丝红铜悬索（把上臂反重力吊挂在下臂顶端）
core_tendon = cyl(0.016, 0.48, segs=16, z0=0.63)
  | mat("copper_tendon", color=(0.94, 0.50, 0.26), metallic=0.96, roughness=0.12, emissive=(0.90, 0.38, 0.14), emissive_strength=0.45)

# 三根外缘定稳黄铜拉索
def wire_at(a) = cyl(0.024, h_gap - 0.085, segs=14, z0=0.085) | move((r_ring - 0.07) * cos(a), (r_ring - 0.07) * sin(a), 0)
w0 = wire_at(pi / 6)       | mat("wire_0", color=(0.86, 0.72, 0.48), metallic=0.92, roughness=0.20)
w1 = wire_at(5 * pi / 6)   | mat("wire_1", color=(0.86, 0.72, 0.48), metallic=0.92, roughness=0.20)
w2 = wire_at(3 * pi / 2)   | mat("wire_2", color=(0.86, 0.72, 0.48), metallic=0.92, roughness=0.20)`,
  },
  {
    id: "celestial-armillary",
    name: "极简三轴浑天仪",
    category: "简历",
    ops: "pipe · cut · tourbillon",
    summary: "瑞士三轴陀飞轮 × 当代天文学雕塑：4 道嵌套倒角钛金/银/红铜刻度环（外环带 24 处 CNC 刻度缺口），倾斜黄铜地轴贯穿中央暖铜星核",
    unit: "m",
    params: [
      { key: "tilt_deg", label: "赤道环倾角", unit: "°", min: 10, max: 66, step: 4, defaultValue: 36 },
      { key: "r0", label: "外刻度环半径", unit: "m", min: 1.24, max: 1.72, step: 0.06, defaultValue: 1.48 },
    ],
    code: `units("m")
r0 = 1.48
tilt_deg = 36

def notch_pts(n, r) = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n), 0) for i in range(n)]

# 外层赤道环（带 24 处 CNC 精密星轨刻度铣槽）
ring_1 = pipe(r0, r0 - 0.095, 0.11, segs=72)
  | bevel(outer_rim, 0.018, segs=2)
  | cut(box(0.055, 0.032, 0.16), at=notch_pts(24, r0))
  | rot(tilt_deg, 14, 0)
  | mat("armillary_ring_1", color=(0.15, 0.16, 0.18), metallic=0.90, roughness=0.20)

# 第二层拉丝银钛子午环
ring_2 = pipe(r0 * 0.84, r0 * 0.84 - 0.075, 0.085, segs=72)
  | bevel(outer_rim, 0.015, segs=2)
  | rot(tilt_deg + 72, -38, 22)
  | mat("armillary_ring_2", color=(0.76, 0.78, 0.82), metallic=0.93, roughness=0.16)

# 第三层斜置深墨黑曜石陀螺环
ring_3 = pipe(r0 * 0.68, r0 * 0.68 - 0.065, 0.072, segs=64)
  | bevel(outer_rim, 0.012, segs=2)
  | rot(-tilt_deg * 1.4, 54, -26)
  | mat("armillary_ring_3", color=(0.18, 0.19, 0.22), metallic=0.88, roughness=0.22)

# 最内层拉丝暖铜黄道内环
ring_4 = pipe(r0 * 0.50, r0 * 0.50 - 0.048, 0.048, segs=64)
  | bevel(outer_rim, 0.010, segs=1)
  | rot(24, -64, 40)
  | mat("armillary_copper_4", color=(0.92, 0.50, 0.28), metallic=0.95, roughness=0.14, emissive=(0.80, 0.34, 0.12), emissive_strength=0.25)

# 倾斜穿透中心的精密黄铜星轨中轴
axis_needle = cyl(0.026, r0 * 2.28, segs=20)
  | bevel(top_rim, 0.010, segs=2)
  | bevel(bottom_rim, 0.010, segs=2)
  | rot(38, -28, 0)
  | mat("celestial_needle", color=(0.88, 0.74, 0.52), metallic=0.94, roughness=0.18)

# 微发光抛光红铜中心星核（精准中空穿轴）
core_orb = sphere(0.24)
  | smooth(angle=60)
  | cut(cyl(0.032, 0.8, segs=20) | rot(38, -28, 0))
  | mat("celestial_core", color=(0.92, 0.48, 0.24), metallic=0.96, roughness=0.12, emissive=(0.86, 0.36, 0.14), emissive_strength=0.35)`,
  },
  {
    id: "trefoil-knot",
    name: "三叶拓扑流环",
    category: "简历",
    ops: "trefoil · sweep · twist",
    summary: "莫比乌斯环进阶（对标 Olafur Eliasson 空间闭环）：数学 (2,3) 三叶结黑钛宽带三度空间穿行，内轨伴随红铜细丝",
    unit: "m",
    params: [
      { key: "twist_deg", label: "带面扭转角", unit: "°", min: 180, max: 900, step: 90, defaultValue: 540 },
      { key: "scale_k", label: "拓扑展宽系数", unit: "×", min: 0.48, max: 0.82, step: 0.04, defaultValue: 0.64 },
    ],
    code: `units("m")
scale_k = 0.64
twist_deg = 540
segs = 144

# 数学 (2,3) 三叶结空间闭曲线（三维交错穿行且永不自交）
def knot_pt(i, n, r_off) = (
  scale_k * (2.0 + (0.90 + r_off) * cos(3 * 2 * pi * i / n)) * cos(2 * 2 * pi * i / n),
  scale_k * (2.0 + (0.90 + r_off) * cos(3 * 2 * pi * i / n)) * sin(2 * 2 * pi * i / n),
  scale_k * (1.02 + r_off) * sin(3 * 2 * pi * i / n)
)

path_main = [knot_pt(i, segs, 0.0) for i in range(segs)]
path_copper = [knot_pt(i, segs, -0.44) for i in range(segs)]

# 倒角建筑翼型宽带截面
ribbon_prof = [
  (-0.22, -0.038), (-0.17, -0.066), (0.17, -0.066), (0.22, -0.038),
  (0.22, 0.038), (0.17, 0.066), (-0.17, 0.066), (-0.22, 0.038)
]

trefoil_ribbon = sweep(ribbon_prof, path_main, twist=twist_deg, closed=true)
  | smooth(angle=50)
  | rot(28, -18, 0)
  | mat("satin_gunmetal_titanium", color=(0.24, 0.25, 0.28), metallic=0.92, roughness=0.18)

# 伴随游走的拉丝红铜内轨细丝
wire_prof = [(0.028 * cos(2 * pi * i / 12), 0.028 * sin(2 * pi * i / 12)) for i in range(12)]
copper_knot = sweep(wire_prof, path_copper, twist=0, closed=true)
  | smooth(angle=60)
  | rot(28, -18, 0)
  | mat("molten_copper_knot", color=(0.92, 0.50, 0.28), metallic=0.95, roughness=0.14, emissive=(0.82, 0.34, 0.12), emissive_strength=0.28)`,
  },
  {
    id: "double-helix-louver",
    name: "双螺旋翼肋塔",
    category: "简历",
    ops: "helix · sweep · louver",
    summary: "莫比乌斯 × 参数化肋亭融合（对标 Calatrava 旋转躯干）：黑钛与红铜双螺旋主脊，中间悬跨 22 片渐扭建筑百叶",
    unit: "m",
    params: [
      { key: "twist_deg", label: "双螺旋总扭角", unit: "°", min: 120, max: 360, step: 15, defaultValue: 240 },
      { key: "r_helix", label: "螺旋半径", unit: "m", min: 0.52, max: 0.96, step: 0.04, defaultValue: 0.72 },
      { key: "h_span", label: "雕塑总高", unit: "m", min: 1.80, max: 3.20, step: 0.10, defaultValue: 2.60 },
    ],
    code: `units("m")
h_span = 2.60
r_helix = 0.72
twist_deg = 240
n_louvers = 22

# 反相收腰双螺旋连续主脊轨迹
def helix_path(phase, r, n) = [
  (
    r * (1.0 - 0.22 * sin(pi * i / n)) * cos(phase + (twist_deg * pi / 180) * i / n),
    r * (1.0 - 0.22 * sin(pi * i / n)) * sin(phase + (twist_deg * pi / 180) * i / n),
    (i / n - 0.5) * h_span
  )
  for i in range(n + 1)
]

rail_prof = [(0.042 * cos(2 * pi * i / 12), 0.042 * sin(2 * pi * i / 12)) for i in range(12)]
copper_prof = [(0.032 * cos(2 * pi * i / 12), 0.032 * sin(2 * pi * i / 12)) for i in range(12)]

rail_a = sweep(rail_prof, helix_path(0, r_helix, 64), twist=0, closed=false)
  | smooth(angle=55)
  | mat("obsidian_spine", color=(0.16, 0.17, 0.19), metallic=0.90, roughness=0.20)

rail_b = sweep(copper_prof, helix_path(pi, r_helix, 64), twist=0, closed=false)
  | smooth(angle=55)
  | mat("copper_spine", color=(0.92, 0.50, 0.28), metallic=0.95, roughness=0.14, emissive=(0.80, 0.34, 0.12), emissive_strength=0.24)

# 22 片渐扭倒角建筑百叶肋片（腰线核心肋为拉丝红铜）
def louver(k) = (
  box(2 * r_helix * (1.0 - 0.22 * sin(pi * (k + 0.5) / n_louvers)) - 0.11, 0.15, 0.032)
    | bevel(vertical, 0.025, segs=2)
    | rot(0, 0, twist_deg * (k + 0.5) / n_louvers)
    | move(0, 0, ((k + 0.5) / n_louvers - 0.5) * h_span)
)

l00 = louver(0)  | mat("lv_00", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l01 = louver(1)  | mat("lv_01", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l02 = louver(2)  | mat("lv_02", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l03 = louver(3)  | mat("lv_03", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l04 = louver(4)  | mat("lv_04", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l05 = louver(5)  | mat("lv_05", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l06 = louver(6)  | mat("lv_06", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l07 = louver(7)  | mat("lv_07", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l08 = louver(8)  | mat("lv_08", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l09 = louver(9)  | mat("lv_09", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l10 = louver(10) | mat("lv_10", color=(0.90, 0.48, 0.26), metallic=0.92, roughness=0.18)
l11 = louver(11) | mat("lv_11", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l12 = louver(12) | mat("lv_12", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l13 = louver(13) | mat("lv_13", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l14 = louver(14) | mat("lv_14", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l15 = louver(15) | mat("lv_15", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l16 = louver(16) | mat("lv_16", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l17 = louver(17) | mat("lv_17", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l18 = louver(18) | mat("lv_18", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l19 = louver(19) | mat("lv_19", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l20 = louver(20) | mat("lv_20", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)
l21 = louver(21) | mat("lv_21", color=(0.86, 0.84, 0.80), metallic=0.24, roughness=0.32)`,
  },
  {
    id: "hyperbolic-pavilion",
    name: "双曲流线肋拱",
    category: "简历",
    ops: "catenary · wave · ribs",
    summary: "螺旋肋亭进阶（对标 Zaha / Cosmos 参数化双曲展亭）：22 片平滑悬链线双曲拱肋沿 S 形轴线起伏扭摆",
    unit: "m",
    params: [
      { key: "wave_h", label: "双曲拱穹起伏", unit: "m", min: 0.24, max: 0.86, step: 0.06, defaultValue: 0.54 },
      { key: "span_len", label: "展亭纵深", unit: "m", min: 2.40, max: 4.00, step: 0.20, defaultValue: 3.20 },
    ],
    code: `units("m")
n_ribs = 22
span_len = 3.20
wave_h = 0.54

def ox(k, u) = (0.94 + 0.16 * sin(pi * k / (n_ribs - 1))) * cos(pi * (1 - u))
def oy(k, u) = (1.24 + wave_h * sin(pi * k / (n_ribs - 1))) * sin(pi * (1 - u)) + 0.24 * cos(2 * pi * k / (n_ribs - 1)) * sin(2 * pi * u)
def ix(k, u) = (0.81 + 0.15 * sin(pi * k / (n_ribs - 1))) * cos(pi * (1 - u))
def iy(k, u) = (1.09 + wave_h * 0.92 * sin(pi * k / (n_ribs - 1))) * sin(pi * (1 - u)) + 0.20 * cos(2 * pi * k / (n_ribs - 1)) * sin(2 * pi * u)

# 18 点平滑弧线双曲抛物面拱肋
def arch_rib(k) = (
  extrude2d([
    (ox(k, 0.00), 0.0), (ox(k, 0.125), oy(k, 0.125)), (ox(k, 0.25), oy(k, 0.25)),
    (ox(k, 0.375), oy(k, 0.375)), (ox(k, 0.50), oy(k, 0.50)), (ox(k, 0.625), oy(k, 0.625)),
    (ox(k, 0.75), oy(k, 0.75)), (ox(k, 0.875), oy(k, 0.875)), (ox(k, 1.00), 0.0),
    (ix(k, 1.00), 0.0), (ix(k, 0.875), iy(k, 0.875)), (ix(k, 0.75), iy(k, 0.75)),
    (ix(k, 0.625), iy(k, 0.625)), (ix(k, 0.50), iy(k, 0.50)), (ix(k, 0.375), iy(k, 0.375)),
    (ix(k, 0.25), iy(k, 0.25)), (ix(k, 0.125), iy(k, 0.125)), (ix(k, 0.00), 0.0)
  ], -0.020, 0.020)
    | rot(90, 0, 0)
    | move(0.26 * sin(2 * pi * k / (n_ribs - 1)), -span_len / 2 + k * span_len / (n_ribs - 1), 0)
)

r00 = arch_rib(0)  | mat("hrib_00", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r01 = arch_rib(1)  | mat("hrib_01", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r02 = arch_rib(2)  | mat("hrib_02", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r03 = arch_rib(3)  | mat("hrib_03", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r04 = arch_rib(4)  | mat("hrib_04", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r05 = arch_rib(5)  | mat("hrib_05", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r06 = arch_rib(6)  | mat("hrib_06", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r07 = arch_rib(7)  | mat("hrib_07", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r08 = arch_rib(8)  | mat("hrib_08", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r09 = arch_rib(9)  | mat("hrib_09", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r10 = arch_rib(10) | mat("hrib_10", color=(0.90, 0.48, 0.26), metallic=0.92, roughness=0.18)
r11 = arch_rib(11) | mat("hrib_11", color=(0.90, 0.48, 0.26), metallic=0.92, roughness=0.18)
r12 = arch_rib(12) | mat("hrib_12", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r13 = arch_rib(13) | mat("hrib_13", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r14 = arch_rib(14) | mat("hrib_14", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r15 = arch_rib(15) | mat("hrib_15", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r16 = arch_rib(16) | mat("hrib_16", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r17 = arch_rib(17) | mat("hrib_17", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r18 = arch_rib(18) | mat("hrib_18", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r19 = arch_rib(19) | mat("hrib_19", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r20 = arch_rib(20) | mat("hrib_20", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)
r21 = arch_rib(21) | mat("hrib_21", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.34)

plinth = box(2.85, span_len + 0.55, 0.10, z0=-0.10)
  | bevel(vertical, 0.24, segs=4)
  | bevel(top_rim, 0.02, segs=2)
  | mat("mirror_basalt", color=(0.09, 0.09, 0.10), metallic=0.84, roughness=0.14)`,
  },
  {
    id: "kinetic-wings",
    name: "风动悬翼雕塑",
    category: "简历",
    ops: "bezier · taper · twist",
    summary: "对标 Cosmos / George Rickey 动态金属雕塑：9 片由宽收锋、带扭转曲面张力的银黑钛翼沿红铜细轴扇形展开",
    unit: "m",
    params: [
      { key: "fan_angle", label: "翼片螺旋扇角", unit: "°", min: 14, max: 44, step: 2, defaultValue: 26 },
      { key: "twist_blade", label: "翼面流体扭角", unit: "°", min: 0, max: 72, step: 6, defaultValue: 34 },
    ],
    code: `units("m")
twist_blade = 34
fan_angle = 26

# 优雅微拱的贝塞尔悬翼中心线
def wing_path(scale_l, lift) = bezier([
  (0.088, 0, 0.0),
  (0.55 * scale_l, 0.10, 0.14 * lift),
  (1.25 * scale_l, -0.06, 0.42 * lift),
  (1.82 * scale_l, 0.04, 0.28 * lift)
], segs=28)

blade_prof = [(-0.018, -0.13), (0.018, -0.13), (0.018, 0.13), (-0.018, 0.13)]

def make_wing(k, scale_l, lift, z_pos) = (
  sweep(blade_prof, wing_path(scale_l, lift), scale_end=0.18, twist=twist_blade, closed=false)
    | smooth(angle=45)
    | rot(0, 0, k * fan_angle)
    | move(0, 0, z_pos)
)

pivot_axis = cyl(0.044, 2.52, segs=24, z0=0)
  | bevel(top_rim, 0.014, segs=2)
  | mat("copper_pivot", color=(0.92, 0.50, 0.28), metallic=0.95, roughness=0.14)

base_disc = cyl(0.56, 0.09, segs=48, z0=-0.09)
  | bevel(top_rim, 0.02, segs=2)
  | mat("obsidian_disc", color=(0.11, 0.11, 0.12), metallic=0.72, roughness=0.24)

w0 = make_wing(0, 0.78, 0.70, 0.42) | mat("wing_0", color=(0.76, 0.78, 0.82), metallic=0.92, roughness=0.18)
w1 = make_wing(1, 0.90, 0.85, 0.66) | mat("wing_1", color=(0.20, 0.21, 0.23), metallic=0.88, roughness=0.22)
w2 = make_wing(2, 1.00, 1.00, 0.90) | mat("wing_2", color=(0.76, 0.78, 0.82), metallic=0.92, roughness=0.18)
w3 = make_wing(3, 1.08, 1.12, 1.14) | mat("wing_3", color=(0.20, 0.21, 0.23), metallic=0.88, roughness=0.22)
w4 = make_wing(4, 1.12, 1.18, 1.38) | mat("wing_4", color=(0.90, 0.48, 0.26), metallic=0.94, roughness=0.16)
w5 = make_wing(5, 1.06, 1.10, 1.62) | mat("wing_5", color=(0.20, 0.21, 0.23), metallic=0.88, roughness=0.22)
w6 = make_wing(6, 0.96, 0.95, 1.86) | mat("wing_6", color=(0.76, 0.78, 0.82), metallic=0.92, roughness=0.18)
w7 = make_wing(7, 0.84, 0.80, 2.10) | mat("wing_7", color=(0.20, 0.21, 0.23), metallic=0.88, roughness=0.22)
w8 = make_wing(8, 0.70, 0.65, 2.34) | mat("wing_8", color=(0.76, 0.78, 0.82), metallic=0.92, roughness=0.18)`,
  },
  {
    id: "vortex-torus",
    name: "液态银漩涡环",
    category: "简历",
    ops: "sweep · fluted · twist · smooth",
    summary: "艺术参考（Cosmos 极简雕塑）：10 瓣波浪星形截面沿 3D 环轨扭转 720° 生成的液态钛银漩涡雕塑",
    unit: "m",
    params: [
      { key: "twist_deg", label: "螺旋扭转角", unit: "°", min: 360, max: 1080, step: 90, defaultValue: 720 },
      { key: "flute_amp", label: "金属脊线深度", unit: "m", min: 0.05, max: 0.18, step: 0.01, defaultValue: 0.12 },
      { key: "R", label: "环体主半径", unit: "m", min: 0.96, max: 1.50, step: 0.04, defaultValue: 1.22 },
    ],
    code: `units("m")
R = 1.22
r_base = 0.42
flutes = 10
flute_amp = 0.12
twist_deg = 720
segs = 128

# 10 瓣波浪脊线截面（80 采样点确保液态金属高光连续顺滑）
profile = [
  (
    (r_base + flute_amp * cos(flutes * 2 * pi * i / 80)) * cos(2 * pi * i / 80),
    (r_base + flute_amp * cos(flutes * 2 * pi * i / 80)) * sin(2 * pi * i / 80)
  )
  for i in range(80)
]

path = [
  (R * cos(2 * pi * i / segs), R * sin(2 * pi * i / segs), 0.08 * sin(4 * pi * i / segs))
  for i in range(segs)
]

# 液态铬银 / 拉丝钛金属连续漩涡环
vortex = sweep(profile, path, twist=twist_deg, closed=true)
  | smooth(angle=55)
  | rot(42, -16, 0)
  | mat("liquid_chrome_titanium", color=(0.76, 0.78, 0.82), metallic=0.95, roughness=0.14)`,
  },
  {
    id: "oculus-pavilion",
    name: "圆窗建筑庭院",
    category: "简历",
    ops: "cut · pipe · arch · monolith",
    summary: "艺术参考（Cosmos 空间建筑雕塑 · 安藤忠雄语汇）：巨型圆洞石墙穿插拱门圆筒庭院，焦点悬停一枚暖铜日球",
    unit: "m",
    params: [
      { key: "oculus_r", label: "圆窗洞口半径", unit: "m", min: 0.68, max: 1.02, step: 0.04, defaultValue: 0.90 },
      { key: "rotunda_r", label: "圆筒庭院半径", unit: "m", min: 0.68, max: 0.98, step: 0.04, defaultValue: 0.86 },
      { key: "wall_t", label: "主墙厚度", unit: "m", min: 0.12, max: 0.28, step: 0.02, defaultValue: 0.18 },
    ],
    code: `units("m")
wall_t = 0.18
oculus_r = 0.90
rotunda_r = 0.86

_arch_door = box(0.62, 0.90, 0.70, z0=0)
  | add(cyl(0.31, 0.90, segs=32, axis=y) | move(0, 0, 0.70))

_wall = box(2.55, wall_t, 2.35, z0=0)
  | bevel(all, 0.018, segs=2)
  | cut(cyl(oculus_r, wall_t + 0.4, segs=64, axis=y), at=(0.30, 0, 1.18))

_rotunda = pipe(rotunda_r, rotunda_r - 0.15, 1.46, segs=56, z0=0)
  | bevel(top_rim, 0.015, segs=1)
  | move(-0.62, -0.58, 0)
  | cut(_arch_door | move(-0.62, -1.38, 0))

# 清水石灰石一体浇筑空间建筑雕塑
pavilion = _wall | add(_rotunda)
  | mat("architectural_travertine", color=(0.86, 0.84, 0.80), metallic=0.04, roughness=0.56)

# 深墨玄武岩基台
plinth = box(3.30, 2.60, 0.14, z0=-0.14)
  | bevel(top_rim, 0.02, segs=2)
  | move(-0.10, -0.28, 0)
  | mat("basalt_plinth", color=(0.12, 0.12, 0.13), metallic=0.38, roughness=0.38)

# 悬停在圆窗黄金焦点上的拉丝红铜日球
sun_orb = sphere(0.24)
  | smooth(angle=60)
  | move(0.56, 0.0, 1.18)
  | mat("copper_sun", color=(0.90, 0.50, 0.28), metallic=0.95, roughness=0.14, emissive=(0.76, 0.32, 0.12), emissive_strength=0.22)`,
  },
  {
    id: "parametric-ribs",
    name: "参数化螺旋肋亭",
    category: "简历",
    ops: "extrude2d · spiral · rhythm",
    summary: "艺术参考（Cosmos 参数化建筑）：24 片沿螺旋轨渐变起伏的翼形门拱肋片，落在黑曜石镜面圆台上",
    unit: "m",
    params: [
      { key: "spread_deg", label: "螺旋展开弧度", unit: "°", min: 160, max: 320, step: 15, defaultValue: 275 },
      { key: "r_arc", label: "螺旋半径系数", unit: "m", min: 0.90, max: 1.45, step: 0.05, defaultValue: 1.18 },
    ],
    code: `units("m")
n_ribs = 24
r_arc = 1.18
spread_deg = 275

# 参数化悬翼门拱肋片（随序号沿正弦包络渐变高度与跨度）
def wing_rib(k) = (
  extrude2d([
    (0.0, 0.0),
    (0.0, 0.84 + 0.72 * sin(pi * k / (n_ribs - 1))),
    (0.86 + 0.34 * sin(pi * k / (n_ribs - 1)), 0.96 + 0.88 * sin(pi * k / (n_ribs - 1))),
    (0.86 + 0.34 * sin(pi * k / (n_ribs - 1)), 0.0),
    (0.74 + 0.34 * sin(pi * k / (n_ribs - 1)), 0.0),
    (0.74 + 0.34 * sin(pi * k / (n_ribs - 1)), 0.80 + 0.74 * sin(pi * k / (n_ribs - 1))),
    (0.12, 0.70 + 0.62 * sin(pi * k / (n_ribs - 1))),
    (0.12, 0.0)
  ], -0.024, 0.024)
    | rot(90, 0, 0)
    | move(r_arc * (0.45 + 0.45 * k / (n_ribs - 1)), 0, 0)
    | rot(0, 0, k * spread_deg / (n_ribs - 1))
)

r00 = wing_rib(0)  | mat("rib_00", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r01 = wing_rib(1)  | mat("rib_01", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r02 = wing_rib(2)  | mat("rib_02", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r03 = wing_rib(3)  | mat("rib_03", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r04 = wing_rib(4)  | mat("rib_04", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r05 = wing_rib(5)  | mat("rib_05", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r06 = wing_rib(6)  | mat("rib_06", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r07 = wing_rib(7)  | mat("rib_07", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r08 = wing_rib(8)  | mat("rib_08", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r09 = wing_rib(9)  | mat("rib_09", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r10 = wing_rib(10) | mat("rib_10", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r11 = wing_rib(11) | mat("rib_11", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r12 = wing_rib(12) | mat("rib_12", color=(0.90, 0.48, 0.26), metallic=0.92, roughness=0.18)
r13 = wing_rib(13) | mat("rib_13", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r14 = wing_rib(14) | mat("rib_14", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r15 = wing_rib(15) | mat("rib_15", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r16 = wing_rib(16) | mat("rib_16", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r17 = wing_rib(17) | mat("rib_17", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r18 = wing_rib(18) | mat("rib_18", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r19 = wing_rib(19) | mat("rib_19", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r20 = wing_rib(20) | mat("rib_20", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r21 = wing_rib(21) | mat("rib_21", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r22 = wing_rib(22) | mat("rib_22", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)
r23 = wing_rib(23) | mat("rib_23", color=(0.88, 0.85, 0.80), metallic=0.14, roughness=0.36)

# 黑曜石镜面基台
mirror_base = cyl(2.35, 0.08, segs=72, z0=-0.08)
  | bevel(top_rim, 0.02, segs=2)
  | mat("mirror_obsidian", color=(0.09, 0.09, 0.10), metallic=0.88, roughness=0.12)`,
  },
  {
    id: "equilibrium-ribbon",
    name: "悬臂平衡丝带",
    category: "简历",
    ops: "bezier · sweep · sphere",
    summary: "艺术参考（Cosmos 极简平衡雕塑）：一条贝塞尔曲线扫掠的超薄金属悬臂薄带，弧底稳稳托住一颗镜面暖铜球",
    unit: "m",
    params: [
      { key: "ribbon_h", label: "悬臂垂落高度", unit: "m", min: 1.60, max: 2.90, step: 0.10, defaultValue: 2.35 },
      { key: "sphere_r", label: "铜球半径", unit: "m", min: 0.24, max: 0.42, step: 0.02, defaultValue: 0.34 },
    ],
    code: `units("m")
sphere_r = 0.34
ribbon_h = 2.35

# J 形高阶贝塞尔悬臂轨迹
spine = bezier([
  (-0.55, 0, ribbon_h),
  (-0.55, 0, 0.55),
  (-0.48, 0, -0.35),
  (0.32, 0, -0.22),
  (0.92, 0, 0.42)
], segs=64)

sheet_prof = [(-0.46, -0.024), (0.46, -0.024), (0.46, 0.024), (-0.46, 0.024)]

# 拉丝银钛薄带（末端收窄）
ribbon = sweep(sheet_prof, spine, scale_end=0.82, twist=0, closed=false)
  | smooth(angle=45)
  | mat("brushed_titanium_ribbon", color=(0.78, 0.79, 0.82), metallic=0.88, roughness=0.22)

# 切点轻触平衡的镜面红铜球
poised_orb = sphere(sphere_r)
  | smooth(angle=60)
  | move(0.14, 0, 0.36)
  | mat("mirror_copper_orb", color=(0.92, 0.52, 0.28), metallic=0.96, roughness=0.10, emissive=(0.65, 0.26, 0.10), emissive_strength=0.16)`,
  },
  {
    id: "mobius-sculpture",
    name: "莫比乌斯钛金环",
    category: "简历",
    ops: "sweep · twist · smooth",
    summary: "首屏方案 A：单轨连续 360° 扭转倒角钛金环，内嵌反相浮游拉丝红铜细丝",
    unit: "m",
    params: [
      { key: "twist_deg", label: "扭转相位角", unit: "°", min: 180, max: 540, step: 30, defaultValue: 360 },
      { key: "wave_z", label: "立体波幅", unit: "m", min: 0.10, max: 0.60, step: 0.04, defaultValue: 0.34 },
      { key: "R", label: "环体主半径", unit: "m", min: 1.15, max: 1.75, step: 0.05, defaultValue: 1.45 },
    ],
    code: `units("m")
R = 1.45
wave_z = 0.34
twist_deg = 360
segs = 96

def loop3d(r, amp, n) = [
  (r * cos(2 * pi * i / n), r * sin(2 * pi * i / n), amp * sin(4 * pi * i / n))
  for i in range(n)
]

# 倒角翼型建筑截面
profile = [
  (-0.34, -0.045), (-0.28, -0.078), (0.28, -0.078), (0.34, -0.045),
  (0.34, 0.045), (0.28, 0.078), (-0.28, 0.078), (-0.34, 0.045)
]

# 连续莫比乌斯哑光黑钛主雕塑
ribbon = sweep(profile, loop3d(R, wave_z, segs), twist=twist_deg, closed=true)
  | smooth(angle=45)
  | rot(54, 18, 0)
  | mat("satin_obsidian_titanium", color=(0.20, 0.21, 0.23), metallic=0.88, roughness=0.22)

# 反相悬浮拉丝暖铜光轨细丝（5% 外科手术焦点）
filament_prof = [(0.032 * cos(2 * pi * i / 12), 0.032 * sin(2 * pi * i / 12)) for i in range(12)]
copper_orbit = sweep(filament_prof, loop3d(R * 0.72, -wave_z * 1.25, 84), twist=0, closed=true)
  | smooth(angle=60)
  | rot(54, 18, 0)
  | mat("molten_copper_filament", color=(0.90, 0.50, 0.28), metallic=0.94, roughness=0.16, emissive=(0.82, 0.34, 0.14), emissive_strength=0.25)`,
  },
  {
    id: "wafer-strata",
    name: "薄翼晶圆架构",
    category: "简历",
    ops: "bevel · cut · alpha · die",
    summary: "三层架构升级方案：Apple Silicon 超薄芯片剖面语言，L1 暗钛光栅 × L2 烟熏玻璃视窗 × L3 陶瓷晶粒",
    unit: "m",
    params: [
      { key: "gap", label: "晶圆悬浮间距", unit: "m", min: 0.22, max: 0.90, step: 0.04, defaultValue: 0.46 },
      { key: "w", label: "晶圆边长", unit: "m", min: 2.10, max: 3.10, step: 0.10, defaultValue: 2.60 },
      { key: "h", label: "单层板厚", unit: "m", min: 0.064, max: 0.128, step: 0.008, defaultValue: 0.088 },
    ],
    code: `units("m")
gap = 0.46
w = 2.60
h = 0.088

# L1 底层：超薄深墨钛金晶圆 + 嵌入式暖铜总线底板 + 11 槽精密 CNC 光栅
l1_base = box(w, w, h, z0=0)
  | bevel(vertical, 0.34, segs=6)
  | bevel(top_rim, 0.018, segs=2)
  | cut(box(1.92, 1.64, 0.044), at=(0, 0, h - 0.022))
  | mat("wafer_titanium", color=(0.11, 0.12, 0.15), metallic=0.80, roughness=0.22)

l1_copper_tray = box(1.88, 1.60, 0.020, z0=h - 0.044)
  | mat("wafer_copper_bus", color=(0.88, 0.48, 0.28), metallic=0.92, roughness=0.18, emissive=(0.70, 0.28, 0.12), emissive_strength=0.24)

_slot = box(0.075, 1.44, 0.08)
l1_grating = box(1.88, 1.60, 0.022, z0=h - 0.024)
  | cut(_slot, at=[(-0.80 + i * 0.16, 0, h - 0.013) for i in range(11)])
  | mat("wafer_grating", color=(0.14, 0.15, 0.18), metallic=0.82, roughness=0.24)

# L2 中层：超薄烟熏磨砂玻璃晶圆 + 圆角视窗 + 拉丝黄铜内框
z2 = h + gap
l2_glass = box(w * 0.94, w * 0.94, h * 0.82, z0=z2)
  | bevel(vertical, 0.30, segs=6)
  | bevel(top_rim, 0.015, segs=2)
  | cut(box(0.96, 0.96, 0.24) | bevel(vertical, 0.18, segs=4), at=(0, 0, z2 + h * 0.40))
  | mat("wafer_smoked_glass", color=(0.66, 0.76, 0.88), metallic=0.08, roughness=0.14, alpha=0.46, transmission=0.58, ior=1.48)

l2_bezel = box(0.95, 0.95, h * 0.92, z0=z2 - 0.004)
  | bevel(vertical, 0.18, segs=4)
  | cut(box(0.84, 0.84, 0.24) | bevel(vertical, 0.14, segs=4), at=(0, 0, z2 + h * 0.40))
  | mat("wafer_brass_bezel", color=(0.86, 0.72, 0.48), metallic=0.90, roughness=0.20)

# L3 顶层：哑光暖白陶瓷薄板 + 3 枚低矮微倒角芯片晶粒（主站一抹赤陶铜）
z3 = (h + gap) * 2
l3_ceramic = box(w * 0.88, w * 0.88, h * 0.86, z0=z3)
  | bevel(vertical, 0.28, segs=6)
  | bevel(top_rim, 0.016, segs=2)
  | mat("wafer_ceramic", color=(0.94, 0.92, 0.89), metallic=0.05, roughness=0.30)

die_main = box(0.86, 0.62, 0.052, z0=z3 + h * 0.86)
  | bevel(vertical, 0.08, segs=3)
  | bevel(top_rim, 0.012, segs=2)
  | move(-0.36, -0.32, 0)
  | mat("die_copper_primary", color=(0.84, 0.40, 0.22), metallic=0.76, roughness=0.24)

die_sub1 = box(0.68, 0.56, 0.040, z0=z3 + h * 0.86)
  | bevel(vertical, 0.08, segs=3)
  | bevel(top_rim, 0.010, segs=2)
  | move(0.48, -0.26, 0)
  | mat("die_graphite_1", color=(0.20, 0.22, 0.26), metallic=0.68, roughness=0.26)

die_sub2 = box(1.36, 0.42, 0.036, z0=z3 + h * 0.86)
  | bevel(vertical, 0.08, segs=3)
  | bevel(top_rim, 0.010, segs=2)
  | move(0.0, 0.48, 0)
  | mat("die_stone_2", color=(0.82, 0.79, 0.74), metallic=0.14, roughness=0.34)`,
  },
  {
    id: "tangential-iris",
    name: "徕卡切向光圈",
    category: "简历",
    ops: "revolve · extrude2d · radial",
    summary: "首屏方案 B：车削倒角钛金镜筒、9 片真实切向涡旋快门叶片与中心微发光琥珀铜镜芯",
    unit: "m",
    params: [
      { key: "open_deg", label: "光圈叶片开合角", unit: "°", min: 6, max: 38, step: 2, defaultValue: 22 },
    ],
    code: `units("m")
open_deg = 22

# 精密车削倒角钛金镜筒
barrel = revolve([
  (1.24, -0.22), (1.54, -0.22), (1.62, -0.14), (1.62, 0.14),
  (1.52, 0.24), (1.36, 0.24), (1.30, 0.18), (1.24, 0.18), (1.24, -0.22)
], segs=72)
  | smooth(angle=35)
  | rot(68, 0, -18)
  | mat("titanium_barrel", color=(0.15, 0.16, 0.18), metallic=0.86, roughness=0.24)

# 极细拉丝红铜镜口刻度环
copper_bezel = pipe(1.36, 1.305, 0.044, segs=72, z0=0.24)
  | bevel(outer_rim, 0.01, segs=1)
  | rot(68, 0, -18)
  | mat("copper_bezel", color=(0.88, 0.48, 0.28), metallic=0.94, roughness=0.18)

# 9 片切向交叠涡旋快门叶片（微错层排布，零干涉）
_blade = extrude2d([
  (0.18, 0.44), (0.86, 0.36), (1.18, 0.06), (1.14, -0.18),
  (0.76, -0.02), (0.36, 0.18)
], -0.014, 0.014)
  | rot(0, 0, open_deg)

def place_iris(k) = _blade | rot(0, 0, k * 40) | move(0, 0, (k - 4) * 0.032) | rot(68, 0, -18)

i0 = place_iris(0) | mat("iris_0", color=(0.24, 0.25, 0.28), metallic=0.82, roughness=0.26)
i1 = place_iris(1) | mat("iris_1", color=(0.24, 0.25, 0.28), metallic=0.82, roughness=0.26)
i2 = place_iris(2) | mat("iris_2", color=(0.24, 0.25, 0.28), metallic=0.82, roughness=0.26)
i3 = place_iris(3) | mat("iris_3", color=(0.24, 0.25, 0.28), metallic=0.82, roughness=0.26)
i4 = place_iris(4) | mat("iris_4", color=(0.24, 0.25, 0.28), metallic=0.82, roughness=0.26)
i5 = place_iris(5) | mat("iris_5", color=(0.24, 0.25, 0.28), metallic=0.82, roughness=0.26)
i6 = place_iris(6) | mat("iris_6", color=(0.24, 0.25, 0.28), metallic=0.82, roughness=0.26)
i7 = place_iris(7) | mat("iris_7", color=(0.24, 0.25, 0.28), metallic=0.82, roughness=0.26)
i8 = place_iris(8) | mat("iris_8", color=(0.24, 0.25, 0.28), metallic=0.82, roughness=0.26)

# 瞳孔深处抛光暖铜微凸光学核心
core_lens = sphere(0.38)
  | scale(1.0, 1.0, 0.42)
  | move(0, 0, -0.08)
  | smooth(angle=60)
  | rot(68, 0, -18)
  | mat("amber_lens", color=(0.90, 0.46, 0.24), metallic=0.92, roughness=0.14, emissive=(0.85, 0.34, 0.12), emissive_strength=0.35)`,
  },
  {
    id: "kintsugi-stele",
    name: "裂石金缮碑",
    category: "简历",
    ops: "extrude2d · bevel · flute",
    summary: "首屏方案 C：极简粗野主义雕塑——修长竖槽暖石灰石 × 斜切悬移黑曜石 × 裂隙悬浮红铜光刃",
    unit: "m",
    params: [
      { key: "cleave_gap", label: "斜切裂隙间距", unit: "m", min: 0.08, max: 0.34, step: 0.02, defaultValue: 0.14 },
    ],
    code: `units("m")
cleave_gap = 0.14

def flute_x(n) = [(-0.42 + i * 0.105, -0.24, -0.82) for i in range(n)]

# 下半部：带 9 道微距竖槽的哑光暖石灰石基碑
lower_stele = extrude2d([(-0.56, -1.65), (0.56, -1.65), (0.56, 0.46), (-0.56, -0.34)], -0.24, 0.24)
  | rot(90, 0, 0)
  | bevel(all, 0.028, segs=3)
  | cut(box(0.032, 0.06, 1.24), at=flute_x(9))
  | mat("warm_travertine", color=(0.88, 0.84, 0.78), metallic=0.05, roughness=0.44)

# 上半部：沿 35° 斜面微微错位悬浮的镜面黑曜石块
upper_stele = extrude2d([(-0.56, -0.34), (0.56, 0.46), (0.56, 1.65), (-0.56, 1.65)], -0.24, 0.24)
  | rot(90, 0, 0)
  | bevel(all, 0.028, segs=3)
  | move(0.08, -0.04, cleave_gap)
  | mat("satin_obsidian", color=(0.12, 0.12, 0.13), metallic=0.72, roughness=0.22)

# 裂隙正中悬浮的微发光红铜金缮薄刃
copper_seam = extrude2d([(-0.50, -0.30), (0.50, 0.415), (0.50, 0.445), (-0.50, -0.27)], -0.20, 0.20)
  | rot(90, 0, 0)
  | move(0.04, -0.02, cleave_gap * 0.36)
  | mat("molten_kintsugi", color=(0.92, 0.50, 0.28), metallic=0.95, roughness=0.14, emissive=(0.90, 0.38, 0.14), emissive_strength=0.45)`,
  },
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
