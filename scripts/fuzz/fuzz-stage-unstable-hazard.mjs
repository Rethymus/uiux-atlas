// 类别 8/22:caret 眨眼 stage-unstable(自动聚焦抢占)—— 重点性质⑤。
// 历史实例:round33 out/round33-report.md:42(pin-input 挂载自动聚焦 effect + digits effect
// 首跑 focusSlot,常驻 caret 1×21px 竖线每帧切换,舞台静置不下来;修复=挂载首跑
// early-return;随 ca683862 入库)、round25 out/round25-report.md:40(motion/smooth-craft
// 自播 3s 一对变化,25s 无法满足 3.5s 静置窗)。
// 防线锚点(scripts/check-demos.mjs):
//   :156-159 STAGE_CHANGE_BUDGET_MS=600 / STAGE_QUIET_MS=3500 / STAGE_QUIET_MAX_MS=25000;
//   :737-744 静置窗循环(窗内有像素差就再来一个窗,等满 25s 静不下来 = stage-unstable);
//   :1014-1019 原因码 stage-unstable 判定。
// 性质:
//   A(fuzz,红/绿):静置窗模拟器对「无限循环动画/caret 闪烁时间线」必判不稳
//      (任意周期 <3.5s 的持续变化都熬不过 25s 预算);周期 >3.5s 或有限自播序列
//      在预算内必然出现静置窗(判稳)。
//   B(确定):模拟器常量与 scripts/check-demos.mjs 源码钉值逐字同步(漂移即反例)。
//   C(确定,真实门禁实证,需 FUZZ_RUN_GATE=1):构造含 autofocus + infinite animation
//      的 fixture(放 .scratch-report/,用完清理),跑 node scripts/check-demos.mjs
//      components/<fixture> --dist <fixture-dist> —— 单条模式必记 stage-unstable;
//      对照绿例跑既有条目 components/button 全过。
import { readFileSync, mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

/* ── 静置窗模拟器(check-demos.mjs:737-744 语义) ── */
export function simulateRestWindow(changeTimes, { restMs = 3500, restMaxMs = 25000 } = {}) {
  const times = [...changeTimes].sort((a, b) => a - b);
  let windowStart = 0;
  for (;;) {
    const changed = times.some((t) => t > windowStart && t <= windowStart + restMs);
    if (!changed) return { stable: true, windows: (windowStart / restMs) + 1 };
    windowStart += restMs;
    if (windowStart >= restMaxMs) return { stable: false, windows: Math.ceil(restMaxMs / restMs) };
  }
}

const timelineOf = (periodMs, phaseMs, durationMs) => {
  const out = [];
  for (let t = phaseMs; t < durationMs; t += periodMs) out.push(t);
  return out;
};

/** 从门禁源码提取静置窗常量(单一事实源) */
function gateConstants() {
  const src = readFileSync(join(ROOT, "scripts", "check-demos.mjs"), "utf8");
  const quiet = Number(src.match(/STAGE_QUIET_MS = ([\d_]+)/)?.[1]?.replace(/_/g, ""));
  const max = Number(src.match(/STAGE_QUIET_MAX_MS = ([\d_]+)/)?.[1]?.replace(/_/g, ""));
  assertTrue(Number.isInteger(quiet) && Number.isInteger(max), "check-demos.mjs 静置窗常量解析失败");
  return { quiet, max };
}

/* ── 真实门禁实证:fixture 红例 + 既有条目绿例(需 FUZZ_RUN_GATE=1) ── */
const SCRATCH = join(ROOT, ".scratch-report");
const FIXTURE_HTML = (mode) => `<!doctype html>
<html lang="zh">
<head><meta charset="utf-8"><link rel="icon" href="data:,"><title>fuzz demo fixture (${mode})</title>
<style>
  body{margin:0;background:#141418;color:#e8e8ec;font:14px/1.5 monospace}
  .demo-stage-wrap{padding:24px}
  .demo-stage{position:relative;width:600px;height:360px;background:#20202a;overflow:hidden}
  .blink-dot{position:absolute;left:40px;top:40px;width:24px;height:24px;background:#8ab4ff;animation:fuzz-blink .53s steps(2,end) infinite}
  @keyframes fuzz-blink{0%{opacity:1}50%{opacity:0}100%{opacity:1}}
  .param-wrap{padding:24px}
</style></head>
<body>
  <div class="demo-stage-wrap">
    <astro-island>
      <div class="demo-stage">
        ${mode.includes("unstable") ? '<div class="blink-dot"></div>\n        <input aria-label="自动聚焦输入框" value="caret" style="position:absolute;left:300px;top:40px;background:#141418;color:#e8e8ec;border:1px solid #555;padding:2px 4px" autofocus />' : '<div style="position:absolute;left:40px;top:40px;width:120px;height:48px;background:#3a6ea5"></div>'}
      </div>
    </astro-island>
  </div>
  <div class="param-wrap"><astro-island>
    <div class="param-panel">
      <label>幅度 <input type="range" min="0" max="100" step="1" value="10" aria-label="幅度" /></label>
    </div>
  </astro-island></div>
</body>
</html>
`;

export async function runGateExpect(id, expectReason) {
  const fakeDist = join(SCRATCH, "fuzz-dist");
  const proof = join(SCRATCH, "fuzz-proof");
  const page = join(fakeDist, ...id.split("/"), "index.html");
  mkdirSync(join(page, ".."), { recursive: true });
  mkdirSync(proof, { recursive: true });
  writeFileSync(page, FIXTURE_HTML(expectReason));
  try {
    let stdout = "";
    let exitOk = false;
    try {
      stdout = execFileSync("node", ["scripts/check-demos.mjs", id, "--dist", fakeDist, "--out", proof], {
        cwd: ROOT, encoding: "utf8", timeout: 180_000, stdio: ["ignore", "pipe", "pipe"],
      });
      exitOk = true;
    } catch (e) {
      stdout = String(e.stdout ?? "") + String(e.stderr ?? "");
      exitOk = false;
    }
    assertTrue(!exitOk, `${id} 门禁竟然通过(期望 ${expectReason} 红例)`);
    assertTrue(stdout.includes(expectReason), `${id} 输出缺原因码 ${expectReason};实际输出尾部:${stdout.slice(-600)}`);
  } finally {
    rmSync(join(SCRATCH, "fuzz-dist"), { recursive: true, force: true });
    rmSync(join(SCRATCH, "fuzz-proof"), { recursive: true, force: true });
  }
}

async function runGateGreenControl() {
  const id = "components/button";
  const page = join(ROOT, "dist", ...id.split("/"), "index.html");
  assertTrue(existsSync(page), "dist/components/button/index.html 缺失(先构建)");
  let stdout = "";
  let exitOk = false;
  try {
    stdout = execFileSync("node", ["scripts/check-demos.mjs", id], { cwd: ROOT, encoding: "utf8", timeout: 180_000, stdio: ["ignore", "pipe", "pipe"] });
    exitOk = true;
  } catch (e) {
    stdout = String(e.stdout ?? "") + String(e.stderr ?? "");
  }
  assertTrue(exitOk, `既有条目 ${id} 单条模式应全过(当前树绿例);输出尾部:${stdout.slice(-600)}`);
}

export async function run(baseSeed) {
  const gateOn = process.env.FUZZ_RUN_GATE === "1";
  const c = gateConstants();
  return runSuite("stage-unstable-hazard", baseSeed, [
    {
      name: "⑤静置窗模拟器:周期 <3.5s 的持续变化(无限动画/caret 530ms 闪烁)必判不稳;>3.5s 或有限序列必判稳",
      property: fc.property(
        fc.nat(20000).map((n) => 16 + n), // 周期 16–20016ms
        fc.nat(2000),
        fc.constantFrom(30_000, 12_000),
        (period, phase, duration) => {
          const timeline = timelineOf(period, phase, duration);
          const r = simulateRestWindow(timeline, { restMs: c.quiet, restMaxMs: c.max });
          const loopRunsThroughBudget = duration >= c.max + c.quiet;
          const expectUnstable = period < c.quiet && loopRunsThroughBudget;
          assertEq(r.stable, !expectUnstable, `period=${period} phase=${phase} duration=${duration} 判定错(${r.windows} 窗)`);
        },
      ),
      numRuns: 120,
      anchors: ["scripts/check-demos.mjs:156-159,737-744,1014-1019", "out/round33-report.md:42", "out/round25-report.md:40"],
    },
    {
      name: "⑤历史红例:caret 530ms 闪烁 / 自播 3311ms 最大间隔 / ai-thinking 14s 序列——前两者判不稳",
      kind: "deterministic",
      anchors: ["out/round33-report.md:42", "scripts/check-demos.mjs:75-78"],
      check: async () => {
        assertTrue(!simulateRestWindow(timelineOf(530, 300, 60_000), { restMs: c.quiet, restMaxMs: c.max }).stable, "caret 530ms 常驻闪烁应熬不过静置窗(round33 pin-input 形态)");
        assertTrue(!simulateRestWindow(timelineOf(3311, 0, 60_000), { restMs: c.quiet, restMaxMs: c.max }).stable, "3311ms 自播循环应不稳(round25 smooth-craft 形态)");
        // 有限序列(round33 ai-thinking-indicator:14s 内 7 次变化后结束)→ 静置窗等得到
        assertTrue(simulateRestWindow(timelineOf(3311, 0, 15_000), { restMs: c.quiet, restMaxMs: c.max }).stable, "15s 内结束的自播序列应判稳(3.5s 窗下等到序列结束)");
      },
    },
    {
      name: "⑤门禁源码常量与模拟器同步(STAGE_QUIET_MS/STAGE_QUIET_MAX_MS 漂移即反例)",
      kind: "deterministic",
      anchors: ["scripts/check-demos.mjs:158-159"],
      check: async () => {
        assertEq(c.quiet, 3500, "STAGE_QUIET_MS 与分类记载漂移");
        assertEq(c.max, 25_000, "STAGE_QUIET_MAX_MS 与分类记载漂移");
      },
    },
    {
      name: "⑤真实门禁红例:autofocus+无限动画 fixture(经 --dist 借真实 id slider-fill 之壳)单条模式必记 stage-unstable(FUZZ_RUN_GATE=1)",
      kind: "deterministic",
      skip: gateOn ? undefined : "未设 FUZZ_RUN_GATE=1,真实门禁实证跳过(单跑需 Edge+约 60s);本次 ask 中已单独执行并记录",
      anchors: ["scripts/check-demos.mjs:194-210(水合探针)", "scripts/check-demos.mjs:1355-1358(单条模式校验 id 须在 entries 树)", "out/round33-report.md:42"],
      check: gateOn ? () => runGateExpect("components/slider-fill", "stage-unstable") : undefined,
    },
    {
      name: "⑤真实门禁绿例:既有条目 components/button 单条模式全过(FUZZ_RUN_GATE=1)",
      kind: "deterministic",
      skip: gateOn ? undefined : "未设 FUZZ_RUN_GATE=1,真实门禁实证跳过;本次 ask 中已单独执行并记录",
      anchors: ["scripts/check-demos.mjs:4-5(单条模式任一失败 exit 1)"],
      check: gateOn ? () => runGateGreenControl() : undefined,
    },
  ]);
}
