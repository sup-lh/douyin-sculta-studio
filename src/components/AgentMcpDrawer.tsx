import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X, Copy, Check, Sparkles, Terminal, ChevronDown, ChevronRight } from "lucide-react";
import { composeLocalScultaPipe, generateWithOpenAICompatibleApi } from "../lib/nlToPipe";

interface AgentMcpDrawerProps {
  open: boolean;
  onClose: () => void;
  scultaSpec: string;
  onApplyCode: (code: string, label: string) => Promise<void>;
}

const QUICK_PROMPTS = [
  "16齿和28齿的黄铜与钢啮合正齿轮，模数 2.0",
  "100x66x32mm 阳极青色倒角散热外壳，带黄铜安装柱",
  "120x70x12mm 拉丝钢五孔安装法兰盘",
  "面宽 6.8 米的双层日式坡屋顶小屋，带暖色灯光窗户",
  "10 圈螺旋螺纹钛合金六角螺栓，螺距 2.2",
  "高 108mm、扭转 90 度的钴蓝釉面放样花瓶",
];

const MCP_JSON = `{
  "mcpServers": {
    "sculta": {
      "command": "npx",
      "args": ["-y", "-p", "sculta-3d", "sculta-mcp"]
    }
  }
}`;

const CLI_SNIPPET = `# 在当前项目直接运行本地导出示例 (GLB / STL / 3MF / PNG / SVG)
npm run sculta:demo

# 或直接调用 sculta-3d CLI（零独立显卡要求）
npx sculta eval --strict --scene --out part.glb --render preview.png script.sculta
npx sculta draw --scene --out blueprint.svg script.sculta
npx sculta lint --json script.sculta`;

export function AgentMcpDrawer({
  open,
  onClose,
  scultaSpec,
  onApplyCode,
}: AgentMcpDrawerProps) {
  const [tab, setTab] = useState<"ai" | "mcp">("ai");
  const [prompt, setPrompt] = useState(QUICK_PROMPTS[0]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Optional BYO OpenAI-compatible endpoint (stored only in memory)
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [baseUrl, setBaseUrl] = useState("https://api.openai.com/v1");
  const [apiKey, setApiKey] = useState("");
  const [modelName, setModelName] = useState("gpt-4o-mini");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleGenerate = async () => {
    const clean = prompt.trim();
    if (!clean) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const result =
        apiKey.trim().length > 0
          ? await generateWithOpenAICompatibleApi({
              prompt: clean,
              spec: scultaSpec,
              baseUrl,
              apiKey: apiKey.trim(),
              model: modelName.trim() || "gpt-4o-mini",
            })
          : composeLocalScultaPipe(clean);

      await onApplyCode(result.code, clean.slice(0, 18));
      setFeedback(result.explanation);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="mw-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-label="AI 建模与 MCP 接入抽屉"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="mw-drawer"
            initial={{ x: 40, opacity: 0.85 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mw-drawer-head">
              <div className="flex items-center gap-4">
                <span className="text-[14.5px] font-semibold text-[#090e18]">
                  AI 建模与本地 MCP
                </span>
                <div className="qp-route-nav">
                  <button
                    type="button"
                    className="qp-route-btn"
                    data-active={tab === "ai"}
                    onClick={() => setTab("ai")}
                  >
                    {tab === "ai" && (
                      <motion.span
                        layoutId="drawer-tab-pill"
                        className="qp-route-pill"
                        transition={{ type: "spring", stiffness: 460, damping: 36, mass: 0.7 }}
                      />
                    )}
                    <span className="qp-route-label">自然语言建模</span>
                  </button>
                  <button
                    type="button"
                    className="qp-route-btn"
                    data-active={tab === "mcp"}
                    onClick={() => setTab("mcp")}
                  >
                    {tab === "mcp" && (
                      <motion.span
                        layoutId="drawer-tab-pill"
                        className="qp-route-pill"
                        transition={{ type: "spring", stiffness: 460, damping: 36, mass: 0.7 }}
                      />
                    )}
                    <span className="qp-route-label">MCP 与 CLI</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="qp-btn qp-btn-ghost"
                aria-label="关闭抽屉"
                onClick={onClose}
              >
                <X size={16} />
              </button>
            </div>

            <div className="mw-drawer-body">
              {tab === "ai" ? (
                <div className="flex flex-col gap-5">
                  <div>
                    <label
                      htmlFor="nl-prompt-input"
                      className="mb-2 block text-[12.5px] font-semibold text-[#090e18]"
                    >
                      输入几何与材质需求
                    </label>
                    <textarea
                      id="nl-prompt-input"
                      rows={4}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="例如：做一个 100x64x28mm 的阳极青倒角外壳，带散热槽和黄铜安装柱"
                      className="w-full rounded-lg border border-[#cbd5e1] bg-[#f8fafc] p-3 text-[13px] leading-relaxed text-[#090e18] outline-none transition-colors focus:border-[#1e40af] focus:bg-white"
                      style={{ resize: "none" }}
                    />
                  </div>

                  <div>
                    <div className="mb-2 text-[12px] font-medium text-[#64748b]">
                      直接试用示例
                    </div>
                    <div className="flex flex-col border-t border-[#edf1f6]">
                      {QUICK_PROMPTS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          className="border-b border-[#edf1f6] py-2 text-left text-[12.5px] text-[#1e293b] transition-colors hover:bg-[#f6f8fb] hover:text-[#090e18]"
                          onClick={() => setPrompt(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Optional BYO API accordion */}
                  <div className="border-t border-[#e4e9f0] pt-3.5">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between text-left text-[12.5px] font-medium text-[#1e293b]"
                      onClick={() => setShowApiConfig((v) => !v)}
                    >
                      <span className="flex items-center gap-1.5">
                        {showApiConfig ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        <span>连接自定义大模型接口（可选）</span>
                      </span>
                      <span className="font-mono-qp text-[11px] text-[#64748b]">
                        {apiKey.trim() ? "外部模型模式" : "本地零密钥模式"}
                      </span>
                    </button>

                    {showApiConfig && (
                      <div className="mt-3 flex flex-col gap-2.5 rounded-lg border border-[#e4e9f0] bg-[#f8fafc] p-3">
                        <input
                          type="text"
                          value={baseUrl}
                          onChange={(e) => setBaseUrl(e.target.value)}
                          placeholder="Base URL (如 https://api.openai.com/v1)"
                          className="h-8 rounded-md border border-[#cbd5e1] bg-white px-2.5 text-[12px] font-mono-qp text-[#090e18] outline-none focus:border-[#1e40af]"
                        />
                        <input
                          type="password"
                          value={apiKey}
                          onChange={(e) => setApiKey(e.target.value)}
                          placeholder="API Key（留空则使用本地内置解析器，不落盘存储）"
                          className="h-8 rounded-md border border-[#cbd5e1] bg-white px-2.5 text-[12px] font-mono-qp text-[#090e18] outline-none focus:border-[#1e40af]"
                        />
                        <input
                          type="text"
                          value={modelName}
                          onChange={(e) => setModelName(e.target.value)}
                          placeholder="Model ID (如 claude-sonnet-4 / gpt-4o-mini)"
                          className="h-8 rounded-md border border-[#cbd5e1] bg-white px-2.5 text-[12px] font-mono-qp text-[#090e18] outline-none focus:border-[#1e40af]"
                        />
                      </div>
                    )}
                  </div>

                  {feedback && (
                    <div className="border-l-2 border-[#0d9488] bg-[#f8fafc] px-3 py-2 text-[12.5px] text-[#090e18]">
                      {feedback}
                    </div>
                  )}

                  {error && (
                    <div className="border-l-2 border-[#dc2626] bg-[#fef2f2] px-3 py-2 text-[12.5px] text-[#991b1b]">
                      {error}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-[#090e18]">
                        Claude Code / Cursor / Antigravity MCP 配置
                      </span>
                      <button
                        type="button"
                        className="qp-btn"
                        aria-label="复制 MCP 配置"
                        onClick={() => handleCopy("mcp", MCP_JSON)}
                      >
                        {copiedKey === "mcp" ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copiedKey === "mcp" ? "已复制" : "复制"}</span>
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-[#e4e9f0] bg-[#f8fafc] p-3 font-mono-qp text-[11.5px] leading-relaxed text-[#090e18]">
                      {MCP_JSON}
                    </pre>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#090e18]">
                        <Terminal size={14} />
                        <span>本地命令行批量生成</span>
                      </span>
                      <button
                        type="button"
                        className="qp-btn"
                        aria-label="复制 CLI 命令"
                        onClick={() => handleCopy("cli", CLI_SNIPPET)}
                      >
                        {copiedKey === "cli" ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copiedKey === "cli" ? "已复制" : "复制"}</span>
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-[#e4e9f0] bg-[#f8fafc] p-3 font-mono-qp text-[11.5px] leading-relaxed text-[#090e18]">
                      {CLI_SNIPPET}
                    </pre>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-[#090e18]">
                        Sculta-Pipe 语法速查（来自 WASM 实时导出）
                      </span>
                      <button
                        type="button"
                        className="qp-btn"
                        aria-label="复制语法规范"
                        onClick={() => handleCopy("spec", scultaSpec)}
                      >
                        {copiedKey === "spec" ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copiedKey === "spec" ? "已复制" : "复制"}</span>
                      </button>
                    </div>
                    <pre className="max-h-[260px] overflow-auto rounded-lg border border-[#e4e9f0] bg-[#f8fafc] p-3 font-mono-qp text-[11px] leading-relaxed text-[#1e293b]">
                      {scultaSpec || "正在读取内核语法规范..."}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            <div className="mw-drawer-foot">
              <button type="button" className="qp-btn" onClick={onClose}>
                关闭
              </button>
              {tab === "ai" && (
                <button
                  type="button"
                  className="qp-btn qp-btn-primary"
                  disabled={busy || !prompt.trim()}
                  onClick={handleGenerate}
                >
                  <Sparkles size={13} />
                  <span>{busy ? "正在生成并校验..." : "生成并运行脚本"}</span>
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
