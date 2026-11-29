// demo-kit 确定性证明门禁(调研 22§7 R2-1 验收①;零新增依赖:仅既有
// devDependencies puppeteer-core + pngjs,浏览器用系统已装 Microsoft Edge 的
// headless 模式,启动/关闭/伺服做法与 scripts/check-visual.mjs 同源——
// msedge.exe 是启动器外壳,puppeteer.launch 握手必败,故同样自行 spawn Edge
// (--remote-debugging-port=0)轮询 DevToolsActivePort 再 puppeteer.connect())。
//
// 证明内容(逐项机器判定,阈值写死,无放宽旗标):
//   A · 确定性重放:两次完全独立的 Edge 会话(各自全新临时 profile、进程级重启),
//     打开 dist/motion/demo-clock/,同 seed(2026)+ 同 scrub 落点(step 24/96/168)
//     各截一帧画布,逐帧逐像素比对 exact=0(任一通道不等即败);
//   B · seed 敏感性:seed 4321 同 step 96 与 A 会话同帧比对,diff 必须 > 0
//     (不同 seed 画面不同——证明 seed 真的在驱动场景,不是摆设);
//   C · 控制条交互实证(每次会话内):RM(reduce)下初始暂停 → 点播放 step 前进 →
//     点暂停后 step 冻结 → scrub 到固定步后 step 读数逐字吻合(range aria-valuetext
//     同源)——控制条是真实 UI 驱动,不经任何测试后门;
//   D · webm 录制实测(支持时):点真实 REC 按钮、拦截 a[download] 捕获 blob,
//     实测字节数落 out/demo-kit-proof/demo-clock-record.webm;环境不支持
//     MediaRecorder 时按 R2-1 降级契约断言 REC 按钮整体缺席,并 SKIP 字节实测。
//
// 证据帧:全部落 out/demo-kit-proof/(run-1/run-2 的 step-24/96/168、seed-b-96、
// record.webm、proof-summary.json),默认必写(本门禁的产出物就是证据)。
//
// Edge 缺失:默认 exit 1 + 安装指引;ATLAS_ALLOW_NO_BROWSER=1 时打印 SKIP 并
// exit 0(沿用 check:visual 的放行约定,浏览器不可用环境不阻塞其余门禁)。
//
// 用法:node scripts/check-demo-kit.mjs          # 需先 astro build 出 dist
//       node scripts/check-demo-kit.mjs --out X  # 证据帧另存 X(默认 out/demo-kit-proof)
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

// base 单一事实来源:从 astro.config.mjs 文本读(与 check-visual/verify-dist 同口径)
const CONFIG_BASE =
  (readFileSync(join(root, "astro.config.mjs"), "utf8").match(/\bbase:\s*["']([^"']+)["']/) ?? [])[1] ?? "/";
const BASE = CONFIG_BASE.endsWith("/") ? CONFIG_BASE : `${CONFIG_BASE}/`;

const PAGE_REL = join("motion", "demo-clock", "index.html");
const PROOF_DIR = (() => {
  const i = process.argv.indexOf("--out");
  return i >= 0 && process.argv[i + 1] ? resolve(process.argv[i + 1]) : join(root, "out", "demo-kit-proof");
})();
const NAV_TIMEOUT_MS = 60_000;
const SETTLE_MS = 800;
const VIEWPORT = { width: 1440, height: 900, deviceScaleFactor: 1 };

// ── 证明常量(seed 与 scrub 落点写死:夹具确定性,见条目「参数敏感度」节)──
const SEED_MAIN = 2026;
const SEED_OTHER = 4321;
const SCRUB_STEPS = [24, 96, 168];
const PLAY_PROBE_MS = 700; // 点播放后允许推进的观察窗

// ── Edge 探测/启动/关闭:与 check-visual.mjs 同源(文件头说明的理由)──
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
        ? [process.env["ATLAS_EDGE_PATH"], "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"]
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
  "check-demo-kit 需要系统安装 Microsoft Edge(不自动下载浏览器)。",
  "  · Windows:安装 https://www.microsoft.com/edge (默认路径即可被自动探测);",
  "  · macOS:brew install --cask microsoft-edge;",
  "  · Linux:见 https://www.microsoft.com/edge/download;",
  "  · 非默认安装路径:设环境变量 ATLAS_EDGE_PATH 指向可执行文件;",
  "  · 无浏览器的 CI/沙盒环境:设 ATLAS_ALLOW_NO_BROWSER=1 → 本门禁 SKIP(exit 0)。",
].join("\n");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".map": "application/json",
};

function startStaticServer(distDir, base) {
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

async function launchEdge(edgePath) {
  const profileDir = mkdtempSync(join(tmpdir(), "uiux-atlas-demokit-"));
  const args = [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profileDir}`,
    // 确定性配方与 check-visual.mjs 完全同组(软件光栅/禁部分光栅/srgb/禁遮挡计算)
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
          /* 端点就绪但握手未通,继续轮询 */
        }
      }
    } catch {
      /* DevToolsActivePort 未生成,继续轮询 */
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  await rmRfResilient(profileDir);
  throw new Error("等待 Edge DevTools 端点超时(30s)— DevToolsActivePort 未生成");
}

/**
 * Windows 实测:Edge 子进程释放 profile 里的缓存句柄(Cache/No_Vary_Search/journal.baj
 * 等)晚于调试端点不可达,立即 rmSync 会 EBUSY。最多重试 6 次(共 ~3.6s),仍锁则
 * 告警并把临时目录留给系统清理——清理失败不是门禁判据,绝不因此 FAIL。
 */
async function rmRfResilient(dir) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      rmSync(dir, { recursive: true, force: true });
      return true;
    } catch (err) {
      if (attempt < 5) await new Promise((r) => setTimeout(r, 600));
      else console.error(`check-demo-kit:WARN — 临时 profile 清理失败(留待系统清理):${err?.code ?? err}`);
    }
  }
  return false;
}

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
      await rmRfResilient(profileDir);
      return;
    }
  }
  console.error(`check-demo-kit:WARN — Edge 调试端口 ${endpointPort} 关闭后仍可达,headless 进程可能残留`);
  await rmRfResilient(profileDir);
}

// ── 页面内驱动(全部走真实 UI,无测试后门)──
async function preparePage(browser, origin) {
  const page = await browser.newPage();
  await page.setViewport(VIEWPORT);
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
    { name: "prefers-color-scheme", value: "dark" },
  ]);
  await page.evaluateOnNewDocument((t) => {
    localStorage.setItem("atlas-theme", t);
  }, "dark");
  const url = `${origin}${BASE}motion/demo-clock/`;
  const res = await page.goto(url, { waitUntil: "networkidle0", timeout: NAV_TIMEOUT_MS });
  if (!res || res.status() !== 200) {
    throw new Error(`主文档 HTTP ${res ? res.status() : "无响应"}(期望 200):${url}`);
  }
  await page.evaluate(() => document.fonts.ready);
  // 等水合:demo 岛屿按 entryId 动态 import,轮询画布就绪
  await page.waitForSelector(".demo-stage canvas", { timeout: 20_000 });
  await new Promise((r) => setTimeout(r, SETTLE_MS));
  return { page, url };
}

/** React 受控输入的置值:原型 setter + input 事件(标准做法,直通 onChange) */
async function setNativeValue(page, selector, value) {
  await page.evaluate(
    (sel, val) => {
      const el = document.querySelector(sel);
      if (!el) throw new Error(`setNativeValue: ${sel} 不存在`);
      const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
      desc.set.call(el, String(val));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    },
    selector,
    value,
  );
}

const doubleRaf = (page) =>
  page.evaluate(
    () =>
      new Promise((done) => {
        requestAnimationFrame(() => requestAnimationFrame(() => done(true)));
      }),
  );
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function readStepText(page) {
  return page.evaluate(() => {
    const el = document.querySelector('[data-dkc="step"]');
    return el ? el.textContent.trim() : "";
  });
}

/**
 * 一轮完整会话:C(交互实证)+ A(固定 seed 三帧截图)+ 可选 B(seed-b 帧)。
 * 返回 { frames: Map<name, pngBuffer>, checks: [...命名断言结果], record: {...}|null }
 */
async function runSession(browser, origin, { withSeedB, withRecordProbe }) {
  const checks = [];
  const assert = (name, ok, detail) => {
    checks.push({ name, ok, detail });
    console.log(`  [${ok ? "PASS" : "FAIL"}] ${name}${detail ? ` — ${detail}` : ""}`);
  };

  const { page, url } = await preparePage(browser, origin);

  // ── C1:RM 下初始暂停(aria-pressed=false)──
  const initialPressed = await page.evaluate(() => {
    const btn = document.querySelector('[data-dkc="play"]');
    return btn ? btn.getAttribute("aria-pressed") : null;
  });
  assert("C1 RM 初始暂停(aria-pressed=false)", initialPressed === "false", `aria-pressed=${initialPressed}`);

  // ── C2:点播放 → step 前进 ──
  const before = Number((await readStepText(page)).split("/")[0]);
  await page.click('[data-dkc="play"]');
  await sleep(PLAY_PROBE_MS);
  const during = Number((await readStepText(page)).split("/")[0]);
  await page.click('[data-dkc="play"]'); // toggle → 暂停
  assert("C2 点播放 step 前进", during > before, `step ${before} → ${during}(${PLAY_PROBE_MS}ms 窗口)`);

  // ── C3:暂停后 step 冻结(两次读数一致)──
  const f1 = await readStepText(page);
  await sleep(300);
  const f2 = await readStepText(page);
  assert("C3 暂停后 step 冻结", f1 === f2, `${f1} / ${f2}`);

  // ── C4:seed 经真实输入框写入并生效(输入 4321 场景先行验证,再还原 2026)──
  if (withSeedB) {
    await setNativeValue(page, '[data-dkc="seed"]', SEED_OTHER);
    await doubleRaf(page);
    await sleep(120);
  }
  await setNativeValue(page, '[data-dkc="seed"]', SEED_MAIN);
  await doubleRaf(page);
  await sleep(120);

  // ── A:逐 scrub 落点截帧(确定性滚动协议:固定 scrollY + 吸顶遮挡守卫)──
  // 教训(首跑排查记录):elementHandle.screenshot 内部的 scrollIntoViewIfNeeded
  // 在「画布顶部贴近吸顶页头」时会截进 46px 页头(run-2 证据帧顶部出现导航条),
  // 裁剪框随会话间滚动差漂移 → 同帧不同字节。故改为:固定滚动落点(画布文档位
  // 置上方 200px)+ 守卫断言(画布顶缘必须低于页头底缘 + 视口内完整可见),
  // 违例即 FAIL,绝不比对被遮挡的帧。
  const frames = new Map();
  const canvas = await page.$(".demo-stage canvas");
  if (!canvas) throw new Error("会话内找不到 .demo-stage canvas(构建产物或水合异常)");
  await page.evaluate(() => {
    const c = document.querySelector(".demo-stage canvas");
    const docTop = c.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, Math.max(0, docTop - 200));
  });
  await sleep(200);
  /** 守卫 + 取景:画布必须完整在视口内且低于吸顶页头,违例即抛(绝不比对被遮挡帧) */
  const frameRect = async () => {
    const g = await page.evaluate(() => {
      const c = document.querySelector(".demo-stage canvas");
      const r = c.getBoundingClientRect();
      const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      return {
        x: r.x,
        y: r.y,
        width: r.width,
        height: r.height,
        headerBottom,
        scrollY: window.scrollY,
        viewportH: window.innerHeight,
      };
    });
    if (g.y < g.headerBottom + 2 || g.y + g.height > g.viewportH || g.width < 100) {
      throw new Error(
        `确定性截图守卫失败:rect.y=${g.y} 页头底=${g.headerBottom} 视口=${g.viewportH} scrollY=${g.scrollY} — 画布被遮挡或出视口`,
      );
    }
    return g;
  };
  const g0 = await frameRect();
  console.log(`  [scroll] scrollY=${g0.scrollY} rect.y=${Math.round(g0.y)} headerBottom=${Math.round(g0.headerBottom)}`);
  for (const step of SCRUB_STEPS) {
    await setNativeValue(page, '[data-dkc="scrub"]', step);
    await doubleRaf(page);
    await sleep(120);
    const expected = `${String(step).padStart(3, "0")}/240`;
    const shown = await readStepText(page);
    assert(`C4 scrub ${step} 落点读数`, shown === expected, `读数 ${shown} 期望 ${expected}`);
    // 每帧前重验守卫;截图走视口相对 clip + captureBeyondViewport:false——
    // 元素截图默认的全页捕获路径会把吸顶页头渲染进裁剪区(首跑排查实证),弃用
    await frameRect();
    const rect = await page.evaluate(() => {
      const r = document.querySelector(".demo-stage canvas").getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    });
    const png = await page.screenshot({ type: "png", clip: rect, captureBeyondViewport: false });
    frames.set(`step-${step}`, png);
    console.log(`  [shot] step-${step} (${png.length}B, ${sha256(png).slice(0, 8)})`);
  }

  // ── B:seed-b 帧(seed 4321 @ step 96)──
  let seedBFrame = null;
  if (withSeedB) {
    await setNativeValue(page, '[data-dkc="seed"]', SEED_OTHER);
    await doubleRaf(page);
    await sleep(120);
    await setNativeValue(page, '[data-dkc="scrub"]', 96);
    await doubleRaf(page);
    await sleep(120);
    await frameRect();
    const rect = await page.evaluate(() => {
      const r = document.querySelector(".demo-stage canvas").getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    });
    seedBFrame = await page.screenshot({ type: "png", clip: rect, captureBeyondViewport: false });
    frames.set("seed-b-96", seedBFrame);
    console.log(`  [shot] seed-b-96 (${seedBFrame.length}B, ${sha256(seedBFrame).slice(0, 8)})`);
  }

  // ── D:录制实测(点真实 REC,拦截 a[download])──
  let record = null;
  if (withRecordProbe) {
    const recSupported = await page.evaluate(() => {
      return (
        typeof MediaRecorder !== "undefined" &&
        typeof HTMLCanvasElement !== "undefined" &&
        typeof HTMLCanvasElement.prototype.captureStream === "function" &&
        MediaRecorder.isTypeSupported("video/webm")
      );
    });
    const recBtnPresent = await page.$('[data-dkc="record"]');
    if (!recSupported) {
      // 降级契约:不支持 → REC 整体缺席(验收②的降级路径)
      assert("D1 不支持录制时 REC 按钮降级隐藏", recBtnPresent === null, "MediaRecorder 不可用,按钮缺席即符合契约");
      record = { supported: false, buttonHidden: recBtnPresent === null };
    } else {
      assert("D1 支持录制时 REC 按钮在场", recBtnPresent !== null, "captureStream+MediaRecorder 可用");
      await page.evaluate(() => {
        if (window.__dkRecordHooked) return;
        window.__dkRecordHooked = true;
        window.__dkRecord = null;
        const orig = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
          if (this.download) {
            window.__dkRecord = { href: this.getAttribute("href") ?? "", name: this.download };
            return; // 捕获而不真正触发 headless 下载
          }
          return orig.call(this);
        };
      });
      await setNativeValue(page, '[data-dkc="seed"]', SEED_MAIN); // 录制复位主 seed:导出片段与默认态一致
      await setNativeValue(page, '[data-dkc="scrub"]', 96); // 录制会自行 scrubTo(0)+play
      await page.click('[data-dkc="record"]');
      const recDeadline = Date.now() + 25_000;
      while (Date.now() < recDeadline) {
        const got = await page.evaluate(() => window.__dkRecord);
        if (got) {
          const b64 = await page.evaluate(async (href) => {
            const blob = await (await fetch(href)).blob();
            const buf = await blob.arrayBuffer();
            let bin = "";
            const bytes = new Uint8Array(buf);
            for (let i = 0; i < bytes.length; i += 0x8000) {
              bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
            }
            return btoa(bin);
          }, got.href);
          const bytes = Buffer.from(b64, "base64");
          record = { supported: true, bytes: bytes.length, name: got.name };
          writeFileSync(join(PROOF_DIR, `${got.name}`), bytes);
          console.log(`  [rec] ${got.name} — ${bytes.length} bytes`);
          assert("D2 REC → webm blob 实测", bytes.length > 10_000, `${bytes.length} bytes(${got.name})`);
          break;
        }
        await sleep(500);
      }
      if (!record) {
        assert("D2 REC → webm blob 实测", false, "25s 内未捕获到下载 blob");
        record = { supported: true, bytes: 0, error: "no blob captured" };
      }
    }
  }

  await page.close();
  return { frames, checks, record, url };
}

function compareExact(aBuf, bBuf) {
  const a = PNG.sync.read(aBuf);
  const b = PNG.sync.read(bBuf);
  if (a.width !== b.width || a.height !== b.height) {
    return { equal: false, dimensionMismatch: true, diffPixels: -1, totalPixels: a.width * a.height };
  }
  let diff = 0;
  const da = a.data;
  const db = b.data;
  for (let i = 0; i < da.length; i += 4) {
    if (da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2] || da[i + 3] !== db[i + 3]) diff += 1;
  }
  return { equal: diff === 0, dimensionMismatch: false, diffPixels: diff, totalPixels: a.width * a.height };
}

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

// ═══ 主流程 ═══
if (!existsSync(join(dist, PAGE_REL))) {
  console.error(`dist missing: ${join(dist, PAGE_REL)} — run "pnpm -C uiux-atlas run build" first`);
  process.exit(1);
}

const edge = findEdgeExecutable();
if (!edge) {
  if (process.env.ATLAS_ALLOW_NO_BROWSER === "1") {
    console.log("check-demo-kit:SKIP — 未探测到 Microsoft Edge(ATLAS_ALLOW_NO_BROWSER=1,按 check:visual 同约定放行)");
    process.exit(0);
  }
  console.error("check-demo-kit:FAIL — 未探测到 Microsoft Edge\n" + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

const { server, port } = await startStaticServer(dist, BASE);
const origin = `http://127.0.0.1:${port}`;
mkdirSync(PROOF_DIR, { recursive: true });
console.log(`check-demo-kit:Edge = ${edge}`);
console.log(`check-demo-kit:dist 伺服 ${origin}${BASE}motion/demo-clock/(证据目录 ${PROOF_DIR})`);

let failures = 0;
const summary = { seedMain: SEED_MAIN, seedOther: SEED_OTHER, scrubSteps: SCRUB_STEPS, sessions: [], compares: [], record: null };

try {
  // ── 会话 1(run-1,含交互实证与录制实测)──
  let run1;
  {
    const { browser, profileDir, browserWSEndpoint } = await launchEdge(edge);
    const dbgPort = new URL(browserWSEndpoint).port;
    try {
      console.log("check-demo-kit:会话 1 — 交互实证 + seed 2026 三帧 + seed-b + 录制实测");
      run1 = await runSession(browser, origin, { withSeedB: true, withRecordProbe: true });
    } finally {
      await closeEdge(browser, profileDir, dbgPort); // 进程级重启:两次会话完全独立
    }
  }
  // ── 会话 2(run-2,仅交互实证 + seed 2026 三帧)──
  let run2;
  {
    const { browser, profileDir, browserWSEndpoint } = await launchEdge(edge);
    const dbgPort = new URL(browserWSEndpoint).port;
    try {
      console.log("check-demo-kit:会话 2 — 交互实证 + seed 2026 三帧(全新 profile,进程重启)");
      run2 = await runSession(browser, origin, { withSeedB: false, withRecordProbe: false });
    } finally {
      await closeEdge(browser, profileDir, dbgPort);
    }
  }

  for (const r of [run1, run2]) {
    for (const c of r.checks) {
      if (!c.ok) failures += 1;
    }
  }
  summary.sessions = [run1.url, run2.url];

  // ── A:逐帧 exact=0 比对 ──
  console.log("check-demo-kit:A · 两次会话逐帧比对(阈值 exact=0,无放宽)");
  for (const step of SCRUB_STEPS) {
    const name = `step-${step}`;
    const a = run1.frames.get(name);
    const b = run2.frames.get(name);
    const r = compareExact(a, b);
    const ok = r.equal && !r.dimensionMismatch;
    if (!ok) failures += 1;
    console.log(
      `  [${ok ? "PASS" : "FAIL"}] ${name} · diff ${r.diffPixels}/${r.totalPixels}px ${r.dimensionMismatch ? "(尺寸不一致!)" : `(exact=${r.diffPixels})`}`,
    );
    summary.compares.push({ frame: name, diffPixels: r.diffPixels, totalPixels: r.totalPixels, exact: r.equal });
  }

  // ── B:不同 seed 画面不同 ──
  {
    const a = run1.frames.get("step-96");
    const b = run1.frames.get("seed-b-96");
    const r = compareExact(a, b);
    const ok = !r.equal && !r.dimensionMismatch; // 必须不同
    if (!ok) failures += 1;
    console.log(
      `  [${ok ? "PASS" : "FAIL"}] seed ${SEED_OTHER} vs ${SEED_MAIN} @ step-96 · diff ${r.diffPixels}/${r.totalPixels}px(期望 > 0)`,
    );
    summary.compares.push({ frame: "seed-b-96", diffPixels: r.diffPixels, totalPixels: r.totalPixels, expectDifferent: true });
  }

  // ── D:录制结论 ──
  summary.record = run1.record;

  // ── 证据帧落盘(必写;两帧会话各自带前缀,seed-b 属会话 1)──
  for (const step of SCRUB_STEPS) {
    writeFileSync(join(PROOF_DIR, `run-1-step-${step}.png`), run1.frames.get(`step-${step}`));
    writeFileSync(join(PROOF_DIR, `run-2-step-${step}.png`), run2.frames.get(`step-${step}`));
  }
  writeFileSync(join(PROOF_DIR, "run-1-seed-b-96.png"), run1.frames.get("seed-b-96"));
} catch (err) {
  console.error(`check-demo-kit:FAIL — ${err?.message ?? err}`);
  server.close();
  process.exit(1);
}

writeFileSync(join(PROOF_DIR, "proof-summary.json"), JSON.stringify(summary, null, 2));
server.close();

if (failures > 0) {
  console.error(`check-demo-kit:FAIL — ${failures} 项断言未过(证据:${PROOF_DIR})`);
  process.exit(1);
}
console.log(`check-demo-kit:PASS — 两次会话逐帧 diff=0;不同 seed 画面不同;证据帧与 proof-summary.json 见 ${PROOF_DIR}`);
process.exit(0);
