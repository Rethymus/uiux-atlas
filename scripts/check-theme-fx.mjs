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
//     ③ 起始帧 → 点击 toggle → 按 data-fx-duration(D)在约 35% 与 70% 处各截一帧
//        (截图发起时刻 = D×p − 实测截图延迟的一半,使「画面状态」落在目标百分比
//        附近;每帧记录发起/完成偏移,便于复核)→ D + END_SETTLE_MS 后截结束帧;
//     ④ 断言(A1–A5):两个中间帧与起始帧、结束帧都不同(效果确实在画),
//        结束帧与起始帧不同(主题确实翻了)。
//   相位 B(prefers-reduced-motion: reduce,新开页面从同一初始状态出发):
//     ⑤ 点击 toggle → 约 80ms 后截一帧 → 再等 RM_SETTLE_MS 截本相位落定结束帧;
//     ⑥ 断言(B1):80ms 帧与结束帧逐像素相等(瞬时完成)。
//     说明:「结束帧」取相位 B 自己的落定帧——no-preference 相位的结束帧带环境
//     动画状态(turbulence 沸腾 seed 已步进、water-fill 环境波相位),跨相位逐像素
//     不可比;同相位比较才直接证明「点击后 80ms 已是终态」。跨相位终态差异只作
//     INFO 诊断输出,不作门禁。
//   任一断言不满足 → exit 1;证据帧(整视口 PNG)落 out/theme-fx-proof/。
//
// 像素比较口径:所有断言在 [data-fx-stage] 的视口矩形内做(效果住在这里;全视口
// 口径会被页面级环境噪声「白送」差异,造成假通过)。证据 PNG 仍存整视口帧。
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
  // ask 步骤①:把舞台滚入视口(居中)
  await page.evaluate(() => {
    document.querySelector("[data-fx-stage]")?.scrollIntoView({ block: "center", inline: "center" });
  });
  await new Promise((r) => setTimeout(r, SCROLL_SETTLE_MS));
  return { page, url };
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

// ── 截帧:整视口 PNG,记录发起/完成时刻(相对相内时钟)──
export async function captureFrame(page, clock) {
  const t0 = performance.now() - clock;
  const png = await page.screenshot({ type: "png", captureBeyondViewport: false });
  const t1 = performance.now() - clock;
  return { png, t0, t1 };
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
    const info = await readStageInfo(page);
    if (!(info.durationMs > 0)) {
      throw new Error(
        `no-preference 下 data-fx-duration 应为正毫秒,实得 "${info.durationAttr ?? "(缺)"}"(demo 未给时长或把 reduce 误判到本相位)`,
      );
    }
    const D = info.durationMs;
    const clock = performance.now();
    // 指针先落到 toggle 上,等聚光 settle 并停帧——此后指针零移动,全相位共享同一聚光态
    await page.mouse.move(info.toggleCenter.x, info.toggleCenter.y, { steps: 1 });
    await new Promise((r) => setTimeout(r, SPOTLIGHT_SETTLE_MS));
    // 热身截帧:测本会话截图延迟,用于把中间帧的画面状态对准目标百分比
    const warm = await captureFrame(page, clock);
    const latency = Math.max(1, warm.t1 - warm.t0);
    const lead = Math.min(latency / 2, D * 0.12); // 发起提前量:使状态均值 ≈ 目标时刻

    const start = warm; // 起始帧直接复用热身帧(同一静止状态,零额外成本)
    const tClick0 = performance.now() - clock;
    await page.mouse.down({ button: "left" });
    await page.mouse.up({ button: "left" });
    const tClick1 = performance.now() - clock;

    // 调度锚点 = tClick1(demo 的 onClick 在 mouse.up 派发的 click 事件里同步起跑,
    // handler 时刻 ∈ [tClick0, tClick1],取 tClick1 最接近动画起点)
    const at = (targetMs) => {
      const wait = tClick1 + targetMs - (performance.now() - clock);
      return wait > 0 ? new Promise((r) => setTimeout(r, wait)) : Promise.resolve();
    };
    const mid35 = (async () => {
      await at(D * 0.35 - lead);
      return captureFrame(page, clock);
    })();
    const mid70 = (async () => {
      await at(D * 0.7 - lead);
      return captureFrame(page, clock);
    })();
    await at(D + END_SETTLE_MS);
    const end = await captureFrame(page, clock);
    const a35 = await mid35;
    const a70 = await mid70;
    const themeAfter = await page.evaluate(
      () => document.querySelector("[data-fx-stage]")?.getAttribute("data-fx-theme"),
    );
    await page.close();
    page = null;

    const rect = info.rect;
    const cmp = (name, fa, fb) => {
      const r = diffPngRegion(fa.png, fb.png, rect);
      add(
        `  [${r.diffPixels > 0 ? "DIFF" : "SAME"}] ${name} · 差 ${r.diffPixels}/${r.totalPixels} = ${(r.ratio * 100).toFixed(3)}%(区域 ${r.width}×${r.height})`,
      );
      return r;
    };
    add(
      `  [INFO] ${pageDef.id} · D=${D}ms 起始data-fx-theme=${info.themeAttr} 点击后=${themeAfter} toggle=${info.toggleCount}个 截图延迟≈${latency.toFixed(0)}ms lead=${lead.toFixed(0)}ms`,
    );
    add(
      `  [INFO] ${pageDef.id} · 帧时刻(相对点击,ms):起始 ${start.t1.toFixed(0)}(前) 35%[${a35.t0.toFixed(0)}→${a35.t1.toFixed(0)}] 70%[${a70.t0.toFixed(0)}→${a70.t1.toFixed(0)}] 结束 ${end.t0.toFixed(0)}→${end.t1.toFixed(0)}`,
    );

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
    const atB = (targetMs) => {
      const wait = targetMs - (performance.now() - clockB);
      return wait > 0 ? new Promise((r) => setTimeout(r, wait)) : Promise.resolve();
    };
    await atB(RM_CHECK_MS);
    const rm80 = await captureFrame(page, clockB);
    await atB(RM_CHECK_MS + RM_SETTLE_MS);
    const rmEnd = await captureFrame(page, clockB);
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
    const cross = diffPngRegion(end.png, rmEnd.png, rect);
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
    // 证据帧落盘(整视口 PNG)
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
    return { ok: failed.length === 0, lines, frames, metrics: { durationMs: D, latency, gates, results } };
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
