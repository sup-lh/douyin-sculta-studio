import { loadSculta } from "sculta-3d/edge";
import type {
  ScultaEngine,
  ScultaExportFormat,
  ScultaFeaturesResult,
  ScultaLintReport,
  ScultaObservation,
  ScultaSession,
  ScultaView,
} from "sculta-3d";
import scultaWasmUrl from "sculta-3d/sculta.wasm?url";
import { MODEL_PRESETS } from "./presets";

export interface EvalSnapshot {
  observation: ScultaObservation;
  lint: ScultaLintReport;
  featuresByPart: Record<string, ScultaFeaturesResult>;
  glbBytes: Uint8Array;
  evalMs: number;
  glbMs: number;
  totalTriangles: number;
  totalVertices: number;
  allWatertight: boolean;
  nonManifoldCount: number;
}

export interface CpuRenderResult {
  blobUrl: string;
  renderMs: number;
  byteLength: number;
  view: ScultaView;
}

export interface BenchmarkEntry {
  id: string;
  name: string;
  parts: number;
  evalMs: number;
  glbMs: number;
  pngMs: number;
  glbBytes: number;
  triangles: number;
  watertight: boolean;
  lintClean: boolean;
}

class ScultaRuntimeManager {
  private engine: ScultaEngine | null = null;
  private session: ScultaSession | null = null;
  private wasmBytes = 0;
  private initMs = 0;
  private initPromise: Promise<void> | null = null;

  async init(): Promise<{ wasmBytes: number; initMs: number }> {
    if (this.engine && this.session) {
      return { wasmBytes: this.wasmBytes, initMs: this.initMs };
    }
    if (!this.initPromise) {
      this.initPromise = (async () => {
        const t0 = performance.now();
        const res = await fetch(scultaWasmUrl);
        if (!res.ok) {
          throw new Error(`无法加载 Sculta WASM 内核 (${res.status})`);
        }
        const buf = await res.arrayBuffer();
        this.wasmBytes = buf.byteLength;
        this.engine = await loadSculta(buf);
        this.session = this.engine.createSession();
        this.initMs = performance.now() - t0;
      })();
    }
    await this.initPromise;
    return { wasmBytes: this.wasmBytes, initMs: this.initMs };
  }

  getWasmBytes(): number {
    return this.wasmBytes;
  }

  getInitMs(): number {
    return this.initMs;
  }

  getSpec(): string {
    if (!this.engine) return "";
    return this.engine.spec();
  }

  private requireSession(): ScultaSession {
    if (!this.session) {
      throw new Error("Sculta WASM 会话尚未初始化");
    }
    return this.session;
  }

  private collectSnapshot(observation: ScultaObservation, evalMs: number): EvalSnapshot {
    const session = this.requireSession();
    const tGlb0 = performance.now();
    const glbBytes = session.exportSceneBytes("glb");
    const glbMs = performance.now() - tGlb0;
    const lint = session.lint();

    const featuresByPart: Record<string, ScultaFeaturesResult> = {};
    let totalTriangles = 0;
    let totalVertices = 0;
    let allWatertight = true;
    let nonManifoldCount = 0;

    for (const [partName, inv] of Object.entries(observation.parts)) {
      totalTriangles += inv.tris;
      totalVertices += inv.verts;
      if (!inv.watertight) allWatertight = false;
      nonManifoldCount += inv.non_manifold_edges;
      try {
        featuresByPart[partName] = session.features(partName);
      } catch {
        // Some degenerate or helper geometries may skip feature lifting
      }
    }

    return {
      observation,
      lint,
      featuresByPart,
      glbBytes,
      evalMs,
      glbMs,
      totalTriangles,
      totalVertices,
      allWatertight,
      nonManifoldCount,
    };
  }

  async evaluateFresh(code: string, strict: boolean): Promise<EvalSnapshot> {
    await this.init();
    const session = this.requireSession();
    session.tx("reset");
    const t0 = performance.now();
    const observation = session.eval(code, { strict });
    const evalMs = performance.now() - t0;
    session.tx("checkpoint", "clean");
    return this.collectSnapshot(observation, evalMs);
  }

  async evaluateIncremental(code: string, strict: boolean): Promise<EvalSnapshot> {
    await this.init();
    const session = this.requireSession();
    const t0 = performance.now();
    const observation = session.eval(code, { strict });
    const evalMs = performance.now() - t0;
    return this.collectSnapshot(observation, evalMs);
  }

  tx(action: "checkpoint" | "rollback" | "undo" | "reset", tag?: string): string {
    const session = this.requireSession();
    return session.tx(action, tag);
  }

  inspectSnapshot(preserveEvalMs?: number): EvalSnapshot {
    const session = this.requireSession();
    const t0 = performance.now();
    const observation = session.inspect();
    const evalMs = preserveEvalMs ?? performance.now() - t0;
    return this.collectSnapshot(observation, evalMs);
  }

  testStrictRollback(preserveEvalMs?: number): { caught: boolean; message: string; snapshot: EvalSnapshot } {
    const session = this.requireSession();
    const obsBefore = session.inspect();
    const partNames = Object.keys(obsBefore.parts);
    const target = partNames[0] ?? "part";
    const brokenExpr = `${target} = ${target} | shell(9999)`;
    try {
      session.eval(brokenExpr, { strict: true });
      return {
        caught: false,
        message: "未触发几何违例",
        snapshot: this.inspectSnapshot(preserveEvalMs),
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        caught: true,
        message,
        snapshot: this.inspectSnapshot(preserveEvalMs),
      };
    }
  }

  renderCpuPreview(view: ScultaView, size = 768): CpuRenderResult {
    const session = this.requireSession();
    const t0 = performance.now();
    const bytes = session.exportViewPngBytes({
      scene: true,
      size,
      view,
    });
    const renderMs = performance.now() - t0;
    const blob = new Blob([new Uint8Array(bytes)], { type: "image/png" });
    const blobUrl = URL.createObjectURL(blob);
    return {
      blobUrl,
      renderMs,
      byteLength: bytes.byteLength,
      view,
    };
  }

  renderSvgBlueprint(): { svg: string; renderMs: number } {
    const session = this.requireSession();
    const t0 = performance.now();
    const svg = session.exportSceneSvg();
    const renderMs = performance.now() - t0;
    return { svg, renderMs };
  }

  exportFile(format: ScultaExportFormat, filenameBase: string): { filename: string; bytes: number } {
    const session = this.requireSession();
    let blob: Blob;
    let byteLength = 0;

    if (format === "svg") {
      const svg = session.exportSceneSvg();
      blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      byteLength = blob.size;
    } else if (format === "png") {
      const png = session.exportViewPngBytes({ scene: true, size: 1024, view: "quad" });
      blob = new Blob([new Uint8Array(png)], { type: "image/png" });
      byteLength = png.byteLength;
    } else {
      const bytes = session.exportSceneBytes(format);
      const mimeMap: Record<string, string> = {
        glb: "model/gltf-binary",
        stl: "model/stl",
        "3mf": "model/3mf",
        step: "application/step",
        stp: "application/step",
        obj: "text/plain;charset=utf-8",
      };
      blob = new Blob([new Uint8Array(bytes)], { type: mimeMap[format] ?? "application/octet-stream" });
      byteLength = bytes.byteLength;
    }

    const filename = `${filenameBase}.${format}`;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    return { filename, bytes: byteLength };
  }

  async runLocalBenchmark(): Promise<BenchmarkEntry[]> {
    await this.init();
    if (!this.engine) throw new Error("WASM 引擎未就绪");
    const results: BenchmarkEntry[] = [];

    for (const preset of MODEL_PRESETS) {
      const benchSession = this.engine.createSession();
      try {
        const tEval0 = performance.now();
        const obs = benchSession.eval(preset.code, { strict: true });
        const evalMs = performance.now() - tEval0;

        const tGlb0 = performance.now();
        const glb = benchSession.exportSceneBytes("glb");
        const glbMs = performance.now() - tGlb0;

        const tPng0 = performance.now();
        benchSession.exportViewPngBytes({ scene: true, size: 512, view: "quad" });
        const pngMs = performance.now() - tPng0;

        const lint = benchSession.lint();
        const parts = Object.values(obs.parts);
        results.push({
          id: preset.id,
          name: preset.name,
          parts: parts.length,
          evalMs,
          glbMs,
          pngMs,
          glbBytes: glb.byteLength,
          triangles: parts.reduce((acc, p) => acc + p.tris, 0),
          watertight: parts.every((p) => p.watertight && p.non_manifold_edges === 0),
          lintClean: lint.clean,
        });
      } finally {
        benchSession.free();
      }
    }

    return results;
  }
}

export const scultaRuntime = new ScultaRuntimeManager();
