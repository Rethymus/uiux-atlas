// 共享确定性截图基建(唯一实现,check-visual.mjs / shoot-audit.mjs 同源引用):
//   · Edge 探测与启动(msedge.exe 是启动器外壳,须 spawn + DevToolsActivePort + connect);
//   · 内置 node:http 静态伺服(按 astro.config.mjs 的 base 伺服 dist,防目录穿越);
//   · 单页确定性截图(六项配方,见下)与逐像素对比(pngjs)。
// 依赖仅 devDependencies 已有的 puppeteer-core + pngjs;浏览器用系统已装
// Microsoft Edge 的 headless 模式,不下载任何浏览器二进制。
//
// 确定性配方(六项,每次截图完全一致):
//   ① 视口(桌面 1440×900 / 移动端 360×740)、deviceScaleFactor 1;headless 参数
//      --hide-scrollbars(滚动条有无/宽度随平台主题变化,统一隐藏)+ --disable-gpu
//      (软件光栅,逐字节稳定);
//   ② 主题经 evaluateOnNewDocument 在任何页面脚本执行前预置 localStorage("atlas-theme")
//      (与 Base.astro 防闪烁脚本同键),随后 prefers-color-scheme 同步 emulate 为目标主题;
//   ③ prefers-reduced-motion:reduce —— global.css §9 全局降级(动画/过渡时长压到 0.01ms、
//      .read-progress 隐藏)使页面静止在终态,动效天然冻结;
//   ④ waitUntil networkidle0(子资源全部到齐)后等 document.fonts.ready,再固定等 800ms
//      (unicode-range 分片字体的晚到兜底);
//   ⑤ 内置 node:http 静态服务器按 astro.config.mjs 的 base(/uiux-atlas)伺服 dist,
//      随机端口,不走网络;
//   ⑥ 每次运行全新临时浏览器 profile(mkdtemp),无历史状态泄漏。
//   可选第七步(调用方按需,不传则整步不触发,行为与从前逐字节一致):
//      pageDef.scrollY = 非负数(px)——「先滚动到指定位置再截」,给首屏视口外的区域
//      (条目页「下一步学什么」面板、配方/路径页尾互链面板)取证;超出页面可滚动
//      范围时浏览器自行落到页底。滚动会把 loading="lazy" 资源拉进加载距离,故滚动后
//      等网络重新空闲;视口抖动的 +1px 相位会把贴底的滚动位临时钳掉 1px(实测本机
//      Edge 在视口复原后自行弹回),抖动后仍复核一次并按需复位作兜底,保证同一清单项
//      每次落在同一文档位。
//
// Edge 启动方式(Windows 实测,Edg/158.0.4370.33):msedge.exe 是启动器外壳——
// puppeteer.launch() 会在 ~200ms 内观察到进程 exit 0(真正的浏览器作为独立子进程
// 存活,stderr 管道不随交),导致握手失败。故本模块自行 spawn Edge
// (--remote-debugging-port=0),轮询 user-data-dir 下的 DevToolsActivePort 拿到
// ws 端点,再 puppeteer.connect();退出经 CDP Browser.close 并复核端点已关。
//
// 稳定性排查记录(2026-11-24,Edg/158.0.4370.33 @ win32,1440×900@1x):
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
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import puppeteer from "puppeteer-core";
import { PNG } from "pngjs";

export const SETTLE_MS = 800; // document.fonts.ready 之后的固定兜底等待(确定性配方 ④)
export const NAV_TIMEOUT_MS = 60_000;
export const DESKTOP_VIEWPORT = { width: 1440, height: 900, deviceScaleFactor: 1 };
export const COMPACT_VIEWPORTS = [
  { width: 320, height: 740, deviceScaleFactor: 1 },
  { width: 390, height: 844, deviceScaleFactor: 1 },
  { width: 768, height: 1024, deviceScaleFactor: 1 },
  { width: 1440, height: 900, deviceScaleFactor: 1 },
];

// base 同 check-perf 口径:从 astro.config.mjs 文本读(单一事实来源,不复制常量)
export function readConfigBase(root) {
  const base =
    (readFileSync(join(root, "astro.config.mjs"), "utf8").match(/\bbase:\s*["']([^"']+)["']/) ?? [])[1] ?? "/";
  return base.endsWith("/") ? base : `${base}/`;
}

// ── Edge 探测:ATLAS_EDGE_PATH 优先,再按平台惯例路径 ──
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
  "截图基建需要系统安装 Microsoft Edge(不自动下载浏览器)。",
  "  · Windows:安装 https://www.microsoft.com/edge (默认路径即可被自动探测);",
  "  · macOS:brew install --cask microsoft-edge;",
  "  · Linux:见 https://www.microsoft.com/edge/download (apt/rpm 源);",
  "  · 非默认安装路径:设环境变量 ATLAS_EDGE_PATH 指向可执行文件",
  "    (如 Windows: ATLAS_EDGE_PATH=\"C:\\\\Program Files (x86)\\\\Microsoft\\\\Edge\\\\Application\\\\msedge.exe\");",
  "  · 无浏览器的 CI/沙盒环境:视觉门禁设 ATLAS_ALLOW_NO_BROWSER=1 → SKIP(exit 0)。",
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

export function startStaticServer(distDir, base) {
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
export async function launchEdge(edgePath) {
  const profileDir = mkdtempSync(join(tmpdir(), "uiux-atlas-shot-"));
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

/**
 * Windows 实测:Edge 子进程释放 profile 里的缓存句柄(Cache/No_Vary_Search/journal.baj
 * 等)晚于调试端点不可达,立即 rmSync 会 EBUSY。最多重试 6 次(共 ~3.6s),仍锁则
 * 告警并把临时目录留给系统清理——清理失败不是门禁判据,绝不因此 FAIL。
 * (源自 check-demo-kit 的同款实现,归并为全仓唯一版本。)
 */
export async function rmRfResilient(dir) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      rmSync(dir, { recursive: true, force: true });
      return true;
    } catch (err) {
      if (attempt < 5) await new Promise((r) => setTimeout(r, 600));
      else console.error(`shot:WARN — 临时 profile 清理失败(留待系统清理):${err?.code ?? err}`);
    }
  }
  return false;
}

// 关闭:CDP Browser.close 后复核调试端点已关(启动器交接导致拿不到子进程 PID,
// 不用 taskkill 以免误杀用户正在使用的 Edge;端点未关则如实告警)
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
      await rmRfResilient(profileDir);
      return;
    }
  }
  console.error(`shot:WARN — Edge 调试端口 ${endpointPort} 关闭后仍可达,headless 进程可能残留`);
}

// ── 固定等待(各 check 脚本本地 setTimeout 包装的单源;体内表达式与各原实现逐字一致)──
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── 页面装载配方(networkidle0 → 主文档 200 守卫 → fonts.ready → SETTLE_MS)──
// check-demos / check-demo-kit / check-demo-tour / check-theme-fx 的同款导航序列
// 单源化(与 capturePage 开头同配方,但截图路径保持自己的内联实现不动,逐字节
// 风险为零)。主文档非 200 抛 MainDocStatusError(消息文本与各脚本原内联实现逐字
// 相同;check-demos 据此映射为 EntryStop("load-failed|…"),其余脚本直接判败);
// 导航/沉降超时按 puppeteer 原样抛 TimeoutError,调用方按需分流。
export class MainDocStatusError extends Error {
  constructor(status, url) {
    super(`主文档 HTTP ${status ?? "无响应"}(期望 200):${url}`);
    this.name = "MainDocStatusError";
    this.status = status ?? null;
  }
}

export async function gotoAndSettle(page, url) {
  const res = await page.goto(url, { waitUntil: "networkidle0", timeout: NAV_TIMEOUT_MS });
  if (!res || res.status() !== 200) throw new MainDocStatusError(res ? res.status() : null, url);
  await page.evaluate(() => document.fonts.ready);
  await sleep(SETTLE_MS);
}

// ── React 受控输入置值(页面侧自包含函数:可直接作为 page.$eval/evaluate 的回调被
//    puppeteer 序列化执行,不得引用 Node 侧变量)。HTMLInputElement.prototype 原型
//    setter 绕过 React 对 value 属性的拦截,再补发 input/change 事件——直通
//    onChange → store.set,是 React 受控输入的标准置值路径。
//    (check-demo-kit / check-specimen-bench 的同款实现单源化。)
export function setNativeValue(el, value) {
  const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  desc.set.call(el, String(value));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

// ── 等两帧(requestAnimationFrame ×2):让 React 提交 + 重绘落到合成帧 ──
export const doubleRaf = (page) =>
  page.evaluate(
    () =>
      new Promise((done) => {
        requestAnimationFrame(() => requestAnimationFrame(() => done(true)));
      }),
  );

// ── 单页确定性截图(pageDef:{ rel, theme, width?, height?, scrollY? };
//    width/height 缺省 1440×900,即常规基线视口,行为与抽取前逐字节一致;
//    scrollY 缺省 = 不滚动)──
export async function capturePage(browser, origin, base, pageDef) {
  const viewport = {
    width: pageDef.width ?? DESKTOP_VIEWPORT.width,
    height: pageDef.height ?? DESKTOP_VIEWPORT.height,
    deviceScaleFactor: 1,
  };
  // 可选固定滚动位(px,文档纵向绝对位;缺省不滚动)。类型在这里就把关:
  // 清单里写成字符串/"bottom" 之类的值不会被静默当成 0
  const hasScrollY = pageDef.scrollY !== undefined && pageDef.scrollY !== null;
  if (hasScrollY && (typeof pageDef.scrollY !== "number" || !Number.isFinite(pageDef.scrollY) || pageDef.scrollY < 0)) {
    throw new Error(`capturePage:scrollY 须为非负有限数(px),收到:${JSON.stringify(pageDef.scrollY)}(${pageDef.rel})`);
  }
  const page = await browser.newPage();
  await page.setViewport(viewport);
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
  // readme-3(视觉精修 R5 二轮):可选固定滚动位(pageDef.scrollY,px)——折叠裁切
  // 线落在留白/图内而非交互控件正中(如 360 条目页曾把背景切换 tab 行从纵向正中
  // 切平)。滚动在字体就绪后、视口抖动前一次性执行;sticky 头部照常吸顶,RM 已
  // 模拟(无入场动画),scrollY 固定 → 帧确定性不破(与 viewport 抖动同一确定性配方)
  let scrollY = 0;
  if (hasScrollY) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), pageDef.scrollY);
    // 滚动会把 loading="lazy" 资源拉进加载距离:等网络重新空闲再走固定沉降,
    // 截帧不抢在它们到齐之前(超时则照常继续,由固定沉降兜底)
    await page.waitForNetworkIdle({ idleTime: 100, timeout: NAV_TIMEOUT_MS }).catch(() => {});
    await new Promise((r) => setTimeout(r, SETTLE_MS / 2));
  }
  // 视口抖动:±1px 往返强制终态完整重排 + 全量重栅,消除「加载期
  // 过渡布局的瓦片残留」;与 --disable-partial-raster 组合保证截图帧一律为
  // 终视口下从零光栅的结果(实测与 canonical 哈希一致,P2 组 3 会话 × 6 页稳定)
  await page.setViewport({ ...viewport, height: viewport.height + 1 });
  await page.setViewport({ ...viewport });
  await new Promise((r) => setTimeout(r, SETTLE_MS / 4));
  if (hasScrollY) {
    // 抖动的 +1px 会改变可滚动上限:贴底滚动位在该相位被钳掉 1px(实测 1884→1883,
    // 本机 Edge 视口复原后自行弹回 1884)——这里复核并按需复位,作为不依赖引擎
    // 自恢复的兜底,同一清单项每次落在同一文档位
    const moved = await page.evaluate((y) => {
      if (Math.abs(window.scrollY - y) > 0.5) {
        window.scrollTo({ top: y, behavior: "instant" });
        return true;
      }
      return false;
    }, pageDef.scrollY);
    if (moved) await new Promise((r) => setTimeout(r, SETTLE_MS / 4));
    scrollY = await page.evaluate(() => window.scrollY);
  }
  const png = await page.screenshot({ type: "png" });
  await page.close();
  return { png, url, ms: Date.now() - t0, scrollY };
}

// ── 像素对比(任意通道不等即计一次变化)──
export function comparePng(aBuf, bBuf) {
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

export const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
