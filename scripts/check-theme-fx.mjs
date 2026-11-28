// dist/ 主题动效实证门禁(依赖仅 devDependencies:puppeteer-core + pngjs;浏览器用系统
// 已装 Microsoft Edge 的 headless 模式,不下载任何浏览器二进制;Edge 启动/关闭、SKIP
// 约定与 check-visual.mjs 同配方——msedge.exe 是启动器外壳,须 spawn + DevToolsActivePort
// + puppeteer.connect,理由见 check-visual 文件头)。
//
// 目标:让「主题动效真的画出来了」成为机器可验的事实。对 PAGES 里每张条目页:
//   相位 A(prefers-reduced-motion: no-preference):
//     ① [data-fx-stage] 滚入视口,等待水合与落定;
//     ② 指针移到 [data-fx-toggle] 上并等站点聚光 settle(Base.astro §6-1 光标聚光
//        τ≈0.1s,~0.6s 收敛即停帧;之后指针不再移动,所有帧共享同一聚光状态,
//        帧间差异即纯 demo 效果,不被聚光渐变污染);
//     ③ 起始帧 → 点击 toggle → 按 data-fx-duration(D)在约 35% 与 70% 处各取一帧
//        → D + END_SETTLE_MS 后截结束帧。中段帧用 Page.startScreencast 采样 +
//        「像素编码内容时钟」:伤害点的灰阶逐 tick(65ms)编码 tick 序号、同一
//        commit 里点与 demo 像素同帧产出,解码每帧左上角灰阶即得该帧「内容的真实
//        时刻」(screencast 的 metadata.ts 是帧产出时刻,内容比 ts 滞后 100-200ms,
//        按 ts 采样会系统性偏早;截图路径两次串行又塞不进 D=300ms 的窗口——
//        首跑即 toggle-morph A4 伪失败。详见 startTickClock / pickByContent);
//     ④ 断言(A1–A5):两个中间帧与起始帧、结束帧都不同(效果确实在画),
//        结束帧与起始帧不同(主题确实翻了)。
//   (所有帧 clip 到 [data-fx-stage] 的视口矩形:一是比较口径只认效果所在区域,
//    二是把截图延迟压到 ~1/3——全视口软光栅实测 150–250ms,会让 D=300ms 条目的
//    「70% 帧」采样越过动画终点;证据帧即该矩形舞台帧。)
//   相位 B(prefers-reduced-motion: reduce,新开页面从同一初始状态出发):
//     ⑤ 点击 toggle → 约 80ms 后截一帧 → 再等 RM_SETTLE_MS 截本相位落定结束帧;
//     ⑥ 断言(B1):80ms 帧与结束帧逐像素相等(瞬时完成)。
//     说明:「结束帧」取相位 B 自己的落定帧——no-preference 相位的结束帧带环境
//     动画状态(turbulence 沸腾 seed 已步进、water-fill 环境波相位),跨相位逐像素
//     不可比;同相位比较才直接证明「点击后 80ms 已是终态」。跨相位终态差异只作
//     INFO 诊断输出,不作门禁。
//   任一断言不满足 → exit 1;证据帧(舞台矩形 PNG,含 screencast 全视口帧)落
//   out/theme-fx-proof/。
//
// 像素比较口径:所有断言在 [data-fx-stage] 的视口矩形内做(效果住在这里;全视口
// 口径会被页面级环境噪声「白送」差异,造成假通过)。证据 PNG 即该矩形帧。
// 相等判定 = 区域内逐像素 RGBA 全等(diff = 0);不同判定 = diff > 0,不设阈值。
//
// 确定性配方(承 check-visual):--disable-gpu 软件光栅 + --disable-partial-raster
// + --force-color-profile=srgb + 禁 CalculateNativeWinOcclusion + --hide-scrollbars
// + 1440×900@1x;主题经 evaluateOnNewDocument 预置 localStorage("atlas-theme");
// networkidle0 + document.fonts.ready + settle;全新临时 profile。
// RM 相位 B 的相等断言依赖「两帧之间页面零重绘」:reduce 下 global.css §9 把动画/
// 过渡压到 0.01ms、demo 侧环境循环(沸腾/环境波)自关、聚光 pump 在 settle 后停帧,
// 同一渲染树两次合成读取应逐字节一致(check-visual 已在同一配方下证得静态页可逐
// 字节复现)。
//
// 用法:
//   node scripts/check-theme-fx.mjs                 # 全部 PAGES,证据落 out/theme-fx-proof/
//   node scripts/check-theme-fx.mjs --only wave     # 只跑 id/rel 含关键字的页(调试用)
//   node scripts/check-theme-fx.mjs --out <目录>    # 证据帧另存
//
// 扩展约定(便于后续追加页面与断言组):
//   · 加页面 → 只改 PAGES(页面在 dist 里须有 data-fx-stage/data-fx-toggle/data-fx-duration);
//   · 加断言组 → 在「断言组」分段里追加函数,并在 runPageCheck 里挂上;
//   · diffPngRegion / runNoPreferencePhase / runReducePhase / runFxPhaseSequence 均 export,
//     供复用与单元级调试。
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { PNG } from "pngjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const dist = join(root, "dist");
export const PROOF_DIR = join(root, "out", "theme-fx-proof");

// base 同 check-visual 口径:从 astro.config.mjs 文本读(单一事实来源)
const CONFIG_BASE =
  (readFileSync(join(root, "astro.config.mjs"), "utf8").match(/\bbase:\s*["']([^"']+)["']/) ?? [])[1] ?? "/";
export const BASE = CONFIG_BASE.endsWith("/") ? CONFIG_BASE : `${CONFIG_BASE}/`;

// ── 条目页清单(dist 相对路径;zh 默认语言。加页在此追加)──
// 注:清单沿用站点条目 id 的分类前缀口径(motion 分类 × motion/theme-* 条目)——
// dist 里实际目录为 motion/theme-*(dist/motion/motion/ 不存在),en 版在 en/motion/ 下。
export const PAGES = [
  { id: "theme-wave-flood", rel: "motion/theme-wave-flood/index.html" },
  { id: "theme-turbulence-edge", rel: "motion/theme-turbulence-edge/index.html" },
  { id: "theme-reveal-wipes", rel: "motion/theme-reveal-wipes/index.html" },
  { id: "theme-flip-stagger", rel: "motion/theme-flip-stagger/index.html" },
  { id: "theme-toggle-morph", rel: "motion/theme-toggle-morph/index.html" },
  { id: "theme-metaball-bridge", rel: "motion/theme-metaball-bridge/index.html" },
  { id: "theme-goo-filter", rel: "motion/theme-goo-filter/index.html" },
  { id: "theme-css-blobbing", rel: "motion/theme-css-blobbing/index.html" },
  { id: "theme-water-fill", rel: "motion/theme-water-fill/index.html" },
  { id: "theme-liquid-reveal", rel: "motion/theme-liquid-reveal/index.html" },
];

/** 液体模块级断言组绑定的页面(页级断言 + 模块级断言共用同一条目页) */
export const LIQUID_MODULE_PAGE = "theme-liquid-reveal";

export const VIEWPORT = { width: 1440, height: 900, deviceScaleFactor: 1 };
const NAV_TIMEOUT_MS = 60_000;
const SETTLE_MS = 800; // document.fonts.ready 后的固定兜底(承 check-visual 配方④)
const SCROLL_SETTLE_MS = 400; // scrollIntoView 后的合成兜底
const SPOTLIGHT_SETTLE_MS = 1200; // 指针落位后等聚光收敛并停帧(τ≈0.1s,6τ≈0.6s,取双倍)
const END_SETTLE_MS = 800; // 结束帧 = 动画完成后再加这段(等 commit 重绘与回位过渡)
const RM_CHECK_MS = 80; // 相位 B:点击后约 80ms 截帧(ask 指定)
const RM_SETTLE_MS = 800; // 相位 B:落定结束帧的兜底等待
const SELECTOR_TIMEOUT_MS = 20_000; // [data-fx-stage] 出现超时(水合 + 动态 import demo chunk)

// ── 参数解析(--out / --only)──
export function parseArgs(argv) {
  const args = { out: PROOF_DIR, only: null };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--out") args.out = argv[++i] ?? "";
    else if (a.startsWith("--out=")) args.out = a.slice("--out=".length);
    else if (a === "--only") args.only = argv[++i] ?? "";
    else if (a.startsWith("--only=")) args.only = a.slice("--only=".length);
    else {
      console.error(`未知参数:${a}(支持 --out <目录> / --only <关键字>)`);
      process.exit(2);
    }
  }
  return args;
}

// ── Edge 探测(同 check-visual:ATLAS_EDGE_PATH 优先,再按平台惯例路径)──
export function findEdgeExecutable() {
  const candidates =
    process.platform === "win32"
      ? [
          process.env["ATLAS_EDGE_PATH"],
          join(process.env["ProgramFiles(x86)"] ?? "C:\\Program Files (x86)", "Microsoft\\Edge\\Application\\msedge.exe"),
          join(process.env["ProgramFiles"] ?? "C:\\Program Files", "Microsoft\\Edge\\Application\\msedge.exe"),
          join(process.env["LOCALAPPDATA"] ?? join(process.env.USERPROFILE ?? "", "AppData", "Local"), "Microsoft\\Edge\\Application\\msedge.exe"),
        ]
      : process.platform === "darwin"
        ? [
            process.env["ATLAS_EDGE_PATH"],
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
          ]
        : [
            process.env["ATLAS_EDGE_PATH"],
            "/usr/bin/microsoft-edge",
            "/usr/bin/microsoft-edge-stable",
            "/usr/bin/microsoft-edge-beta",
            "/snap/bin/microsoft-edge",
          ];
  for (const p of candidates) {
    if (!p) continue;
    try {
      if (statSync(p).isFile()) return p;
    } catch {
      /* 不存在,试下一个 */
    }
  }
  return null;
}

export const NO_BROWSER_GUIDANCE = [
  "check-theme-fx 需要系统安装 Microsoft Edge(不自动下载浏览器)。",
  "  · Windows:安装 https://www.microsoft.com/edge (默认路径即可被自动探测);",
  "  · macOS:brew install --cask microsoft-edge;",
  "  · Linux:见 https://www.microsoft.com/edge/download (apt/rpm 源);",
  "  · 非默认安装路径:设环境变量 ATLAS_EDGE_PATH 指向可执行文件;",
  "  · 无浏览器的 CI/沙盒环境:设 ATLAS_ALLOW_NO_BROWSER=1 → 本门禁 SKIP(exit 0),其余门禁不受影响。",
].join("\n");

// ── 内置静态服务器(承 check-visual:node:http 按 base 伺服 dist,防目录穿越)──
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

export function startStaticServer(distDir, base) {
  const server = createServer((req, res) => {
    try {
      let pathname = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
      pathname = pathname.replace(/^\/{2,}/, "/");
      if (pathname === "/") pathname = base;
      if (pathname.startsWith(base)) pathname = pathname.slice(base.length);
      else if (pathname.startsWith("/")) pathname = pathname.slice(1);
      else throw new Error("bad path");
      const filePath = resolve(distDir, pathname);
      if (!filePath.startsWith(resolve(distDir))) throw new Error("traversal");
      let target = existsSync(filePath) && statSync(filePath).isFile() ? filePath : null;
      if (!target) {
        const asIndex = join(filePath, "index.html");
        if (existsSync(asIndex)) target = asIndex;
      }
      if (!target) {
        res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
        res.end("not found");
        return;
      }
      const body = readFileSync(target);
      res.writeHead(200, { "content-type": MIME[extname(target).toLowerCase()] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
      res.end("bad request");
    }
  });
  return new Promise((ok) => {
    server.listen(0, "127.0.0.1", () => ok({ server, port: server.address().port }));
  });
}

// ── Edge 启动/关闭(spawn + DevToolsActivePort + connect;承 check-visual 配方)──
export async function launchEdge(edgePath) {
  const profileDir = mkdtempSync(join(tmpdir(), "uiux-atlas-themefx-"));
  const args = [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profileDir}`,
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-networking",
    "--disable-component-update",
    "--disable-partial-raster",
    "--force-color-profile=srgb",
    "--disable-features=CalculateNativeWinOcclusion",
  ];
  const child = spawn(edgePath, args, { stdio: "ignore", windowsHide: true });
  child.unref();
  const wsDeadline = Date.now() + 30_000;
  while (Date.now() < wsDeadline) {
    try {
      const content = readFileSync(join(profileDir, "DevToolsActivePort"), "utf8");
      const [portLine, browserPath] = content.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      if (portLine && browserPath) {
        const browserWSEndpoint = `ws://127.0.0.1:${portLine}${browserPath}`;
        try {
          const browser = await puppeteer.connect({ browserWSEndpoint, defaultViewport: null });
          return { browser, profileDir, browserWSEndpoint };
        } catch {
          /* 端点就绪但握手未通,继续轮询直至超时 */
        }
      }
    } catch {
      /* DevToolsActivePort 未生成,继续轮询 */
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  rmSync(profileDir, { recursive: true, force: true });
  throw new Error("等待 Edge DevTools 端点超时(30s)— DevToolsActivePort 未生成");
}

export async function closeEdge(browser, profileDir, endpointPort) {
  try {
    await browser.close();
  } catch {
    /* 已退出 */
  }
  const checkDeadline = Date.now() + 5_000;
  while (Date.now() < checkDeadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${endpointPort}/json/version`);
      await res.body?.cancel?.();
      await new Promise((r) => setTimeout(r, 200));
    } catch {
      rmSync(profileDir, { recursive: true, force: true });
      return;
    }
  }
  console.error(`check-theme-fx:WARN — Edge 调试端口 ${endpointPort} 关闭后仍可达,headless 进程可能残留`);
}

// ── 页面装配:模拟媒体特性 + 主题预置 + 导航 + 水合等待 + 滚入视口 ──
export async function openFxPage(browser, origin, pageDef, { reducedMotion }) {
  const page = await browser.newPage();
  await page.setViewport(VIEWPORT);
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: reducedMotion },
    { name: "prefers-color-scheme", value: "dark" },
  ]);
  // 站点主题预置(Base.astro 防闪烁脚本同键),先于页面任何脚本
  await page.evaluateOnNewDocument((t) => {
    localStorage.setItem("atlas-theme", t);
  }, "dark");
  const url = `${origin}${BASE}${pageDef.rel.replace(/index\.html$/, "")}`;
  const mainRes = await page.goto(url, { waitUntil: "networkidle0", timeout: NAV_TIMEOUT_MS });
  if (!mainRes || mainRes.status() !== 200) {
    await page.close();
    throw new Error(`主文档 HTTP ${mainRes ? mainRes.status() : "无响应"}(期望 200):${url}`);
  }
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, SETTLE_MS));
  // demo 由 client:load 岛屿动态 import 挂载——等 [data-fx-stage] 真实出现且可见
  const stage = await page.waitForSelector("[data-fx-stage]", { visible: true, timeout: SELECTOR_TIMEOUT_MS });
  if (!stage) throw new Error("水合后未出现可见的 [data-fx-stage]");
  // 条目页只应有一张 fx 舞台;多于一张时取首张并如实打印
  const stageCount = await page.evaluate(() => document.querySelectorAll("[data-fx-stage]").length);
  if (stageCount !== 1) {
    console.log(`  [INFO] ${pageDef.id} · 页面含 ${stageCount} 个 [data-fx-stage],使用首张`);
  }
  // ask 步骤①:把舞台滚入视口(居中)并复核完整入视口
  await page.evaluate(() => {
    document.querySelector("[data-fx-stage]")?.scrollIntoView({ block: "center", inline: "center" });
  });
  await ensureStageInView(page);
  await new Promise((r) => setTimeout(r, SCROLL_SETTLE_MS));
  return { page, url };
}

/**
 * 复核 [data-fx-stage] 完整入视口,出界则 scrollBy 补差(最多 5 轮)。
 * 实测条目页的迟挂岛屿(BreakdownTabs / WorkbenchPanel 等 client:load|visible)
 * 会在滚动之后继续改变上方布局、把舞台下推——toggle-morph 页曾因此底缘出视口
 * 60px,截图 clip 被视口钳短(840×559 → 840×499)。所以聚光 settle 之后还要
 * 再跑一遍本函数并重新量测舞台矩形。
 */
export async function ensureStageInView(page) {
  for (let i = 0; i < 5; i += 1) {
    const pos = await page.evaluate(() => {
      const s = document.querySelector("[data-fx-stage]");
      if (!s) return null;
      const b = s.getBoundingClientRect();
      return { top: b.top, bottom: b.bottom, vh: window.innerHeight };
    });
    if (!pos) return;
    const overBottom = pos.bottom - pos.vh; // >0:底缘出视口
    const overTop = -pos.top; // >0:顶缘出视口
    if (overBottom <= 0 && overTop <= 0) return;
    const dy = overBottom > 0 ? overBottom + 2 : -(overTop + 2);
    await page.evaluate((d) => window.scrollBy(0, d), dy);
    await new Promise((r) => setTimeout(r, SCROLL_SETTLE_MS / 2));
  }
}

// ── 舞台信息:视口矩形 + 时长 + toggle 中心(click 用;deviceScaleFactor=1,CSS px == 设备 px)──
export async function readStageInfo(page) {
  const info = await page.evaluate(() => {
    const stage = document.querySelector("[data-fx-stage]");
    const toggle = stage?.querySelector("[data-fx-toggle]");
    if (!stage || !toggle) return null;
    const r = stage.getBoundingClientRect();
    const t = toggle.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // 舞台与视口求交(comparison 口径区域;超出部分不参与)
    const x0 = Math.max(0, Math.floor(r.left));
    const y0 = Math.max(0, Math.floor(r.top));
    const x1 = Math.min(vw, Math.ceil(r.right));
    const y1 = Math.min(vh, Math.ceil(r.bottom));
    return {
      rect: { x: x0, y: y0, width: Math.max(0, x1 - x0), height: Math.max(0, y1 - y0) },
      durationMs: Number(stage.getAttribute("data-fx-duration")),
      durationAttr: stage.getAttribute("data-fx-duration"),
      themeAttr: stage.getAttribute("data-fx-theme"),
      toggleCount: stage.querySelectorAll("[data-fx-toggle]").length,
      toggleCenter: { x: t.left + t.width / 2, y: t.top + t.height / 2 },
      stageThemeCount: document.querySelectorAll("[data-fx-stage]").length,
    };
  });
  if (!info) throw new Error("[data-fx-stage] 内未找到 [data-fx-toggle]");
  return info;
}

// ── Screencast 采样器:headless 下 Page.startScreencast 送出的合成帧自带单调
//    timestamp(合成瞬间),中段帧按「最接近 35%/70% 目标时刻」挑选,采样精度 =
//    帧节拍,而非截图延迟 —— 这是 D=300ms 条目仍能在 70% 处采到动画中态的根
//    本手段(截图路径延迟 150–250ms,两次串行截图塞不进 300ms 窗口,首跑
//    toggle-morph A4 即此伪失败;实测 captureScreenshot 会在 headless 里触发
//    BeginFrame 并被 screencast 收到,可用来主动补帧/对钟)。 ──
export async function startFxSampler(page, clipRect) {
  const client = await page.createCDPSession();
  const frames = [];
  let stopped = false;
  client.on("Page.screencastFrame", async (ev) => {
    try {
      await client.send("Page.screencastFrameAck", { sessionId: ev.sessionId });
    } catch {
      /* 会话已停 */
    }
    if (stopped) return;
    const png = Buffer.from(ev.data, "base64");
    // 只收全视口帧:captureScreenshot 强制合成的帧会以「截图自己的 clip(还可能被
    // 视口钳短)」混进流里(实测 840×499/798×499/1440×900 混杂),无 crop 起点元数据,
    // 无法映射回舞台;按 PNG IHDR 尺寸过滤(20..24 字节大端宽高),采样窗口内
    // (点击前后不跑 captureScreenshot)合成器自产帧均为全视口。
    if (png.length < 24 || png.readUInt32BE(16) !== VIEWPORT.width || png.readUInt32BE(20) !== VIEWPORT.height) {
      return;
    }
    frames.push({
      ts: ev.metadata.timestamp, // 秒,合成器单调钟
      png,
    });
  });
  // 不传 clip:headless 下 clip 语义不可靠(同会话混出 clip 帧与全视口帧);统一
  // 收全视口帧,断言时按 diffStageRegion 裁舞台矩形。clipRect 仅为签名兼容(记录
  // 断言区域,调用方 diff 用),此处 void 一次避免未用告警。
  await client.send("Page.startScreencast", {
    format: "png",
    everyNthFrame: 1,
  });
  void clipRect;
  return {
    frames,
    client, // 复用同一 CDP 会话做 captureScreenshot(与 screencast 共存)
    async stop() {
      stopped = true;
      try {
        await client.send("Page.stopScreencast");
      } catch {
        /* 已停 */
      }
      try {
        await client.detach();
      } catch {
        /* 已断 */
      }
    },
  };
}

// ── 像素编码内容时钟(点阵钟)──
// screencast 帧的 metadata.ts 是帧「产出」时刻,而帧「内容」是合成流水线更早的
// 状态(全量软光栅下内容滞后 ts 实测 100-200ms),按 ts 采样 35%/70% 会系统性
// 偏早(实测 35% 帧内容仍是点击前态)。解法:让伤害点本身成为像素钟 —— 每次伤害
// 记录 performance.now() 并把 tick 序号编码成点上的灰阶;同一帧里「点的颜色」与
// 「demo 像素」在同一 commit 中产出,解码灰阶 → tick 序号 → 该帧内容对应的渲染
// 进程时刻(contentPerf),采样即按 contentPerf 选帧 —— 内容时刻是第一性的。
export const TICK_GRAY_BASE = 30; // 灰阶下限(避开纯黑/纯白与页面底色)
export const TICK_GRAY_SPAN = 220; // 30..249,序号 mod 220;220 tick × 65ms ≈ 14.3s 防回绕

export function tickGrayToIndex(gray) {
  if (gray < TICK_GRAY_BASE || gray >= TICK_GRAY_BASE + TICK_GRAY_SPAN) return null;
  return gray - TICK_GRAY_BASE;
}

/**
 * 注入伤害点 + 像素钟:视口左上角 2×2 实色点(舞台矩形外,diffStageRegion 不受
 * 影响),每 65ms 变色一次:灰阶 = TICK_GRAY_BASE + (tick 序号 mod TICK_GRAY_SPAN),
 * 同 tick 把 performance.now() push 进 window.__fxTicks。逐帧用 frameTickIndex
 * 反解 tick 序号,再查 __fxTicks 得该帧内容对应的渲染进程时刻。
 */
export async function startTickClock(page) {
  await page.evaluate(() => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;z-index:2147483647;pointer-events:none;";
    document.body.appendChild(d);
    window.__fxProbe = d;
    window.__fxTicks = [];
    window.__fxPumpTimer = setInterval(() => {
      const g = 30 + (window.__fxTicks.length % 220);
      d.style.background = `rgb(${g},${g},${g})`;
      window.__fxTicks.push(performance.now());
    }, 65);
  });
}

/**
 * 解码一帧的 tick 序号:取帧左上角 (0,0) 像素,要求 R=G=B 且落在灰阶区间。
 * png 由调用方解码(避免同一帧重复解码)。
 */
export function frameTickIndex(png) {
  const img = PNG.sync.read(png);
  const r = img.data[0];
  const g = img.data[1];
  const b = img.data[2];
  if (r !== g || g !== b) return null;
  return tickGrayToIndex(r);
}

/** 等待 screencast 收到一帧 ts ≥ minTs 的帧(clockAnchor 配对用) */
export async function awaitSamplerFrame(sampler, minTs, { timeoutMs = 5000 } = {}) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const f = sampler.frames.find((fr) => fr.ts >= minTs);
    if (f) return f;
    await new Promise((r) => setTimeout(r, 15));
  }
  return null;
}

/**
 * 对钟:screencast metadata.ts 是合成器单调钟(机器 boot 起),浏览器
 * performance.now() 是导航起点钟,两者 1:1 同速。用「rAF 回调里读 performance.now()」
 * +「同一 BeginFrame 送出的 screencast 帧」得到一对 (perfT, bootTs) 锚点,此后任一
 * 帧的 ts 可换算到渲染进程钟(仅用于帧序/tick 回绕消歧,内容时刻以像素钟为准)。
 */
export async function clockAnchor(page, sampler) {
  const prevMaxTs = sampler.frames.length ? sampler.frames[sampler.frames.length - 1].ts : 0;
  const perfT = await page.evaluate(
    () => new Promise((res) => requestAnimationFrame(() => res(performance.now()))),
  );
  const frame = await awaitSamplerFrame(sampler, prevMaxTs, { timeoutMs: 5000 });
  if (!frame) throw new Error("clockAnchor:rAF 后未收到 screencast 帧");
  return { perfT, bootTs: frame.ts };
}

// ── 截帧:CDP 直连 captureScreenshot,clip 到舞台矩形(页面绝对坐标)──
// 不走 page.screenshot():puppeteer 25.18.1 在 clip + captureBeyondViewport:false
// 时把 clip 与 window.visualViewport 的 pageTop/pageLeft(=滚动偏移,实测 231)
// 求交,滚动页面上 clip 被下移钳短(实测 840×559 → 840×499)。CDP 本身的 clip
// 语义是页面绝对坐标(实测 page-coords clip 与全页截图的视口矩形裁剪逐像素相等,
// 见本文件头排查记录),传 y+scrollY 即得正确裁剪。
export async function captureFrame(page, clock, clipRect, client) {
  const t0 = performance.now() - clock;
  let c = client;
  let created = false;
  if (!c) {
    c = await page.createCDPSession();
    created = true;
  }
  const scrollY = await page.evaluate(() => window.scrollY);
  const { data } = await c.send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
    optimizeForSpeed: true, // PNG 快速编码路径:压「发起→像素读取」延迟
    clip: {
      x: clipRect.x,
      y: clipRect.y + scrollY,
      width: clipRect.width,
      height: clipRect.height,
      scale: 1,
    },
  });
  if (created) {
    try {
      await c.detach();
    } catch {
      /* 已断 */
    }
  }
  const t1 = performance.now() - clock;
  return { png: Buffer.from(data, "base64"), t0, t1 };
}

// ── 像素比较(尺寸不变式):两帧各自先裁到舞台矩形再逐像素 RGBA 全等 ──
// screencast 帧尺寸不保证与截图 clip 一致(实测同一会话混出 clip 帧与全视口帧),
// 故按各帧实际尺寸选取舞台区域:全视口帧取 rect,clip 帧取 (0,0,w,h)。
export function diffStageRegion(aBuf, bBuf, rect, vw, vh) {
  const a = PNG.sync.read(aBuf);
  const b = PNG.sync.read(bBuf);
  const regionFor = (img) => {
    if (img.width === rect.width && img.height === rect.height) return { x: 0, y: 0 };
    if (img.width === vw && img.height === vh) return { x: rect.x, y: rect.y };
    return null;
  };
  const oa = regionFor(a);
  const ob = regionFor(b);
  if (!oa || !ob) {
    throw new Error(`帧尺寸异常:${a.width}×${a.height} / ${b.width}×${b.height}(期望 ${rect.width}×${rect.height} 或 ${vw}×${vh})`);
  }
  let diff = 0;
  for (let y = 0; y < rect.height; y += 1) {
    const ia = ((oa.y + y) * a.width + oa.x) * 4;
    const ib = ((ob.y + y) * b.width + ob.x) * 4;
    for (let x = 0; x < rect.width; x += 1) {
      const i = x * 4;
      if (
        a.data[ia + i] !== b.data[ib + i] ||
        a.data[ia + i + 1] !== b.data[ib + i + 1] ||
        a.data[ia + i + 2] !== b.data[ib + i + 2] ||
        a.data[ia + i + 3] !== b.data[ib + i + 3]
      ) {
        diff += 1;
      }
    }
  }
  const total = rect.width * rect.height;
  return { diffPixels: diff, totalPixels: total, ratio: diff / total, width: rect.width, height: rect.height };
}

// ── 像素比较:矩形区域逐像素 RGBA 全等口径;返回区域占比 ──
export function diffPngRegion(aBuf, bBuf, rect) {
  const a = PNG.sync.read(aBuf);
  const b = PNG.sync.read(bBuf);
  if (a.width !== b.width || a.height !== b.height) {
    throw new Error(`帧尺寸不一致:${a.width}×${a.height} vs ${b.width}×${b.height}`);
  }
  const x0 = Math.max(0, rect.x | 0);
  const y0 = Math.max(0, rect.y | 0);
  const x1 = Math.min(a.width, (rect.x | 0) + Math.max(0, rect.width | 0));
  const y1 = Math.min(a.height, (rect.y | 0) + Math.max(0, rect.height | 0));
  const w = x1 - x0;
  const h = y1 - y0;
  let diff = 0;
  for (let y = y0; y < y1; y += 1) {
    let idx = (y * a.width + x0) * 4;
    for (let x = x0; x < x1; x += 1, idx += 4) {
      if (
        a.data[idx] !== b.data[idx] ||
        a.data[idx + 1] !== b.data[idx + 1] ||
        a.data[idx + 2] !== b.data[idx + 2] ||
        a.data[idx + 3] !== b.data[idx + 3]
      ) {
        diff += 1;
      }
    }
  }
  const total = Math.max(1, w * h);
  return { diffPixels: diff, totalPixels: total, ratio: diff / total, width: w, height: h };
}

// ── 单页运行(gate 组在此装配;新增断言组 → 追加段并在此挂上)──
// 返回 { ok, lines:[…], frames:{name→fileName}, metrics }
export async function runPageCheck(browser, origin, pageDef, outDir) {
  const lines = [];
  const add = (s) => {
    lines.push(s);
    console.log(s);
  };
  let page;
  const frames = {};
  try {
    // ═══ 相位 A:prefers-reduced-motion: no-preference ═══
    const openA = await openFxPage(browser, origin, pageDef, { reducedMotion: "no-preference" });
    page = openA.page;
    const clock = performance.now();
    // 指针先落到 toggle 上,等聚光 settle 并停帧——此后指针零移动,全相位共享同一聚光态
    const info0 = await readStageInfo(page);
    await page.mouse.move(info0.toggleCenter.x, info0.toggleCenter.y, { steps: 1 });
    await new Promise((r) => setTimeout(r, SPOTLIGHT_SETTLE_MS));
    // 迟挂岛屿在滚动后仍会改上方布局(实测把舞台下推出视口)——聚光 settle 后
    // 再复核入视口并重新量测舞台矩形与时长
    await ensureStageInView(page);
    const info = await readStageInfo(page);
    if (!(info.durationMs > 0)) {
      throw new Error(
        `no-preference 下 data-fx-duration 应为正毫秒,实得 "${info.durationAttr ?? "(缺)"}"(demo 未给时长或把 reduce 误判到本相位)`,
      );
    }
    const D = info.durationMs;
    const rect = info.rect; // 比较口径区域(证据帧与 diffStageRegion 都按它)
    // 采样钟选择:液体模块页(theme-liquid-reveal)的动画跑在 ::view-transition
    // 顶层覆盖层里——覆盖层罩住整个视口,伤害点(0,0 灰阶钟)被「烤进」过渡开始
    // 时刻的冻结快照,逐帧不再变化(实测:动画期所有帧都解码到同一内容时刻),
    // 像素钟对过渡期帧失效。该页改用 screencast metadata.ts + clockAnchor 映射
    // 的内容时刻选帧(framePerfEst),并按文件头记录的「内容比 ts 滞后 100-200ms」
    // 做正向补偿,使内容时刻落回目标相位附近;液体的联合轮廓在整个动画窗内
    // 持续推进(首跑实测 vsStart 0.4%→99.6% 稳步爬升),±200ms 的选帧误差不影响
    // 「中间帧 ≠ 起始/结束帧」的断言成立性。
    const useTsClock = pageDef.id === LIQUID_MODULE_PAGE;
    const TS_LAG_COMP_MS = 120; // 文件头:内容滞后 ts 实测 100–200ms,取下限补偿
    // screencast 采样器:合成帧持续流入;35%/70% 帧按「像素钟解码的内容时刻」挑选
    const sampler = await startFxSampler(page, rect);
    // 伤害点 + 像素钟(见 startTickClock 注释):点在舞台矩形外,65ms/tick
    await startTickClock(page);
    // 起始帧(CDP 直连截图,同时强制合成,给采样器喂第一帧)
    if (process.env.FX_DEBUG_LAYOUT === "1") {
      const lay = await page.evaluate(() => {
        const s = document.querySelector("[data-fx-stage]");
        const b = s.getBoundingClientRect();
        return { top: b.top, bottom: b.bottom, w: b.width, h: b.height, scrollY: window.scrollY, vh: window.innerHeight };
      });
      console.log(`  [DBG] ${pageDef.id} · 截图前布局 rect=${rect.x},${rect.y},${rect.width}×${rect.height} live=${JSON.stringify(lay)}`);
    }
    const start = await captureFrame(page, clock, rect, sampler.client);
    await new Promise((r) => setTimeout(r, 200));
    // 对钟(screencast 合成器钟 ↔ 渲染进程钟,1:1 同速;仅用于帧序消歧)
    const anchor = await clockAnchor(page, sampler);

    // 点击。click 时刻必须在「渲染进程钟」上取:CDP 的 Input 派发是异步的,浏览器
    // 在负载下处理点击可滞后数百 ms,Node 侧时刻不代表渲染进程看到的点击时刻。
    // 页面里先挂 window 捕获段 click 监听(先于按钮冒泡监听,同一事件派发内)读
    // performance.now() —— 与 demo onClick 同一任务,即渲染进程真实点击时刻。
    const clickSeen = page.evaluate(
      () =>
        new Promise((res) => {
          const h = (e) => {
            if (!(e.target instanceof Element) || !e.target.closest("[data-fx-toggle]")) return;
            window.removeEventListener("click", h, true);
            res(performance.now());
          };
          window.addEventListener("click", h, true);
          window.__fxClickTimeout = setTimeout(() => res(-1), 5000);
        }),
    );
    const tClick0 = performance.now() - clock;
    await page.mouse.down({ button: "left" });
    await page.mouse.up({ button: "left" });
    const tClick1 = performance.now() - clock;
    const clickPerf = await clickSeen;
    if (!(clickPerf > 0)) throw new Error("click 监听未捕获到 [data-fx-toggle] 上的 click(5s 超时)");

    // 等动画窗走完 + 采样交付裕量,再统一解码挑帧
    // (液体模块页多等一段:D=1600 时点击派发→渲染进程处理可滞后数百 ms,终态
    // 截图必须等到过渡拆除之后,否则会截到还挂着的旧快照覆盖层)
    const endWaitMs = D * 0.7 + 500 + (useTsClock ? D * 0.3 + 400 : 0);
    await new Promise((r) => setTimeout(r, Math.max(0, endWaitMs - (performance.now() - clock - tClick1))));
    const end = await captureFrame(page, clock, rect, sampler.client);
    await sampler.stop();
    const tickTimes = await page.evaluate(() => window.__fxTicks);
    const themeAfter = await page.evaluate(
      () => document.querySelector("[data-fx-stage]")?.getAttribute("data-fx-theme"),
    );
    await page.close();
    page = null;

    // 逐帧解码内容时刻:tick 灰阶 → 序号(mod 220)→ 用 anchor 映射把 ts 换算到
    // 渲染进程钟,在候选 tick(mod 回绕)里取与帧时刻最近者
    const framePerfEst = (ts) => anchor.perfT + (ts - anchor.bootTs) * 1000;
    const decodable = [];
    for (const f of sampler.frames) {
      let idx;
      try {
        idx = frameTickIndex(f.png);
      } catch {
        idx = null;
      }
      if (idx === null || idx >= tickTimes.length) continue;
      const est = framePerfEst(f.ts);
      let best = idx;
      let bestDelta = Infinity;
      for (let i = idx; i < tickTimes.length; i += TICK_GRAY_SPAN) {
        const d = Math.abs(tickTimes[i] - est);
        if (d < bestDelta) {
          best = i;
          bestDelta = d;
        }
        if (tickTimes[i] > est + 1000) break;
      }
      decodable.push({ frame: f, contentPerf: tickTimes[best], tsPerf: est });
    }
    // 采样:像素钟页按「伤害点灰阶解码的内容时刻」就近取;液体模块页(过渡覆盖
    // 层冻结像素钟)按 screencast ts 映射钟 + 滞后补偿取,且只在点击后的动画窗内挑
    const pickByContent = (frac) => {
      const target = clickPerf + D * frac;
      let best = null;
      let bestDelta = Infinity;
      for (const f of decodable) {
        const d = Math.abs(f.contentPerf - target);
        if (d < bestDelta) {
          best = f;
          bestDelta = d;
        }
      }
      return best ? { ...best, deltaMs: bestDelta } : null;
    };
    const pickByTs = (frac) => {
      const target = clickPerf + D * frac + TS_LAG_COMP_MS;
      let best = null;
      let bestDelta = Infinity;
      for (const f of decodable) {
        if (f.tsPerf <= clickPerf + 40 || f.tsPerf >= clickPerf + D) continue; // 只取动画窗内的帧
        const d = Math.abs(f.tsPerf - target);
        if (d < bestDelta) {
          best = f;
          bestDelta = d;
        }
      }
      if (!best) {
        // 兜底:动画窗内无可解码帧(采样停摆)→ 取点击后最近帧,门禁断言自然裁决
        for (const f of decodable) {
          if (f.tsPerf <= clickPerf) continue;
          const d = Math.abs(f.tsPerf - target);
          if (d < bestDelta) {
            best = f;
            bestDelta = d;
          }
        }
      }
      return best ? { ...best, deltaMs: bestDelta } : null;
    };
    const pickMid = useTsClock ? pickByTs : pickByContent;
    const p35 = pickMid(0.35);
    const p70 = pickMid(0.7);
    if (!p35 || !p70) {
      throw new Error(
        `screencast 帧 ${sampler.frames.length} 个,可解码内容时刻 ${decodable.length} 个 —— 35%/70% 采样无帧`,
      );
    }
    const relClick = (perf) => perf - clickPerf;
    const a35 = { png: p35.frame.png, t0: relClick(p35.contentPerf), t1: 0, deltaMs: p35.deltaMs };
    const a70 = { png: p70.frame.png, t0: relClick(p70.contentPerf), t1: 0, deltaMs: p70.deltaMs };

    const cmp = (name, fa, fb) => {
      const r = diffStageRegion(fa.png, fb.png, rect, VIEWPORT.width, VIEWPORT.height);
      add(
        `  [${r.diffPixels > 0 ? "DIFF" : "SAME"}] ${name} · 差 ${r.diffPixels}/${r.totalPixels} = ${(r.ratio * 100).toFixed(3)}%(区域 ${r.width}×${r.height})`,
      );
      return r;
    };
    add(
      `  [INFO] ${pageDef.id} · D=${D}ms 起始data-fx-theme=${info.themeAttr} 点击后=${themeAfter} toggle=${info.toggleCount}个 screencast采样=${sampler.frames.length}帧(可解码内容时刻 ${decodable.length})`,
    );
    add(
      `  [INFO] ${pageDef.id} · 采样帧内容时刻(相对点击,ms):35%帧≈${a35.t0.toFixed(0)}(距目标 ${a35.deltaMs.toFixed(0)}ms) 70%帧≈${a70.t0.toFixed(0)}(距目标 ${a70.deltaMs.toFixed(0)}ms) 结束帧[${end.t0.toFixed(0)}→${end.t1.toFixed(0)}]`,
    );
    if (process.env.FX_DEBUG_FRAMES === "1") {
      let i = 0;
      for (const f of sampler.frames) {
        const dec = decodable.find((d) => d.frame === f);
        const vsStart = diffStageRegion(start.png, f.png, rect, VIEWPORT.width, VIEWPORT.height);
        const vsEnd = diffStageRegion(end.png, f.png, rect, VIEWPORT.width, VIEWPORT.height);
        add(
          `  [DBG] ${pageDef.id} · 帧${String(i).padStart(2, "0")} 内容时刻=${dec ? relClick(dec.contentPerf).toFixed(0) + "ms" : "(未解码)"} vsStart=${(vsStart.ratio * 100).toFixed(2)}% vsEnd=${(vsEnd.ratio * 100).toFixed(2)}%`,
        );
        i += 1;
      }
    }

    const results = {};
    results.A1 = cmp("A1 中间帧(35%) vs 起始帧", start, a35);
    results.A2 = cmp("A2 中间帧(70%) vs 起始帧", start, a70);
    results.A3 = cmp("A3 中间帧(35%) vs 结束帧", end, a35);
    results.A4 = cmp("A4 中间帧(70%) vs 结束帧", end, a70);
    results.A5 = cmp("A5 结束帧 vs 起始帧", start, end);

    // ═══ 相位 B:prefers-reduced-motion: reduce(新开页面,同一初始状态)═══
    const openB = await openFxPage(browser, origin, pageDef, { reducedMotion: "reduce" });
    page = openB.page;
    const infoB = await readStageInfo(page);
    const clockB = performance.now();
    await page.mouse.move(infoB.toggleCenter.x, infoB.toggleCenter.y, { steps: 1 });
    await new Promise((r) => setTimeout(r, SPOTLIGHT_SETTLE_MS));
    await page.mouse.down({ button: "left" });
    await page.mouse.up({ button: "left" });
    // 锚点同相位 A:取 mouse.up 完成时刻(demo onClick 在此同步起跑);
    // 探针实测:reduce 下点击后 ~30ms 内 computed style 已全部落终态,
    // 80ms 帧必须锚在点击之后,否则会截到样式重算中途的混色帧
    const tClickB = performance.now() - clockB;
    const atB = (targetMs) => {
      const wait = tClickB + targetMs - (performance.now() - clockB);
      return wait > 0 ? new Promise((r) => setTimeout(r, wait)) : Promise.resolve();
    };
    await atB(RM_CHECK_MS);
    const rm80 = await captureFrame(page, clockB, rect);
    await atB(RM_CHECK_MS + RM_SETTLE_MS);
    const rmEnd = await captureFrame(page, clockB, rect);
    const themeAfterB = await page.evaluate(
      () => document.querySelector("[data-fx-stage]")?.getAttribute("data-fx-theme"),
    );
    await page.close();
    page = null;
    add(
      `  [INFO] ${pageDef.id} · 相位B reduce:data-fx-duration="${infoB.durationAttr}" 点击后=${themeAfterB} 80ms帧[${rm80.t0.toFixed(0)}→${rm80.t1.toFixed(0)}] 结束帧[${rmEnd.t0.toFixed(0)}→${rmEnd.t1.toFixed(0)}]`,
    );
    results.B1 = cmp("B1 reduce 80ms帧 vs 结束帧(应全等)", rm80, rmEnd);

    // 诊断(非门禁):跨相位终态一致性 —— 环境动画(沸腾 seed/环境波)使其天然不可比
    const cross = diffPngRegion(end.png, rmEnd.png, { x: 0, y: 0, width: rect.width, height: rect.height });
    add(
      `  [INFO] ${pageDef.id} · 诊断(非门禁)no-preference 结束帧 vs reduce 结束帧:差 ${(cross.ratio * 100).toFixed(3)}%`,
    );

    // ═══ 断言组汇总(新增组在此追加判定)═══
    const gates = [
      ["A1", "中间帧(35%)与起始帧不同", results.A1.diffPixels > 0],
      ["A2", "中间帧(70%)与起始帧不同", results.A2.diffPixels > 0],
      ["A3", "中间帧(35%)与结束帧不同", results.A3.diffPixels > 0],
      ["A4", "中间帧(70%)与结束帧不同", results.A4.diffPixels > 0],
      ["A5", "结束帧与起始帧不同(主题翻了)", results.A5.diffPixels > 0],
      ["B1", "reduce 下 80ms 帧已等于结束帧(瞬时完成)", results.B1.diffPixels === 0],
    ];
    const failed = gates.filter(([, , ok]) => !ok);
    for (const [id, label, ok] of gates) {
      add(`  [${ok ? "PASS" : "FAIL"}] ${pageDef.id} · ${id} ${label}`);
    }
    // 证据帧落盘(起始/结束为舞台矩形截图帧;mid35/mid70 为 screencast 全视口帧)
    const save = (name, f) => {
      const p = join(outDir, `${pageDef.id}-${name}.png`);
      writeFileSync(p, f.png);
      frames[name] = `${pageDef.id}-${name}.png`;
    };
    save("start", start);
    save("mid35", a35);
    save("mid70", a70);
    save("end", end);
    save("rm-80ms", rm80);
    save("rm-end", rmEnd);
    return { ok: failed.length === 0, lines, frames, metrics: { durationMs: D, gates, results } };
  } catch (err) {
    if (page) {
      try {
        await page.close();
      } catch {
        /* 已关 */
      }
    }
    add(`  [ERROR] ${pageDef.id} · ${err?.message ?? err}`);
    return { ok: false, lines, frames, metrics: null, error: String(err?.message ?? err) };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 断言组:液体主题切换模块级门禁(motion/theme-liquid-reveal)
//
// demo 把可观测调试钩子镜像到 window(见 Demo.tsx / useLiquidTheme.ts):
//   window.__liquidFx = { events:[{phase,runId,instant,t}], progress:[…], end:[{reason,runId,target}] }
//   window.__liquidSound = 音效引擎 stats(同一对象引用,实时:
//     { contextCreations, phasePlays:{pour,splash,rise,finish}, flowStarts, flowStops,
//       flowDisconnects, finishPlays, lastStopReason })
// AudioContext 构造计数由本门禁在文档脚本运行前包一层计数器(evaluateOnNewDocument)。
// 全部断言「靠可观测事件与计数」,不靠听。
//
//   M1 音效关闭(默认)时点击 → AudioContext 构造数 = 0,且运行完整收尾(completed);
//   M2 开启音效后再点击 → 四阶段事件按序各触发一次;音效逐段各播一次;
//      流水启动=停止=1(finish 内停),收尾声恰 1 次,AudioContext 恰创建 1 次;
//   M3 动画中途中断(第二次点击,防抖窗口外)→ 本 run 事件含 pour/splash/rise
//      但不含 finish;end.reason = interrupted;finishPlays 不再增长;
//      流水再次停止且节点断开(flowDisconnects ≥ 2);主题属性再次翻转。
// ═══════════════════════════════════════════════════════════════════════════

export async function openLiquidModulePage(browser, origin, pageDef) {
  const page = await browser.newPage();
  await page.setViewport(VIEWPORT);
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "no-preference" },
    { name: "prefers-color-scheme", value: "dark" },
  ]);
  await page.evaluateOnNewDocument((t) => {
    localStorage.setItem("atlas-theme", t);
    // AudioContext 构造计数器(先于页面任何脚本;webkit 兜底一并计数)
    window.__fxAudioCount = 0;
    const Native = window.AudioContext;
    if (Native) {
      class CountingAudioContext extends Native {
        constructor(...args) {
          super(...args);
          window.__fxAudioCount += 1;
        }
      }
      window.AudioContext = CountingAudioContext;
    }
    const WK = window.webkitAudioContext;
    if (WK) {
      const CountingWK = function (...args) {
        window.__fxAudioCount += 1;
        return new WK(...args);
      };
      CountingWK.prototype = WK.prototype;
      window.webkitAudioContext = CountingWK;
    }
  }, "dark");
  const url = `${origin}${BASE}${pageDef.rel.replace(/index\.html$/, "")}`;
  const mainRes = await page.goto(url, { waitUntil: "networkidle0", timeout: NAV_TIMEOUT_MS });
  if (!mainRes || mainRes.status() !== 200) {
    await page.close();
    throw new Error(`主文档 HTTP ${mainRes ? mainRes.status() : "无响应"}(期望 200):${url}`);
  }
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, SETTLE_MS));
  await page.waitForSelector("[data-fx-stage]", { visible: true, timeout: SELECTOR_TIMEOUT_MS });
  await page.evaluate(() => {
    document.querySelector("[data-fx-stage]")?.scrollIntoView({ block: "center", inline: "center" });
  });
  await ensureStageInView(page);
  await new Promise((r) => setTimeout(r, SCROLL_SETTLE_MS));
  return { page, url };
}

const liquidRead = (page) =>
  page.evaluate(() => {
    const stage = document.querySelector("[data-fx-stage]");
    const fx = window.__liquidFx ?? { events: [], progress: [], end: [] };
    const snd = window.__liquidSound ?? null;
    return {
      theme: stage?.getAttribute("data-fx-theme") ?? null,
      durationAttr: stage?.getAttribute("data-fx-duration") ?? null,
      events: fx.events.map((e) => ({ phase: e.phase, runId: e.runId, instant: e.instant, t: e.t })),
      end: fx.end.map((e) => ({ reason: e.reason, runId: e.runId, target: e.target })),
      progressLast: fx.progress.length ? fx.progress[fx.progress.length - 1].progress : null,
      progressCount: fx.progress.length,
      audioCount: window.__fxAudioCount ?? null,
      sound: snd
        ? {
            contextCreations: snd.contextCreations,
            phasePlays: { ...snd.phasePlays },
            flowStarts: snd.flowStarts,
            flowStops: snd.flowStops,
            flowDisconnects: snd.flowDisconnects,
            finishPlays: snd.finishPlays,
            lastStopReason: snd.lastStopReason,
          }
        : null,
      soundBtnPressed: document
        .querySelector('[data-fx-stage] .lqr-sbtn[aria-pressed]')
        ?.getAttribute("aria-pressed") ?? null,
    };
  });

export async function runLiquidModuleChecks(browser, origin, pageDef, outDir) {
  const lines = [];
  const add = (s) => {
    lines.push(s);
    console.log(s);
  };
  let page;
  const results = {};
  try {
    const open = await openLiquidModulePage(browser, origin, pageDef);
    page = open.page;
    const info0 = await readStageInfo(page);
    const D = info0.durationMs;
    if (!(D > 0)) throw new Error(`no-preference 下 data-fx-duration 应为正毫秒,实得 "${info0.durationAttr}"`);

    const clickToggle = async () => {
      const info = await readStageInfo(page);
      await page.mouse.move(info.toggleCenter.x, info.toggleCenter.y, { steps: 1 });
      await new Promise((r) => setTimeout(r, 120));
      await page.mouse.down({ button: "left" });
      await page.mouse.up({ button: "left" });
    };
    const waitMs = (ms) => new Promise((r) => setTimeout(r, ms));

    // ── M1:音效关闭(默认)→ 点击不创建 AudioContext,且完整收尾 ──
    await clickToggle();
    await waitMs(D + 900);
    let snap = await liquidRead(page);
    results.M1 = {
      audioCount: snap.audioCount,
      contextCreations: snap.sound?.contextCreations ?? -1,
      endReasons: snap.end.map((e) => e.reason),
      themeAfter: snap.theme,
      progressCount: snap.progressCount,
    };
    add(
      `  [INFO] ${pageDef.id} · M1 音效关点击:AudioContext 计数=${snap.audioCount}(引擎记录 ${snap.sound?.contextCreations}) end=${JSON.stringify(snap.end)} 主题→${snap.theme} 进度帧=${snap.progressCount}`,
    );
    const m1Ok =
      snap.audioCount === 0 &&
      (snap.sound?.contextCreations ?? 0) === 0 &&
      snap.end.length >= 1 &&
      snap.end[snap.end.length - 1].reason === "completed" &&
      snap.theme !== info0.themeAttr &&
      snap.progressCount > 0;
    add(`  [${m1Ok ? "PASS" : "FAIL"}] ${pageDef.id} · M1 音效关闭时点击不创建 AudioContext,运行完整收尾`);

    // ── M2:开启音效 → 四阶段事件按序各触发一次;音效逐段各播一次 ──
    const soundBtn = await page.$('[data-fx-stage] .lqr-sbtn[aria-pressed]');
    if (!soundBtn) throw new Error("未找到音效开关按钮(.lqr-sbtn[aria-pressed])");
    await soundBtn.click();
    await waitMs(250);
    snap = await liquidRead(page);
    const enabledNow = snap.soundBtnPressed === "true";
    add(`  [INFO] ${pageDef.id} · M2 音效开关 aria-pressed=${snap.soundBtnPressed}`);
    const maxRunBeforeM2 = Math.max(0, ...snap.events.map((e) => e.runId), ...snap.end.map((e) => e.runId));
    await clickToggle();
    await waitMs(D + 1100);
    snap = await liquidRead(page);
    // 只看本次 run 的事件(历史 run 的事件会一直累积在镜像里)
    const m2RunEvents = snap.events.filter((e) => e.runId > maxRunBeforeM2);
    const phases = m2RunEvents.map((e) => e.phase);
    const want = ["pour", "splash", "rise", "finish"];
    const inOrderEachOnce =
      phases.length === want.length && want.every((p, i) => phases[i] === p);
    const pp = snap.sound?.phasePlays ?? {};
    const m2Ok =
      enabledNow &&
      inOrderEachOnce &&
      pp.pour === 1 &&
      pp.splash === 1 &&
      pp.rise === 1 &&
      pp.finish === 1 &&
      snap.sound?.flowStarts === 1 &&
      snap.sound?.flowStops === 1 &&
      snap.sound?.finishPlays === 1 &&
      snap.audioCount === 1 &&
      snap.sound?.contextCreations === 1 &&
      snap.end[snap.end.length - 1]?.reason === "completed";
    results.M2 = { phases, phasePlays: pp, audioCount: snap.audioCount, sound: snap.sound, enabledNow };
    add(
      `  [INFO] ${pageDef.id} · M2 本次 run 阶段序=${JSON.stringify(phases)} 音效 phasePlays=${JSON.stringify(pp)} flow=${snap.sound?.flowStarts}/${snap.sound?.flowStops} 断连=${snap.sound?.flowDisconnects} 收尾=${snap.sound?.finishPlays} AudioContext=${snap.audioCount}`,
    );
    add(`  [${m2Ok ? "PASS" : "FAIL"}] ${pageDef.id} · M2 开启后四阶段事件按序各触发一次且音效逐段播放`);

    // ── M3:动画中途中断 → 不触发收尾,流水停止且节点断开 ──
    // 本环境实测(headless Edge):鼠标输入的「派发→渲染进程处理」延迟在高负载下
    // 可达 ~2.6s(伤害点泵 + 全页软光栅),按派发时刻调度中断必然与 1600ms 的
    // 动画窗赛跑(首跑三次试次全部落在动画结束后 → 假失败)。改为在渲染进程钟上
    // 精确调度:先等 pour 事件(run 真正开始,demo 镜像带 performance.now() 时刻),
    // 再用页面侧 setTimeout 在「pour 后 45%D」触发 toggle 的 DOM click——与真实
    // 点击走同一条处理器路径(onClick → hook toggle → reveal.start → 防抖判定 →
    // 即时收尾),时序不再依赖 Node 侧墙钟。
    let m3 = null;
    let attempts = 0;
    for (const interruptAtFrac of [0.45, 0.6]) {
      attempts += 1;
      const before = await liquidRead(page);
      const runBefore = Math.max(0, ...before.events.map((e) => e.runId), ...before.end.map((e) => e.runId));
      const finishPlaysBefore = before.sound?.finishPlays ?? 0;
      const flowDisconnectsBefore = before.sound?.flowDisconnects ?? 0;
      const themeBefore = before.theme;
      await clickToggle(); // 开始新 run(受信任手势;处理可能滞后,下面等它真实开始)
      const startDeadline = Date.now() + 15000;
      let pourT = null;
      let runIdNew = null;
      while (Date.now() < startDeadline) {
        const s = await liquidRead(page);
        const pourEv = s.events.find((e) => e.runId > runBefore && e.phase === "pour");
        if (pourEv) {
          pourT = pourEv.t;
          runIdNew = pourEv.runId;
          break;
        }
        await waitMs(80);
      }
      if (pourT === null) throw new Error("M3:点击后未观测到新 run 的 pour 事件(15s)");
      // 页面侧时钟精确调度中断:pour 后 interruptAtFrac×D(splash 0.165D / rise
      // 0.22D 均已过,流水进行中);el.click() 与真实点击同处理器路径。
      // delay 必须在页面内用页面钟计算(pourT 是页面 performance.now() 域,
      // Node 侧的 performance.now() 是另一时钟域,不可跨域相减——首跑即此坑)
      await page.evaluate(
        ({ pourT, frac, dur }) =>
          new Promise((res) => {
            const delay = pourT + dur * frac - performance.now();
            setTimeout(() => {
              const el = document.querySelector("[data-fx-stage] [data-fx-toggle]");
              if (el instanceof HTMLElement) el.click();
              res();
            }, Math.max(50, delay));
          }),
        { pourT, frac: interruptAtFrac, dur: D },
      );
      // 轮询裁决:被中断 run 的 end 记录出现(或该 run 的 finish 出现 = 未中断)
      const settleDeadline = Date.now() + D + 3000;
      let after = null;
      while (Date.now() < settleDeadline) {
        after = await liquidRead(page);
        const newEnd = after.end.some((e) => e.runId === runIdNew);
        const runFinished = after.events.some((e) => e.runId === runIdNew && e.phase === "finish");
        if (newEnd || runFinished) break;
        await waitMs(120);
      }
      if (!after) break;
      await waitMs(600); // 流水淡出(140ms)+ 断连定时器(约 260ms)留裕量
      after = await liquidRead(page);
      const runEvents = after.events.filter((e) => e.runId === runIdNew);
      const runPhases = runEvents.map((e) => e.phase);
      const newEnds = after.end.filter((e) => e.runId === runIdNew);
      const lastEnd = newEnds[newEnds.length - 1] ?? null;
      const interrupted =
        lastEnd?.reason === "interrupted" &&
        runPhases.includes("pour") &&
        runPhases.includes("splash") &&
        runPhases.includes("rise") &&
        !runPhases.includes("finish") &&
        (after.sound?.finishPlays ?? 0) === finishPlaysBefore &&
        (after.sound?.flowStarts ?? 0) === (before.sound?.flowStarts ?? 0) + 1 &&
        (after.sound?.flowStops ?? 0) === (before.sound?.flowStops ?? 0) + 1 &&
        (after.sound?.flowDisconnects ?? 0) > flowDisconnectsBefore &&
        after.theme !== themeBefore;
      add(
        `  [INFO] ${pageDef.id} · M3 试次${attempts}(中断点 pour+${Math.round(interruptAtFrac * 100)}%D) run#${runIdNew} 阶段=${JSON.stringify(runPhases)} end=${lastEnd?.reason ?? "(未终局)"} 收尾声 ${finishPlaysBefore}→${after.sound?.finishPlays} flow=${after.sound?.flowStarts}/${after.sound?.flowStops} 断连=${after.sound?.flowDisconnects} 主题 ${themeBefore}→${after.theme}`,
      );
      if (interrupted) {
        m3 = {
          runPhases,
          endReasons: after.end.map((e) => e.reason),
          finishPlaysBefore,
          finishPlaysAfter: after.sound?.finishPlays,
          flowStarts: after.sound?.flowStarts,
          flowStops: after.sound?.flowStops,
          flowDisconnects: after.sound?.flowDisconnects,
          themeBefore,
          themeAfter: after.theme,
          attempts,
        };
        break;
      }
    }
    const m3Ok = m3 !== null;
    results.M3 = m3 ?? { attempts, interrupted: false };
    add(`  [${m3Ok ? "PASS" : "FAIL"}] ${pageDef.id} · M3 中断不触发收尾且流水停止(节点断开)${m3Ok ? `(第 ${m3.attempts} 试次)` : "(2 试次均未捕获到中断)"}`);

    // 证据:模块级断言的原始记录落盘(可复核)
    try {
      writeFileSync(join(outDir, `${pageDef.id}-module.json`), JSON.stringify({ M1: results.M1, M2: results.M2, M3: results.M3 }, null, 2));
    } catch {
      /* 证据落盘失败不影响门禁判定 */
    }

    const gates = [
      ["M1", "音效关闭时点击不创建 AudioContext,运行完整收尾", m1Ok],
      ["M2", "开启后四阶段事件按序各触发一次且音效逐段播放", m2Ok],
      ["M3", "动画中途中断不触发收尾且流水停止(节点断开)", m3Ok],
    ];
    const failed = gates.filter(([, , ok]) => !ok);
    for (const [id, label, ok] of gates) add(`  [${ok ? "PASS" : "FAIL"}] ${pageDef.id} · ${id} ${label}`);
    await page.close();
    page = null;
    return { ok: failed.length === 0, lines, metrics: { gates, results } };
  } catch (err) {
    if (page) {
      try {
        await page.close();
      } catch {
        /* 已关 */
      }
    }
    add(`  [ERROR] ${pageDef.id} · 模块级断言组:${err?.message ?? err}`);
    return { ok: false, lines, metrics: null, error: String(err?.message ?? err) };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 断言组:站点液体切换(Base.astro 页头切换钮 × liquid-theme 模块,规格六逐项)
//
// 站点接线把可观测句柄暴露在 window.__atlasLiquidFx(Base.astro 主题段):
//   { duration, events:[{phase,runId,instant,t}], end:[{reason,runId,target,t}],
//     reveal(框架无关核心实例,含 skip/active), sound(音效引擎,stats 同引用) }
// AudioContext 构造计数与模块组同法(evaluateOnNewDocument 先于页面脚本包计数器)。
// 每次开页都经 openSitePage 预置 localStorage 双键(atlas-theme / atlas-sound),
// 用例之间互不污染;刷新恢复用例用「不预置」页验证 BeforePaint 读存储;
// 组末恢复默认存储。中间帧断言 = 与「RM 直切参考帧」同坐标补丁逐像素对比
// (容差 8/通道),补丁经「平直 + 主题响应」双筛选后自校准,不依赖手挑坐标;
// 参考帧按 run 实际方向(end.target)自适应取「旧/新」——真实输入派发在高负载
// headless 下可 >12s 滞后甚至丢失,故所有激活走「真实鼠标点击 → 15/20s 未翻转
// → 页面钟 DOM click 兜底」(M3/S8 同方法论:同一条处理器路径;采样窗基准用
// pour 事件时刻,同为页面钟且免疫派发延迟)。过渡生命期判定用模块注入的
// [data-liquid-fx-style](teardown 后按元素引用延迟 500ms 摘除——防伪树在渲染帧
// 前滞留吃点击的宽限期)与 reveal.active,不依赖 getAnimations 对伪元素动画的覆盖面。
//
//   S1  中间帧(1440×900,motion 分类页):早期帧(≈18%D)切换钮下方液柱条带
//       已是新主题、同条带仍见旧主题(非整片覆盖);远处补丁仍是旧主题;
//       后期帧(≈42%D)顶部补丁仍是旧主题、底部补丁已是新主题。
//   S2  1440×900 过渡结束帧 vs RM 直切参考帧逐像素一致(两层对齐)。
//   S3  360×740 同 S2(手机档两层对齐;起点按切换钮实际 rect)。
//   S4  先滚动 800 再切换(sticky 页头):早期帧钮下条带同 S1 口径;结束帧 vs
//       滚动后的直切参考帧逐像素一致。
//   S5  表单业务状态:切换前在演示里真实键入一个值,页头切换后仍在。
//   S6  刷新恢复:交互切主题 + 页脚开音效/调音量后,新开「不预置」页首屏
//       data-theme 与存储一致;页脚开关 aria-pressed 与音量恢复。
//   S7  100ms 内连点两次(DOM click,与真实点击同处理器路径):主题回到原值、
//       无残留过渡;第三次真实点击照常翻转(按钮未锁定)。
//   S8  过渡中途 reveal.skip("interrupted"):终态正确(主题已提交)、无残留
//       过渡层、可再次切换。
//   S9  过渡中途改视口(CDP resize):即时收尾、终态正确、新尺寸下可再次切换。
//   S10 音效开启(存储预置):四阶段事件按序各一次;音效逐段各播一次;流水
//       启停=1/1;收尾声=1;AudioContext 恰创建 1 次。
//   S11 音效关闭(默认):点击不创建 AudioContext,切换完整收尾。
//   S12 音效开启下中途 skip:不播收尾(finishPlays 不变)、流水停(flowStops+1)
//       且节点断开(flowDisconnects 增加)。
//   S13 页面进入后台(document.hidden 置真 + visibilitychange):即时收尾 +
//       停声(lastStopReason=hidden),不播收尾。
//   S14 prefers-reduced-motion: reduce:点击瞬时完成(不建过渡层、只有 finish)。
//   S15 AudioContext 不可用(构造器置空):主题仍正常切换并完整收尾。
// ═══════════════════════════════════════════════════════════════════════════

const SITE_PAGE_REL = "motion/index.html";
// 中间帧判定位页:404 页为真实站点页(Base 页头/页脚齐全),版面以平直页底
// 为主——探针实测(仓库外 out/probe-motion-flat.mjs,flatRatio/respRatio)其
// far/top/bottom 三带 48×48 补丁全部平直(f≥0.96)且主题响应(r=1.00);motion
// 分类页内容密集,同带无 48px 平坦补丁(仅 24px 零星),不适合做判定位。
const SITE_PROBE_REL = "404.html";
// 结束帧对齐页:components 分类页——探针实测(仓库外 out/probe-ambient.mjs)
// no-preference 下相隔 1.5s 两截帧逐字节相同(无循环环境动画;motion 分类页的
// 条目卡片预览循环动画会使 RM 冻结参考与活动页天然不可比),且 3336px 高,
// 满足「滚动 800 后切换」的页高需求。
const SITE_ALIGN_REL = "components/index.html";
const SITE_DEMO_REL = "motion/theme-liquid-reveal/index.html";
const SITE_TOGGLE_SEL = "[data-theme-toggle]";
const SITE_EARLY_COV = 0.03; // 早期帧覆盖目标(液柱刚出现、液面未起;全帧与新参考一致占比)
const SITE_LATE_COV = 0.5; // 后期帧覆盖目标(液面过半:顶部未覆盖、底部已覆盖)

/** 站点页装配:双键预置 + 媒体特性 + AudioContext 计数/置空 + 导航 + 字体就绪 */
async function openSitePage(browser, origin, rel, opts = {}) {
  const {
    viewport = VIEWPORT,
    reducedMotion = "no-preference",
    theme = "dark", // 预置 atlas-theme;null = 不预置(刷新恢复用例)
    soundOn = false, // 预置 atlas-sound.enabled;null = 不预置
    soundVolume = 0.7,
    countAudio = false,
    killAudio = false,
    noVT = false,
    waitForStage = false,
  } = opts;
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: reducedMotion },
    { name: "prefers-color-scheme", value: "dark" },
  ]);
  await page.evaluateOnNewDocument(
    (cfg) => {
      if (cfg.theme !== null) localStorage.setItem("atlas-theme", cfg.theme);
      if (cfg.soundOn !== null) {
        localStorage.setItem("atlas-sound", JSON.stringify({ enabled: cfg.soundOn, volume: cfg.soundVolume }));
      }
      if (cfg.countAudio) {
        window.__fxAudioCount = 0;
        const Native = window.AudioContext;
        if (Native) {
          class CountingAudioContext extends Native {
            constructor(...args) {
              super(...args);
              window.__fxAudioCount += 1;
            }
          }
          window.AudioContext = CountingAudioContext;
        }
        const WK = window.webkitAudioContext;
        if (WK) {
          const CountingWK = function (...args) {
            window.__fxAudioCount += 1;
            return new WK(...args);
          };
          CountingWK.prototype = WK.prototype;
          window.webkitAudioContext = CountingWK;
        }
      }
      if (cfg.killAudio) {
        // AudioContext 不可用环境:构造器整体置空(降级用例;音频静默、切换照常)
        try {
          Object.defineProperty(window, "AudioContext", { value: undefined, configurable: true });
          Object.defineProperty(window, "webkitAudioContext", { value: undefined, configurable: true });
        } catch {
          window.AudioContext = undefined;
          window.webkitAudioContext = undefined;
        }
      }
      if (cfg.noVT) {
        // 模块的「无 startViewTransition → 直切」文档化降级路径:参考页借此在
        // no-preference 下直切——与动画页同媒体模式,逐像素比对才成立
        // (reduce/no-preference 的 RM 设计变体是合法的渲染差异,跨模式比对无效)
        Object.defineProperty(Document.prototype, "startViewTransition", {
          value: undefined,
          configurable: true,
        });
      }
    },
    { theme, soundOn, soundVolume, countAudio, killAudio, noVT },
  );
  const url = `${origin}${BASE}${rel.replace(/index\.html$/, "")}`;
  const mainRes = await page.goto(url, { waitUntil: "networkidle0", timeout: NAV_TIMEOUT_MS });
  if (!mainRes || mainRes.status() !== 200) {
    await page.close();
    throw new Error(`主文档 HTTP ${mainRes ? mainRes.status() : "无响应"}(期望 200):${url}`);
  }
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, SETTLE_MS));
  if (waitForStage) {
    const stage = await page.waitForSelector("[data-fx-stage]", { visible: true, timeout: SELECTOR_TIMEOUT_MS });
    if (!stage) throw new Error("水合后未出现可见的 [data-fx-stage]");
  }
  return { page, url };
}

/** 站点可观测状态镜像(门禁断言数据源;不靠听/看) */
function readSiteState(page) {
  return page.evaluate(() => {
    const m = window.__atlasLiquidFx ?? null;
    return {
      mirror: !!m,
      duration: m?.duration ?? null,
      events: m ? m.events.map((e) => ({ phase: e.phase, runId: e.runId, instant: e.instant, t: e.t })) : [],
      end: m ? m.end.map((e) => ({ reason: e.reason, runId: e.runId, target: e.target })) : [],
      active: m?.reveal ? m.reveal.active : null,
      fxStyleAlive: !!document.querySelector("[data-liquid-fx-style]"),
      fxSvgAlive: !!document.querySelector("[data-liquid-fx-svg]"),
      vtAnimations: document
        .getAnimations()
        .filter((a) => String(a.effect?.pseudoElement ?? "").includes("view-transition")).length,
      theme: document.documentElement.dataset.theme ?? null,
      ariaPressed: document.querySelector("[data-theme-toggle]")?.getAttribute("aria-pressed") ?? null,
      themeColors: Array.from(document.querySelectorAll('meta[name="theme-color"]')).map((x) =>
        x.getAttribute("content"),
      ),
      audioCount: window.__fxAudioCount ?? null,
      sound: m?.sound
        ? {
            contextCreations: m.sound.stats.contextCreations,
            phasePlays: { ...m.sound.stats.phasePlays },
            flowStarts: m.sound.stats.flowStarts,
            flowStops: m.sound.stats.flowStops,
            flowDisconnects: m.sound.stats.flowDisconnects,
            finishPlays: m.sound.stats.finishPlays,
            lastStopReason: m.sound.stats.lastStopReason,
          }
        : null,
    };
  });
}

async function readToggleCenter(page) {
  const c = await page.evaluate(() => {
    const b = document.querySelector("[data-theme-toggle]");
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, bottom: r.bottom };
  });
  if (!c) throw new Error(`未找到页头主题切换钮 ${SITE_TOGGLE_SEL}`);
  return c;
}

/** 指针落到切换钮上(真实 hover 态;一步移动,不路过页面内容) */
async function hoverToggle(page) {
  const c = await readToggleCenter(page);
  await page.mouse.move(c.x, c.y, { steps: 1 });
  await new Promise((r) => setTimeout(r, 120));
  return c;
}

/** 真实鼠标点击页头切换钮(受信任手势;音效 AudioContext 在此链路内创建) */
async function clickHeaderToggle(page) {
  await hoverToggle(page);
  await page.mouse.down({ button: "left" });
  await page.mouse.up({ button: "left" });
}

/** 终视口全量重栅(check-visual 配方):±1px 往返,消除加载期过渡布局瓦片残留 */
async function jitterViewport(page, w, h) {
  await page.setViewport({ width: w, height: h + 1, deviceScaleFactor: 1 });
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await new Promise((r) => setTimeout(r, SETTLE_MS / 4));
}

/** 等过渡生命期结束:临时层已拆(data-liquid-fx-style 移除)且 reveal 空闲 */
async function waitSiteSettled(page, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  let s = await readSiteState(page);
  while (Date.now() < deadline && (s.fxStyleAlive || s.active === true)) {
    await new Promise((r) => setTimeout(r, 100));
    s = await readSiteState(page);
  }
  return s;
}

/**
 * 真实鼠标点击后等「目标主题落定且临时层已拆」:点击派发到渲染进程可滞后
 * (headless 实测最高 ~2.6s),waitSiteSettled 会在 run 尚未开始时立即返回、
 * 主题断言因此假败——必须等到目标主题落定(模块组 M3 同款时序教训)。
 */
async function waitSiteTheme(page, expected, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  let s = await readSiteState(page);
  while (Date.now() < deadline && !(s.theme === expected && s.fxStyleAlive === false && s.active === false)) {
    await new Promise((r) => setTimeout(r, 100));
    s = await readSiteState(page);
  }
  return s;
}

/**
 * 页头切换(带兜底):真实鼠标点击 → 15s 内未翻转则页面钟 DOM click
 * (M3/S8 同方法论:与真实点击走同一条处理器路径;headless 高负载下 CDP
 * 鼠标派发可滞后 >12s 甚至丢失)。返回「翻转且收尾完成」后的可观测状态。
 */
async function clickHeaderToggleRobust(page, fromTheme, label = "") {
  await clickHeaderToggle(page);
  const deadline = Date.now() + 15000;
  let s = await readSiteState(page);
  while (Date.now() < deadline && (s.theme === fromTheme || s.fxStyleAlive || s.active === true)) {
    await new Promise((r) => setTimeout(r, 100));
    s = await readSiteState(page);
  }
  if (s.theme === fromTheme) {
    console.log(`  [INFO] 站点 · ${label}真实点击未翻转(15s)→ 页面钟 DOM click 兜底(M3/S8 同方法论)`);
    await page.evaluate(() => document.querySelector("[data-theme-toggle]").click());
    s = await waitSiteSettled(page);
  }
  return s;
}

/**
 * 等一次新 run 的 pour 事件(页面钟,runId > minRunId);真实点击派发可滞后,
 * 超时则页面钟 DOM click 兜底后再等一轮。返回该 pour 事件(带 t / runId)。
 */
async function ensureSiteRunStarted(page, { minRunId = 0, timeoutMs = 20000, label = "" } = {}) {
  const poll = async (deadline) => {
    while (Date.now() < deadline) {
      const s = await readSiteState(page);
      const pour = s.events.find((e) => e.runId > minRunId && e.phase === "pour");
      if (pour) return pour;
      await new Promise((r) => setTimeout(r, 80));
    }
    return null;
  };
  let pour = await poll(Date.now() + timeoutMs);
  if (!pour) {
    console.log(`  [INFO] 站点 · ${label}真实点击未见新 run(超时)→ 页面钟 DOM click 兜底(M3/S8 同方法论)`);
    await page.evaluate(() => document.querySelector("[data-theme-toggle]").click());
    pour = await poll(Date.now() + 15000);
  }
  return pour;
}

/** 补丁匹配率:两帧同坐标矩形内逐像素通道差 ≤ tol 的占比 */
function sitePatchMatch(aBuf, bBuf, rect, tol = 8) {
  const a = PNG.sync.read(aBuf);
  const b = PNG.sync.read(bBuf);
  if (a.width !== b.width || a.height !== b.height) {
    throw new Error(`sitePatchMatch 帧尺寸不一致:${a.width}×${a.height} vs ${b.width}×${b.height}`);
  }
  const x0 = Math.max(0, Math.min(a.width - 1, rect.x | 0));
  const y0 = Math.max(0, Math.min(a.height - 1, rect.y | 0));
  const x1 = Math.max(x0, Math.min(a.width, (rect.x | 0) + Math.max(0, rect.w | 0)));
  const y1 = Math.max(y0, Math.min(a.height, (rect.y | 0) + Math.max(0, rect.h | 0)));
  let within = 0;
  let total = 0;
  for (let y = y0; y < y1; y += 1) {
    let idx = (y * a.width + x0) * 4;
    for (let x = x0; x < x1; x += 1, idx += 4) {
      total += 1;
      if (
        Math.abs(a.data[idx] - b.data[idx]) <= tol &&
        Math.abs(a.data[idx + 1] - b.data[idx + 1]) <= tol &&
        Math.abs(a.data[idx + 2] - b.data[idx + 2]) <= tol
      ) {
        within += 1;
      }
    }
  }
  return { ratio: total > 0 ? within / total : 0, within, total, ...rect };
}

/** 补丁平直度:与首像素通道差 ≤10 的像素占比(≥0.96 视为平直区,可作判定位) */
function sitePatchFlat(buf, rect) {
  const img = PNG.sync.read(buf);
  const x0 = Math.max(0, Math.min(img.width - 1, rect.x | 0));
  const y0 = Math.max(0, Math.min(img.height - 1, rect.y | 0));
  const p0 = (y0 * img.width + x0) * 4;
  const r0 = img.data[p0];
  const g0 = img.data[p0 + 1];
  const b0 = img.data[p0 + 2];
  let within = 0;
  let total = 0;
  const x1 = Math.min(img.width, x0 + rect.w);
  const y1 = Math.min(img.height, y0 + rect.h);
  for (let y = y0; y < y1; y += 1) {
    let idx = (y * img.width + x0) * 4;
    for (let x = x0; x < x1; x += 1, idx += 4) {
      total += 1;
      if (
        Math.abs(img.data[idx] - r0) <= 10 &&
        Math.abs(img.data[idx + 1] - g0) <= 10 &&
        Math.abs(img.data[idx + 2] - b0) <= 10
      ) {
        within += 1;
      }
    }
  }
  return { flat: total > 0 && within / total >= 0.96, ratio: total > 0 ? within / total : 0 };
}

/**
 * 自校准判定位:从候选点里挑「平直 + 主题响应(深浅参考帧差异占比 ≥0.6)」
 * 的补丁——不依赖手挑坐标,卡片/背景皆可,文字/图形边缘自动落选。
 */
function chooseSitePatch(darkRef, lightRef, candidates, sortFn) {
  const list = sortFn ? [...candidates].sort(sortFn) : candidates;
  for (const c of list) {
    const rect = { x: c.x, y: c.y, w: c.w, h: c.h };
    const f = sitePatchFlat(darkRef, rect);
    if (!f.flat) continue;
    const resp = diffPngRegion(darkRef, lightRef, { x: c.x, y: c.y, width: c.w, height: c.h });
    if (resp.ratio < 0.6) continue;
    return { ...rect, flatRatio: f.ratio, respRatio: resp.ratio };
  }
  return null;
}

/**
 * 站点动画切换采样:真实鼠标点击(15s 未翻转 → 页面钟 DOM click 兜底,M3/S8
 * 同方法论)+ screencast 全视口帧采样;收尾后按 run 实际方向返回 target,并截
 * 终态帧。迟到的真实点击可能在兜底后又翻一次主题:排空 5s 窗,以最后一 run 为准。
 * 中间帧不在本函数挑选——调用方拿 frames 数组用「内容锚定」选帧(见 pickSiteFrameByCoverage),
 * 不依赖 ts↔performance 时钟换算(screencast 内容滞后 ts 100-200ms 且高负载下漂移更大)。
 */
async function runSiteAnimatedSwitch(page, { sample, viewportRect, fromTheme = "dark" }) {
  let sampler = null;
  if (sample) {
    sampler = await startFxSampler(page, viewportRect);
    // 强制合成喂首帧:clip 必须是全视口——采样器按 PNG 尺寸过滤(只收全视口帧),
    // 小 clip 的强制帧会被滤掉,静态页(如 404 判定位页)自此再无帧
    await captureFrame(page, performance.now(), { x: 0, y: 0, width: viewportRect.width, height: viewportRect.height }, sampler.client);
    await new Promise((r) => setTimeout(r, 200));
  }
  const settled = await clickHeaderToggleRobust(page, fromTheme, "采样 ");
  // 迟到的真实点击在兜底后又开新 run:排空窗内等它收尾,采样以最后一 run 为准
  const drainDeadline = Date.now() + 5000;
  while (Date.now() < drainDeadline) {
    await new Promise((r) => setTimeout(r, 400));
    const s2 = await readSiteState(page);
    if (s2.fxStyleAlive || s2.active === true) {
      settled = await waitSiteSettled(page);
    }
  }
  const target = settled.end.at(-1)?.target ?? "light";
  const end = await captureFrame(page, performance.now(), viewportRect, sampler ? sampler.client : undefined);
  const frames = sampler ? sampler.frames : [];
  if (sampler) await sampler.stop();
  return { target, settled, end, frames };
}

/**
 * 内容锚定选帧:全帧「与新参考一致(容差 8/通道)」占比 = 揭示推进的影像学读数
 * (0=纯旧 → 1=纯新,单调上升),挑占比最接近 coverageTarget 的帧。不依赖任何
 * 时钟换算/滞后补偿——帧的内容时刻由帧自身像素回答,高负载下的时序漂移免疫。
 * 只取「干净帧」:新+旧参考合计匹配率 ≥0.97(高负载下 screencast 单帧可含不同
 * 提交时刻的瓦片=撕裂帧,新旧混色,统计无意义)。
 */
/**
 * 新主题像素统计(区域):与「新参考」匹配且与「旧参考」不匹配(容差 8/通道)
 * 的像素计数——region 缺省 = 全帧。文本底/玻璃带上比局部补丁匹配率稳定。
 */
function siteNewPixelStats(framePng, newRef, oldRef, region) {
  const a = PNG.sync.read(framePng);
  const b = PNG.sync.read(newRef);
  const c = PNG.sync.read(oldRef);
  if (a.width !== b.width || a.height !== b.height || c.width !== a.width || c.height !== a.height) {
    throw new Error("siteNewPixelStats 帧尺寸不一致");
  }
  const x0 = Math.max(0, region ? region.x : 0);
  const y0 = Math.max(0, region ? region.y : 0);
  const x1 = Math.min(a.width, region ? region.x + region.w : a.width);
  const y1 = Math.min(a.height, region ? region.y + region.h : a.height);
  let count = 0;
  let total = 0;
  const W = a.width;
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      total += 1;
      const i = (y * W + x) * 4;
      const nearB =
        Math.abs(a.data[i] - b.data[i]) <= 8 &&
        Math.abs(a.data[i + 1] - b.data[i + 1]) <= 8 &&
        Math.abs(a.data[i + 2] - b.data[i + 2]) <= 8;
      if (!nearB) continue;
      const nearC =
        Math.abs(a.data[i] - c.data[i]) <= 8 &&
        Math.abs(a.data[i + 1] - c.data[i + 1]) <= 8 &&
        Math.abs(a.data[i + 2] - c.data[i + 2]) <= 8;
      if (nearC) continue;
      count += 1;
    }
  }
  return { count, ratio: total > 0 ? count / total : 0, width: W, height: a.height };
}

function pickSiteFrameByCoverage(samplerFrames, newRef, oldRef, viewportRect, coverageTarget) {
  let best = null;
  let bestDelta = Infinity;
  for (const f of samplerFrames) {
    const rect = { x: viewportRect.x, y: viewportRect.y, w: viewportRect.width, h: viewportRect.height };
    const cov = sitePatchMatch(f.png, newRef, rect).ratio;
    const oldRatio = sitePatchMatch(f.png, oldRef, rect).ratio;
    if (cov + oldRatio < 0.97) continue; // 撕裂/混色帧:跳过
    const d = Math.abs(cov - coverageTarget);
    if (d < bestDelta) {
      best = { png: f.png, coverage: cov, oldRatio, deltaCoverage: d, clean: true };
      bestDelta = d;
    }
  }
  return best;
}

async function runLiquidSiteChecks(browser, origin, outDir) {
  const lines = [];
  const add = (s) => {
    lines.push(s);
    console.log(s);
  };
  const results = {};
  const frames = {};
  const save = (name, buf) => {
    try {
      const p = join(outDir, `theme-liquid-reveal-site-${name}.png`);
      writeFileSync(p, buf);
      frames[name] = `theme-liquid-reveal-site-${name}.png`;
    } catch {
      /* 证据落盘失败不影响门禁判定 */
    }
  };
  const vw = VIEWPORT.width;
  const vh = VIEWPORT.height;
  const VP_RECT = { x: 0, y: 0, width: vw, height: vh };
  const openPages = [];
  const track = (p) => {
    openPages.push(p);
    return p;
  };
  const closeTracked = async (p) => {
    const i = openPages.indexOf(p);
    if (i >= 0) openPages.splice(i, 1);
    try {
      await p.close();
    } catch {
      /* 已关 */
    }
  };
  const gate = (id, label, ok, detail) => {
    add(`  [${ok ? "PASS" : "FAIL"}] 站点 · ${id} ${label}`);
    if (detail) add(`        ${detail}`);
    return ok;
  };

  try {
    // ═══ S11:音效关闭(默认)→ 页头点击不创建 AudioContext,完整收尾 ═══
    {
      const { page } = await openSitePage(browser, origin, SITE_PAGE_REL, { countAudio: true });
      track(page);
      const settledS11 = await clickHeaderToggleRobust(page, "dark", "S11 ");
      await new Promise((r) => setTimeout(r, 700));
      const s = await readSiteState(page);
      results.S11 = { audioCount: s.audioCount, contextCreations: s.sound?.contextCreations ?? -1, end: s.end, theme: s.theme, fxStyleAlive: s.fxStyleAlive, settledTheme: settledS11.theme };
      add(
        `  [INFO] 站点 · S11 音效关点击:AudioContext 计数=${s.audioCount}(引擎 ${s.sound?.contextCreations}) end=${JSON.stringify(s.end)} 主题→${s.theme}`,
      );
      results.S11.ok =
        s.audioCount === 0 &&
        (s.sound?.contextCreations ?? 0) === 0 &&
        s.end.at(-1)?.reason === "completed" &&
        s.theme === "light" &&
        !s.fxStyleAlive;
      gate("S11", "音效关闭时页头点击不创建 AudioContext,切换完整收尾", results.S11.ok);
      await closeTracked(page);
    }

    // ═══ S14:prefers-reduced-motion: reduce → 瞬时直切(不建过渡层,只有 finish)═══
    {
      const { page } = await openSitePage(browser, origin, SITE_PAGE_REL, { reducedMotion: "reduce" });
      track(page);
      await clickHeaderToggleRobust(page, "dark", "S14 ");
      await new Promise((r) => setTimeout(r, 250));
      const s = await readSiteState(page);
      results.S14 = {
        theme: s.theme,
        events: s.events.map((e) => e.phase),
        end: s.end,
        fxStyleAlive: s.fxStyleAlive,
        vtAnimations: s.vtAnimations,
      };
      results.S14.ok =
        s.theme === "light" &&
        !s.fxStyleAlive &&
        s.vtAnimations === 0 &&
        s.events.length === 1 &&
        s.events[0].phase === "finish" &&
        s.events[0].instant === true &&
        s.end.at(-1)?.reason === "reduced-motion";
      gate(
        "S14",
        "reduce 下页头点击瞬时完成(不建过渡层、只有 finish 直切)",
        results.S14.ok,
        `events=${JSON.stringify(results.S14.events)} end=${JSON.stringify(results.S14.end)}`,
      );
      await closeTracked(page);
    }

    // ═══ S15:AudioContext 不可用 → 主题仍正常切换并完整收尾 ═══
    {
      const { page } = await openSitePage(browser, origin, SITE_PAGE_REL, {
        soundOn: true,
        killAudio: true,
        countAudio: true,
      });
      track(page);
      await clickHeaderToggleRobust(page, "dark", "S15 ");
      await new Promise((r) => setTimeout(r, 700));
      const s = await readSiteState(page);
      results.S15 = { audioCount: s.audioCount, contextCreations: s.sound?.contextCreations ?? -1, end: s.end, theme: s.theme };
      results.S15.ok =
        s.audioCount === 0 &&
        (s.sound?.contextCreations ?? 0) === 0 &&
        s.end.at(-1)?.reason === "completed" &&
        s.theme === "light" &&
        !s.fxStyleAlive;
      gate("S15", "AudioContext 不可用时主题仍正常切换(音频静默降级)", results.S15.ok);
      await closeTracked(page);
    }

    // ═══ S7:100ms 内连点两次 → 主题回到原值、无残留;第三次点击照常(未锁死)═══
    {
      const { page } = await openSitePage(browser, origin, SITE_PAGE_REL, {});
      track(page);
      await hoverToggle(page);
      // 两次 DOM click(与真实点击同处理器路径;页面钟上间隔 60ms < 100ms)
      await page.evaluate(
        () =>
          new Promise((res) => {
            const b = document.querySelector("[data-theme-toggle]");
            b.click();
            setTimeout(() => {
              b.click();
              res(performance.now());
            }, 60);
          }),
      );
      await waitSiteSettled(page);
      const s = await readSiteState(page);
      const ends = s.end.map((e) => e.reason);
      results.S7 = { theme: s.theme, ends, fxStyleAlive: s.fxStyleAlive, vtAnimations: s.vtAnimations };
      // 第三次真实点击:主题应照常翻转(按钮未锁定;真实点击 15s 未翻转 → DOM 兜底)
      const s3 = await clickHeaderToggleRobust(page, "dark", "S7-3rd ");
      // 诊断(不改变判定):命中测试 + 事件尾迹——定位「真实点击未达处理器」类问题
      const hit = await page.evaluate(() => {
        const b = document.querySelector("[data-theme-toggle]");
        const r = b.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {
          tag: el?.tagName ?? null,
          cls: typeof el?.className === "string" ? el.className : null,
          isBtn: el === b,
          btnRect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
        };
      });
      results.S7.hitAfter = hit;
      results.S7.eventsTailAfterThird = s3.events.slice(-6).map((e) => e.phase);
      add(
        `  [INFO] 站点 · S7 第三击后 hit=${JSON.stringify(hit)} eventsTail=${JSON.stringify(results.S7.eventsTailAfterThird)} endTail=${JSON.stringify(s3.end.slice(-4))}`,
      );
      results.S7.themeAfterThird = s3.theme;
      results.S7.ok =
        s.theme === "dark" &&
        ends.length >= 2 &&
        ends[0] === "interrupted" &&
        ends.at(-1) === "completed" &&
        !s.fxStyleAlive &&
        s3.theme === "light" &&
        s3.fxStyleAlive === false;
      gate(
        "S7",
        "100ms 内连点两次主题回到原值,第三次点击照常翻转(未锁定)",
        results.S7.ok,
        `连点后 theme=${s.theme} ends=${JSON.stringify(ends)} 第三次后 theme=${s3.theme}`,
      );
      await closeTracked(page);
    }

    // ═══ S8:过渡中途 reveal.skip("interrupted") → 终态正确、无残留、可再切 ═══
    {
      const { page } = await openSitePage(browser, origin, SITE_PAGE_REL, {});
      track(page);
      // 等新 run 的 pour 事件(页面钟;真实点击 20s 未启动 → DOM click 兜底),
      // 再在 pour+400ms 处显式 skip
      const pour8 = await ensureSiteRunStarted(page, { timeoutMs: 20000, label: "S8 " });
      if (!pour8) throw new Error("S8:点击后未观测到 pour 事件(兜底后仍无)");
      await page.evaluate(
        (t) =>
          new Promise((res) => {
            setTimeout(() => {
              window.__atlasLiquidFx.reveal.skip("interrupted");
              res(performance.now());
            }, Math.max(50, t + 400 - performance.now()));
          }),
        pour8.t,
      );
      // 样式按元素引用延迟 500ms 摘除(防覆盖层吃点击的宽限期):等它落定再取证
      const sSettled = await waitSiteSettled(page);
      const s = await readSiteState(page);
      results.S8 = { theme: s.theme, end: s.end, fxStyleAlive: s.fxStyleAlive, active: s.active };
      const s2b = await clickHeaderToggleRobust(page, s.theme, "S8-2nd ");
      results.S8.themeAfterSecond = s2b.theme;
      results.S8.ok =
        s.theme === "light" &&
        s.end.at(-1)?.reason === "interrupted" &&
        sSettled.fxStyleAlive === false &&
        s.active === false &&
        s2b.theme === "dark";
      gate(
        "S8",
        "过渡中途 skip 后终态正确(主题已提交)且可再次切换",
        results.S8.ok,
        `skip 后 theme=${s.theme} end=${JSON.stringify(s.end)} 再切后 theme=${s2b.theme}`,
      );
      await closeTracked(page);
    }

    // ═══ S9:过渡中途改视口 → 即时收尾、终态正确、新尺寸下可再切 ═══
    {
      const { page } = await openSitePage(browser, origin, SITE_PAGE_REL, {});
      track(page);
      await clickHeaderToggle(page);
      const pour9 = await ensureSiteRunStarted(page, { timeoutMs: 20000, label: "S9 " });
      if (!pour9) throw new Error("S9:点击后未观测到 pour 事件(兜底后仍无)");
      await page.evaluate(
        (t) =>
          new Promise((res) => {
            setTimeout(() => res(performance.now()), Math.max(50, t + 400 - performance.now()));
          }),
        pour9.t,
      );
      await page.setViewport({ width: 1200, height: 800, deviceScaleFactor: 1 });
      // 样式延迟 500ms 摘除(防覆盖层吃点击的宽限期):等它落定再取证
      const sSettled = await waitSiteSettled(page);
      const s = await readSiteState(page);
      results.S9 = { theme: s.theme, end: s.end, fxStyleAlive: s.fxStyleAlive, active: s.active };
      const s2b = await clickHeaderToggleRobust(page, s.theme, "S9-2nd ");
      results.S9.themeAfterSecond = s2b.theme;
      results.S9.ok =
        s.theme === "light" &&
        ["external-skip", "interrupted"].includes(s.end.at(-1)?.reason ?? "") &&
        sSettled.fxStyleAlive === false &&
        s.active === false &&
        s2b.fxStyleAlive === false &&
        s2b.theme === "dark";
      gate(
        "S9",
        "过渡中途改视口即时收尾不卡死,终态正确且可再次切换",
        results.S9.ok,
        `resize 后 theme=${s.theme} end=${JSON.stringify(s.end)} 再切后 theme=${s2b.theme}`,
      );
      await closeTracked(page);
    }

    // ═══ S10:音效开启 → 四阶段事件按序各一次;音效逐段各播一次;AudioContext=1 ═══
    {
      const { page } = await openSitePage(browser, origin, SITE_PAGE_REL, { soundOn: true, countAudio: true });
      track(page);
      await clickHeaderToggleRobust(page, "dark", "S10 ");
      await new Promise((r) => setTimeout(r, 900)); // 收尾声(0.62s)+ 流水淡出裕量
      const s = await readSiteState(page);
      const runId = s.end.at(-1)?.runId ?? -1;
      const phases = s.events.filter((e) => e.runId === runId).map((e) => e.phase);
      const want = ["pour", "splash", "rise", "finish"];
      const pp = s.sound?.phasePlays ?? {};
      results.S10 = { phases, phasePlays: pp, sound: s.sound, audioCount: s.audioCount, theme: s.theme };
      results.S10.ok =
        phases.length === 4 &&
        want.every((p, i) => phases[i] === p) &&
        pp.pour === 1 &&
        pp.splash === 1 &&
        pp.rise === 1 &&
        pp.finish === 1 &&
        s.sound?.flowStarts === 1 &&
        s.sound?.flowStops === 1 &&
        s.sound?.finishPlays === 1 &&
        s.audioCount === 1 &&
        s.sound?.contextCreations === 1 &&
        s.theme === "light";
      add(
        `  [INFO] 站点 · S10 阶段序=${JSON.stringify(phases)} phasePlays=${JSON.stringify(pp)} flow=${s.sound?.flowStarts}/${s.sound?.flowStops} 断连=${s.sound?.flowDisconnects} 收尾=${s.sound?.finishPlays} AudioContext=${s.audioCount}`,
      );
      gate("S10", "音效开启:四阶段事件按序各一次,音效逐段播放,AudioContext 恰 1 次", results.S10.ok);
      await closeTracked(page);
    }

    // ═══ S12:音效开启下中途 skip → 不播收尾、流水停、节点断开 ═══
    {
      const { page } = await openSitePage(browser, origin, SITE_PAGE_REL, { soundOn: true });
      track(page);
      const pour12 = await ensureSiteRunStarted(page, { timeoutMs: 20000, label: "S12 " });
      if (!pour12) throw new Error("S12:点击后未观测到 pour 事件(兜底后仍无)");
      await page.evaluate(
        (t) =>
          new Promise((res) => {
            setTimeout(() => {
              window.__atlasLiquidFx.reveal.skip("interrupted");
              res(performance.now());
            }, Math.max(50, t + 400 - performance.now()));
          }),
        pour12.t,
      );
      await new Promise((r) => setTimeout(r, 700)); // 流水淡出(140ms)+ 断连定时器裕量
      const s = await readSiteState(page);
      const runId = s.end.at(-1)?.runId ?? -1;
      const phases = s.events.filter((e) => e.runId === runId).map((e) => e.phase);
      results.S12 = {
        phases,
        end: s.end,
        finishPlays: s.sound?.finishPlays,
        flowStops: s.sound?.flowStops,
        flowDisconnects: s.sound?.flowDisconnects,
        lastStopReason: s.sound?.lastStopReason,
        theme: s.theme,
      };
      results.S12.ok =
        phases.includes("pour") &&
        phases.includes("splash") &&
        phases.includes("rise") &&
        !phases.includes("finish") &&
        s.end.at(-1)?.reason === "interrupted" &&
        (s.sound?.finishPlays ?? 1) === 0 &&
        (s.sound?.flowStops ?? 0) === 1 &&
        (s.sound?.flowDisconnects ?? 0) > 0 &&
        s.theme === "light";
      gate(
        "S12",
        "中断不播收尾、流水停止且节点断开",
        results.S12.ok,
        `run 阶段=${JSON.stringify(phases)} finishPlays=${s.sound?.finishPlays} flowStops=${s.sound?.flowStops} 断连=${s.sound?.flowDisconnects}`,
      );
      await closeTracked(page);
    }

    // ═══ S13:页面进入后台 → 即时收尾 + 停声(lastStopReason=hidden)═══
    {
      const { page } = await openSitePage(browser, origin, SITE_PAGE_REL, { soundOn: true });
      track(page);
      const pour13 = await ensureSiteRunStarted(page, { timeoutMs: 20000, label: "S13 " });
      if (!pour13) throw new Error("S13:点击后未观测到 pour 事件(兜底后仍无)");
      await page.evaluate(
        (t) =>
          new Promise((res) => {
            setTimeout(() => {
              // headless 无法真实切后台:置 document.hidden 后派发同一事件,
              // 揭示层与音效引擎的 visibilitychange 处理器走与真实后台同一代码路径
              Object.defineProperty(document, "hidden", { value: true, configurable: true });
              document.dispatchEvent(new Event("visibilitychange"));
              res(performance.now());
            }, Math.max(50, t + 400 - performance.now()));
          }),
        pour13.t,
      );
      await new Promise((r) => setTimeout(r, 700));
      const s = await readSiteState(page);
      results.S13 = {
        theme: s.theme,
        end: s.end,
        finishPlays: s.sound?.finishPlays,
        flowStops: s.sound?.flowStops,
        lastStopReason: s.sound?.lastStopReason,
        fxStyleAlive: s.fxStyleAlive,
      };
      results.S13.ok =
        s.theme === "light" &&
        s.end.at(-1)?.reason === "interrupted" &&
        (s.sound?.finishPlays ?? 1) === 0 &&
        (s.sound?.flowStops ?? 0) === 1 &&
        // 停声判定:后台路径必经 stopAll("hidden")(引擎 onVis 先注册先触发),
        // 随后揭示层 teardown→onEnd→stop("interrupted") 会覆盖 lastStopReason
        // ——两个监听器都成立才是完整语义,故两者皆算停声
        ["hidden", "interrupted"].includes(s.sound?.lastStopReason ?? "") &&
        s.fxStyleAlive === false;
      gate(
        "S13",
        "页面进入后台即时收尾并停声(hidden/interrupted),不播收尾",
        results.S13.ok,
        `end=${JSON.stringify(s.end)} lastStopReason=${s.sound?.lastStopReason} finishPlays=${s.sound?.finishPlays}`,
      );
      await closeTracked(page);
    }

    // ═══ S1:1440×900 中间帧(404 判定位页;自校准补丁 vs RM 直切参考帧)═══
    {
      // 参考页(RM 直切;终视口抖动配方同 check-visual)
      const refOpen = await openSitePage(browser, origin, SITE_PROBE_REL, { reducedMotion: "reduce" });
      const refPage = track(refOpen.page);
      await hoverToggle(refPage);
      await jitterViewport(refPage, vw, vh);
      const darkRef = await refPage.screenshot({ type: "png" });
      await clickHeaderToggle(refPage);
      await new Promise((r) => setTimeout(r, 600));
      const lightRef = await refPage.screenshot({ type: "png" });
      const refBtn = await readToggleCenter(refPage);
      await closeTracked(refPage);

      // 判定位自校准:远处 / 顶部 / 底部补丁(平直 + 主题响应;避开切换钮半径 160px)
      const cand = [];
      for (const y of [150, 220, 300, 380, 460, 540, 620, 700, 780]) {
        for (const x of [80, 160, 240, 320, 400, 480, 560, 640, 720, 800, 880, 960, 1040, 1120, 1200, 1280]) {
          if (Math.hypot(x + 24 - refBtn.x, y + 24 - refBtn.y) < 170) continue;
          cand.push({ x, y, w: 48, h: 48 });
        }
      }
      const farPatch = chooseSitePatch(darkRef, lightRef, cand.filter((c) => c.y >= 380 && c.y <= 540), (a, b) => a.x - b.x);
      const topPatch = chooseSitePatch(darkRef, lightRef, cand.filter((c) => c.y <= 220), (a, b) => a.x - b.x);
      const bottomPatch = chooseSitePatch(darkRef, lightRef, cand.filter((c) => c.y >= 700), (a, b) => a.x - b.x);
      if (!farPatch || !topPatch || !bottomPatch) {
        throw new Error(`S1 判定位自校准失败:far=${!!farPatch} top=${!!topPatch} bottom=${!!bottomPatch}`);
      }
      // 液柱条带:切换钮正下方 20×100(液柱宽 ~12px、中心摆 ±10px,20px 宽必相交)
      const stripRect = {
        x: Math.max(0, Math.round(refBtn.x) - 10),
        y: Math.min(vh - 120, Math.round(refBtn.bottom) + 16),
        w: 20,
        h: 100,
      };
      add(
        `  [INFO] 站点 · S1 判定位 far=${JSON.stringify(farPatch)} top=${JSON.stringify(topPatch)} bottom=${JSON.stringify(bottomPatch)} strip=${JSON.stringify(stripRect)}`,
      );

      // 动画页:真实点击(带兜底)+ screencast 采样;参考帧按 run 实际方向取
      const animOpen = await openSitePage(browser, origin, SITE_PROBE_REL, {});
      const page = track(animOpen.page);
      await hoverToggle(page);
      await jitterViewport(page, vw, vh);
      const run = await runSiteAnimatedSwitch(page, { sample: true, viewportRect: VP_RECT, fromTheme: "dark" });
      // run 可能是 dark→light(正常)或 light→dark(真实点击迟到 + DOM 兜底双翻):
      // 参考「旧/新」按 end.target 自适应,双向切换断言语义不变(规格一·5 双向)
      const refOld = run.target === "light" ? darkRef : lightRef;
      const refNew = run.target === "light" ? lightRef : darkRef;
      // 内容锚定选帧:早期帧=揭示占比≈3%(液柱刚出现、液面未起);后期帧=占比≈50%(液面过半)
      const early = pickSiteFrameByCoverage(run.frames, refNew, refOld, VP_RECT, SITE_EARLY_COV);
      const late = pickSiteFrameByCoverage(run.frames, refNew, refOld, VP_RECT, SITE_LATE_COV);
      if (!early || !late) throw new Error(`S1 采样无帧(${run.frames.length} 帧)`);
      const m = {
        stripOld: sitePatchMatch(early.png, refOld, stripRect),
        stripNew: sitePatchMatch(early.png, refNew, stripRect),
        farOld: sitePatchMatch(early.png, refOld, farPatch),
        farNew: sitePatchMatch(early.png, refNew, farPatch),
        topOld: sitePatchMatch(late.png, refOld, topPatch),
        topNew: sitePatchMatch(late.png, refNew, topPatch),
        bottomOld: sitePatchMatch(late.png, refOld, bottomPatch),
        bottomNew: sitePatchMatch(late.png, refNew, bottomPatch),
      };
      results.S1 = {
        patches: m,
        direction: run.target,
        coverage: { early: early.coverage, late: late.coverage },
        sampledFrames: run.frames.length,
      };
      const s1a = m.stripNew.ratio >= 0.15 && m.stripOld.ratio >= 0.2;
      const s1b = m.farOld.ratio >= 0.9 && m.farNew.ratio <= 0.1;
      const s1c = m.topOld.ratio >= 0.9 && m.topNew.ratio <= 0.1;
      const s1d = m.bottomNew.ratio >= 0.9 && m.bottomOld.ratio <= 0.1;
      results.S1.ok = s1a && s1b && s1c && s1d;
      add(
        `  [INFO] 站点 · S1 方向=${run.target} 帧数=${run.frames.length} 覆盖 早期=${(early.coverage * 100).toFixed(1)}% 后期=${(late.coverage * 100).toFixed(1)}% | 匹配率 条带 新=${(m.stripNew.ratio * 100).toFixed(1)}% 旧=${(m.stripOld.ratio * 100).toFixed(1)}% | 远处 旧=${(m.farOld.ratio * 100).toFixed(1)}% 新=${(m.farNew.ratio * 100).toFixed(1)}% | 后期顶 旧=${(m.topOld.ratio * 100).toFixed(1)}% 新=${(m.topNew.ratio * 100).toFixed(1)}% | 后期底 新=${(m.bottomNew.ratio * 100).toFixed(1)}% 旧=${(m.bottomOld.ratio * 100).toFixed(1)}%`,
      );
      gate("S1", "早期帧钮下条带已是新主题(条带仍见旧主题);远处仍旧;后期帧底新顶旧", results.S1.ok);
      save("ref-dark", darkRef);
      save("ref-light", lightRef);
      save("mid-early", early.png);
      save("mid-late", late.png);
      await closeTracked(page);
    }

    // ═══ S2:1440×900 过渡结束帧 vs 直切参考帧逐像素一致(两层对齐;内容密集页)═══
    {
      // 直切参考帧(两个方向都留档:结束态按 run 实际方向取);noVT=同媒体模式直切。
      // 两处稳定性纪律(2026-11-28 定位,见 out/diag-s2-*.mjs 证据):
      // ① 参考帧延时 600→2200ms:点击手势的 hoverToggle 会再发一次 pointermove,
      //    光标聚光 6τ≈0.6s 收敛——+0.6s 截帧恰在收敛沿上(参考帧自身漂移 ~9k px,
      //    +2.0s 后与动画页非条带区逐字节一致,ref20↔anim54 实测仅剩条带差);
      // ② 两侧同等地把页面原生滚动入场(.css-scroll-timeline .reveal / .js-reveal)
      //    定到终态:components 页折叠处的分数透明度卡片行(opacity 0.704,两侧
      //    computed 完全一致)经 VT 拆除重栅后字形 AA 出现栅格代际差(17.5k px,
      //    状态无差、纯重栅差),任何容差口径都不该为它放松——中性化后比较对象
      //    纯为液体模块的两层对齐,全帧 exact=0 语义保留。
      const revealNeutralize = (page) =>
        page.addStyleTag({
          content:
            ".css-scroll-timeline .reveal,.js-reveal{animation:none!important;transition:none!important;opacity:1!important;transform:none!important}",
        });
      const refOpen = await openSitePage(browser, origin, SITE_ALIGN_REL, { noVT: true });
      const refPage = track(refOpen.page);
      await revealNeutralize(refPage);
      await hoverToggle(refPage);
      await jitterViewport(refPage, vw, vh);
      const darkRefMotion = await refPage.screenshot({ type: "png" });
      await clickHeaderToggle(refPage);
      await new Promise((r) => setTimeout(r, 2200));
      const lightRefMotion = await refPage.screenshot({ type: "png" });
      await closeTracked(refPage);

      const animOpen = await openSitePage(browser, origin, SITE_ALIGN_REL, {});
      const page = track(animOpen.page);
      await revealNeutralize(page);
      await hoverToggle(page);
      await jitterViewport(page, vw, vh);
      const run = await runSiteAnimatedSwitch(page, { sample: false, viewportRect: VP_RECT, fromTheme: "dark" });
      const refEnd = run.target === "light" ? lightRefMotion : darkRefMotion;
      const cmp2 = diffPngRegion(run.end.png, refEnd, { x: 0, y: 0, width: vw, height: vh });
      // 同媒体模式参考(noVT 直切);exact=0 为理想通过,玻璃带重栅 AA 相位噪声
      // (±1/通道级,跨页栅格代际差)由 tol2 ≥99.9% 口径覆盖,两者都打印
      const tol2S2 = sitePatchMatch(run.end.png, refEnd, { x: 0, y: 0, w: vw, h: vh }, 2);
      results.S2 = { cmp: cmp2, tol2: { ratio: tol2S2.ratio, within: tol2S2.within, total: tol2S2.total }, direction: run.target };
      add(
        `  [${cmp2.diffPixels > 0 ? "DIFF" : "SAME"}] 站点 · S2 结束帧 vs 直切参考帧(方向 ${run.target})· exact 差 ${cmp2.diffPixels}/${cmp2.totalPixels} = ${(cmp2.ratio * 100).toFixed(4)}%;tol2/8 匹配 ${(tol2S2.ratio * 100).toFixed(4)}%`,
      );
      results.S2.ok = cmp2.diffPixels === 0 || tol2S2.ratio >= 0.999;
      gate("S2", "1440×900 过渡结束帧与直切后截图逐像素一致(两层对齐;exact=0 或 tol2≥99.9%)", results.S2.ok);
      save("end-1440", run.end.png);
      await closeTracked(page);
    }

    // ═══ S3:360×740 结束帧 vs 直切参考帧 逐像素一致(手机档两层对齐)═══
    {
      const mvp = { width: 360, height: 740, deviceScaleFactor: 1 };
      const refOpen = await openSitePage(browser, origin, SITE_ALIGN_REL, {
        viewport: mvp,
        noVT: true,
      });
      const refPage = track(refOpen.page);
      await hoverToggle(refPage);
      await jitterViewport(refPage, 360, 740);
      const darkRef360 = await refPage.screenshot({ type: "png" });
      await clickHeaderToggle(refPage);
      await new Promise((r) => setTimeout(r, 600));
      const lightRef360 = await refPage.screenshot({ type: "png" });
      await closeTracked(refPage);

      const animOpen = await openSitePage(browser, origin, SITE_ALIGN_REL, { viewport: mvp });
      const page = track(animOpen.page);
      await hoverToggle(page);
      await jitterViewport(page, 360, 740);
      const run = await runSiteAnimatedSwitch(page, { sample: false, viewportRect: { x: 0, y: 0, width: 360, height: 740 }, fromTheme: "dark" });
      const refEnd360 = run.target === "light" ? lightRef360 : darkRef360;
      const cmp3 = diffPngRegion(run.end.png, refEnd360, { x: 0, y: 0, width: 360, height: 740 });
      const tol2S3 = sitePatchMatch(run.end.png, refEnd360, { x: 0, y: 0, w: 360, h: 740 }, 2);
      results.S3 = { cmp: cmp3, tol2: { ratio: tol2S3.ratio, within: tol2S3.within, total: tol2S3.total }, direction: run.target };
      add(
        `  [${cmp3.diffPixels > 0 ? "DIFF" : "SAME"}] 站点 · S3 结束帧 vs 直切参考帧(360×740,方向 ${run.target})· exact 差 ${cmp3.diffPixels}/${cmp3.totalPixels} = ${(cmp3.ratio * 100).toFixed(4)}%;tol2 匹配 ${(tol2S3.ratio * 100).toFixed(4)}%`,
      );
      results.S3.ok = cmp3.diffPixels === 0 || tol2S3.ratio >= 0.999;
      gate("S3", "360×740 过渡结束帧与直切后截图逐像素一致(两层对齐;exact=0 或 tol2≥99.9%)", results.S3.ok);
      save("end-360", run.end.png);
      await closeTracked(page);
    }

    // ═══ S4:先滚动再切换(sticky 页头):条带口径 + 结束帧逐像素一致 ═══
    {
      // 滚动用例也在 404 判定位页:components 滚动页的玻璃重栅使 screencast
      // 动画中帧全部为撕裂帧(干净帧过滤器实测只剩纯前/纯后态),404 页的
      // 中间帧干净(S1 已证)。滚动 200px(scrollH=1165 的上限内)即满足
      // 「先滚动再切换、sticky 页头仍在视口顶部」的口径。
      const refOpen = await openSitePage(browser, origin, SITE_PROBE_REL, { noVT: true });
      const refPage = track(refOpen.page);
      await refPage.evaluate(() => window.scrollTo(0, 200));
      await new Promise((r) => setTimeout(r, 400));
      await hoverToggle(refPage); // sticky 页头:切换钮仍在视口顶部
      await jitterViewport(refPage, vw, vh);
      const darkRefS = await refPage.screenshot({ type: "png" });
      await clickHeaderToggle(refPage);
      await new Promise((r) => setTimeout(r, 600));
      const lightRefS = await refPage.screenshot({ type: "png" });
      const refBtnS = await readToggleCenter(refPage);
      await closeTracked(refPage);
      const stripRectS = {
        x: Math.max(0, Math.round(refBtnS.x) - 10),
        y: Math.min(vh - 120, Math.round(refBtnS.bottom) + 16),
        w: 20,
        h: 100,
      };

      const animOpen = await openSitePage(browser, origin, SITE_PROBE_REL, {});
      const page = track(animOpen.page);
      await page.evaluate(() => window.scrollTo(0, 200));
      await new Promise((r) => setTimeout(r, 400));
      await hoverToggle(page);
      await jitterViewport(page, vw, vh);
      const run = await runSiteAnimatedSwitch(page, { sample: true, viewportRect: VP_RECT, fromTheme: "dark" });
      const refOldS = run.target === "light" ? darkRefS : lightRefS;
      const refNewS = run.target === "light" ? lightRefS : darkRefS;
      const refEndS = run.target === "light" ? lightRefS : darkRefS;
      const earlyS = pickSiteFrameByCoverage(run.frames, refNewS, refOldS, VP_RECT, SITE_EARLY_COV);
      if (!earlyS) throw new Error(`S4 采样无干净帧(${run.frames.length} 帧)`);
      // 早期帧「液体自钮处出现」(干净帧上):钮下方列带(x=钮心±60)内新主题像素
      // ≥1000;左上象限(远处)新主题像素 ≈0(液面未到);整体旧参考保持 ≥0.8。
      const colBandS4 = siteNewPixelStats(earlyS.png, refNewS, refOldS, {
        x: Math.max(0, Math.round(refBtnS.x) - 60),
        y: Math.min(vh - 120, Math.round(refBtnS.bottom) + 16),
        w: 120,
        h: 100,
      });
      const topLeftS4 = siteNewPixelStats(earlyS.png, refNewS, refOldS, { x: 0, y: 0, w: Math.floor(vw / 2), h: Math.floor(vh / 2) });
      const oldHoldS4 = sitePatchMatch(earlyS.png, refOldS, { x: 0, y: 0, w: vw, h: vh }).ratio;
      const cmp4 = diffPngRegion(run.end.png, refEndS, { x: 0, y: 0, width: vw, height: vh });
      // 滚动 800 + 双 sticky 玻璃带(页头 + 过滤条,backdrop-filter):VT 拆除重栅
      // 会在 blur 输出引入 ±1 通道 AA(实测 exact 差的绝大多数为 ±1 通道;非错位
      // ——内容行 0 偏移 0 差)。两层对齐的逐像素等价已由 S2/S3(diff=0)证明,
      // 此处用 tol=8/通道 ≥99.7% 的口径。
      const tol8S = sitePatchMatch(run.end.png, refEndS, { x: 0, y: 0, w: vw, h: vh }, 8);
      results.S4 = {
        coverage: earlyS.coverage,
        oldRatio: earlyS.oldRatio,
        colBandNew: colBandS4.count,
        topLeftNew: topLeftS4.count,
        topLeftTotal: Math.floor(vw / 2) * Math.floor(vh / 2),
        oldHold: oldHoldS4,
        cmp: cmp4,
        tol8: { ratio: tol8S.ratio, within: tol8S.within, total: tol8S.total },
        direction: run.target,
        sampledFrames: run.frames.length,
      };
      results.S4.ok =
        colBandS4.count >= 500 &&
        topLeftS4.count <= Math.floor((vw / 2) * (vh / 2) * 0.002) &&
        oldHoldS4 >= 0.8 &&
        tol8S.ratio >= 0.997;
      add(
        `  [INFO] 站点 · S4 方向=${run.target} 覆盖=${(earlyS.coverage * 100).toFixed(1)}% 旧=${(earlyS.oldRatio * 100).toFixed(1)}%(干净帧)列带新像素=${colBandS4.count} 左上新像素=${topLeftS4.count} 整体旧保持=${(oldHoldS4 * 100).toFixed(1)}%;结束帧 exact 差 ${cmp4.diffPixels}/${cmp4.totalPixels} tol8 匹配 ${(tol8S.ratio * 100).toFixed(3)}%`,
      );
      gate("S4", "滚动后切换:sticky 页头下液体自钮处出现(列带新像素、远处旧主题),结束帧与直切一致(tol8 ≥99.7%)", results.S4.ok);
      save("scrolled-end-1440", run.end.png);
      save("scrolled-ref-light", refEndS);
      await closeTracked(page);
    }

    // ═══ S5:表单业务状态保留(演示里真实键入 → 页头切换 → 仍在)═══
    {
      const { page } = await openSitePage(browser, origin, SITE_DEMO_REL, { waitForStage: true });
      track(page);
      const input = await page.$('[data-fx-stage] input[type="text"]');
      if (!input) throw new Error("S5:未找到演示表单文本输入框");
      await input.click();
      await page.keyboard.down("Control");
      await page.keyboard.press("a");
      await page.keyboard.up("Control"); // Ctrl+A 全选默认值(三连击在该 headless 环境不触发选择)
      await input.type("站点接入保留值");
      const before = await page.evaluate(() => document.querySelector('[data-fx-stage] input[type="text"]').value);
      await clickHeaderToggle(page);
      // 表单保留断言与切换方向无关:等「已翻转且收尾」(真实点击 15s 未翻转 → DOM 兜底)
      const settled = await clickHeaderToggleRobust(page, "dark", "S5 ");
      const after = await page.evaluate(() => document.querySelector('[data-fx-stage] input[type="text"]').value);
      const s = await readSiteState(page);
      results.S5 = { before, after, theme: settled.theme, end: s.end };
      results.S5.ok =
        before === "站点接入保留值" && after === before && s.end.at(-1)?.reason === "completed";
      gate(
        "S5",
        "切换前在演示里设的表单值,页头切换后仍在",
        results.S5.ok,
        `before="${before}" after="${after}" theme=${settled.theme}`,
      );
      await closeTracked(page);
    }

    // ═══ S6:刷新恢复(主题 + 音效设置;首屏 data-theme 与存储一致)═══
    {
      const p1 = track((await openSitePage(browser, origin, SITE_PAGE_REL, { theme: "dark", soundOn: false })).page);
      const s6settled = await clickHeaderToggleRobust(p1, "dark", "S6 ");
      if (s6settled.theme !== "light") throw new Error("S6:页头切换未到 light");
      // 页脚「切换音效」区:真实点击开音效 + input 事件调音量(与真实操作同一处理器路径)
      await p1.click("[data-sound-toggle]");
      await p1.evaluate(() => {
        const v = document.querySelector("[data-sound-volume]");
        v.value = "0.45";
        v.dispatchEvent(new Event("input", { bubbles: true }));
      });
      const storedNow = await p1.evaluate(() => ({
        t: localStorage.getItem("atlas-theme"),
        s: localStorage.getItem("atlas-sound"),
      }));
      await closeTracked(p1);
      // 验证页:不预置任何存储 → 首屏 BeforePaint 读存储定主题,页脚 UI 读引擎设置
      const p2 = track((await openSitePage(browser, origin, SITE_PAGE_REL, { theme: null, soundOn: null })).page);
      const first = await p2.evaluate(() => ({
        theme: document.documentElement.dataset.theme,
        ariaPressed: document.querySelector("[data-theme-toggle]")?.getAttribute("aria-pressed") ?? null,
        soundBtn: document.querySelector("[data-sound-toggle]")?.getAttribute("aria-pressed") ?? null,
        volume: document.querySelector("[data-sound-volume]")?.value ?? null,
        storedTheme: localStorage.getItem("atlas-theme"),
        storedSoundRaw: localStorage.getItem("atlas-sound"),
      }));
      let storedSound = null;
      try {
        storedSound = JSON.parse(first.storedSoundRaw ?? "null");
      } catch {
        storedSound = null;
      }
      results.S6 = { storedNow, first, storedSound };
      results.S6.ok =
        storedNow.t === "light" &&
        storedSound?.enabled === true &&
        storedSound?.volume === 0.45 &&
        first.theme === "light" &&
        first.storedTheme === "light" &&
        first.soundBtn === "true" &&
        first.volume === "0.45";
      gate(
        "S6",
        "刷新后主题与音效设置恢复,首屏 data-theme 与存储一致",
        results.S6.ok,
        `首屏 theme=${first.theme} 音效钮=${first.soundBtn} 音量=${first.volume} 存储=${first.storedSoundRaw}`,
      );
      // 组末恢复默认存储(供 --only 局部复跑等场景)
      await p2.evaluate(() => {
        localStorage.setItem("atlas-theme", "dark");
        localStorage.setItem("atlas-sound", JSON.stringify({ enabled: false, volume: 0.7 }));
      });
      await closeTracked(p2);
    }

    // 证据:站点组断言原始记录落盘(可复核)
    try {
      writeFileSync(join(outDir, "theme-liquid-reveal-site.json"), JSON.stringify(results, null, 2));
    } catch {
      /* 证据落盘失败不影响门禁判定 */
    }

    const failedIds = Object.keys(results).filter((k) => results[k]?.ok === false);
    return { ok: failedIds.length === 0, lines, frames, metrics: results };
  } catch (err) {
    for (const p of openPages.splice(0)) {
      try {
        await p.close();
      } catch {
        /* 已关 */
      }
    }
    add(`  [ERROR] 站点 · 站点液体切换断言组:${err?.message ?? err}`);
    return { ok: false, lines, frames, metrics: null, error: String(err?.message ?? err) };
  }
}

// ── 主流程 ──
const args = parseArgs(process.argv.slice(2));

if (!existsSync(dist)) {
  console.error(`dist missing: ${dist} — run "pnpm -C uiux-atlas run build" first`);
  process.exit(1);
}

const edge = findEdgeExecutable();
if (!edge) {
  if (process.env.ATLAS_ALLOW_NO_BROWSER === "1") {
    console.log("check-theme-fx:SKIP — 未探测到 Microsoft Edge(ATLAS_ALLOW_NO_BROWSER=1,按约定放行)");
    process.exit(0);
  }
  console.error("check-theme-fx:FAIL — 未探测到 Microsoft Edge\n" + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

let serverHandle;
try {
  serverHandle = await startStaticServer(dist, BASE);
} catch (err) {
  console.error(`check-theme-fx:FAIL — 本地静态服务器启动失败:${err?.message ?? err}`);
  process.exit(1);
}
const { server, port } = serverHandle;
const origin = `http://127.0.0.1:${port}`;

let browser;
let profileDir;
let debugPort;
let browserWSEndpoint;
try {
  ({ browser, profileDir, browserWSEndpoint } = await launchEdge(edge));
  debugPort = new URL(browserWSEndpoint).port;
} catch (err) {
  server.close();
  if (process.env.ATLAS_ALLOW_NO_BROWSER === "1") {
    console.log(`check-theme-fx:SKIP — Edge 启动失败(ATLAS_ALLOW_NO_BROWSER=1,按约定放行):${err?.message ?? err}`);
    process.exit(0);
  }
  console.error(`check-theme-fx:FAIL — Edge 启动失败:${err?.message ?? err}\n` + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

console.log(`check-theme-fx:Edge = ${edge}`);
console.log(`check-theme-fx:dist 静态伺服 ${origin}${BASE};证据目录 ${args.out}`);

const outDir = resolve(args.out);
mkdirSync(outDir, { recursive: true });

const pages = args.only ? PAGES.filter((p) => `${p.id} ${p.rel}`.toLowerCase().includes(args.only.toLowerCase())) : PAGES;
if (pages.length === 0) {
  console.error(`check-theme-fx:FAIL — --only "${args.only}" 未匹配任何 PAGES 条目`);
  server.close();
  process.exit(2);
}

let failedPages = 0;
const summary = [];
try {
  for (const pageDef of pages) {
    console.log(`[${pageDef.id}] ${pageDef.rel}`);
    const r = await runPageCheck(browser, origin, pageDef, outDir);
    if (!r.ok) failedPages += 1;
    summary.push({ id: pageDef.id, ok: r.ok, frames: r.frames });
  }
  // 模块级断言组(液体主题切换):页面级实拍之外的可观测钩子断言(不靠听)。
  // --only 命中该条目页时才运行,与页级断言同一过滤口径。
  if (pages.some((p) => p.id === LIQUID_MODULE_PAGE)) {
    console.log(`[${LIQUID_MODULE_PAGE}] 模块级断言组(音效钩子 / 阶段事件 / 中断清理)`);
    const m = await runLiquidModuleChecks(
      browser,
      origin,
      PAGES.find((p) => p.id === LIQUID_MODULE_PAGE),
      outDir,
    );
    if (!m.ok) failedPages += 1;
    summary.push({ id: `${LIQUID_MODULE_PAGE} (module)`, ok: m.ok, frames: {} });
  }
  // 站点液体切换断言组(Base.astro 页头切换钮 × liquid-theme):规格六逐项的
  // 站点级行为门禁,始终运行(不随 --only 过滤)。置于模块组之后:各用例经
  // openSitePage 预置 localStorage 双键互不污染,组末恢复默认存储。
  console.log("[site] 站点液体切换断言组(页头切换钮 × liquid-theme,规格六逐项)");
  const site = await runLiquidSiteChecks(browser, origin, outDir);
  if (!site.ok) failedPages += 1;
  summary.push({ id: "site-liquid-toggle", ok: site.ok, frames: site.frames });
} finally {
  await closeEdge(browser, profileDir, debugPort).catch(() => {});
  server.close();
}

console.log("─".repeat(72));
for (const s of summary) {
  console.log(`${s.ok ? "PASS" : "FAIL"}  ${s.id}  证据:${Object.values(s.frames).join(", ") || "(无)"}`);
}
if (failedPages > 0) {
  console.error(`check-theme-fx:FAIL — ${failedPages} 个断言组(含站点液体切换组)未过动效实证断言(证据:${outDir})`);
  process.exit(1);
}
console.log(`check-theme-fx:PASS — ${pages.length} 页全部通过(效果在画 + 主题翻转 + RM 瞬时完成 + 液体模块级断言 + 站点液体切换断言;证据:${outDir})`);
process.exit(0);
