// V21|白板内置模板(/studio/ 的起点;全部由既有条目拼成,不含任何新设计)。
// 模板 = 一份合法 Board:门禁 scripts/check-studio.mjs 逐条断言零 errors / 零 warnings,
// 且不用「固定 DOM id」条目做重复实例。纯数据 .mjs:React 岛屿、MCP 与门禁三侧零转换共用。
//
// 排布依据:节点 = 条目页演示舞台(842×560)的等比缩略,宽 432 时高恒为 318(见 src/lib/board.mjs
// 的 STAGE / stageNodeHeight)。所以每个模板都是 960×716 自由画布上的 2×2 等大网格
// (列 x = 32 / 496,行 y = 32 / 366,间距 16)。模板只用默认态静止的条目
// (out/design-study/v21/studio-entries.json 实测 still = true)。默认模板 = 第一条。

const cell = (id, entry, x, y, params) => ({ id, entry, x, y, w: 432, h: 318, hAuto: true, ...(params ? { params } : {}) });

export const STUDIO_TEMPLATES = [
  {
    id: "glass-login",
    name: { zh: "玻璃登录卡", en: "Glass sign-in card" },
    blurb: {
      zh: "玻璃材质、输入框、主按钮、多选框四张标本排成 2×2。四个条目默认态全部静止。",
      en: "Glass, input, primary button and checkbox specimens in a two-by-two grid. All four entries are still by default.",
    },
    board: {
      v: 1,
      name: "玻璃登录卡",
      frame: { id: "free", w: 960, h: 716 },
      bg: "transparent",
      nodes: [
        cell("n1", "styles/glassmorphism", 32, 32),
        cell("n2", "components/input", 496, 32, { size: "lg", clearable: "on" }),
        cell("n3", "components/button", 496, 366, { variant: "primary", size: "lg" }),
        cell("n4", "components/checkbox", 32, 366),
      ],
    },
  },
  {
    id: "metric-grid",
    name: { zh: "指标网格", en: "Metric grid" },
    blurb: {
      zh: "数字直读、迷你趋势线、坐标轴网格、提示与图例四张数据可视化标本排成 2×2。",
      en: "Numeric readout, sparkline, chart axes, tooltip and legend: four dataviz specimens in a two-by-two grid.",
    },
    board: {
      v: 1,
      name: "指标网格",
      frame: { id: "free", w: 960, h: 716 },
      bg: "transparent",
      nodes: [
        cell("n1", "dataviz/stat", 32, 32),
        cell("n2", "dataviz/sparkline", 496, 32),
        cell("n3", "dataviz/dataviz-chart-axes", 32, 366),
        cell("n4", "dataviz/dataviz-tooltip-legend", 496, 366),
      ],
    },
  },
  {
    id: "ai-answer",
    name: { zh: "AI 回答卡", en: "AI answer card" },
    blurb: {
      zh: "建议操作 chips 与流式落字正文并排,主按钮在左下。流式正文带已签审的行为契约,导出 Prompt 时逐字内嵌。",
      en: "Suggestion chips beside the streaming answer, primary button bottom-left. The streaming entry carries a signed behavior contract, embedded verbatim in the exported prompt.",
    },
    board: {
      v: 1,
      name: "AI 回答卡",
      frame: { id: "free", w: 960, h: 716 },
      bg: "transparent",
      nodes: [
        cell("n1", "components/ai-suggestion-chips", 32, 32),
        cell("n2", "components/ai-streaming-response", 496, 32),
        cell("n3", "components/button", 32, 366, { variant: "primary", size: "lg" }),
      ],
    },
  },
  {
    id: "settings-row",
    name: { zh: "设置行", en: "Settings row" },
    blurb: {
      zh: "标签页、开关、填充滑杆、选择器四张标本排成 2×2,对照不同类型控件的舞台表现。",
      en: "Tabs, switch, fill slider and select in a two-by-two grid.",
    },
    board: {
      v: 1,
      name: "设置行",
      frame: { id: "free", w: 960, h: 716 },
      bg: "transparent",
      nodes: [
        cell("n1", "components/tabs", 32, 32),
        cell("n2", "components/switch", 496, 32),
        cell("n3", "components/slider-fill", 496, 366, { fillStyle: "wave" }),
        cell("n4", "components/select", 32, 366),
      ],
    },
  },
];
