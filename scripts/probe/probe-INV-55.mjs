// probe-INV-55.mjs — 演示可用性六断言(invariants.json INV-55,source:
// scripts/check-demos.mjs:17-31, 59-78, 156-184)红绿探针。
//
// RED(违反输入 → 检测器报错,ask 例:构造含 infinite animation 的假 demo 配置,
// 断言 check-demos 判 stage-unstable):.scratch-report/inv55/fakedist 放一个
// 自模拟水合的假 demo 条目页(styles/glassmorphism 路径),舞台挂 1s steps(1) infinite
// 关键帧动画 —— 改值前舞台在 STAGE_QUIET_MAX_MS=25s 内静置不下来。
// 断言:check-demos 逐条模式 exit 1 且输出点名 stage-unstable。
// GREEN(当前真实树):check-demos styles/glassmorphism 跑真实 dist,断言 exit 0。
//
// 门禁本体未被修改;违例只存在于假 dist,证据帧/汇总写入夹具目录。
import { existsSync } from "node:fs";
import { join } from "node:path";
import { runNode, scratchDir, verdict, phase, ATLAS_ROOT } from "./lib-probe.mjs";
import { buildFakeDist } from "./lib-fakedemo.mjs";

const GATE = join(ATLAS_ROOT, "scripts", "check-demos.mjs");
const root = scratchDir("inv55");
const dist = buildFakeDist(root, "unstable");
const proof = join(root, "proof");

// ── RED:含 infinite animation 的假 demo → 检测器必须判 stage-unstable ──
const red = await runNode(GATE, ["styles/glassmorphism", "--dist", dist, "--out", proof], {
  timeoutMs: 300_000,
});
const combined = red.stdout + red.stderr;
const r1 = phase("RED: 假 demo(infinite animation)→ check-demos exit 1", red.code === 1, `exit=${red.code}`);
const r2 = phase("RED: 原因码点名 stage-unstable(舞台 25s 内静置不下来)", combined.includes("stage-unstable"), (combined.split("\n").find((l) => l.includes("stage-unstable")) ?? "").trim().slice(0, 200));
const r3 = phase("RED: 门禁为违例条目落了证据帧(跑的是夹具 dist,证据在夹具目录)", existsSync(join(proof, "styles", "glassmorphism", "stage-rest.png")) && existsSync(join(proof, "styles", "glassmorphism", "stage-after-change.png")), "");
const r4 = phase("RED: 六断言其余各步真实执行(水合/滑杆刺激记录在案)", /水合 \d+ms/.test(combined) && combined.includes("滑杆「模糊 blur」"), (combined.match(/滑杆「[^」]*」[^\n]*/) ?? [""])[0].slice(0, 120));

// ── GREEN:当前真实树 ──
const green = await runNode(GATE, ["styles/glassmorphism"], { timeoutMs: 300_000 });
const gcombined = green.stdout + green.stderr;
const g1 = phase("GREEN: 真实树 styles/glassmorphism 六断言全过(exit 0)", green.code === 0, `exit=${green.code}`);
const g2 = phase("GREEN: 汇总行 PASS", gcombined.includes("PASS"), (gcombined.split("\n").find((l) => l.includes("PASS")) ?? "").trim().slice(0, 160));

verdict("INV-55", r1 && r2 && r3 && r4, g1 && g2, {
  red: { code: red.code, stageUnstable: combined.includes("stage-unstable") },
  green: { code: green.code },
});
