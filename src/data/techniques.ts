import type { Locale } from "@/lib/types";

/**
 * 封闭技法词表(closed technique vocabulary,22 号报告 §7 R2-3)。
 *
 * 来源与生成方式(半自动):临时脚本(系统临时目录,不入仓库)从既有 225 条
 * 条目的 schema.json aliases(833 个)与 name/nameZh 全量提炼,叠加 MDX h2/h3
 * 扫描(h2 全站为模板化四节标题 14 种、h3 为 0——结构标题无技法区分度,故
 * 技法信号以 aliases/name 为主、h2/h3 仅贡献「结构与 DOM」等模板词,已剔除);
 * 人工校订归并同义词(如 Frosted Glass/毛玻璃、Contact Shadow/AO)、剔除纯
 * 组件名重复(如 Date Picker/Cascader 这类部件本体不算技法)后落为封闭枚举。
 *
 * 消费方:
 *   - schema.json 的可选字段 techniques(值必须命中本词表;
 *     scripts/verify-entries.mjs 以本文件为唯一事实源校验非法值);
 *   - FilterBar「按技法」过滤维(src/components/FilterBar.tsx);
 *   - buildPrompt 产物「技法清单」段(src/lib/prompt.ts);
 *   - llms.txt 条目行(src/pages/llms.txt.ts)。
 *
 * 纪律:封闭枚举——新增/删除技法只能改本文件;一切计数(词表规模、过滤计数、
 * prompt 行数)同源直算,禁止手写常量。本批(机制批)不给任何条目填
 * techniques 数据,数据填充延后下一批。
 */
export interface Technique {
  /** 机器 id(kebab-case;schema.techniques[] 与过滤 query 参数用它) */
  readonly id: string;
  /** 中文名(zh 站展示) */
  readonly zh: string;
  /** 英文名(en 站展示) */
  readonly en: string;
}

/**
 * 词表本体(封闭枚举,按主题分注释段;每行单条记录,便于
 * scripts/verify-entries.mjs 机器解析与人工 diff)。
 */
export const TECHNIQUES = [
  // ── 风格流派(styles 谱系;条目名/别名的规范形) ──
  { id: "glassmorphism", zh: "毛玻璃", en: "Glassmorphism" },
  { id: "neumorphism", zh: "新拟物", en: "Neumorphism" },
  { id: "claymorphism", zh: "黏土拟物", en: "Claymorphism" },
  { id: "neo-brutalism", zh: "新粗野主义", en: "Neo-Brutalism" },
  { id: "classic-brutalism", zh: "经典粗野主义", en: "Classic Brutalism" },
  { id: "minimalism", zh: "极简主义", en: "Minimalism" },
  { id: "maximalism", zh: "极繁主义", en: "Maximalism" },
  { id: "flat-design", zh: "扁平化设计", en: "Flat Design" },
  { id: "skeuomorphism", zh: "拟物化", en: "Skeuomorphism" },
  { id: "memphis-design", zh: "孟菲斯设计", en: "Memphis Design" },
  { id: "swiss-style", zh: "瑞士国际主义", en: "Swiss International Style" },
  { id: "editorial-magazine", zh: "杂志编辑风", en: "Editorial Magazine" },
  { id: "cyberpunk", zh: "赛博朋克", en: "Cyberpunk" },
  { id: "frutiger-aero", zh: "Frutiger Aero", en: "Frutiger Aero" },
  { id: "y2k-retro-futurism", zh: "Y2K 复古未来主义", en: "Y2K Retro-Futurism" },
  { id: "holographic-chrome", zh: "全息铬光", en: "Holographic Chrome" },
  { id: "spatial-ui", zh: "空间 UI", en: "Spatial UI" },
  { id: "soft-glow-aesthetics", zh: "柔光美学", en: "Soft-Glow Aesthetics" },
  { id: "gel-candy-style", zh: "糖果果冻风", en: "Gel-Candy Style" },
  { id: "bento-grid", zh: "便当盒布局", en: "Bento Grid" },
  // ── 材质与光影工艺 ──
  { id: "backdrop-filter", zh: "背景滤镜模糊", en: "Backdrop Blur / backdrop-filter" },
  { id: "liquid-glass", zh: "液态玻璃", en: "Liquid Glass" },
  { id: "glass-effect-api", zh: "玻璃效果 API", en: "Glass Effect API" },
  { id: "acrylic-material", zh: "亚克力材质", en: "Acrylic Material" },
  { id: "mica-material", zh: "云母材质", en: "Mica Material" },
  { id: "system-materials", zh: "系统材质 Vibrancy", en: "System Materials / Vibrancy" },
  { id: "state-layers", zh: "状态层", en: "State Layers" },
  { id: "aurora-gradient", zh: "极光/网格渐变", en: "Aurora / Mesh Gradient" },
  { id: "grain-gradient", zh: "颗粒噪点渐变", en: "Grain Gradient" },
  { id: "filter-functions", zh: "滤镜函数族", en: "Filter Functions" },
  { id: "blend-modes", zh: "混合模式", en: "Blend Modes" },
  { id: "contact-shadows", zh: "接触阴影", en: "Contact Shadows" },
  { id: "specular-highlight", zh: "镜面高光", en: "Specular Highlight" },
  { id: "theme-shadow", zh: "主题海拔阴影", en: "Theme / Elevation Shadows" },
  { id: "dimming-layer", zh: "压暗层 Scrim", en: "Dimming Layer / Scrim" },
  { id: "depth-of-field", zh: "景深层次", en: "Depth of Field" },
  { id: "glass-text", zh: "折射玻璃文字", en: "Glass Text" },
  { id: "iridescent-glass", zh: "虹彩玻璃", en: "Iridescent Glass" },
  { id: "chromatic-edge", zh: "玻璃色散边", en: "Chromatic Edge" },
  { id: "halo-glow-border", zh: "光晕描边", en: "Halo Glow Border" },
  { id: "inner-glow-panel", zh: "内发光面板", en: "Inner Glow Panel" },
  { id: "breathing-glow", zh: "呼吸光晕", en: "Breathing Glow" },
  { id: "soft-glow-glass", zh: "柔光玻璃", en: "Soft-Glow Glass" },
  { id: "gel-material", zh: "果冻凝胶材质", en: "Gel Material" },
  { id: "paper-texture", zh: "纸纹材质", en: "Paper Texture" },
  { id: "border-beam", zh: "流光描边", en: "Border Beam" },
  { id: "glow-text", zh: "霓虹发光文字", en: "Neon Glow Text" },
  { id: "css-mask", zh: "CSS 遮罩", en: "CSS Mask" },
  { id: "svg-filters", zh: "SVG 滤镜(feTurbulence)", en: "SVG Filters / feTurbulence" },
  // ── 色彩与主题方法 ──
  { id: "oklch", zh: "OKLCH 色彩空间", en: "OKLCH Color Space" },
  { id: "hct-tonal-palette", zh: "HCT 色调调色板", en: "HCT Tonal Palette" },
  { id: "dynamic-color", zh: "动态取色", en: "Dynamic Color" },
  { id: "color-mix", zh: "color-mix() 混色", en: "color-mix()" },
  { id: "relative-color", zh: "相对颜色语法", en: "Relative Color Syntax" },
  { id: "light-dark", zh: "light-dark() 双值取色", en: "light-dark()" },
  { id: "wide-gamut-p3", zh: "P3 广色域", en: "Wide Gamut (P3)" },
  { id: "gradient-interpolation", zh: "渐变插值空间", en: "Gradient Interpolation Space" },
  { id: "semantic-color-scale", zh: "语义色阶", en: "Semantic Color Scale" },
  { id: "semantic-token-layers", zh: "语义 Token 分层", en: "Semantic Token Layers" },
  { id: "multi-theme-tokens", zh: "多主题 Token", en: "Multi-Theme Tokens" },
  { id: "dark-mode-patterns", zh: "暗色设计模式", en: "Dark Mode Patterns" },
  { id: "contrast-ratio", zh: "对比度比值(WCAG)", en: "WCAG Contrast Ratio" },
  { id: "rule-60-30-10", zh: "60-30-10 法则", en: "60-30-10 Rule" },
  { id: "status-colors", zh: "语义状态色", en: "Status Color System" },
  { id: "color-psychology", zh: "色彩心理", en: "Color Psychology" },
  { id: "categorical-palette", zh: "分类色板", en: "Categorical Palette" },
  { id: "sequential-scale", zh: "顺序色阶", en: "Sequential Scale / Color Ramp" },
  { id: "colorblind-safe", zh: "色盲安全配色", en: "Colorblind-Safe Colors" },
  { id: "data-color-ordering", zh: "数据色序与强调", en: "Data Color Ordering" },
  { id: "brand-color-derivation", zh: "品牌色派生", en: "Brand Palette Derivation" },
  { id: "tonal-surfaces", zh: "色调表面", en: "Tone-Based Surfaces" },
  { id: "alpha-compositing", zh: "透明度合成", en: "Alpha Compositing" },
  // ── 排版工艺 ──
  { id: "fluid-type-scale", zh: "流式字阶", en: "Fluid Type Scale" },
  { id: "clamp-fluid-values", zh: "clamp() 流式取值", en: "clamp() Fluid Values" },
  { id: "variable-fonts", zh: "可变字体", en: "Variable Fonts" },
  { id: "font-loading-strategy", zh: "字体加载策略", en: "Font Loading Strategy" },
  { id: "font-pairing", zh: "字体搭配", en: "Font Pairing" },
  { id: "modular-type-scale", zh: "模数字阶", en: "Modular Type Scale" },
  { id: "baseline-grid", zh: "基线网格", en: "Baseline Grid" },
  { id: "vertical-rhythm", zh: "垂直韵律", en: "Vertical Rhythm" },
  { id: "measure-line-length", zh: "行长控制", en: "Measure & Line Length" },
  { id: "text-wrap-balance", zh: "平衡换行", en: "text-wrap Balance" },
  { id: "drop-cap", zh: "首字下沉", en: "Drop Cap" },
  { id: "tabular-numbers", zh: "表格数字", en: "Tabular Numbers" },
  { id: "opentype-features", zh: "OpenType 特性", en: "OpenType Features" },
  { id: "cjk-typography", zh: "中文排版", en: "CJK Typography" },
  { id: "wcag-text-spacing", zh: "文字间距适配", en: "WCAG Text Spacing" },
  { id: "kinetic-typography", zh: "动态文字", en: "Kinetic Typography" },
  { id: "fluid-spacing", zh: "流式间距", en: "Fluid Spacing" },
  { id: "optical-sizing", zh: "光学缩放对齐", en: "Optical Sizing" },
  // ── 布局与响应式 ──
  { id: "container-queries", zh: "容器查询", en: "Container Queries" },
  { id: "auto-fit-minmax", zh: "无断点流式网格", en: "auto-fit + minmax" },
  { id: "subgrid", zh: "子网格", en: "Subgrid" },
  { id: "grid-template-areas", zh: "命名区域布局", en: "Grid Template Areas" },
  { id: "grid-math", zh: "网格数学", en: "Grid Math" },
  { id: "masonry", zh: "瀑布流", en: "Masonry" },
  { id: "holy-grail-layout", zh: "圣杯布局", en: "Holy Grail Layout" },
  { id: "sticky-positioning", zh: "粘性定位", en: "Sticky Positioning" },
  { id: "aspect-ratio", zh: "宽高比", en: "Aspect Ratio" },
  { id: "anchor-positioning", zh: "锚点定位", en: "Anchor Positioning" },
  { id: "logical-properties", zh: "逻辑属性", en: "Logical Properties" },
  { id: "writing-modes", zh: "书写模式", en: "Writing Modes" },
  { id: "safe-area-insets", zh: "安全区适配", en: "Safe Area Insets" },
  { id: "responsive-images", zh: "响应式图片", en: "Responsive Images" },
  { id: "split-view", zh: "分栏视图", en: "Split View" },
  { id: "custom-scrollbar", zh: "自定义滚动条", en: "Custom Scrollbar" },
  // ── 部件交互模式 ──
  { id: "modal-dialog", zh: "模态对话框", en: "Modal Dialog" },
  { id: "drawer-panel", zh: "侧滑抽屉", en: "Drawer / Slide-over" },
  { id: "toast-snackbar", zh: "全局轻提示", en: "Toast / Snackbar" },
  { id: "command-palette", zh: "命令面板", en: "Command Palette" },
  { id: "dropdown-menu", zh: "下拉菜单", en: "Dropdown Menu" },
  { id: "accordion", zh: "折叠手风琴", en: "Accordion" },
  { id: "tabs-interface", zh: "标签页", en: "Tabs" },
  { id: "stepper-wizard", zh: "步骤条", en: "Stepper / Wizard" },
  { id: "skeleton-screen", zh: "骨架屏", en: "Skeleton Screen" },
  { id: "empty-state", zh: "空状态", en: "Empty State" },
  { id: "watermark", zh: "水印", en: "Watermark" },
  { id: "tooltip", zh: "气泡提示", en: "Tooltip" },
  { id: "file-upload-states", zh: "上传三态", en: "File Upload States" },
  // ── AI 界面 ──
  { id: "streaming-render", zh: "流式渲染", en: "Streaming Render" },
  { id: "generative-ui", zh: "生成式 UI", en: "Generative UI" },
  { id: "thinking-indicator", zh: "思考中指示器", en: "Thinking Indicator" },
  { id: "suggestion-chips", zh: "建议操作 Chips", en: "Suggestion Chips" },
  { id: "answer-safety-states", zh: "回答安全态", en: "Answer Safety States" },
  // ── 动效与微交互 ──
  { id: "spring-physics", zh: "物理弹簧", en: "Spring Physics" },
  { id: "spring-integrator", zh: "弹簧积分器", en: "Spring Integrator" },
  { id: "damping-ratio-feel", zh: "阻尼比手感", en: "Damping-Ratio Feel" },
  { id: "cubic-bezier-easing", zh: "贝塞尔缓动", en: "Cubic-Bézier Easing" },
  { id: "linear-easing-sampling", zh: "linear() 缓动采样", en: "linear() Easing Sampling" },
  { id: "easing-duration-pairs", zh: "缓动-时长配对", en: "Easing-Duration Pairs" },
  { id: "duration-tokens", zh: "时长令牌", en: "Duration Tokens" },
  { id: "stagger-orchestration", zh: "交错编排", en: "Stagger Orchestration" },
  { id: "choreography", zh: "方向性编排", en: "Choreography" },
  { id: "flip-technique", zh: "FLIP 技术", en: "FLIP Technique" },
  { id: "layout-animation", zh: "布局动画 layoutId", en: "Layout Animation (layoutId)" },
  { id: "velocity-handoff", zh: "速度接力", en: "Velocity Handoff" },
  { id: "inertia-gesture", zh: "惯性手势", en: "Inertia Gesture" },
  { id: "scroll-driven-animations", zh: "滚动驱动动画", en: "Scroll-Driven Animations" },
  { id: "scroll-snap", zh: "滚动吸附", en: "Scroll Snap" },
  { id: "overscroll-behavior", zh: "滚动链控制", en: "Overscroll Behavior" },
  { id: "parallax", zh: "视差滚动", en: "Parallax" },
  { id: "view-transitions", zh: "视图过渡", en: "View Transitions" },
  { id: "shared-element-transition", zh: "共享元素过渡", en: "Shared-Element Transition" },
  { id: "overlay-entrance", zh: "浮层入场", en: "Overlay Entrance" },
  { id: "press-feedback", zh: "按压反馈", en: "Press Feedback" },
  { id: "magnetic-hover", zh: "磁吸悬停", en: "Magnetic Hover" },
  { id: "count-up-numbers", zh: "数字滚动", en: "Count-Up Numbers" },
  { id: "progress-motion", zh: "进度反馈动效", en: "Progress Motion" },
  { id: "haptics-vibration", zh: "触觉反馈", en: "Haptics / Vibration API" },
  { id: "reduced-motion-fallback", zh: "减动效降级", en: "Reduced-Motion Fallback" },
  { id: "pointer-following", zh: "指针跟随", en: "Pointer Following" },
  { id: "character-performance", zh: "角色表演", en: "Character Performance" },
  { id: "selection-lab", zh: "选择动作实验室", en: "Selection Lab" },
  { id: "anti-default-constraints", zh: "反默认约束", en: "Anti-Default Constraints" },
  { id: "deterministic-clock", zh: "确定性时钟", en: "Deterministic Demo Clock" },
  { id: "shake-decay", zh: "错误抖动衰减", en: "Shake Decay" },
  { id: "liquid-theme-switch", zh: "液体主题切换", en: "Liquid Theme Switch" },
  { id: "wave-flood", zh: "波浪涌入", en: "Wave Flood" },
  { id: "goo-filter", zh: "Gooey 融合滤镜", en: "Gooey Filter" },
  { id: "css-blobbing", zh: "纯 CSS 形状融合", en: "CSS Blobbing" },
  { id: "metaball-bridge", zh: "液滴连接桥", en: "Metaball Bridge" },
  { id: "turbulence-edge", zh: "湍流液缘", en: "Turbulence Edge" },
  { id: "flip-stagger", zh: "元素级翻转换肤", en: "Flip Stagger" },
  { id: "toggle-morph", zh: "切换钮液态变形", en: "Toggle Morph" },
  { id: "clip-path-reveal", zh: "clip-path 揭示", en: "clip-path Reveal" },
  // ── 图标体系 ──
  { id: "icon-grid", zh: "图标栅格", en: "Icon Grid" },
  { id: "stroke-fill-icons", zh: "描边与填充图标", en: "Stroke & Fill Icons" },
  { id: "icon-sprites", zh: "SVG Symbol 雪碧图", en: "SVG Symbol Sprites" },
  { id: "icon-font-vs-svg", zh: "图标字体 vs SVG", en: "Icon Font vs SVG" },
  { id: "currentcolor-styling", zh: "currentColor 染色", en: "currentColor Styling" },
  { id: "favicon-stack", zh: "Favicon 体系", en: "Favicon Stack" },
  { id: "icon-micro-motion", zh: "图标微动效(描边绘制)", en: "Icon Micro-Motion / Stroke Draw" },
  { id: "open-source-icon-sets", zh: "开源图标集", en: "Open-Source Icon Sets" },
  { id: "icon-semantics", zh: "图标语义与无障碍", en: "Icon Semantics & A11y" },
  // ── 数据可视化 ──
  { id: "chart-animation", zh: "图表动效", en: "Chart Animation" },
  { id: "chart-axes-grid", zh: "坐标轴与网格", en: "Chart Axes & Grid" },
  { id: "tooltip-legend", zh: "图例与提示", en: "Tooltip & Legend" },
  { id: "small-multiples", zh: "小倍数图", en: "Small Multiples" },
  { id: "scale-functions", zh: "标度函数", en: "Scale Functions" },
  { id: "dashboard-density", zh: "仪表盘密度", en: "Dashboard Density" },
  { id: "chart-selection", zh: "图表选型", en: "Chart Selection" },
  // ── 交互法则与无障碍 ──
  { id: "fitts-law", zh: "Fitts 定律", en: "Fitts's Law" },
  { id: "hicks-law", zh: "Hick 定律", en: "Hick's Law" },
  { id: "millers-law", zh: "Miller 7±2 法则", en: "Miller's Law" },
  { id: "jakobs-law", zh: "Jakob 定律", en: "Jakob's Law" },
  { id: "teslers-law", zh: "Tesler 定律", en: "Tesler's Law" },
  { id: "doherty-threshold", zh: "Doherty 阈值", en: "Doherty Threshold" },
  { id: "peak-end-rule", zh: "峰终定律", en: "Peak-End Rule" },
  { id: "serial-position-effect", zh: "系列位置效应", en: "Serial-Position Effect" },
  { id: "von-restorff-effect", zh: "冯·雷斯托夫效应", en: "Von Restorff Effect" },
  { id: "goal-gradient-effect", zh: "目标梯度效应", en: "Goal-Gradient Effect" },
  { id: "aesthetic-usability-effect", zh: "审美可用性效应", en: "Aesthetic-Usability Effect" },
  { id: "pareto-principle", zh: "帕累托法则", en: "Pareto Principle" },
  { id: "gestalt-proximity", zh: "格式塔·接近性", en: "Gestalt: Proximity" },
  { id: "gestalt-similarity-closure", zh: "格式塔·相似与闭合", en: "Gestalt: Similarity & Closure" },
  { id: "keyboard-navigation", zh: "键盘导航", en: "Keyboard Navigation" },
  { id: "aria-apg-patterns", zh: "WAI-ARIA APG 模式", en: "WAI-ARIA APG Patterns" },
  { id: "wcag-quick-checklist", zh: "WCAG 快速清单", en: "WCAG Quick Checklist" },
  { id: "prefers-contrast-adaptation", zh: "对比度偏好适配", en: "prefers-contrast Adaptation" },
  { id: "css-custom-properties", zh: "CSS 自定义属性", en: "CSS Custom Properties" },
] as const satisfies readonly Technique[];

/** 词表机器 id 的封闭联合类型 */
export type TechniqueId = (typeof TECHNIQUES)[number]["id"];

/** 词表规模(同源直算,禁手写常量) */
export const TECHNIQUE_COUNT = TECHNIQUES.length;

/** id → 词条映射(O(n) 构建一次,消费方 O(1) 查名) */
const TECHNIQUE_MAP: ReadonlyMap<string, Technique> = new Map(
  TECHNIQUES.map((t) => [t.id, t]),
);

/** id 是否命中词表(schema 校验、llms.txt、过滤共用同一个判定) */
export function isTechniqueId(id: string): boolean {
  return TECHNIQUE_MAP.has(id);
}

/** 按 locale 取技法双语名;未命中返回 null(调用方自行决定跳过) */
export function techniqueName(id: string, locale: Locale): string | null {
  const t = TECHNIQUE_MAP.get(id);
  if (!t) return null;
  return locale === "en" ? t.en : t.zh;
}
