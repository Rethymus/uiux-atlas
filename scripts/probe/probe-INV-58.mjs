// probe-INV-58.mjs — dist/ 知识图谱交互门禁(invariants.json INV-58,source:
// scripts/check-graph.mjs:88-221)红绿探针。
//
// RED(违反输入 → 检测器报错):.scratch-report/inv58/ 镜像真实 dist(硬链接),
// 向 dist/registry/graph.json 注入一条「幽灵边」:source = styles/glassmorphism
// (真实探针节点),target = 图里不存在的 "ghost/void-node"。期望值源(.graph.json)
// 与页面 DOM 由此不一致:节点/边数断言与「边端点全部指向真实节点 data-id」必须报错。
// 断言:check-graph exit 1,输出点名边数断言失败。
// GREEN(当前真实树):check-graph 跑真实 dist,断言 exit 0。
import { join } from "node:path";
import { copyFileInto, mirrorTree, patchJson, phase, runNode, scratchDir, verdict, ATLAS_ROOT } from "./lib-probe.mjs";

const REAL_GATE = join(ATLAS_ROOT, "scripts", "check-graph.mjs");

// ── RED:镜像 dist + 镜像门禁脚本 + 注入幽灵边 ──
const root = scratchDir("inv58");
mirrorTree(join(ATLAS_ROOT, "dist"), join(root, "dist"));
copyFileInto(root, REAL_GATE, join("scripts", "check-graph.mjs"));
copyFileInto(root, join(ATLAS_ROOT, "scripts", "lib", "gate-kit.mjs"), join("scripts", "lib", "gate-kit.mjs"));
copyFileInto(root, join(ATLAS_ROOT, "scripts", "lib", "shot.mjs"), join("scripts", "lib", "shot.mjs"));
copyFileInto(root, join(ATLAS_ROOT, "astro.config.mjs"), "astro.config.mjs");
let realEdgeCount = -1;
patchJson(root, join("dist", "registry", "graph.json"), (g) => {
  realEdgeCount = g.edges.length;
  g.edges = [...g.edges, { source: "styles/glassmorphism", target: "ghost/void-node", kind: "pairs-with" }];
  return g;
});

const red = await runNode(join(root, "scripts", "check-graph.mjs"), [], { cwd: root, timeoutMs: 300_000 });
const combined = red.stdout + red.stderr;
const r1 = phase("RED: 幽灵边(端点指向不存在节点)→ check-graph exit 1", red.code === 1, `exit=${red.code}`);
const r2 = phase("RED: 断言失败落在图结构断言上(边数/端点完整性)", combined.includes("断言失败") && (combined.includes("边数") || combined.includes("边端点")), (combined.split("\n").find((l) => l.includes("断言失败")) ?? "").trim().slice(0, 200));
const r3 = phase("RED: 门禁先以 graph.json 为期望值源(preflight 未被绕过)", combined.includes(`check-graph:FAIL`) || combined.includes("期望值源"), (combined.split("\n").find((l) => l.includes("check-graph:FAIL")) ?? "").trim().slice(0, 200));

// ── GREEN:当前真实树 ──
const green = await runNode(REAL_GATE, [], { timeoutMs: 300_000 });
const gcombined = green.stdout + green.stderr;
const g1 = phase("GREEN: 真实树 check-graph 全过(exit 0)", green.code === 0, `exit=${green.code}`);
const g2 = phase("GREEN: 汇总行 PASS(含交互断言明细)", gcombined.includes("check-graph:PASS"), (gcombined.split("\n").find((l) => l.includes("check-graph:PASS")) ?? "").trim().slice(0, 160));

verdict("INV-58", r1 && r2 && r3, g1 && g2, { injected: { ghostTarget: "ghost/void-node", realEdgeCount }, red: { code: red.code }, green: { code: green.code } });
