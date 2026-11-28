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
];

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
    await new Promise((r) => setTimeout(r, Math.max(0, D * 0.7 + 500 - (performance.now() - clock - tClick1))));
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
    // 采样:按内容时刻就近取 35%/70%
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
    const p35 = pickByContent(0.35);
    const p70 = pickByContent(0.7);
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
} finally {
  await closeEdge(browser, profileDir, debugPort).catch(() => {});
  server.close();
}

console.log("─".repeat(72));
for (const s of summary) {
  console.log(`${s.ok ? "PASS" : "FAIL"}  ${s.id}  证据:${Object.values(s.frames).join(", ") || "(无)"}`);
}
if (failedPages > 0) {
  console.error(`check-theme-fx:FAIL — ${failedPages}/${pages.length} 页未过动效实证断言(证据帧:${outDir})`);
  process.exit(1);
}
console.log(`check-theme-fx:PASS — ${pages.length} 页全部通过(效果在画 + 主题翻转 + RM 瞬时完成;证据帧:${outDir})`);
process.exit(0);
