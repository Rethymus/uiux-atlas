// dist/ 关键页面性能门禁(零依赖:仅 node 内建模块;读产物断言,不写任何文件)。
// 用法:先 pnpm -C uiux-atlas run build,再 node scripts/check-perf.mjs(或 pnpm run check:perf)。
// 逐项打印明细,任一断言失败 exit 1。
//
// ═══ 阈值出处(本轮实测,2026-11-23 构建 399 页;含本轮「照片 img loading=lazy」修复后重测)═══
// · HTML 字节 = statSync(dist/<page>).size 实测值;预算 = ceil(实测 × 1.1)(ask 规定的上浮系数)。
//   六关键页基线(zh/en × 首页/分类页 styles/条目页 styles/glassmorphism):
//   zh 首页 36,655B → 预算 40,321B;en 首页 36,983B → 40,682B;
//   zh 分类页 38,914B → 42,806B;en 分类页 39,768B → 43,745B;
//   zh 条目页 63,606B → 69,967B;en 条目页 63,425B → 69,768B。
//   重锚(2026-11-28,b35-theme-liquid 批,509 页构建):分类页 styles 两档在
//   V8→V11 既有批次里随分类卡片/文案自然增长而超旧预算(zh 43,584B、en 44,610B,
//   该两页不消费 relations 数据,增长与本批无关),按「本轮实测 ×1.1」口径重锚:
//   zh 分类页 43,584B → 预算 47,943B;en 分类页 44,610B → 预算 49,071B。
//   重锚(2026-11-29,check:perf 第 1 轮失败修复,399 页构建):首页与条目页四档仍挂在
//   V4 时代基线上(186 条),此后 V4→V11 新增图谱/配方/路径/液体切换等模块,HTML 自然
//   增长而超旧预算(zh 首页 41,974B、en 首页 42,391B、zh 条目页 78,348B、en 条目页
//   76,251B),按「本轮实测 ×1.1」口径重锚:zh 首页 41,974B → 预算 46,172B;
//   en 首页 42,391B → 预算 46,631B;zh 条目页 78,348B → 预算 86,183B;
//   en 条目页 76,251B → 预算 83,877B。astro-island 上限本轮逐页复测未超(首页 2、条目页 4),不动。
//   重锚(2026-11-29,R2-5 列表搜索/排序批,511 页构建):分类页 styles 两档超 11-28 锚
//   (zh 57,653B > 47,943B、en 59,031B > 49,071B)。归因实测:超出主因是同工作区
//   R1(验证徽章/四层 prompt)· R2-3(techniques props)· R2-4(微元数据/预设标记)
//   各批累计增长(扣除 R2-5 增量后 zh ≈54.7KB 仍超锚),R2-5 本批增量为搜索/排序
//   控件 547B + aliases 岛屿 props 2,388B ≈ 2.9KB。按「本轮实测 ×1.1」口径重锚:
//   zh 分类页 57,653B → 预算 63,418B;en 分类页 59,031B → 预算 64,934B。
//   island 上限两页复测仍为 2,不动。
//   重锚(2026-12-29,V33 条目卡缩略图,615 页构建):分类页 styles 两页超 11-29 锚的预算(zh 64,845B > 63,418B、
//   en 66,272B > 64,934B)。归因实测:V33 给每张条目卡加了参考缩略图 <img class="entry-thumb" src loading=lazy
//   decoding=async width height alt="">,20 张合计 3,011B(与 V32 构建逐字节相减:61,814 → 64,845、63,241 → 66,272,
//   差值恰为缩略图标记);此前各波在预算内未重锚的 4,161B 叠上这 3,011B 越线。属有意新增,按「本轮实测 × 1.1」口径重锚:
//   zh 分类页 64,845B → 预算 71,330B;en 分类页 66,272B → 预算 72,900B。首页 / 条目页四档未越线,不动;island 上限不动。
// · astro-island 数量上限 = 本轮全量实测分布(399 页逐页扫 `<astro-island`):
//   首页 2/2、分类页 20/20 页均 2、条目页 372/372 页均 4(资源/趋势/404 为 1,不在本门禁样页内)。
//   上限取实测值本身(回归门禁从严):新增岛屿必须是有意决策,须同步上调本表并留注释。
// · 照片 img = src 以 "/photos/" 开头的 <img>(站点全部照片资产 public/photos/glass-*.jpg);
//   加载策略断言(hg-02/SJ-07 同步):loading="lazy"(装饰/离屏照)或
//   loading="eager" + fetchpriority="high"(首屏 demo 底材照——glassmorphism hero
//   / soft-glow-glass 底材是演示核心内容,非懒加载收益项)二者其一。
// · 关键字体 CSS 在 head = head 内存在 rel="stylesheet" 且 href 为 /_astro/*.css 的链接,
//   其目标文件磁盘实读含 @font-face(Inter Variable / Noto Sans SC 全部声明都在该打包 CSS);
//   另断言 head 内 rel="preload" as="font" 的 LCP 字体预载链接在位(scripts/integration-font-preload.mjs
//   于 astro:build:done 注入,本轮实测 399/399 页)且 href 指向的 woff2 磁盘实存。
import { statSync, readFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readConfigBase } from "./lib/shot.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const dist = join(root, "dist");

// ── 关键页样页(zh/en × 三层路由各一;条目页选 styles/glassmorphism = 首页 hero dogfood 条目)──
const PAGES = [
  { label: "zh 首页", rel: "index.html", baselineBytes: 49663, islandCap: 2 }, // 2026-12-04 V14 Selection Lab 有意新增后重锚(原 41974)
  { label: "en 首页", rel: "en/index.html", baselineBytes: 50330, islandCap: 2 }, // 2026-12-04 V14 Selection Lab 有意新增后重锚(原 42391)
  { label: "zh 分类页 styles", rel: "styles/index.html", baselineBytes: 64845, islandCap: 2 }, // 2026-12-29 重锚(原 57653,11-29 锚;V33 条目卡缩略图 <img class="entry-thumb"> 20 张 3,011B 为有意新增,叠在此前各波在预算内未重锚的 4,161B 上越线:V32 构建 61,814B + 3,031B)
  { label: "en 分类页 styles", rel: "en/styles/index.html", baselineBytes: 66272, islandCap: 2 }, // 2026-12-29 重锚(原 59031,11-29 锚;归因同上:V32 构建 63,241B + 3,031B 缩略图标记)
  { label: "zh 条目页 styles/glassmorphism", rel: "styles/glassmorphism/index.html", baselineBytes: 89782, islandCap: 4 }, // 2026-12-09 重锚(原 78348,11-29 锚;增长原因 = 24 号前沿刷新批次 1 的嵌套圆角教学形态:form/padding 参数 + 嵌套对照构图与三组读数,为内容性增长非回归)
  { label: "en 条目页 styles/glassmorphism", rel: "en/styles/glassmorphism/index.html", baselineBytes: 91699, islandCap: 4 }, // 2026-12-09 重锚(原 76251,11-29 锚;同上,嵌套圆角教学形态内容性增长)
];
const BUDGET_FACTOR = 1.1; // ask 规定:实测值 ×1.1 上浮

// 部署子路径:站点作为项目页发布在 <base>/ 下(astro.config.mjs 的 base),产物里的
// 资源地址形如 "/uiux-atlas/_astro/x.css",而 dist/ 磁盘上并没有 uiux-atlas/ 这一层——
// 把网址映射回磁盘路径时必须先剥掉 base。base 直接从配置文件文本读取(零依赖,不 import astro)。
const CONFIG_BASE = readConfigBase(root);
const BASE_SLASH = CONFIG_BASE.endsWith("/") ? CONFIG_BASE : `${CONFIG_BASE}/`;
/** 站内网址 → dist 内磁盘路径;非站内(不以 base 开头)返回 null */
const toDistPath = (href) => (href.startsWith(BASE_SLASH) ? join(dist, href.slice(BASE_SLASH.length)) : null);

/** 初始路由 JS:inline 非 JSON 脚本 + 外部 script 的静态本地 import 闭包,gzip 后去重计数。 */
function initialRouteJs(html) {
  const files = new Set();
  let inlineBytes = 0;
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1] ?? "";
    const body = m[2] ?? "";
    if (/type=["']application\/(?:ld\+)?json["']/i.test(attrs)) continue;
    const src = (attrs.match(/\bsrc=["']([^"']+)["']/) ?? [])[1];
    if (src) {
      const f = toDistPath(src);
      if (f && existsSync(f)) files.add(f);
    } else if (body.trim()) {
      inlineBytes += gzipSync(Buffer.from(body, "utf8"), { level: 9 }).length;
    }
  }
  const queue = [...files];
  const seen = new Set(files);
  while (queue.length) {
    const f = queue.shift();
    const js = readFileSync(f, "utf8");
    for (const im of js.matchAll(/(?:import|export)\s+(?:[^"';]*?\s+from\s+)?["'](\.\/[^"']+)["']/g)) {
      const next = resolve(dirname(f), im[1]);
      if (!seen.has(next) && existsSync(next)) {
        seen.add(next);
        files.add(next);
        queue.push(next);
      }
    }
  }
  let bytes = inlineBytes;
  for (const f of files) bytes += gzipSync(readFileSync(f), { level: 9 }).length;
  return { bytes, inlineBytes, files: files.size };
}

if (!existsSync(dist)) {
  console.error(`dist missing: ${dist} — run "pnpm -C uiux-atlas run build" first`);
  process.exit(1);
}

let totalChecks = 0;
const failures = [];

function check(pageLabel, item, ok, detail) {
  totalChecks += 1;
  const mark = ok ? "PASS" : "FAIL";
  console.log(`  [${mark}] ${item}${detail ? " — " + detail : ""}`);
  if (!ok) failures.push(`${pageLabel} / ${item}${detail ? " — " + detail : ""}`);
}

for (const { label, rel, baselineBytes, islandCap } of PAGES) {
  const p = join(dist, rel);
  console.log(`\n== ${label} (${rel}) ==`);
  if (!existsSync(p)) {
    check(label, "页面存在", false, `${rel} 不在产物中`);
    continue;
  }
  const html = readFileSync(p, "utf8");
  const bytes = statSync(p).size;
  const budget = Math.ceil(baselineBytes * BUDGET_FACTOR);

  // ① HTML 字节预算 = 本轮实测 ×1.1 上浮
  check(label, "HTML 字节预算", bytes <= budget, `${bytes}B ≤ ${budget}B(基线 ${baselineBytes}B = 本轮实测 × ${BUDGET_FACTOR})`);

  // ② astro-island 数量上限 = 本轮实测(首页 2 / 分类页 2 / 条目页 4)
  const islands = (html.match(/<astro-island\b/g) ?? []).length;
  check(label, "astro-island 数上限", islands <= islandCap, `${islands} ≤ ${islandCap}(上限 = 本轮 399 页逐页实测)`);

  // ②b 初始路由 JS 预算(含 inline 与静态本地 import 闭包;dynamic import 不计入初始图)
  const js = initialRouteJs(html);
  check(label, "初始路由 JS ≤150KB gzip", js.bytes <= 150000, `${js.bytes}B(inline ${js.inlineBytes}B + ${js.files} 个静态 chunk)`);

  if (rel === "index.html" || rel === "en/index.html") {
    const lab = html.match(/<section[^>]*data-selection-lab[\s\S]*?<\/section>/)?.[0] ?? "";
    check(label, "Selection Lab 标记存在", lab.length > 0, `${lab.length}B 静态区段`);
    check(label, "Selection Lab 不含 Astro island", lab.length > 0 && !/<astro-island\b/.test(lab), "无 client directive / 无 hydration");
  }

  // ③ 照片 img 全部含 loading="lazy"(照片 = src 含 "/photos/" 的 <img>;项目页部署时 src 带
  //    部署子路径前缀,故不锚定行首;并断言照片地址确实带 base——否则项目页上会 404)
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  const photoImgs = imgs.filter((tag) => /src="[^"]*\/photos\//.test(tag));
  const photoSrcs = photoImgs.map((tag) => (tag.match(/src="([^"]+)"/) ?? [])[1] ?? "");
  const photoOffBase = photoSrcs.filter((src) => !src.startsWith(`${BASE_SLASH}photos/`));
  check(
    label,
    "照片地址带部署子路径",
    photoOffBase.length === 0,
    photoSrcs.length === 0
      ? "0 张照片 img(本页静态 HTML 无照片,断言按全部满足通过)"
      : `${photoSrcs.length - photoOffBase.length}/${photoSrcs.length} 张以 ${BASE_SLASH}photos/ 开头`,
  );
  const lazyImgs = photoImgs.filter((tag) => /loading="lazy"/.test(tag));
  // hg-02/SJ-07(视觉评审 r4/V7):demo 底材照是演示核心内容,合法态放宽为二选一——
  // loading="lazy"(装饰/离屏照)或 loading="eager" 且 fetchpriority="high"(首屏
  // demo 底材,玻璃效果须有底可衬)。裸 eager(无高优先级)不通过,防随手去 lazy。
  const eagerPriorityImgs = photoImgs.filter((tag) => /loading="eager"/i.test(tag) && /fetchpriority="high"/i.test(tag));
  const missingStrategy = photoImgs.length - lazyImgs.length - eagerPriorityImgs.length;
  check(
    label,
    "照片 img 加载策略(lazy 或 eager+fetchpriority=high)",
    missingStrategy === 0,
    photoImgs.length === 0
      ? "0 张照片 img(本页静态 HTML 无照片,断言按全部满足通过)"
      : `${lazyImgs.length} 张 lazy / ${eagerPriorityImgs.length} 张 eager+high,共 ${photoImgs.length} 张` +
          (missingStrategy > 0 ? ",无策略 " + missingStrategy + " 张" : ""),
  );

  // ④ 关键字体 CSS 在 head:head 内 <base>/_astro/*.css 样式表,目标文件含 @font-face
  const head = html.slice(0, html.indexOf("</head>"));
  const styleLinks = [...head.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)]
    .map((m) => (m[0].match(/href="([^"]+)"/) ?? [])[1])
    .filter(Boolean);
  const fontCssLinks = styleLinks.filter(
    (href) => href.startsWith(`${BASE_SLASH}_astro/`) && href.endsWith(".css"),
  );
  const cssWithFontFace = fontCssLinks.filter((href) => {
    const f = toDistPath(href);
    return f !== null && existsSync(f) && readFileSync(f, "utf8").includes("@font-face");
  });
  check(
    label,
    "关键字体 CSS 在 head",
    cssWithFontFace.length > 0,
    cssWithFontFace.length > 0
      ? `${cssWithFontFace.length} 个 head 样式表含 @font-face(${cssWithFontFace.join(", ")})`
      : `head 样式表 ${styleLinks.length} 个,含 @font-face 的 ${fontCssLinks.length} 个中无一命中`,
  );

  // ④b LCP 字体 preload 在 head(integration-font-preload 注入)且 woff2 磁盘实存
  const preloadFonts = [...head.matchAll(/<link\b[^>]*rel="preload"[^>]*as="font"[^>]*>|<link\b[^>]*as="font"[^>]*rel="preload"[^>]*>/g)]
    .map((m) => (m[0].match(/href="([^"]+)"/) ?? [])[1])
    .filter(Boolean);
  const preloadOk =
    preloadFonts.length > 0 &&
    preloadFonts.every((href) => {
      const f = toDistPath(href);
      return f !== null && existsSync(f);
    });
  check(
    label,
    "LCP 字体 preload 在 head",
    preloadOk,
    preloadOk
      ? `${preloadFonts.length} 个 preload as=font,woff2 磁盘实存(${preloadFonts.join(", ")})`
      : `preload as=font 缺失或目标不存在(${preloadFonts.length} 个)`,
  );
}

console.log(`\n=== 总结:${PAGES.length} 关键页 / ${totalChecks} 项断言 / ${failures.length} 项失败 ===`);
if (failures.length > 0) {
  console.error("失败明细:");
  for (const f of failures) console.error(" -", f);
  process.exit(1);
}
console.log("check-perf: PASS");
