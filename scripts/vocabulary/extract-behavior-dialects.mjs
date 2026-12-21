// 行为族方言证据的离线提取(链外,一次性):对 npm 冻结语料逐条核对 DIALECT_CLAIMS,落证据工件。
// 用法:node scripts/vocabulary/extract-behavior-dialects.mjs [语料根目录]
//   语料根目录缺省 = 工作区研究缓存 F:/ZCodeData/UIUX/.research-cache/vocab/behavior(仓库外;三个包解在各自子目录,只读不执行)。
//   每条声明核对三样:包版本与 tarball 摘要(对 behavior-dialect-claims.mjs 登记的值)、声明文件存在、正则命中;
//   任一不过即 exit 1,证据工件不落——核对不过的方言不得进词表。
// 产物:out/design-study/v20/vocab-evidence/behavior-dialects.json(入库;门禁与词表只读这份,不依赖仓库外语料)
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BEHAVIOR_CORPORA, DIALECT_CLAIMS } from "./behavior-dialect-claims.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const cacheRoot = process.argv[2] ?? "F:/ZCodeData/UIUX/.research-cache/vocab/behavior";
const OUT = join(root, "out", "design-study", "v20", "vocab-evidence", "behavior-dialects.json");

if (!existsSync(cacheRoot)) {
  console.error(`extract-behavior-dialects: 语料根目录不存在:${cacheRoot}(本脚本链外运行,需先按 behavior-dialect-claims.mjs 的登记取语料)`);
  process.exit(1);
}

const sha512b64 = (buf) => `sha512-${createHash("sha512").update(buf).digest("base64")}`;
const corpora = BEHAVIOR_CORPORA.map((c) => {
  const tgz = `${c.package}-${c.version}.tgz`;
  const tgzPath = join(cacheRoot, tgz);
  const metaPath = join(cacheRoot, c.package === "framer-motion" ? "framer-motion-latest.json" : `${c.package}-latest.json`);
  const buf = existsSync(tgzPath) ? readFileSync(tgzPath) : null;
  return {
    ...c,
    registeredSha256: c.sha256,
    registeredIntegrity: c.integrity,
    tgz,
    sha256: buf ? createHash("sha256").update(buf).digest("hex") : null,
    integrity: buf ? sha512b64(buf) : null,
    registryIntegrity: existsSync(metaPath) ? (JSON.parse(readFileSync(metaPath, "utf8")).dist?.integrity ?? null) : null,
    dir: join(cacheRoot, c.root),
  };
});

const rows = [];
const failures = [];
for (const claim of DIALECT_CLAIMS) {
  const corpus = corpora.find((c) => c.package === claim.package);
  const file = corpus ? join(corpus.dir, claim.file) : "";
  const row = { ...claim, pattern: claim.pattern.source };
  if (!corpus || !existsSync(file)) {
    failures.push(`${claim.id}: 缺声明文件 ${claim.file}`);
    rows.push({ ...row, ok: false });
    continue;
  }
  const text = readFileSync(file, "utf8");
  const m = text.match(claim.pattern);
  if (!m) {
    failures.push(`${claim.id}: 正则在 ${claim.file} 未命中`);
    rows.push({ ...row, ok: false });
    continue;
  }
  const line = text.slice(0, m.index).split("\n").length;
  rows.push({ ...row, ok: true, line, snippet: text.slice(Math.max(0, m.index - 24), m.index + m[0].length + 24).replace(/\s+/g, " ") });
}

for (const c of corpora) {
  if (!c.sha256 || c.sha256 !== c.registeredSha256) failures.push(`${c.package}@${c.version}: tarball sha256 与登记不符`);
  // 摘要三对照:实算 sha512 = registry 记录 = 登记;三者一致才算这份语料是登记过的那一份
  if (!c.integrity || c.integrity !== c.registryIntegrity || c.integrity !== c.registeredIntegrity) failures.push(`${c.package}@${c.version}: sha512 实算 / registry / 登记三者不一致`);
}

const evidence = {
  generatedBy: "scripts/vocabulary/extract-behavior-dialects.mjs",
  channel: "registry.npmjs.org(<pkg>/latest 元数据 + dist.tarball;V19 起沿用的一手分发渠道)",
  discipline: "tarball 的 sha512 摘要与 registry dist.integrity 一致;解到隔离目录只读不执行;只读类型声明(.d.ts)与 README",
  corpora: corpora.map(({ vendor, package: pkg, version, tgz, integrity, sha256 }) => ({ vendor, package: pkg, version, tarball: `https://registry.npmjs.org/${pkg}/-/${tgz}`, integrity, sha256 })),
  claims: rows.map(({ pattern, ...r }) => r),
  stats: { claims: rows.length, ok: rows.filter((r) => r.ok).length, failed: rows.filter((r) => !r.ok).length },
};

if (failures.length) {
  console.error("extract-behavior-dialects: FAIL");
  for (const f of failures) console.error(" -", f);
  process.exit(1);
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(evidence, null, 2)}\n`);
console.log(`extract-behavior-dialects: PASS ${evidence.stats.ok}/${evidence.stats.claims} 条方言声明核对通过 → ${OUT}`);
