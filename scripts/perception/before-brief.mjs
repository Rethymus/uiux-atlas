// 感知实验 4(盲复刻前后测)的「前测简报」:V20 之前的一键复刻 Prompt——四层结构,无行为契约段、无行为验收接口。
// 渲染器取修复前提交 1390c3f 的 src/lib/prompt.ts + prompt-v2.mjs + techniques.ts(与 verify-prompt-v2 的字节稳定基准同一提交);
// 输入 schema 取首次接口回填之前的树(9650d19c)——盲复刻中回填进 schema.interface 的控件 / 状态名 / 分段数也属词表,
// 取当前 schema 会把它们漏进前测简报。两侧都钉死提交,不随工作区漂移。
// 用法:node scripts/perception/before-brief.mjs <cat/slug> [more ids…] → out/replication/<条目>/brief-before.md
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { replicationDir } from "../lib/replication-brief.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
/** 前测渲染器所在提交(「无词表 prompt」的机器定义;不随 HEAD 漂移) */
export const BEFORE_REF = "1390c3f";
/** 前测 schema 所在提交:首次把接口回填进 schema 之前(53924919 的父提交) */
export const BEFORE_SCHEMA_REF = "9650d19c";

const gitBlob = (ref, path) => execFileSync("git", ["show", `${ref}:${path}`], { cwd: root, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });

// 生成器(模板内不用反引号):旧渲染器 + 当前 schema + 同一默认快照口径
const GENERATOR = [
  'import { readFileSync } from "node:fs";',
  'import { pathToFileURL } from "node:url";',
  "const [schemaRoot, storePath, promptPath, idsJson, locale] = process.argv.slice(2);",
  "const out = {};",
  'for (const id of JSON.parse(idsJson)) {',
  '  const schema = JSON.parse(readFileSync(schemaRoot + "/" + id + "/schema.json", "utf8"));',
  '  const { serializeParamValue } = await import(pathToFileURL(storePath).href);',
  '  const { buildPrompt } = await import(pathToFileURL(promptPath).href);',
  "  const snapshot = schema.params.map((p) => ({ name: p.name, value: serializeParamValue(p, structuredClone(p.default)) }));",
  "  out[id] = String(buildPrompt(schema, snapshot, locale));",
  "}",
  "process.stdout.write(JSON.stringify(out));",
].join("\n");

/** 一组条目的前测简报文本(id → text) */
export function buildBeforeBriefs(ids, locale = "zh") {
  const tmp = mkdtempSync(join(tmpdir(), "uiux-replication-before-"));
  try {
    const write = (path, data) => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, data);
    };
    const promptDir = join(tmp, "src", "lib");
    write(join(promptDir, "prompt.ts"), gitBlob(BEFORE_REF, "src/lib/prompt.ts"));
    write(join(promptDir, "prompt-v2.mjs"), gitBlob(BEFORE_REF, "src/lib/prompt-v2.mjs"));
    write(join(tmp, "src", "data", "techniques.ts"), gitBlob(BEFORE_REF, "src/data/techniques.ts"));
    const schemaRoot = join(tmp, "entries");
    for (const id of ids) write(join(schemaRoot, id, "schema.json"), gitBlob(BEFORE_SCHEMA_REF, `src/content/entries/${id}/schema.json`));
    const gen = join(tmp, "gen-before.mts");
    write(gen, GENERATOR);
    const res = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", gen, schemaRoot, join(root, "src", "lib", "store.ts"), join(promptDir, "prompt.ts"), JSON.stringify(ids), locale], {
      cwd: root,
      encoding: "utf8",
      timeout: 120_000,
      maxBuffer: 64 * 1024 * 1024,
    });
    if (res.status !== 0) throw new Error((res.stderr || res.stdout || "前测简报生成子进程失败").slice(-800));
    const out = JSON.parse(res.stdout);
    for (const id of ids) if (typeof out[id] !== "string") throw new Error(`前测简报缺失:${id}`);
    return out;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** 落盘一条条目的前测简报(out/replication/<条目>/brief-before.md,尾换行);返回 { file, chars } */
export function writeBeforeBrief(id, locale = "zh") {
  const file = join(replicationDir(id), "brief-before.md");
  mkdirSync(dirname(file), { recursive: true });
  const text = buildBeforeBriefs([id], locale)[id];
  writeFileSync(file, `${text}\n`);
  return { file, chars: text.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ids = process.argv.slice(2);
  if (!ids.length) {
    console.error("usage: node scripts/perception/before-brief.mjs <cat/slug> [more ids…]");
    process.exit(2);
  }
  for (const id of ids) {
    const { file, chars } = writeBeforeBrief(id);
    console.log(`BEFORE_BRIEF_WRITTEN ${file} (${chars} chars)`);
  }
}
