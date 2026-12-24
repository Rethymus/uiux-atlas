// axe 实机无障碍门禁(V25):对 dist 的全部页面,在 Edge headless 里注入 axe-core(开发依赖,版本钉死)跑全规则,
// 任一未豁免的违规即 FAIL。填补路线图 V2「Lighthouse / axe 性能与无障碍实机验收」的 axe 一半——
// 此前只有静态四项(img alt / 图标钮具名 / 恰一 h1 / lang)与 8 个页面的 V14 浏览器检查,没有跑过权威规则集。
//
// 用法:
//   node scripts/check-axe.mjs                 全部页面 × 桌面深色 + 桌面浅色;另对 KEY_MOBILE 各跑一次移动端深色
//   可选:--mobile          全部页面再加一遍移动端深色(360×740;全量较慢,默认只跑 KEY_MOBILE)
//        --only <页面...>   只查这些页面(dist 相对路径,形如 components/button/ 或 index.html);点名时三种条件都跑
//        --workers <n>      独立 Edge 实例数(默认 4;见 gate-kit 的 spec.pool)
//        --mutate <变异名>  自测用:往页面里注入一种违规,验证门禁逮得住(见 MUTATIONS);须与 --only 同用
//   参数用法错误 exit 2;Edge 缺失默认 exit 1 + 安装指引,ATLAS_ALLOW_NO_BROWSER=1 → SKIP exit 0;
//   dist 缺失 exit 1;axe-core 未安装或版本与 AXE_VERSION 不符 exit 1。证据落 out/axe-proof/summary.json。
//
// 配方:主题经 localStorage 预置 + prefers-color-scheme 仿真;仿真 prefers-reduced-motion: reduce——CSS 入场 / 揭示
//   动画瞬时落终态;JS 驱动(WAAPI / motion 库)的有限动画等它跑完再取样(最长 2.5 秒;无限循环的不等),否则会把
//   淡入到一半的卡片判成对比度违规(首次不带减动效的探针把首页与配方目录页「揭示到一半」的卡片判成了违规,
//   第二次全量复测把 stagger-orchestration 淡入中的标签判成了 3.4:1)。导航到 load → 漚到演示 → 等演示就位(条目页:
//   client:load 岛屿去掉 ssr 且 .demo-stage 已挂载;配方页:client:visible 岛屿,不滚到它永远不水合;Studio 页:白板
//   data-wb-ready="true";最长 20 秒)→ 回到页顶 → fonts.ready → 沉降 350ms → 等有限动画收尾 → 注入 axe →
//   axe.run(document) 全规则,只取 violations(incomplete 另行抽样普查,见设计档案)。等水合的来由:两轮全量的豁免
//   命中数差 2(374 / 376),差的都在舞台内的标题层级——推断是某条演示的 chunk 在负载重时晚于沉降才挂载,取样时整个
//   演示不在页面里;漏的不只是豁免计数,那个演示的违规也会一起漏(2026-12-23 补)。证据每行记 demo(true = 取样时
//   演示在场,null = 页面没有演示),汇总行报「演示页」数。
// 判据:每个「页面 × 条件」一条断言,未豁免违规数 = 0 才 PASS。违规节点逐个补「是否在演示舞台内」
//   (document.querySelector(target).closest('.demo-stage'))。
// 站内补充检查(V25,规则 id 记作 aria-hidden-focusable):aria-hidden="true" 的元素自己不许可聚焦、也不许有可聚焦后代
//   (axe 的 aria-hidden-focus 只查后代;可聚焦 = 原生可聚焦或
//   tabindex ≥ 0、未 disabled、不在 inert 子树里、没被 display / visibility 藏起来、有布局盒)。axe 自带的 aria-hidden-focus
//   在 isModalOpen() 为真时直接放行——「文档里有可见的 dialog / [role=dialog]」即算 modal open,带可见 dialog 的页面上那条
//   规则是空的。实测:motion/overlay-entrance 关闭态的两个按钮一直在 Tab 序,却因为该 demo 的减动效分支把关闭态填成
//   opacity 1(像个开着的 dialog)而漏报,只有机器负载重、动画停在起点(opacity 0)的那一轮才露出来。补充检查不看 modal。
// 页面路径的归一:walk 只收 index.html,rel 去掉末尾的 index.html(首页记作 index.html,英文首页记作 en/)——
//   KEY_MOBILE 与 --only 都要写归一后的路径。首版把英文首页写成 en/index.html,永远匹配不上,默认移动端因此
//   少跑一页(2026-12-22 链内实跑 9 次而非 10 次);同日改正,同一产物链外复跑刷新证据。
// 测不成:单条 60 秒看门狗(卡在哪一步记进错误信息);瞬时性失败(开页超时 / 页面被看门狗关掉 / 导航协议错误 /
//   等演示水合超时——puppeteer 报「Waiting failed: Nms exceeded」)
//   自动重测一次,仍失败才判「测不成」;连续 12 条测不成即中止。全站首两轮实跑各出现 8 条瞬时失败(推断:实例级
//   偶发卡顿,与机器负载相关),重测后全部出结果。实例数默认 4 而不是 6:6 实例的两次全站实跑分别在第 100 条、
//   第 800 条附近进程被系统杀掉(退出码 127、无堆栈;系统日志同刻记「虚拟内存不足」事件 2004,其他应用占用
//   3 GB+),4 实例两次全量实跑都跑完(1833 次,墙钟 923 / 922 秒)。
// 豁免(EXEMPT):按「规则 × 范围 × 理由」登记,范围 = 页面前缀 × 目标选择器子串;命中只豁免该节点,不影响同页同规则
//   的其余节点;证据与汇总行里如实报「豁免命中」数。三类:①舞台内的标题层级跳级(示意界面的标题不是本页文档
//   结构)②第三方官方默认色(AntD / Radix / Apple 的主色、链接色、占位符——演示逐字复刻,条目里如实标注不达 AA)
//   ③演示的受测对象(对比度工作台的试样色样、读数条同步给出实测比值)与纯装饰文字(水印)。裁决记录见
//   out/design-study/v25/axe-实机验收与门禁.md。
// 变异自测(2026-12-22 实跑,见 MUTATIONS):img-alt / contrast / landmark / heading / button-name 5 项全部逮住;
//   对照 none(什么都不注入)不报。hidden-focusable 变异同时贴一个可见的 [role=dialog],验证站内补充检查在 axe 自己的
//   aria-hidden-focus 被放行时仍能逮住(实测:3 / 3 逮住)。hidden-focusable-self:自身带 aria-hidden 的按钮——补充检查
//   把「元素自身」也算进来之后才逮得住(axe 只查后代;2026-12-23 补)。
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { DESKTOP_VIEWPORT, sleep } from "./lib/shot.mjs";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

const args = process.argv.slice(2);
const valueAfter = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : def;
};
const onlyIdx = args.indexOf("--only");
// --only 之后、下一个开关之前的所有参数都是页面路径
const only = [];
for (let i = onlyIdx + 1; onlyIdx >= 0 && i < args.length && !args[i].startsWith("--"); i += 1) only.push(args[i]);
const workers = Number(valueAfter("--workers", "4"));
const mobile = args.includes("--mobile");
const mutation = valueAfter("--mutate", "");
const PROOF = "axe-proof/summary.json";
/** axe-core 版本钉死:规则集随版本变,版本变了数字就不可比 */
const AXE_VERSION = "4.14.1";
/** 默认也跑移动端深色的页面:每种页面形态各取一页 */
const KEY_MOBILE = ["index.html", "en/", "styles/", "en/styles/", "components/button/", "en/components/button/", "studio/", "recipes/", "resources/", "404.html"];
const MOBILE_VIEWPORT = { width: 360, height: 740, deviceScaleFactor: 1 };
const SETTLE_MS = 350;
/** 等有限动画收尾的上限(毫秒) */
const ANIM_WAIT_MS = 2500;
/** 等条目页演示岛屿水合的上限(毫秒):演示是懒加载的 chunk,机器负载重时挂载晚于沉降——不等就会漏测整个演示 */
const DEMO_WAIT_MS = 20_000;
/** 瞬时性失败的错误特征:命中则自动重测一次(「等演示水合」的 20 秒超时也算——负载重时演示的 chunk 挂载晚;真水合不了的两次都超时,照样判测不成) */
const TRANSIENT = /超过 60 秒|Waiting failed|Target closed|Protocol error|Navigation|timeout|timed out/i;

/**
 * 豁免名单:规则 × 范围 × 理由。范围 = [页面前缀正则, 目标选择器子串正则],两者都命中才豁免该节点。
 * node = { target, inside, html, summary };rel = dist 相对路径(带尾斜杠,首页与 404 为文件名)。
 */
const EXEMPT = [
  {
    rule: "heading-order",
    where: "演示舞台内",
    why: "舞台里的标题属于被演示的示意界面(卡片标题、面板标题),不是本页文档结构;保留真实 heading 是为了演示语义正确的部件。舞台外的标题层级跳级照常判违规",
    scopes: [[/^/, /^/]],
    onlyInside: true,
  },
  {
    rule: "color-contrast",
    where: "第三方官方默认色",
    why: "演示逐字复刻官方默认:AntD 主色 #1677ff 配白字 4.1:1、链接色在白底 4.1:1、次要文字 #8c8c8c 3.4:1、占位符 #bfbfbf 1.8:1;Radix 实色按钮 step 9 配白字 3.0:1;Apple 系统蓝 #007AFF 配白字 4.0:1。官方默认不改,条目里如实标注不达 AA",
    scopes: [
      [/^components\/button\/$|^studio\/$/, /\[data-variant="primary"\]/],
      [/^components\/badge\/$/, /\.bd-btn/],
      [/^components\/modal\/$/, /\.mdl-trigger/],
      [/^components\/card\/$/, /\.cd-extra/],
      [/^components\/tabs\/$/, /tb-tab-/],
      [/^components\/nav-menu\/$/, /a\[data-active="true"\]/],
      [/^components\/dropdown\/$/, /\.dd-file-(icon|sub)/],
      [/^components\/(cascader|date-picker|select)\/$/, /\.(is|cs)-placeholder/],
      [/^color\/radix-color-scale\/$/, /\.rx-btn/],
      [/^styles\/flat-design\/$/, /\.fd-(btn-primary|tile)/],
    ],
  },
  {
    rule: "color-contrast",
    where: "演示的受测对象",
    why: "色样本身就是被测的配色,旁边的读数同步给出实测比值与判定(或条目 a11y 字段已记录结论):oklch-workflow 的白字样张与判定徽章、brand-color-system 审校行的 Aa、multi-theme-tokens 的 on-primary 按钮(条目实测 blue 3.62 / crimson 4.74 / forest 3.70)、color-functions 派生条的 base / hover(on-brand 白字不过 AA)。把它们调到达标,演示就不再是那个结论。另含 HCT 阶梯的 tone 50:它落在任何墨色都到不了 4.5:1 的亮度区间(白 4.47 / 深墨 4.31),阶梯展示的是官方 tone 值本身;其余行的墨色已按亮度选过并达标",
    scopes: [
      [/^color\/oklch-workflow\/$/, /\.oc-(sample|badge|aa|pass)/],
      [/^color\/brand-color-system\/$/, /\.bc-rowSwatch/],
      [/^color\/multi-theme-tokens\/$/, /\.tk-btn/],
      [/^color\/color-functions\/$/, /\.cf-(base|hover)/],
      [/^color\/hct-tonal-palette\/$/, /\.ht-(tone|hex|role)/],
    ],
  },
  {
    rule: "color-contrast",
    where: "纯装饰文字",
    why: "水印瓦片是纯装饰(WCAG 1.4.3 对纯装饰文字不设对比度要求),弱对比正是水印的功能",
    scopes: [[/^components\/watermark\/$/, /\.wm-tile/]],
  },
];

/** 变异自测的注入项(文档创建时装上,DOMContentLoaded 后往 body 末尾贴一个固定定位的元素) */
const MUTATIONS = {
  "img-alt": "无 alt 的 <img>(image-alt)",
  contrast: "黑底 #555 小字(color-contrast)",
  landmark: "两个无标签的 <aside>(landmark-unique)",
  heading: "页面末尾的 <h5>(heading-order)",
  "button-name": "无名称的 <button>(button-name)",
  "hidden-focusable": "aria-hidden 容器里的 <button>,外加一个可见的 [role=dialog](站内补充检查;axe 自己的 aria-hidden-focus 会被那个 dialog 放行)",
  "hidden-focusable-self": "自身带 aria-hidden 的 <button>,外加一个可见的 [role=dialog](站内补充检查;axe 的 aria-hidden-focus 只查后代,自身可聚焦它不报)",
  none: "对照:什么都不注入",
};
const MUTATE_CSS = "position:fixed;left:4px;bottom:4px;z-index:2147483647;font-size:13px;padding:4px 8px;";

/** 文档创建时注入(变异自测);null 时不装 */
function mutate(name, css) {
  document.addEventListener("DOMContentLoaded", () => {
    const add = (tag, style, html) => {
      const el = document.createElement(tag);
      el.style.cssText = css + style;
      el.innerHTML = html;
      document.body.appendChild(el);
      return el;
    };
    if (name === "img-alt") {
      const img = add("img", "width:40px;height:40px;", "");
      img.src = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
    }
    if (name === "contrast") add("div", "background:#000;color:#555;", "变异探针 low contrast probe");
    if (name === "landmark") {
      add("aside", "", "变异探针一 probe one");
      add("aside", "", "变异探针二 probe two");
    }
    if (name === "heading") add("h5", "", "变异探针 probe heading");
    if (name === "button-name") add("button", "width:40px;height:40px;", "");
    if (name === "hidden-focusable" || name === "hidden-focusable-self") {
      const dialog = add("div", "width:40px;height:40px;background:#fff;", "");
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-label", "变异探针 dialog");
      if (name === "hidden-focusable") add("div", "", '<button type="button">变异探针 probe</button>').setAttribute("aria-hidden", "true");
      else add("button", "font-size:13px;", "变异探针 probe").setAttribute("aria-hidden", "true");
    }
  });
}

/** 页面侧:跑 axe,把每个违规节点补上「是否在演示舞台内」;再跑站内补充检查 */
const runAxe = () =>
  axe.run(document, { resultTypes: ["violations"] }).then((r) => {
    const violations = r.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.map((n) => {
        let inside = false;
        try {
          inside = Boolean(document.querySelector(n.target.join(" "))?.closest(".demo-stage"));
        } catch {
          /* 选择器解析不了就当舞台外,照常判 */
        }
        return {
          target: n.target.join(" "),
          inside,
          html: n.html.replace(/\s+/g, " ").slice(0, 160),
          summary: (n.failureSummary ?? "").replace(/\s+/g, " ").slice(0, 400),
        };
      }),
    }));
    /* 站内补充检查:aria-hidden="true" 的元素自己不许可聚焦,也不许有可聚焦后代(axe 的 aria-hidden-focus 只查后代)。
       axe 的 aria-hidden-focus 在 isModalOpen() 为真时直接放行(文档里有可见的 dialog 即算),带可见 dialog 的页面上那条
       规则是空的;这里不看 modal。
       可聚焦 = 原生可聚焦或 tabindex ≥ 0,未 disabled,不在 inert 子树里,display / visibility 没把它藏起来,有布局盒 */
    const FOCUSABLE = 'a[href],area[href],button,input:not([type="hidden"]),select,textarea,iframe,audio[controls],video[controls],summary,[tabindex],[contenteditable=""],[contenteditable="true"]';
    const extra = [];
    for (const hidden of document.querySelectorAll('[aria-hidden="true"]')) {
      const candidates = hidden.matches(FOCUSABLE) ? [hidden, ...hidden.querySelectorAll(FOCUSABLE)] : [...hidden.querySelectorAll(FOCUSABLE)];
      const focusable = candidates.filter((el) => {
        if (el.closest("[inert]") || el.disabled) return false;
        const tabindex = el.getAttribute("tabindex");
        if (tabindex !== null && !(Number(tabindex) >= 0)) return false;
        const style = getComputedStyle(el);
        return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
      });
      if (!focusable.length) continue;
      const first = focusable[0];
      const firstClass = String(first.className?.baseVal ?? first.className ?? "").split(/\s+/)[0];
      extra.push({
        target: `${hidden.tagName.toLowerCase()}${[...hidden.classList].map((c) => `.${c}`).join("")}[aria-hidden="true"]`,
        inside: Boolean(hidden.closest(".demo-stage")),
        html: hidden.outerHTML.replace(/\s+/g, " ").slice(0, 160),
        summary: `站内补充检查:${focusable.length} 个可聚焦元素仍在 Tab 序(第一个:${first === hidden ? "aria-hidden 元素自身 " : "可聚焦后代 "}${first.tagName.toLowerCase()}${firstClass ? `.${firstClass}` : ""})——aria-hidden 只对辅助技术隐藏,不改可聚焦性;关闭态请加 inert`,
      });
    }
    if (extra.length) {
      violations.push({
        id: "aria-hidden-focusable",
        impact: "serious",
        help: "站内补充检查:aria-hidden 元素自身不得可聚焦、不得含可聚焦后代(axe 的 aria-hidden-focus 在页面有可见 dialog 时放行,这里不放行)",
        nodes: extra,
      });
    }
    return { version: axe.version, demo: (() => (document.querySelector(".demo-stage-wrap") ? !document.querySelector(".demo-stage-wrap astro-island[ssr]") : null))(), violations };
  });

/** 页面侧:有限动画都收尾了(无限循环的不算) */
const finiteAnimationsDone = () =>
  document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getComputedTiming().iterations === Infinity);

/** 页面侧:页面里的演示已就位。条目页的演示是 client:load 岛屿(去掉 ssr 且 .demo-stage 已挂载,与参考图采集器 /
 *  演示门禁同一信号);配方页的演示是 client:visible 岛屿(先滚到它才水合,见 measure);Studio 页等白板就绪;
 *  没有演示的页面恒为真 */
const demoHydrated = () => {
  if (document.querySelector(".studio-slot")) return Boolean(document.querySelector('.wb-app[data-wb-ready="true"]'));
  const wrap = document.querySelector(".demo-stage-wrap");
  if (!wrap) return true;
  const island = wrap.querySelector("astro-island");
  if (!island || island.hasAttribute("ssr")) return false;
  // 条目页的 DemoHost(client:load)水合后才去拉演示的 chunk,.demo-stage 晚几十毫秒才挂上;
  // 配方页的岛屿是 client:visible,其中 SelectionLab 是 .astro 组件,没有 .demo-stage——只要求水合
  return island.getAttribute("client") === "load" ? Boolean(wrap.querySelector(".demo-stage")) : true;
};

/** dist 里全部页面(跳过 _astro;首页与 404 是文件名,其余带尾斜杠) */
function listPages(dist) {
  const pages = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "_astro") walk(path);
      } else if (entry.name === "index.html") {
        const rel = relative(dist, path).replaceAll("\\", "/").replace(/index\.html$/, "");
        pages.push(rel === "" ? "index.html" : rel);
      }
    }
  };
  walk(dist);
  if (existsSync(join(dist, "404.html"))) pages.push("404.html");
  return pages.sort();
}

/** 一次测量:开页 → 主题 / 媒体仿真 → 导航 → 等动画收尾 → 注入 axe → 跑规则 */
async function measure(pool, origin, base, job) {
  let page = null;
  let step = "开页";
  let settled = false;
  const watchdog = setTimeout(() => {
    if (settled || !page) return;
    page.close().catch(() => {});
  }, 60_000);
  const at = async (name, fn) => {
    step = name;
    return fn();
  };
  try {
    page = await Promise.race([pool.browser.newPage(), sleep(60_000).then(() => null)]);
    if (!page) throw new Error("开页超过 60 秒");
    await at("视口", () => page.setViewport(job.vp === "mobile" ? MOBILE_VIEWPORT : DESKTOP_VIEWPORT));
    await page.evaluateOnNewDocument((t) => localStorage.setItem("atlas-theme", t), job.theme);
    await page.emulateMediaFeatures([
      { name: "prefers-reduced-motion", value: "reduce" },
      { name: "prefers-color-scheme", value: job.theme },
    ]);
    if (mutation) await page.evaluateOnNewDocument(mutate, mutation, MUTATE_CSS);
    await at("导航", () => page.goto(`${origin}${base}${job.rel}`, { waitUntil: "load", timeout: 60_000 }));
    // 配方页的演示是 client:visible 岛屿,不滚到它永远不水合(首版在这里 492 次测不成);滚过去等水合,再回页顶取样
    await at("滚到演示", () => page.evaluate(() => document.querySelector(".demo-stage-wrap")?.scrollIntoView({ block: "center", behavior: "instant" })));
    await at("等演示水合", () => page.waitForFunction(demoHydrated, { timeout: DEMO_WAIT_MS }));
    await at("回到页顶", () => page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })));
    await at("字体就绪", () => page.evaluate(() => document.fonts.ready));
    await sleep(SETTLE_MS);
    await at("等动画收尾", () => page.waitForFunction(finiteAnimationsDone, { timeout: ANIM_WAIT_MS }).catch(() => {}));
    await at("注入 axe", () => page.addScriptTag({ content: measure.axeSource }));
    return await at("跑规则", async () => ({ ...(await page.evaluate(runAxe)), rel: job.rel }));
  } catch (err) {
    throw new Error(`卡在「${step}」:${String(err?.message ?? err).slice(0, 160)}`);
  } finally {
    settled = true;
    clearTimeout(watchdog);
    if (page) await Promise.race([page.close().catch(() => {}), sleep(5_000)]);
  }
}

const gate = defineGate({
  name: "check-axe",
  url: import.meta.url,
  needs: { dist: true, server: true, edge: true },
  skipWithoutBrowser: true,
  pool: workers,
  preflight(ctx) {
    if (!Number.isInteger(workers) || workers < 1 || workers > 12) {
      console.error("usage: --workers 须为 1–12 的整数");
      ctx.exit(2);
    }
    if (onlyIdx >= 0 && !only.length) {
      console.error("usage: --only 后面要跟至少一个页面路径(首页 index.html、条目 components/button/)");
      ctx.exit(2);
    }
    if (mutation && !MUTATIONS[mutation]) {
      console.error(`usage: 未知变异名 ${mutation}(可选:${Object.keys(MUTATIONS).join(" / ")})`);
      ctx.exit(2);
    }
    if (mutation && !only.length) {
      console.error("usage: --mutate 须与 --only 同用(变异只该打在点名的页面上)");
      ctx.exit(2);
    }
    const axeDir = join(ctx.root, "node_modules", "axe-core");
    if (!existsSync(join(axeDir, "package.json")) || !existsSync(join(axeDir, "axe.min.js"))) {
      console.error(`axe-core 未安装(pnpm install;package.json devDependencies 钉 ${AXE_VERSION})`);
      ctx.exit(1);
    }
    const installed = JSON.parse(readFileSync(join(axeDir, "package.json"), "utf8")).version;
    if (installed !== AXE_VERSION) ctx.fail(`axe-core 版本 ${installed} 与门禁钉死的 ${AXE_VERSION} 不符(规则集随版本变;升级须同步改 AXE_VERSION 并重跑全站)`);
    measure.axeSource = readFileSync(join(axeDir, "axe.min.js"), "utf8");
    const all = listPages(ctx.dist);
    const pages = only.length ? only : all;
    const unknown = pages.filter((p) => !all.includes(p));
    if (unknown.length) {
      console.error(`未知页面(dist 相对路径,首页写 index.html、条目写 components/button/):${unknown.join("、")}`);
      ctx.exit(2);
    }
    const jobs = [];
    for (const rel of pages) {
      for (const theme of ["dark", "light"]) jobs.push({ rel, theme, vp: "desktop" });
      if (mobile || only.length || KEY_MOBILE.includes(rel)) jobs.push({ rel, theme: "dark", vp: "mobile" });
    }
    return { jobs, pages: pages.length, axeVersion: installed };
  },
  async run(ctx) {
    const { jobs, pages } = ctx.pre;
    const rows = [];
    let next = 0;
    let streak = 0;
    let aborted = "";
    let retried = 0;
    const t0 = Date.now();
    const work = async (pool) => {
      let stalled = 0;
      while (next < jobs.length && !aborted) {
        const i = next++;
        let row;
        try {
          const r = await measure(pool, ctx.origin, ctx.base, jobs[i]);
          row = { ...jobs[i], ...r, attempt: jobs[i].attempt ?? 0 };
          if (r.version !== AXE_VERSION) throw new Error(`页面内 axe 版本 ${r.version} ≠ ${AXE_VERSION}`);
          stalled = 0;
          streak = 0;
        } catch (err) {
          const message = String(err?.message ?? err).slice(0, 200);
          const attempt = jobs[i].attempt ?? 0;
          // 瞬时性失败:排到队尾重测一次,这一条不进结果
          if (attempt === 0 && TRANSIENT.test(message)) {
            retried += 1;
            jobs.push({ ...jobs[i], attempt: 1 });
            continue;
          }
          row = { ...jobs[i], error: message, attempt };
          stalled = message.includes("卡在「开页」") ? stalled + 1 : 0;
          streak += 1;
          if (streak >= 12 && !aborted) aborted = "连续 12 条测不成,中止";
        }
        rows.push(row);
        if (rows.length % 100 === 0 || rows.length === jobs.length) console.error(`  … ${rows.length}/${jobs.length} ${Math.round((Date.now() - t0) / 1000)}s`);
        if (stalled >= 2) return;
      }
    };
    await Promise.all(ctx.pools.map(work));
    const done = new Set(rows.map((r) => `${r.rel}|${r.theme}|${r.vp}`));
    for (const job of jobs) {
      const key = `${job.rel}|${job.theme}|${job.vp}`;
      if (!done.has(key)) rows.push({ ...job, error: aborted ? `未测(${aborted})` : "未测(实例退出)" });
    }
    rows.sort((a, b) => a.rel.localeCompare(b.rel) || a.vp.localeCompare(b.vp) || a.theme.localeCompare(b.theme));

    const ruleStats = new Map();
    const exemptHits = new Map();
    for (const r of rows) {
      if (r.error) continue;
      r.bad = [];
      // 豁免范围按 zh 路径登记;英文页去掉 en/ 前缀后同一套规则
      const rel = r.rel.replace(/^en\//, "");
      for (const v of r.violations) {
        for (const node of v.nodes) {
          let stat = ruleStats.get(v.id);
          if (!stat) ruleStats.set(v.id, (stat = { id: v.id, impact: v.impact, help: v.help, nodes: 0, exempt: 0 }));
          stat.nodes += 1;
          const ex = EXEMPT.find((e) => e.rule === v.id && (!e.onlyInside || node.inside) && e.scopes.some(([page, target]) => page.test(rel) && target.test(node.target)));
          if (ex) {
            stat.exempt += 1;
            const key = `${v.id} · ${ex.where}`;
            exemptHits.set(key, (exemptHits.get(key) ?? 0) + 1);
          } else {
            r.bad.push({ rule: v.id, impact: v.impact, ...node });
          }
        }
      }
    }
    for (const r of rows) {
      const first = r.bad?.[0];
      const detail = [
        r.error ? `测不成:${r.error}` : "",
        first ? `${first.rule}[${first.impact}] ${first.target.slice(0, 110)} — ${first.summary.slice(0, 200)}` : "",
        !r.error && r.bad.length > 1 ? `… 共 ${r.bad.length} 个节点 / ${new Set(r.bad.map((b) => b.rule)).size} 条规则` : "",
        !r.error && !r.bad.length ? `违规 0${r.violations.length ? `(其中豁免 ${r.violations.reduce((s, v) => s + v.nodes.length, 0)} 个节点)` : ""}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      r.ok = !r.error && r.bad.length === 0;
      ctx.check(`axe ${r.rel}[${r.theme}/${r.vp}]${mutation ? ` [变异 ${mutation}]` : ""}`, r.ok, detail);
    }

    const okRows = rows.filter((r) => !r.error);
    const exemptTotal = [...exemptHits.values()].reduce((a, b) => a + b, 0);
    const summary = {
      mutation: mutation || null,
      axeVersion: ctx.pre.axeVersion,
      pages,
      jobs: rows.length,
      mobileJobs: rows.filter((r) => r.vp === "mobile").length,
      demoPages: rows.filter((r) => r.demo === true).length,
      demoFlagged: rows.filter((r) => typeof r.demo === "boolean").length,
      retried,
      passed: rows.filter((r) => r.ok).length,
      failed: rows.filter((r) => !r.error && !r.ok).length,
      errors: rows.filter((r) => r.error).length,
      nodes: okRows.reduce((s, r) => s + r.bad.length, 0),
      rules: [...new Set(okRows.flatMap((r) => r.bad.map((b) => b.rule)))],
      exemptHits: Object.fromEntries(exemptHits),
      wallMs: Date.now() - t0,
    };
    const proof = ctx.writeProof(PROOF, {
      ...summary,
      recipe: { viewport: { desktop: DESKTOP_VIEWPORT, mobile: MOBILE_VIEWPORT }, themes: ["dark", "light"], reducedMotion: "reduce", settleMs: SETTLE_MS, animWaitMs: ANIM_WAIT_MS, fullMobile: mobile, keyMobile: KEY_MOBILE, rules: "axe.run 默认全规则,只取 violations", retry: "瞬时性失败自动重测一次", exempt: EXEMPT.map(({ scopes, onlyInside, ...e }) => ({ ...e, scopes: scopes.map(([rel, target]) => [rel.source, target.source]), onlyInside: Boolean(onlyInside) })), workers },
      ruleStats: [...ruleStats.values()].sort((a, b) => b.nodes - a.nodes),
      rows: rows.map(({ violations, ...r }) => ({ ...r, violationNodes: violations?.reduce((s, v) => s + v.nodes.length, 0) ?? 0 })),
    });
    console.log(
      `axe 实机校核 ${pages} 页 / ${summary.jobs} 次(桌面深色 + 浅色${summary.mobileJobs ? ` · 移动端深色 ${summary.mobileJobs} 次` : ""}):通过 ${summary.passed} · 违规 ${summary.failed}(${summary.nodes} 个节点 / ${summary.rules.length} 条规则${summary.rules.length ? `:${summary.rules.join(" ")}` : ""})· 测不成 ${summary.errors} · 重测 ${summary.retried} · 演示页 ${summary.demoPages}${summary.demoPages !== summary.demoFlagged ? "(≠ 有演示的页面数:有演示页取样时未就位)" : ""} · 豁免命中 ${exemptTotal}${exemptHits.size ? `(${[...exemptHits].map(([k, n]) => `${k} ×${n}`).join(";")})` : ""} · axe ${summary.axeVersion} · 墙钟 ${(summary.wallMs / 1000).toFixed(0)}s${mutation ? ` · 变异 ${mutation}(${MUTATIONS[mutation]})` : ""} · 证据 ${proof}`,
    );
    return { ok: ctx.failures.length === 0 };
  },
});

process.exit(await runGates([gate]));
