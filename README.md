# douyin-sculta-studio

基于开源纯 Rust 无头 3D 建模内核 **[Sculta](https://github.com/wrong-nebula/sculta)**（`sculta-3d` v0.4.6，WASM 体积约 1.2 MB）搭建的本地 3D 建模与 AI Agent 工作台。打开浏览器即可运行真实的 `Sculta-Pipe` 声明式脚本，无需安装桌面版 Blender 或配置独立显卡。

## 核心能力与视频要点对照

| 视频提及能力 | 本地实现位置与机制 |
| :--- | :--- |
| 不到 2MB 纯 Rust 无头内核、无独显渲染 | 直接加载 `sculta-3d` 官方纯 Rust WASM 内核，在本地浏览器线程完成求值、GLB 打包与 CPU 软渲染 |
| 倒角、抽壳、打孔等基础 CAD 算子 | 倒角抽壳机箱与拉丝钢五孔法兰预设（`bevel` / `shell` / 批量 `cut`） |
| 曲线建模、螺纹、齿轮、环形阵列、扭曲/渐缩、简化与 UV 展开 | 啮合正齿轮组、螺旋螺纹六角螺栓、扭曲渐缩花瓶、曲面把手陶瓷杯预设（`gear` / `thread` / `loft` / `arc_tube` / `deform` / `unwrap`） |
| 建筑与多部件装配（致敬视频中的“大雄的家”） | 日式二层小屋 14 部件水密装配体，含门窗布尔开孔、坡屋顶、自发光障子窗与庭院围墙 |
| PBR 材质属性与无 GPU 四视图 / 工程图纸 | 支持金属度/粗糙度/色盘实时调节，提供 Three.js 3D 实时、CPU 四视图软渲染 PNG、1200×900 矢量 SVG 工程蓝图三种视口 |
| 严格模式几何约束校验与自动回滚 | 内置 `strict: true` 开关、事务快照（`checkpoint` / `undo` / `rollback`）与一键触发违例回滚验证 |
| 导出 GLB / STL / 3MF / STEP / OBJ | 一键导出当前场景真实文件；同时提供 `npm run sculta:demo` 本地命令行批量生成 |
| `Sculta-Pipe` 声明式语言与 MCP 接入 | 内置自然语言本地生成器（支持选配自定义大模型接口）与 Claude Code / Cursor / Antigravity MCP 配置面板 |

## 本地运行

```bash
npm install
npm run dev
```

打开终端输出的地址（默认 `http://localhost:5173`）即可进入工作台。

## 命令行与 MCP 用法

```bash
# 类型检查与生产构建
npm run build

# 使用 Node + sculta-3d 直接向 output/ 导出 GLB / STL / 3MF / PNG / SVG
npm run sculta:demo

# 启动 Sculta 标准 stdio MCP 服务
npm run sculta:mcp
```

在 Claude Code、Cursor 或 Antigravity 中接入 MCP：

```json
{
  "mcpServers": {
    "sculta": {
      "command": "npx",
      "args": ["-y", "-p", "sculta-3d", "sculta-mcp"]
    }
  }
}
```

## 相关文档

- 音频解析与工程拆解：[docs/audio-analysis.md](./docs/audio-analysis.md)
- 上游开源引擎：[wrong-nebula/sculta](https://github.com/wrong-nebula/sculta)（GPL-3.0）
