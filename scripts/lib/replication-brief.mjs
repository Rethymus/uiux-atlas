// 简报(V20 阶段 4 盲复刻):条目的一键复刻 Prompt 落成文件,是复刻代理的唯一输入。
// 与站点「复制 Prompt」同源:同一 buildPrompt、同一默认快照口径(PromptExport 的 store.exportSnapshot
// = serializeParamValue(p, default)),不带出处地址(站点导出按钮同样不带)。
// 盲复刻门禁(check-replication.mjs)据此核对入库简报是否仍是当前 Prompt 的逐字节产物。
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const REPLICATION_DIR = join(ROOT, "out", "replication");
export const replicationDir = (id) => join(REPLICATION_DIR, id.replaceAll("/", "_"));
export const briefPath = (id) => join(replicationDir(id), "brief.md");

// 生成器走 node --experimental-strip-types 子进程(buildPrompt / store 是 TS;模板内不用反引号)
const GENERATOR = [
  'import { readFileSync } from "node:fs";',
  'import { pathToFileURL } from "node:url";',
  "const [entriesRoot, storePath, promptPath, idsJson, locale] = process.argv.slice(2);",
  "const out = {};",
  'for (const id of JSON.parse(idsJson)) {',
  '  const schema = JSON.parse(readFileSync(entriesRoot + "/" + id + "/schema.json", "utf8"));',
  '  const { serializeParamValue } = await import(pathToFileURL(storePath).href);',
  '  const { buildPrompt } = await import(pathToFileURL(promptPath).href);',
  "  const snapshot = schema.params.map((p) => ({ name: p.name, value: serializeParamValue(p, structuredClone(p.default)) }));",
  "  out[id] = String(buildPrompt(schema, snapshot, locale));",
  "}",
  "process.stdout.write(JSON.stringify(out));",
].join("\n");

/** 一组条目的简报文本(id → text):与站点导出按钮的产物逐字节相同 */
export function buildBriefs(ids, locale = "zh") {
  const tmp = mkdtempSync(join(tmpdir(), "uiux-replication-brief-"));
  try {
    const gen = join(tmp, "gen-brief.mts");
    writeFileSync(gen, GENERATOR);
    const res = spawnSync(
      process.execPath,
      ["--experimental-strip-types", "--no-warnings", gen, join(ROOT, "src", "content", "entries"), join(ROOT, "src", "lib", "store.ts"), join(ROOT, "src", "lib", "prompt.ts"), JSON.stringify(ids), locale],
      { cwd: ROOT, encoding: "utf8", timeout: 120_000, maxBuffer: 64 * 1024 * 1024 },
    );
    if (res.status !== 0) throw new Error((res.stderr || res.stdout || "简报生成子进程失败").slice(-800));
    const out = JSON.parse(res.stdout);
    for (const id of ids) if (typeof out[id] !== "string") throw new Error(`简报缺失:${id}`);
    return out;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** 把一条条目的简报落盘(out/replication/<条目>/brief.md,尾换行);返回 { file, chars } */
export function writeBrief(id, locale = "zh") {
  const file = briefPath(id);
  mkdirSync(dirname(file), { recursive: true });
  const text = buildBriefs([id], locale)[id];
  writeFileSync(file, `${text}\n`);
  return { file, chars: text.length };
}
