// 条目完整性自动校验:结构、双语、来源、参数 shape 全部机器判定。
// 用法: node uiux-atlas/scripts/verify-entries.mjs  (exit 0 = 通过)
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_CAPTURE_MANIFEST } from "../src/lib/interaction-contract.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const entriesRoot = join(root, "src", "content", "entries");

// 第七分类 components:24 个 slug(组件库分类学,六子分组)+ 二批 6 条
// (cascader / collapse-panel / rate-score / stepper / timeline / upload-states)
// + 命令面板条目(command-palette,站点全站 Ctrl+K 的组件本体,吃狗粮条目)共 31 条。
// + AI 界面子分组 6 条(ai-streaming-response / ai-generative-ui / ai-thinking-indicator /
// ai-suggestion-chips / ai-streaming-table / ai-answer-states,subgroup="ai" 为第七值,
// 与 src/lib/types.ts SUBGROUPS、src/i18n/ui.ts subgroups 同清单)。
// + 滑杆与拖拽控件族 11 条(v13b-slider-a/b/c,调研 23a:slider-fill / thumb-value-bubble /
// jelly-thumb / tick-snap-slider / wheel-picker / multi-thumb-range / vertical-fader /
// arc-dial / scrub-zoom / haptic-click-slider / m3-slider-spec,均属 form 子分组)。
// + 导航与标签指示器族 5 条(v13c-nav-b:gooey-tabs / pill-morph-tabs /
// m3-navigation-pill / magic-line / dock-magnify,均属 navigation 子分组)。
// 53 条已全部落地,均在下方 EXPECTED 缺失强制校验内(与其他分类同规则);
// 条目级检查照常逐条全检(额外要求 subgroup ∈ 七值;nameZh 非空为全条目通用检查)。
const COMPONENT_SLUGS = [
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
];

// 第八/第九分类 icons(图标体系)与 dataviz(数据可视化)。
// icons 首批 8 条已落地;icons 第二批 b22-icons2(补全:icon-font-vs-svg / icon-button /
// favicon-stack / icon-system-design,调研 07 + 12 补研 §12)落地即并入同一缺失强制校验
// (与 b23-dataviz、b24-principles2 同动作);条目级检查照常逐条全检(nameZh 非空为全条目通用检查)。
const ICONS_SLUGS = [
  "icon-stroke-fill", "icon-grid-24", "icon-optical-sizing", "icon-aria-accessible",
  "icon-sprite-symbols", "icon-lucide-set", "icon-color-states", "icon-motion",
  "icon-font-vs-svg", "icon-button", "favicon-stack", "icon-system-design",
];
// dataviz 扩编批(b23):small-multiples / chart-animation / chart-accessibility 三条落地,
// 与既有 8 条并入同一强制校验(与此前各批「同动作」一致)。
// 公式批(b25-math):scale-functions 落地即并入同一缺失强制校验(与其他分类同动作)。
const DATAVIZ_SLUGS = [
  "dataviz-categorical-palette", "dataviz-ordinal-scale", "dataviz-colorblind-safe",
  "dataviz-dashboard-density", "dataviz-chart-axes", "dataviz-tooltip-legend",
  "dataviz-chart-selection", "dataviz-color-ordering",
  "small-multiples", "chart-animation", "chart-accessibility",
  "scale-functions",
  // round34 第五波:sparkline / stat
  "sparkline", "stat",
];

// 第十分类 principles(交互法则与无障碍,15 slug)。
// 15 条已全部落地,自本轮起并入下方 EXPECTED 缺失强制校验(与 components/icons/dataviz
// 批产收口同动作);条目级检查照常逐条全检(nameZh 非空为全条目通用检查)。
// b24-principles2 批(aesthetic-usability/goal-gradient/pareto-principle,调研 12 补研 §14)落地即并入同一强制校验。
// 公式批(b25-math):contrast-ratio-formula 落地即并入同一强制校验(同前批动作)。
const PRINCIPLES_SLUGS = [
  "fitts-law", "hick-law", "millers-law", "jakobs-law", "peak-end-rule",
  "doherty-threshold", "teslers-law", "gestalt-proximity", "gestalt-similarity-closure",
  "serial-position", "von-restorff", "apg-patterns", "wcag-checklist",
  "prefers-contrast", "keyboard-navigation",
  "aesthetic-usability", "goal-gradient", "pareto-principle",
  "contrast-ratio-formula",
  // 24 号前沿刷新批次 1(R1-A):减动效终态——reduce-motion 用户的终态呈现与站内覆盖开关。
  "reduced-motion-final-state",
];

const EXPECTED = {
  // styles 第 8 批:8 个风格史条目已落地,自本轮起并入缺失强制校验(与 icons/dataviz 同动作)。
  // styles 第 9 批(b13):maximalism / classic-brutalism / spatial-ui 落地后并入(同动作)。
  styles: [
    "glassmorphism", "neumorphism", "claymorphism", "neo-brutalism",
    "minimalism", "cyberpunk", "bento-grid",
    "flat-design", "skeuomorphism", "memphis-design", "swiss-international",
    "editorial-magazine", "frutiger-aero", "y2k-retro-futurism", "holographic-chrome",
    "maximalism", "classic-brutalism", "spatial-ui",
    // 新批(styles 质感扩展):soft-glow-design / gel-candy-design 落地即并入缺失强制校验(同前批动作)。
    "soft-glow-design", "gel-candy-design",
  ],
  materials: [
    "backdrop-filter", "filter-functions", "liquid-glass", "swiftui-materials",
    "fluent-acrylic", "fluent-mica", "m3-state-layers", "aurora-gradient",
    "grain-gradient", "blend-modes", "theme-shadow", "glass-effect-api",
    // b21-materials2 批(材质与光影补全):4 条(调研 09/12),落地即并入缺失强制校验
    // (与 color b12 批同动作)。
    "contact-shadows", "specular-highlight", "dimming-layer", "depth-of-field",
    // 新批(materials 光感扩展):8 条(soft-glow-glass / clear-frost / mist-glass /
    // gel-material / halo-glow-border / chromatic-edge / inner-glow-panel / breathing-glow),
    // 落地即并入缺失强制校验(与 styles 新批同动作)。
    "soft-glow-glass", "clear-frost", "mist-glass", "gel-material",
    "halo-glow-border", "chromatic-edge", "inner-glow-panel", "breathing-glow",
    // b30 批(materials 质感补全):4 条(glass-text / iridescent-glass / smoked-glass /
    // paper-texture),落地即并入缺失强制校验(与前批同动作)。
    "glass-text", "iridescent-glass", "smoked-glass", "paper-texture",
  ],
  // motion 第 8 批:8 个工艺/行为条目已落地,自本轮起并入缺失强制校验(与 styles 第 8 批同动作)。
  // b14 批(动效补全):6 条 M3/Web 动效条目并入同一强制校验。
  // b19 批(微交互补全·二):6 条(调研 10§7/§8.2 + 12§3/§4/§5/§6/§14),落地即并入缺失强制校验。
  motion: [
    "motion-spring", "cubic-bezier", "swiftui-spring", "m3-spring-tokens",
    "scroll-driven-animations", "view-transitions", "count-up", "inertia-gesture",
    "skeleton-loading", "stagger-orchestration", "linear-easing",
    "press-feedback", "toast-spring", "overlay-entrance",
    "damping-craft", "smooth-craft", "slot-spring", "shake-decay", "scroll-overflow",
    "m3-duration-tokens", "easing-pairs", "choreography", "parallax",
    "haptics-web", "page-transitions",
    "flip-technique", "scroll-snap", "magnetic-hover", "kinetic-typography",
    "progress-motion", "handoff-curves",
    // 公式批(b25-math):spring-integrator / easing-math 落地即并入缺失强制校验(同前批动作)。
    "spring-integrator", "easing-math",
    // 液态主题切换批(b35-theme-liquid,调研 20):10 条 motion/theme-* 落地即并入
    // 缺失强制校验(同前批动作;与 scripts/check-theme-fx.mjs 的 PAGES、
    // scripts/verify-dist.mjs 的 motion 清单同源)。
    "theme-wave-flood", "theme-turbulence-edge", "theme-reveal-wipes", "theme-flip-stagger",
    "theme-toggle-morph", "theme-metaball-bridge", "theme-goo-filter", "theme-css-blobbing",
    "theme-water-fill", "theme-liquid-reveal",
    // demo-kit 批(b36-demo-kit,调研 22§7 R2-1):吃狗粮条目 demo-clock
    // (确定性时钟 + 统一控制条,共享件 src/lib/demo-kit/)落地即并入缺失强制校验
    // (同前批动作;与 scripts/verify-dist.mjs 的 motion 清单、
    // scripts/check-demo-kit.mjs 的确定性证明门禁同源)。
    "demo-clock",
    // 导航与标签指示器族 4 条(v13c-nav-a/c:scroll-aware-nav / stretchy-indicator /
    // tab-panel-shift / underline-draw),并入同一缺失强制校验。
    "scroll-aware-nav", "stretchy-indicator", "tab-panel-shift", "underline-draw",
    "pointer-guide-expression",
  ],
  color: [
    "oklch-workflow", "oklch-space", "hct-tonal-palette", "m3-dynamic-color",
    "radix-color-scale", "light-dark", "rule-60-30-10", "wcag-contrast",
    "gradient-interpolation",
    // b12-color 批(色彩与主题补全):5 条(调研 06 色彩与主题 + 11 补研),落地即并入缺失强制校验。
    "p3-wide-gamut", "semantic-token-layers", "m3-tone-surfaces",
    "color-psychology-ui", "theme-transition",
    // b18-color2 批(色彩与主题二批):5 条(调研 06 + 12 补研§11),落地即并入缺失强制校验(同前批动作)。
    "brand-color-system", "dark-mode-patterns", "status-color-system",
    "color-functions", "multi-theme-tokens",
    // 公式批(b25-math):oklch-conversion 落地即并入缺失强制校验(同前批动作)。
    "oklch-conversion",
  ],
  // type b11 批(排版补全):6 条排版条目并入同一强制校验。
  // type b17-type2 批(排版二次补全):6 条排版条目并入同一强制校验。
  type: [
    "fluid-type-scale", "variable-fonts", "fluid-spacing",
    "measure-line-length", "wcag-text-spacing", "cjk-typography",
    "font-display-strategy", "text-wrap-balance", "drop-cap-initial",
    "tabular-numbers", "baseline-grid", "font-pairing",
    "small-caps-features", "vertical-rhythm", "display-typography",
    // 公式批(b25-math):modular-scale-math / rhythm-formula 落地即并入缺失强制校验(同前批动作)。
    "modular-scale-math", "rhythm-formula",
  ],
  // layout b10 批(布局补全):8 条(调研 05§一§二 + 11 补研),落地即并入缺失强制校验。
  // layout b16-layout2 批:6 条(split-view/aspect-ratio/responsive-images/logical-properties/
  // writing-modes/custom-scrollbar,调研 05§8 + 12§1/§2 + 10§8.3 + 11§9),落地即并入同一强制校验。
  layout: [
    "container-queries",
    "auto-fit-minmax", "subgrid", "position-sticky", "safe-area",
    "grid-lanes", "masonry-columns", "holy-grail", "anchor-positioning",
    "split-view", "aspect-ratio", "responsive-images", "logical-properties",
    "writing-modes", "custom-scrollbar",
    // 公式批(b25-math):grid-math 落地即并入同一强制校验(同前批动作)。
    "grid-math",
    // 24 号前沿刷新批次 1(R1-A):CSS random() 原生随机值。
    "css-random",
    // V28 地基层(调研 out/design-study/v28-foundation/research.md):四家官方间距刻度对照、
    // 六家官方断点对照。
    "spacing-scale",
    "breakpoints",
  ],
  components: COMPONENT_SLUGS,
  icons: ICONS_SLUGS,
  dataviz: DATAVIZ_SLUGS,
  principles: PRINCIPLES_SLUGS,
};

// components 子分组 id:六子分组 + AI 界面子分组 ai(第七值;AI 批 6 条,调研 15)
const SUBGROUP_IDS = new Set(["basic", "form", "feedback", "data", "navigation", "other", "ai"]);

const SYSTEMS = new Set(["apple", "m3", "fluent", "web-std", "component-lib", "community"]);
const PARAM_TYPES = new Set(["color", "dimension", "number", "cubicBezier", "enum", "shadow"]);

const problems = [];
const notices = []; // 试点期信息性提示(不计入 problems,不影响 exit code;见下方两处降级注释)
const ok = (msg) => console.log("  ok:", msg);

// ---------- 封闭技法词表(22 号调研 §7 R2-3)----------
// 唯一事实源 = src/data/techniques.ts 的 TECHNIQUES 数组(每行一条
// `{ id: "...", zh: "...", en: "..." }`,机器按行正则解析,不重复实现词表)。
// 词表自检:100–200 条、id kebab-case 且唯一;条目级校验:schema.techniques
// 的每个值必须命中词表(非法值报错),schema.presets 的每个 values 键必须
// 命中本条目 params[].name。
const TECHNIQUES_TS = join(root, "src", "data", "techniques.ts");
const TECHNIQUE_IDS = new Set();
const techDup = [];
for (const m of readFileSync(TECHNIQUES_TS, "utf8").matchAll(/\{\s*id:\s*"([a-z0-9-]+)"/g)) {
  if (TECHNIQUE_IDS.has(m[1])) techDup.push(m[1]);
  TECHNIQUE_IDS.add(m[1]);
}
if (TECHNIQUE_IDS.size < 100 || TECHNIQUE_IDS.size > 200) {
  problems.push(`techniques vocabulary size ${TECHNIQUE_IDS.size} outside 100–200`);
}
if (techDup.length > 0) problems.push(`techniques vocabulary duplicate ids: ${techDup.join(", ")}`);

// ---------- 复刻 Prompt 四层结构断言(22 号调研 §2.6/§7 R1-1;试点期口径)----------
// scene 存在 → 条件断言(词数/数值/交互动词/interface 联动);
// scene 缺失 → 全部跳过(214 条目中仅 scene 条目承担新检查;全量铺开 scene 后再改为强制)。
// 词数口径:CJK 表意字符逐字计(标点不计)+ 拉丁字母/数字连串按空格分词计
// (zh 文本 ~120 字 ≈ 本口径 120 词,保守上界,保证「一屏内」)。
const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/g;
function countWords(text) {
  const cjk = (text.match(CJK_RE) ?? []).length;
  const latinTokens = text
    .replace(CJK_RE, " ")
    .split(/\s+/)
    .filter((t) => /[\w]/.test(t)).length;
  return cjk + latinTokens;
}
// 交互动词表:zh 常用操作动词 + en 原词(scene 必须写出「用户做什么」)
const INTERACTION_VERB_RE =
  /点击|连点|轻点|按下|拖|滑动|滑向|滚动|悬停|双击|长按|选择|切换|移动|输入|聚焦|敲击|拨动|划过|按键|回车|click|double-click|tap|press|drag|swipe|scroll|hover|type|select|toggle|move|focus|hold|slide|pointer|key/i;

function checkSceneText(text, path) {
  if (typeof text !== "string" || !text.trim()) return; // 结构问题由 isBilingual 报告
  const words = countWords(text);
  if (words < 50 || words > 130) {
    // 试点期口径:词数越界降为信息性提示(R1 全量批次负责收口 scene 文本,
    // interface 逐条补齐另行推进;全量铺开完成后恢复严格断言,本放宽随之移除)
    notices.push(`${path}: word count ${words} outside 50–130`);
  }
  if (!/\d/.test(text)) problems.push(`${path}: needs >= 1 numeric value`);
  if (!INTERACTION_VERB_RE.test(text)) problems.push(`${path}: needs >= 1 interaction verb`);
}

// ---------- 收集实际目录 ----------
const actual = {};
if (!existsSync(entriesRoot)) {
  console.error(`entries root missing: ${entriesRoot}`);
  process.exit(1);
}
for (const cat of readdirSync(entriesRoot)) {
  if (cat.startsWith(".")) continue; // 隐藏目录(.mimosa hook 状态等)不是分类,与 slug 级同规则
  const catPath = join(entriesRoot, cat);
  if (!statSync(catPath).isDirectory()) continue;
  actual[cat] = [];
  for (const slug of readdirSync(catPath)) {
    if (slug.startsWith(".")) continue; // 隐藏目录(.mimosa hook 状态等)不是条目
    if (statSync(join(catPath, slug)).isDirectory()) actual[cat].push(slug);
  }
}

// ---------- 集合比对 ----------
const totalExpected = Object.values(EXPECTED).reduce((n, a) => n + a.length, 0);
for (const cat of Object.keys(EXPECTED)) {
  const have = new Set(actual[cat] ?? []);
  for (const slug of EXPECTED[cat]) {
    if (!have.has(slug)) problems.push(`missing entry: ${cat}/${slug}`);
  }
  for (const slug of actual[cat] ?? []) {
    if (!EXPECTED[cat].includes(slug)) problems.push(`unexpected entry: ${cat}/${slug} (not in expected list)`);
  }
}
for (const cat of Object.keys(actual)) {
  if (!EXPECTED[cat]) problems.push(`unexpected category directory: ${cat}`);
}

// ---------- 策展序覆盖面(V25)----------
// src/data/curation-order.mjs 钉死了条目的默认序(来历见该文件头),必须与条目目录一一对应:
// 漏登记的新条目会被静默排到末尾;残留的旧 slug 说明删条目时忘了清理。
const { CURATION_ORDER } = await import("../src/data/curation-order.mjs");
const problemsBefore = problems.length;
const actualIds = Object.entries(actual).flatMap(([cat, slugs]) => slugs.map((slug) => `${cat}/${slug}`));
const registered = new Set();
for (const slug of CURATION_ORDER) {
  if (registered.has(slug)) problems.push(`curation-order duplicate: ${slug}`);
  registered.add(slug);
  if (!actualIds.includes(slug)) problems.push(`curation-order stale slug: ${slug} (no such entry)`);
}
for (const id of actualIds) {
  if (!registered.has(id)) problems.push(`curation-order missing: ${id} (register it in src/data/curation-order.mjs)`);
}
if (problems.length === problemsBefore) ok(`curation order: ${CURATION_ORDER.length} slugs in src/data/curation-order.mjs (one-to-one with entry directories enforced)`);
if (problems.length === 0) ok(`entry inventory matches expected ${totalExpected} entries`);
ok(`techniques vocabulary: ${TECHNIQUE_IDS.size} ids parsed from src/data/techniques.ts (closed 100–200, uniqueness enforced)`);
ok(`components: ${(actual.components ?? []).length}/${COMPONENT_SLUGS.length} entries present (missing-check enforced)`);
ok(
  `icons: ${(actual.icons ?? []).length}/${ICONS_SLUGS.length}, dataviz: ${(actual.dataviz ?? []).length}/${DATAVIZ_SLUGS.length} entries present (missing-check enforced)`,
);
ok(
  `principles: ${(actual.principles ?? []).length}/${PRINCIPLES_SLUGS.length} entries present (missing-check enforced)`,
);

// ---------- 单条目检查 ----------
function isBilingual(v, path) {
  if (!v || typeof v !== "object") { problems.push(`${path}: not an object`); return; }
  if (typeof v.zh !== "string" || !v.zh.trim()) problems.push(`${path}.zh empty`);
  if (typeof v.en !== "string" || !v.en.trim()) problems.push(`${path}.en empty`);
}

// 单条目检查:EXPECTED 全部分类(components/icons/dataviz/principles 均已并入,与其他分类同规则;
// 清单外 slug 与缺失条目均由上方集合比对统一报告)
const checkList = EXPECTED;

for (const [cat, slugs] of Object.entries(checkList)) {
  for (const slug of slugs) {
    const id = `${cat}/${slug}`;
    const dir = join(entriesRoot, cat, slug);

    for (const f of ["schema.json", "zh.mdx", "en.mdx", join("demo", "Demo.tsx")]) {
      if (!existsSync(join(dir, f))) problems.push(`${id}: missing file ${f}`);
    }
    const schemaPath = join(dir, "schema.json");
    if (!existsSync(schemaPath)) continue;
    const zhMdx = join(dir, "zh.mdx");
    const enMdx = join(dir, "en.mdx");
    const demo = join(dir, "demo", "Demo.tsx");
    if (existsSync(zhMdx)) {
      const s = readFileSync(zhMdx, "utf8");
      if (s.length < 400) problems.push(`${id}: zh.mdx too short (${s.length} bytes)`);
      if ((s.match(/\n## /g) ?? []).length < 2) problems.push(`${id}: zh.mdx needs >= 3 h2 sections (four-part breakdown)`);
    }
    if (existsSync(enMdx)) {
      const s = readFileSync(enMdx, "utf8");
      if (s.length < 400) problems.push(`${id}: en.mdx too short (${s.length} bytes)`);
      if ((s.match(/\n## /g) ?? []).length < 2) problems.push(`${id}: en.mdx needs >= 3 h2 sections`);
    }
    if (existsSync(demo) && readFileSync(demo, "utf8").length < 500) {
      problems.push(`${id}: Demo.tsx suspiciously small`);
    }

    let schema;
    try {
      schema = JSON.parse(readFileSync(schemaPath, "utf8"));
    } catch (e) {
      problems.push(`${id}: schema.json not valid JSON (${e.message})`);
      continue;
    }
    // captureManifest 读取时回退默认值(round31 C3):数据层已删 250 条逐字重复的
    // static 清单,字段缺失即 DEFAULT_CAPTURE_MANIFEST——校验口径与删除前一致。
    if (schema.promptTemplate && schema.promptTemplate.captureManifest === undefined) {
      schema.promptTemplate.captureManifest = DEFAULT_CAPTURE_MANIFEST;
    }

    if (typeof schema.name !== "string" || !schema.name) problems.push(`${id}: schema.name missing`);
    // nameZh:必须全有(每条 nameZh 随条目直接编写);存在时必须是非空字符串
    if (typeof schema.nameZh !== "string" || !schema.nameZh.trim()) {
      problems.push(`${id}: schema.nameZh missing/empty`);
    }
    if (schema.category !== cat) problems.push(`${id}: schema.category "${schema.category}" != directory "${cat}"`);
    // components 条目:subgroup 必填且 ∈ 七子分组 id(nameZh 非空由下方全条目通用检查兜底)
    if (cat === "components" && !SUBGROUP_IDS.has(schema.subgroup)) {
      problems.push(`${id}: schema.subgroup "${schema.subgroup}" invalid (must be one of basic/form/feedback/data/navigation/other/ai)`);
    }
    if (!SYSTEMS.has(schema.system)) problems.push(`${id}: schema.system "${schema.system}" invalid`);
    if (!Number.isInteger(schema.star) || schema.star < 1 || schema.star > 3) problems.push(`${id}: schema.star invalid`);
    isBilingual(schema.tagline, `${id}.tagline`);
    isBilingual(schema.origin, `${id}.origin`);
    isBilingual(schema.a11y, `${id}.a11y`);
    isBilingual(schema.browserSupport?.note, `${id}.browserSupport.note`);
    isBilingual(schema.fallback, `${id}.fallback`);
    if (!Array.isArray(schema.aliases)) problems.push(`${id}: aliases not array`);
    if (!Array.isArray(schema.scenarios?.use)) problems.push(`${id}: scenarios.use not array`);
    if (!Array.isArray(schema.scenarios?.avoid)) problems.push(`${id}: scenarios.avoid not array`);
    for (const [i, s] of (schema.scenarios?.use ?? []).entries()) isBilingual(s, `${id}.scenarios.use[${i}]`);
    for (const [i, s] of (schema.scenarios?.avoid ?? []).entries()) isBilingual(s, `${id}.scenarios.avoid[${i}]`);

    // ---- 技法标注(可选;缺失合法)每个值必须命中封闭词表 ----
    if (schema.techniques !== undefined) {
      if (!Array.isArray(schema.techniques) || schema.techniques.length < 1) {
        problems.push(`${id}: techniques present but not a non-empty array`);
      } else {
        for (const [i, t] of schema.techniques.entries()) {
          if (typeof t !== "string" || !TECHNIQUE_IDS.has(t)) {
            problems.push(`${id}: techniques[${i}] "${t}" not in closed vocabulary (src/data/techniques.ts)`);
          }
        }
      }
    }
    // ---- 参数皮肤预设(可选;缺失合法)values 键必须命中本条目 params 名 ----
    if (schema.presets !== undefined) {
      if (!Array.isArray(schema.presets) || schema.presets.length < 1) {
        problems.push(`${id}: presets present but not a non-empty array`);
      } else {
        const paramNames = new Set((schema.params ?? []).map((p) => p?.name));
        const presetKeys = new Set();
        for (const [i, preset] of schema.presets.entries()) {
          isBilingual(preset?.name, `${id}.presets[${i}].name`);
          const key = typeof preset?.name?.zh === "string" ? preset.name.zh : String(i);
          if (presetKeys.has(key)) problems.push(`${id}: presets[${i}] duplicate preset name "${key}"`);
          presetKeys.add(key);
          if (!preset?.values || typeof preset.values !== "object" || Array.isArray(preset.values)) {
            problems.push(`${id}: presets[${i}].values not a plain object`);
            continue;
          }
          if (Object.keys(preset.values).length < 1) {
            problems.push(`${id}: presets[${i}].values empty`);
          }
          for (const k of Object.keys(preset.values)) {
            if (!paramNames.has(k)) {
              problems.push(`${id}: presets[${i}].values key "${k}" not a param of this entry`);
            }
          }
        }
      }
    }

    if (!Array.isArray(schema.sources) || schema.sources.length < 1) {
      problems.push(`${id}: needs >= 1 source`);
    } else {
      for (const [i, u] of schema.sources.entries()) {
        if (typeof u !== "string" || !/^https?:\/\//.test(u)) problems.push(`${id}: sources[${i}] not an http URL`);
      }
    }

    const pt = schema.promptTemplate;
    if (!pt) problems.push(`${id}: promptTemplate missing`);
    else {
      isBilingual(pt.goal, `${id}.promptTemplate.goal`);
      if (!Array.isArray(pt.acceptance) || pt.acceptance.length < 1) problems.push(`${id}: promptTemplate.acceptance empty`);
      for (const [i, a] of (pt.acceptance ?? []).entries()) isBilingual(a, `${id}.promptTemplate.acceptance[${i}]`);
      // ---- 四层结构条件断言(试点期口径):仅 scene 条目;无 scene 一律跳过 ----
      if (pt.scene !== undefined) {
        isBilingual(pt.scene, `${id}.promptTemplate.scene`);
        checkSceneText(pt.scene.zh, `${id}.promptTemplate.scene.zh`);
        checkSceneText(pt.scene.en, `${id}.promptTemplate.scene.en`);
        // 含 scene 则必须有 interface 声明(四层结构④:技术栈 + RM)
        // 试点期口径:降为信息性提示——scene 全量覆盖先行,interface 逐条补齐
        // 另行推进(R1 全量批次负责);全量铺开完成后恢复严格断言
        if (pt.interface === undefined) {
          notices.push(`${id}: promptTemplate.scene present but promptTemplate.interface missing`);
        }
      }
      if (pt.interface !== undefined) isBilingual(pt.interface, `${id}.promptTemplate.interface`);
      if (pt.visualChecks !== undefined) {
        if (!Array.isArray(pt.visualChecks) || pt.visualChecks.length < 1) {
          problems.push(`${id}: promptTemplate.visualChecks needs >= 1 item when present`);
        } else {
          for (const [i, v] of pt.visualChecks.entries()) {
            if (typeof v !== "string" || !v.trim()) problems.push(`${id}: promptTemplate.visualChecks[${i}] empty`);
          }
        }
      }
      // ---- V2 结构化复刻契约 + V18 交互/捕获契约 ----
      const v2Fields = ["creativeDirection", "referenceHierarchy", "specContract", "antiDefaults", "motionChoreography", "characterPerformance", "acceptanceEvidence", "recorder", "interaction", "captureManifest"];
      if (pt.schemaVersion !== 2 && v2Fields.some((k) => pt[k] !== undefined)) {
        problems.push(`${id}: v2 prompt fields require promptTemplate.schemaVersion: 2`);
      }
      if (pt.schemaVersion === 2) {
        for (const key of ["scene", "interface", "interaction", "captureManifest"]) {
          if (pt[key] === undefined) problems.push(`${id}: v2 promptTemplate.${key} missing`);
        }
        for (const key of ["creativeDirection", "referenceHierarchy", "specContract", "motionChoreography", "characterPerformance"]) {
          if (pt[key] !== undefined) isBilingual(pt[key], `${id}.promptTemplate.${key}`);
        }
        if (pt.antiDefaults !== undefined) {
          if (!Array.isArray(pt.antiDefaults.banned) || !Array.isArray(pt.antiDefaults.required) || pt.antiDefaults.banned.length < 2 || pt.antiDefaults.required.length < 2) {
            problems.push(`${id}: v2 antiDefaults needs >=2 banned and >=2 required rules`);
          } else {
            for (const [i, x] of pt.antiDefaults.banned.entries()) isBilingual(x, `${id}.promptTemplate.antiDefaults.banned[${i}]`);
            for (const [i, x] of pt.antiDefaults.required.entries()) isBilingual(x, `${id}.promptTemplate.antiDefaults.required[${i}]`);
          }
        }
        if (pt.interaction !== undefined) {
          const c = pt.interaction;
          if (c.version !== 1) problems.push(`${id}: interaction.version must be 1`);
          for (const key of ["trigger", "interruption", "keyboard", "pointerTouch", "focus", "feedback", "reducedCalm", "fallback", "character"]) {
            isBilingual(c[key], `${id}.promptTemplate.interaction.${key}`);
          }
          if (!Array.isArray(c.states) || c.states.length < 1) problems.push(`${id}: interaction.states needs >=1 state`);
          else for (const [i, state] of c.states.entries()) isBilingual(state, `${id}.promptTemplate.interaction.states[${i}]`);
          if (!["static", "standard", "surface", "expressive"].includes(c.motionProfile)) problems.push(`${id}: interaction.motionProfile invalid`);
          if (!["authored", "derived"].includes(c.provenance?.source) || !["approved", "pending"].includes(c.provenance?.review)) problems.push(`${id}: interaction.provenance invalid`);
        }
        if (pt.captureManifest !== undefined) {
          const c = pt.captureManifest;
          if (c.version !== 1) problems.push(`${id}: captureManifest.version must be 1`);
          if (!["static", "deterministic"].includes(c.mode)) problems.push(`${id}: captureManifest.mode invalid`);
          if (!Number.isInteger(c.fps) || c.fps < 1 || c.fps > 120) problems.push(`${id}: captureManifest.fps invalid`);
          if (!Number.isInteger(c.durationSteps) || c.durationSteps < 1) problems.push(`${id}: captureManifest.durationSteps invalid`);
          if (!Number.isInteger(c.seed) || c.seed < 0) problems.push(`${id}: captureManifest.seed invalid`);
          for (const key of ["checkpoints", "viewports", "themes", "settleRules", "forbiddenInputs", "artifacts"]) {
            if (!Array.isArray(c[key]) || c[key].length < 1) problems.push(`${id}: captureManifest.${key} needs >=1 item`);
          }
          if (!["authored", "derived"].includes(c.provenance?.source) || !["approved", "pending"].includes(c.provenance?.review)) problems.push(`${id}: captureManifest.provenance invalid`);
        }
        if (!Array.isArray(pt.acceptanceEvidence) || pt.acceptanceEvidence.length < 1) {
          problems.push(`${id}: v2 acceptanceEvidence needs >=1 record`);
        } else {
          const ids = new Set();
          for (const [i, ev] of pt.acceptanceEvidence.entries()) {
            const p = `${id}.promptTemplate.acceptanceEvidence[${i}]`;
            if (!ev || typeof ev.id !== "string" || !ev.id) problems.push(`${p}.id missing`);
            else if (ids.has(ev.id)) problems.push(`${p}.id duplicate: ${ev.id}`);
            else ids.add(ev.id);
            if (!Array.isArray(ev.checkIds) || ev.checkIds.length < 1) problems.push(`${p}.checkIds missing`);
            if (!["computed-style", "screenshot-diff", "pixel-diff", "trace", "static-scan", "hybrid", "manual"].includes(ev.method)) problems.push(`${p}.method invalid`);
            if (!ev.target || !ev.artifact || !ev.environment) problems.push(`${p}: target/artifact/environment required`);
            if (!ev.threshold || typeof ev.threshold !== "object" || Array.isArray(ev.threshold)) problems.push(`${p}.threshold must be an object`);
          }
        }
        const r = pt.recorder;
        if (pt.captureManifest?.mode === "deterministic" && !r) problems.push(`${id}: deterministic captureManifest requires recorder`);
        if (r) {
          if (r.clock !== "integer-step") problems.push(`${id}: recorder.clock must be integer-step`);
          if (!Number.isInteger(r.fps) || r.fps < 1 || r.fps > 120) problems.push(`${id}: recorder.fps invalid`);
          if (!Number.isInteger(r.durationSteps) || r.durationSteps < 1) problems.push(`${id}: recorder.durationSteps invalid`);
          if (!Number.isInteger(r.seed) || r.seed < 0 || r.seed > 0xffffffff) problems.push(`${id}: recorder.seed invalid`);
          for (const key of ["query", "readyHook", "renderHook", "loopHook", "capture"]) if (!r[key]) problems.push(`${id}: recorder.${key} missing`);
          if (!r.selectors || typeof r.selectors !== "object" || Object.keys(r.selectors).length < 1) problems.push(`${id}: recorder.selectors missing`);
          if (!Array.isArray(r.waitFor) || r.waitFor.length < 1) problems.push(`${id}: recorder.waitFor missing`);
          if (!r.outputs || typeof r.outputs !== "object") problems.push(`${id}: recorder.outputs missing`);
          if (!Array.isArray(r.determinismRules) || r.determinismRules.length < 1) problems.push(`${id}: recorder.determinismRules missing`);
        }
      }
    }

    if (!Array.isArray(schema.params) || schema.params.length < 1) {
      problems.push(`${id}: params missing/empty`);
      continue;
    }
    for (const [i, p] of schema.params.entries()) {
      const pp = `${id}.params[${i}](${p?.name ?? "?"})`;
      if (typeof p.name !== "string" || !p.name) problems.push(`${pp}: name missing`);
      if (!PARAM_TYPES.has(p.type)) problems.push(`${pp}: type "${p.type}" invalid`);
      isBilingual(p.effect, `${pp}.effect`);
      if (p.cssVar !== undefined && !/^--[\w-]+$/.test(p.cssVar)) problems.push(`${pp}: cssVar "${p.cssVar}" invalid`);
      switch (p.type) {
        case "dimension":
          if (typeof p.unit !== "string" || !p.unit) problems.push(`${pp}: unit missing`);
          for (const k of ["min", "max", "step", "default"]) {
            if (typeof p[k] !== "number") problems.push(`${pp}: ${k} not number`);
          }
          if (typeof p.min === "number" && typeof p.max === "number" && p.min > p.max) problems.push(`${pp}: min > max`);
          break;
        case "number":
          for (const k of ["min", "max", "step", "default"]) {
            if (typeof p[k] !== "number") problems.push(`${pp}: ${k} not number`);
          }
          break;
        case "color":
          if (!["oklch", "hex"].includes(p.format)) problems.push(`${pp}: format "${p.format}" invalid`);
          if (typeof p.default !== "string" || !p.default) problems.push(`${pp}: default missing`);
          if (p.format === "hex" && typeof p.default === "string" && !/^#[0-9a-fA-F]{3,8}$/.test(p.default)) {
            problems.push(`${pp}: hex default malformed`);
          }
          break;
        case "cubicBezier":
          if (!Array.isArray(p.default) || p.default.length !== 4 || !p.default.every((n) => typeof n === "number" && Number.isFinite(n))) {
            problems.push(`${pp}: default must be [x1,y1,x2,y2] numbers`);
          }
          break;
        case "enum": {
          if (!Array.isArray(p.options) || p.options.length < 2) problems.push(`${pp}: options needs >= 2`);
          const vals = new Set((p.options ?? []).map((o) => o?.value));
          for (const [j, o] of (p.options ?? []).entries()) isBilingual(o?.label, `${pp}.options[${j}].label`);
          if (typeof p.default !== "string" || !vals.has(p.default)) problems.push(`${pp}: default "${p.default}" not in options`);
          break;
        }
        case "shadow":
          if (!Array.isArray(p.default) || p.default.length < 1) problems.push(`${pp}: shadow default needs >= 1 layer`);
          for (const [j, l] of (p.default ?? []).entries()) {
            for (const k of ["x", "y", "blur", "color"]) {
              if (l?.[k] === undefined) problems.push(`${pp}.layers[${j}]: ${k} missing`);
            }
            if (typeof l?.color !== "string" || !l.color) problems.push(`${pp}.layers[${j}]: color missing`);
          }
          break;
      }
    }

    // ---- V26:百分比参数「÷ 纯数字」的静态断言 ----
    // schema 里 type:"number" 且 unit:"%" 的参数,经 cssVar 注入 CSS 时带单位(115%)。演示若写
    // calc(var(--x) / 100),百分比 ÷ 数字仍是百分比 → 1.15%:saturate(1.15%)、rgb(255 255 255 / 0.45%)
    // 的效果等于不存在(V25 静态普查漏了这类;实测 materials/aurora-gradient 的极光一直因此是灰的)。
    // 在演示源码(demo/ 下 .tsx/.ts/.css,以及 zh/en.mdx 的围栏代码块)里找
    // 「calc( var(--<cssVar>[, 回退]) / 数字 )」(空白随意),命中即报——百分比 ÷ 数字不存在合法用法;
    // 要无量纲值走 tan(atan2(var(--x), 100%)),要透明度走 color-mix(... calc(var(--x)), transparent) 或直接 opacity。
    const pctParams = (schema.params ?? []).filter((p) => p?.type === "number" && p.unit === "%" && typeof p.cssVar === "string");
    if (pctParams.length > 0) {
      const sources = [];
      const collect = (d) => {
        for (const e of readdirSync(d, { withFileTypes: true })) {
          const fp = join(d, e.name);
          if (e.isDirectory()) collect(fp);
          else if (/\.(tsx|ts|css)$/.test(e.name)) sources.push({ file: fp, text: readFileSync(fp, "utf8") });
        }
      };
      const demoDir = join(dir, "demo");
      if (existsSync(demoDir)) collect(demoDir);
      for (const f of [zhMdx, enMdx]) {
        if (!existsSync(f)) continue;
        const blocks = [...readFileSync(f, "utf8").matchAll(/```[\w-]*\r?\n([\s\S]*?)```/g)].map((m) => m[1]).join("\n");
        if (blocks) sources.push({ file: f, text: blocks });
      }
      for (const p of pctParams) {
        // (?![\w-]) 防前缀误配(--bg 不吃 --bg-2);回退值里不含括号(var() 的 fallback 语法本就如此)
        const re = new RegExp(`calc\\(\\s*var\\(\\s*${p.cssVar}(?![\\w-])\\s*(?:,[^()]*)?\\)\\s*/\\s*(?:\\d+(?:\\.\\d+)?|\\.\\d+)\\s*\\)`, "g");
        for (const src of sources) {
          for (const m of src.text.matchAll(re)) {
            const line = src.text.slice(0, m.index).split("\n").length;
            problems.push(
              `${id}: param "${p.name}" (${p.cssVar}, unit "%") divided by a bare number at ${src.file.replace(/\\/g, "/")}:${line} — percent/number stays a percent (115%/100 = 1.15%, the filter is a no-op); use color-mix(in srgb, <color> calc(var(${p.cssVar})), transparent) / tan(atan2(var(${p.cssVar}), 100%)) / plain opacity: var(${p.cssVar})`,
            );
          }
        }
      }
    }
  }
}

// ---------- 汇总 ----------
const result = {
  expected: totalExpected,
  found: Object.values(actual).reduce((n, a) => n + a.length, 0),
  techniquesVocab: TECHNIQUE_IDS.size,
  problems: problems.length,
  notices: notices.length,
};
console.log(JSON.stringify(result));
// 试点期信息性提示(interface missing / scene 词数越界):逐条 warn,不进 problems
if (notices.length > 0) {
  console.warn(`\n=== ${notices.length} pilot-period notice(s) (informational, not failures) ===`);
  for (const n of notices) console.warn(" ~", n);
}
if (problems.length > 0) {
  console.error(`\n=== ${problems.length} problem(s) ===`);
  for (const p of problems) console.error(" -", p);
  process.exit(1);
}
console.log("verify-entries: PASS");
