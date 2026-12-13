// probe-INV-59.mjs — 契约工作台行为(invariants.json INV-59,source:
// scripts/check-contracts.mjs:157-222;源码层 26-90)红绿探针。
//
// RED(违反输入 → 检测器报错):.scratch-report/inv59/ 镜像门禁脚本 + gate-kit/shot
// + astro.config + src 依赖 + out 台账 + dist(硬链接),把
// src/content/entries/styles/glassmorphism/schema.json 的
// promptTemplate.interaction.character.zh 改为已撰写文案(en 保持「不适用」默认)——
// 双语原子配对约束(zh/en 必须同为默认或同为撰写)被破坏。
// 断言:check-contracts exit 1 且 [FAIL] contract-bilingual-pairing。
// GREEN(当前真实树):check-contracts 跑真实树,断言 exit 0。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  copyFileInto, mirrorTree, patchJson, phase, runNode, scratchDir, verdict, ATLAS_ROOT,
} from "./lib-probe.mjs";

const REAL_GATE = join(ATLAS_ROOT, "scripts", "check-contracts.mjs");
const { CONTRACT_DEFAULTS } = await import(`file:///${join(ATLAS_ROOT, "src", "lib", "interaction-contract.mjs").replace(/\\/g, "/")}`);

// ── RED:镜像树 + 双语配对破坏注入 ──
const root = scratchDir("inv59");
copyFileInto(root, REAL_GATE, join("scripts", "check-contracts.mjs"));
copyFileInto(root, join(ATLAS_ROOT, "scripts", "lib", "gate-kit.mjs"), join("scripts", "lib", "gate-kit.mjs"));
copyFileInto(root, join(ATLAS_ROOT, "scripts", "lib", "shot.mjs"), join("scripts", "lib", "shot.mjs"));
copyFileInto(root, join(ATLAS_ROOT, "astro.config.mjs"), "astro.config.mjs");
copyFileInto(root, join(ATLAS_ROOT, "src", "lib", "interaction-contract.mjs"), join("src", "lib", "interaction-contract.mjs"));
copyFileInto(root, join(ATLAS_ROOT, "src", "i18n", "ui.ts"), join("src", "i18n", "ui.ts"));
copyFileInto(root, join(ATLAS_ROOT, "src", "components", "ContractsWorkbench.astro"), join("src", "components", "ContractsWorkbench.astro"));
copyFileInto(root, join(ATLAS_ROOT, "out", "v18-debt-ledger.json"), join("out", "v18-debt-ledger.json"));
copyFileInto(root, join(ATLAS_ROOT, "out", "prompt-test", "v2-report.json"), join("out", "prompt-test", "v2-report.json"));
mirrorTree(join(ATLAS_ROOT, "src", "content", "entries"), join(root, "src", "content", "entries"));
mirrorTree(join(ATLAS_ROOT, "dist"), join(root, "dist"));
const injectedZh = "角色层只在空态出现一次,单次不超过 2 秒。"; // 已撰写文案
patchJson(root, join("src", "content", "entries", "styles", "glassmorphism", "schema.json"), (schema) => {
  schema.promptTemplate.interaction.character.zh = injectedZh; // zh 撰写 / en 默认 → 配对破坏
  return schema;
});

const red = await runNode(join(root, "scripts", "check-contracts.mjs"), [], { cwd: root, timeoutMs: 600_000 });
const combined = red.stdout + red.stderr;
const r1 = phase("RED: 配对破坏注入 → check-contracts exit 1", red.code === 1, `exit=${red.code}`);
const r2 = phase("RED: 检测器点名 contract-bilingual-pairing", combined.includes("[FAIL] contract-bilingual-pairing"), (combined.split("\n").find((l) => l.includes("contract-bilingual-pairing")) ?? "").trim().slice(0, 220));
const r3 = phase("RED: 违例条目被点名(styles/glassmorphism.character)", combined.includes("styles/glassmorphism.character"), "");
const r4 = phase("RED: 注入确实落进镜像 schema(仅动 zh,不动 en)", (() => {
  const s = JSON.parse(readFileSync(join(root, "src", "content", "entries", "styles", "glassmorphism", "schema.json"), "utf8"));
  return s.promptTemplate.interaction.character.zh === injectedZh && s.promptTemplate.interaction.character.en === CONTRACT_DEFAULTS.character.en;
})(), "");

// ── GREEN:当前真实树 ──
const green = await runNode(REAL_GATE, [], { timeoutMs: 600_000 });
const gcombined = green.stdout + green.stderr;
const g1 = phase("GREEN: 真实树 check-contracts 全过(exit 0)", green.code === 0, `exit=${green.code}`);
const g2 = phase("GREEN: 汇总行全过", /\d+\/\d+ checks passed/.test(gcombined) && !gcombined.includes("[FAIL]"), (gcombined.split("\n").find((l) => l.includes("checks passed")) ?? "").trim().slice(0, 160));

verdict("INV-59", r1 && r2 && r3 && r4, g1 && g2, { red: { code: red.code }, green: { code: green.code }, injectedZh });
