// Agent-surface gate: DTCG token shape for every entry, Skill identity, and static discovery links.
import { readFileSync, existsSync, readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { referenceFile } from "../src/lib/references.mjs";
import { readTextLf } from "./lib/eol.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const entriesRoot = join(root, "src", "content", "entries");
const dist = join(root, "dist");
const failures = [];
let checks = 0;
const check = (name, ok, detail = "") => {
  checks += 1;
  if (!ok) failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
};
const expectedType = (param) => {
  if (param.type === "dimension") return "dimension";
  if (param.type === "number") return param.unit ? "dimension" : "number";
  if (param.type === "color") return "color";
  if (param.type === "enum") return "string";
  if (param.type === "cubicBezier") return "cubicBezier";
  if (param.type === "shadow") return "shadow";
  return null;
};

const ids = [];
for (const category of readdirSync(entriesRoot)) {
  if (category.startsWith(".") || !statSync(join(entriesRoot, category)).isDirectory()) continue;
  for (const slug of readdirSync(join(entriesRoot, category))) {
    if (slug.startsWith(".")) continue;
    const dir = join(entriesRoot, category, slug);
    if (!statSync(dir).isDirectory()) continue;
    const id = `${category}/${slug}`;
    ids.push(id);
    const schema = JSON.parse(readFileSync(join(dir, "schema.json"), "utf8"));
    const tokenFile = join(dist, category, slug, "tokens.json");
    check(`dtcg-exists ${id}`, existsSync(tokenFile), tokenFile);
    if (!existsSync(tokenFile)) continue;
    let token;
    try { token = JSON.parse(readFileSync(tokenFile, "utf8")); }
    catch (error) { failures.push(`dtcg-parse ${id} — ${error.message}`); continue; }
    check(`dtcg-group ${id}`, token?.$type === "group" && typeof token?.name === "string" && token.name.length > 0);
    check(`dtcg-description ${id}`, typeof token?.$description === "string" && token.$description.length > 0);
    check(`dtcg-extension ${id}`, token?.$extensions?.["uiux-atlas"]?.category === schema.category && token?.$extensions?.["uiux-atlas"]?.star === schema.star);
    for (const param of schema.params) {
      const item = token?.[param.name];
      check(`dtcg-token ${id} ${param.name}`, item && item.$type === expectedType(param) && Object.hasOwn(item, "$value") && typeof item.$description === "string");
      if (param.type === "shadow" && item?.$value !== undefined) {
        check(`dtcg-shadow ${id} ${param.name}`, Array.isArray(item.$value) && item.$value.every((layer) => layer?.type === "shadow" && typeof layer?.color === "string" && ["offsetX", "offsetY", "blur", "spread"].every((key) => typeof layer[key] === "string")));
      }
    }
    const mdFile = join(dist, category, slug, "index.md");
    check(`entry-md-exists ${id}`, existsSync(mdFile), mdFile);
    if (existsSync(mdFile)) {
      const md = readFileSync(mdFile, "utf8");
      check(`entry-md-dtcg ${id}`, md.includes(`DTCG tokens: /uiux-atlas/${id}/tokens.json`));
      check(`entry-md-skill ${id}`, md.includes("Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md"));
      // V22 参考图地址:index.md 里的路径必须与路径事实源逐字一致(路径改了而端点没跟上即 FAIL)
      check(`entry-md-reference ${id}`, md.includes(`参考图 / Reference image: /uiux-atlas/${referenceFile(id)}`));
    }
    // V22 参考图文件:原尺寸 + 缩略图都进了 dist,RIFF/WEBP 文件头 + 体积上下限(下限防空壳,上限防把 PNG 量级的大图发出去)
    for (const variant of ["full", "thumb"]) {
      const refFile = join(dist, referenceFile(id, variant));
      const name = `reference-${variant}`;
      check(`${name}-exists ${id}`, existsSync(refFile), refFile);
      if (!existsSync(refFile)) continue;
      const buf = readFileSync(refFile);
      check(`${name}-webp ${id}`, buf.length > 1024 && buf.length < 262144 && buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP", `${buf.length}B`);
    }
  }
}

const skillSource = join(root, "skills", "uiux-atlas", "SKILL.md");
const skillPublic = join(root, "public", "skills", "uiux-atlas", "SKILL.md");
const skillDist = join(dist, "skills", "uiux-atlas", "SKILL.md");
check("skill-source-exists", existsSync(skillSource));
check("skill-public-exists", existsSync(skillPublic));
check("skill-dist-exists", existsSync(skillDist));
// Windows 检出会把 LF 转成 CRLF(core.autocrlf)——Skill 文本的三处比对都先归一化行尾(lib/eol.mjs,V29 起共用),
// 语义内容不变,避免纯行尾差异误报(2026-12-09:SKILL.md 实测 CRLF 致 frontmatter 误判;
// 源 / public / dist 三份落在不同时刻被改写时,逐字节比会把换行差当成「不是同一份」)。
if (existsSync(skillSource) && existsSync(skillPublic)) {
  check("skill-source-public-identical", readTextLf(skillSource) === readTextLf(skillPublic));
}
if (existsSync(skillSource) && existsSync(skillDist)) {
  check("skill-source-dist-identical", readTextLf(skillSource) === readTextLf(skillDist));
}
if (existsSync(skillSource)) {
  const skill = readTextLf(skillSource);
  check("skill-frontmatter", skill.startsWith("---\n") && skill.includes("name: uiux-atlas") && skill.includes("description:"));
}

const llmsFile = join(dist, "llms.txt");
check("llms-exists", existsSync(llmsFile));
if (existsSync(llmsFile)) {
  const llms = readFileSync(llmsFile, "utf8");
  check("llms-skill-link", llms.includes("Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md"));
  check("llms-token-links", ids.every((id) => llms.includes(`tokens: /uiux-atlas/${id}/tokens.json`)));
  check("llms-total", llms.includes(`Total entries: ${ids.length}`));
  check("llms-reference-line", llms.includes("Reference images: /uiux-atlas/references/<category>/<slug>.webp"));
}

const report = { generatedAt: new Date().toISOString(), entries: ids.length, checks, failures };
mkdirSync(join(root, "out", "agent-surface-proof"), { recursive: true });
writeFileSync(join(root, "out", "agent-surface-proof", "summary.json"), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ entries: ids.length, checks, failed: failures.length, report: "out/agent-surface-proof/summary.json" }, null, 2));
if (failures.length) {
  for (const failure of failures.slice(0, 50)) console.error(` - ${failure}`);
  process.exit(1);
}
console.log("verify-agent-surface: PASS");
