// dist/ 视觉回归门禁(依赖仅 devDependencies:puppeteer-core + pngjs;浏览器用系统已装
// Microsoft Edge 的 headless 模式,不下载任何浏览器二进制)。
// 对十一张样页(6 → 10 → 11 扩容)做确定性截图,与 docs/visual-baseline/ 基线逐像素对比:
//   · 变化像素占比 ≤ 0.1% 通过(--threshold <百分比> 可覆盖,如 --threshold 0.05);
//   · Edge 探测/启动失败:默认 exit 1 并给出安装指引;ATLAS_ALLOW_NO_BROWSER=1 时
//     打印 SKIP 并 exit 0(即浏览器不可用的环境可放行其余门禁,视觉门禁自身跳过);
//   · --update 重建基线(覆盖 docs/visual-baseline/ 十一张 PNG);
//   · --out <目录> 额外把本次十张截图落盘(确定性证明 / 排查用)。
//
// 用法:
//   node scripts/check-visual.mjs                    # 对比基线(基线缺失按 FAIL 处理)
//   node scripts/check-visual.mjs --update           # 重建基线
//   node scripts/check-visual.mjs --threshold 0.05   # 临时放宽阈值(百分比)
//   node scripts/check-visual.mjs --out <目录>       # 截图另存(证明/排查)
//
// 确定性配方(六项,每次截图完全一致):
//   ① 视口 1440×900、deviceScaleFactor 1;headless 参数 --hide-scrollbars
//      (滚动条有无/宽度随平台主题变化,统一隐藏)+ --disable-gpu(软件光栅,逐字节稳定);
//   ② 主题经 evaluateOnNewDocument 在任何页面脚本执行前预置 localStorage("atlas-theme")
//      (与 Base.astro 防闪烁脚本同键),随后 prefers-color-scheme 同步 emulate 为目标主题;
//   ③ prefers-reduced-motion:reduce —— global.css §9 全局降级(动画/过渡时长压到 0.01ms、
//      .read-progress 隐藏)使页面静止在终态,动效天然冻结;
//   ④ waitUntil networkidle0(子资源全部到齐)后等 document.fonts.ready,再固定等 800ms
//      (unicode-range 分片字体的晚到兜底);
//   ⑤ 内置 node:http 静态服务器按 astro.config.mjs 的 base(/uiux-atlas)伺服 dist,
//      随机端口,不走网络;
//   ⑥ 每次运行全新临时浏览器 profile(mkdtemp),无历史状态泄漏。
//
// Edge 启动方式(Windows 实测,Edg/158.0.4370.33):msedge.exe 是启动器外壳——
// puppeteer.launch() 会在 ~200ms 内观察到进程 exit 0(真正的浏览器作为独立子进程
// 存活,stderr 管道不随交),导致握手失败。故本脚本自行 spawn Edge
// (--remote-debugging-port=0),轮询 user-data-dir 下的 DevToolsActivePort 拿到
// ws 端点,再 puppeteer.connect();退出经 CDP Browser.close 并复核端点已关。
//
// 稳定性纪律:基线只允许在「同构建连跑两次、第二次与第一次截图逐字节 diff = 0」的
// 证明成立后落盘(用 --out 两目录 + 哈希对比验证);证明不成立时先排查
// (字体未就绪 → 加大 settle;动效未冻结 → 检查 RM 规则覆盖;滚动条差异 → 确认
// --hide-scrollbars 生效),修复后重证,再 --update。
//
// 默认不写任何文件(与 check-perf/check-layout 同口径);仅 --update 写基线、
// --out 写截图、FAIL 时写排查产物到 out/visual-fail/。
// 检查顺序:check:all 末尾(最后一步;浏览器不可用环境的放行语义不影响前置门禁)。
//
// ═══ 稳定性排查记录(2026-11-24,Edg/158.0.4370.33 @ win32,1440×900@1x)═══
// 首轮双跑:motion/resources/trends/styles-glassmorphism 四页逐字节相同;
// 首页 dark/light 两页各 76/151 像素 ±1 通道差,全部落在 hero 玻璃演示面板
// 四个圆角边缘(x765-1335)。定位过程:
//   · 同页连截两次 diff=0 → 排除持续动画/时钟内容(合成完成后光栅稳定);
//   · 同一会话重开页连截 5 次,3/5 相同 → 差异在「每次加载的首次合成相位」,
//     排除跨运行环境漂移;
//   · 差异均为通道 ±1 的 AA 边缘抖动 → backdrop-filter + border-radius 的
//     部分光栅(partial raster)按 damage 决定瓦片集合,加载期过渡布局
//     (字体/图片就位前)的瓦片残留进入终帧。
// 修复组合(实测 6 会话 × 6 页全部逐字节一致,含六页顺序复现):
//   ① --disable-partial-raster(--run-all-compositor-stages-before-draw 虽也
//      有效,但实测令 Page.captureScreenshot 间歇性等待完整帧而超时,弃用);
//   ② --force-color-profile=srgb + 禁 CalculateNativeWinOcclusion(遮挡判定
//      影响 raster 集合);
//   ③ 截图前视口 ±1px 往返(1440×900→901→900)强制终视口全量重排重栅,
//      消除任何过渡布局瓦片残留(与 canonical 哈希逐字节一致)。
// 另:Edge 探测即 msedge.exe 启动器 ~200ms 交接退出(exit 0),故用
//    spawn + DevToolsActivePort + puppeteer.connect(见 launchEdge)。
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { PNG } from "pngjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const dist = join(root, "dist");
const BASELINE_DIR = join(root, "docs", "visual-baseline");
const FAIL_DIR = join(root, "out", "visual-fail");

// base 同 check-perf 口径:从 astro.config.mjs 文本读(单一事实来源,不复制常量)
const CONFIG_BASE =
  (readFileSync(join(root, "astro.config.mjs"), "utf8").match(/\bbase:\s*["']([^"']+)["']/) ?? [])[1] ?? "/";
const BASE = CONFIG_BASE.endsWith("/") ? CONFIG_BASE : `${CONFIG_BASE}/`;

// ── 十一张样页(10 → 11 扩容):原十张 + graph dark(知识图谱页,交互改造后
//    也纳入视觉基线);前 10 张全部 zh(默认语言,无 /en 前缀),末张为 en 首页 light ──
const PAGES = [
  { name: "home-dark", rel: "index.html", theme: "dark", label: "首页 dark" },
  { name: "home-light", rel: "index.html", theme: "light", label: "首页 light" },
  { name: "styles-glassmorphism-dark", rel: "styles/glassmorphism/index.html", theme: "dark", label: "styles/glassmorphism dark" },
  { name: "motion-dark", rel: "motion/index.html", theme: "dark", label: "motion 分类 dark" },
  { name: "resources-dark", rel: "resources/index.html", theme: "dark", label: "resources dark" },
  { name: "trends-dark", rel: "trends/index.html", theme: "dark", label: "trends dark" },
  { name: "recipes-glass-card-pro-dark", rel: "recipes/glass-card-pro/index.html", theme: "dark", label: "recipes/glass-card-pro dark" },
  { name: "paths-path-zero-to-glass-dark", rel: "paths/path-zero-to-glass/index.html", theme: "dark", label: "paths/path-zero-to-glass dark" },
  { name: "components-dark", rel: "components/index.html", theme: "dark", label: "components 分类 dark" },
  { name: "graph-dark", rel: "graph/index.html", theme: "dark", label: "graph dark" },
  { name: "en-home-light", rel: "en/index.html", theme: "light", label: "en 首页 light" },
];

const VIEWPORT = { width: 1440, height: 900, deviceScaleFactor: 1 };
const SETTLE_MS = 800; // document.fonts.ready 之后的固定兜底等待(确定性配方 ④)
const DEFAULT_THRESHOLD_PCT = 0.1; // 变化像素占比 ≤ 0.1% 通过(ask 阈值)
const NAV_TIMEOUT_MS = 60_000;

// ── 参数解析 ──
function parseArgs(argv) {
  const args = { update: false, thresholdPct: DEFAULT_THRESHOLD_PCT, out: null };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--update") args.update = true;
    else if (a === "--threshold") {
      const v = Number(argv[++i]);
      if (!Number.isFinite(v) || v < 0 || v > 100) {
        console.error(`check-visual:--threshold 需为 0~100 的百分比数值,收到:${argv[i]}`);
        process.exit(2);
      }
      args.thresholdPct = v;
    } else if (a.startsWith("--threshold=")) {
      const v = Number(a.slice("--threshold=".length));
      if (!Number.isFinite(v) || v < 0 || v > 100) {
        console.error(`check-visual:--threshold 需为 0~100 的百分比数值,收到:${a}`);
        process.exit(2);
      }
      args.thresholdPct = v;
    } else if (a === "--out") args.out = argv[++i] ?? "";
    else if (a.startsWith("--out=")) args.out = a.slice("--out=".length);
    else {
      console.error(`未知参数:${a}(支持 --update / --threshold <pct> / --out <目录>)`);
      process.exit(2);
    }
  }
  return args;
}

// ── Edge 探测:ATLAS_EDGE_PATH 优先,再按平台惯例路径 ──
function findEdgeExecutable() {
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

const NO_BROWSER_GUIDANCE = [
  "check-visual 需要系统安装 Microsoft Edge(不自动下载浏览器)。",
  "  · Windows:安装 https://www.microsoft.com/edge (默认路径即可被自动探测);",
  "  · macOS:brew install --cask microsoft-edge;",
  "  · Linux:见 https://www.microsoft.com/edge/download (apt/rpm 源);",
  "  · 非默认安装路径:设环境变量 ATLAS_EDGE_PATH 指向可执行文件",
  "    (如 Windows: ATLAS_EDGE_PATH=\"C:\\\\Program Files (x86)\\\\Microsoft\\\\Edge\\\\Application\\\\msedge.exe\");",
  "  · 无浏览器的 CI/沙盒环境:设 ATLAS_ALLOW_NO_BROWSER=1 → 本门禁 SKIP(exit 0),其余门禁不受影响。",
].join("\n");

// ── 内置静态服务器(node:http;按 base 伺服 dist,防目录穿越)──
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

function startStaticServer(distDir, base) {
  const server = createServer((req, res) => {
    try {
      let pathname = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
      pathname = pathname.replace(/^\/{2,}/, "/"); // 防重复斜杠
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

// ── Edge 启动(spawn + DevToolsActivePort + connect;理由见文件头说明)──
async function launchEdge(edgePath) {
  const profileDir = mkdtempSync(join(tmpdir(), "uiux-atlas-visual-"));
  const args = [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profileDir}`,
    // 确定性配方 ①:软件光栅 + 统一隐藏滚动条;合成器确定性组
    // (--disable-partial-raster 禁按 damage 的部分光栅 + --force-color-profile=srgb
    //  + 禁原生窗口遮挡计算)消除「backdrop-filter 圆角面板随首次合成相位
    //  ±1 通道抖动」——实测排查见文件头「稳定性排查记录」。
    // 注:--run-all-compositor-stages-before-draw 实测会让 Page.captureScreenshot
    // 间歇性等待永不到来的完整帧而超时(180s protocolTimeout),实测弃用;
    // 改用 capturePage 里的视口抖动(见注释)在截图前强制终态全量重栅。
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

// 关闭:CDP Browser.close 后复核调试端点已关(启动器交接导致拿不到子进程 PID,
// 不用 taskkill 以免误杀用户正在使用的 Edge;端点未关则如实告警)
async function closeEdge(browser, profileDir, endpointPort) {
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
  console.error(`check-visual:WARN — Edge 调试端口 ${endpointPort} 关闭后仍可达,headless 进程可能残留`);
}

// ── 单页确定性截图 ──
async function capturePage(browser, origin, base, pageDef) {
  const page = await browser.newPage();
  await page.setViewport(VIEWPORT);
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
    { name: "prefers-color-scheme", value: pageDef.theme },
  ]);
  // 主题预置:先于页面任何脚本(Base.astro 防闪烁脚本读同一键),首帧即目标主题
  await page.evaluateOnNewDocument((t) => {
    localStorage.setItem("atlas-theme", t);
  }, pageDef.theme);
  const url = `${origin}${base}${pageDef.rel === "index.html" ? "" : pageDef.rel.replace(/index\.html$/, "")}`;
  const t0 = Date.now();
  const mainRes = await page.goto(url, { waitUntil: "networkidle0", timeout: NAV_TIMEOUT_MS });
  // 门禁自保:主文档非 200(404/400/bad request 页)直接判失败,绝不把错误页截成"稳定基线"
  if (!mainRes || mainRes.status() !== 200) {
    throw new Error(`主文档 HTTP ${mainRes ? mainRes.status() : "无响应"}(期望 200):${url}`);
  }
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, SETTLE_MS));
  // 视口抖动:±1px 往返强制终态(1440×900)完整重排 + 全量重栅,消除「加载期
  // 过渡布局的瓦片残留」;与 --disable-partial-raster 组合保证截图帧一律为
  // 终视口下从零光栅的结果(实测与 canonical 哈希一致,P2 组 3 会话 × 6 页稳定)
  await page.setViewport({ ...VIEWPORT, height: VIEWPORT.height + 1 });
  await page.setViewport({ ...VIEWPORT });
  await new Promise((r) => setTimeout(r, SETTLE_MS / 4));
  const png = await page.screenshot({ type: "png" });
  await page.close();
  return { png, url, ms: Date.now() - t0 };
}

// ── 像素对比(任意通道不等即计一次变化)──
function comparePng(aBuf, bBuf) {
  const a = PNG.sync.read(aBuf);
  const b = PNG.sync.read(bBuf);
  if (a.width !== b.width || a.height !== b.height) {
    return { dimensionMismatch: true, widthA: a.width, heightA: a.height, widthB: b.width, heightB: b.height };
  }
  let diff = 0;
  const data = a.data;
  const ref = b.data;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] !== ref[i] || data[i + 1] !== ref[i + 1] || data[i + 2] !== ref[i + 2] || data[i + 3] !== ref[i + 3]) diff += 1;
  }
  const total = a.width * a.height;
  return { dimensionMismatch: false, diffPixels: diff, totalPixels: total, ratio: diff / total };
}

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

// ── 主流程 ──
const args = parseArgs(process.argv.slice(2));
const threshold = args.thresholdPct / 100;

if (!existsSync(dist)) {
  console.error(`dist missing: ${dist} — run "pnpm -C uiux-atlas run build" first`);
  process.exit(1);
}

const edge = findEdgeExecutable();
if (!edge) {
  if (process.env.ATLAS_ALLOW_NO_BROWSER === "1") {
    console.log("check-visual:SKIP — 未探测到 Microsoft Edge(ATLAS_ALLOW_NO_BROWSER=1,按约定放行)");
    process.exit(0);
  }
  console.error("check-visual:FAIL — 未探测到 Microsoft Edge\n" + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

let serverHandle;
try {
  serverHandle = await startStaticServer(dist, BASE);
} catch (err) {
  console.error(`check-visual:FAIL — 本地静态服务器启动失败:${err?.message ?? err}`);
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
    console.log(`check-visual:SKIP — Edge 启动失败(ATLAS_ALLOW_NO_BROWSER=1,按约定放行):${err?.message ?? err}`);
    process.exit(0);
  }
  console.error(`check-visual:FAIL — Edge 启动失败:${err?.message ?? err}\n` + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

console.log(`check-visual:Edge = ${edge}`);
console.log(`check-visual:dist 静态伺服 ${origin}${BASE}(阈值 ${args.thresholdPct.toFixed(4)}%)`);

const outDir = args.out ? resolve(args.out) : null;
if (outDir) mkdirSync(outDir, { recursive: true });

const captured = [];
try {
  for (const pageDef of PAGES) {
    const { png, url, ms } = await capturePage(browser, origin, BASE, pageDef);
    captured.push({ pageDef, png, url, ms });
    if (outDir) {
      const p = join(outDir, `${pageDef.name}.png`);
      writeFileSync(p, png);
      console.log(`  [shot] ${pageDef.name} → ${p} (${png.length}B, ${ms}ms, ${sha256(png).slice(0, 8)})`);
    } else {
      console.log(`  [shot] ${pageDef.name} (${png.length}B, ${ms}ms, ${sha256(png).slice(0, 8)})`);
    }
  }
  } catch (err) {
    await closeEdge(browser, profileDir, debugPort);
    server.close();
    console.error(`check-visual:FAIL — 截图阶段失败:${err?.message ?? err}`);
    process.exit(1);
  }
await closeEdge(browser, profileDir, debugPort);
server.close();

// ── 基线落盘(--update)或对比 ──
if (args.update) {
  mkdirSync(BASELINE_DIR, { recursive: true });
  for (const { pageDef, png } of captured) {
    const p = join(BASELINE_DIR, `${pageDef.name}.png`);
    writeFileSync(p, png);
  }
  console.log(`check-visual:UPDATE — 基线已重建:${BASELINE_DIR}(${captured.length} 张)`);
  console.log("check-visual:PASS — --update 模式不执行对比(基线重建即视为新参考)");
  process.exit(0);
}

let failures = 0;
for (const { pageDef, png } of captured) {
  const baselinePath = join(BASELINE_DIR, `${pageDef.name}.png`);
  if (!existsSync(baselinePath)) {
    failures += 1;
    console.log(`  [FAIL] ${pageDef.label} · 基线缺失(${baselinePath})—— 首次建立请运行 --update(须先通过双跑稳定性证明)`);
    continue;
  }
  const baselineBuf = readFileSync(baselinePath);
  const r = comparePng(baselineBuf, png);
  if (r.dimensionMismatch) {
    failures += 1;
    console.log(
      `  [FAIL] ${pageDef.label} · 尺寸不一致 基线 ${r.widthB}×${r.heightB} vs 本次 ${r.widthA}×${r.heightA} —— 视口/滚动条/缩放配置漂移,排查后 --update`,
    );
    mkdirSync(FAIL_DIR, { recursive: true });
    writeFileSync(join(FAIL_DIR, `${pageDef.name}.png`), png);
    continue;
  }
  const pct = r.ratio * 100;
  const ok = r.ratio <= threshold;
  console.log(
    `  [${ok ? "PASS" : "FAIL"}] ${pageDef.label} · 变化像素 ${r.diffPixels}/${r.totalPixels} = ${pct.toFixed(6)}%(阈值 ${(threshold * 100).toFixed(4)}%)`,
  );
  if (!ok) {
    failures += 1;
    mkdirSync(FAIL_DIR, { recursive: true });
    writeFileSync(join(FAIL_DIR, `${pageDef.name}.png`), png);
  }
}

if (failures > 0) {
  console.error(`check-visual:FAIL — ${failures}/${captured.length} 页未过基线(排查产物:out/visual-fail/)`);
  process.exit(1);
}
console.log(`check-visual:PASS — ${captured.length} 页全部通过视觉基线对比`);
process.exit(0);
