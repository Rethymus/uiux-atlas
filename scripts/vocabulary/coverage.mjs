// V20 阶段 5|覆盖率报告:外部清单(Material 转场模式 / Apple HIG Motion / WAAPI 特性)对词汇表的覆盖情况。
// 数据在 data/vocabulary/coverage/<id>.json;每条带「锚点」——必须在源笔记(notes)里找得到,找不到 = 这条不是从源里来的。
// 状态三态:已收录(须指向存在的 SKOS 概念)/ 待收录(须写说明)/ 有据不收录(须写理由);entries 为站内条目,条目 id 须存在。
// 「收录」只认词汇表:站内有条目、词汇没立词的,记「待收录」并在「站内条目」列列出——报告的目的就是把这两件事分开。
// 用法:node scripts/vocabulary/coverage.mjs --write → out/design-study/v20/coverage/{<id>.md, summary.json}
//      被动引用(scripts/check-vocabulary.mjs):校验数据 + 核对入库报告是否与数据一致(过期即 FAIL)。
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const COVERAGE_DIR = "data/vocabulary/coverage";
export const COVERAGE_OUT = "out/design-study/v20/coverage";
export const STATUSES = ["已收录", "待收录", "有据不收录"];
const nonEmpty = (v) => typeof v === "string" && v.trim().length > 0;

export const listCoverage = (root) =>
  readdirSync(join(root, COVERAGE_DIR))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => f.replace(/\.json$/, ""));

export const loadCoverage = (root, id) => JSON.parse(readFileSync(join(root, COVERAGE_DIR, `${id}.json`), "utf8"));

/** 逐条校验;返回问题清单(空 = 自洽)。conceptIds = 合并后的 SKOS 概念 id 集合 */
export function validateCoverage(root, data, conceptIds) {
  const problems = [];
  const notesPath = join(root, data.source?.notes ?? "");
  const notes = existsSync(notesPath) ? readFileSync(notesPath, "utf8") : null;
  if (!notes) problems.push(`源笔记缺失:${data.source?.notes}`);
  if (!Array.isArray(data.items) || data.items.length === 0) problems.push("清单为空");
  const seen = new Set();
  (data.items ?? []).forEach((item, i) => {
    const at = `第 ${i + 1} 条 ${item.id ?? "(无 id)"}`;
    if (!nonEmpty(item.id) || seen.has(item.id)) problems.push(`${at}:id 缺失或重复`);
    seen.add(item.id);
    if (!nonEmpty(item.name?.zh) || !nonEmpty(item.name?.en)) problems.push(`${at}:名称缺双语`);
    if (!STATUSES.includes(item.status)) problems.push(`${at}:状态「${item.status}」不在三态内`);
    if (!nonEmpty(item.anchor)) problems.push(`${at}:缺锚点`);
    else if (notes && !notes.includes(item.anchor)) problems.push(`${at}:锚点在源笔记里找不到「${item.anchor}」`);
    if (item.status === "已收录" && (!nonEmpty(item.concept) || !conceptIds.has(item.concept))) problems.push(`${at}:已收录但概念不存在「${item.concept}」`);
    if (item.status === "待收录" && !nonEmpty(item.note)) problems.push(`${at}:待收录缺说明`);
    if (item.status === "有据不收录" && !nonEmpty(item.reason)) problems.push(`${at}:有据不收录缺理由`);
    for (const e of item.entries ?? []) if (!existsSync(join(root, "src", "content", "entries", ...e.split("/"), "schema.json"))) problems.push(`${at}:站内条目不存在「${e}」`);
  });
  return problems;
}

export const countsOf = (data) => {
  const c = { 已收录: 0, 待收录: 0, 有据不收录: 0 };
  for (const item of data.items ?? []) if (item.status in c) c[item.status] += 1;
  const total = c.已收录 + c.待收录 + c.有据不收录;
  const applicable = total - c.有据不收录;
  return { ...c, total, applicable, rate: applicable ? c.已收录 / applicable : NaN };
};

export const coverageSummary = (lists) => {
  const per = Object.fromEntries(lists.map(({ id, data }) => [id, { title: data.title, counts: countsOf(data) }]));
  const total = lists.reduce((acc, { data }) => {
    const c = countsOf(data);
    for (const k of ["已收录", "待收录", "有据不收录", "total", "applicable"]) acc[k] += c[k];
    return acc;
  }, { 已收录: 0, 待收录: 0, 有据不收录: 0, total: 0, applicable: 0 });
  return { per, total: { ...total, rate: total.applicable ? total.已收录 / total.applicable : NaN } };
};

export function renderCoverage(data) {
  const c = countsOf(data);
  const pct = `${(c.rate * 100).toFixed(0)}%`;
  const esc = (s) => String(s ?? "").replaceAll("|", "\\|");
  return [
    `# 覆盖率报告|${data.title.zh}(${data.title.en})`,
    "",
    `> 源:${data.source.url}(笔记 \`${data.source.notes}\`,${data.source.retrieved} 取得)`,
    `> 取条口径:${data.source.basis}`,
    "> 状态只认词汇表:「已收录」= 有对应的 SKOS 概念;站内有条目而词汇未立词的记「待收录」,条目列在「站内条目」;「有据不收录」= 平台专有 / 实现细节,Web 词表不收,理由逐条给出。",
    "",
    `**已收录 ${c.已收录} / 待收录 ${c.待收录} / 有据不收录 ${c.有据不收录} · 共 ${c.total} 项;适用项(共 − 有据不收录 = ${c.applicable})覆盖率 ${pct}**`,
    "",
    "| # | 条目 | 状态 | 词汇概念 | 站内条目 | 说明 / 理由 |",
    "|---|---|---|---|---|---|",
    ...(data.items ?? []).map((item, i) =>
      `| ${i + 1} | ${esc(item.name.zh)}(${esc(item.name.en)}) | ${item.status} | ${item.concept ? `\`${item.concept}\`` : "—"} | ${(item.entries ?? []).map((e) => `\`${e}\``).join("<br>") || "—"} | ${esc(item.reason ?? item.note ?? "")} |`,
    ),
    "",
  ].join("\n");
}

export function renderSummary(summary) {
  const row = ([id, s]) => `| ${id} | ${s.title.zh} | ${s.counts.已收录} | ${s.counts.待收录} | ${s.counts.有据不收录} | ${s.counts.total} | ${s.counts.applicable} | ${(s.counts.rate * 100).toFixed(0)}% |`;
  return [
    "# 覆盖率汇总(V20 阶段 5)",
    "",
    "| 清单 | 标题 | 已收录 | 待收录 | 有据不收录 | 共 | 适用项 | 覆盖率 |",
    "|---|---|---|---|---|---|---|---|",
    ...Object.entries(summary.per).map(row),
    row(["合计", { title: { zh: "三份清单" }, counts: summary.total }]),
    "",
    "生成:node scripts/vocabulary/coverage.mjs --write(数据:data/vocabulary/coverage/*.json;逐条校验见 scripts/check-vocabulary.mjs)",
    "",
  ].join("\n");
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ids = listCoverage(root);
  const concepts = ["concepts.json", ...readdirSync(join(root, "data", "vocabulary")).filter((f) => /^concepts-.+\.json$/.test(f))]
    .flatMap((f) => JSON.parse(readFileSync(join(root, "data", "vocabulary", f), "utf8")).concepts.map((c) => c.id));
  const lists = ids.map((id) => ({ id, data: loadCoverage(root, id) }));
  const bad = lists.flatMap(({ id, data }) => validateCoverage(root, data, new Set(concepts)).map((p) => `${id}:${p}`));
  if (bad.length) {
    console.error("coverage: FAIL");
    for (const b of bad) console.error(" -", b);
    process.exit(1);
  }
  const summary = coverageSummary(lists);
  if (process.argv.includes("--write")) {
    mkdirSync(join(root, COVERAGE_OUT), { recursive: true });
    for (const { id, data } of lists) writeFileSync(join(root, COVERAGE_OUT, `${id}.md`), renderCoverage(data));
    writeFileSync(join(root, COVERAGE_OUT, "summary.md"), renderSummary(summary));
    writeFileSync(join(root, COVERAGE_OUT, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
    console.log(`coverage: WROTE ${COVERAGE_OUT}/{${ids.join(",")},summary}.{md,json}`);
  }
  console.log(renderSummary(summary));
}
