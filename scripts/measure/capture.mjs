// V20 阶段 1|测量台架·捕获轨(几何+像素双轨;虚拟时间确定性步进)
// 用法:
//   node scripts/measure/capture.mjs --entry components/blocking-loading \
//     --stimulus blocking-loading --duration 3000 --steps 60 \
//     --watch ".bl-overlay" --watch ".bl-ring" \
//     --out out/design-study/v20/measurements/blocking-loading
//   --page-url <url>:不测 dist 里的条目页,改测任意 URL 的页面(盲复刻门禁测复刻件,file:// 简报页);
//   每个采样另记根元素的 data-behavior-state(状态时间线;复刻件与原件按它逐采样对拍)。
//   --watch 也接受 "元素::after"(伪元素在场与否:光标这类 ::after 画的东西,感知实验 4 按它逐采样对拍)。
// 虚拟时间协议:导航前 pause → load 后放行 2s 水合预算 → 采样 t0 → 注入触发 →
// 逐 budget 放行(duration/steps),每步到期先采样再续期(Emulation.virtualTimeBudgetExpired)。
// 确定性纪律:双跑几何时间线与帧哈希逐条一致;随加载相位漂移的读数不入档(见文末)。
// --pause-anim:文档时间线也由台架接管(时间线垫片把视图过渡冻结于 0,逐步 scrub、到终点才 finish),
// 伪元素几何经 getComputedStyle(html, "::view-transition-*") 可读——视图过渡的全谱确定性测量。
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { startStaticServer, launchEdge, findEdgeExecutable } from "../lib/shot.mjs";
import { bumpClock, installClockShim } from "../lib/clock-shim.mjs";
import { advanceTimeline, installTimelineShim } from "../lib/timeline-shim.mjs";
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
// 采样:普通选择器读布局盒与不透明度;"::view-transition-*" 伪元素不在文档树里,经 getComputedStyle(html, 伪元素)
// 读宽高与不透明度(存在才记)。vt = 时间线垫片冻结的过渡动画(伪元素名 / 当前时刻 / 终点 / 进度),
// 只在 --pause-anim(装了垫片)时出现——它是确定性的,因为推进权在台架手里。
const sampleExpr = `
(() => {
  const out = {};
  for (const sel of ${JSON.stringify(watch)}) {
    if (sel.startsWith("::")) {
      const ps = getComputedStyle(document.documentElement, sel);
      if (!ps.width) continue;
      out[sel] = { w: +parseFloat(ps.width).toFixed(2), h: +parseFloat(ps.height).toFixed(2), opacity: +Number(ps.opacity).toFixed(3) };
      continue;
    }
    // "元素::after|before" 形态(如 .srd-body > :last-child::after):记伪元素在场与否——content 为 none/normal 即不在场
    const pseudo = sel.match(/^(.+)::(after|before)$/);
    if (pseudo) {
      const base = document.querySelector(pseudo[1]);
      const ps = base ? getComputedStyle(base, "::" + pseudo[2]) : null;
      // 只记 content:闪烁之类的伪元素动画跑在真实时间线上,记 opacity 会让双捕获漂移
      if (!ps || ps.content === "none" || ps.content === "normal" || ps.display === "none") continue;
      out[sel] = { content: ps.content.slice(0, 8) };
      continue;
    }
    const el = document.querySelector(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    out[sel] = { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2), opacity: +Number(cs.opacity).toFixed(3) };
  }
  // document.getAnimations() 的返回顺序跨跑不稳定:按伪元素名、时刻排序后再入档
  const vt = (window.__tl?.held ?? []).map((a) => ({ p: a.effect.pseudoElement, ct: a.currentTime, end: a.effect.getComputedTiming().endTime, progress: +(a.effect.getComputedTiming().progress ?? 0).toFixed(4) })).sort((x, y) => (x.p < y.p ? -1 : x.p > y.p ? 1 : x.ct - y.ct));
  // 状态时间线:根元素的 data-behavior-state(与几何分开记——几何属于实现,状态属于契约)
  const state = document.querySelector("[data-behavior-state]")?.getAttribute("data-behavior-state") ?? null;
  return JSON.stringify({ t: Math.round(performance.now()), state, elements: out, ...(window.__tl ? { vt } : {}) });
})()
`;
/** 工件里不落机器相关的绝对路径:仓库内的 file:// 地址记成相对路径(入库证据须跨机器逐字节稳定) */
const relPageUrl = (url) => {
  try {
    const rel = relative(root, fileURLToPath(url)).replaceAll("\\", "/");
    return rel.startsWith("..") ? url : rel;
  } catch {
    return url;
  }
};
const nextFrames = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

let exitCode = 0;
try {
  // ⓪ 时钟垫片于文档创建时注入:setInterval/setTimeout/performance.now 全部
  //    改由 __vnow 驱动(rAF 泵检查到期)。必须在任何页面脚本前注册——
  //    否则 mount 期创建的原生定时器逃逸垫片(实测教训:ai-streaming 的
  //    逐字 interval 于 mount 创建,后装垫片拦不住,双跑漂移)。
  //    垫片原文抽到 scripts/lib/clock-shim.mjs,与打断门禁(时钟冻结态注入)共用一份。
  await installClockShim(cdp);
  // --pause-anim:再装时间线垫片——视图过渡的伪元素动画一出现即冻结于 0,由台架逐步 scrub、到终点才 finish
  if (pauseAnim) await installTimelineShim(cdp);

  // ① 导航(__vnow 冻结于 0:页面加载,但定时器全部冻结不触发)+ 等岛屿挂载
  const pageUrl = arg("page-url") ?? `${"http://127.0.0.1:" + port}${base}/${entry}/`;
  await page.goto(pageUrl, { waitUntil: "load", timeout: 60000 });
  if (watch[0]) await page.waitForSelector(watch[0], { timeout: 30000 });
  // 字体是真实网络加载(不走虚拟时钟):取 t0 前等 document.fonts.ready——否则回退字体的字形宽度不同,
  // 工件跨构建漂移(实测:流式落字正文字宽 253.7 ↔ 195.86,同一次门禁的双跑一致、换个构建就变)
  await page.evaluate(() => document.fonts.ready);

  // ③ t0 采样 + 注入触发(时钟冻结中,动画看不到时间流逝)
  const samples = [];
  const framesDir = join(outDir, "frames");
  mkdirSync(framesDir, { recursive: true });
  const r0 = await cdp.send("Runtime.evaluate", { expression: sampleExpr, returnByValue: true });
  samples.push(JSON.parse(r0.result.value));
  await page.evaluate(trigger);

  // ④ 步进:手动推进时钟 → 泵发到期定时器 → 等 2 帧 rAF → 采样;每 K 步截一帧
  const stepMs = Math.ceil(durationMs / steps);
  const every = Math.max(1, Math.round(steps / 24));
  for (let s = 1; s <= steps; s++) {
    // JS 时钟与文档时间线同步前进:前者泵发触发序列的定时器(站点级自主行为已由台架标志关闭),后者只在 --pause-anim 时由台架 scrub
    await bumpClock(page, stepMs);
    const finished = pauseAnim ? await advanceTimeline(page, stepMs) : false;
    await nextFrames();
    if (finished) await nextFrames();
    const r = await cdp.send("Runtime.evaluate", { expression: sampleExpr, returnByValue: true });
    samples.push(JSON.parse(r.result.value));
    if (s % every === 0 || s === steps) {
      const shot = await cdp.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true });
      writeFileSync(join(framesDir, `f${String(s).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
    }
  }

  // t 归一为 t0 相对值:绝对时钟随加载相位漂移,归一后工件跨跑稳定(可提交)。
  // 随加载相位漂移的读数(未接管的文档时间线动画)不入档——实测同轮 a/b 都不一致,不是证据
  const tBase = samples[0]?.t ?? 0;
  for (const s of samples) s.t = Math.max(0, s.t - tBase);
  writeFileSync(join(outDir, "capture-session.json"), JSON.stringify({ entry, stimulus, durationMs, steps, stepMs, watch, base, ...(arg("page-url") ? { pageUrl: relPageUrl(arg("page-url")) } : {}), clock: pauseAnim ? "clock-shim(JS 时钟冻结)+ timeline-shim(视图过渡冻结于 0,scrub 轨推进,到终点才 finish)" : "clock-shim v2(performance.now 冻结+定时器全劫持 __vnow 泵)", samples }, null, 1));
  console.log("CAPTURED", outDir, "samples:", samples.length, "steps:", steps);
} catch (e) {
  console.error("CAPTURE_FAIL", String(e).slice(0, 300));
  exitCode = 1;
} finally {
  await browser.close().catch(() => {});
  try { server.close(); } catch {}
}
process.exit(exitCode);
