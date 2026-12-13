import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { loadSculta } from "sculta-3d";

const OUT_DIR = resolve(process.cwd(), "output");

const MODELS = {
  nobita_house: `units("m")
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
  | mat("balcony_rail", color=(0.48, 0.32, 0.18), roughness=0.68)`,

  spur_gears: `units("mm")
m = 2.0
z1 = 12
z2 = 24
h = 8.0
cd = m * (z1 + z2) / 2
def ring(n, r, z=0) = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n), z) for i in range(n)]
_hole = cyl(2.5, h + 4)
pinion = gear(z1, module=m, h=h, bore=3.2, z0=0)
  | mat("steel", color=(0.62, 0.69, 0.78), metallic=0.88, roughness=0.25)
wheel = gear(z2, module=m, h=h, bore=4.2, z0=0)
  | cut(_hole, at=ring(6, 13.5, h / 2))
  | rot(0, 0, 180 / z2)
  | move(cd, 0, 0)
  | mat("brass", color=(0.82, 0.66, 0.28), metallic=0.86, roughness=0.28)`,
};

await mkdir(OUT_DIR, { recursive: true });
const engine = await loadSculta();

for (const [name, code] of Object.entries(MODELS)) {
  const session = engine.createSession();
  try {
    const t0 = performance.now();
    const obs = session.eval(code, { strict: true });
    const evalMs = performance.now() - t0;
    const glb = session.exportSceneBytes("glb");
    const stl = session.exportSceneBytes("stl");
    const threemf = session.exportSceneBytes("3mf");
    const png = session.exportViewPngBytes({ scene: true, size: 768, view: "quad" });
    const svg = session.exportSceneSvg();
    const lint = session.lint();

    await Promise.all([
      writeFile(resolve(OUT_DIR, `${name}.glb`), glb),
      writeFile(resolve(OUT_DIR, `${name}.stl`), stl),
      writeFile(resolve(OUT_DIR, `${name}.3mf`), threemf),
      writeFile(resolve(OUT_DIR, `${name}.png`), png),
      writeFile(resolve(OUT_DIR, `${name}.svg`), svg, "utf8"),
    ]);

    const partCount = Object.keys(obs.parts).length;
    console.log(
      `[OK] ${name}: eval=${evalMs.toFixed(1)}ms | parts=${partCount} | lint=${lint.clean ? "clean" : lint.findings.length + " findings"} | glb=${glb.byteLength}B | png=${png.byteLength}B`
    );
  } finally {
    session.free();
  }
}

console.log(`Done. Exported files to ${OUT_DIR}`);
