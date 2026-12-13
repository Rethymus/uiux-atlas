// 普查④ 分析器:把 NODE_V8_COVERAGE 目录汇总成「门禁自身粗覆盖」数字。
// 口径(如实标注):
//  · 只统计本次实际运行的 7 个快速门禁(verify-entries / verify-dist / check-relations /
//    check-vocabulary / check-contracts / verify-registry / test-palette-search)的覆盖;
//    build/browser 类门禁(check-visual / check-demos / check-theme-fx / check-live 等)
//    未纳入,其分支在本普查中标记为「本会话未执行」。
//  · 每个门禁是在「通过路径」上运行的:失败分支(throw / exit 1)天然未执行 —— 这正是
//    「哪些分支从不执行」的主体。行级未覆盖区间按 V8 block/function 级 range 计数,
//    不做控制流精确分支覆盖(非正式 coverage 工具口径)。
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const covDir = join(here, "v8cov");

// 汇总 coverage JSON:按源文件聚合(多次运行取并集,任一次 count>0 即视为执行过)
const byFile = new Map(); // srcPath -> Array<run>, run = { covered:[[s,e]...], uncovered:[[s,e]...], fns }
for (const name of readdirSync(covDir)) {
  if (!name.endsWith(".json")) continue;
  const data = JSON.parse(readFileSync(join(covDir, name), "utf8"));
  const runsByFile = new Map();
  for (const script of data.result) {
    let p;
    try { p = new URL(script.url).pathname; } catch { continue; }
    if (process.platform === "win32" && p.startsWith("/")) p = p.slice(1);
    p = p.split("/").join("\\");
    if (!p.startsWith(root)) continue;
    const rel = relative(root, p);
    if (!rel.startsWith("scripts") && !rel.startsWith("src") && !rel.startsWith("mcp")) continue;
    if (!runsByFile.has(rel)) runsByFile.set(rel, []);
    runsByFile.get(rel).push(script.functions.flatMap((f) => f.ranges.map((r) => ({ start: r.startOffset, end: r.endOffset, count: r.count, fn: f.functionName }))));
  }
  // 每个 JSON = 一次进程运行;同文件在该运行内合并
  for (const [rel, runScripts] of runsByFile) {
    if (!byFile.has(rel)) byFile.set(rel, []);
    byFile.get(rel).push(runScripts.flat());
  }
}

const mergeIv = (ivs) => {
  const s = ivs.filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [a, b] of s) {
    if (out.length === 0 || a > out[out.length - 1][1]) out.push([a, b]);
    else out[out.length - 1][1] = Math.max(out[out.length - 1][1], b);
  }
  return out;
};
// V8 语义:count==0 的 range 不会包含 count>0 的子 range —— count==0 区间并集即本次未执行
const intersectIv = (a, b) => {
  const out = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    const lo = Math.max(a[i][0], b[j][0]);
    const hi = Math.min(a[i][1], b[j][1]);
    if (hi > lo) out.push([lo, hi]);
    if (a[i][1] < b[j][1]) i++; else j++;
  }
  return out;
};

const BRANCH_RE = /\b(if|else|case|catch|\?|throw|process\.exit)\b/g;
const results = [];
for (const [rel, runs] of byFile) {
  let text;
  try { text = readFileSync(join(root, rel), "utf8"); } catch { continue; }
  const lineStarts = [];
  let pos = 0;
  for (const line of text.split("\n")) { lineStarts.push(pos); pos += line.length + 1; }
  const lineOf = (offset) => {
    let lo = 0, hi = lineStarts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (lineStarts[mid] <= offset) lo = mid; else hi = mid - 1; }
    return lo;
  };
  const totalLines = lineStarts.length;
  // 每次运行的未执行区间(count==0 并集),跨运行取交集 = 普查全程从未执行
  const perRunUncovered = runs.map((rs) => mergeIv(rs.filter((r) => r.count === 0).map((r) => [r.start, r.end])));
  let gaps = perRunUncovered[0] ?? [[0, text.length]];
  for (let i = 1; i < perRunUncovered.length; i++) gaps = intersectIv(gaps, perRunUncovered[i]);
  const uncoveredLines = new Set();
  for (const [s, e] of gaps) {
    for (let l = lineOf(s); l <= lineOf(Math.min(e, text.length - 1)); l++) {
      const ls = lineStarts[l];
      const le = l + 1 < lineStarts.length ? lineStarts[l + 1] - 1 : text.length;
      const trimmed = text.slice(ls, le).trim();
      if (trimmed && trimmed !== "}" && trimmed !== "{" && trimmed !== ");") uncoveredLines.add(l + 1);
    }
  }
  let branchKw = 0;
  for (const [s, e] of gaps) branchKw += (text.slice(s, e).match(BRANCH_RE) || []).length;
  const fns = new Map();
  for (const rs of runs) for (const r of rs) if (!fns.has(r.fn)) fns.set(r.fn, true);
  const deadFns = [...fns.keys()].filter((fn) => {
    // 任一运行里该函数有 count>0 的 range 即视为执行过
    return runs.every((rs) => rs.filter((r) => r.fn === fn).every((r) => r.count === 0));
  });
  results.push({
    file: rel,
    totalLines,
    uncoveredLines: uncoveredLines.size,
    uncoveredRanges: gaps.length,
    uncoveredBranchKeywords: branchKw,
    functionsTotal: fns.size,
    functionsNeverInvoked: deadFns.length,
    deadFnNames: deadFns.slice(0, 12),
  });
}
results.sort((a, b) => (a.file < b.file ? -1 : 1));
writeFileSync(join(here, "v8-coverage-summary.json"), JSON.stringify({ generatedAt: new Date().toISOString(), methodology: { tool: "NODE_V8_COVERAGE block/function ranges", gatesRun: ["verify-entries", "verify-dist", "check-relations", "check-vocabulary", "check-contracts", "verify-registry", "test-palette-search"], caveat: "通过路径运行:失败分支(throw/exit1)天然未执行;browser/build 类门禁未纳入;非控制流级精确分支覆盖" }, files: results }, null, 2) + "\n");
console.log("analyzed files:", results.length);
for (const r of results.filter((x) => x.file.startsWith("scripts") && !x.file.includes("node_modules"))) {
  if (r.uncoveredLines > 0 || r.functionsNeverInvoked > 0) {
    console.log(`${r.file}  lines=${r.totalLines} uncoveredLines=${r.uncoveredLines} (${(100 * r.uncoveredLines / r.totalLines).toFixed(1)}%) ranges=${r.uncoveredRanges} branchKw=${r.uncoveredBranchKeywords} deadFns=${r.functionsNeverInvoked}/${r.functionsTotal} ${JSON.stringify(r.deadFnNames.slice(0, 6))}`);
  }
}
