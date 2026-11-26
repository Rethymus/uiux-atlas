// 线上全量可达性巡检(sitemap 驱动):GET <base>sitemap.xml 解析全部 <loc>,去除尾斜杠差异后去重,
// 以并发 12、单条超时 10s、失败重试 2 次(共 3 次尝试)逐条 GET:
//   · 页面类地址断言 HTTP 200 且 HTML 非空;资源类(.jpg/.md/.txt)只断言 200;
//   · 中文条目页(路径形如 /{分类}/{条目}/)额外断言含「复制复刻 Prompt」逐字文案,
//     en 条目页(/en/{分类}/{条目}/)含「Copy replication prompt」逐字文案;
//   · 重试后转 200 的间歇 404 记为「传播延迟」(CDN 分发滞后),不判失败;
// 逐条打印明细与汇总,任一失败 exit 1。
//
// 用法:
//   node scripts/check-live.mjs                            # 巡检线上(默认 base 见 DEFAULT_BASE)
//   node scripts/check-live.mjs --base https://<host>/<path>/
//   node scripts/check-live.mjs --dist <目录>               # 干跑:读 <目录>/sitemap.xml 映射到本地文件,不联网(脚本自检)
//
// 零依赖:仅 node 内建(global fetch / AbortController / node:fs / node:path / node:url)。
// 安全约束(Mimosa):仅允许 https;发请求前校验 host,拒绝 localhost、环回、私有与保留地址;
// sitemap XML 解析前置 DOCTYPE/ENTITY 拒绝(防 XXE),纯文本正则取 <loc>,不启用外部实体。
import { readFileSync } from "node:fs";
import { join, isAbsolute, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_BASE = "https://rethymus.github.io/uiux-atlas/";
const SITEMAP_NAME = "sitemap.xml";
const CONCURRENCY = 12;
const TIMEOUT_MS = 10_000;
const RETRIES = 2; // 失败后再试 2 次(共 3 次尝试)
const RESOURCE_EXTS = [".jpg", ".md", ".txt"]; // 资源类:只断言 200,不断言内容非空
const MARKER_ZH = "复制复刻 Prompt"; // zh 条目页逐字文案(与 PromptExport / verify-dist 同一字符串)
const MARKER_EN = "Copy replication prompt"; // en 条目页逐字文案
const UA = "uiux-atlas-check-live/1.0 (+https://rethymus.github.io/uiux-atlas)";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, "..");

// ── 参数解析 ──
function parseArgs(argv) {
  const args = { base: DEFAULT_BASE, dist: null };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--base") args.base = argv[++i] ?? "";
    else if (a.startsWith("--base=")) args.base = a.slice("--base=".length);
    else if (a === "--dist") args.dist = argv[++i] ?? "";
    else if (a.startsWith("--dist=")) args.dist = a.slice("--dist=".length);
    else {
      console.error(`未知参数:${a}(支持 --base <url> / --dist <目录>)`);
      process.exitCode = 1;
      process.exit(1);
    }
  }
  return args;
}

// ── 目标地址安全校验(发请求前逐条执行)──
// 仅 https;无凭据段;仅默认端口(443);host 非 localhost/环回/私有/保留地址。
function isPrivateIPv4(o) {
  const [a, b] = o;
  if (a === 0 || a === 10 || a === 127) return true; // 未指定 / 私有 / 环回
  if (a === 169 && b === 254) return true; // 链路本地
  if (a === 172 && b >= 16 && b <= 31) return true; // 私有
  if (a === 192 && (b === 168 || b === 0 || b === 2)) return true; // 私有 / 保留(TRFC / 文档段)
  if (a === 198 && (b === 18 || b === 19 || b === 51)) return true; // 基准测试 / 文档段
  if (a === 203 && b === 0) return true; // 文档段
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 共享地址
  if (a >= 224) return true; // 组播(224/4)与保留(240/4、255.255.255.255)
  return false;
}

function isForbiddenHost(hostname) {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, ""); // IPv6 字面量去方括号
  if (h === "") return true;
  if (h === "localhost" || h.endsWith(".localhost")) return true;
  if (h.endsWith(".local") || h.endsWith(".internal")) return true;
  const v4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) {
    const o = v4.slice(1).map(Number);
    if (o.some((n) => n > 255)) return true;
    return isPrivateIPv4(o);
  }
  if (h.includes(":")) {
    // IPv6 字面量
    if (h === "::" || h === "::1") return true; // 未指定 / 环回
    const v4map = h.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i);
    if (v4map) return isPrivateIPv4(v4map[1].split(".").map(Number)); // v4 映射地址
    const first = h.split(":")[0];
    if (/^f[cd]/.test(first)) return true; // fc00::/7 唯一本地
    if (/^fe[89ab]/.test(first)) return true; // fe80::/10 链路本地
    if (/^ff/.test(first)) return true; // ff00::/8 组播
    if (/^2001:db8/i.test(h)) return true; // 文档段
    return false;
  }
  return false;
}

function assertSafeUrl(raw, label) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    throw new Error(`${label} 无法解析为 URL:${raw}`);
  }
  if (u.protocol !== "https:") throw new Error(`${label} 仅允许 https,收到 ${u.protocol}(地址:${raw})`);
  if (u.username || u.password) throw new Error(`${label} 不允许携带凭据段:${raw}`);
  if (u.port && u.port !== "443") throw new Error(`${label} 仅允许默认端口(443):${raw}`);
  if (isForbiddenHost(u.hostname)) throw new Error(`${label} 指向 localhost/环回/私有/保留地址,已拒绝:${raw}`);
  return u;
}

// ── sitemap 解析(不安全结构前置拒绝 + 纯文本正则取 <loc>)──
function decodeXmlEntities(s) {
  return s
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&"); // &amp; 最后还原,避免二次解码
}

function parseSitemap(xml, label) {
  if (/<!\s*(DOCTYPE|ENTITY)/i.test(xml)) {
    throw new Error(`${label} 含 DOCTYPE/ENTITY 声明,拒绝解析(XXE 防护)`);
  }
  const locs = [];
  for (const m of xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)) locs.push(decodeXmlEntities(m[1].trim()));
  if (locs.length === 0) throw new Error(`${label} 未解析到任何 <loc>`);
  return locs;
}

// ── loc 清单整理:安全校验 → base 子路径归属 → 尾斜杠差异去重 ──
function collectTargets(rawLocs, baseDir) {
  const targets = [];
  const seen = new Set(); // 去重键 = host + 去尾斜杠 path + query
  for (const raw of rawLocs) {
    let u;
    try {
      u = assertSafeUrl(raw, "sitemap loc");
    } catch (e) {
      targets.push({ url: raw, kind: "invalid", reason: e.message });
      continue;
    }
    if (!u.pathname.startsWith(baseDir)) {
      targets.push({ url: raw, kind: "invalid", reason: `loc 不在站点 base 子路径 ${baseDir} 下` });
      continue;
    }
    const key = `${u.host}${u.pathname.replace(/\/+$/, "")}${u.search}`;
    if (seen.has(key)) continue; // 尾斜杠差异去重
    seen.add(key);
    const ext = u.pathname.slice(u.pathname.lastIndexOf(".")).toLowerCase();
    const lastSeg = u.pathname.endsWith("/") ? "" : u.pathname.slice(u.pathname.lastIndexOf("/") + 1);
    const isResource = !u.pathname.endsWith("/") && RESOURCE_EXTS.some((e) => lastSeg.toLowerCase().endsWith(e));
    targets.push({
      url: u.href,
      kind: isResource ? "resource" : "page",
      ext: isResource ? ext : "",
      rel: u.pathname.slice(baseDir.length), // base 子路径下的相对路径(dist 干跑映射本地文件用)
    });
  }
  return targets;
}

// 条目页判定(不含分类/首页等聚合页):zh = 路径两级({分类}/{条目}),en = 三级(en/{分类}/{条目})。
// 新增分类自动纳入,无需在此维护清单。
// 路径层豁免(V8):/paths/(学习路径列表)与 /paths/{id}/(路径详情)不是条目页——
// 详情页本体是「有序步骤 + 自测清单」视图,无「复制复刻 Prompt」按钮(与 recipes 详情页
// 携带同款按钮的情形不同),若按两级/三级启发式套条目断言会误报;按普通页面(200 + 非空)巡检。
function entryMarkerFor(rel) {
  const segs = rel.split("/").filter(Boolean);
  // zh 条目 = 两级且首段非 en;en 分类/资源/趋势页(en/{x}/ 两级)不是条目页
  if (segs[0] === "paths" || (segs[0] === "en" && segs[1] === "paths")) return null;
  if (segs.length === 2 && segs[0] !== "en") return { lang: "zh", marker: MARKER_ZH };
  if (segs.length === 3 && segs[0] === "en") return { lang: "en", marker: MARKER_EN };
  return null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── 单地址 GET:单条超时 10s(AbortController),失败重试 2 次(网络错误 / 超时 / 非 200)──
async function fetchWithRetry(url, attempts = 1 + RETRIES) {
  const history = [];
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const started = Date.now();
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, { signal: ac.signal, redirect: "follow", headers: { "user-agent": UA } });
      const ms = Date.now() - started;
      const finalHost = new URL(res.url).hostname;
      if (finalHost.toLowerCase() !== new URL(url).hostname.toLowerCase()) {
        history.push({ attempt, ms, kind: "redirect", detail: `重定向跨域 → ${res.url}` });
        if (attempt < attempts) {
          await sleep(500 * attempt);
          continue;
        }
      } else if (res.status === 200) {
        const bytes = await res.arrayBuffer();
        return {
          ok: true,
          status: res.status,
          ms,
          bytes: bytes.byteLength,
          text: Buffer.from(bytes).toString("utf8"),
          history,
          attempt,
        };
      } else {
        // 消费掉响应体,连接可复用
        await res.arrayBuffer().catch(() => {});
        history.push({ attempt, ms, kind: "http", detail: `HTTP ${res.status}` });
        if (attempt < attempts) await sleep(500 * attempt);
      }
    } catch (e) {
      const ms = Date.now() - started;
      const detail = ac.signal.aborted ? `超时(>${TIMEOUT_MS}ms)` : `网络错误:${e?.cause?.code ?? e?.message ?? e}`;
      history.push({ attempt, ms, kind: "network", detail });
      if (attempt < attempts) await sleep(500 * attempt);
    } finally {
      clearTimeout(timer);
    }
  }
  const last = history[history.length - 1] ?? { kind: "unknown", detail: "未知失败" };
  return { ok: false, ms: history.reduce((s, h) => s + h.ms, 0), history, reason: last.detail };
}

// ── 并发池(并发 12,按完成顺序回调)──
async function runPool(items, worker, concurrency) {
  let next = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (next < items.length) {
      const idx = next;
      next += 1;
      await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
}

// ── 主流程 ──
async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (process.exitCode === 1) return;
  const distMode = args.dist != null && args.dist !== "";
  const distDir = distMode ? (isAbsolute(args.dist) ? resolve(args.dist) : resolve(process.cwd(), args.dist)) : null;

  // base 归一:补尾斜杠(base 既作 sitemap 前缀也作 loc 归属判定)
  const base = args.base.endsWith("/") ? args.base : `${args.base}/`;
  const baseDir = new URL(base).pathname; // 如 /uiux-atlas/

  console.log("check-live:线上全量可达性巡检(sitemap 驱动)");
  if (distMode) console.log(`模式:干跑(--dist ${distDir},不联网)`);
  console.log(`站点 base:${base}`);

  const startedAt = Date.now();
  const counters = { total: 0, passed: 0, failed: 0, propagation: 0, recovered: 0 };
  const failures = [];

  // 1) 取 sitemap(线上 GET / 干跑读本地文件),同一套安全校验与解析
  let rawLocs;
  if (distMode) {
    const p = join(distDir, SITEMAP_NAME);
    let xml;
    try {
      xml = readFileSync(p, "utf8");
    } catch {
      console.error(`✗ sitemap 读取失败:${p}(先 pnpm run build 产出 dist/,再干跑)`);
      process.exitCode = 1;
      return;
    }
    rawLocs = parseSitemap(xml, p);
    console.log(`sitemap:${p} → ${rawLocs.length} 条 loc`);
  } else {
    const sitemapUrl = `${base}${SITEMAP_NAME}`;
    assertSafeUrl(sitemapUrl, "sitemap 地址");
    console.log(`sitemap:${sitemapUrl}`);
    const sm = await fetchWithRetry(sitemapUrl);
    if (!sm.ok) {
      console.error(`✗ sitemap 获取失败:${sm.reason}(尝试 ${sm.history.length} 次)`);
      process.exitCode = 1;
      return;
    }
    if (sm.bytes === 0) {
      console.error("✗ sitemap 响应为空");
      process.exitCode = 1;
      return;
    }
    rawLocs = parseSitemap(sm.text, sitemapUrl);
    console.log(`sitemap:HTTP ${sm.status} ${sm.bytes}B ${sm.ms}ms → ${rawLocs.length} 条 loc`);
  }

  const targets = collectTargets(rawLocs, baseDir);
  const invalid = targets.filter((t) => t.kind === "invalid");
  const fetchable = targets.filter((t) => t.kind !== "invalid");
  for (const t of invalid) failures.push(`${t.url} — ${t.reason}`);
  console.log(`去重后待巡检:${fetchable.length} 条(并发 ${CONCURRENCY} · 单条超时 ${TIMEOUT_MS}ms · 失败重试 ${RETRIES} 次;资源类 ${RESOURCE_EXTS.join("/")} 只断言 200)`);

  // 2) 逐条巡检
  counters.total = fetchable.length;
  const print = (line) => console.log(line);
  await runPool(
    fetchable,
    async (t, idx) => {
      const tag = `[${String(idx + 1).padStart(String(fetchable.length).length)}/${fetchable.length}]`;
      if (distMode) {
        // 干跑:loc 映射本地文件(<dist>/<rel>;/ → index.html;x/ → x/index.html)
        const rel = t.rel === "" ? "index.html" : t.rel.endsWith("/") ? `${t.rel}index.html` : t.rel;
        const p = join(distDir, rel);
        let text;
        try {
          text = readFileSync(p, "utf8");
        } catch {
          counters.failed += 1;
          failures.push(`${t.url} — dist 缺文件:${rel}`);
          print(`${tag} ✗ ${t.url} — dist 缺文件:${rel}`);
          return;
        }
        const marker = entryMarkerFor(t.rel);
        if (t.kind === "page" && text.trim().length === 0) {
          counters.failed += 1;
          failures.push(`${t.url} — HTML 为空(${rel})`);
          print(`${tag} ✗ ${t.url} — HTML 为空(${rel})`);
          return;
        }
        if (marker && !text.includes(marker.marker)) {
          counters.failed += 1;
          failures.push(`${t.url} — ${marker.lang} 条目页缺少逐字文案「${marker.marker}」`);
          print(`${tag} ✗ ${t.url} — ${marker.lang} 条目页缺少逐字文案「${marker.marker}」`);
          return;
        }
        counters.passed += 1;
        print(`${tag} ✓ ${t.url} [${t.kind === "resource" ? "资源" : "页面"}${marker ? `·${marker.lang}条目·文案✓` : ""}]`);
        return;
      }
      // 线上:GET + 断言
      const r = await fetchWithRetry(t.url);
      if (!r.ok) {
        counters.failed += 1;
        const is404 = r.reason === "HTTP 404";
        failures.push(`${t.url} — ${r.reason}(尝试 ${r.history.length} 次仍失败${is404 ? ";疑似部署缺失或站点 bug" : ""})`);
        print(`${tag} ✗ ${t.url} — ${r.reason}(尝试 ${r.history.length} 次)`);
        return;
      }
      // 重试后转 200:404 记「传播延迟」;其余(网络/超时/5xx)记「重试后恢复」——均不判失败
      if (r.history.length > 0) {
        const had404 = r.history.some((h) => h.kind === "http" && h.detail === "HTTP 404");
        if (had404) {
          counters.propagation += 1;
          print(`${tag} ⚠ ${t.url} — 传播延迟:前次 HTTP 404,重试后 200(CDN 分发滞后,不判失败)`);
        } else {
          counters.recovered += 1;
          print(`${tag} ⚠ ${t.url} — 重试后恢复:前次失败(${r.history.map((h) => h.detail).join("; ")})`);
        }
      }
      const marker = entryMarkerFor(t.rel);
      if (t.kind === "page" && r.bytes === 0) {
        counters.failed += 1;
        failures.push(`${t.url} — HTTP 200 但 HTML 为空`);
        print(`${tag} ✗ ${t.url} — HTTP 200 但 HTML 为空`);
        return;
      }
      if (marker && !r.text.includes(marker.marker)) {
        counters.failed += 1;
        failures.push(`${t.url} — ${marker.lang} 条目页缺少逐字文案「${marker.marker}」`);
        print(`${tag} ✗ ${t.url} — ${marker.lang} 条目页缺少逐字文案「${marker.marker}」`);
        return;
      }
      counters.passed += 1;
      print(`${tag} ✓ ${r.status} ${r.ms}ms ${r.bytes}B ${t.url} [${t.kind === "resource" ? "资源" : "页面"}${marker ? `·${marker.lang}条目·文案✓` : ""}]`);
    },
    CONCURRENCY,
  );

  // 3) 汇总与退出码(失败 > 0 或 sitemap 数据本身有问题 → exit 1;传播延迟不判失败)
  const durationMs = Date.now() - startedAt;
  counters.total += invalid.length;
  counters.failed += invalid.length;
  console.log(`\n汇总:共 ${counters.total} · 通过 ${counters.passed} · 失败 ${counters.failed} · 传播延迟 ${counters.propagation} · 重试后恢复 ${counters.recovered} · 耗时 ${(durationMs / 1000).toFixed(1)}s`);
  console.log(JSON.stringify({ total: counters.total, passed: counters.passed, failed: counters.failed, propagationDelays: counters.propagation, recoveredOnRetry: counters.recovered, durationMs }));
  if (counters.failed > 0) {
    console.error(`\n=== ${counters.failed} 个地址巡检失败 ===`);
    for (const f of failures) console.error(" -", f);
    console.error("check-live: FAIL");
    process.exitCode = 1;
    return;
  }
  console.log("check-live: PASS");
}

main().catch((e) => {
  console.error(`✗ 巡检中止:${e?.message ?? e}`);
  process.exitCode = 1;
});
