// 生成 src/data/studio-entry-notes.mjs(白板条目备注:改全局 / 固定 id / 两两互扰)。
// 用法:node scripts/gen-studio-entry-notes.mjs(改了任何 demo 之后跑一次,再跑 check-studio)。
// 口径单一源 = scripts/lib/demo-css-scan.mjs;门禁逐项比对生成结果,手改数据文件必被拦下。
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { scanConflicts, scanDemoCss, scanFixedIds, scanGlobalFx } from "./lib/demo-css-scan.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const entriesRoot = join(root, "src", "content", "entries");
const outFile = join(root, "src", "data", "studio-entry-notes.mjs");

const ids = [];
for (const cat of readdirSync(entriesRoot)) {
  const dir = join(entriesRoot, cat);
  if (!statSync(dir).isDirectory()) continue;
  for (const slug of readdirSync(dir)) if (existsSync(join(dir, slug, "schema.json"))) ids.push(`${cat}/${slug}`);
}
ids.sort();

const globalFx = [];
const sharedIds = {};
const demos = new Map();
for (const id of ids) {
  const file = join(entriesRoot, id, "demo", "Demo.tsx");
  if (!existsSync(file)) continue;
  const src = readFileSync(file, "utf8");
  if (scanGlobalFx(src)) globalFx.push(id);
  const n = scanFixedIds(src);
  if (n) sharedIds[id] = n;
  demos.set(id, scanDemoCss(src));
}
const conflicts = scanConflicts(demos);

const q = (s) => `"${s}"`;
const text = `// 白板条目备注(生成文件,勿手改):node scripts/gen-studio-entry-notes.mjs
// 口径单一源 = scripts/lib/demo-css-scan.mjs;scripts/check-studio.mjs 逐项比对,改了 demo 没重新生成 → 门禁红。
//
// sharedIds:demo 里出现写死 DOM id(id="…")的条目及其个数。单独上板没问题;同一张板放两个副本则
// id 重复,<label for> 与按字面 id 的全局查找都会指向第一个实例。调色板打「固定 id」标,内置模板
// 不用这类条目做重复实例。
// globalFx:demo 会改 document 级状态(html / body 属性、View Transition)的条目。同板其他节点可能
// 受影响,调色板打「改全局」标。
// conflicts:两个 demo 同屏时样式会互相覆盖的条目对,"a|b|what"(what = 类名,或 "@" + @keyframes 名)。
// demo 的 <style> 是全局的:同名类规则体不同则后挂载的覆盖先挂载的。白板据此只在板上真出现
// 互扰对时提示「画布预览可能失真」;导出的 Prompt 由条目参数编译,不读画布 DOM,不受影响。

export const STUDIO_ENTRY_NOTES = {
  globalFx: [
${globalFx.map((id) => `    ${q(id)},`).join("\n")}
  ],
  sharedIds: {
${Object.entries(sharedIds)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([id, n]) => `    ${q(id)}: ${n},`)
  .join("\n")}
  },
  conflicts: [
${conflicts.map((c) => `    ${q(c)},`).join("\n")}
  ],
};
`;
writeFileSync(outFile, text);
const pairs = new Set(conflicts.map((c) => c.split("|").slice(0, 2).join("|")));
console.log(`gen-studio-entry-notes: ${ids.length} 条 → globalFx ${globalFx.length} / 固定 id ${Object.keys(sharedIds).length} / 互扰 ${conflicts.length} 条(${pairs.size} 对条目)`);
