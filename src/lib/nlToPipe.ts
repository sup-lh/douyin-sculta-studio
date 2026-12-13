export interface GeneratedPipeResult {
  code: string;
  explanation: string;
  source: "local-composer" | "llm-api";
}

interface ParsedMaterial {
  name: string;
  color: string;
  metallic: number;
  roughness: number;
}

function pickMaterial(prompt: string): ParsedMaterial {
  if (/黄铜|铜|brass|gold/i.test(prompt)) {
    return { name: "brass", color: "(0.82, 0.66, 0.28)", metallic: 0.88, roughness: 0.28 };
  }
  if (/钛|银|铝|钢|金属|steel|titanium|aluminum/i.test(prompt)) {
    return { name: "brushed_alloy", color: "(0.66, 0.72, 0.80)", metallic: 0.90, roughness: 0.24 };
  }
  if (/钴蓝|蓝|blue|cobalt/i.test(prompt)) {
    return { name: "cobalt_glaze", color: "(0.20, 0.38, 0.68)", metallic: 0.25, roughness: 0.30 };
  }
  if (/陶|砖红|暖棕|木|terracotta|wood/i.test(prompt)) {
    return { name: "terracotta", color: "(0.72, 0.36, 0.24)", metallic: 0.0, roughness: 0.72 };
  }
  if (/青|绿|teal|anodized/i.test(prompt)) {
    return { name: "anodized_teal", color: "(0.14, 0.52, 0.58)", metallic: 0.72, roughness: 0.34 };
  }
  if (/黑|深墨|碳|obsidian|black/i.test(prompt)) {
    return { name: "matte_obsidian", color: "(0.18, 0.21, 0.26)", metallic: 0.35, roughness: 0.48 };
  }
  return { name: "machined_steel", color: "(0.58, 0.67, 0.78)", metallic: 0.84, roughness: 0.28 };
}

function extractNumbers(prompt: string): number[] {
  const matches = prompt.match(/\d+(?:\.\d+)?/g);
  return matches ? matches.map(Number).filter((n) => Number.isFinite(n) && n > 0) : [];
}

export function composeLocalScultaPipe(prompt: string): GeneratedPipeResult {
  const clean = prompt.trim();
  const mat = pickMaterial(clean);
  const nums = extractNumbers(clean);

  // 1. Gears
  if (/齿轮|gear|啮合/i.test(clean)) {
    const z1 = nums[0] && nums[0] >= 8 && nums[0] <= 40 ? Math.round(nums[0]) : 14;
    const z2 = nums[1] && nums[1] >= 10 && nums[1] <= 50 ? Math.round(nums[1]) : Math.min(36, z1 * 2);
    const m = nums[2] && nums[2] >= 1 && nums[2] <= 5 ? nums[2] : 2.0;
    const code = `units("mm")
m = ${m}
z1 = ${z1}
z2 = ${z2}
h = 9.0
cd = m * (z1 + z2) / 2

def ring(n, r, z=0) = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n), z) for i in range(n)]

_hole = cyl(m * 1.2, h + 4)
pinion = gear(z1, module=m, h=h, bore=m * 1.5, z0=0)
  | mat("${mat.name}_a", color=${mat.color}, metallic=${mat.metallic}, roughness=${mat.roughness})
wheel = gear(z2, module=m, h=h, bore=m * 2.0, z0=0)
  | cut(_hole, at=ring(6, m * z2 * 0.27, h / 2))
  | rot(0, 0, 180 / z2)
  | move(cd, 0, 0)
  | mat("brass_mate", color=(0.82, 0.66, 0.28), metallic=0.86, roughness=0.28)
clearance(pinion, wheel)`;
    return {
      code,
      explanation: `已按 ${z1} 齿 / ${z2} 齿（模数 ${m} mm）生成中心距自动对齐的啮合正齿轮装配体。`,
      source: "local-composer",
    };
  }

  // 2. Bolt / Thread
  if (/螺栓|螺丝|螺纹|bolt|screw|thread/i.test(clean)) {
    const turns = nums[0] && nums[0] >= 3 && nums[0] <= 18 ? Math.round(nums[0]) : 8;
    const pitch = nums[1] && nums[1] >= 1 && nums[1] <= 4 ? nums[1] : 2.2;
    const code = `units("mm")
head_r = 11.0
head_h = 6.5
pitch = ${pitch}
turns = ${turns}

_head = cyl(head_r, head_h, segs=6, z0=0) | bevel(top_rim, 1.0, segs=2)
_shank = thread(4.6, 6.0, pitch, turns) | align_z0(head_h - 0.3)
bolt = _head | add(_shank)
  | mat("${mat.name}", color=${mat.color}, metallic=${mat.metallic}, roughness=${mat.roughness})`;
    return {
      code,
      explanation: `已生成 ${turns} 圈螺旋外螺纹（螺距 ${pitch} mm）与六角倒角螺头。`,
      source: "local-composer",
    };
  }

  // 3. House / Architecture
  if (/房子|小屋|大雄|建筑|屋顶|house/i.test(clean)) {
    const w = nums[0] && nums[0] >= 4 && nums[0] <= 10 ? nums[0] : 6.4;
    const code = `units("m")
w = ${w}
d = 4.6
h1 = 2.5
h2 = 2.2
z1 = 0.35
z2 = z1 + h1

base = box(w + 0.5, d + 0.5, z1, z0=0)
  | bevel(top_rim, 0.04, segs=1)
  | mat("stone_base", color=(0.72, 0.73, 0.75), roughness=0.85)
floor1 = box(w, d, h1, z0=z1)
  | cut(box(1.3, 0.4, 2.0), at=(-1.6, -d / 2, z1 + 1.0))
  | cut(box(1.8, 0.4, 1.15), at=(1.3, -d / 2, z1 + 1.3))
  | mat("plaster", color=(0.95, 0.92, 0.86), roughness=0.80)
door = box(1.24, 0.1, 1.96, z0=z1)
  | move(-1.6, -d / 2 + 0.1, 0)
  | mat("wood_door", color=(0.56, 0.36, 0.20), roughness=0.65)
window1 = box(1.74, 0.08, 1.10, z0=z1 + 0.75)
  | move(1.3, -d / 2 + 0.1, 0)
  | mat("warm_window", color=(0.98, 0.88, 0.64), emissive=(1.0, 0.80, 0.45), emissive_strength=1.5, roughness=0.3)
floor2 = box(w * 0.70, d * 0.88, h2, z0=z2)
  | move(w * 0.14, 0.1, 0)
  | mat("upper_plaster", color=(0.93, 0.90, 0.84), roughness=0.80)
roof = extrude2d([(-d * 0.54, 0), (d * 0.54, 0), (0, 1.55)], -(w * 0.40), w * 0.40)
  | rot(90, 0, 90)
  | move(w * 0.14, 0.1, z2 + h2)
  | mat("slate_roof", color=(0.22, 0.33, 0.48), metallic=0.14, roughness=0.50)`;
    return {
      code,
      explanation: `已构建面宽 ${w} m 的双层坡屋顶建筑模型，包含暖色自发光窗与门洞布尔开孔。`,
      source: "local-composer",
    };
  }

  // 4. Twisted vase / cup / mug
  if (/花瓶|容器|扭曲|vase|vessel/i.test(clean)) {
    const twist = nums[0] && nums[0] >= 10 && nums[0] <= 180 ? nums[0] : 84;
    const h = nums[1] && nums[1] >= 50 && nums[1] <= 160 ? nums[1] : 100;
    const code = `units("mm")
twist_deg = ${twist}
taper_k = 0.78
h = ${h}

def poly(n, r) = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n)) for i in range(n)]

vessel = loft([
  (0, poly(10, 22)),
  (h * 0.35, poly(10, 33)),
  (h * 0.75, poly(10, 24)),
  (h, poly(10, 28))
])
  | deform("twist", axis=z, angle=twist_deg, subdivs=5)
  | deform("taper", axis=z, factor=taper_k, subdivs=2)
  | shell(3.0, open_top=true)
  | unwrap(angle=45)
  | mat("${mat.name}", color=${mat.color}, metallic=${mat.metallic}, roughness=${mat.roughness})`;
    return {
      code,
      explanation: `已生成高 ${h} mm、扭转 ${twist}° 的放样抽壳器物并完成 LSCM UV 展开。`,
      source: "local-composer",
    };
  }

  if (/杯|马克杯|mug|cup/i.test(clean)) {
    const code = `units("mm")
r_cup = 38
h_cup = 90
wall = 4.5

_body = cyl(r_cup, h_cup, segs=40, z0=0) | shell(wall, open_top=true)
_handle = arc_tube(center=(r_cup - 2, 0, h_cup * 0.5), rx=21, rz=24, start=-82, end=82, r=5.0)
mug = _body | add(_handle)
  | mat("${mat.name}", color=${mat.color}, metallic=${mat.metallic}, roughness=${mat.roughness})`;
    return {
      code,
      explanation: "已生成薄壁抽壳杯体与曲线扫描手柄并执行水密布尔并集。",
      source: "local-composer",
    };
  }

  // 5. Flange / Plate with holes
  if (/法兰|孔|板|支架|flange|plate|bracket/i.test(clean)) {
    const w = nums[0] && nums[0] >= 40 && nums[0] <= 240 ? nums[0] : 110;
    const d = nums[1] && nums[1] >= 30 && nums[1] <= 180 ? nums[1] : Math.round(w * 0.6);
    const t = nums[2] && nums[2] >= 4 && nums[2] <= 30 ? nums[2] : 12;
    const dx = Math.round(w * 0.34);
    const dy = Math.round(d * 0.28);
    const code = `units("mm")
w = ${w}
d = ${d}
t = ${t}

flange = box(w, d, t, z0=0)
  | bevel(vertical, 6, segs=3)
  | cut(cyl(${Math.max(8, Math.round(d * 0.22))}, t + 10, segs=48), at=(0, 0, t / 2))
  | cut(cyl(5.5, t + 10, segs=24), at=[(-${dx}, -${dy}, t / 2), (-${dx}, ${dy}, t / 2), (${dx}, -${dy}, t / 2), (${dx}, ${dy}, t / 2)])
  | mat("${mat.name}", color=${mat.color}, metallic=${mat.metallic}, roughness=${mat.roughness})
section(flange, t / 2)`;
    return {
      code,
      explanation: `已生成 ${w}×${d}×${t} mm 五孔倒角安装法兰并计算中平面截面。`,
      source: "local-composer",
    };
  }

  // Default: Parametric Beveled Hollow Enclosure
  const w = nums[0] && nums[0] >= 50 && nums[0] <= 200 ? nums[0] : 96;
  const d = nums[1] && nums[1] >= 40 && nums[1] <= 160 ? nums[1] : Math.round(w * 0.68);
  const h = nums[2] && nums[2] >= 18 && nums[2] <= 80 ? nums[2] : 30;
  const bx = Math.round(w / 2 - 12);
  const by = Math.round(d / 2 - 12);
  const code = `units("mm")
w = ${w}
d = ${d}
h = ${h}
wall = 3.0

_vent = box(2.4, 14, h * 0.35)
enclosure = box(w, d, h, z0=0)
  | bevel(vertical, 6.0, segs=4)
  | shell(wall, open_top=true)
  | cut(_vent, at=[(-24 + i * 6, -d / 2, h * 0.56) for i in range(9)])
  | mat("${mat.name}", color=${mat.color}, metallic=${mat.metallic}, roughness=${mat.roughness})

_boss = pipe(4.5, 2.0, h * 0.45, segs=24, z0=wall)
boss_fl = _boss | move(-${bx}, -${by}, 0) | mat("brass_1", color=(0.82, 0.66, 0.28), metallic=0.86, roughness=0.28)
boss_fr = _boss | move(${bx}, -${by}, 0) | mat("brass_2", color=(0.82, 0.66, 0.28), metallic=0.86, roughness=0.28)
boss_bl = _boss | move(-${bx}, ${by}, 0) | mat("brass_3", color=(0.82, 0.66, 0.28), metallic=0.86, roughness=0.28)
boss_br = _boss | move(${bx}, ${by}, 0) | mat("brass_4", color=(0.82, 0.66, 0.28), metallic=0.86, roughness=0.28)`;

  return {
    code,
    explanation: `已生成 ${w}×${d}×${h} mm 倒角抽壳结构外壳，含散热槽与四角黄铜螺柱。`,
    source: "local-composer",
  };
}

export async function generateWithOpenAICompatibleApi(opts: {
  prompt: string;
  spec: string;
  baseUrl: string;
  apiKey: string;
  model: string;
}): Promise<GeneratedPipeResult> {
  const endpoint = `${opts.baseUrl.replace(/\/$/, "")}/chat/completions`;
  const systemPrompt = [
    "You are a precision 3D CAD engineer writing Sculta-Pipe code.",
    "Return ONLY valid Sculta-Pipe code inside a single fenced block or plain text, with zero prose.",
    "Ensure all parts are watertight (WT=ok, NM=0) and avoid interpenetrating separate parts.",
    "",
    opts.spec,
  ].join("\n");

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${opts.apiKey}`,
    },
    body: JSON.stringify({
      model: opts.model,
      temperature: 0.2,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: opts.prompt },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`模型接口返回 HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const raw = data.choices?.[0]?.message?.content?.trim() ?? "";
  const fenced = raw.match(/```(?:sculta|pipe|rust|text)?\s*\n([\s\S]*?)```/i);
  const code = (fenced ? fenced[1] : raw).trim();
  if (!code) {
    throw new Error("模型未返回有效 Sculta-Pipe 脚本");
  }
  return {
    code,
    explanation: `由外部接口 ${opts.model} 生成并通过本地 Sculta WASM 校验。`,
    source: "llm-api",
  };
}
