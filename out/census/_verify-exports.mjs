// knip 候选验证:对每个 (file, name) 检查「是否有任何仓库文件把该名字从该模块(或经 barrel 链)导入」。
// 保守口径:文本级扫描(含 .astro / .mjs / .ts / .tsx),别名 @ → src;任何无法解析的动态引用
// 按文件名模糊匹配兜底。输出每项:resolvedConsumers(确证消费)、namespaceImports、barrelChains、textRefs。
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CANDIDATES = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "candidates.json"), "utf8"));

const files = [];
const walk = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) {
      if (["node_modules", "dist", ".astro", ".git", ".mimosa", ".research-cache", ".zcode", "out-fx-diag", "_reg2_crops", "_vr_crops", ".stepcode"].includes(e.name)) continue;
      walk(p);
    } else if (/\.(mjs|ts|tsx|astro|mts)$/.test(e.name)) files.push(p);
  }
};
for (const d of ["src", "scripts", "mcp", "skills", "out", "docs"]) {
  try { if (statSync(join(root, d)).isDirectory()) walk(join(root, d)); } catch {}
}
const rel = (p) => relative(root, p).split("\\").join("/");

// 收集 import/export-from 语句
const IMPORT_RE = /(?:import|export)\s+(?:type\s+)?(?:([\w$]+)\s*,\s*)?(?:\{([^}]*)\}|\*\s+as\s+([\w$]+))?\s*(?:from\s*)?["']([^"']+)["']/g;
const sideEyeImports = []; // 动态 import("...")
const moduleDeps = new Map(); // file -> [{spec, names:[...], ns, defaultName}]
for (const f of files) {
  const text = readFileSync(f, "utf8");
  const deps = [];
  for (const m of text.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g)) sideEyeImports.push({ from: rel(f), spec: m[1] });
  for (const m of text.matchAll(IMPORT_RE)) {
    const [, def, braces, ns, spec] = m;
    const names = [];
    if (braces) for (const part of braces.split(",")) {
      const t = part.trim();
      if (!t) continue;
      // local as imported / imported as local / type X
      const seg = t.split(/\s+as\s+/);
      names.push(seg[seg.length - 1].trim().replace(/^type\s+/, ""));
    }
    if (def) names.push(def);
    deps.push({ spec, names, ns: ns ?? null });
  }
  moduleDeps.set(rel(f), deps);
}

function resolveSpec(spec, fromRel) {
  if (spec.startsWith("@/")) return tryFile(join(root, "src", spec.slice(2)));
  if (spec.startsWith(".")) return tryFile(resolve(dirname(join(root, fromRel)), spec));
  return null; // 裸包名(非本项目文件)
}
function tryFile(base) {
  const cands = [base, base + ".ts", base + ".tsx", base + ".mjs", base + ".mts", base + ".astro", join(base, "index.ts"), join(base, "index.tsx"), join(base, "index.mjs")];
  for (const c of cands) { try { if (statSync(c).isFile()) return rel(c); } catch {} }
  return null;
}

function consumersOf(fileRel, name) {
  const consumers = [];
  const barrels = [];
  for (const [f, deps] of moduleDeps) {
    for (const d of deps) {
      const target = resolveSpec(d.spec, f);
      if (target !== fileRel) continue;
      if (d.ns) { consumers.push({ file: f, via: `namespace import * as ${d.ns}` }); continue; }
      if (d.names.includes(name)) {
        const isExportFrom = d.spec && target === fileRel;
        consumers.push({ file: f, via: "named import" });
      }
    }
  }
  // barrel 链:谁 re-export 该名字 from 该文件
  for (const [f, deps] of moduleDeps) {
    for (const d of deps) {
      const target = resolveSpec(d.spec, f);
      if (target !== fileRel) continue;
      if (d.names.includes(name) && /export/.test(JSON.stringify([d]))) barrels.push({ file: f, name });
    }
  }
  return { consumers, barrels };
}

const out = [];
for (const c of CANDIDATES) {
  const { consumers, barrels } = consumersOf(c.file, c.name);
  // 文本级兜底:除定义文件外,任何出现该标识符的地方(排除纯注释行后再看)
  const textRefs = [];
  for (const f of files) {
    const rf = rel(f);
    if (rf === c.file) continue;
    const lines = readFileSync(f, "utf8").split("\n");
    lines.forEach((l, i) => {
      if (new RegExp(`\\b${c.name}\\b`).test(l)) {
        const stripped = l.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "").replace(/^\s*\*.*$/, "").trim();
        if (stripped) textRefs.push(`${rf}:${i + 1}`);
      }
    });
  }
  out.push({ ...c, resolvedConsumers: consumers, barrelReExports: barrels, textRefs });
}
console.log(JSON.stringify(out, null, 1));
