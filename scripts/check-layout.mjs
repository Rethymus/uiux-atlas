// dist/ 布局结构门禁(零依赖:仅 node 内建模块;读产物断言,不写任何文件)。
// 用法:先 pnpm -C uiux-atlas run build,再 node scripts/check-layout.mjs(或 pnpm run check:layout)。
// 逐项打印明细,任一断言失败 exit 1。
//
// ═══ 出身与口径(如实标注)═══
// RG-11(round13/回归评审):vd01–vd05 布局探针曾是一次性 CDP 运行时量测
// (out/layout-regression-report.json,generatedAt 2026-11-23T22:16:14Z),探针脚本
// 未固化、无法在后续构建上重跑。本脚本是它的常驻化替代:与 check-perf 同口径
// (构建后读 dist/,零依赖),但断言的是「布局修复所依赖的结构不变量」——
// 产物 HTML 的关键节点/类名 + 打包 CSS 的关键规则——而非浏览器内像素量测。
// 即:本门禁防「结构性回归」(规则被删/类名改名/areas 重排),不替代
// 截图目视或 CDP 像素复核;三者的关系在 RG-11/RG-01…05 判定链中各占一角。
//
// 断言清单(批评id 标注):
//   vd01  header 桌面降载不变量:kbd 恒隐藏规则 + .site-nav 横滑 + 11 枚导航链接(十分类+资源;v2.7 曾 12,hg-01 回退页头「设计配方」入口)
//   vd02  bento 十分类显式 areas:principles 入格、无隐式行
//   vd03  入场区间 entry 0% entry 100%(静止不半透明)
//   vd04  --cat-principles 深浅两态 token 在位
//   vd05  workbench 构图:align-items:start + 舞台定高上限(dd-02)+ 面板内部滚动
//   dd-01 bento 跨行格高预览(128px)规则在位
//   dd-04/VR-04 过滤条 .filter-tail(含 <640 display:contents)+ 列向组距 --space-8
//   VR-01 <640 两行 header(--header-h 104px + .site-nav order:9/flex-basis:100%)
//   VR-02/dd-06 tagline 选择器收窄(.entry-head .entry-tagline 2 行 clamp;
//         全局 .entry-tagline 不再带 nowrap——卡片两行 clamp 不被压平)
//   dd-12 404 filled 主钮(.nf-home background:var(--accent))
//   dd-14 资源卡 URL 展示缩短(displayUrl 于 lib/urls.ts;产物含 title 全值)
//   dd-10 页脚底注已移除(产物无 .site-footer-note)
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const dist = join(root, "dist");

if (!existsSync(dist)) {
  console.error(`dist missing: ${dist} — run "pnpm -C uiux-atlas run build" first`);
  process.exit(1);
}

// base 与打包 CSS 定位:同 check-perf(从 astro.config.mjs 文本读 base,产物 href 剥 base 映射回磁盘)
const CONFIG_BASE = (readFileSync(join(root, "astro.config.mjs"), "utf8").match(/\bbase:\s*["']([^"']+)["']/) ?? [])[1] ?? "/";
const BASE_SLASH = CONFIG_BASE.endsWith("/") ? CONFIG_BASE : `${CONFIG_BASE}/`;
const toDistPath = (href) => (href.startsWith(BASE_SLASH) ? join(dist, href.slice(BASE_SLASH.length)) : null);

/** 页面 head 里 link stylesheet 指向的打包 CSS 全文(全部页共享同一主 CSS) */
function bundledCss(pageRel) {
  const p = join(dist, pageRel);
  if (!existsSync(p)) return { css: "", missing: p };
  const html = readFileSync(p, "utf8");
  const head = html.slice(0, html.indexOf("</head>"));
  const links = [...head.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  let css = "";
  for (const href of links) {
    const f = toDistPath(href);
    if (f && existsSync(f)) css += readFileSync(f, "utf8");
  }
  return { css, missing: null };
}

let total = 0;
const failures = [];
const check = (id, item, ok, detail) => {
  total += 1;
  const mark = ok ? "PASS" : "FAIL";
  console.log(`  [${mark}] ${id} · ${item}${detail ? " — " + detail : ""}`);
  if (!ok) failures.push(`${id} · ${item}${detail ? " — " + detail : ""}`);
};
const has = (css, needle) => css.includes(needle);

// ── 打包 CSS(从 zh 首页 head 定位;全站共享)──
const { css: CSS, missing: cssMissing } = bundledCss("index.html");
console.log("\n== 打包 CSS(global.css 规则不变量)==");
check("css", "打包 CSS 可定位", !cssMissing && CSS.length > 0, cssMissing ? `找不到: ${cssMissing}` : `${CSS.length} chars`);

if (CSS) {
  // vd01
  check("vd01", ".site-search-kbd 恒隐藏", has(CSS, ".site-search-kbd{display:none") || /site-search-kbd[^}]*display:\s*none/.test(CSS));
  check("vd01", ".site-nav 横滑(overflow-x:auto)", /\.site-nav{[^}]*overflow-x:\s*auto/.test(CSS) || /\.site-nav\s*{[^}]*overflow-x:\s*auto/.test(CSS));
  // vd02
  check("vd02", "bento 4 列 areas 含 principles(无隐式行)", /grid-template-areas:\s*"styles styles materials motion"\s*"styles styles materials motion"\s*"color type layout components"\s*"icons dataviz principles info"/.test(CSS.replace(/\s+/g, " ")));
  check("vd02", "bento 移动单列 areas 含 principles", /"principles"/.test(CSS));
  // vd03
  check("vd03", "入场区间 entry 0% entry 100%", /animation-range:\s*entry 0% entry 100%/.test(CSS));
  // vd04
  check("vd04", "--cat-principles 深色 #40c8e0", /--cat-principles:\s*#40c8e0/i.test(CSS));
  check("vd04", "--cat-principles 浅色 #0d7086", /--cat-principles:\s*#0d7086/i.test(CSS));
  // vd05(dd-02 新构图)
  check("vd05", ".workbench align-items:start(dd-02)", /\.workbench{[^}]*align-items:\s*start/.test(CSS) || /\.workbench\s*{[^}]*align-items:\s*start/.test(CSS));
  check("vd05", "舞台定高 min(560px, 100vh−200px)(dd-02)", /min\(560px,\s*calc\(100vh - 200px\)\)/.test(CSS));
  check("vd05", ".param-panel 内部滚动(overflow:auto)", /\.param-panel{[^}]*overflow:\s*auto/.test(CSS) || /\.param-panel\s*{[^}]*overflow:\s*auto/.test(CSS));
  // dd-01
  check("dd-01", "跨行格高预览 128px", /\.area-styles \.bento-preview[^}]*height:\s*128px/.test(CSS));
  // dd-04 / VR-04
  check("dd-04", "过滤计数贴组(.filter-tail)", /\.filter-tail{/.test(CSS) || /\.filter-tail\s*{/.test(CSS));
  check("dd-04", ".filter-tail <640 display:contents", /display:\s*contents/.test(CSS));
  check("VR-04", "过滤条列向组距 --space-8", /gap:\s*var\(--space-3\) var\(--space-8\)/.test(CSS));
  // VR-01
  check("VR-01", "<640 两行 header(--header-h:104px)", /--header-h:\s*104px/.test(CSS));
  check("VR-01", ".site-nav order:9 + flex-basis:100%", /order:\s*9/.test(CSS) && /flex:\s*0 0 100%/.test(CSS));
  // VR-02 / dd-06
  check("VR-02", "条目头 tagline 收窄为 .entry-head 前缀", /\.entry-head \.entry-tagline{/.test(CSS));
  check("VR-02", "条目头 tagline 2 行 clamp", /-webkit-line-clamp:\s*2/.test(CSS));
  check("VR-02", "卡片 tagline 显式 white-space:normal", /white-space:\s*normal/.test(CSS));
  // VR-08(打包后属性选择器引号被压缩器剥除:data-theme=light)
  check("VR-08", "浅色 bento 预览重制(data-theme=light)", /data-theme="?light"?\] \.bp-materials/.test(CSS));
  // dd-12
  check("dd-12", "404 filled 主钮", /\.nf-home{[^}]*background:\s*var\(--accent\)/.test(CSS) || /\.nf-home\s*{[^}]*background:\s*var\(--accent\)/.test(CSS));
  // dd-10(CSS 侧:旧规则应已移除)
  check("dd-10", ".site-footer-note 规则已删除", !/\.site-footer-note\s*{/.test(CSS));
  // dd-13
  check("dd-13", "数值参数读数默认视觉隐藏(.has-numbox)", /\.param-row\.has-numbox \.param-value/.test(CSS));
  // dd-04 键值行 grid
  check("dd-04", "趋势键值行两列 grid", /grid-template-columns:\s*auto 1fr/.test(CSS));
  // V14 Selection Lab / 站点级渐进增强
  check("sel-css", "Selection Lab 规则在位", /\.selection-lab\{/.test(CSS) && /\.selection-stage\{/.test(CSS));
  check("nav-fx", "顶栏指示条 transform/opacity 规则在位", /\.site-nav-indicator\{[^}]*transform:/.test(CSS) && /transition:\s*transform\s+(?:220ms|\.22s)/.test(CSS));
  check("guide", "指针 guide 默认隐藏且不拦截事件", /\.pointer-guide\{[^}]*display:\s*none/.test(CSS) && /\.pointer-guide\{[^}]*pointer-events:\s*none/.test(CSS));
  check("slider", "默认值刻度规则限定在参数面板", /\.pp-slider-wrap\{/.test(CSS) && /\.pp-default-mark\{/.test(CSS));
  check("v17-dialog", "native dialog / bench 样式在位", /\.cmdk-dialog\{/.test(CSS) && /\.sp-bench\{/.test(CSS));
  check("v17-no-hero-live", "旧 hero-live 规则已移除", !/\.hero-live\s*\{/.test(CSS));
}

// ── 页面级产物断言 ──
console.log("\n== 页面产物结构 ==");
const navLinks = (rel) => {
  const p = join(dist, rel);
  if (!existsSync(p)) return { n: -1, missing: p };
  const html = readFileSync(p, "utf8");
  const m = html.match(/<nav class="site-nav"[\s\S]*?<\/nav>/);
  if (!m) return { n: -1 };
  return { n: (m[0].match(/<a href=/g) ?? []).length };
};
for (const rel of ["index.html", "en/index.html"]) {
  const { n } = navLinks(rel);
  // 门禁意图是「导航链接数不回归」。v2.7 曾上调至 12(新增「设计配方」页头入口);
  // hg-01(视觉评审·首页回归 r4)按「本轮无新导航项」预期回退页头该链接(页脚
  // 与首页入口行仍可达),期望值同步回落 12 → 11(十分类+资源)并留注释。
  check("vd01", `${rel} site-nav 11 枚链接(十分类+资源)`, n === 11, `n=${n}`);
  const html = readFileSync(join(dist, rel), "utf8");
  const labs = html.match(/<section[^>]*data-selection-lab\b/g) ?? [];
  check("sel-01", `${rel} 恰一个 Selection Lab`, labs.length === 1, `n=${labs.length}`);
  const heroAt = html.indexOf('class="hero"');
  const hero = html.match(/<section[^>]*class="hero"[\s\S]*?<\/section>/)?.[0] ?? "";
  const labAt = html.indexOf("data-selection-lab");
  const bentoAt = html.indexOf('class="bento"');
  check("v17-order", `${rel} Hero → bento → Selection Lab`, heroAt >= 0 && bentoAt > heroAt && labAt > bentoAt, `${heroAt} < ${bentoAt} < ${labAt}`);
  check("v17-hero", `${rel} Hero 不含 Selection Lab / Glass live demo`, !hero.includes("data-selection-lab") && !hero.includes("hero-live"));
  check("v17-islands", `${rel} 首页恰一个 Astro island`, (html.match(/<astro-island\b/g) ?? []).length === 1);
  check("v17-search", `${rel} Hero 提供可见 Search atlas 按钮`, /data-palette-open/.test(hero));
  const lab = html.match(/<section[^>]*data-selection-lab[\s\S]*?<\/section>/)?.[0] ?? "";
  check("sel-03", `${rel} Selection Lab 不含 Astro island`, lab.length > 0 && !/<astro-island\b/.test(lab));
  check("nav-01", `${rel} 恰一个 aria-hidden 导航指示条`, (html.match(/data-nav-indicator/g) ?? []).length === 1);
  check("guide-01", `${rel} 恰一个 aria-hidden 指针 guide`, (html.match(/data-pointer-guide/g) ?? []).length === 1 && /data-pointer-guide[^>]*aria-hidden="true"/.test(html));
}

{
  // vd02 / RG-03:首页含 area-principles 格
  const p = join(dist, "index.html");
  const html = existsSync(p) ? readFileSync(p, "utf8") : "";
  check("vd02", "首页含 .area-principles bento 格", /class="bento-cell reveal area-principles"/.test(html));
  check("dd-01", "首页跨行格含高预览类名(area-styles)", /area-styles/.test(html));
}

{
  // dd-10:产物无页脚底注;dd-12:404 filled 钮类名仍在
  const p = join(dist, "index.html");
  const html = existsSync(p) ? readFileSync(p, "utf8") : "";
  check("dd-10", "首页页脚无 .site-footer-note 节点", !html.includes("site-footer-note"));
  const p404 = join(dist, "404.html");
  const html404 = existsSync(p404) ? readFileSync(p404, "utf8") : "";
  check("dd-12", "404 回首页钮含 btn-primary nf-home", /class="btn-primary nf-home"/.test(html404));
  check("dd-12", "404 回首页钮文案保留「返回首页」", html404.includes("返回首页"));
}

{
  // dd-04/dd-07:趋势页键值行 .trend-note-value 且值不以「口径:」开头
  const p = join(dist, "trends", "index.html");
  const html = existsSync(p) ? readFileSync(p, "utf8") : "";
  check("dd-04", "趋势页含 .trend-note-value", html.includes("trend-note-value"));
  check("dd-07", "趋势口径值无「份额口径:」前缀", !html.includes("份额口径:"));
  check("dd-07", "趋势口径值无「口径:年度」前缀连字", !html.includes(">口径:"));
  const pe = join(dist, "en", "trends", "index.html");
  const htmlEn = existsSync(pe) ? readFileSync(pe, "utf8") : "";
  check("dd-07", "en 趋势口径值无「Share basis:」前缀", htmlEn === "" || !htmlEn.includes("Share basis:"));
}

{
  // dd-14:资源卡 URL 行展示缩短、title 全值(VD-08 回归)
  const p = join(dist, "resources", "index.html");
  const html = existsSync(p) ? readFileSync(p, "utf8") : "";
  check("dd-14", "资源 URL 行为目录级缩短(含 …)", html.includes("res-url" ) && /developer\.apple\.com\/design\/…/.test(html));
  check("dd-14", "title 保留完整 URL(VD-08)", /title="https:\/\/developer\.apple\.com\/design\/human-interface-guidelines\/"/.test(html));
}

{
  // dd-13:参数面板数值行带 has-numbox(WorkbenchPanel 岛屿 SSR 直出)
  const p = join(dist, "motion", "slot-spring", "index.html");
  const html = existsSync(p) ? readFileSync(p, "utf8") : "";
  check("dd-13", "条目页参数行含 has-numbox 类", html.includes("param-row has-numbox"));
}

{
  // gv-01(视觉评审·图谱 r1):资源外节点带整体落在 viewBox 内 ——
  // 带框 x ≥ 0 且 x + w ≤ viewBox 宽(带内配方/路径行与带标注以 band.x 为
  // 原点,带框不越界则三者皆不越界)。此前的实况:8 配方 × EXT_PITCH 118 =
  // 944 > 簇区 828,band.x = −58,带框两侧/首末节点圆/带标注前几字符被裁,
  // 而布局门禁无 graph-band 不变量,缺陷静默上线 —— 本条堵住该缺口。
  for (const rel of ["graph/index.html", "en/graph/index.html"]) {
    const p = join(dist, rel);
    const html = existsSync(p) ? readFileSync(p, "utf8") : "";
    const vb = html.match(/class="graph-svg" viewBox="0 0 (\d+) (\d+)"/);
    const band = html.match(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="12" class="graph-band-box"/);
    const ok =
      !!vb && !!band && Number(band[1]) >= 0 && Number(band[1]) + Number(band[3]) <= Number(vb[1]);
    check(
      "gv-01",
      `${rel} graph band x≥0 且 x+w≤viewBox宽`,
      ok,
      vb && band ? `viewBox宽=${vb[1]} band.x=${band[1]} band.w=${band[3]}` : "graph svg / band rect 未定位",
    );
  }
}

{
  // demo 内部样式断言:DemoHost(client:load + import.meta.glob 动态 import)在
  // 产物中不 SSR——demo 的 <style> 内容随 Demo.tsx 切成异步 chunk,故对
  // dist/_astro/Demo.*.js(模板字面量逐字保留)断言,而非条目页 HTML。
  // 注意 scope:43 个 demo chunk 合并里有其它条目合法使用的同形规则
  // (principles/* 的 max-width:34%、materials/* 的 opacity:0.82),
  // 「已移除」类断言必须锚定本条目 chunk(按类名标记定位),不做全量否定
  const demoDir = join(dist, "_astro");
  const chunks = [];
  if (existsSync(demoDir)) {
    for (const f of readdirSync(demoDir)) {
      if (/^Demo\..*\.js$/.test(f)) {
        chunks.push({ name: f, body: readFileSync(join(demoDir, f), "utf8") });
      }
    }
  }
  const chunkBy = (marker) => chunks.filter((c) => c.body.includes(marker)).map((c) => c.body).join("\n");
  const msChunk = chunkBy("ms-row");
  const gmChunk = chunkBy("gm-toolbar");
  const slChunk = chunkBy("sl-hint");
  check("demo", "Demo 异步 chunk 可定位(ms/gm/sl)", msChunk.length > 0 && gmChunk.length > 0 && slChunk.length > 0);

  // dd-03/dd-09:模数倍率样张列定宽 220px、34% 上限移除(仅本条目 chunk)
  check("dd-03", "ms-row 样张列定宽 220px", /grid-template-columns:\s*62px 220px 1fr/.test(msChunk));
  check("dd-09", "ms-sample 34% 上限已移除", !/max-width:\s*34%/.test(msChunk));
  // VR-05:行距随台高分布
  check("VR-05", "ms-stage space-evenly", /justify-content:\s*space-evenly/.test(msChunk));

  // dd-11:竹筒槽底注拆两段(HIG mono 徽标)+ 左对齐
  check("dd-11", "竹筒槽底注含 HIG 徽标类", slChunk.includes("sl-hint-tag"));
  check("dd-11", "竹筒槽底注左对齐", /text-align:\s*left/.test(slChunk));

  // V17:首页恢复目录优先;Precision Slider Lab 是 bento 后的静态实验室附录。
  const home = readFileSync(join(dist, "index.html"), "utf8");
  const hero = home.match(/<section[^>]*class="hero"[\s\S]*?<\/section>/)?.[0] ?? "";
  check("v17-hero-flagship", "首页 hero 只承担定位与搜索,不含实验室或 Glass 岛屿", !hero.includes("data-selection-lab") && !hero.includes("hero-live") && !hero.includes("HeroGlassDemo"));
  check("dd-08", "毛玻璃正文 opacity 不再 0.82(仅 glassmorphism chunk)", !/opacity:\s*0\.82/.test(gmChunk));
  check("VR-09", "背景切换钮 ::after 热区", /\.gm-toolbar button::after/.test(gmChunk));
  check("VR-10", "双语按钮 nowrap + actions wrap", /white-space:\s*nowrap/.test(gmChunk) && /\.gm-actions\s*\{[^}]*flex-wrap:\s*wrap/.test(gmChunk));
}

console.log(`\n结论:${total - failures.length}/${total} 项布局结构不变量达标`);
if (failures.length) {
  console.error("\n失败项:");
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
