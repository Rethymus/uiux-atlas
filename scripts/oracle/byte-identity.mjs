// ── byte-identity oracle:判定基「什么都没变」的字节级一致性证明 ──
//
// 语义(与门禁契约对齐):
//   · 默认模式:连续两次 `pnpm run build`,对 dist 全部文件(相对路径 + SHA-256)做哈希对比;
//     一致 → 写 out/oracle/manifest.json 并 exit 0;不一致 → 列差异并 exit 1。
//   · --compare <manifest>:新构建一次,与既有 manifest 的哈希对比(同一套判定与写盘语义)。
//   · 构建时间戳规范化:若两次构建(或与旧 manifest)仅构建时间戳导致差异,对「实际发生差异的
//     文件」剥离时间戳模式后复比——不复比通过不判定一致;剥离动作逐文件逐模式记录在
//     manifest.normalization,且 manifest.byteIdentical 永远如实反映「未剥离时是否字节一致」。
//     稳定内容(含合法内容日期)不受影响:规范化只施加在确实存在原始差异的文件上。
//
// 退出码:0 = matches;1 = 哈希不一致(差异清单打印 + 写 out/oracle/identity-diff.json);
//         2 = 用法错误或构建命令本身失败(非哈希判定失败)。
//
// 用法:
//   node scripts/oracle/byte-identity.mjs                    # 双构建一致性
//   node scripts/oracle/byte-identity.mjs --compare <manifest>  # 单构建对比既有 manifest
//
// 零依赖:仅 node 内建(child_process / crypto / fs / path / url)。
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIST = join(ROOT, "dist");
const OUT_DIR = join(ROOT, "out", "oracle");
const MANIFEST_PATH = join(OUT_DIR, "manifest.json");
const DIFF_PATH = join(OUT_DIR, "identity-diff.json");
const BUILD_COMMAND = "pnpm run build";

// ── CLI ──
const argv = process.argv.slice(2);
let compareArg = null;
if (argv[0] === "--compare") {
  compareArg = argv[1] ?? "";
  if (!compareArg) {
    console.error("用法错误:--compare 需要一个 manifest 路径参数");
    process.exit(2);
  }
} else if (argv[0] === "--selftest") {
  // 自检模式:在 main() 内处理
} else if (argv.length > 0) {
  console.error(`用法错误:未知参数 ${argv.join(" ")}(支持 --compare <manifest> / --selftest)`);
  process.exit(2);
}

const log = (msg) => console.log(`[byte-identity ${new Date().toISOString()}] ${msg}`);

// ── 构建时间戳规范化模式(仅对「确实存在原始差异」的文件施加)──
// 顺序即替换顺序:先长模式后短模式,避免 isoDate 把 isoDateTime 拆碎。
const TS_PATTERNS = [
  { id: "isoDateTime", source: "\\d{4}-\\d{2}-\\d{2}[T ]\\d{2}:\\d{2}(?::\\d{2}(?:\\.\\d{1,6})?)?(?:Z|[+-]\\d{2}:?\\d{2})?", sentinel: "<TS-ISO-DATETIME>" },
  { id: "isoDate", source: "\\d{4}-\\d{2}-\\d{2}", sentinel: "<TS-ISO-DATE>" },
  { id: "epochMs", source: "1[0-9]{12}", sentinel: "<TS-EPOCH-MS>" },
  { id: "epochS", source: "1[0-9]{9}", sentinel: "<TS-EPOCH-S>" },
];

// 二进制护栏:前 8KB 出现 NUL 视为二进制,不做文本规范化(规范化哈希=原始哈希)。
function looksBinary(buf) {
  const head = buf.subarray(0, Math.min(buf.length, 8192));
  return head.includes(0);
}

// 返回 { hash, normalizedHash, tsCounts } — tsCounts=null 表示未做任何替换。
function hashBuffer(buf) {
  const hash = createHash("sha256").update(buf).digest("hex");
  if (looksBinary(buf)) return { hash, normalizedHash: hash, tsCounts: null };
  let text = buf.toString("utf8");
  const tsCounts = {};
  for (const p of TS_PATTERNS) {
    let n = 0;
    text = text.replace(new RegExp(p.source, "g"), () => {
      n += 1;
      return p.sentinel;
    });
    if (n > 0) tsCounts[p.id] = n;
  }
  const anyReplaced = Object.keys(tsCounts).length > 0;
  return {
    hash,
    normalizedHash: anyReplaced ? createHash("sha256").update(text, "utf8").digest("hex") : hash,
    tsCounts: anyReplaced ? tsCounts : null,
  };
}

// 快照 dist:相对路径(正斜杠、码元序排序)→ 原始/规范化 SHA-256。
// 必须在「本次构建被下一次构建覆盖前」一次性算全两种哈希,否则第二次构建后无法复比第一次。
function snapshot(dir) {
  if (!existsSync(dir)) throw new Error(`dist 不存在:${dir}(先 ${BUILD_COMMAND})`);
  const files = [];
  const visit = (d) => {
    const entries = readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const e of entries) {
      const p = join(d, e.name);
      if (e.isDirectory()) visit(p);
      else if (e.isFile()) files.push(p);
    }
  };
  visit(dir);
  const rels = files.map((p) => ({ abs: p, rel: relative(dir, p).split("\\").join("/") })).sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
  const hashes = {};
  const hashesNormalized = {};
  const tsCountsByFile = {};
  for (const { abs, rel } of rels) {
    const r = hashBuffer(readFileSync(abs));
    hashes[rel] = r.hash;
    hashesNormalized[rel] = r.normalizedHash;
    if (r.tsCounts) tsCountsByFile[rel] = r.tsCounts;
  }
  return { files: files.length, hashes, hashesNormalized, tsCountsByFile };
}

// 哈希表差异:added(仅 b 有)/ removed(仅 a 有)/ changed(双方都有但哈希不同),码元序排序。
function diffHashMaps(a, b) {
  const paths = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
  const added = [];
  const removed = [];
  const changed = [];
  for (const p of paths) {
    if (!(p in b)) removed.push(p);
    else if (!(p in a)) added.push(p);
    else if (a[p] !== b[p]) changed.push(p);
  }
  return { added, removed, changed };
}

// ── 判定核心:原始对比 → 仅对差异文件做时间戳剥离复比 ──
// 入参:旧侧原始哈希表、旧侧规范化哈希表(可 null,缺失时回退原始哈希)、新侧快照对象。
// 返回 { matches, byteIdentical, normalization, rawDiff, residualDiff }。
// byteIdentical:未做任何规范化时字节是否一致(永远如实,不因剥离而变 true)。
// matches:剥离构建时间戳后是否一致 —— 剥离仅施加于 changed 文件,文件集差异不可剥离。
function judge(beforeHashes, beforeNormalized, afterSnap) {
  const rawDiff = diffHashMaps(beforeHashes, afterSnap.hashes);
  const changedPaths = rawDiff.changed;
  const normalizationFiles = [];
  const residualChanged = [];
  for (const p of changedPaths) {
    const ref = (beforeNormalized && p in beforeNormalized ? beforeNormalized[p] : beforeHashes[p]); // 旧侧规范化哈希,缺失回退原始
    if (afterSnap.hashesNormalized[p] === ref) {
      normalizationFiles.push({ path: p, counts: afterSnap.tsCountsByFile?.[p] ?? {} });
    } else {
      residualChanged.push(p);
    }
  }
  const structural = rawDiff.added.length + rawDiff.removed.length;
  const matches = structural === 0 && residualChanged.length === 0;
  const byteIdentical = structural === 0 && changedPaths.length === 0;
  const normalization =
    normalizationFiles.length > 0
      ? { strategy: "timestamp-strip", appliedOnlyToRawChangedFiles: true, patterns: TS_PATTERNS.map((p) => p.id), files: normalizationFiles }
      : null;
  return { matches, byteIdentical, normalization, rawDiff, residualDiff: { added: rawDiff.added, removed: rawDiff.removed, changed: residualChanged } };
}

// ── 构建执行 ──
function runBuild(label) {
  mkdirSync(OUT_DIR, { recursive: true });
  const logPath = join(OUT_DIR, `build-${label}.log`);
  const fd = openSync(logPath, "w");
  const t0 = Date.now();
  log(`构建 ${label} 开始:${BUILD_COMMAND}(日志 ${logPath})`);
  const r = spawnSync("pnpm", ["run", "build"], { cwd: ROOT, stdio: ["ignore", fd, fd], shell: true });
  closeSync(fd);
  const ms = Date.now() - t0;
  if (r.error) {
    console.error(`✗ 构建命令无法执行(${label}):${r.error.message}`);
    process.exit(2);
  }
  if (r.status !== 0) {
    const tail = readFileSync(logPath, "utf8").split(/\r?\n/).slice(-40).join("\n");
    console.error(`✗ 构建失败(${label},exit=${r.status},${(ms / 1000).toFixed(1)}s),日志尾部:\n${tail}`);
    process.exit(2);
  }
  log(`构建 ${label} 完成:exit 0,耗时 ${(ms / 1000).toFixed(1)}s`);
  return { logPath, ms, exitCode: r.status };
}

function printDiffs(title, d, limit = 200) {
  const total = d.added.length + d.removed.length + d.changed.length;
  console.error(`\n=== ${title}:共 ${total} 项 ===`);
  const rows = [
    ...d.changed.map((p) => `changed ${p}`),
    ...d.added.map((p) => `added   ${p}`),
    ...d.removed.map((p) => `removed ${p}`),
  ];
  for (const row of rows.slice(0, limit)) console.error("  " + row);
  if (rows.length > limit) console.error(`  …以及另外 ${rows.length - limit} 项(完整清单:${DIFF_PATH})`);
}

// ── manifest 写盘:保留既有 summary(供调用方门禁补写 check:all 等数字,不被覆盖)──
function writeManifest(obj) {
  let carriedSummary;
  if (existsSync(MANIFEST_PATH)) {
    try {
      carriedSummary = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"))?.summary;
    } catch {
      carriedSummary = undefined;
    }
  }
  const manifest = carriedSummary !== undefined ? { ...obj, summary: carriedSummary } : obj;
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  return manifest;
}

// ── 主流程 ──
function main() {
  log(`byte-identity oracle · node ${process.version} · ${process.platform}`);

  // --selftest:不构建,用合成用例自证判定逻辑(回归护栏)
  if (argv[0] === "--selftest") {
    selftest();
    return;
  }

  // 模式 A:--compare <manifest> — 单构建,对比既有 manifest
  if (compareArg) {
    const comparePath = resolve(process.cwd(), compareArg);
    if (!existsSync(comparePath)) {
      console.error(`✗ 对比目标 manifest 不存在:${comparePath}`);
      process.exit(2);
    }
    let old;
    try {
      old = JSON.parse(readFileSync(comparePath, "utf8"));
    } catch (e) {
      console.error(`✗ 对比目标 manifest 解析失败:${comparePath}(${e.message})`);
      process.exit(2);
    }
    if (!old.hashes) {
      console.error(`✗ 对比目标 manifest 缺少 hashes 字段:${comparePath}`);
      process.exit(2);
    }
    log(`模式:compare — 对比 ${comparePath}(旧构建 ${old.builtAt ?? "未知时间"},files=${old.files ?? "?"})`);
    const build = runBuild("compare");
    const snap = snapshot(DIST);
    const result = judge(old.hashes, old.hashesNormalized ?? null, snap);
    finish({ mode: "compare", comparedAgainst: comparePath, builds: [build], snap, result });
    return;
  }

  // 模式 B(默认):双构建一致性
  log("模式:double-build — 连续两次构建后对比 dist 全文件哈希");
  const build1 = runBuild("1");
  const snap1 = snapshot(DIST);
  log(`快照 1:${snap1.files} 个文件`);
  const build2 = runBuild("2");
  const snap2 = snapshot(DIST);
  log(`快照 2:${snap2.files} 个文件`);
  const result = judge(snap1.hashes, snap1.hashesNormalized, snap2);
  finish({ mode: "double-build", comparedAgainst: null, builds: [build1, build2], snap: snap2, result });
}

function finish({ mode, comparedAgainst, builds, snap, result }) {
  const builtAt = new Date().toISOString();
  const manifest = writeManifest({
    schema: "uiux-atlas/oracle-byte-identity/1",
    builtAt,
    mode,
    comparedAgainst,
    matches: result.matches,
    byteIdentical: result.byteIdentical,
    normalization: result.normalization,
    files: snap.files,
    build: {
      command: BUILD_COMMAND,
      runs: builds.length,
      exitCodes: builds.map((b) => b.exitCode),
      durationMs: builds.map((b) => b.ms),
      logs: builds.map((b) => relative(ROOT, b.logPath).split("\\").join("/")),
    },
    toolchain: { node: process.version, platform: process.platform },
    // hashes = 原始 SHA-256(判定基主哈希);hashesNormalized = 剥时间戳后的 SHA-256(--compare 复比用)。
    hashes: snap.hashes,
    hashesNormalized: snap.hashesNormalized,
  });

  const resultLine = {
    mode,
    matches: result.matches,
    byteIdentical: result.byteIdentical,
    files: snap.files,
    normalizedFiles: result.normalization ? result.normalization.files.length : 0,
    rawDiffCount: result.rawDiff.added.length + result.rawDiff.removed.length + result.rawDiff.changed.length,
    manifestPath: relative(ROOT, MANIFEST_PATH).split("\\").join("/"),
  };

  if (result.matches) {
    if (result.byteIdentical) {
      log(`✓ 双份 dist 全部 ${snap.files} 个文件字节级一致(未借助规范化)`);
    } else {
      log(`⚠ 一致(借助时间戳规范化):原始差异 ${result.rawDiff.changed.length} 个文件,剥离后无残余差异;byteIdentical=false 已如实记录`);
      for (const f of result.normalization.files) {
        log(`  规范化 ${f.path} ${JSON.stringify(f.counts)}`);
      }
    }
    rmSync(DIFF_PATH, { force: true });
    console.log("ORACLE-RESULT " + JSON.stringify(resultLine));
    process.exit(0);
  }

  // 不一致:打印差异 + 落盘完整差异清单,exit 1
  const fullDiff = {
    builtAt,
    mode,
    comparedAgainst,
    rawDiff: result.rawDiff,
    residualDiff: result.residualDiff,
    normalization: result.normalization,
    note: "changed=原始差异;residualDiff=剥离构建时间戳后仍不一致的差异(判定失败依据)",
  };
  writeFileSync(DIFF_PATH, `${JSON.stringify(fullDiff, null, 2)}\n`, "utf8");
  printDiffs("原始差异(raw diff)", result.rawDiff);
  if (result.normalization) printDiffs("剥离时间戳后残余差异(residual diff)", result.residualDiff);
  console.error(`\n✗ byte-identity:FAIL(${result.rawDiff.added.length} added / ${result.rawDiff.removed.length} removed / ${result.rawDiff.changed.length} changed)`);
  console.log("ORACLE-RESULT " + JSON.stringify({ ...resultLine, matches: false }));
  process.exit(1);
}

// ── --selftest:判定逻辑合成用例(不构建、不写盘)──
// 覆盖:完全一致 / 仅时间戳差异(应 matches 且 byteIdentical=false)/ 真实内容差异(应 fail)/
//       文件增删(应 fail)/ 旧 manifest 无规范化表(时间戳差异应保守判 fail,不伪造一致)。
function selftest() {
  const mk = (content) => {
    const snap = { files: 1, hashes: {}, hashesNormalized: {}, tsCountsByFile: {} };
    for (const [k, v] of Object.entries(content)) {
      const r = hashBuffer(Buffer.from(v, "utf8"));
      snap.hashes[k] = r.hash;
      snap.hashesNormalized[k] = r.normalizedHash;
      if (r.tsCounts) snap.tsCountsByFile[k] = r.tsCounts;
    }
    snap.files = Object.keys(content).length;
    return snap;
  };
  const assert = (cond, name) => {
    if (!cond) {
      console.error(`✗ selftest 失败:${name}`);
      process.exit(1);
    }
    log(`selftest ✓ ${name}`);
  };

  const stable = "const spec = 2024-07-09; // 合法内容日期,两次构建都一样\n";
  const a = mk({ "a.html": stable, "b.js": "ok()" });
  const rSame = judge(a.hashes, a.hashesNormalized, a);
  assert(rSame.matches === true && rSame.byteIdentical === true && rSame.normalization === null, "完全一致 → matches+byteIdentical");

  const stamped = (n) => `generated at 2026-12-13T11:${String(n).padStart(2, "0")}:00Z, static suffix`;
  const b1 = mk({ "a.html": stamped(1), "b.js": "ok()" });
  const b2 = mk({ "a.html": stamped(2), "b.js": "ok()" });
  const rTs = judge(b1.hashes, b1.hashesNormalized, b2);
  assert(rTs.matches === true && rTs.byteIdentical === false, "仅时间戳差异 → matches 但 byteIdentical=false");
  assert(rTs.normalization?.files?.[0]?.path === "a.html", "时间戳差异定位到具体文件");
  assert(b2.tsCountsByFile["a.html"]?.isoDateTime === 1, "时间戳替换计数被记录");

  const rReal = judge(mk({ "a.html": "v1 content" }).hashes, mk({ "a.html": "v1 content" }).hashesNormalized, mk({ "a.html": "v2 content" }));
  assert(rReal.matches === false && rReal.residualDiff.changed.includes("a.html"), "真实内容差异 → matches=false 且列入残余差异");

  const rAdd = judge({ "a.html": "x" }, null, mk({ "a.html": "x", "new.js": "y" }));
  assert(rAdd.matches === false && rAdd.rawDiff.added.includes("new.js"), "新增文件 → matches=false(结构性差异不可剥离)");

  const rTsNoNorm = judge(mk({ "a.html": stamped(1) }).hashes, null, mk({ "a.html": stamped(2) }));
  assert(rTsNoNorm.matches === false, "旧 manifest 无规范化表时时间戳差异 → 保守 matches=false(不伪造一致)");

  log("selftest 全部通过");
}

try {
  main();
} catch (e) {
  console.error(`✗ oracle 中止:${e?.stack ?? e?.message ?? e}`);
  process.exit(2);
}
