import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search, Box, Layers, Download, ShieldAlert, Gauge, Bot } from "lucide-react";
import type { ScultaExportFormat } from "sculta-3d";
import { MODEL_PRESETS } from "../lib/presets";

export interface CommandItem {
  id: string;
  group: string;
  label: string;
  meta: string;
  icon: "model" | "view" | "export" | "safety" | "bench" | "ai";
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectPreset: (id: string) => void;
  onSwitchViewMode: (mode: "3d" | "cpu" | "svg") => void;
  onExport: (format: ScultaExportFormat) => void;
  onTestRollback: () => void;
  onOpenBenchmark: () => void;
  onOpenDrawer: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onSelectPreset,
  onSwitchViewMode,
  onExport,
  onTestRollback,
  onOpenBenchmark,
  onOpenDrawer,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items = useMemo<CommandItem[]>(() => {
    const modelItems: CommandItem[] = MODEL_PRESETS.map((p) => ({
      id: `preset-${p.id}`,
      group: "切换模型",
      label: p.name,
      meta: p.ops,
      icon: "model",
      action: () => onSelectPreset(p.id),
    }));

    const actionItems: CommandItem[] = [
      {
        id: "view-3d",
        group: "视口模式",
        label: "3D 实时交互视口",
        meta: "GLB · WebGL",
        icon: "view",
        action: () => onSwitchViewMode("3d"),
      },
      {
        id: "view-cpu",
        group: "视口模式",
        label: "无 GPU 软渲染四视图",
        meta: "CPU PNG",
        icon: "view",
        action: () => onSwitchViewMode("cpu"),
      },
      {
        id: "view-svg",
        group: "视口模式",
        label: "带尺寸标注工程蓝图",
        meta: "Vector SVG",
        icon: "view",
        action: () => onSwitchViewMode("svg"),
      },
      {
        id: "ai-drawer",
        group: "AI 与接入",
        label: "打开自然语言建模与 MCP 配置",
        meta: "sculta-mcp",
        icon: "ai",
        action: onOpenDrawer,
      },
      {
        id: "test-rollback",
        group: "严格校验",
        label: "触发几何约束违例并自动回滚",
        meta: "strict=true",
        icon: "safety",
        action: onTestRollback,
      },
      {
        id: "open-bench",
        group: "性能对比",
        label: "查看与 Blender 实测对比",
        meta: "Benchmark",
        icon: "bench",
        action: onOpenBenchmark,
      },
      ...(["glb", "stl", "3mf", "step", "svg"] as ScultaExportFormat[]).map((fmt) => ({
        id: `export-${fmt}`,
        group: "导出文件",
        label: `导出 .${fmt.toUpperCase()} 文件`,
        meta: fmt === "step" ? "CAD AP214" : fmt === "3mf" || fmt === "stl" ? "3D 打印" : "通用模型",
        icon: "export" as const,
        action: () => onExport(fmt),
      })),
    ];

    return [...modelItems, ...actionItems];
  }, [onSelectPreset, onSwitchViewMode, onExport, onTestRollback, onOpenBenchmark, onOpenDrawer]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.meta.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIdx(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter" && filtered[activeIdx]) {
        e.preventDefault();
        filtered[activeIdx].action();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, activeIdx, onClose]);

  if (!open) return null;

  const renderIcon = (kind: CommandItem["icon"]) => {
    switch (kind) {
      case "model":
        return <Box size={14} strokeWidth={1.7} />;
      case "view":
        return <Layers size={14} strokeWidth={1.7} />;
      case "export":
        return <Download size={14} strokeWidth={1.7} />;
      case "safety":
        return <ShieldAlert size={14} strokeWidth={1.7} />;
      case "bench":
        return <Gauge size={14} strokeWidth={1.7} />;
      case "ai":
        return <Bot size={14} strokeWidth={1.7} />;
    }
  };

  return createPortal(
    <div
      className="qp-cmdk-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="快捷命令面板"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="qp-cmdk-panel">
        <div className="flex items-center gap-2.5 border-b border-[#e4e9f0] px-3.5 py-2.5">
          <Search size={15} className="text-[#64748b]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="搜索模型、导出格式、视口或 MCP 配置..."
            className="w-full border-0 bg-transparent text-[13.5px] text-[#090e18] outline-none placeholder:text-[#94a3b8]"
          />
          <span className="qp-kbd">ESC</span>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <div className="px-3 py-8 text-center text-[12.5px] text-[#64748b]">
              未匹配到命令
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors"
                style={{
                  background: idx === activeIdx ? "var(--qp-surface-selected)" : "transparent",
                  color: idx === activeIdx ? "var(--qp-ink)" : "var(--qp-body)",
                }}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  item.action();
                  onClose();
                }}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="text-[#64748b]">{renderIcon(item.icon)}</span>
                  <span className="truncate font-medium">{item.label}</span>
                  <span className="text-[11px] text-[#94a3b8]">{item.group}</span>
                </span>
                <span className="font-mono-qp shrink-0 text-[11px] text-[#64748b]">{item.meta}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
