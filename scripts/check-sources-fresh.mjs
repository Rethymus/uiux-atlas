// 来源新鲜度审计(check:sources):逐条请求每个条目 schema.json 的 sources,报告失效、跳转与测不成。
//
// 动机(V28;out/design-study/v28-foundation/research.md §5):官方规范会漂移——本轮调研亲见 M3 把
// window size class 改名为 breakpoint、旧地址 404,Carbon 页面从 /guidelines/ 搬到 /building-blocks/。
// README 里「使用前以各官方文档站为准」只是一句提醒;这道审计把它变成可复核的数据。
//
// 用法:
//   node scripts/check-sources-fresh.mjs                    审计并写 out/source-freshness/report.json(exit 0)
//   node scripts/check-sources-fresh.mjs --gate            同上,但「相对基线新增的失效 / 不可达 / 跳转」> 0 → exit 1
//   node scripts/check-sources-fresh.mjs --update-baseline  把本次结果写成基线 out/source-freshness/baseline.json
//   node scripts/check-sources-fresh.mjs --apply-redirects <plan.tsv>  按计划把旧地址逐字替换为规范地址(先备份靠 git)
//   可选:--concurrency <n>(默认 6,同时进行的主机数) --timeout <ms>(默认 20000)
//   参数用法错误 exit 2。零依赖:只发 GET、带普通浏览器 UA、跟随跳转、不执行页面脚本。
//
// 口径(首轮实跑后改过四处,见 research.md §6):
//   · ok          跟随跳转后的终态为 2xx,且地址没变;
//   · redirected  终态为 2xx,但路径变了(内容多半还在,引用已过期)——只差查询串、www. 前缀、末尾
//                斜杠或语言前缀的不算(Google / Android 站点会随手补 ?hl=xx;MDN 不带语言前缀的地址
//                会按浏览器语言跳到 /en-US/ 或 /zh-CN/,是引用方有意保留的写法);
//   · dead        终态为 404 / 410 / 其它 4xx、5xx,或 3xx 没跟到 2xx;
//   · blocked     401 / 403 / 429:对端拒绝自动化客户端(w3.org 全站 403、维基百科限流),页面多半还在,
//                结论是「测不成」而不是「失效」;429 与网络错误各退避重试一次;
//   · unreachable 重试后仍是网络错误或超时——可能是本机网络到不了,不等于站点已死。
//   逐主机串行、同一主机两次请求间隔 1 秒(首轮 6 并发把维基百科打成了 429,读数失真);401 / 403 / 429
//   与网络错误都退避 6 秒重试一次。三处按主机单独处理(2026-12-26 实测,每组对照都发过):
//   · en.wikipedia.org 对浏览器 UA 的脚本限流 429,改发带说明的 UA(维基百科的口径)即 200;
//   · www.w3.org 拦的是「脚本冒充浏览器」:完整或简写的 Chrome UA 单发都是 403,与速率无关
//     (隔 6 分钟单发仍 403),带说明的 UA 隔 3 秒连发是 200;间隔另放到 3 秒;
//   · Cloudflare 前置的站点(codefronts / tympanus / deck.gallery)对任何 UA 都是 403,留在 blocked。
//   「相对基线新增」= 本次为 dead / unreachable / redirected、而基线里不存在或状态不同的地址;blocked 不算。
//   不比较正文内容:官方页面带日期与动态区块,内容哈希的噪声大于信号(留作后续)。
//   不进 check:all(联网、时长随网络变化);按季度或大改后手动跑。
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const entriesRoot = join(root, "src", "content", "entries");
const outDir = join(root, "out", "source-freshness");
const baselinePath = join(outDir, "baseline.json");
const reportPath = join(outDir, "report.json");
const planPath = join(outDir, "redirect-plan.tsv");

const args = process.argv.slice(2);
const num = (flag, fallback) => {
  const i = args.indexOf(flag);
  if (i < 0) return fallback;
  const v = Number(args[i + 1]);
  if (!Number.isInteger(v) || v <= 0) {
    console.error(`check-sources-fresh: ${flag} 需为正整数,收到 "${args[i + 1] ?? ""}"`);
    process.exit(2);
  }
  return v;
};
const gate = args.includes("--gate");
const updateBaseline = args.includes("--update-baseline");
const applyIdx = args.indexOf("--apply-redirects");
const applyPlan = applyIdx >= 0 ? args[applyIdx + 1] : null;
if (args.includes("--apply-redirects") && !applyPlan) {
  console.error("check-sources-fresh: --apply-redirects 需要一个计划文件路径");
  process.exit(2);
}
const CONCURRENCY = num("--concurrency", 6);
const TIMEOUT_MS = num("--timeout", 20_000);
const HOST_GAP_MS = 1000;
const HOST_GAP = { "www.w3.org": 3000 };
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const HOST_UA = {
  "en.wikipedia.org": "uiux-atlas-source-audit/1.0 (source freshness check; node fetch)",
  "www.w3.org": "uiux-atlas-source-audit/1.0 (source freshness check; node fetch)",
};
const RETRY_WAIT_MS = 6000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hostOf = (u) => {
  try {
    return new URL(u).hostname;
  } catch {
    return "(invalid)";
  }
};

// ---------- 收集 sources(条目目录为准,与 verify-entries 同口径) ----------
const cited = new Map(); // url -> [entryId]
for (const category of readdirSync(entriesRoot, { withFileTypes: true })) {
  if (!category.isDirectory() || category.name.startsWith(".")) continue;
  for (const slug of readdirSync(join(entriesRoot, category.name), { withFileTypes: true })) {
    if (!slug.isDirectory() || slug.name.startsWith(".")) continue;
    const schemaPath = join(entriesRoot, category.name, slug.name, "schema.json");
    if (!existsSync(schemaPath)) continue;
    const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
    for (const url of schema.sources ?? []) {
      if (!cited.has(url)) cited.set(url, []);
      cited.get(url).push(`${category.name}/${slug.name}`);
    }
  }
}
const urls = [...cited.keys()].sort();

// ---------- 按计划替换旧地址(--apply-redirects;计划文件每行「旧<TAB>新<TAB>引用数<TAB>备注」) ----------
if (applyPlan) {
  const rows = readFileSync(applyPlan, "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => l.split("\t"))
    .filter((c) => c.length >= 2 && c[0] && c[1] && c[0] !== c[1]);
  const walk = (dir, out) => {
    for (const d of readdirSync(dir, { withFileTypes: true })) {
      if (d.name.startsWith(".") || d.name === "node_modules") continue;
      const p = join(dir, d.name);
      if (d.isDirectory()) walk(p, out);
      else if ([".json", ".mdx", ".md", ".ts", ".mjs", ".astro"].includes(extname(d.name))) out.push(p);
    }
    return out;
  };
  let filesTouched = 0;
  let replaced = 0;
  for (const file of walk(join(root, "src"), [])) {
    const before = readFileSync(file, "utf8");
    let after = before;
    let hits = 0;
    for (const [oldUrl, newUrl] of rows) {
      // 前后不能紧挨 URL 字符:https://a.dev 不能命中 https://a.dev/x 的一部分
      const re = new RegExp(`(?<![\\w\\-./:#?=&%])${oldUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w\\-./?=&%#])`, "g");
      after = after.replace(re, () => (hits++, newUrl));
    }
    if (hits > 0) {
      writeFileSync(file, after);
      filesTouched += 1;
      replaced += hits;
      console.log(` ${hits}  ${file.slice(root.length + 1)}`);
    }
  }
  console.log(`check-sources-fresh: 按计划替换 ${replaced} 处,涉及 ${filesTouched} 个文件(计划 ${rows.length} 行)`);
  process.exit(0);
}

// ---------- 逐条请求(逐主机串行;只读响应头,正文立即释放) ----------
const canon = (u) => {
  try {
    const parsed = new URL(u);
    parsed.hash = "";
    return parsed.href.replace(/\/$/, "");
  } catch {
    return u;
  }
};
const stripWww = (h) => h.replace(/^www\./, "");
// 只差一个语言前缀(/docs/x → /en-US/docs/x):MDN 对不带前缀的地址按浏览器语言跳转,是引用方有意保留的写法
const stripLocale = (p) => p.replace(/^\/[a-z]{2}(?:-[A-Za-z]{2,4})?(?=\/)/, "");
const cosmetic = (from, to) => {
  try {
    const a = new URL(from);
    const b = new URL(to);
    if (stripWww(a.hostname) !== stripWww(b.hostname)) return false;
    const pa = a.pathname.replace(/\/$/, "");
    const pb = b.pathname.replace(/\/$/, "");
    return pa === pb || (stripLocale(pa) === pa && stripLocale(pb) === pa);
  } catch {
    return false;
  }
};

async function once(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent": HOST_UA[hostOf(url)] ?? UA,
        accept: "text/html,application/xhtml+xml,*/*;q=0.8",
        "accept-language": "en-US,en;q=0.9",
      },
    });
    await res.body?.cancel?.();
    return { status: res.status, finalUrl: res.url || url, retryAfter: res.headers.get("retry-after") };
  } catch (err) {
    return { status: null, finalUrl: null, error: String(err?.name ?? err), cause: String(err?.cause?.code ?? "") };
  } finally {
    clearTimeout(timer);
  }
}

async function probe(url) {
  let r = await once(url);
  if (r.status === 403 || r.status === 429 || r.status === null) {
    // 限流 / WAF 突发拦截 / 瞬时网络错误:退避后重试一次,仍败才下结论
    const wait = Number(r.retryAfter) * 1000;
    await sleep(Number.isFinite(wait) && wait > 0 ? Math.min(Math.max(wait, 1000), 8000) : RETRY_WAIT_MS);
    r = await once(url);
  }
  if (r.status === null) {
    return { state: "unreachable", status: null, finalUrl: null, redirected: false, error: `${r.error}${r.cause ? ` ${r.cause}` : ""}` };
  }
  const redirected = canon(r.finalUrl) !== canon(url) && !cosmetic(url, r.finalUrl);
  let state = "ok";
  if (r.status < 200 || r.status >= 300) {
    state = r.status === 401 || r.status === 403 || r.status === 429 ? "blocked" : "dead";
  }
  return { state, status: r.status, finalUrl: r.finalUrl, redirected: state === "ok" && redirected };
}

const byHost = new Map();
for (const u of urls) {
  const h = hostOf(u);
  if (!byHost.has(h)) byHost.set(h, []);
  byHost.get(h).push(u);
}
const results = {};
let done = 0;
const hosts = [...byHost.keys()].sort((a, b) => byHost.get(b).length - byHost.get(a).length);
let hostCursor = 0;
async function hostWorker() {
  while (hostCursor < hosts.length) {
    const host = hosts[hostCursor];
    hostCursor += 1;
    for (const url of byHost.get(host)) {
      results[url] = await probe(url);
      done += 1;
      process.stderr.write(`\r  … ${done}/${urls.length}`);
      await sleep(HOST_GAP[host] ?? HOST_GAP_MS);
    }
  }
}
const t0 = Date.now();
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, hosts.length) }, hostWorker));
process.stderr.write("\n");

// ---------- 汇总 ----------
const of = (state) => urls.filter((u) => results[u].state === state);
const redirected = of("ok").filter((u) => results[u].redirected);
const entries = new Set([...cited.values()].flat());
const baseline = existsSync(baselinePath) && statSync(baselinePath).size > 0 ? JSON.parse(readFileSync(baselinePath, "utf8")).results ?? {} : {};
const problem = (u) => results[u].state === "dead" || results[u].state === "unreachable" || results[u].redirected;
const fresh = (u) => {
  if (!problem(u)) return false;
  const b = baseline[u];
  return !b || b.state !== results[u].state || (b.finalUrl ?? null) !== (results[u].finalUrl ?? null);
};
const newly = urls.filter(fresh);
const counts = {
  ok: of("ok").length - redirected.length,
  redirected: redirected.length,
  dead: of("dead").length,
  blocked: of("blocked").length,
  unreachable: of("unreachable").length,
  newlyProblematic: newly.length,
};
const line = (u) =>
  ` - [${results[u].state}${results[u].status ? ` ${results[u].status}` : ""}] ${u} → ${results[u].finalUrl ?? results[u].error ?? "?"}  (${cited.get(u).length} 条引用)`;

console.log(
  `check-sources-fresh: ${entries.size} 条条目 · ${urls.length} 个去重来源 · ok ${counts.ok} · redirected ${counts.redirected} · dead ${counts.dead} · blocked ${counts.blocked} · unreachable ${counts.unreachable} · 相对基线新增 ${newly.length} · 墙钟 ${Math.round((Date.now() - t0) / 1000)}s`,
);
for (const u of newly) console.log(line(u));
if (!gate) for (const u of urls.filter(problem)) if (!fresh(u)) console.log(`  (基线内)${line(u)}`);

mkdirSync(outDir, { recursive: true });
const stamp = { generatedAt: new Date().toISOString(), entries: entries.size, sources: urls.length };
writeFileSync(
  reportPath,
  `${JSON.stringify(
    {
      ...stamp,
      summary: counts,
      results: Object.fromEntries(urls.map((u) => [u, { ...results[u], citedBy: cited.get(u) }])),
    },
    null,
    2,
  )}\n`,
);
// 跳转计划:每行「旧<TAB>新<TAB>引用数<TAB>备注」;不要的行在行首加 # 或清空第二列
writeFileSync(
  planPath,
  `# 来源跳转计划 —— 旧地址<TAB>规范地址<TAB>引用条数<TAB>备注(审过后 node scripts/check-sources-fresh.mjs --apply-redirects 本文件)\n${redirected
    .map((u) => [u, results[u].finalUrl, String(cited.get(u).length), ""].join("\t"))
    .join("\n")}\n`,
);
if (updateBaseline) {
  writeFileSync(baselinePath, `${JSON.stringify({ ...stamp, results }, null, 2)}\n`);
  console.log(`基线已更新:${baselinePath}`);
}
console.log(`报告:${reportPath}`);
console.log(`跳转计划:${planPath}(${redirected.length} 行)`);
if (gate && newly.length > 0) {
  console.error(`check-sources-fresh: FAIL — 相对基线新增 ${newly.length} 个失效 / 不可达 / 跳转的来源`);
  process.exit(1);
}
console.log("check-sources-fresh: PASS");
