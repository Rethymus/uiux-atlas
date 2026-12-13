// scripts/fuzz/all.mjs —— 22 类 bug 分类的 fast-check 性质套件汇总 runner。
// 固定种子顺序跑全部性质,汇总「性质数 / 生成输入数 / 反例数 / 处置」,exit 码反映结果:
//   exit 0 = 全部性质通过(零反例);exit 1 = 存在反例(防线缺口,记录到 gaps,不在套件内补门禁);
//   exit 2 = 套件自身故障(文件缺失/装载失败)。
//
// 用法:
//   node scripts/fuzz/all.mjs [--seed 20261213] [--only <suiteSlug>...] [--gate]
//   --gate 等价 FUZZ_RUN_GATE=1(附真实 check-demos 门禁实证:fixture 红例 + 既有条目绿例,
//   fixture 放 .scratch-report/ 用完清理;需 Edge 与 dist,约 +2–3 分钟)
//
// 分类 ↔ 套件对照(类名 → 文件):
//   CRLF 静默不匹配                → fuzz-crlf-frontmatter.mjs
//   schema 枚举/约束越界           → fuzz-schema-params.mjs(重点①)
//   计数钉漂移(九处人工同步)      → fuzz-count-pins.mjs(重点③,确定性)
//   关系目标不存在/自指/镜像吞并    → fuzz-relations-guard.mjs(重点②)
//   evidence 非逐字                → fuzz-evidence-verbatim.mjs(重点②)
//   ts1117 重复键                  → fuzz-duplicate-keys.mjs(重点④,含尾逗号)
//   MDX 裸 <数字                   → fuzz-mdx-bare-lt.mjs(重点④)
//   逗号语法缺陷(CSS 函数缺逗号)  → fuzz-css-fn-comma.mjs(重点④)
//   caret 眨眼 stage-unstable      → fuzz-stage-unstable-hazard.mjs(重点⑤)
//   陈旧基线                       → fuzz-stale-baseline.mjs
//   陈旧账本                       → fuzz-stale-ledger.mjs
//   后台链退出码吞没               → fuzz-chain-exit-code.mjs
//   缓冲日志假空                   → fuzz-buffered-log.mjs
//   m3 指示器 0×0 参数缺陷         → fuzz-param-dimension-unit.mjs
//   captureBeyondViewport 非确定   → fuzz-screenshot-capture-protocol.mjs
//   懒水合零高度占位               → fuzz-lazy-hydration.mjs
//   事件绑定遗漏(键盘有鼠标无)    → fuzz-event-binding.mjs
//   响应式溢出/重叠                → fuzz-viewport-overflow.mjs
//   重构接线缺陷误诊 flake         → fuzz-flake-misdiagnosis.mjs
//   事实陈旧/支持主张过时          → fuzz-fact-staleness.mjs
//   声明-实况失配                  → fuzz-claim-vs-reality.mjs
//   demo 默认态隐藏参数效果        → fuzz-stage-no-change-default.mjs
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

const argv = process.argv.slice(2);
const flag = (name) => {
  const i = argv.indexOf(name);
  if (i === -1) return false;
  argv.splice(i, 1);
  return true;
};
const runGate = flag("--gate") || process.env.FUZZ_RUN_GATE === "1";
if (runGate) process.env.FUZZ_RUN_GATE = "1";
let baseSeed = 20261213;
const seedIdx = argv.indexOf("--seed");
if (seedIdx !== -1) {
  baseSeed = Number(argv[seedIdx + 1]);
  argv.splice(seedIdx, 2);
}
const only = [...argv];

// 固定顺序(与头注对照表一致;种子按此序逐套件派生,可复现)
const SUITES = [
  ["crlf-frontmatter", "./fuzz-crlf-frontmatter.mjs", "CRLF 静默不匹配"],
  ["schema-params", "./fuzz-schema-params.mjs", "schema 枚举/约束越界(subgroup/system/unit/scene 带)"],
  ["count-pins", "./fuzz-count-pins.mjs", "计数钉漂移(九处人工同步)"],
  ["relations-guard", "./fuzz-relations-guard.mjs", "关系目标不存在/自指/镜像吞并"],
  ["evidence-verbatim", "./fuzz-evidence-verbatim.mjs", "evidence 非逐字"],
  ["duplicate-keys", "./fuzz-duplicate-keys.mjs", "ts1117 重复键(+④尾逗号)"],
  ["mdx-bare-lt", "./fuzz-mdx-bare-lt.mjs", "MDX 裸 <数字"],
  ["css-fn-comma", "./fuzz-css-fn-comma.mjs", "逗号语法缺陷(CSS 函数缺逗号)"],
  ["stage-unstable-hazard", "./fuzz-stage-unstable-hazard.mjs", "caret 眨眼 stage-unstable(自动聚焦抢占)"],
  ["stale-baseline", "./fuzz-stale-baseline.mjs", "陈旧基线(visual/perf 字节锚/demo-gate)"],
  ["stale-ledger", "./fuzz-stale-ledger.mjs", "陈旧账本"],
  ["chain-exit-code", "./fuzz-chain-exit-code.mjs", "后台链退出码吞没"],
  ["buffered-log", "./fuzz-buffered-log.mjs", "缓冲日志假空"],
  ["param-dimension-unit", "./fuzz-param-dimension-unit.mjs", "m3 指示器 0×0 参数缺陷"],
  ["screenshot-capture-protocol", "./fuzz-screenshot-capture-protocol.mjs", "captureBeyondViewport 非确定"],
  ["lazy-hydration", "./fuzz-lazy-hydration.mjs", "懒水合零高度占位错过 IntersectionObserver"],
  ["event-binding", "./fuzz-event-binding.mjs", "事件绑定遗漏(键盘有鼠标无)"],
  ["viewport-overflow", "./fuzz-viewport-overflow.mjs", "响应式溢出/重叠"],
  ["flake-misdiagnosis", "./fuzz-flake-misdiagnosis.mjs", "重构接线缺陷误诊 flake"],
  ["fact-staleness", "./fuzz-fact-staleness.mjs", "事实陈旧/支持主张过时"],
  ["claim-vs-reality", "./fuzz-claim-vs-reality.mjs", "声明-实况失配(教学文案/数值)"],
  ["stage-no-change-default", "./fuzz-stage-no-change-default.mjs", "demo 默认态隐藏参数效果(stage-no-change)"],
];

const t0 = Date.now();
const allRows = [];
const failures = [];
for (const [slug, file, title] of SUITES) {
  if (only.length > 0 && !only.includes(slug)) continue;
  const mod = await import(pathToFileURL(join(here, file)).href);
  if (typeof mod.run !== "function") {
    console.error(`all: 套件 ${slug} 缺 run()(${file})`);
    process.exit(2);
  }
  let rows;
  try {
    rows = await mod.run(baseSeed);
  } catch (e) {
    console.error(`all: 套件 ${slug} 装载/运行故障:${e?.stack ?? e}`);
    process.exit(2);
  }
  allRows.push(...rows);
  const bad = rows.filter((r) => !r.ok);
  const gen = rows.reduce((s, r) => s + r.generated, 0);
  console.log(`[${slug}] ${title} — ${rows.length} 性质, 生成 ${gen}, 反例 ${bad.length}${bad.length ? " ←" : ""}`);
  for (const r of bad) {
    failures.push({ suite: slug, category: title, ...r });
    console.error(`  ✗ ${r.property}`);
    console.error(`    seed=${r.seed} generated=${r.generated} 反例=${JSON.stringify(r.counterexample)}`);
  }
  for (const r of rows.filter((r) => r.skipped)) {
    console.log(`  ⊘ ${r.property}(跳过:${r.note})`);
  }
}

const totals = {
  seed: baseSeed,
  gateRuns: runGate,
  categories: new Set(allRows.map((r) => r.suite)).size,
  properties: allRows.length,
  fuzzProperties: allRows.filter((r) => r.kind === "fuzz").length,
  deterministicChecks: allRows.filter((r) => r.kind === "deterministic" && !r.skipped).length,
  skipped: allRows.filter((r) => r.skipped).length,
  generatedInputs: allRows.reduce((s, r) => s + r.generated, 0),
  counterexamples: failures.length,
  ms: Date.now() - t0,
};
console.log("\n=== 汇总 ===");
console.log(JSON.stringify(totals, null, 2));
if (failures.length > 0) {
  console.error(`\n${failures.length} 反例(防线缺口;逐条含种子与缩水反例,可复现):`);
  for (const f of failures) console.error(` - [${f.suite}] ${f.property}\n   ${f.counterexample?.detail ?? ""}`);
  process.exit(1);
}
console.log("全部性质通过(先红后绿锚点在档;exit 0)");
process.exit(0);
