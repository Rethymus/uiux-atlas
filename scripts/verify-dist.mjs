// 构建产物核验:双语三层路由(首页/分类/条目)全部产出且含关键内容标记。
// 用法: node uiux-atlas/scripts/verify-dist.mjs  (exit 0 = 通过)
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readConfigBase } from "./lib/shot.mjs";
import { referenceFile } from "../src/lib/references.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const dist = join(root, "dist");
// 部署子路径(站点作为项目页发布在 <base>/ 下):标记里的站内链接与下方的全量地址检查都以它为前缀
const CONFIG_BASE = readConfigBase(root);
const BASE_SLASH = CONFIG_BASE.endsWith("/") ? CONFIG_BASE : `${CONFIG_BASE}/`;
// 站点 origin(astro.config.mjs 的 site;og:image 等绝对地址 = site + 带子路径的相对地址)
const CONFIG_SITE = (readFileSync(join(root, "astro.config.mjs"), "utf8").match(/\bsite:\s*["']([^"']+)["']/) ?? [])[1]?.replace(/\/+$/, "") ?? "";

const EXPECTED = {
  // styles 第 8 批 8 个 + 第 9 批(b13)maximalism / classic-brutalism / spatial-ui
  // + 新批 soft-glow-design / gel-candy-design 共 20 个
  // (与 scripts/verify-entries.mjs 的 styles 同一清单);
  // 条目页 zh 标记照通用规则 = nameZh ?? name,en = name(见下方逐条全检循环)。
  styles: ["glassmorphism", "neumorphism", "claymorphism", "neo-brutalism", "minimalism", "cyberpunk", "bento-grid", "flat-design", "skeuomorphism", "memphis-design", "swiss-international", "editorial-magazine", "frutiger-aero", "y2k-retro-futurism", "holographic-chrome", "maximalism", "classic-brutalism", "spatial-ui", "soft-glow-design", "gel-candy-design"],
  // materials 12 条基础 + b21-materials2 批(材质与光影补全)4 条
  // + 新批(光感扩展)8 条(soft-glow-glass / clear-frost / mist-glass / gel-material /
  // halo-glow-border / chromatic-edge / inner-glow-panel / breathing-glow)
  // + b30 批 4 条(glass-text / iridescent-glass / smoked-glass / paper-texture),共 28 个
  // (与 scripts/verify-entries.mjs 的 materials 同一清单)。
  materials: ["backdrop-filter", "filter-functions", "liquid-glass", "swiftui-materials", "fluent-acrylic", "fluent-mica", "m3-state-layers", "aurora-gradient", "grain-gradient", "blend-modes", "theme-shadow", "glass-effect-api", "contact-shadows", "specular-highlight", "dimming-layer", "depth-of-field", "soft-glow-glass", "clear-frost", "mist-glass", "gel-material", "halo-glow-border", "chromatic-edge", "inner-glow-panel", "breathing-glow", "glass-text", "iridescent-glass", "smoked-glass", "paper-texture"],
  // motion 第 8 批 8 个 + b14 批(动效补全)6 条 + b19 批(微交互补全·二)6 条
  // + 公式批(b25-math)spring-integrator / easing-math 2 条
  // + 液态主题切换批(b35-theme-liquid,调研 20)theme-* 10 条
  // + demo-kit 批(b36-demo-kit,调研 22§7 R2-1)demo-clock 1 条
  // + 导航与标签指示器族 4 条(scroll-aware-nav / stretchy-indicator /
  // tab-panel-shift / underline-draw),共 48 个
  // (与 scripts/verify-entries.mjs 的 motion 同一清单;
  //  与 scripts/check-theme-fx.mjs 的 PAGES 同源;
  //  demo-clock 另有 scripts/check-demo-kit.mjs 确定性证明门禁覆盖);
  // 条目页 zh 标记照通用规则 = nameZh ?? name,en = name(见下方逐条全检循环)。
  motion: ["motion-spring", "cubic-bezier", "swiftui-spring", "m3-spring-tokens", "scroll-driven-animations", "view-transitions", "count-up", "inertia-gesture", "skeleton-loading", "stagger-orchestration", "linear-easing", "press-feedback", "toast-spring", "overlay-entrance", "damping-craft", "smooth-craft", "slot-spring", "shake-decay", "scroll-overflow", "m3-duration-tokens", "easing-pairs", "choreography", "parallax", "haptics-web", "page-transitions", "flip-technique", "scroll-snap", "magnetic-hover", "kinetic-typography", "progress-motion", "handoff-curves", "spring-integrator", "easing-math", "theme-wave-flood", "theme-turbulence-edge", "theme-reveal-wipes", "theme-flip-stagger", "theme-toggle-morph", "theme-metaball-bridge", "theme-goo-filter", "theme-css-blobbing", "theme-water-fill", "theme-liquid-reveal", "demo-clock", "scroll-aware-nav", "stretchy-indicator", "tab-panel-shift", "underline-draw", "pointer-guide-expression"],
  // color 9 条基础 + b12-color 批 5 条 + b18-color2 批(色彩与主题二批)5 条
  // + 公式批(b25-math)oklch-conversion 1 条,共 20 个
  // (与 scripts/verify-entries.mjs 的 color 同一清单)。
  color: ["oklch-workflow", "oklch-space", "hct-tonal-palette", "m3-dynamic-color", "radix-color-scale", "light-dark", "rule-60-30-10", "wcag-contrast", "gradient-interpolation", "p3-wide-gamut", "semantic-token-layers", "m3-tone-surfaces", "color-psychology-ui", "theme-transition", "brand-color-system", "dark-mode-patterns", "status-color-system", "color-functions", "multi-theme-tokens", "oklch-conversion"],
  // type 3 条基础 + b11 批(排版补全)6 条 + b17-type2 批(排版二次补全)6 条
  // + 公式批(b25-math)modular-scale-math / rhythm-formula 2 条,共 17 个
  // (与 scripts/verify-entries.mjs 的 type 同一清单)。
  type: ["fluid-type-scale", "variable-fonts", "fluid-spacing", "measure-line-length", "wcag-text-spacing", "cjk-typography", "font-display-strategy", "text-wrap-balance", "drop-cap-initial", "tabular-numbers", "baseline-grid", "font-pairing", "small-caps-features", "vertical-rhythm", "display-typography", "modular-scale-math", "rhythm-formula"],
  // layout container-queries + b10 批(布局补全)8 条 + b16-layout2 批 6 条
  // + 公式批(b25-math)grid-math 1 条,共 16 个
  // (与 scripts/verify-entries.mjs 的 layout 同一清单)。
  // + V28 地基层 2 条(spacing-scale / breakpoints,调研 out/design-study/v28-foundation),共 19 个。
  layout: ["container-queries", "auto-fit-minmax", "subgrid", "position-sticky", "safe-area", "grid-lanes", "masonry-columns", "holy-grail", "anchor-positioning", "split-view", "aspect-ratio", "responsive-images", "logical-properties", "writing-modes", "custom-scrollbar", "grid-math", "css-random", "spacing-scale", "breakpoints"],
  // 第七分类 components:24 个 slug + 二批 6 条(cascader / collapse-panel / rate-score /
  // stepper / timeline / upload-states)+ 命令面板条目(command-palette,站点全站
  // Ctrl+K 的组件本体)+ AI 界面子分组 6 条(ai-streaming-response / ai-generative-ui /
  // ai-thinking-indicator / ai-suggestion-chips / ai-streaming-table / ai-answer-states)
  // + 滑杆与拖拽控件族 11 条(slider-fill / thumb-value-bubble / jelly-thumb /
  // tick-snap-slider / wheel-picker / multi-thumb-range / vertical-fader / arc-dial /
  // scrub-zoom / haptic-click-slider / m3-slider-spec)
  // + 导航与标签指示器族 5 条(gooey-tabs / pill-morph-tabs / m3-navigation-pill /
  // magic-line / dock-magnify),共 53 个(与 scripts/verify-entries.mjs 的 COMPONENT_SLUGS 同一清单,
  // 子分组序 basic/form/feedback/data/navigation/other/ai)——
  // 缺失检查并入常规逐条全检。
  components: [
    "button", "icon", "tag", "typography",
    "input", "select", "switch", "checkbox", "date-picker",
    "toast", "modal", "drawer", "alert", "tooltip",
    "table", "avatar", "badge", "card",
    "nav-menu", "tabs", "breadcrumb", "dropdown",
    "empty", "watermark",
    "cascader", "collapse-panel", "rate-score", "stepper", "timeline", "upload-states",
    "command-palette",
    "ai-streaming-response", "ai-generative-ui", "ai-thinking-indicator",
    "ai-suggestion-chips", "ai-streaming-table", "ai-answer-states",
    "slider-fill", "thumb-value-bubble", "jelly-thumb", "tick-snap-slider",
    "wheel-picker", "multi-thumb-range", "vertical-fader", "arc-dial",
    "scrub-zoom", "haptic-click-slider", "m3-slider-spec",
    "gooey-tabs", "pill-morph-tabs", "m3-navigation-pill", "magic-line", "dock-magnify",
    "login-form-mascot",
    // round30 浮层试点(V19 词表→条目血缘):sheet / popover / picture-in-picture
    "sheet", "popover", "picture-in-picture",
    // round31 第二波:notification / lightbox / context-menu
    "notification", "lightbox", "context-menu",
    // round32 第三波:popconfirm / menubar / interstitial
    "popconfirm", "menubar", "interstitial",
    // round33 第四波:pin-input / minimap / tree-view / result-page
    "pin-input", "minimap", "tree-view", "result-page",
    // round34 第五波:spinner / validation-message
    "spinner", "validation-message",
    // round35 第六波:blocking-loading / tags-input
    "blocking-loading", "tags-input",
    // round36 第七波:search-field / editable / segment-display / ticker(empty 原位升格不计新条)
    "search-field", "editable", "segment-display", "ticker",
  ],
  // 第八/第九分类 icons(图标体系,8+4=12 slug)与 dataviz(数据可视化,8+3+1=12 slug)——
  // icons 二批 b22(icon-font-vs-svg / icon-button / favicon-stack / icon-system-design)
  // 并入同一清单,与 scripts/verify-entries.mjs 的 ICONS_SLUGS/DATAVIZ_SLUGS 保持一致;
  // 条目页检查并入常规逐条全检。
  icons: [
    "icon-stroke-fill", "icon-grid-24", "icon-optical-sizing", "icon-aria-accessible",
    "icon-sprite-symbols", "icon-lucide-set", "icon-color-states", "icon-motion",
    "icon-font-vs-svg", "icon-button", "favicon-stack", "icon-system-design",
  ],
  dataviz: [
    "dataviz-categorical-palette", "dataviz-ordinal-scale", "dataviz-colorblind-safe",
    "dataviz-dashboard-density", "dataviz-chart-axes", "dataviz-tooltip-legend",
    "dataviz-chart-selection", "dataviz-color-ordering",
    // dataviz 扩编批(b23):small-multiples / chart-animation / chart-accessibility,
    // 与 scripts/verify-entries.mjs 的 DATAVIZ_SLUGS 保持同一清单。
    "small-multiples", "chart-animation", "chart-accessibility",
    // 公式批(b25-math):scale-functions 并入同一清单(与 verify-entries.mjs 同动作)。
    "scale-functions",
    // round34 第五波:sparkline / stat
    "sparkline", "stat",
  ],
  // 第十分类 principles(交互法则与无障碍,15+3+1=19 slug)——二批 b24
  // (aesthetic-usability / goal-gradient / pareto-principle)与公式批(b25-math)
  // contrast-ratio-formula 并入同一清单,
  // 与 scripts/verify-entries.mjs 的 PRINCIPLES_SLUGS 保持一致,并入常规逐条全检
  // (条目页 zh 标记照通用规则 = nameZh ?? name,en = name)。
  principles: [
    "fitts-law", "hick-law", "millers-law", "jakobs-law", "peak-end-rule",
    "doherty-threshold", "teslers-law", "gestalt-proximity", "gestalt-similarity-closure",
    "serial-position", "von-restorff", "apg-patterns", "wcag-checklist",
    "prefers-contrast", "keyboard-navigation",
    "aesthetic-usability", "goal-gradient", "pareto-principle",
    // 公式批(b25-math):contrast-ratio-formula 并入同一清单(与 verify-entries.mjs 同动作)。
    "contrast-ratio-formula",
    // 24 号前沿刷新批次 1(R1-A):减动效终态。
    "reduced-motion-final-state",
  ],
};

// 分类页 zh 标记(components zh 页标题文案;icons/dataviz/principles zh = 分类名逐字;en 页均为分类 id)
const CATEGORY_ZH_MARKERS = { components: "前端部件", icons: "图标体系", dataviz: "数据可视化", principles: "交互法则" };

const missing = [];
const contentFails = [];
let checked = 0;

function checkPage(rel, mustContain, label, mustNotContain = []) {
  checked += 1;
  const p = join(dist, rel);
  if (!existsSync(p)) {
    missing.push(rel);
    return;
  }
  const html = readFileSync(p, "utf8");
  for (const marker of mustContain) {
    if (!html.includes(marker)) contentFails.push(`${label} [${rel}] missing marker: "${marker}"`);
  }
  for (const marker of mustNotContain) {
    if (html.includes(marker)) contentFails.push(`${label} [${rel}] forbidden marker present: "${marker}"`);
  }
}

// 名称类标记(zh = nameZh/name,en = name)经 Astro 文本渲染会做 HTML 转义
// (覆盖 & < > " ' 五字符,如 "Stroke & Fill Icons" 落盘为 "Stroke &amp; Fill Icons",
// "Fitts's Law" 落盘为 "Fitts&#39;s Law"),按同样规则转义后再匹配。
const asRenderedText = (s) => s
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

if (!existsSync(dist)) {
  console.error(`dist missing: ${dist} — run "pnpm -C uiux-atlas run build" first`);
  process.exit(1);
}

// 首页 ×2(含「授人以渔」资源入口行 + 「趋势追踪」入口行的稳定文案;
// 另检站内搜索钮标记:全站页头搜索钮 data-palette-open + 双语 aria-label,
// 命令面板条目 components/command-palette 落地后纳入产物核验)
checkPage("index.html", ["UI/UX 设计全解图集", "授人以渔", "趋势追踪 →", "data-palette-open", "搜索 / Search", "data-selection-lab", "data-nav-indicator", "data-pointer-guide"], "zh home");
checkPage(join("en", "index.html"), ["UI/UX Design Atlas", "Go beyond", "Design trends →", "data-palette-open", "Search / 搜索", "data-selection-lab", "data-nav-indicator", "data-pointer-guide"], "en home");

// 资源页 ×2:标记 = 页面标题 + 五个组名 + 页尾「趋势追踪」互链(稳定文案)
checkPage(
  join("resources", "index.html"),
  ["深入学习的资源地图", "官方设计规范", "组件库", "交互与动效工具", "灵感画廊", "深学文档", "趋势追踪:兴起与退潮"],
  "zh resources",
);
checkPage(
  join("en", "resources", "index.html"),
  ["A map for going deeper", "Official design specs", "Component libraries", "Interaction and motion tools", "Inspiration galleries", "Deep-dive docs", "Trend tracker: rising &amp; cooling"],
  "en resources",
);

// 趋势页 ×2(zh 标记 =「趋势」,en = Trend tracker;另加两个方向段标题、
// 时点快照声明与一条互链 href,验证卡片网格与站内互链已渲染)
checkPage(
  join("trends", "index.html"),
  ["趋势", "正在兴起", "正在退潮", "时点快照", `href="${BASE_SLASH}styles/glassmorphism/"`],
  "zh trends",
);
checkPage(
  join("en", "trends", "index.html"),
  ["Design trend tracker", "Rising", "Cooling", "point-in-time snapshots", `href="${BASE_SLASH}en/styles/glassmorphism/"`],
  "en trends",
);

// 知识图谱页 ×2(/graph/ 与 /en/graph/,不入 EXPECTED —— 条目清单与总数不变):
// zh 标记 =「知识图谱」,en = "graph"(en 页标题 "Knowledge graph");
// 另检图谱自身产物标记:SVG 节点层 graph-nodes、逐节点命中圆 graph-node-hit、
// 条目圆点 gn-entry(每条目一个节点;b36-demo-kit 起共 225)必在;
// 条目页推荐面板标记 data-next-panel 不适用于此页 —— 断言其缺席
// (只查图谱自身标记,不套条目页标记清单)。
checkPage(
  join("graph", "index.html"),
  ["知识图谱", "graph-nodes", "graph-node-hit", "gn-entry"],
  "zh graph",
  ["data-next-panel"],
);
checkPage(
  join("en", "graph", "index.html"),
  ["graph", "graph-nodes", "graph-node-hit", "gn-entry"],
  "en graph",
  ["data-next-panel"],
);

// 白板页 ×2(V21;/studio/ 与 /en/studio/,不入 EXPECTED —— 条目清单与总数不变):
// 整页交互在 client:only 岛屿里,静态外壳只有 h1 + 简介 + noscript 提示 + 页脚入口。
// zh 标记 =「白板」与 noscript 文案首词,en = "Studio" 与 "needs JavaScript"。
checkPage(
  join("studio", "index.html"),
  ["白板", "需要启用 JavaScript", 'href="' + BASE_SLASH + 'studio/"'],
  "zh studio",
  ["data-next-panel"],
);
checkPage(
  join("en", "studio", "index.html"),
  ["Studio", "needs JavaScript", 'href="' + BASE_SLASH + 'en/studio/"'],
  "en studio",
  ["data-next-panel"],
);

// 分类列表页 ×2 ×9(zh 标记见 CATEGORY_ZH_MARKERS,缺省回退分类 id,与既有分类同法;
// 每页同时检站内搜索钮标记 data-palette-open——全站页头搜索钮随 Base.astro 全站产出)
for (const cat of Object.keys(EXPECTED)) {
  const zhMarker = CATEGORY_ZH_MARKERS[cat] ?? cat;
  checkPage(join(cat, "index.html"), [zhMarker, "data-palette-open"], `zh category ${cat}`);
  checkPage(join("en", cat, "index.html"), [cat, "data-palette-open"], `en category ${cat}`);
}

// 条目页 ×2 ×总条目数(b36-demo-kit 起 225):zh 页标记 = nameZh(缺省回退 name),en 页标记 = name
for (const [cat, slugs] of Object.entries(EXPECTED)) {
  for (const slug of slugs) {
    const schemaPath = join(root, "src", "content", "entries", cat, slug, "schema.json");
    let zhName = slug;
    let enName = slug;
    try {
      const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
      zhName = schema.nameZh ?? schema.name ?? slug;
      enName = schema.name ?? slug;
    } catch {
      contentFails.push(`cannot read schema name for ${cat}/${slug}`);
    }
    // V22 条目参考图:zh / en 两页的演示面板头都带参考图链接(带部署子路径),og:image 指向同一张图的绝对地址
    const refMarker = `class="demo-ref-link" href="${BASE_SLASH}${referenceFile(`${cat}/${slug}`)}"`;
    checkPage(join(cat, slug, "index.html"), [asRenderedText(zhName), "复制复刻 Prompt", "继续深入", "tokens.json", "skills/uiux-atlas/SKILL.md", refMarker], `zh entry ${cat}/${slug}`);
    checkPage(join("en", cat, slug, "index.html"), [asRenderedText(enName), "Copy replication prompt", "Go deeper", "tokens.json", "skills/uiux-atlas/SKILL.md", refMarker], `en entry ${cat}/${slug}`);
    const ogMarker = `<meta property="og:image" content="${CONFIG_SITE}${BASE_SLASH}${referenceFile(`${cat}/${slug}`)}"`;
    for (const rel of [join(cat, slug, "index.html"), join("en", cat, slug, "index.html")]) {
      if (existsSync(join(dist, rel)) && !readFileSync(join(dist, rel), "utf8").includes(ogMarker)) {
        contentFails.push(`entry og:image [${rel}] missing marker: "${ogMarker}"`);
      }
    }
    const tokenPath = join(dist, cat, slug, "tokens.json");
    if (!existsSync(tokenPath)) missing.push(`${cat}/${slug}/tokens.json`);
    else {
      try {
        const token = JSON.parse(readFileSync(tokenPath, "utf8"));
        if (token?.$type !== "group" || !token?.name) contentFails.push(`${cat}/${slug}/tokens.json invalid DTCG group`);
      } catch (error) {
        contentFails.push(`${cat}/${slug}/tokens.json unreadable: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }
}

// ── 条目页集合守卫:旧清单只能证明“期望页存在”,不能发现“清单外新增页”。
// 扫描 dist 中十分类下的实际条目页,与 EXPECTED 精确对账;多一页少一页都失败。
{
  const expectedEntryPages = new Set();
  for (const [cat, slugs] of Object.entries(EXPECTED)) {
    for (const slug of slugs) {
      expectedEntryPages.add(`${cat}/${slug}/index.html`);
      expectedEntryPages.add(`en/${cat}/${slug}/index.html`);
    }
  }
  const actualEntryPages = [];
  for (const cat of Object.keys(EXPECTED)) {
    for (const relRoot of [cat, `en/${cat}`]) {
      const dir = join(dist, relRoot);
      if (!existsSync(dir)) continue;
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.isDirectory() && existsSync(join(dir, e.name, "index.html"))) {
          actualEntryPages.push(`${relRoot}/${e.name}/index.html`);
        }
      }
    }
  }
  const actualSet = new Set(actualEntryPages);
  const extra = actualEntryPages.filter((p) => !expectedEntryPages.has(p)).sort();
  const missingFromScan = [...expectedEntryPages].filter((p) => !actualSet.has(p)).sort();
  if (extra.length > 0) contentFails.push(`条目页集合存在清单外页面:${extra.join(", ")}`);
  if (missingFromScan.length > 0) contentFails.push(`条目页集合缺少期望页面:${missingFromScan.join(", ")}`);
  console.log(`条目页集合核对:期望 ${expectedEntryPages.size},实际 ${actualEntryPages.length},额外 ${extra.length},缺失 ${missingFromScan.length}`);
}

// ── 配方页:列表页 ×2 + 配方详情页 ×2 ×N(清单 = out/recipes-manifest.json)──
// 列表页标记 = 页面标题 + 计数单位(i18n dict.recipes,双语稳定文案);
// 详情页 zh 标记 = nameZh、en = name(经 asRenderedText 转义后匹配,同条目页规则),
// 另检「复制复刻 Prompt」/「Copy replication prompt」按钮文案逐字(与条目页同源)。
{
  let recipes = [];
  try {
    recipes = JSON.parse(readFileSync(join(root, "out", "recipes-manifest.json"), "utf8"));
    if (!Array.isArray(recipes)) throw new Error("manifest is not an array");
  } catch (e) {
    contentFails.push(`recipes manifest unreadable [out/recipes-manifest.json]: ${e.message}`);
  }
  checkPage(join("recipes", "index.html"), ["设计配方", "份配方"], "zh recipes list");
  checkPage(join("en", "recipes", "index.html"), ["Design recipes", "recipes"], "en recipes list");
  for (const r of recipes) {
    const id = r?.id ?? "?";
    checkPage(
      join("recipes", id, "index.html"),
      [asRenderedText(r?.nameZh ?? id), "复制复刻 Prompt"],
      `zh recipe ${id}`,
    );
    checkPage(
      join("en", "recipes", id, "index.html"),
      [asRenderedText(r?.name ?? id), "Copy replication prompt"],
      `en recipe ${id}`,
    );
  }
}

// ── 路径页:列表页 ×2 + 路径详情页 ×2 ×N(清单 = out/paths-manifest.json)──
// 列表页标记 = 页面标题 + 计数单位(i18n dict.paths,双语稳定文案);
// 详情页 zh 标记 = nameZh、en = name(经 asRenderedText 转义后匹配,同条目/配方页规则)。
{
  let paths = [];
  try {
    paths = JSON.parse(readFileSync(join(root, "out", "paths-manifest.json"), "utf8"));
    if (!Array.isArray(paths)) throw new Error("manifest is not an array");
  } catch (e) {
    contentFails.push(`paths manifest unreadable [out/paths-manifest.json]: ${e.message}`);
  }
  checkPage(join("paths", "index.html"), ["学习路径", "条路径"], "zh paths list");
  checkPage(join("en", "paths", "index.html"), ["Learning paths", "paths"], "en paths list");
  for (const p of paths) {
    const id = p?.id ?? "?";
    checkPage(join("paths", id, "index.html"), [asRenderedText(p?.nameZh ?? id)], `zh path ${id}`);
    checkPage(join("en", "paths", id, "index.html"), [asRenderedText(p?.name ?? id)], `en path ${id}`);
  }
}

// ── 站内地址必须带部署子路径 ──
// 站点作为项目页发布在 <base>/ 下(astro.config.mjs 的 base):产物里任何不带前缀的根路径
// 站内地址(HTML 的 href/src、CSS url()、JS 字符串里的路径)在那儿都会 404。曾经漏网的
// 形态:MDX 正文里手写的互链、404 页的语言切换、demo 里的照片路径、字体预载地址。
{
  const SEG = "styles|materials|motion|color|type|layout|components|icons|dataviz|principles|resources|trends|en|registry|llms\\.txt|photos|LICENSE|_astro|sitemap|robots";
  const attrRe = /(?:href|src|content|action|poster)="(\/[^"]*)"/g;
  const cssUrlRe = /url\(\s*["']?(\/[^)"'\s]*)/g;
  const jsStrRe = new RegExp(`["'\`](\\/(${SEG})(?:\\/[^"'\`\\s<]*)?)["'\`]`, "g");
  const offenders = new Map(); // 取值 → Set(文件)
  let prefixedUrls = 0;
  const note = (value, file) => {
    if (value.startsWith(BASE_SLASH)) {
      prefixedUrls += 1;
      return;
    }
    if (!offenders.has(value)) offenders.set(value, new Set());
    offenders.get(value).add(file);
  };
  const walk = (d, rel) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) {
        walk(p, r);
      } else if (e.name.endsWith(".html")) {
        const s = readFileSync(p, "utf8");
        for (const m of s.matchAll(attrRe)) note(m[1], r);
        for (const m of s.matchAll(cssUrlRe)) note(m[1], r);
      } else if (e.name.endsWith(".css")) {
        for (const m of readFileSync(p, "utf8").matchAll(cssUrlRe)) note(m[1], r);
      } else if (e.name.endsWith(".js")) {
        for (const m of readFileSync(p, "utf8").matchAll(jsStrRe)) note(m[1], r);
      }
    }
  };
  walk(dist, "");
  console.log(`站内地址子路径检查:${prefixedUrls} 处带 ${BASE_SLASH} 前缀,${offenders.size} 种取值漏网`);
  for (const [value, files] of offenders) {
    contentFails.push(`站内地址缺部署子路径 ${BASE_SLASH}:${value} ← ${files.size} 个文件,如 ${[...files][0]}`);
  }
}

console.log(JSON.stringify({ checked, missing: missing.length, contentFails: contentFails.length }));
if (missing.length > 0) {
  console.error(`\n=== ${missing.length} page(s) missing ===`);
  for (const m of missing) console.error(" -", m);
}
if (contentFails.length > 0) {
  console.error(`\n=== ${contentFails.length} content marker failure(s) ===`);
  for (const c of contentFails) console.error(" -", c);
}
if (missing.length > 0 || contentFails.length > 0) process.exit(1);
console.log("verify-dist: PASS");
