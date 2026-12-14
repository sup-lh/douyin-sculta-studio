import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import {
  Box,
  Play,
  Download,
  Search,
  ShieldCheck,
  ShieldAlert,
  Bookmark,
  Undo2,
  RotateCcw,
  Bot,
  Command,
  Sliders,
  Code2,
  ScanSearch,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import type { ScultaExportFormat, ScultaView } from "sculta-3d";
import {
  MODEL_PRESETS,
  MATERIAL_SWATCHES,
  PIPE_SNIPPETS,
  readScalarParam,
  updateScalarParam,
  patchFirstMaterial,
  type PresetCategory,
} from "./lib/presets";
import { scultaRuntime, type CpuRenderResult, type EvalSnapshot } from "./lib/scultaClient";
import { ThreeViewport } from "./components/ThreeViewport";
import { QuietSelect, type QuietSelectOption } from "./components/QuietSelect";
import { CommandPalette } from "./components/CommandPalette";
import { AgentMcpDrawer } from "./components/AgentMcpDrawer";
import { BenchmarkView } from "./components/BenchmarkView";
import { AnimatedNumber } from "./components/AnimatedNumber";

type AppRoute = "studio" | "benchmark";
type ViewportMode = "3d" | "cpu" | "svg";
type VesselTab = "code" | "inspect" | "params";

const EXPORT_OPTIONS: QuietSelectOption<ScultaExportFormat>[] = [
  { value: "glb", label: "GLB 场景模型", meta: "glTF 2.0" },
  { value: "stl", label: "STL 网格文件", meta: "3D 打印" },
  { value: "3mf", label: "3MF 制造封装", meta: "含单位" },
  { value: "step", label: "STEP 实体模型", meta: "ISO AP214" },
  { value: "obj", label: "OBJ 通用网格", meta: "Wavefront" },
  { value: "svg", label: "SVG 工程蓝图", meta: "1200×900" },
  { value: "png", label: "PNG 四视图渲染", meta: "CPU 软渲染" },
];

const CPU_VIEWS: { id: ScultaView; label: string }[] = [
  { id: "quad", label: "四视图" },
  { id: "iso", label: "等轴" },
  { id: "front", label: "正视" },
  { id: "right", label: "右视" },
  { id: "top", label: "顶视" },
];

const CATEGORIES: ("全部" | PresetCategory)[] = ["全部", "简历", "建筑", "机械", "工业"];

const SPRING_FAST = { type: "spring" as const, stiffness: 460, damping: 36, mass: 0.7 };

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>("studio");
  const [wasmReady, setWasmReady] = useState(false);
  const [wasmBytes, setWasmBytes] = useState(0);
  const [initMs, setInitMs] = useState(0);
  const [scultaSpec, setScultaSpec] = useState("");

  // Left rail state
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState<"全部" | PresetCategory>("全部");
  const [activePresetId, setActivePresetId] = useState<string>(MODEL_PRESETS[0].id);
  const [customTitle, setCustomTitle] = useState<string | null>(null);

  // Script & evaluation state
  const [code, setCode] = useState<string>(MODEL_PRESETS[0].code);
  const [strictMode, setStrictMode] = useState(true);
  const [snapshot, setSnapshot] = useState<EvalSnapshot | null>(null);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "warn"; text: string } | null>(null);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [sceneKey, setSceneKey] = useState<string>(MODEL_PRESETS[0].id);

  // Center viewport mode state
  const [viewportMode, setViewportMode] = useState<ViewportMode>("3d");
  const [cpuView, setCpuView] = useState<ScultaView>("quad");
  const [cpuRender, setCpuRender] = useState<CpuRenderResult | null>(null);
  const [svgBlueprint, setSvgBlueprint] = useState<{ svg: string; renderMs: number } | null>(null);

  // Right focal vessel tab
  const [vesselTab, setVesselTab] = useState<VesselTab>("code");

  // Material tuner local controls
  const [activeSwatchId, setActiveSwatchId] = useState<string>("steel");
  const [metallic, setMetallic] = useState<number>(0.88);
  const [roughness, setRoughness] = useState<number>(0.26);

  // Overlays
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const cpuUrlRef = useRef<string | null>(null);
  const sliderTimerRef = useRef<number | null>(null);

  const activePreset = useMemo(
    () => MODEL_PRESETS.find((p) => p.id === activePresetId) ?? MODEL_PRESETS[0],
    [activePresetId]
  );

  const filteredPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MODEL_PRESETS.filter((p) => {
      if (category !== "全部" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.ops.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, category]);

  const refreshAuxiliaryViews = useCallback(
    (mode: ViewportMode, view: ScultaView) => {
      if (mode === "cpu") {
        const res = scultaRuntime.renderCpuPreview(view, 768);
        if (cpuUrlRef.current) URL.revokeObjectURL(cpuUrlRef.current);
        cpuUrlRef.current = res.blobUrl;
        setCpuRender(res);
      } else if (mode === "svg") {
        const res = scultaRuntime.renderSvgBlueprint();
        setSvgBlueprint(res);
      }
    },
    []
  );

  const runCode = useCallback(
    async (
      nextCode: string,
      opts?: { strict?: boolean; newSceneKey?: string; silentNotice?: boolean }
    ) => {
      const useStrict = opts?.strict ?? strictMode;
      setEvalError(null);
      try {
        const snap = await scultaRuntime.evaluateFresh(nextCode, useStrict);
        setSnapshot(snap);
        if (opts?.newSceneKey) {
          setSceneKey(opts.newSceneKey);
        }
        const parts = Object.keys(snap.observation.parts);
        setSelectedPart((prev) => (prev && parts.includes(prev) ? prev : null));
        refreshAuxiliaryViews(viewportMode, cpuView);
        if (!opts?.silentNotice) {
          setNotice(null);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setEvalError(msg);
      }
    },
    [strictMode, viewportMode, cpuView, refreshAuxiliaryViews]
  );

  // Initial WASM kernel boot & initial model run
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const info = await scultaRuntime.init();
        if (!mounted) return;
        setWasmBytes(info.wasmBytes);
        setInitMs(info.initMs);
        setWasmReady(true);
        setScultaSpec(scultaRuntime.getSpec());
        const snap = await scultaRuntime.evaluateFresh(MODEL_PRESETS[0].code, true);
        if (!mounted) return;
        setSnapshot(snap);
      } catch (err) {
        if (!mounted) return;
        setEvalError(err instanceof Error ? err.message : String(err));
      }
    })();

    return () => {
      mounted = false;
      if (cpuUrlRef.current) {
        URL.revokeObjectURL(cpuUrlRef.current);
      }
    };
  }, []);

  // Re-render CPU / SVG when user switches mode or camera angle
  useEffect(() => {
    if (!wasmReady || !snapshot) return;
    if (viewportMode === "cpu" || viewportMode === "svg") {
      try {
        refreshAuxiliaryViews(viewportMode, cpuView);
      } catch {
        // Ignore if session empty
      }
    }
  }, [viewportMode, cpuView, wasmReady, snapshot, refreshAuxiliaryViews]);

  // Global keyboard shortcuts (Cmd+K, Cmd+Enter)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdkOpen((v) => !v);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && route === "studio") {
        e.preventDefault();
        void runCode(code);
        return;
      }
      if (!isEditableElement(e.target) && !cmdkOpen && !drawerOpen && route === "studio") {
        if (e.key === "1") setViewportMode("3d");
        if (e.key === "2") setViewportMode("cpu");
        if (e.key === "3") setViewportMode("svg");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [code, runCode, route, cmdkOpen, drawerOpen]);

  const handleSelectPreset = useCallback(
    (id: string) => {
      const preset = MODEL_PRESETS.find((p) => p.id === id);
      if (!preset) return;
      setActivePresetId(preset.id);
      setCustomTitle(null);
      setCode(preset.code);
      setNotice(null);
      setRoute("studio");
      void runCode(preset.code, { newSceneKey: `${preset.id}-${Date.now()}` });
    },
    [runCode]
  );

  const handleParamChange = (key: string, value: number) => {
    const nextCode = updateScalarParam(code, key, value);
    setCode(nextCode);
    if (sliderTimerRef.current) window.clearTimeout(sliderTimerRef.current);
    sliderTimerRef.current = window.setTimeout(() => {
      void runCode(nextCode, { silentNotice: true });
    }, 35);
  };

  const handleMaterialApply = (rgb: [number, number, number], m: number, r: number) => {
    const nextCode = patchFirstMaterial(code, rgb, m, r);
    setCode(nextCode);
    void runCode(nextCode, { silentNotice: true });
  };

  const handleExport = (format: ScultaExportFormat) => {
    try {
      const base = customTitle ? "sculta-custom" : activePreset.id;
      const res = scultaRuntime.exportFile(format, base);
      setNotice({
        kind: "ok",
        text: `已导出 ${res.filename}（${formatBytes(res.bytes)}）`,
      });
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleTx = (action: "checkpoint" | "undo" | "rollback") => {
    try {
      scultaRuntime.tx(action, action === "checkpoint" ? "manual" : undefined);
      const snap = scultaRuntime.inspectSnapshot(snapshot?.evalMs);
      setSnapshot(snap);
      refreshAuxiliaryViews(viewportMode, cpuView);
      const labels = {
        checkpoint: "已保存当前场景快照",
        undo: "已撤销上一步拓扑变更",
        rollback: "已回滚至最近快照",
      };
      setNotice({ kind: "ok", text: labels[action] });
    } catch (err) {
      setNotice({
        kind: "warn",
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleTestStrictRollback = () => {
    const res = scultaRuntime.testStrictRollback(snapshot?.evalMs);
    setSnapshot(res.snapshot);
    refreshAuxiliaryViews(viewportMode, cpuView);
    if (res.caught) {
      setNotice({
        kind: "warn",
        text: `严格模式已拦截违例并自动回滚：${res.message}`,
      });
    } else {
      setNotice({ kind: "ok", text: res.message });
    }
  };

  const partNames = useMemo(
    () => (snapshot ? Object.keys(snapshot.observation.parts) : []),
    [snapshot]
  );

  const inspectedPartName = selectedPart ?? partNames[0] ?? null;
  const inspectedInv =
    inspectedPartName && snapshot ? snapshot.observation.parts[inspectedPartName] : null;
  const inspectedFeatures =
    inspectedPartName && snapshot ? snapshot.featuresByPart[inspectedPartName] : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="qp-shell">
        <div className="qp-workspace">
          {/* Tier 0: 54px Quiet Precision Topbar */}
          <header className="qp-topbar">
            <div className="qp-brand">
              <span className="qp-brand-mark" aria-hidden="true">
                <Box size={14} strokeWidth={2.2} />
              </span>
              <span className="qp-brand-name">Sculta 工坊</span>
            </div>

            <nav className="qp-route-nav" aria-label="主视图切换">
              {(
                [
                  { id: "studio", label: "建模工坊" },
                  { id: "benchmark", label: "性能对比" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="qp-route-btn"
                  data-active={route === item.id}
                  onClick={() => setRoute(item.id)}
                >
                  {route === item.id && (
                    <motion.span
                      layoutId="topbar-route-pill"
                      className="qp-route-pill"
                      transition={SPRING_FAST}
                    />
                  )}
                  <span className="qp-route-label">{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="qp-topbar-end">
              <span className="qp-dot-status qp-hide-mobile font-mono-qp">
                <span
                  className={`qp-dot ${wasmReady ? "qp-dot-live" : ""}`}
                  style={{ background: wasmReady ? "var(--qp-pos)" : "var(--qp-warn)" }}
                />
                <span>
                  {wasmReady ? `WASM ${formatBytes(wasmBytes)}` : "加载内核..."}
                </span>
              </span>

              <button
                type="button"
                className="qp-btn qp-hide-mobile"
                aria-label="打开命令面板"
                onClick={() => setCmdkOpen(true)}
              >
                <Command size={12} />
                <span className="font-mono-qp text-[11px]">K</span>
              </button>

              <button
                type="button"
                className="qp-btn qp-btn-primary"
                aria-label="打开 AI 建模与 MCP 接入面板"
                onClick={() => setDrawerOpen(true)}
              >
                <Bot size={13} />
                <span>AI / MCP</span>
              </button>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="qp-main" data-route={route}>
            {route === "benchmark" ? (
              <BenchmarkView
                wasmBytes={wasmBytes}
                initMs={initMs}
                onJumpToModel={handleSelectPreset}
              />
            ) : (
              <div className="sc-studio-shell">
                {/* Col 1: Model Queue & Scene Parts Rail (#FFFFFF Open Canvas) */}
                <aside className="sc-rail" aria-label="模型预设与部件树">
                  <div className="sc-rail-head">
                    <div className="sc-search-wrap">
                      <Search
                        size={13}
                        className="pointer-events-none absolute left-2.5 text-[#94a3b8]"
                      />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="筛选模型或算子..."
                        aria-label="筛选模型"
                        className="sc-search-input"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-0.5">
                        {CATEGORIES.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setCategory(cat)}
                            className="whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors"
                            style={{
                              background:
                                category === cat ? "var(--qp-ink)" : "transparent",
                              color: category === cat ? "#ffffff" : "var(--qp-muted)",
                            }}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                      <span className="font-mono-qp shrink-0 text-[10.5px] text-[#94a3b8]">
                        {filteredPresets.length}
                      </span>
                    </div>
                  </div>

                  <div className="sc-rail-scroll">
                    {filteredPresets.map((preset) => {
                      const active = !customTitle && preset.id === activePresetId;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          className="sc-rail-item"
                          data-active={active}
                          onClick={() => handleSelectPreset(preset.id)}
                        >
                          {active && (
                            <motion.span
                              layoutId="rail-active-bar"
                              className="sc-rail-bar"
                              transition={SPRING_FAST}
                            />
                          )}
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-[13px] font-semibold"
                              style={{ color: active ? "var(--qp-ink)" : "var(--qp-body)" }}
                            >
                              {preset.name}
                            </span>
                            <span className="text-[11px] text-[#94a3b8]">{preset.category}</span>
                          </div>
                          <span className="font-mono-qp truncate text-[11px] text-[#64748b]">
                            {preset.ops}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Scene Parts List */}
                  <div className="sc-parts-section">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-[11.5px] font-semibold text-[#64748b]">
                        场景部件 · {partNames.length}
                      </span>
                      {selectedPart && (
                        <button
                          type="button"
                          className="text-[11px] text-[#1e40af] hover:underline"
                          onClick={() => setSelectedPart(null)}
                        >
                          全部显示
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col">
                      {partNames.map((name) => {
                        const inv = snapshot?.observation.parts[name];
                        const isSel = selectedPart === name;
                        return (
                          <button
                            key={name}
                            type="button"
                            onClick={() => setSelectedPart(isSel ? null : name)}
                            className="flex items-center justify-between gap-2 rounded px-1.5 py-1 text-left transition-colors hover:bg-[#f6f8fb]"
                            style={{
                              background: isSel ? "var(--qp-surface-selected)" : "transparent",
                            }}
                          >
                            <span className="flex min-w-0 items-center gap-1.5">
                              <span
                                className="qp-dot"
                                style={{
                                  background: inv?.watertight
                                    ? "var(--qp-pos)"
                                    : "var(--qp-neg)",
                                }}
                              />
                              <span className="font-mono-qp truncate text-[11.5px] text-[#090e18]">
                                {name}
                              </span>
                            </span>
                            <span className="font-mono-qp shrink-0 text-[10.5px] text-[#94a3b8]">
                              {inv ? `${inv.tris}t` : "—"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </aside>

                {/* Col 2: Center Triple Viewport Stage (#FFFFFF Open Canvas) */}
                <section className="sc-stage" aria-label="三维与工程图视口">
                  <div className="sc-stage-bar">
                    <div className="sc-underline-tabs" role="tablist" aria-label="视口模式">
                      {(
                        [
                          { id: "3d", label: "3D 实时" },
                          { id: "cpu", label: "CPU 渲染" },
                          { id: "svg", label: "工程蓝图" },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={viewportMode === tab.id}
                          className="sc-underline-tab"
                          data-active={viewportMode === tab.id}
                          onClick={() => setViewportMode(tab.id)}
                        >
                          <span>{tab.label}</span>
                          {viewportMode === tab.id && (
                            <motion.span
                              layoutId="stage-tab-underline"
                              className="sc-underline-indicator"
                              transition={SPRING_FAST}
                            />
                          )}
                        </button>
                      ))}
                    </div>

                    {viewportMode === "cpu" ? (
                      <div className="flex items-center gap-0.5 rounded-md bg-[#f1f4f8] p-0.5">
                        {CPU_VIEWS.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setCpuView(v.id)}
                            className="rounded px-2 py-0.5 text-[11.5px] font-medium transition-colors"
                            style={{
                              background: cpuView === v.id ? "#ffffff" : "transparent",
                              color: cpuView === v.id ? "var(--qp-ink)" : "var(--qp-muted)",
                              boxShadow:
                                cpuView === v.id ? "0 1px 2px rgb(9 14 24 / 0.08)" : "none",
                            }}
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>
                    ) : (
                      snapshot && (
                        <div className="flex items-center gap-3 font-mono-qp text-[11.5px] text-[#64748b]">
                          <span className="qp-hide-mobile">
                            <AnimatedNumber value={snapshot.evalMs} decimals={1} suffix=" ms" />
                          </span>
                          <span className="qp-hide-mobile">
                            <AnimatedNumber value={snapshot.totalTriangles} suffix=" 三角" />
                          </span>
                          <span className="qp-dot-status">
                            <span
                              className="qp-dot"
                              style={{
                                background: snapshot.allWatertight
                                  ? "var(--qp-pos)"
                                  : "var(--qp-neg)",
                              }}
                            />
                            <span className="font-mono-qp text-[11.5px]">
                              {snapshot.allWatertight ? "WT=ok" : "WT=err"}
                            </span>
                          </span>
                        </div>
                      )
                    )}
                  </div>

                  {/* Active Viewport Canvas */}
                  <div className="sc-viewport-canvas">
                    {viewportMode === "3d" && (
                      <ThreeViewport
                        glbBytes={snapshot?.glbBytes ?? null}
                        sceneKey={sceneKey}
                        selectedPart={selectedPart}
                      />
                    )}

                    {viewportMode === "cpu" && (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#f4f6f9] p-4">
                        {cpuRender ? (
                          <>
                            <img
                              src={cpuRender.blobUrl}
                              alt="Sculta 无 GPU 软渲染视图"
                              className="max-h-full max-w-full rounded border border-[#e4e9f0] bg-white object-contain"
                            />
                            <div className="mt-2.5 flex items-center gap-4 font-mono-qp text-[11.5px] text-[#64748b]">
                              <span>纯 Rust CPU 软渲染</span>
                              <span>{cpuRender.renderMs.toFixed(1)} ms</span>
                              <span>{formatBytes(cpuRender.byteLength)}</span>
                            </div>
                          </>
                        ) : (
                          <span className="text-[13px] text-[#64748b]">正在渲染 CPU 预览...</span>
                        )}
                      </div>
                    )}

                    {viewportMode === "svg" && (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-white p-4">
                        {svgBlueprint ? (
                          <>
                            <div
                              className="flex h-full w-full items-center justify-center overflow-hidden [&_svg]:max-h-full [&_svg]:max-w-full"
                              dangerouslySetInnerHTML={{ __html: svgBlueprint.svg }}
                            />
                            <div className="mt-2 flex items-center gap-4 font-mono-qp text-[11.5px] text-[#64748b]">
                              <span>三视图矢量工程蓝图</span>
                              <span>{svgBlueprint.renderMs.toFixed(1)} ms</span>
                            </div>
                          </>
                        ) : (
                          <span className="text-[13px] text-[#64748b]">正在生成工程蓝图...</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Transaction & Strict Rollback Bar */}
                  <div className="sc-stage-footer">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        className="qp-btn"
                        aria-label="切换严格几何校验模式"
                        onClick={() => setStrictMode((v) => !v)}
                      >
                        {strictMode ? (
                          <ShieldCheck size={13} className="text-[#0d9488]" />
                        ) : (
                          <ShieldAlert size={13} className="text-[#d97706]" />
                        )}
                        <span>{strictMode ? "严格模式" : "宽松模式"}</span>
                      </button>

                      <button
                        type="button"
                        className="qp-btn"
                        aria-label="保存当前事务快照"
                        onClick={() => handleTx("checkpoint")}
                      >
                        <Bookmark size={12} />
                        <span>快照</span>
                      </button>

                      <button
                        type="button"
                        className="qp-btn"
                        aria-label="撤销一步"
                        onClick={() => handleTx("undo")}
                      >
                        <Undo2 size={12} />
                        <span>撤销</span>
                      </button>

                      <button
                        type="button"
                        className="qp-btn"
                        aria-label="回滚至快照"
                        onClick={() => handleTx("rollback")}
                      >
                        <RotateCcw size={12} />
                        <span>回滚</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      className="qp-btn"
                      aria-label="测试严格模式违例自动回滚"
                      onClick={handleTestStrictRollback}
                    >
                      <AlertTriangle size={12} className="text-[#d97706]" />
                      <span>测试违例回滚</span>
                    </button>
                  </div>
                </section>

                {/* Col 3: Single Stationary Focal Vessel (#F8FAFC) */}
                <section className="sc-vessel" aria-label="脚本编辑、参数与拓扑检视舱">
                  <div className="sc-vessel-top">
                    <div className="sc-underline-tabs" role="tablist" aria-label="右侧操作舱切换">
                      {(
                        [
                          { id: "code", label: "脚本", icon: <Code2 size={13} /> },
                          { id: "inspect", label: "检视", icon: <ScanSearch size={13} /> },
                          { id: "params", label: "参数", icon: <Sliders size={13} /> },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={vesselTab === tab.id}
                          className="sc-underline-tab"
                          data-active={vesselTab === tab.id}
                          onClick={() => setVesselTab(tab.id)}
                        >
                          {tab.icon}
                          <span>{tab.label}</span>
                          {vesselTab === tab.id && (
                            <motion.span
                              layoutId="vessel-tab-underline"
                              className="sc-underline-indicator"
                              transition={SPRING_FAST}
                            />
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <QuietSelect
                        label="导出"
                        icon={<Download size={12} />}
                        options={EXPORT_OPTIONS}
                        onSelect={handleExport}
                        disabled={!snapshot}
                        ariaLabel="选择导出 3D 文件格式"
                      />
                      <button
                        type="button"
                        className="qp-btn qp-btn-primary"
                        aria-label="运行当前 Sculta-Pipe 脚本"
                        onClick={() => void runCode(code)}
                      >
                        <Play size={12} />
                        <span>运行</span>
                      </button>
                    </div>
                  </div>

                  {/* Live Notice / Error Strip inside Focal Vessel */}
                  {evalError && (
                    <div className="border-b border-[#fecaca] bg-[#fef2f2] px-4 py-2 text-[12px] leading-snug text-[#991b1b]">
                      {evalError}
                    </div>
                  )}
                  {notice && !evalError && (
                    <div
                      className="flex items-center gap-2 border-b px-4 py-2 text-[12px] leading-snug"
                      style={{
                        borderColor: notice.kind === "ok" ? "#ccfbf1" : "#fde68a",
                        background: notice.kind === "ok" ? "#f0fdfa" : "#fffbeb",
                        color: notice.kind === "ok" ? "#115e59" : "#92400e",
                      }}
                    >
                      {notice.kind === "ok" ? (
                        <CheckCircle2 size={13} className="shrink-0" />
                      ) : (
                        <AlertTriangle size={13} className="shrink-0" />
                      )}
                      <span className="truncate">{notice.text}</span>
                    </div>
                  )}

                  <div className="sc-vessel-scroll">
                    {/* Sub-tab 1: Sculta-Pipe Editor */}
                    {vesselTab === "code" && (
                      <div className="flex flex-1 flex-col">
                        <textarea
                          value={code}
                          onChange={(e) => setCode(e.target.value)}
                          spellCheck={false}
                          aria-label="Sculta-Pipe 脚本编辑器"
                          className="sc-code-editor"
                        />

                        {/* Live Console / Diff Output */}
                        {snapshot?.observation.text && (
                          <div className="border-t border-[#e4e9f0] px-4 py-2.5">
                            <pre className="m-0 max-h-[84px] overflow-auto font-mono-qp text-[11px] leading-relaxed text-[#64748b]">
                              {snapshot.observation.text}
                            </pre>
                          </div>
                        )}

                        {/* Quick Snippet Bar */}
                        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#e4e9f0] px-4 py-2.5">
                          {PIPE_SNIPPETS.map((s) => (
                            <button
                              key={s.label}
                              type="button"
                              className="rounded border border-[#e4e9f0] bg-white px-2 py-0.5 font-mono-qp text-[11px] text-[#475569] transition-colors hover:border-[#cbd5e1] hover:text-[#090e18]"
                              onClick={() => setCode((prev) => `${prev.trimEnd()}${s.snippet}`)}
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Sub-tab 2: Topological Invariants, CAD Features & Lint */}
                    {vesselTab === "inspect" && (
                      <div className="flex flex-col gap-5 p-4">
                        {partNames.length > 1 && (
                          <div className="flex flex-wrap gap-1.5 border-b border-[#e4e9f0] pb-3">
                            {partNames.map((p) => (
                              <button
                                key={p}
                                type="button"
                                onClick={() => setSelectedPart(p)}
                                className="rounded px-2 py-0.5 font-mono-qp text-[11.5px] transition-colors"
                                style={{
                                  background:
                                    inspectedPartName === p ? "var(--qp-ink)" : "#ffffff",
                                  color: inspectedPartName === p ? "#ffffff" : "var(--qp-body)",
                                  border: "1px solid var(--rule-arch)",
                                }}
                              >
                                {p}
                              </button>
                            ))}
                          </div>
                        )}

                        {inspectedInv && (
                          <div>
                            <div className="mb-1.5 flex items-center justify-between">
                              <span className="text-[12.5px] font-semibold text-[#090e18]">
                                拓扑不变量 · {inspectedPartName}
                              </span>
                              <span className="qp-dot-status">
                                <span
                                  className="qp-dot"
                                  style={{
                                    background: inspectedInv.watertight
                                      ? "var(--qp-pos)"
                                      : "var(--qp-neg)",
                                  }}
                                />
                                <span className="font-mono-qp text-[11.5px]">
                                  {inspectedInv.watertight ? "水密流形" : "非封闭"}
                                </span>
                              </span>
                            </div>

                            <div className="border-t border-[#e4e9f0]">
                              <div className="qp-kv-row">
                                <span className="qp-kv-key">顶点 / 边 / 三角面</span>
                                <span className="qp-kv-val">
                                  {inspectedInv.verts} / {inspectedInv.edges} / {inspectedInv.tris}
                                </span>
                              </div>
                              <div className="qp-kv-row">
                                <span className="qp-kv-key">非流形边 / 边界边</span>
                                <span className="qp-kv-val">
                                  {inspectedInv.non_manifold_edges} / {inspectedInv.boundary_edges}
                                </span>
                              </div>
                              <div className="qp-kv-row">
                                <span className="qp-kv-key">欧拉示性数 / 亏格</span>
                                <span className="qp-kv-val">
                                  χ={inspectedInv.euler} · g={inspectedInv.genus}
                                </span>
                              </div>
                              <div className="qp-kv-row">
                                <span className="qp-kv-key">体积 / 表面积</span>
                                <span className="qp-kv-val">
                                  {inspectedInv.volume.toFixed(2)} /{" "}
                                  {inspectedInv.surface_area.toFixed(2)}
                                </span>
                              </div>
                              <div className="qp-kv-row">
                                <span className="qp-kv-key">包围盒尺寸</span>
                                <span className="qp-kv-val">
                                  {inspectedInv.size.map((v) => v.toFixed(2)).join(" × ")}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {inspectedFeatures && (
                          <div>
                            <div className="mb-1.5 text-[12.5px] font-semibold text-[#090e18]">
                              CAD 特征识别
                            </div>
                            <div className="border-t border-[#e4e9f0]">
                              <div className="qp-kv-row">
                                <span className="qp-kv-key">解析平面 / 圆柱孔柱</span>
                                <span className="qp-kv-val">
                                  {inspectedFeatures.features.planes.length} 平面 ·{" "}
                                  {inspectedFeatures.features.cylinders.length} 孔/柱
                                </span>
                              </div>
                              <div className="qp-kv-row">
                                <span className="qp-kv-key">对称性（X / Y / Z）</span>
                                <span className="qp-kv-val">
                                  {inspectedFeatures.features.symmetry
                                    .map((s) => (s ? "对称" : "—"))
                                    .join(" · ")}
                                </span>
                              </div>
                              {inspectedFeatures.features.wall_thickness && (
                                <div className="qp-kv-row">
                                  <span className="qp-kv-key">壁厚（最小 / 中位）</span>
                                  <span className="qp-kv-val">
                                    {inspectedFeatures.features.wall_thickness.min.toFixed(2)} /{" "}
                                    {inspectedFeatures.features.wall_thickness.median.toFixed(2)}
                                  </span>
                                </div>
                              )}
                            </div>

                            {inspectedFeatures.features.cylinders.length > 0 && (
                              <div className="mt-2.5 flex flex-col gap-1 border-t border-[#edf1f6] pt-2">
                                {inspectedFeatures.features.cylinders.slice(0, 6).map((c, idx) => (
                                  <div
                                    key={`${c.kind}-${idx}`}
                                    className="flex items-center justify-between font-mono-qp text-[11px] text-[#475569]"
                                  >
                                    <span>
                                      {c.kind === "bore" ? "通孔/盲孔" : "凸台"} ({c.axis_label})
                                    </span>
                                    <span>
                                      Ø{c.diameter.toFixed(1)} · H={c.height.toFixed(1)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {snapshot && (
                          <div>
                            <div className="mb-1.5 flex items-center justify-between">
                              <span className="text-[12.5px] font-semibold text-[#090e18]">
                                工艺质检与接触图
                              </span>
                              <span className="qp-dot-status">
                                <span
                                  className="qp-dot"
                                  style={{
                                    background: snapshot.lint.clean
                                      ? "var(--qp-pos)"
                                      : "var(--qp-warn)",
                                  }}
                                />
                                <span className="font-mono-qp text-[11.5px]">
                                  {snapshot.lint.clean
                                    ? "0 告警"
                                    : `${snapshot.lint.findings.length} 项提示`}
                                </span>
                              </span>
                            </div>

                            <div className="border-t border-[#e4e9f0] pt-2">
                              {snapshot.lint.findings.length === 0 ? (
                                <div className="text-[12px] text-[#64748b]">
                                  所有部件无悬空壳体、无体积干涉，可直接导出 GLB / STEP / 3MF。
                                </div>
                              ) : (
                                <div className="flex flex-col gap-1.5">
                                  {snapshot.lint.findings.map((f, idx) => (
                                    <div
                                      key={idx}
                                      className="border-l-2 border-[#d97706] pl-2.5 text-[12px] text-[#1e293b]"
                                    >
                                      <span className="font-mono-qp text-[11px] text-[#92400e]">
                                        {f.part}
                                      </span>{" "}
                                      {f.message}
                                    </div>
                                  ))}
                                </div>
                              )}

                              {snapshot.lint.contacts.length > 0 && (
                                <div className="mt-3 border-t border-[#edf1f6] pt-2">
                                  {snapshot.lint.contacts.slice(0, 8).map((c, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-center justify-between py-1 font-mono-qp text-[11px]"
                                    >
                                      <span className="truncate text-[#475569]">
                                        {c.a} ↔ {c.b}
                                      </span>
                                      <span
                                        style={{
                                          color:
                                            c.kind === "Intersecting"
                                              ? "var(--qp-neg)"
                                              : c.kind === "FlushContact"
                                                ? "var(--qp-pos)"
                                                : "var(--qp-muted)",
                                        }}
                                      >
                                        {c.kind === "FlushContact"
                                          ? "齐平接触"
                                          : c.kind === "Intersecting"
                                            ? "体积干涉"
                                            : c.kind === "NearGap"
                                              ? "微小间隙"
                                              : "分离"}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Sub-tab 3: Parametric Sliders & PBR Material Controls */}
                    {vesselTab === "params" && (
                      <div className="flex flex-col gap-6 p-4">
                        <div>
                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-[12.5px] font-semibold text-[#090e18]">
                              {customTitle ?? activePreset.name} · 几何参数
                            </span>
                            <button
                              type="button"
                              className="text-[11.5px] text-[#1e40af] hover:underline"
                              onClick={() => handleSelectPreset(activePreset.id)}
                            >
                              恢复默认
                            </button>
                          </div>

                          <div className="flex flex-col gap-4 border-t border-[#e4e9f0] pt-3.5">
                            {activePreset.params.map((param) => {
                              const val = readScalarParam(code, param.key, param.defaultValue);
                              return (
                                <div key={param.key} className="flex flex-col gap-1.5">
                                  <div className="flex items-center justify-between text-[12.5px]">
                                    <span className="text-[#1e293b]">{param.label}</span>
                                    <span className="font-mono-qp text-[12px] font-medium text-[#090e18]">
                                      {val} {param.unit}
                                    </span>
                                  </div>
                                  <input
                                    type="range"
                                    min={param.min}
                                    max={param.max}
                                    step={param.step}
                                    value={val}
                                    aria-label={param.label}
                                    onChange={(e) =>
                                      handleParamChange(param.key, Number(e.target.value))
                                    }
                                    className="qp-slider"
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* PBR Material Controls */}
                        <div className="border-t border-[#e4e9f0] pt-4">
                          <div className="mb-3 text-[12.5px] font-semibold text-[#090e18]">
                            主材质与 PBR 光学属性
                          </div>

                          <div className="grid grid-cols-3 gap-1.5">
                            {MATERIAL_SWATCHES.map((sw) => {
                              const isCur = activeSwatchId === sw.id;
                              return (
                                <button
                                  key={sw.id}
                                  type="button"
                                  onClick={() => {
                                    setActiveSwatchId(sw.id);
                                    setMetallic(sw.metallic);
                                    setRoughness(sw.roughness);
                                    handleMaterialApply(sw.rgb, sw.metallic, sw.roughness);
                                  }}
                                  className="flex items-center gap-2 rounded-md border px-2 py-1.5 text-left text-[12px] transition-colors"
                                  style={{
                                    borderColor: isCur
                                      ? "var(--brand-cobalt)"
                                      : "var(--rule-arch)",
                                    background: isCur ? "#ffffff" : "transparent",
                                    color: "var(--qp-ink)",
                                  }}
                                >
                                  <span
                                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
                                    style={{ background: sw.hex }}
                                  />
                                  <span className="truncate">{sw.label}</span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="mt-4 flex flex-col gap-3.5">
                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center justify-between text-[12px]">
                                <span className="text-[#475569]">金属度（Metallic）</span>
                                <span className="font-mono-qp text-[#090e18]">
                                  {metallic.toFixed(2)}
                                </span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={1}
                                step={0.04}
                                value={metallic}
                                aria-label="金属度"
                                onChange={(e) => {
                                  const nextM = Number(e.target.value);
                                  setMetallic(nextM);
                                  const sw =
                                    MATERIAL_SWATCHES.find((s) => s.id === activeSwatchId) ??
                                    MATERIAL_SWATCHES[0];
                                  handleMaterialApply(sw.rgb, nextM, roughness);
                                }}
                                className="qp-slider"
                              />
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center justify-between text-[12px]">
                                <span className="text-[#475569]">粗糙度（Roughness）</span>
                                <span className="font-mono-qp text-[#090e18]">
                                  {roughness.toFixed(2)}
                                </span>
                              </div>
                              <input
                                type="range"
                                min={0.08}
                                max={0.95}
                                step={0.03}
                                value={roughness}
                                aria-label="粗糙度"
                                onChange={(e) => {
                                  const nextR = Number(e.target.value);
                                  setRoughness(nextR);
                                  const sw =
                                    MATERIAL_SWATCHES.find((s) => s.id === activeSwatchId) ??
                                    MATERIAL_SWATCHES[0];
                                  handleMaterialApply(sw.rgb, metallic, nextR);
                                }}
                                className="qp-slider"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            )}
          </main>
        </div>

        {/* Global Command Palette (Cmd+K) */}
        <CommandPalette
          open={cmdkOpen}
          onClose={() => setCmdkOpen(false)}
          onSelectPreset={handleSelectPreset}
          onSwitchViewMode={(m) => {
            setRoute("studio");
            setViewportMode(m);
          }}
          onExport={handleExport}
          onTestRollback={() => {
            setRoute("studio");
            handleTestStrictRollback();
          }}
          onOpenBenchmark={() => setRoute("benchmark")}
          onOpenDrawer={() => setDrawerOpen(true)}
        />

        {/* Tier 4 Slide-Over Drawer: AI Natural-Language Builder & MCP Setup */}
        <AgentMcpDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          scultaSpec={scultaSpec}
          onApplyCode={async (generatedCode, label) => {
            setRoute("studio");
            setCustomTitle(label);
            setCode(generatedCode);
            setVesselTab("code");
            await runCode(generatedCode, { newSceneKey: `ai-${Date.now()}` });
          }}
        />
      </div>
    </MotionConfig>
  );
}
