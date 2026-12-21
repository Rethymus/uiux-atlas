// Prompt 复刻实弹测试:核验"复刻代理"仅凭导出 prompt 生成的 HTML 是否命中关键参数。
// 核验点对齐 glassmorphism schema 的 promptTemplate 验收要点(官方默认值:
// blur 20px / fill alpha 0.15 / border 1px alpha 0.3 / radius 20px / 彩色背景)。
// 兼容两种实现形态:字面量值或 CSS 自定义属性(--xxx: 20px + var() 引用)。
//
// 22 号调研 A4/R1-4:构建期产出 out/prompt-test/report.json——全部条目的验证状态
// (n/n · 日期 · 方法链),条目页「查看 Prompt」旁的三态徽章(已验证/验证中/未验证)
// 以此为唯一事实源;没有夹具记录的条目如实标 "unverified",不虚报。
// 三态判据:verified = 夹具存在且满分(passed === total;22 号调研 R1-4 阈值收紧
// 「关键参数必中+满分才挂已验证」);verifying = 夹具在测但未满分;unverified = 未跑。
//
// 新旧 prompt 结构对比实验(可复跑证据):对照样本 = git show <旧结构基线 8865d714>:src/lib/prompt.ts
// (旧结构、无场景层)在同一 slot-spring schema × 同一默认快照上重建,落盘
// out/prompt-test/old-sample.txt;本版四层产物落盘 new-sample.txt;两份样本各跑一轮
// 与 slot-spring 夹具相同的 5 项检查,逐项命中与新旧命中率写入 report.comparison
// (时间戳 + 方法链)。判定为正则存在性:prompt 是复刻代理唯一信息源,prompt 缺
// 契约点 ⇒ 复刻必缺;prompt 有 ⇒ 提供依据(≠ 保证命中,如实标注判定口径)。
// git/--experimental-strip-types 不可用时对比如实标 ran:false,不影响夹具门禁。
//
// 用法: node scripts/verify-prompt-test.mjs  (exit 0 = 每夹具命中 ≥ min(5, 总项数))
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync, mkdtempSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";

const scriptDir = dirname(fileURLToPath(import.meta.url));
// scripts/ → 仓库根;复刻产物作为测试夹具随仓库入库(out/prompt-test/),干净克隆也能跑
const repoRoot = resolve(scriptDir, "..");
const reportPath = join(repoRoot, "out", "prompt-test", "report.json");
const entriesRoot = join(repoRoot, "src", "content", "entries");

// 夹具登记表:entryId → { file, checks }。新条目实弹验证扩容时在此追加
// (22 号调研 R1-4:★3 → ★2 → ★1 分批;本表即「方法链」的事实源)。
const FIXTURES = [
  {
    entryId: "styles/glassmorphism",
    file: join(repoRoot, "out", "prompt-test", "glassmorphism.html"),
    method: "正则夹具 out/prompt-test/glassmorphism.html(7 项关键参数/验收点比对) / regex fixture, 7 key-parameter checks",
    checks: [
      { name: "backdrop-filter 应用", re: /backdrop-filter\s*:/ },
      { name: "-webkit-backdrop-filter 前缀兜底", re: /-webkit-backdrop-filter\s*:/ },
      { name: "blur = 20px(字面量或 CSS 变量)", re: /blur\(\s*20px\s*\)|--[\w-]*blur[\w-]*\s*:\s*20px/ },
      { name: "border-radius = 20px(字面量或 CSS 变量)", re: /border-radius\s*:[^;]*20px|--[\w-]*radius[\w-]*\s*:\s*20px/ },
      { name: "填充 alpha ≈ 0.15(或 15%)", re: /0\.15\b|15%/ },
      { name: "描边 1px + alpha ≈ 0.3(或 30%)", re: /1px[^;\n]*0\.3\b|1px[^;\n]*30%/ },
      { name: "彩色照片或渐变背景", re: /gradient\(|url\([^)]*\.(jpe?g|png|webp)/i },
    ],
  },
  {
    entryId: "components/login-form-mascot",
    file: join(repoRoot, "out", "prompt-test", "login-form-mascot.html"),
    method: "正则夹具 out/prompt-test/login-form-mascot.html(6 项表单/角色/降级契约比对) / regex fixture, 6 form-character-fallback checks",
    checks: [
      { name: "原生 label/input 显式关联", re: /<label[^>]+for=["'][^"']+["'][^>]*>[\s\S]{0,120}<input[^>]+id=["'][^"']+["']/i },
      { name: "密码字段使用 type=password", re: /data-field=["']password["'][^>]*type=["']password["']|type=["']password["'][^>]*data-field=["']password["']/i },
      { name: "状态文字使用 role=status", re: /role=["']status["']/i },
      { name: "角色层 aria-hidden", re: /data-character=["'][^"']+["'][^>]*aria-hidden=["']true["']|aria-hidden=["']true["'][^>]*data-character=/i },
      { name: "reduced-motion 关闭动画与过渡", re: /prefers-reduced-motion[\s\S]{0,160}(?:animation:\s*none|transition:\s*none)/i },
      { name: "命名 SVG 角色部件(wing/head)", re: /class=["'][^"']*wing[^"']*["'][\s\S]{0,200}class=["'][^"']*head[^"']*["']/i },
    ],
  },
  {
    entryId: "motion/pointer-guide-expression",
    file: join(repoRoot, "out", "prompt-test", "pointer-guide-expression.html"),
    method: "正则夹具 out/prompt-test/pointer-guide-expression.html(6 项指针/命中/降级契约比对) / regex fixture, 6 pointer-hit-fallback checks",
    checks: [
      { name: "向导 pointer-events:none", re: /pointer-events:\s*none/i },
      { name: "向导 aria-hidden", re: /data-pointer-guide[^>]*aria-hidden=["']true["']|aria-hidden=["']true["'][^>]*data-pointer-guide/i },
      { name: "精细指针能力检测", re: /\(hover:\s*hover\)\s+and\s+\(pointer:\s*fine\)/i },
      { name: "reduced-motion 与 forced-colors 关闭", re: /prefers-reduced-motion[\s\S]{0,180}forced-colors/i },
      { name: "rec 录制模式关闭", re: /URLSearchParams[\s\S]{0,120}has\(["']rec["']\)/i },
      { name: "确定性表情 token 节点", re: /data-guide-expression[^>]*>[^<]+/i },
    ],
  },
  {
    // slot-spring 复刻夹具(第二夹具):核验点对齐 slot-spring schema promptTemplate
    // 验收要点 × demo 契约(spring 300/25、单一指示元素、radiogroup+aria-checked、
    // RM 直落、六枚读数 chip)。检查在 prompt 样本(文本)与复刻 HTML 上共用同一套
    // 正则——均为「存在性判定」:命中 = 该契约点在产物中有据可查。
    entryId: "motion/slot-spring",
    file: join(repoRoot, "out", "prompt-test", "slot-spring.html"),
    method: "正则夹具 out/prompt-test/slot-spring.html(5 项关键参数/验收点比对)/ regex fixture, 5 demo-contract checks",
    checks: [
      {
        name: "弹簧参数 stiffness 300 / damping 25(mass 1)",
        re: /stiffness[\s\S]{0,60}?300(?![\d.])[\s\S]{0,500}?damping[\s\S]{0,60}?25(?![\d.])/,
      },
      {
        name: "单一指示元素(单一气泡原则:一只常驻滑签,物理位移)",
        re: /(?:单一|一只常驻|只渲染一个|只养一个|exactly one|single persistent)[^。\n]{0,40}(?:滑签|气泡|pill|indicator|bubble)/i,
      },
      {
        name: "radiogroup + aria-checked(单一选择器语义)",
        re: /radiogroup[\s\S]{0,400}aria-checked|aria-checked[\s\S]{0,400}radiogroup/i,
      },
      {
        name: "reduced-motion 直落目标槽位(RM 路径)",
        re: /prefers-reduced-motion[\s\S]{0,120}(?:直落|直接落|直接落到|lands?\s+directly)|直落[\s\S]{0,80}(?:prefers-reduced-motion|目标槽位)|reduced[- ]motion[\s\S]{0,120}(?:lands?\s+directly|directly)/i,
      },
      {
        name: "六枚读数 chip(六枚读数即时刷新,与 demo 读数条一致)",
        re: /六枚[^。\n]{0,20}(?:读数|chip)|six[^.\n]{0,30}(?:readout|chip)/i,
        // 诊断:六枚读数名册逐枚点名(检查判据 = 「六枚」数量契约;名册完整性另记 missedTokens)
        tokens: [
          { re: "stiffness", name: "stiffness" },
          { re: "damping", name: "damping" },
          { re: "ζ", name: "ζ" },
          { re: "过冲|overshoot", name: "过冲/overshoot" },
          { re: "包络|envelope", name: "包络/envelope" },
          { re: "t[_\\s-]?peak", name: "t_peak" },
        ],
      },
    ],
  },
];

const date = new Date();
const dateStr = date.toISOString().slice(0, 10);
const methodChain = "node scripts/verify-prompt-test.mjs · 正则判定复刻夹具 HTML";

// 逐夹具实跑
const results = new Map();
const details = [];
let scriptPassed = 0;
let scriptOk = true;
for (const fx of FIXTURES) {
  if (!existsSync(fx.file)) {
    details.push(`MISS(夹具缺失): ${fx.entryId} — ${fx.file}`);
    results.set(fx.entryId, {
      state: "unverified",
      date: dateStr,
      method: fx.method,
      note: "fixture missing",
    });
    scriptOk = false;
    continue;
  }
  const html = readFileSync(fx.file, "utf8");
  let passed = 0;
  for (const c of fx.checks) {
    const hit = c.re.test(html);
    if (hit) passed += 1;
    details.push(`${hit ? "HIT" : "MISS"}: ${fx.entryId} · ${c.name}`);
  }
  const total = fx.checks.length;
  // 三态:满分 = verified;在测未满分 = verifying
  const state = passed === total ? "verified" : "verifying";
  results.set(fx.entryId, { state, passed, total, date: dateStr, method: fx.method });
  if (passed >= Math.min(5, total)) scriptPassed += 1;
  else scriptOk = false;
}

/* ───────────────────────────────────────────────────────────────────────────
 * 新旧 prompt 结构对比实验(可复跑证据,22 号调研 · 实弹对比):
 * 控制单一变量 = prompt 组装结构,其余输入全部同源——
 *   对照产物(旧)= git show OLD_STRUCTURE_REF:src/lib/prompt.ts(旧结构,无场景层)构建——基线钉死在四层结构落地(50c2e570)之前的最后一个提交,不随 HEAD 漂移;
 *   本版产物(新)= 工作区 buildPrompt(四层结构)构建。
 * 两份样本经 node --experimental-strip-types 子进程生成,落盘
 * out/prompt-test/old-sample.txt / new-sample.txt,再各跑一轮与 slot-spring
 * 夹具完全相同的 5 项检查,逐项命中/未命中与新旧命中率写入 report.comparison
 * (含时间戳与方法链),供条目页徽章与评审取证。
 * 判定口径:正则存在性判定——命中 = 该契约点在 prompt 产物中有据可查
 * (复刻代理只能用 prompt 里有的信息,信息缺失即复刻缺失的充分条件)。
 * git / strip-types 不可用 → 对比如实标 ran:false + skipReason,不影响夹具门禁。
 * ─────────────────────────────────────────────────────────────────────────── */
const COMPARE_ENTRY = "motion/slot-spring";
// 旧结构基线钉死:四层结构落地(50c2e570,2026-11-29)之前的最后一个提交。原先拿 HEAD 作对照——
// HEAD 自四层结构入库起即新结构(对照退化成「新比新」:入库样本 old/new 逐字节相同),
// 2026-12-05 起 prompt.ts 又依赖 ./prompt-v2,临时目录缺该模块 → 子进程失败 → ran:false。
const OLD_STRUCTURE_REF = "8865d714";
const compareFixture = FIXTURES.find((f) => f.entryId === COMPARE_ENTRY);
const schemaFile = join(repoRoot, "src", "content", "entries", "motion", "slot-spring", "schema.json");
const oldSamplePath = join(repoRoot, "out", "prompt-test", "old-sample.txt");
const newSamplePath = join(repoRoot, "out", "prompt-test", "new-sample.txt");
const compareMethodChain =
  `git show ${OLD_STRUCTURE_REF}:src/lib/prompt.ts(旧结构基线) → node --experimental-strip-types 生成 out/prompt-test/old-sample.txt|new-sample.txt → 同一 slot-spring 夹具 5 项检查逐项比对`;

// 样本生成子脚本(.mts,top-level await + 动态 import,由 --experimental-strip-types 执行)。
// 快照与 PromptExport 同源:store.exportSnapshot() 口径 = serializeParamValue(p, default)。
const GEN_SCRIPT = `import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const [schemaPath, storePath, legacyPath, newPromptPath, outDir, locale] = process.argv.slice(2);
const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
const { serializeParamValue } = await import(pathToFileURL(storePath).href);
const { buildPrompt: legacyBuild } = await import(pathToFileURL(legacyPath).href);
const { buildPrompt: newBuild } = await import(pathToFileURL(newPromptPath).href);
const snapshot = schema.params.map((p) => ({ name: p.name, value: serializeParamValue(p, structuredClone(p.default)) }));
writeFileSync(outDir + "/old-sample.txt", String(legacyBuild(schema, snapshot, locale)) + "\\n", "utf8");
writeFileSync(outDir + "/new-sample.txt", String(newBuild(schema, snapshot, locale)) + "\\n", "utf8");
console.log("prompt samples written");`;

function generatePromptSamples() {
  let tmp;
  try {
    const legacyTs = execFileSync("git", ["show", `${OLD_STRUCTURE_REF}:src/lib/prompt.ts`], {
      cwd: repoRoot,
      encoding: "utf8",
      maxBuffer: 8 * 1024 * 1024,
    });
    tmp = mkdtempSync(join(tmpdir(), "uiux-prompt-test-"));
    const legacyPath = join(tmp, "src", "lib", "prompt-legacy.mts");
    const genPath = join(tmp, "gen-samples.mts");
    mkdirSync(dirname(legacyPath), { recursive: true });
    mkdirSync(join(tmp, "src", "data"), { recursive: true });
    writeFileSync(legacyPath, legacyTs, "utf8");
    writeFileSync(join(tmp, "src", "data", "techniques.ts"), readFileSync(join(repoRoot, "src", "data", "techniques.ts"), "utf8"), "utf8");
    writeFileSync(genPath, GEN_SCRIPT, "utf8");
    // 先清旧样本:上一次成功运行的落盘不得在子进程失败时冒充本次产物
    rmSync(oldSamplePath, { force: true });
    rmSync(newSamplePath, { force: true });
    const res = spawnSync(
      process.execPath,
      [
        "--experimental-strip-types",
        "--no-warnings",
        genPath,
        schemaFile,
        join(repoRoot, "src", "lib", "store.ts"),
        legacyPath,
        join(repoRoot, "src", "lib", "prompt.ts"),
        join(repoRoot, "out", "prompt-test"),
        "zh",
      ],
      { encoding: "utf8", timeout: 60000 },
    );
    if (res.status !== 0 || !existsSync(oldSamplePath) || !existsSync(newSamplePath)) {
      const tail = (res.stderr || res.stdout || "unknown error").slice(-400);
      return { ok: false, skipReason: `样本生成子进程失败: ${tail}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, skipReason: String(e?.message ?? e).slice(0, 400) };
  } finally {
    if (tmp) {
      try { rmSync(tmp, { recursive: true, force: true }); } catch { /* 临时目录清理失败不影响主流程 */ }
    }
  }
}

function runComparison() {
  if (!compareFixture) return null;
  const gen = generatePromptSamples();
  if (!gen.ok) {
    details.push(`SKIP(新旧对照跳过): ${COMPARE_ENTRY} — ${gen.skipReason}`);
    return { ran: false, skipReason: gen.skipReason, entryId: COMPARE_ENTRY, date: dateStr, methodChain: compareMethodChain };
  }
  const compareSide = (label, file, text) => {
    const perItem = compareFixture.checks.map((c) => {
      const hit = c.re.test(text);
      const item = { name: c.name, hit };
      if (c.tokens) {
        // 名册诊断不分命中与否都记全:检查判据(如「六枚」计数契约)命中不代表
        // 名册逐枚具名齐全,t_peak 类缺口要在证据里可见,不藏判定绿灯之后
        const missed = c.tokens.filter((t) => !new RegExp(t.re, "i").test(text)).map((t) => t.name);
        if (missed.length > 0) item.missedTokens = missed;
      }
      details.push(`${hit ? "HIT" : "MISS"}: ${COMPARE_ENTRY} · ${label} · ${c.name}`);
      return item;
    });
    const hits = perItem.filter((x) => x.hit).length;
    return {
      file,
      hits,
      total: perItem.length,
      hitRate: `${hits}/${perItem.length}`,
      rate: Number((hits / perItem.length).toFixed(2)),
      perItem,
    };
  };
  const old = compareSide("旧", "out/prompt-test/old-sample.txt", readFileSync(oldSamplePath, "utf8"));
  const news = compareSide("新", "out/prompt-test/new-sample.txt", readFileSync(newSamplePath, "utf8"));
  const improved = compareFixture.checks.filter((_, i) => !old.perItem[i].hit && news.perItem[i].hit).map((c) => c.name);
  const regressed = compareFixture.checks.filter((_, i) => old.perItem[i].hit && !news.perItem[i].hit).map((c) => c.name);
  const missedByBoth = compareFixture.checks.filter((_, i) => !old.perItem[i].hit && !news.perItem[i].hit).map((c) => c.name);
  // 名册缺口(诊断层,与判定解耦):两版 prompt 里逐枚点名缺失的契约 token
  const rosterGaps = compareFixture.checks
    .map((c, i) => {
      const gaps = [];
      if (old.perItem[i].missedTokens) gaps.push(`旧版缺 ${old.perItem[i].missedTokens.join("/")}`);
      if (news.perItem[i].missedTokens) gaps.push(`新版缺 ${news.perItem[i].missedTokens.join("/")}`);
      return gaps.length ? `${c.name}(${gaps.join(",")})` : null;
    })
    .filter(Boolean);
  const parts = [
    `旧版 ${old.hitRate} vs 新版 ${news.hitRate}(同一 slot-spring 夹具 ${compareFixture.checks.length} 项检查,prompt 层存在性判定;对照 = 旧结构基线 ${OLD_STRUCTURE_REF} × 同一 schema × 同一默认快照)`,
    improved.length ? `改进项: ${improved.join("; ")}` : null,
    regressed.length ? `回退项: ${regressed.join("; ")}` : null,
    missedByBoth.length ? `两版均未命中: ${missedByBoth.join("; ")}` : null,
    rosterGaps.length ? `名册缺口(诊断,不影响命中判定): ${rosterGaps.join("; ")}` : null,
  ].filter(Boolean);
  return {
    ran: true,
    runAt: date.toISOString(),
    date: dateStr,
    entryId: COMPARE_ENTRY,
    locale: "zh",
    baseline: OLD_STRUCTURE_REF,
    controlledVariable: `prompt 组装结构(旧 = 基线 ${OLD_STRUCTURE_REF} 的 buildPrompt 无场景层;新 = 工作区 buildPrompt);schema/默认快照/locale 同源`,
    methodChain: compareMethodChain,
    fixture: "out/prompt-test/slot-spring.html 同款 5 项检查",
    old,
    new: news,
    diff: { improved, regressed, missedByBoth, rosterGaps },
    conclusion: `${parts.join("。")}。`,
  };
}

const comparison = runComparison();

// 全条目清单:未跑的一律如实标 unverified(与 verify-entries 同目录扫描口径)
const entries = {};
for (const cat of readdirSync(entriesRoot)) {
  if (cat.startsWith(".")) continue;
  const catPath = join(entriesRoot, cat);
  if (!statSync(catPath).isDirectory()) continue;
  for (const slug of readdirSync(catPath)) {
    if (slug.startsWith(".") || !statSync(join(catPath, slug)).isDirectory()) continue;
    const id = `${cat}/${slug}`;
    entries[id] = results.get(id) ?? { state: "unverified", date: dateStr, method: "未跑(无复刻夹具)/ not run (no replication fixture)" };
  }
}

const report = {
  generatedAt: date.toISOString(),
  date: dateStr,
  methodChain,
  threshold: { scriptPass: "每夹具 ≥ min(5, 总项数)", verified: "满分(passed == total)", states: "verified / verifying / unverified" },
  entries,
};
// 新旧对比实验结果(新旧命中率 · 时间戳 · 方法链)并入 report;跳过时如实标 ran:false
if (comparison) report.comparison = comparison;

mkdirSync(join(repoRoot, "out", "prompt-test"), { recursive: true });
writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");

const fixtureTotal = FIXTURES.length;
console.log(JSON.stringify({
  scriptPass: scriptPassed,
  fixtureTotal,
  entriesTracked: Object.keys(entries).length,
  verified: Object.values(entries).filter((e) => e.state === "verified").length,
  verifying: Object.values(entries).filter((e) => e.state === "verifying").length,
  unverified: Object.values(entries).filter((e) => e.state === "unverified").length,
  comparison: comparison
    ? {
        ran: comparison.ran,
        old: comparison.old?.hitRate ?? comparison.skipReason,
        new: comparison.new?.hitRate ?? null,
      }
    : null,
  details,
}));
console.log(`report written: out/prompt-test/report.json`);
if (!scriptOk) {
  console.error("verify-prompt-test: FAIL (a fixture below min(5, total))");
  process.exit(1);
}
if (scriptPassed < fixtureTotal) {
  console.error(`verify-prompt-test: FAIL (${scriptPassed}/${fixtureTotal} fixtures below min(5, total))`);
  process.exit(1);
}
console.log("verify-prompt-test: PASS");
