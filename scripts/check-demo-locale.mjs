// 演示文案语言门禁(check:demo-locale;V33):条目演示的用户可见文案必须走
// demoT(locale) 的 t(zh, en) 双语对,英文页(/en/…)里的演示才不残留中文。
// 同一份基线(out/demo-locale-baseline.json,{"entries":[条目id,…]})两道模式:
//
//   node scripts/check-demo-locale.mjs --static
//     纯读源码(毫秒级,零浏览器):TypeScript 编译器 API 解析每条 Demo.tsx,
//     找含 CJK(\u3400-\u9fff)的 StringLiteral / NoSubstitutionTemplateLiteral /
//     TemplateExpression / JsxText。判「已本地化」:该节点是本地声明的 t(...) 的
//     第 1/2 个实参;带插值的模板串还要求两个实参的插值表达式逐字相同(保守)。
//     不算文案(不计违规):注释(AST 天然不含)、import 路径 / import.meta.glob
//     模式串、console.* 实参、key·className·id·data-*·htmlFor·type·name·role
//     这些属性的 JSX 值。拿不准是否用户可见 → 按文案算(保守)。
//
//   node scripts/check-demo-locale.mjs(默认,运行时;需先 pnpm run build)
//     复用 scripts/lib/shot.mjs 伺服 dist 并驱动系统 Edge(check-demos 同配方:
//     1440×900@1x、dark、prefers-reduced-motion:reduce;语言取页面自身,
//     英文页 <html lang="en"> → DemoHost 推断/接收 en)。逐页 /en/<cat>/<slug>/,
//     等演示岛屿水合(astro-island 无 ssr 属性且 .demo-stage 已挂载,同一判据),
//     然后在 .demo-stage 里收集 innerText 与 placeholder / title / aria-label /
//     alt / value,数 CJK 字符、最多留 8 条片段。每页结果落
//     out/demo-locale-proof/results.json。
//
//   基线与退出码(两模式同规则):基线内条目只计数不判败;基线外出现违规
//     (static)或含中文页(runtime)→ exit 1。--update-baseline 用本次
//     未本地化条目重写基线(只写这一个文件;配 --only 时与旧基线做并集,
//     不丢未扫条目)。--only a,b,c 限定条目(未知条目 id → exit 2)。
//     运行时的 harness 故障(页面缺失 / 岛屿不水合;连续 10 条熔断)永远判败、
//     绝不进基线——「没测成」不许被基线吞掉(check-demos 同纪律)。
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const TAG = "demo-locale";
const CJK = /[\u3400-\u9fff]/;
const BASELINE_PATH = join(root, "out", "demo-locale-baseline.json");
const PROOF_DIR = join(root, "out", "demo-locale-proof");

// ── 参数(--static / --update-baseline / --only a,b,c;其余一律用法错误 exit 2)──
let staticMode = false;
let updateBaseline = false;
let only = null;
{
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--static") staticMode = true;
    else if (a === "--update-baseline") updateBaseline = true;
    else if (a === "--only" || a.startsWith("--only=")) {
      const v = a === "--only" ? argv[++i] : a.slice("--only=".length);
      if (!v) {
        console.error(`${TAG}:--only 需要条目 id 列表(逗号分隔)`);
        process.exit(2);
      }
      only = v.split(",").map((s) => s.trim()).filter(Boolean);
    } else {
      console.error(
        `${TAG}:未知参数 ${a}\n用法:node scripts/check-demo-locale.mjs [--static] [--update-baseline] [--only a,b,c]`,
      );
      process.exit(2);
    }
  }
}

// ── 条目清单:与 check-demos listEntryIds 同口径(src/content/entries/*/*/schema.json)──
function listEntryIds(entriesRoot) {
  const ids = [];
  for (const category of readdirSync(entriesRoot)) {
    if (category.startsWith(".")) continue;
    const catDir = join(entriesRoot, category);
    if (!statSync(catDir).isDirectory()) continue;
    for (const slug of readdirSync(catDir)) {
      if (slug.startsWith(".")) continue;
      const slugDir = join(catDir, slug);
      if (!statSync(slugDir).isDirectory()) continue;
      if (existsSync(join(slugDir, "schema.json"))) ids.push(`${category}/${slug}`);
    }
  }
  return ids.sort();
}

const allIds = listEntryIds(join(root, "src", "content", "entries"));
if (only) {
  const known = new Set(allIds);
  const bad = only.filter((id) => !known.has(id));
  if (bad.length > 0) {
    console.error(`${TAG}:未知条目 id:${bad.join(", ")}(须为 src/content/entries/<分类>/<slug>)`);
    process.exit(2);
  }
}
const ids = only ? [...new Set(only)].sort() : allIds;
const demoPath = (id) => join(root, "src", "content", "entries", id, "demo", "Demo.tsx");

// ── 基线(缺文件 = 空基线;基线内条目只计数不判败)──
//   { entries: [未本地化的条目…], runtimeKeep: { 条目: 刻意保留中文的原因 } }
//   runtimeKeep 给「中文不在 Demo.tsx 里、而是别的契约数据」的条目用(例如 V20 行为契约 schema.behavior 的
//   enterCondition / exitCondition 只有中文,行为时间轴在英文页上照实显示);重写基线时这一段原样保留。
function loadBaselineFile() {
  try {
    return JSON.parse(readFileSync(BASELINE_PATH, "utf8"));
  } catch {
    return {};
  }
}
function loadBaseline() {
  const j = loadBaselineFile();
  return Array.isArray(j.entries) ? new Set(j.entries.filter((x) => typeof x === "string")) : new Set();
}
function loadRuntimeKeep() {
  const j = loadBaselineFile();
  return j.runtimeKeep && typeof j.runtimeKeep === "object" ? j.runtimeKeep : {};
}
function saveBaseline(entries) {
  mkdirSync(dirname(BASELINE_PATH), { recursive: true });
  const { runtimeKeep } = loadBaselineFile();
  writeFileSync(BASELINE_PATH, `${JSON.stringify(runtimeKeep ? { entries, runtimeKeep } : { entries }, null, 2)}\n`);
}

const snippet = (s, n = 60) => {
  const one = String(s).replace(/\s+/g, " ").trim();
  return one.length > n ? `${one.slice(0, n)}…` : one;
};

// ══ static:TypeScript 编译器 API 解析 TSX(无正则启发式扫 JSX)══

/** 这些 JSX 属性值不是用户可见文案(结构 / 语义标记),不计违规 */
const NON_COPY_ATTR = new Set(["key", "className", "id", "htmlFor", "type", "name", "role"]);
const isDataAttr = (name) => /^data-/.test(name);

function analyzeDemo(rel, sourceText) {
  const sf = ts.createSourceFile(rel, sourceText, ts.ScriptTarget.Latest, /* setParentNodes */ true, ts.ScriptKind.TSX);
  const candidates = [];
  let hasLocalT = false;

  const visit = (node) => {
    // 「本地声明的 t」:const t = demoT(locale) / function t(...) / const { t } = …;
    // 从站内 i18n 引入的 t(另一种签名)不算——保守,宁可误报不可漏报
    if (node.kind === ts.SyntaxKind.VariableDeclaration) {
      const n = node.name;
      if (n.kind === ts.SyntaxKind.Identifier && n.text === "t") hasLocalT = true;
      else if (n.kind === ts.SyntaxKind.ObjectBindingPattern) {
        for (const el of n.elements) {
          if (el.kind === ts.SyntaxKind.BindingElement && el.name.kind === ts.SyntaxKind.Identifier && el.name.text === "t") hasLocalT = true;
        }
      }
    } else if (node.kind === ts.SyntaxKind.FunctionDeclaration && node.name?.text === "t") {
      hasLocalT = true;
    }
    if (
      node.kind === ts.SyntaxKind.StringLiteral ||
      node.kind === ts.SyntaxKind.NoSubstitutionTemplateLiteral ||
      node.kind === ts.SyntaxKind.TemplateExpression ||
      node.kind === ts.SyntaxKind.JsxText
    ) {
    // 字符串 / 模板串里若含块注释(CSS 模板块 `const css = \`…\`` 里的 /* 中文笔记 */),注释部分不可见,先剥掉再判;
    // JSX 文本不含块注释({/* */} 是 JSX 表达式容器,不落在 JsxText 里)
    const raw = node.kind === ts.SyntaxKind.TemplateExpression ? node.getText(sf) : node.text;
    const text = node.kind === ts.SyntaxKind.JsxText ? raw : raw.replace(/\/\*[\s\S]*?\*\//g, "");
      if (CJK.test(text)) candidates.push(node);
    }
    ts.forEachChild(node, visit);
  };
  ts.forEachChild(sf, visit);

  const propName = (p) => (p.name?.kind === ts.SyntaxKind.Identifier ? p.name.text : p.name?.kind === ts.SyntaxKind.StringLiteral ? p.name.text : p.name ? p.name.getText(sf) : "");
  // 本地声明的 t 的调用:t(...) / props.t(...)(t 由 demoT(locale) 而来,经 props 下传也算)
  const isLocalTCall = (c) =>
    !!c &&
    c.kind === ts.SyntaxKind.CallExpression &&
    hasLocalT &&
    c.arguments.length >= 2 &&
    ((c.expression.kind === ts.SyntaxKind.Identifier && c.expression.text === "t") ||
      (c.expression.kind === ts.SyntaxKind.PropertyAccessExpression && c.expression.name.kind === ts.SyntaxKind.Identifier && c.expression.name.text === "t"));

  // t(...) 第 1/2 个实参里出现过的标识符:命名字符串常量(t(ELL_ZH, ELL_EN))、双语数据表(t(STATE_ZH[k], STATE_EN[k])、t(SETS[i].spec, SET_EN[i].spec))
  // 它们名下的字符串算已本地化——命名常量只是把文案挪了个位置
  const tArgNames = new Set();
  const collectArg = (node) => {
    if (node.kind === ts.SyntaxKind.Identifier) tArgNames.add(node.text);
    ts.forEachChild(node, collectArg);
  };
  const collect = (node) => {
    if (isLocalTCall(node)) for (const arg of node.arguments.slice(0, 2)) collectArg(arg);
    ts.forEachChild(node, collect);
  };
  ts.forEachChild(sf, collect);
  // 有意保留的中文(字形样张、故意展示的中英混排):该行或上面 3 行内带 `demo-locale:keep` 标记
  const lines = sourceText.split(/\r?\n/);
  const keepMarked = (node) => {
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    return [line, line - 1, line - 2, line - 3].some((i) => i >= 0 && i < lines.length && lines[i].includes("demo-locale:keep"));
  };

  // 模板串的插值表达式;zh/en 两串共用同一个 t() 时,要求英文串里的每个插值(忽略其中的字符串字面量内容,
  // 如 zh 的 ${ok ? "是" : "否"} 对 en 的 ${ok ? "yes" : "no"})都在中文串里出现——英文可以少用,不能多用
  const normalizeExpr = (expr) =>
    expr.getText(sf).replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""').replace(/\s+/g, " ").trim();
  const interpolationsOf = (expr) =>
    expr?.kind === ts.SyntaxKind.TemplateExpression ? expr.templateSpans.map((s) => normalizeExpr(s.expression)) : [];
  const hasCjk = (s) => CJK.test(s);
  // 字符串所属的最近变量声明(不跨函数边界):找双语表 / 命名常量
  const ownerDecl = (node) => {
    for (let a = node.parent; a; a = a.parent) {
      if (a.kind === ts.SyntaxKind.VariableDeclaration) return a;
      if (a.kind === ts.SyntaxKind.FunctionDeclaration || a.kind === ts.SyntaxKind.ArrowFunction || a.kind === ts.SyntaxKind.FunctionExpression || a.kind === ts.SyntaxKind.SourceFile) return null;
    }
    return null;
  };

  const violations = [];
  for (const node of candidates) {
    // 模块路径(import 语句、import.meta.glob 的模式串):结构标记,不是文案
    const p = node.parent;
    if (p && (p.kind === ts.SyntaxKind.ImportDeclaration || p.kind === ts.SyntaxKind.ExportDeclaration)) continue;
    if (p && p.kind === ts.SyntaxKind.CallExpression) {
      const e = p.expression;
      const isImportPath =
        e.kind === ts.SyntaxKind.ImportKeyword ||
        e.kind === ts.SyntaxKind.Identifier && e.text === "require" ||
        e.kind === ts.SyntaxKind.PropertyAccessExpression && e.getText(sf).startsWith("import.");
      if (isImportPath) continue;
    }
    // console.* 的实参:调试输出,不是文案
    let a = node.parent;
    let inConsole = false;
    while (a) {
      if (a.kind === ts.SyntaxKind.CallExpression && a.expression.kind === ts.SyntaxKind.PropertyAccessExpression) {
        const obj = a.expression.expression;
        if (obj.kind === ts.SyntaxKind.Identifier && obj.text === "console") {
          inConsole = true;
          break;
        }
      }
      a = a.parent;
    }
    if (inConsole) continue;
    // 非文案属性的 JSX 值(key / className / id / data-* / htmlFor / type / name / role)
    a = node.parent;
    let inNonCopyAttr = false;
    while (a) {
      if (a.kind === ts.SyntaxKind.JsxAttribute) {
        const name = a.name.getText(sf);
        if (NON_COPY_ATTR.has(name) || isDataAttr(name)) {
          inNonCopyAttr = true;
          break;
        }
      }
      a = a.parent;
    }
    if (inNonCopyAttr) continue;
    // 已本地化:t(...) 的第 1/2 个实参;带插值的模板串要求英文串的插值都出现在中文串里
    const call = p && p.kind === ts.SyntaxKind.CallExpression && p.arguments.includes(node) ? p : null;
    let isTArg = !!call && isLocalTCall(call) && call.arguments.indexOf(node) <= 1;
    if (isTArg && node.kind === ts.SyntaxKind.TemplateExpression) {
      const [zh, en] = call.arguments;
      const zhI = interpolationsOf(zh);
      isTArg = call.arguments.length >= 2 && interpolationsOf(en).every((x) => zhI.includes(x));
    }
    if (isTArg) continue;
    // 已本地化模板串的插值内部(`t(\`… ${cond ? "中文" : ""} …\`, …)`):整段模板已按语言二选一,插值里的中文属于中文那一支
    for (let a = node.parent; a; a = a.parent) {
      if (a.kind === ts.SyntaxKind.TemplateExpression) {
        const c = a.parent;
        if (c?.kind === ts.SyntaxKind.CallExpression && c.arguments.includes(a) && c.arguments.indexOf(a) <= 1 && isLocalTCall(c)) { isTArg = true; break; }
      }
      if (a.kind === ts.SyntaxKind.SourceFile || a.kind === ts.SyntaxKind.FunctionDeclaration || a.kind === ts.SyntaxKind.ArrowFunction) break;
    }
    if (isTArg) continue;
    // 双语数据表的行:{ zh: "中文 English", en: "English" } 或 { label: "侧栏在左 sidebar left", en: "sidebar left" }
    // 经 t(x.zh, x.en) / t(x.label, x.en) 渲染——同一对象里带 en 字符串字段时,其余字段的中文就是 zh 那一侧
    const prop = node.parent;
    if (prop?.kind === ts.SyntaxKind.PropertyAssignment && prop.initializer === node && propName(prop) !== "en") {
      const obj = prop.parent;
      if (obj.kind === ts.SyntaxKind.ObjectLiteralExpression && obj.properties.some((q) => q.kind === ts.SyntaxKind.PropertyAssignment && propName(q) === "en" && q.initializer.kind !== ts.SyntaxKind.Identifier)) continue;
    }
    // t() 实参里引用到的变量名下的常量:命名字符串常量(t(ELL_ZH, ELL_EN))或平行双语表(t(STATE_ZH[k], STATE_EN[k]))
    {
      const decl = ownerDecl(node);
      if (decl?.name.kind === ts.SyntaxKind.Identifier && tArgNames.has(decl.name.text)) continue;
    }
    // 按语言二选一的条件表达式(cond ? "中文…" : "English…" / cond ? <中文 JSX> : <English JSX>):
    // 自 node 向上穿过 JSX / 括号包装,若落在某个条件表达式的一支且另一支不含中文,算已本地化
    {
      const WRAP = new Set([ts.SyntaxKind.JsxElement, ts.SyntaxKind.JsxFragment, ts.SyntaxKind.JsxExpression, ts.SyntaxKind.ParenthesizedExpression, ts.SyntaxKind.JsxSelfClosingElement]);
      let child = node;
      let q = node.parent;
      while (q && WRAP.has(q.kind)) { child = q; q = q.parent; }
      if (q?.kind === ts.SyntaxKind.ConditionalExpression) {
        const other = q.whenTrue === child ? q.whenFalse : q.whenFalse === child ? q.whenTrue : null;
        if (other && !hasCjk(other.getText(sf).replace(/\/\*[\s\S]*?\*\//g, ""))) continue;
      }
    }
    // 有意保留:demo-locale:keep
    if (keepMarked(node)) continue;
    const { line, character } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    violations.push({ pos: `${rel}:${line + 1}:${character + 1}`, text: snippet(node.kind === ts.SyntaxKind.JsxText ? node.text : node.getText(sf)) });
  }
  return violations;
}

async function runStatic() {
  const baseline = loadBaseline();
  const unlocalized = [];
  let total = 0;
  let localizedCount = 0;
  let totalViolations = 0;
  for (const id of ids) {
    const file = demoPath(id);
    if (!existsSync(file)) continue; // 无 demo 的条目不参与统计
    total += 1;
    const rel = file.slice(root.length + 1).split("\\").join("/");
    const violations = analyzeDemo(rel, readFileSync(file, "utf8"));
    if (violations.length === 0) {
      localizedCount += 1;
      continue;
    }
    totalViolations += violations.length;
    unlocalized.push(id);
    for (const v of violations) console.log(`${v.pos}  ${v.text}`);
  }
  const inBaseline = unlocalized.filter((id) => baseline.has(id)).length;
  console.log(`${TAG}:基线 ${baseline.size} 条 · 本次未本地化 ${unlocalized.length} 条 · 基线内 ${inBaseline} 条 · 基线外 ${unlocalized.length - inBaseline} 条`);
  if (updateBaseline) {
    // 只写基线这一个文件;--only 与旧基线做并集,不丢本次未扫的条目
    const merged = only ? [...new Set([...baseline, ...unlocalized])].sort() : [...unlocalized].sort();
    saveBaseline(merged);
    console.log(`${TAG}:基线已重写 → ${BASELINE_PATH.replace(root, ".")}(${merged.length} 条)`);
  }
  console.log(`demo-locale(static): ${total} 条演示 · 已本地化 ${localizedCount} · 未本地化 ${unlocalized.length} · 违规 ${totalViolations} 处`);
  return unlocalized.length - inBaseline > 0 ? 1 : 0;
}

// ══ runtime:伺服 dist,Edge 逐页收集演示舞台的可见文案 ════════════════════════

const HYDRATE_TIMEOUT_MS = 20_000; // 等岛屿水合的上限(check-demos 同值;实测正常 <100ms)
const THEME = "dark";
// 舞台选择器与文案属性字面量内联在下方探针里(page.evaluate 序列化执行,不得引用 Node 侧变量)
/** 同一 harness 原因连续命中达阈值 → 构建产物整体坏了,中止余下条目(check-demos 同纪律) */
const STREAK_ABORT = { "page-missing": 10, "no-hydrate": 10, "harness-error": 5 };

// 页面内探针(经 page.evaluate 序列化执行,自包含,不引用 Node 侧变量)
const PROBE_HYDRATION = () => {
  const island = document.querySelector(".demo-stage-wrap astro-island");
  return {
    island: !!island,
    ssr: island ? island.hasAttribute("ssr") : null,
    stage: island ? !!island.querySelector(".demo-stage") : false,
    demoOk: !!island && !island.hasAttribute("ssr") && !!island.querySelector(".demo-stage"),
  };
};

const PROBE_COPY = () => {
  const CJK_RE = /[\u3400-\u9fff]/g;
  const chars = (s) => (String(s).match(CJK_RE) ?? []).length;
  const snippets = [];
  let total = 0;
  const note = (label, s) => {
    const c = chars(s);
    if (c === 0) return;
    total += c;
    if (snippets.length < 8) snippets.push(label ? `${label}=${String(s).replace(/\s+/g, " ").trim().slice(0, 80)}` : String(s).replace(/\s+/g, " ").trim().slice(0, 80));
  };
  for (const stage of Array.from(document.querySelectorAll(".demo-stage-wrap .demo-stage"))) {
    const text = stage.innerText ?? "";
    for (const line of text.split("\n")) note("", line);
    for (const el of [stage, ...stage.querySelectorAll("*")]) {
      for (const attr of ["placeholder", "title", "aria-label", "alt", "value"]) {
        const v = el.getAttribute(attr);
        if (v) note(attr, v);
      }
    }
  }
  return { chars: total, snippets };
};

async function runRuntime() {
  const distDir = join(root, "dist");
  if (!existsSync(distDir)) {
    console.error(`${TAG}:FAIL — dist missing: ${distDir} — run "pnpm run build" first`);
    process.exit(1);
  }
  const { DESKTOP_VIEWPORT, NO_BROWSER_GUIDANCE, closeEdge, findEdgeExecutable, gotoAndSettle, launchEdge, readConfigBase, sleep, startStaticServer } =
    await import("./lib/shot.mjs");
  const edge = findEdgeExecutable();
  if (!edge) {
    if (process.env["ATLAS_ALLOW_NO_BROWSER"] === "1") {
      console.log(`${TAG}:SKIP — 未探测到 Microsoft Edge(ATLAS_ALLOW_NO_BROWSER=1,按 check:visual 同约定放行)`);
      process.exit(0);
    }
    console.error(`${TAG}:FAIL — 未探测到 Microsoft Edge\n${NO_BROWSER_GUIDANCE}`);
    process.exit(1);
  }
  const BASE = readConfigBase(root);
  const baseline = loadBaseline();
  const runtimeKeep = loadRuntimeKeep();
  const serverHandle = await startStaticServer(distDir, BASE);
  const origin = `http://127.0.0.1:${serverHandle.port}`;

  let browser;
  let profileDir;
  let browserWSEndpoint;
  try {
    ({ browser, profileDir, browserWSEndpoint } = await launchEdge(edge));
  } catch (err) {
    serverHandle.server.close();
    if (process.env["ATLAS_ALLOW_NO_BROWSER"] === "1") {
      console.log(`${TAG}:SKIP — Edge 启动失败(ATLAS_ALLOW_NO_BROWSER=1,按约定放行):${err?.message ?? err}`);
      process.exit(0);
    }
    console.error(`${TAG}:FAIL — Edge 启动失败:${err?.message ?? err}\n${NO_BROWSER_GUIDANCE}`);
    process.exit(1);
  }
  const debugPort = new URL(browserWSEndpoint).port;
  console.log(`${TAG}:Edge = ${edge}`);
  console.log(`${TAG}:dist 静态伺服 ${origin}${BASE}en/(英文条目页 ${ids.length} 页;${THEME};prefers-reduced-motion:reduce)`);

  const pages = [];
  const streak = {};
  let aborted = null;
  const pad = String(ids.length).length;
  try {
    for (const [i, id] of ids.entries()) {
      const url = `${origin}${BASE}en/${id}/`;
      const file = join(distDir, "en", id, "index.html");
      let rec = { id, url, status: "ok", clean: false, cjkChars: 0, snippets: [] };
      try {
        if (!existsSync(file)) throw new Error(`dist/en/${id}/index.html 不存在(先跑 pnpm run build)`);
        const page = await browser.newPage();
        try {
          // 与 check-demos preparePage 同配方:视口 / 媒体仿真 / 主题预置先于页面脚本
          page.setDefaultNavigationTimeout(60_000);
          await page.setViewport({ ...DESKTOP_VIEWPORT });
          await page.emulateMediaFeatures([
            { name: "prefers-reduced-motion", value: "reduce" },
            { name: "prefers-color-scheme", value: THEME },
          ]);
          await page.evaluateOnNewDocument((t) => {
            localStorage.setItem("atlas-theme", t);
          }, THEME);
          await gotoAndSettle(page, url);
          // 等演示岛屿水合(astro-island 无 ssr + .demo-stage 已挂载;check-demos 同判据)
          const h0 = Date.now();
          let hyd = await page.evaluate(PROBE_HYDRATION);
          while (Date.now() - h0 < HYDRATE_TIMEOUT_MS && !hyd.demoOk) {
            await sleep(50);
            hyd = await page.evaluate(PROBE_HYDRATION);
          }
          if (!hyd.demoOk) {
            rec.status = "no-hydrate";
            rec.snippets = [`演示岛屿 ${HYDRATE_TIMEOUT_MS}ms 内未水合:岛屿${hyd.island ? "在" : "缺失"}、ssr=${hyd.ssr}、.demo-stage 已挂载=${hyd.stage}`];
          } else {
            const copy = await page.evaluate(PROBE_COPY);
            rec.cjkChars = copy.chars;
            rec.snippets = copy.snippets;
            rec.clean = copy.chars === 0;
          }
        } finally {
          await page.close();
        }
      } catch (err) {
        rec.status = err.message?.includes("dist/en/") ? "page-missing" : "harness-error";
        rec.snippets = [String(err?.message ?? err).slice(0, 160)];
      }
      pages.push(rec);

      // 逐页判定与打印(harness 故障永远判败;含中文页按基线规则)
      const harness = rec.status !== "ok";
      const cjkPage = !harness && !rec.clean;
      // 刻意保留:基线 runtimeKeep 登记的原因,或 Demo.tsx 里有 demo-locale:keep 标记(字形样张 / 中英混排样张)
      const keepReason = cjkPage ? runtimeKeep[id] ?? null : null;
      const keepMarked = cjkPage && !keepReason && existsSync(demoPath(id)) && /demo-locale:keep/.test(readFileSync(demoPath(id), "utf8"));
      if (keepReason || keepMarked) { rec.kept = true; rec.keepReason = keepReason ?? "Demo.tsx 含 demo-locale:keep 标记(刻意的中文样张)"; }
      const inBaseline = cjkPage && !keepReason && !keepMarked && baseline.has(id);
      const verdict = rec.status === "ok" && rec.clean ? "PASS" : harness ? `FAIL·${rec.status}` : keepReason || keepMarked ? "PASS·刻意保留" : inBaseline ? "FAIL·基线内" : "FAIL";
      const detail = rec.clean && rec.status === "ok" ? "" : ` — CJK ${rec.cjkChars} 处 · ${rec.snippets.map((s) => `"${s}"`).join(" ")}${rec.kept ? `(${rec.keepReason})` : ""}`;
      console.log(`  [${String(i + 1).padStart(pad, " ")}/${ids.length}] ${verdict} ${id}${detail}`);
      // 整体性故障熔断:同一 harness 原因连续命中即中止(门禁坏了 / 构建产物坏了)
      if (harness) {
        streak[rec.status] = (streak[rec.status] ?? 0) + 1;
        if (streak[rec.status] >= (STREAK_ABORT[rec.status] ?? 10)) {
          aborted = `「${rec.status}」连续 ${streak[rec.status]} 页,判定为整体性故障(门禁自身或构建产物),中止余下 ${ids.length - i - 1} 页`;
        }
      } else {
        for (const k of Object.keys(streak)) streak[k] = 0;
      }
      if (aborted) break;
    }
  } finally {
    try {
      await closeEdge(browser, profileDir, debugPort);
    } catch (err) {
      console.error(`${TAG}:WARN — Edge 关闭/临时 profile 清理失败(不影响判定):${err?.code ?? err?.message ?? err}`);
    }
    serverHandle.server.close();
  }

  // ── 汇总:results.json + 摘要行 + 基线/退出码 ──
  const clean = pages.filter((r) => r.status === "ok" && r.clean).length;
  const withCjk = pages.length - clean;
  const chars = pages.reduce((n, r) => n + r.cjkChars, 0);
  mkdirSync(PROOF_DIR, { recursive: true });
  writeFileSync(
    join(PROOF_DIR, "results.json"),
    `${JSON.stringify({ mode: "runtime", lang: "en", theme: THEME, reducedMotion: "reduce", generatedAt: new Date().toISOString(), summary: { pages: pages.length, clean, withCjk, cjkChars: chars }, pages }, null, 2)}\n`,
  );
  console.log(`${TAG}:每页结果已写入 out/demo-locale-proof/results.json`);
  if (aborted) console.error(`${TAG}:ABORT — ${aborted}`);

  const harnessIds = pages.filter((r) => r.status !== "ok").map((r) => r.id);
  const keptPages = pages.filter((r) => r.kept);
  const cjkIds = pages.filter((r) => r.status === "ok" && !r.clean && !r.kept).map((r) => r.id);
  if (updateBaseline && cjkIds.length > 0) {
    // 只把「真测出含中文」的页写进基线;--only 与旧基线做并集
    const merged = only ? [...new Set([...baseline, ...cjkIds])].sort() : [...cjkIds].sort();
    saveBaseline(merged);
    console.log(`${TAG}:基线已重写 → out/demo-locale-baseline.json(${merged.length} 条)`);
  }
  console.log(`demo-locale(runtime): ${pages.length} 页 · 无中文 ${clean} 页 · 含中文 ${withCjk} 页(其中刻意保留 ${keptPages.length} 页)· CJK 字符共 ${chars}`);
  const outside = cjkIds.filter((id) => !baseline.has(id)).length;
  return harnessIds.length > 0 || outside > 0 || aborted ? 1 : 0;
}

const exitCode = await (staticMode ? runStatic() : runRuntime());
process.exit(exitCode);
