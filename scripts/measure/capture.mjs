// V20 阶段 1|测量台架·捕获轨(几何+像素双轨;虚拟时间确定性步进)
// 用法:
//   node scripts/measure/capture.mjs --entry components/blocking-loading \
//     --stimulus blocking-loading --duration 3000 --steps 60 \
//     --watch ".bl-overlay" --watch ".bl-ring" \
//     --out out/design-study/v20/measurements/blocking-loading
// 虚拟时间协议:导航前 pause → load 后放行 2s 水合预算 → 采样 t0 → 注入触发 →
// 逐 budget 放行(duration/steps),每步到期先采样再续期(Emulation.virtualTimeBudgetExpired)。
// 确定性纪律:双跑几何时间线与帧哈希逐条一致。
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { startStaticServer, launchEdge, findEdgeExecutable } from "../lib/shot.mjs";
import puppeteer from "puppeteer-core";

const args = process.argv.slice(2);
const arg = (name, def = undefined) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

const entry = arg("entry");
const stimulus = arg("stimulus");
const durationMs = Number(arg("duration", "3000"));
const steps = Number(arg("steps", "60"));
const watch = [];
for (let i = 0; i < args.length; i++) if (args[i] === "--watch") watch.push(args[i + 1]);
const outDir = resolve(arg("out", join(root, "out", "design-study", "v20", "measurements", entry.replaceAll("/", "_"))));

if (!entry || !stimulus || watch.length === 0) {
  console.error("usage: capture.mjs --entry <cat/slug> --stimulus <name> --duration <ms> --steps <n> --watch sel [--watch sel2] --out dir");
  process.exit(2);
}

const trigger = readFileSync(join(root, "scripts", "measure", "stimuli", `${stimulus}.js`), "utf8");
mkdirSync(outDir, { recursive: true });

const edgePath = findEdgeExecutable();
if (!edgePath) { console.error("edge not found"); process.exit(1); }
const { server, port } = await startStaticServer(join(root, "dist"), "/uiux-atlas/");
const { browser, browserWSEndpoint } = await launchEdge(edgePath);
const base = "/uiux-atlas";
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

const cdp = await page.createCDPSession();
await cdp.send("Page.enable");
await cdp.send("Runtime.enable");

const pauseAnim = args.includes("--pause-anim");
const sampleExpr = `
(() => {
  const out = {};
  for (const sel of ${JSON.stringify(watch)}) {
    const el = document.querySelector(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    out[sel] = { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2), opacity: +Number(cs.opacity).toFixed(3) };
  }
  const anims = document.getAnimations().map((a) => ({
    id: a.id || a.constructor.name,
    state: a.playState,
    progress: a.effect?.getComputedTiming?.().progress ?? null,
    ct: a.currentTime === null ? null : +String(a.currentTime).replace("ms", ""),
  }));
  return JSON.stringify({ t: Math.round(performance.now()), elements: out, anims });
})()
`;

let exitCode = 0;
try {
  // ① 正常导航与水合(真实时间);等待岛屿挂载
  await page.goto(`${"http://127.0.0.1:" + port}${base}/${entry}/`, { waitUntil: "load", timeout: 60000 });
  if (watch[0]) await page.waitForSelector(watch[0], { timeout: 30000 });

  // ② 时钟垫片:冻结动画源时钟(performance.now),触发后由台架手动推进。
  //    依据:探针实测 motion 系动画不跟随 CDP 虚拟时间,只跟真实时钟——
  //    垫片让动画看到的 dt 精确等于步长(rAF 真实节拍,时间值受控),JS 时钟动画通吃。
  await page.evaluate(() => {
    window.__vnow = performance.now();
    const proto = Object.getPrototypeOf(performance);
    Object.defineProperty(proto, "now", { value: () => window.__vnow, configurable: true, writable: true });
    const dproto = Object.getPrototypeOf(Date.prototype) ? Date : null;
    if (dproto) {
      const realNow = Date.now;
      Date.now = () => realNow() + (window.__vnow - realNow());
    }
  });

  // ③ t0 采样 + 注入触发(时钟冻结中,动画看不到时间流逝)
  const samples = [];
  const framesDir = join(outDir, "frames");
  mkdirSync(framesDir, { recursive: true });
  const r0 = await cdp.send("Runtime.evaluate", { expression: sampleExpr, returnByValue: true });
  samples.push(JSON.parse(r0.result.value));
  await page.evaluate(trigger);
  if (pauseAnim) {
    // WAAPI 全谱暂停+scrub:文档时间线动画(如 View Transitions)不跟时钟垫片,
    // 但 currentTime 可写——暂停后由台架逐步推进,确定性覆盖浏览器接管型动画。
    await page.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
  }

  // ④ 步进:手动推进时钟 → 等 2 帧 rAF → 采样;每 K 步截一帧
  const stepMs = Math.ceil(durationMs / steps);
  const every = Math.max(1, Math.round(steps / 24));
  for (let s = 1; s <= steps; s++) {
    if (pauseAnim) {
      await page.evaluate((ms) => document.getAnimations().forEach((a) => {
        const ct = a.currentTime;
        if (ct !== null && Number.isFinite(+String(ct).replace("ms", ""))) a.currentTime += ms;
      }), stepMs);
    } else {
      await page.evaluate((ms) => { window.__vnow += ms; }, stepMs);
    }
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const r = await cdp.send("Runtime.evaluate", { expression: sampleExpr, returnByValue: true });
    samples.push(JSON.parse(r.result.value));
    if (s % every === 0 || s === steps) {
      const shot = await cdp.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true });
      writeFileSync(join(framesDir, `f${String(s).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
  }

  writeFileSync(join(outDir, "capture-session.json"), JSON.stringify({ entry, stimulus, durationMs, steps, stepMs, watch, base, clock: "shimmed performance.now + stepped __vnow", samples }, null, 1));
  console.log("CAPTURED", outDir, "samples:", samples.length, "steps:", steps);
} catch (e) {
  console.error("CAPTURE_FAIL", String(e).slice(0, 300));
  exitCode = 1;
} finally {
  await browser.close().catch(() => {});
  try { server.close(); } catch {}
}
process.exit(exitCode);
