// probe-INV-60.mjs — specimen bench 确定性(invariants.json INV-60,source:
// scripts/check-specimen-bench.mjs:169, 235, 309-407)红绿探针。
//
// RED(违反输入 → 检测器报错):.scratch-report/inv60/ 镜像门禁脚本 + gate-kit/shot
// + astro.config + docs 视觉基线 + dist(全部硬链接),把构建块
// dist/_astro/CommandPalette.C4lB_Rfg.js 里的录制器种子 `const Q=120,we=17;`
// 改成 we=18 —— 「recorder loop … seed=17」被破坏(录制器种子漂移的历史坑)。
// 断言:check-specimen-bench exit 1 且 [FAIL] V-03-recorder-loop。
// GREEN(当前真实树):check-specimen-bench 跑真实树,断言 exit 0。
import { join } from "node:path";
import {
  copyFileInto, mirrorTree, patchFile, phase, runNode, scratchDir, verdict, ATLAS_ROOT,
} from "./lib-probe.mjs";

const REAL_GATE = join(ATLAS_ROOT, "scripts", "check-specimen-bench.mjs");
const CHUNK = join("_astro", "CommandPalette.C4lB_Rfg.js");

// ── RED:镜像树 + 录制器种子漂移注入 ──
const root = scratchDir("inv60");
copyFileInto(root, REAL_GATE, join("scripts", "check-specimen-bench.mjs"));
copyFileInto(root, join(ATLAS_ROOT, "scripts", "lib", "gate-kit.mjs"), join("scripts", "lib", "gate-kit.mjs"));
copyFileInto(root, join(ATLAS_ROOT, "scripts", "lib", "shot.mjs"), join("scripts", "lib", "shot.mjs"));
copyFileInto(root, join(ATLAS_ROOT, "astro.config.mjs"), "astro.config.mjs");
mirrorTree(join(ATLAS_ROOT, "docs"), join(root, "docs"));
mirrorTree(join(ATLAS_ROOT, "dist"), join(root, "dist"));
// 注意:dist 块是压缩单行文件,注入不能带行注释(会吞掉整行)。只改种子字面量。
patchFile(root, join("dist", CHUNK), (t) => t.replace("const Q=120,we=17;", "const Q=120,we=18;"));

const red = await runNode(join(root, "scripts", "check-specimen-bench.mjs"), [], { cwd: root, timeoutMs: 590_000 });
const combined = red.stdout + red.stderr;
const r1 = phase("RED: recorder seed 17→18 注入 → check-specimen-bench exit 1", red.code === 1, `exit=${red.code}`);
const r2 = phase("RED: 检测器点名 V-03-recorder-loop", combined.includes("[FAIL] V-03-recorder-loop"), (combined.split("\n").find((l) => l.includes("V-03-recorder-loop")) ?? "").trim().slice(0, 220));
const r3 = phase("RED: 种子漂移在断言明细里可见(seed=18)", combined.includes("seed") && (combined.match(/"seed":18/g) ?? []).length > 0, "");

// ── GREEN:当前真实树 ──
const green = await runNode(REAL_GATE, [], { timeoutMs: 590_000 });
const gcombined = green.stdout + green.stderr;
const g1 = phase("GREEN: 真实树 check-specimen-bench 全过(exit 0)", green.code === 0, `exit=${green.code}`);
const g2 = phase("GREEN: 汇总行全过", /\d+\/\d+ checks passed/.test(gcombined) && !gcombined.includes("[FAIL]"), (gcombined.split("\n").find((l) => l.includes("checks passed")) ?? "").trim().slice(0, 160));

verdict("INV-60", r1 && r2 && r3, g1 && g2, {
  red: { code: red.code },
  green: { code: green.code },
  injected: { chunk: CHUNK, patch: "const Q=120,we=17; → const Q=120,we=18;" },
});
