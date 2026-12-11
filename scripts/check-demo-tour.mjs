// 闲置自动导览行为门禁(调研 22§7 R2-2 验收;零新增依赖:仅既有 devDependencies
// puppeteer-core,浏览器用系统已装 Microsoft Edge 的 headless 模式,启动/关闭/伺服
// 做法与 scripts/check-demo-kit.mjs 同源——msedge.exe 是启动器外壳,puppeteer.launch
// 握手必败,故同样自行 spawn Edge(--remote-debugging-port=0)轮询 DevToolsActivePort
// 再 puppeteer.connect())。
//
// 证明内容(逐项机器判定,阈值写死,无放宽旗标;全程真实 UI/真实输入管线,无测试后门):
//   场景 1 · normal(无 reduce):打开 dist/motion/demo-clock/,
//     T1 等待 6 秒,断言参数面板出现导览态(.param-panel[data-tour-active="true"]),
//        并记录实测 onset;assert 静置 5s(> 巡游后)不再自启——击杀是永久语义);
//     T2 巡游真的在动参数:连续 10 次采样面板全部滑杆值,断言出现 ≥2 个互异值
//        且至少一个采样 ≠ 巡游前基线(经 store 通道逐帧写值,非摆设标记);
//     T3 模拟 pointerdown(真实 CDP 鼠标输入管线,落在演示区空白处)→ 断言
//        data-tour-active 立即消失(停止延迟 ≤ 300ms)、全部滑杆瞬时回位到巡游前
//        基线(停就是停,不留残余)、再静置 5s(> 闲置阈值 4s)不再自启;
//   场景 2 · keydown 击杀(新页面):等待导览态出现后按真实键位(Shift)→
//        同 T3 的立即停止 + 回位断言(pointerdown 之外的击杀通道);
//   场景 3 · reduce:emulateMediaFeatures prefers-reduced-motion=reduce →
//        观察 8.5s(> 2× 闲置阈值)断言 data-tour-active 从未出现;断言 RM 说明行
//        可见且逐字为「自动导览已在减少动态效果下停用」;
//   场景 4 · SSR 直出(无浏览器):实读 dist/motion/demo-clock/index.html,断言
//        RM 说明行在 HTML 里(data-tour-note + 中英逐字文案)——「直出静态」。
//
// 证据帧:全部落 out/demo-tour-proof/(tour-active-panel / tour-active-viewport /
// after-pointerdown-panel / keydown-stop-panel / reduce-note-panel + proof-summary.json),
// 默认必写(本门禁的产出物就是证据)。
//
// Edge 缺失:默认 exit 1 + 安装指引;ATLAS_ALLOW_NO_BROWSER=1 时打印 SKIP 并
// exit 0(沿用 check:visual / check:demo-kit 的放行约定)。
//
// 用法:node scripts/check-demo-tour.mjs          # 需先 astro build 出 dist
//       node scripts/check-demo-tour.mjs --out X  # 证据帧另存 X(默认 out/demo-tour-proof)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
// Edge 探测/启动/关闭/静态伺服基建:lib/shot.mjs 单一实现(原内联于本文件,
// 与 check-demo-kit 同源;closeEdge 内部用 rmRfResilient 做 Windows EBUSY 重试清理)。
import {
  NO_BROWSER_GUIDANCE,
  closeEdge,
  findEdgeExecutable,
  gotoAndSettle,
  launchEdge,
  readConfigBase,
  startStaticServer,
} from "./lib/shot.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const dist = join(root, "dist");

// base 单一事实来源:从 astro.config.mjs 文本读(与 check-demo-kit/verify-dist 同口径)
const CONFIG_BASE = readConfigBase(root);
const BASE = CONFIG_BASE.endsWith("/") ? CONFIG_BASE : `${CONFIG_BASE}/`;

const PAGE_REL = join("motion", "demo-clock", "index.html");
const PROOF_DIR = (() => {
  const i = process.argv.indexOf("--out");
  return i >= 0 && process.argv[i + 1] ? resolve(process.argv[i + 1]) : join(root, "out", "demo-tour-proof");
})();
const VIEWPORT = { width: 1440, height: 900, deviceScaleFactor: 1 };

// ── 机制契约常量(与 src/lib/demo-tour.ts 同源:闲置 4s → 巡游;RM 全停)──
const IDLE_MS = 4000;
const ASSERT_AT_MS = 6000; // ask 点名:等待 6 秒断言导览态
const STOP_LATENCY_BUDGET_MS = 300; // 「立即停止」的机器判定上限
const NO_RESTART_OBSERVE_MS = 5000; // 击杀后静置观察窗(> 闲置阈值 4s)
const REDUCE_OBSERVE_MS = 8500; // reduce 下观察窗(> 2× 闲置阈值)
const NOTE_ZH = "自动导览已在减少动态效果下停用";
const NOTE_EN = "Auto-tour is disabled under reduced motion";

// ── 页面内观测(全部读真实 DOM 可观测标记,无后门)──
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const openEntryPage = async (browser, origin, { reduce }) => {
  const page = await browser.newPage();
  await page.setViewport(VIEWPORT);
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" },
    { name: "prefers-color-scheme", value: "dark" },
  ]);
  await page.evaluateOnNewDocument((t) => {
    localStorage.setItem("atlas-theme", t);
  }, "dark");
  const url = `${origin}${BASE}motion/demo-clock/`;
  // 装载配方单源:shot.mjs gotoAndSettle(networkidle0 → 主文档 200 守卫 → fonts.ready →
  // SETTLE_MS)。沉降窗(≈1s)远小于闲置阈值 4s:t0 起算的 onset 实测因此前移约 1s,
  // 只写进 proof-summary,不触碰任何断言阈值(6s 硬断言 / 8.5s 观察窗均不变)。
  await gotoAndSettle(page, url);
  return page;
};

/** 可观测标记 + 面板滑杆值(RangeControl 渲染 = store 当前值) */
const readTour = (page) =>
  page.evaluate(() => {
    const panel = document.querySelector(".param-panel");
    return {
      active: panel?.getAttribute("data-tour-active") ?? null,
      state: panel?.getAttribute("data-tour-state") ?? null,
      ranges: Array.from(document.querySelectorAll('.param-panel input[type="range"]')).map((el) => el.value),
    };
  });

const readNote = (page) =>
  page.evaluate(() => {
    const el = document.querySelector(".param-tour-note");
    if (!el) return { present: false, display: null, text: "" };
    return { present: true, display: getComputedStyle(el).display, text: (el.textContent ?? "").trim() };
  });

/** 参数面板区域截图(视口相对 clip + captureBeyondViewport:false,与 check-demo-kit 同纪律) */
const shotPanel = async (page) => {
  const rect = await page.evaluate(() => {
    const p = document.querySelector(".param-panel");
    const r = p ? p.getBoundingClientRect() : { x: 0, y: 0, width: 200, height: 200 };
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  return page.screenshot({ type: "png", clip: rect, captureBeyondViewport: false });
};

const arraysEq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * 击杀断言(「立即停止」):调用方已发出真实输入,此处轮询标记,断言
 * data-tour-active 在 STOP_LATENCY_BUDGET_MS 内消失,且滑杆值回到巡游前基线
 * (瞬时回位,无残余)。结果(含实测停止延迟)推入 checks,由调用方统一打印。
 * 返回实测停止延迟 ms。
 */
async function assertKillStops(page, baseline, label, checks) {
  const killT = Date.now();
  let stopLatency = null;
  let stateAtStop = null;
  while (Date.now() - killT < STOP_LATENCY_BUDGET_MS * 4) {
    const m = await readTour(page);
    if (m.active !== "true") {
      stopLatency = Date.now() - killT;
      stateAtStop = m.state;
      break;
    }
    await sleep(40);
  }
  checks.push({
    name: `${label} 立即停止(data-tour-active 消失 ≤${STOP_LATENCY_BUDGET_MS}ms)`,
    ok: stopLatency !== null && stopLatency <= STOP_LATENCY_BUDGET_MS,
    detail: `实测停止延迟 ${stopLatency === null ? ">1200ms(未停)" : `${stopLatency}ms`},state=${stateAtStop}`,
  });
  await sleep(250); // 回位 store.set → React 渲染落 DOM 的余量
  const after = await readTour(page);
  checks.push({
    name: `${label} 滑杆瞬时回位到巡游前基线`,
    ok: arraysEq(after.ranges, baseline),
    detail: `巡游前 [${baseline.join(", ")}] → 停后 [${after.ranges.join(", ")}]`,
  });
  return stopLatency;
}

/** 等待导览态出现;onset 从 t0(页面就绪时点)起算,返回实测 ms(超时返回 null) */
async function waitTourActive(page, t0, deadlineMs) {
  while (Date.now() - t0 < deadlineMs) {
    const m = await readTour(page);
    if (m.active === "true") return Date.now() - t0;
    await sleep(120);
  }
  return null;
}

// ═══ 主流程 ═══
if (!existsSync(join(dist, PAGE_REL))) {
  console.error(`dist missing: ${join(dist, PAGE_REL)} — run "astro build" first`);
  process.exit(1);
}

// ── 场景 4:SSR 直出(无浏览器,先于 Edge 判定——构建产物即可证)──
let failures = 0;
const check = (name, ok, detail) => {
  console.log(`[${ok ? "PASS" : "FAIL"}] ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
};
{
  const htmlZh = readFileSync(join(dist, PAGE_REL), "utf8");
  const htmlEn = readFileSync(join(dist, "en", PAGE_REL), "utf8");
  const hasNoteZh = htmlZh.includes("data-tour-note");
  const hasNoteEn = htmlEn.includes("data-tour-note");
  check("S4 SSR 直出 RM 说明行(data-tour-note 在 zh/en 产物 HTML)", hasNoteZh && hasNoteEn);
  check("S4 SSR 直出逐字文案(zh 页「自动导览已在减少动态效果下停用」)", hasNoteZh && htmlZh.includes(NOTE_ZH));
  check("S4 SSR 直出逐字文案(en 页「Auto-tour is disabled under reduced motion」)", hasNoteEn && htmlEn.includes(NOTE_EN));
}

const edge = findEdgeExecutable();
if (!edge) {
  if (process.env.ATLAS_ALLOW_NO_BROWSER === "1") {
    console.log("check-demo-tour:SKIP — 未探测到 Microsoft Edge(ATLAS_ALLOW_NO_BROWSER=1,按 check:visual 同约定放行)");
    process.exit(0);
  }
  console.error("check-demo-tour:FAIL — 未探测到 Microsoft Edge\n" + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

const { server, port } = await startStaticServer(dist, BASE);
const origin = `http://127.0.0.1:${port}`;
mkdirSync(PROOF_DIR, { recursive: true });
console.log(`check-demo-tour:Edge = ${edge}`);
console.log(`check-demo-tour:dist 伺服 ${origin}${BASE}motion/demo-clock/(证据目录 ${PROOF_DIR})`);

const summary = {
  url: `${origin}${BASE}motion/demo-clock/`,
  idleMs: IDLE_MS,
  assertAtMs: ASSERT_AT_MS,
  stopLatencyBudgetMs: STOP_LATENCY_BUDGET_MS,
  scenarios: {},
  frames: [],
};

try {
  const { browser, profileDir, browserWSEndpoint } = await launchEdge(edge);
  const dbgPort = new URL(browserWSEndpoint).port;
  try {
    // ── 场景 1:normal:6s 断言导览态 + 参数真的在动 + pointerdown 立即停 ──
    console.log("check-demo-tour:场景 1 — normal:闲置自播 → 参数巡游 → pointerdown 击杀");
    {
      const page = await openEntryPage(browser, origin, { reduce: false });
      const t0 = Date.now();
      await sleep(1000); // 基线时点:早于闲置阈值,巡游必然未开始
      const baseline = (await readTour(page)).ranges;
      const s1 = {};

      // T1:等待 6 秒,断言导览态(轮询记录实测 onset;6s 整点硬断言)
      let onset = null;
      while (Date.now() - t0 < ASSERT_AT_MS) {
        const m = await readTour(page);
        if (m.active === "true") {
          onset = Date.now() - t0;
          break;
        }
        await sleep(120);
      }
      if (onset === null) await sleep(ASSERT_AT_MS - (Date.now() - t0));
      const m6 = await readTour(page);
      s1.onsetMs = onset;
      s1.activeAt6s = m6.active === "true";
      s1.stateAt6s = m6.state;
      check(
        `T1 等待 6 秒断言导览态(data-tour-active="true";闲置阈值 ${IDLE_MS}ms)`,
        s1.activeAt6s,
        `实测 onset=${onset === null ? ">6000ms" : `${onset}ms`},state=${m6.state}`,
      );

      // T2:参数真的在动(连续采样滑杆,≥2 互异值且偏离基线)
      const samples = [];
      for (let i = 0; i < 10; i += 1) {
        samples.push((await readTour(page)).ranges);
        await sleep(180);
      }
      const flat = samples.flat();
      const distinct = [...new Set(flat)];
      const moved = samples.some((r) => !arraysEq(r, baseline));
      s1.sampleCount = samples.length;
      s1.distinctValues = distinct.length;
      check("T2 巡游在动参数(store 通道逐帧写值)", distinct.length >= 2 && moved, `10 次采样出现 ${distinct.length} 个互异滑杆值`);

      // 证据帧:巡游中的面板与整视口(舞台同步反应)
      const panelPng = await shotPanel(page);
      writeFileSync(join(PROOF_DIR, "tour-active-panel.png"), panelPng);
      summary.frames.push("tour-active-panel.png");
      const viewportPng = await page.screenshot({ type: "png", captureBeyondViewport: false });
      writeFileSync(join(PROOF_DIR, "tour-active-viewport.png"), viewportPng);
      summary.frames.push("tour-active-viewport.png");
      console.log(`  [shot] tour-active-panel.png(${panelPng.length}B)/ tour-active-viewport.png(${viewportPng.length}B)`);

      // T3:真实 pointerdown(演示区空白处)→ 立即停 + 回位 + 不再自启
      const { x, y } = await page.evaluate(() => {
        const r = document.querySelector(".demo-stage").getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height * 0.82 }; // 靠下空白,避开控件与铭牌
      });
      await page.mouse.move(x, y);
      await page.mouse.down();
      await sleep(60);
      await page.mouse.up();
      {
        const checks = [];
        s1.pointerStopLatencyMs = await assertKillStops(page, baseline, "T3 pointerdown", checks);
        for (const c of checks) check(c.name, c.ok, c.detail);
      }
      const afterPng = await shotPanel(page);
      writeFileSync(join(PROOF_DIR, "after-pointerdown-panel.png"), afterPng);
      summary.frames.push("after-pointerdown-panel.png");

      await sleep(NO_RESTART_OBSERVE_MS); // > 闲置阈值:若仍会自启必现形
      const mAfter = await readTour(page);
      s1.noRestartAfterKill = mAfter.active !== "true";
      s1.stateAfterObserve = mAfter.state;
      check(
        `T3 击杀后静置 ${NO_RESTART_OBSERVE_MS / 1000}s 不再自启(本页永久,直到刷新)`,
        s1.noRestartAfterKill,
        `state=${mAfter.state}`,
      );
      summary.scenarios.normal = s1;
      await page.close();
    }

    // ── 场景 2:keydown 击杀(pointerdown 之外的击杀通道,真实键位管线)──
    console.log("check-demo-tour:场景 2 — keydown 击杀(Shift,真实键盘输入)");
    {
      const page = await openEntryPage(browser, origin, { reduce: false });
      const t0 = Date.now();
      await sleep(1000);
      const baseline = (await readTour(page)).ranges;
      const onset = await waitTourActive(page, t0, ASSERT_AT_MS + 2500);
      const s2 = { onsetMs: onset };
      check("T4 keydown 场景先就位:导览态出现", onset !== null, `实测 onset=${onset === null ? ">8500ms" : `${onset}ms`}`);
      if (onset !== null) {
        await page.keyboard.press("Shift"); // 真实 keydown + keyup
        {
          const checks = [];
          s2.keydownStopLatencyMs = await assertKillStops(page, baseline, "T4 keydown", checks);
          for (const c of checks) check(c.name, c.ok, c.detail);
        }
        const stopPng = await shotPanel(page);
        writeFileSync(join(PROOF_DIR, "keydown-stop-panel.png"), stopPng);
        summary.frames.push("keydown-stop-panel.png");
      }
      summary.scenarios.keydown = s2;
      await page.close();
    }

    // ── 场景 3:reduce:永不启动 + RM 说明行可见 ──
    console.log("check-demo-tour:场景 3 — prefers-reduced-motion:reduce 全停");
    {
      const page = await openEntryPage(browser, origin, { reduce: true });
      const t0 = Date.now();
      const s3 = { observeMs: REDUCE_OBSERVE_MS, statesSeen: [], everActive: false };
      while (Date.now() - t0 < REDUCE_OBSERVE_MS) {
        const m = await readTour(page);
        if (!s3.statesSeen.includes(m.state)) s3.statesSeen.push(m.state);
        if (m.active === "true") {
          s3.everActive = true;
          break;
        }
        await sleep(250);
      }
      check(
        `T5 reduce 下观察 ${(REDUCE_OBSERVE_MS / 1000).toFixed(1)}s 永不启动`,
        !s3.everActive,
        `出现过的 state=[${s3.statesSeen.join(", ")}]`,
      );
      const note = await readNote(page);
      s3.note = note;
      check(
        "T6 reduce 下 RM 说明行可见且逐字(zh)",
        note.present && note.display !== "none" && note.text === NOTE_ZH,
        `display=${note.display},text="${note.text}"`,
      );
      const reducePng = await shotPanel(page);
      writeFileSync(join(PROOF_DIR, "reduce-note-panel.png"), reducePng);
      summary.frames.push("reduce-note-panel.png");
      console.log(`  [shot] reduce-note-panel.png(${reducePng.length}B)`);
      summary.scenarios.reduce = s3;
      await page.close();
    }
  } finally {
    await closeEdge(browser, profileDir, dbgPort);
  }
} catch (err) {
  console.error(`check-demo-tour:FAIL — ${err?.message ?? err}`);
  server.close();
  process.exit(1);
}

writeFileSync(join(PROOF_DIR, "proof-summary.json"), JSON.stringify(summary, null, 2));
server.close();

if (failures > 0) {
  console.error(`check-demo-tour:FAIL — ${failures} 项断言未过(证据:${PROOF_DIR})`);
  process.exit(1);
}
console.log(
  `check-demo-tour:PASS — 6s 断言导览态(onset 实测见 proof-summary.json);pointerdown/keydown 立即停且回位;reduce 永不启动;证据帧见 ${PROOF_DIR}`,
);
process.exit(0);
