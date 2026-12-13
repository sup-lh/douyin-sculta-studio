import { useState } from "react";
import { Play, ExternalLink } from "lucide-react";
import { scultaRuntime, type BenchmarkEntry } from "../lib/scultaClient";
import { MODEL_PRESETS } from "../lib/presets";
import { AnimatedNumber } from "./AnimatedNumber";

interface BenchmarkViewProps {
  wasmBytes: number;
  initMs: number;
  onJumpToModel: (id: string) => void;
}

const REFERENCE_ROWS = [
  {
    metric: "程序安装体积",
    blender: "953 MB",
    sculta: "~1.7 MB 原生 / 1.2 MB WASM",
    delta: "缩小 ~530×",
    scultaPct: 0.8,
  },
  {
    metric: "冷启动求值 + 导出 GLB",
    blender: "1,306.8 ms",
    sculta: "15.3 ms（8 模型套件）",
    delta: "提速 77×–89×",
    scultaPct: 1.4,
  },
  {
    metric: "峰值内存占用（RSS）",
    blender: "223 MB",
    sculta: "6.1 MB（macOS）",
    delta: "降低 ~36×",
    scultaPct: 2.8,
  },
  {
    metric: "12 模型平均输出 Token",
    blender: "294,661",
    sculta: "84,551",
    delta: "节省 3.49×",
    scultaPct: 28.7,
  },
  {
    metric: "跨实验室建模通过率（P@3）",
    blender: "79.1%",
    sculta: "95.5% – 100%",
    delta: "+16.4 pp",
    scultaPct: 95.5,
  },
];

export function BenchmarkView({ wasmBytes, initMs, onJumpToModel }: BenchmarkViewProps) {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<BenchmarkEntry[] | null>(null);

  const handleRunLocal = async () => {
    setRunning(true);
    try {
      const data = await scultaRuntime.runLocalBenchmark();
      setResults(data);
    } finally {
      setRunning(false);
    }
  };

  const totalEvalMs = results ? results.reduce((sum, r) => sum + r.evalMs, 0) : 0;
  const maxEvalMs = results ? Math.max(...results.map((r) => r.evalMs + r.glbMs), 1) : 1;

  return (
    <div className="mx-auto w-full max-w-[1180px] px-6 py-8 md:px-10">
      {/* Asymmetric Breakout Hero (Big x Medium x Small crossing horizontal datum) */}
      <section className="relative pb-9">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[540px]">
            <h1 className="text-[28px] font-semibold tracking-[-0.03em] text-[#090e18] md:text-[34px]">
              为 AI 智能体重构无头 3D 建模内核
            </h1>
            <p className="mt-2.5 text-[14px] leading-relaxed text-[#64748b]">
              上游开源项目为{" "}
              <a
                href="https://github.com/wrong-nebula/sculta"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#090e18] underline decoration-[#cbd5e1] underline-offset-4 hover:decoration-[#1e40af]"
              >
                wrong-nebula/sculta
                <ExternalLink size={12} />
              </a>
              （GPL-3.0，纯 Rust 编写）。本工坊直接在浏览器加载其{" "}
              <span className="font-mono-qp text-[#090e18]">
                {(wasmBytes / (1024 * 1024)).toFixed(2)} MB
              </span>{" "}
              WASM 内核（冷启动{" "}
              <span className="font-mono-qp text-[#090e18]">{initMs.toFixed(0)} ms</span>
              ），无需安装 Blender 或独立显卡即可执行水密布尔建模、CPU 四视图渲染与多格式导出。
            </p>
          </div>

          <button
            type="button"
            className="qp-btn qp-btn-primary h-9 px-4 text-[13px]"
            disabled={running}
            onClick={handleRunLocal}
          >
            <Play size={13} />
            <span>{running ? `正在本机 CPU 实测 ${MODEL_PRESETS.length} 组模型...` : "运行本机 WASM 实测"}</span>
          </button>
        </div>

        {/* Architectural Datum Crossing Composition (Zero Equal Cards) */}
        <div className="relative mt-10 grid grid-cols-1 gap-8 md:grid-cols-[1.35fr_0.9fr_0.75fr] md:items-end">
          {/* Continuous Swiss Datum Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 hidden border-t border-[#cbd5e1] md:block"
            style={{ top: "54%" }}
          />

          {/* Giant Primary Anchor crossing datum */}
          <div className="relative z-10 pr-4">
            <div className="inline-flex items-baseline gap-0.5 bg-white pr-4">
              <span className="text-[72px] leading-[0.9] font-bold tracking-[-0.045em] text-[#090e18] tabular-nums md:text-[92px]">
                89
              </span>
              <span className="font-serif-qp text-[46px] italic leading-none text-[#1e40af] md:text-[56px]">
                ×
              </span>
            </div>
            <div className="mt-3 text-[13.5px] font-medium text-[#1e293b]">
              冷启动建模与 GLB 导出提速
            </div>
          </div>

          {/* Medium Counterweight lifted above datum */}
          <div className="relative z-10 md:pb-8">
            <div className="inline-flex items-baseline gap-1 bg-white px-2">
              <span className="text-[42px] leading-none font-semibold tracking-[-0.035em] text-[#090e18] tabular-nums md:text-[50px]">
                530×
              </span>
            </div>
            <div className="mt-2 px-2 text-[13px] text-[#64748b]">
              对比 953 MB 无头 Blender 体积缩减
            </div>
          </div>

          {/* Compact Anchor grounded below datum */}
          <div className="relative z-10 md:pt-10">
            <div className="inline-flex items-baseline gap-1 bg-white px-2">
              <span className="text-[28px] leading-none font-semibold tracking-[-0.025em] text-[#090e18] tabular-nums">
                1 / 36
              </span>
            </div>
            <div className="mt-1.5 px-2 text-[12.5px] text-[#64748b]">
              峰值内存降至 6.1 MB（macOS）
            </div>
          </div>
        </div>
      </section>

      {/* Live Local WASM Benchmark Vessel (#F8FAFC Single Focal Vessel) */}
      <section className="relative overflow-hidden rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc]">
        <div
          aria-hidden="true"
          className="h-[2px] w-full"
          style={{
            background: "linear-gradient(90deg, #090e18 0%, #1e40af 52%, #090e18 100%)",
          }}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e9f0] px-5 py-3.5">
          <h2 className="text-[15px] font-semibold tracking-[-0.02em] text-[#090e18]">
            本机浏览器实测成绩
          </h2>
          {results && (
            <div className="flex items-center gap-5 font-mono-qp text-[12px] text-[#1e293b]">
              <span>
                {results.length} 模型总求值{" "}
                <strong className="text-[#090e18]">
                  <AnimatedNumber value={totalEvalMs} decimals={1} suffix=" ms" />
                </strong>
              </span>
              <span className="qp-dot-status">
                <span className="qp-dot" style={{ background: "var(--qp-pos)" }} />
                <span>
                  {results.filter((r) => r.watertight).length}/{results.length} 水密
                </span>
              </span>
            </div>
          )}
        </div>

        {!results ? (
          <div className="flex flex-col items-start justify-between gap-4 px-5 py-7 sm:flex-row sm:items-center">
            <div className="text-[13px] text-[#64748b]">
              点击按钮在当前设备的浏览器线程里逐一运行 {MODEL_PRESETS.length} 组真实 Sculta-Pipe 场景，实测建模、GLB 导出与 CPU 软渲染耗时。
            </div>
            <button
              type="button"
              className="qp-btn"
              disabled={running}
              onClick={handleRunLocal}
            >
              <Play size={13} />
              <span>{running ? "执行中..." : "立即实测"}</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto px-5 py-3">
            <table className="mw-table">
              <thead>
                <tr>
                  <th>模型场景</th>
                  <th className="num">部件</th>
                  <th className="num">三角面</th>
                  <th className="num">求值</th>
                  <th className="num">GLB 导出</th>
                  <th className="num">CPU 四视图</th>
                  <th>耗时分布</th>
                  <th>水密 / 质检</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => {
                  const pct = Math.max(4, Math.round(((r.evalMs + r.glbMs) / maxEvalMs) * 100));
                  return (
                    <tr
                      key={r.id}
                      className="cursor-pointer transition-colors hover:bg-[#f1f5f9]"
                      onClick={() => onJumpToModel(r.id)}
                    >
                      <td className="font-medium text-[#090e18]">{r.name}</td>
                      <td className="num">{r.parts}</td>
                      <td className="num">{r.triangles.toLocaleString("en-US")}</td>
                      <td className="num text-[#090e18]">{r.evalMs.toFixed(1)} ms</td>
                      <td className="num">{r.glbMs.toFixed(1)} ms</td>
                      <td className="num">{r.pngMs.toFixed(1)} ms</td>
                      <td className="w-[150px]">
                        <div className="h-[4px] w-full overflow-hidden rounded-full bg-[#e4e9f0]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              background:
                                r.evalMs > 100 ? "var(--brand-cobalt)" : "var(--qp-ink)",
                            }}
                          />
                        </div>
                      </td>
                      <td>
                        <span className="qp-dot-status">
                          <span
                            className="qp-dot"
                            style={{
                              background:
                                r.watertight && r.lintClean ? "var(--qp-pos)" : "var(--qp-warn)",
                            }}
                          />
                          <span className="font-mono-qp text-[11.5px]">
                            {r.watertight ? "WT=ok" : "WT=err"} · {r.lintClean ? "0 告警" : "有提示"}
                          </span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Open-Canvas Official Reference Ledger */}
      <section className="mt-9 border-t border-[#e4e9f0] pt-7">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#090e18]">
            无头 Blender 5.3（bpy）与 Sculta 基准对照
          </h2>
          <span className="font-mono-qp text-[11.5px] text-[#64748b]">
            数据来源：wrong-nebula/sculta 官方评测
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="mw-table">
            <thead>
              <tr>
                <th>评测维度</th>
                <th className="num">Blender 5.3（bpy）</th>
                <th className="num">Sculta（Rust）</th>
                <th className="num">实测变化</th>
              </tr>
            </thead>
            <tbody>
              {REFERENCE_ROWS.map((row) => (
                <tr key={row.metric}>
                  <td className="font-medium text-[#090e18]">{row.metric}</td>
                  <td className="num text-[#64748b]">{row.blender}</td>
                  <td className="num font-medium text-[#090e18]">{row.sculta}</td>
                  <td className="num font-semibold text-[#0d9488]">{row.delta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
