// probe-INV-68.mjs — 演示测量的仪器纪律(invariants.json INV-68,source:
// scripts/check-demos.mjs:80-127, 156-184)红绿探针。
//
// 三条纪律各用一个违例输入打一遍(--all 模式,夹具 dist 只有 1 条真实页面,
// 其余 265 条是 page-missing 秒回,不产生浏览器负载):
//   A「基线吸收须双跑一致」:同一违例 dist(stage-unstable 假 demo)删基线跑两遍 --all,
//     两遍各自建基线;断言两遍 exit 0 且 failures 表逐字节一致(generatedAt 是时间戳,除外)。
//   B「相对基线的新增失败不得吞没」:把夹具换成 stage-no-change 变体再跑 --all,
//     断言 exit 1 且输出点名「新增失败」——违例若被既有基线吞成 exit 0 = 防线缺口。
//   C「门禁自身故障绝不写入基线 + 退出码不得吞没」:页面时钟拨快 5s 触发测量作废
//     (harness-error),断言 exit 1、输出点名 harness-error 与「不可用作基线」、
//     且全新基线路径保持不存在。
// GREEN:真实 dist 逐条跑 styles/glassmorphism,exit 0。
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { runNode, scratchDir, verdict, phase, ATLAS_ROOT } from "./lib-probe.mjs";
import { buildFakeDist } from "./lib-fakedemo.mjs";

const GATE = join(ATLAS_ROOT, "scripts", "check-demos.mjs");
const root = scratchDir("inv68");
const dist = buildFakeDist(root, "unstable");
const args = (baseline) => ["--all", "--dist", dist, "--out", join(root, `proof-${baseline}`), "--baseline", join(root, baseline)];

// ── A:基线吸收双跑一致 ──
const a1 = await runNode(GATE, args("baseline-a.json"), { timeoutMs: 300_000 });
const baselineA1 = existsSync(join(root, "baseline-a.json")) ? readFileSync(join(root, "baseline-a.json"), "utf8") : null;
rmSync(join(root, "baseline-a.json"), { force: true });
const a2 = await runNode(GATE, args("baseline-a.json"), { timeoutMs: 300_000 });
const baselineA2 = existsSync(join(root, "baseline-a.json")) ? readFileSync(join(root, "baseline-a.json"), "utf8") : null;
const map = (text) => (text ? JSON.parse(text).failures : null);
const failures1 = map(baselineA1);
const failures2 = map(baselineA2);
const aOk1 = phase("A: 第一遍 --all 建基线 exit 0", a1.code === 0 && failures1 !== null, `exit=${a1.code}`);
const aOk2 = phase("A: 第二遍 --all(删基线重跑)exit 0", a2.code === 0 && failures2 !== null, `exit=${a2.code}`);
const aOk3 = phase("A: failures 表双跑逐字节一致", JSON.stringify(failures1) === JSON.stringify(failures2) && failures1 !== null, `条数 ${Object.keys(failures1 ?? {}).length} vs ${Object.keys(failures2 ?? {}).length}`);
const aOk4 = phase("A: 违例条目以 stage-unstable 入基线", (failures1?.["styles/glassmorphism"] ?? []).includes("stage-unstable"), JSON.stringify(failures1?.["styles/glassmorphism"]));

// ── B:相对基线的新增失败不得吞没(换违例变体:舞台永不变) ──
buildFakeDist(root, "nochange");
const b1 = await runNode(GATE, args("baseline-a.json"), { timeoutMs: 300_000 });
const bCombined = b1.stdout + b1.stderr;
const bOk1 = phase("B: 基线内没有的新增失败 → exit 1(不被基线吞没)", b1.code === 1, `exit=${b1.code}`);
const bOk2 = phase("B: 输出点名「新增失败」与 stage-no-change", bCombined.includes("新增失败") && bCombined.includes("stage-no-change"), (bCombined.split("\n").find((l) => l.includes("新增失败")) ?? "").trim().slice(0, 160));
const baselineAfterB = existsSync(join(root, "baseline-a.json")) ? readFileSync(join(root, "baseline-a.json"), "utf8") : null;
const bOk3 = phase("B: 比对模式下基线文件未被改写", baselineAfterB !== null && JSON.stringify(map(baselineAfterB)) === JSON.stringify(failures1), "");

// ── C:harness-error 绝不写入基线、退出码不得吞没(页面时钟拨快 5s) ──
buildFakeDist(root, "skew");
const c1 = await runNode(GATE, args("baseline-c.json"), { timeoutMs: 300_000 });
const cCombined = c1.stdout + c1.stderr;
const cOk1 = phase("C: harness-error → exit 1(退出码不得吞没)", c1.code === 1, `exit=${c1.code}`);
const cOk2 = phase("C: 输出点名 harness-error(⑤ 测量作废:时钟跳变)", cCombined.includes("harness-error") && cCombined.includes("环境时钟跳变"), (cCombined.split("\n").find((l) => l.includes("harness-error")) ?? "").trim().slice(0, 180));
const cOk3 = phase("C: 「本次结果不可用作基线」明示", cCombined.includes("不可用作基线"), "");
const cOk4 = phase("C: 全新基线路径保持不存在(故障绝不入基线)", !existsSync(join(root, "baseline-c.json")), "");

// ── GREEN:真实树 ──
const green = await runNode(GATE, ["styles/glassmorphism", "--out", join(root, "proof-green")], { timeoutMs: 300_000 });
const gOk1 = phase("GREEN: 真实树 styles/glassmorphism 六断言全过(exit 0)", green.code === 0, `exit=${green.code}`);

verdict("INV-68", aOk1 && aOk2 && aOk3 && aOk4 && bOk1 && bOk2 && bOk3 && cOk1 && cOk2 && cOk3 && cOk4, gOk1, {
  phases: { baselineDoubleRun: aOk1 && aOk2 && aOk3 && aOk4, newFailureNotSwallowed: bOk1 && bOk2 && bOk3, harnessErrorNeverInBaseline: cOk1 && cOk2 && cOk3 && cOk4 },
  gaps: [],
});
