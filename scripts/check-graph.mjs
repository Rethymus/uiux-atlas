// dist/ 知识图谱交互门禁(做法参照 scripts/check-visual.mjs:依赖仅 devDependencies
// 的 puppeteer-core,浏览器用系统已装 Microsoft Edge 的 headless 模式,不下载任何
// 浏览器二进制;Edge 探测/启动失败时 ATLAS_ALLOW_NO_BROWSER=1 放行 SKIP,同口径)。
//
// 断言 dist/graph/index.html(zh 页)的渐进增强真实成立 —— 期望值全部取自
// dist/registry/graph.json(与页面同源注册表的机器出口,独立于页面脚本):
//   ① 结构:节点 .graph-node[data-id] 数 = graph.json nodes 数;边
//      .graph-edge[data-source] 数 = edges 数;每条边 data-source/data-target、
//      每个节点 data-id/data-title/data-search 在位且边端点都指向真实节点;
//   ② 悬停已知节点(styles/glassmorphism,graph.json 求度数 N):高亮边数
//      (.graph-edge.is-hot)= N、高亮节点数 = 去重邻居数 + 1,读数行
//      (role="status")文本含节点名「毛玻璃」与「N 条关系」;
//   ③ 指针移开:高亮/淡出全部复位(图例条不参与,由 DOM 侧无类名佐证);
//   ④ 键盘聚焦同节点(el.focus()):高亮恢复、读数行更新;失焦复位;
//   ⑤ 筛选框输入 id「styles/glassmorphism」:高亮节点 .is-match 恰 1 枚且为
//      该节点,读数行 =「匹配 1 条」;
//   ⑥ 筛选关键词「glass」:高亮节点数 = 页面 data-search 含该词的节点数
//      (期望自页面数据计算)> 1,读数行播报「匹配 n 条」;
//   ⑦ Esc 清空:输入框清空、匹配复位、读数行回空闲提示。
// 任一不满足 exit 1;全部通过打印 PASS 逐条明细后 exit 0。
//
// 用法:先 pnpm -C uiux-atlas run build,再 node scripts/check-graph.mjs
// (或 pnpm run check:graph;check:all 内置于 check:visual 之前)。
//
// Edge 启动方式沿用 check-visual.mjs 的结论:Windows 的 msedge.exe 是启动器外壳
// (puppeteer.launch() 观察到 ~200ms exit 0 导致握手失败),故自行 spawn Edge
// (--remote-debugging-port=0),轮询 user-data-dir 下 DevToolsActivePort 拿 ws
// 端点后 puppeteer.connect();退出经 CDP Browser.close 并复核端点已关。
//
// 确定性辅助:prefers-reduced-motion:reduce —— 高亮/淡出过渡时长被压到 0.01ms
// (global.css §9 + 图谱段显式 transition:none),断言不需要等动画落定。
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const dist = join(root, "dist");

// base 同 check-visual 口径:从 astro.config.mjs 文本读(单一事实来源,不复制常量)
const CONFIG_BASE =
  (readFileSync(join(root, "astro.config.mjs"), "utf8").match(/\bbase:\s*["']([^"']+)["']/) ?? [])[1] ?? "/";
const BASE = CONFIG_BASE.endsWith("/") ? CONFIG_BASE : `${CONFIG_BASE}/`;

/* 探针节点:styles/glassmorphism(度数 12、zh 名「毛玻璃」——由 graph.json 实取,
   不在本脚本复制常量;graph.json 与页面同源同一构建) */
const PROBE_ID = "styles/glassmorphism";
const PROBE_KEYWORD_UNIQUE = "styles/glassmorphism"; // id 全等串:预期恰命中 1 枚
const PROBE_KEYWORD_BROAD = "glass"; // 宽词:期望值按页面 data-search 实算(> 1)
const SETTLE_MS = 120; // 事件派发后的处理器落定兜底(RM 下过渡已 0.01ms)
const NAV_TIMEOUT_MS = 60_000;

// ── Edge 探测(与 check-visual.mjs 同实现)──
function findEdgeExecutable() {
  const candidates =
    process.platform === "win32"
      ? [
          process.env["ATLAS_EDGE_PATH"],
          join(process.env["ProgramFiles(x86)"] ?? "C:\\Program Files (x86)", "Microsoft\\Edge\\Application\\msedge.exe"),
          join(process.env["ProgramFiles"] ?? "C:\\Program Files", "Microsoft\\Edge\\Application\\msedge.exe"),
          join(process.env["LOCALAPPDATA"] ?? join(process.env.USERPROFILE ?? "", "AppData", "Local"), "Microsoft\\Edge\\Application\\msedge.exe"),
        ]
      : process.platform === "darwin"
        ? [process.env["ATLAS_EDGE_PATH"], "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"]
        : [
            process.env["ATLAS_EDGE_PATH"],
            "/usr/bin/microsoft-edge",
            "/usr/bin/microsoft-edge-stable",
            "/usr/bin/microsoft-edge-beta",
            "/snap/bin/microsoft-edge",
          ];
  for (const p of candidates) {
    if (!p) continue;
    try {
      if (statSync(p).isFile()) return p;
    } catch {
      /* 不存在,试下一个 */
    }
  }
  return null;
}

const NO_BROWSER_GUIDANCE = [
  "check-graph 需要系统安装 Microsoft Edge(不自动下载浏览器)。",
  "  · Windows:安装 https://www.microsoft.com/edge (默认路径即可被自动探测);",
  "  · macOS:brew install --cask microsoft-edge;",
  "  · Linux:见 https://www.microsoft.com/edge/download (apt/rpm 源);",
  "  · 非默认安装路径:设环境变量 ATLAS_EDGE_PATH 指向可执行文件;",
  "  · 无浏览器的 CI/沙盒环境:设 ATLAS_ALLOW_NO_BROWSER=1 → 本门禁 SKIP(exit 0),其余门禁不受影响。",
].join("\n");

// ── 内置静态服务器(node:http;按 base 伺服 dist,防目录穿越;与 check-visual 同实现)──
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
};

function startStaticServer(distDir, base) {
  const server = createServer((req, res) => {
    try {
      let pathname = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
      pathname = pathname.replace(/^\/{2,}/, "/");
      if (pathname === "/") pathname = base;
      if (pathname.startsWith(base)) pathname = pathname.slice(base.length);
      else if (pathname.startsWith("/")) pathname = pathname.slice(1);
      else throw new Error("bad path");
      const filePath = resolve(distDir, pathname);
      if (!filePath.startsWith(resolve(distDir))) throw new Error("traversal");
      let target = existsSync(filePath) && statSync(filePath).isFile() ? filePath : null;
      if (!target) {
        const asIndex = join(filePath, "index.html");
        if (existsSync(asIndex)) target = asIndex;
      }
      if (!target) {
        res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
        res.end("not found");
        return;
      }
      const body = readFileSync(target);
      res.writeHead(200, { "content-type": MIME[extname(target).toLowerCase()] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
      res.end("bad request");
    }
  });
  return new Promise((ok) => {
    server.listen(0, "127.0.0.1", () => ok({ server, port: server.address().port }));
  });
}

// ── Edge 启动(spawn + DevToolsActivePort + connect;结论溯源见 check-visual.mjs 头注)──
async function launchEdge(edgePath) {
  const profileDir = mkdtempSync(join(tmpdir(), "uiux-atlas-graph-"));
  const args = [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profileDir}`,
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-networking",
    "--disable-component-update",
  ];
  const child = spawn(edgePath, args, { stdio: "ignore", windowsHide: true });
  child.unref();
  const wsDeadline = Date.now() + 30_000;
  while (Date.now() < wsDeadline) {
    try {
      const content = readFileSync(join(profileDir, "DevToolsActivePort"), "utf8");
      const [portLine, browserPath] = content.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      if (portLine && browserPath) {
        const browserWSEndpoint = `ws://127.0.0.1:${portLine}${browserPath}`;
        try {
          const browser = await puppeteer.connect({ browserWSEndpoint, defaultViewport: null });
          return { browser, profileDir, browserWSEndpoint };
        } catch {
          /* 端点就绪但握手未通,继续轮询直至超时 */
        }
      }
    } catch {
      /* DevToolsActivePort 未生成,继续轮询 */
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  rmProfileDir(profileDir);
  throw new Error("等待 Edge DevTools 端点超时(30s)— DevToolsActivePort 未生成");
}

/**
 * 临时 profile 清理(尽力而为):Windows 下 Edge 进程退出后可能短暂仍持有
 * 缓存文件(EBUSY/EPERM),rmSync 的 force 只忽略 ENOENT——这里对可重试错误
 * 有界重试(共 ~5s),仍失败则放弃清理;残留的临时目录不是断言失败,
 * 不得让清理把已 PASS 的门禁裁决改成崩溃(exit 1)。
 */
function rmProfileDir(profileDir) {
  const deadline = Date.now() + 5_000;
  for (;;) {
    try {
      rmSync(profileDir, { recursive: true, force: true });
      return;
    } catch (err) {
      const retryable = err?.code === "EBUSY" || err?.code === "EPERM";
      if (!retryable || Date.now() >= deadline) return;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250);
    }
  }
}

async function closeEdge(browser, profileDir, endpointPort) {
  try {
    await browser.close();
  } catch {
    /* 已退出 */
  }
  const checkDeadline = Date.now() + 5_000;
  while (Date.now() < checkDeadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${endpointPort}/json/version`);
      await res.body?.cancel?.();
      await new Promise((r) => setTimeout(r, 200));
    } catch {
      rmProfileDir(profileDir);
      return;
    }
  }
  console.error(`check-graph:WARN — Edge 调试端口 ${endpointPort} 关闭后仍可达,headless 进程可能残留`);
}

// ── 断言器(失败即 throw,由主流程统一收尾)──
let passed = 0;
async function assertEq(label, actual, expected) {
  if (actual !== expected) throw new Error(`断言失败:${label} = ${actual},期望 ${expected}`);
  passed += 1;
  console.log(`  [PASS] ${label} = ${actual}`);
}
async function assertTrue(label, ok, detail = "") {
  if (!ok) throw new Error(`断言失败:${label}${detail ? `(${detail})` : ""}`);
  passed += 1;
  console.log(`  [PASS] ${label}`);
}
const settle = () => new Promise((r) => setTimeout(r, SETTLE_MS));

// ── 主流程 ──
if (!existsSync(dist)) {
  console.error(`dist missing: ${dist} — run "pnpm -C uiux-atlas run build" first`);
  process.exit(1);
}

/* 期望值源:dist/registry/graph.json(同一注册表构建期出口,独立于页面脚本) */
let graphJson;
try {
  graphJson = JSON.parse(readFileSync(join(dist, "registry", "graph.json"), "utf8"));
} catch (err) {
  console.error(`check-graph:FAIL — dist/registry/graph.json 不可解析:${err?.message ?? err}`);
  process.exit(1);
}
const probe = graphJson.nodes?.find((n) => n?.id === PROBE_ID);
if (!probe) {
  console.error(`check-graph:FAIL — graph.json 无探针节点 ${PROBE_ID}`);
  process.exit(1);
}
const probeEdges = (graphJson.edges ?? []).filter((e) => e?.source === PROBE_ID || e?.target === PROBE_ID);
const probeDegree = probeEdges.length;
const probeNeighbors = new Set(probeEdges.map((e) => (e.source === PROBE_ID ? e.target : e.source))).size;
const probeTitle = probe.titleZh ?? PROBE_ID;
if (probeDegree === 0 || probeNeighbors === 0) {
  console.error(`check-graph:FAIL — 探针节点 ${PROBE_ID} 在 graph.json 中度数为 0,断言无意义`);
  process.exit(1);
}

const edge = findEdgeExecutable();
if (!edge) {
  if (process.env.ATLAS_ALLOW_NO_BROWSER === "1") {
    console.log("check-graph:SKIP — 未探测到 Microsoft Edge(ATLAS_ALLOW_NO_BROWSER=1,按约定放行)");
    process.exit(0);
  }
  console.error("check-graph:FAIL — 未探测到 Microsoft Edge\n" + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

const serverHandle = await startStaticServer(dist, BASE);
const { server, port } = serverHandle;
const origin = `http://127.0.0.1:${port}`;
const pageUrl = `${origin}${BASE}graph/`;

let browser;
let profileDir;
let debugPort;
let browserWSEndpoint;
try {
  ({ browser, profileDir, browserWSEndpoint } = await launchEdge(edge));
  debugPort = new URL(browserWSEndpoint).port;
} catch (err) {
  server.close();
  if (process.env.ATLAS_ALLOW_NO_BROWSER === "1") {
    console.log(`check-graph:SKIP — Edge 启动失败(ATLAS_ALLOW_NO_BROWSER=1,按约定放行):${err?.message ?? err}`);
    process.exit(0);
  }
  console.error(`check-graph:FAIL — Edge 启动失败:${err?.message ?? err}\n` + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

console.log(`check-graph:Edge = ${edge}`);
console.log(`check-graph:加载 ${pageUrl}(期望值源 = dist/registry/graph.json)`);
console.log(`check-graph:探针 ${PROBE_ID}「${probeTitle}」度数 = ${probeDegree}(去重邻居 ${probeNeighbors})`);

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);

try {
  const mainRes = await page.goto(pageUrl, { waitUntil: "networkidle0", timeout: NAV_TIMEOUT_MS });
  if (!mainRes || mainRes.status() !== 200) {
    throw new Error(`主文档 HTTP ${mainRes ? mainRes.status() : "无响应"}(期望 200):${pageUrl}`);
  }
  await page.evaluate(() => document.fonts.ready);

  /* ① 结构:节点/边数量与 data-* 完整性(需求 1) */
  const dom = await page.evaluate(() => {
    const svg = document.querySelector(".graph-svg[data-graph]");
    const nodes = Array.from(document.querySelectorAll(".graph-node[data-id]"));
    const edges = Array.from(document.querySelectorAll(".graph-edge[data-source]"));
    return {
      hasSvg: Boolean(svg),
      nodeCount: nodes.length,
      edgeCount: edges.length,
      nodeIds: nodes.map((n) => n.getAttribute("data-id")),
      edgePairs: edges.map((e) => [e.getAttribute("data-source") ?? "", e.getAttribute("data-target") ?? ""]),
      edgesMissingTarget: edges.filter((e) => !e.getAttribute("data-target")).length,
      nodesMissingTitle: nodes.filter((n) => !n.getAttribute("data-title")).length,
      nodesMissingSearch: nodes.filter((n) => !n.getAttribute("data-search")).length,
      statusText: document.querySelector("[data-graph-status]")?.textContent ?? "",
      filterInput: Boolean(document.querySelector("[data-graph-filter]")),
      filterLabelFor: document.querySelector(".graph-filter-label")?.getAttribute("for") ?? "",
      filterInputId: document.querySelector("[data-graph-filter]")?.getAttribute("id") ?? "",
    };
  });
  await assertTrue("graph svg 带 data-graph 挂载标记", dom.hasSvg);
  await assertEq("节点数(.graph-node[data-id])", dom.nodeCount, graphJson.nodes.length);
  await assertEq("边数(.graph-edge[data-source])", dom.edgeCount, graphJson.edges.length);
  await assertEq("边缺 data-target 数", dom.edgesMissingTarget, 0);
  await assertEq("节点缺 data-title 数", dom.nodesMissingTitle, 0);
  await assertEq("节点缺 data-search 数", dom.nodesMissingSearch, 0);
  await assertTrue("边端点全部指向真实节点 data-id", dom.edgePairs.every(([s, t]) => dom.nodeIds.includes(s) && dom.nodeIds.includes(t)));
  await assertTrue("筛选框在位", dom.filterInput);
  await assertTrue("筛选框 label for ↔ input id 关联", dom.filterLabelFor !== "" && dom.filterLabelFor === dom.filterInputId);
  await assertTrue("图下读数行 role=status 在位且空闲有文案", dom.statusText.trim().length > 0);

  const nodeSel = `.graph-node[data-id="${PROBE_ID}"]`;
  const hotState = () =>
    page.evaluate(() => ({
      hotEdges: document.querySelectorAll(".graph-edge.is-hot").length,
      hotNodes: document.querySelectorAll(".graph-node.is-hot").length,
      dimEdges: document.querySelectorAll(".graph-edge.is-dim").length,
      dimNodes: document.querySelectorAll(".graph-node.is-dim").length,
      inspecting: document.querySelector(".graph-svg")?.classList.contains("is-inspecting") ?? false,
      filtering: document.querySelector(".graph-svg")?.classList.contains("is-filtering") ?? false,
      status: document.querySelector("[data-graph-status]")?.textContent ?? "",
    }));

  /* ② 悬停探针节点:高亮边数 = 度数;高亮节点 = 去重邻居 + 自身;读数行含节点名 */
  const probeEl = await page.$(nodeSel);
  if (!probeEl) throw new Error(`页面内未找到探针节点 ${nodeSel}`);
  await probeEl.hover();
  await settle();
  let st = await hotState();
  await assertEq("悬停后高亮边数 = graph.json 度数", st.hotEdges, probeDegree);
  await assertEq("悬停后高亮节点数 = 去重邻居 + 1", st.hotNodes, probeNeighbors + 1);
  await assertTrue("悬停后其余节点淡出(.is-dim)", st.dimNodes === dom.nodeCount - (probeNeighbors + 1) && st.dimNodes > 0);
  await assertTrue("悬停后其余边淡出(.is-dim)", st.dimEdges === dom.edgeCount - probeDegree && st.dimEdges > 0);
  await assertTrue("读数行含节点名「" + probeTitle + "」", st.status.includes(probeTitle), `实际:${JSON.stringify(st.status)}`);
  await assertTrue(`读数行含「${probeDegree} 条关系」`, st.status.includes(`${probeDegree} 条关系`), `实际:${JSON.stringify(st.status)}`);
  await assertTrue("读数行含边类型词(如「搭配」)", st.status.includes("搭配"), `实际:${JSON.stringify(st.status)}`);
  await assertTrue("图例条不受检视影响(无高亮类)", await page.evaluate(() => !document.querySelector(".graph-legend")?.classList.contains("is-hot") && !document.querySelector(".graph-legend")?.classList.contains("is-dim")));

  /* ③ 指针移开:全部复位 */
  await page.mouse.move(5, 5);
  await settle();
  st = await hotState();
  await assertEq("移开后高亮边数归零", st.hotEdges, 0);
  await assertEq("移开后淡出节点归零", st.dimNodes, 0);
  await assertTrue("移开后读数行回空闲提示", st.status.includes("悬停") && !st.status.includes(probeTitle));

  /* ④ 键盘聚焦同节点(SVG <a> 原生可聚焦):高亮恢复、失焦复位 */
  await page.evaluate((sel) => document.querySelector(sel)?.focus(), nodeSel);
  await settle();
  st = await hotState();
  await assertEq("键盘聚焦后高亮边数 = 度数", st.hotEdges, probeDegree);
  await assertEq("键盘聚焦后高亮节点数 = 去重邻居 + 1", st.hotNodes, probeNeighbors + 1);
  await assertTrue("键盘聚焦后读数行含节点名", st.status.includes(probeTitle), `实际:${JSON.stringify(st.status)}`);
  await page.evaluate((sel) => document.querySelector(sel)?.blur(), nodeSel);
  await settle();
  st = await hotState();
  await assertEq("失焦后高亮边数归零", st.hotEdges, 0);

  /* ⑤ 筛选框:输入 id 全串 → 恰 1 枚命中 */
  await page.type('[data-graph-filter]', PROBE_KEYWORD_UNIQUE, { delay: 8 });
  await settle();
  const matchState = await page.evaluate(() => ({
    matches: document.querySelectorAll(".graph-node.is-match").length,
    dimNodes: document.querySelectorAll(".graph-node.is-dim").length,
    matchId: document.querySelector(".graph-node.is-match")?.getAttribute("data-id") ?? "",
    filtering: document.querySelector(".graph-svg")?.classList.contains("is-filtering") ?? false,
    status: document.querySelector("[data-graph-status]")?.textContent ?? "",
    value: document.querySelector("[data-graph-filter]")?.value ?? "",
  }));
  await assertEq("筛选态 is-match 数 = 1", matchState.matches, 1);
  await assertTrue("命中的是探针节点", matchState.matchId === PROBE_ID, `实际:${matchState.matchId}`);
  await assertTrue("筛选态其余节点淡出", matchState.dimNodes === dom.nodeCount - 1);
  await assertTrue("读数行播报「匹配 1 条」", matchState.status.includes("匹配 1 条"), `实际:${JSON.stringify(matchState.status)}`);
  await assertTrue("输入值保持", matchState.value === PROBE_KEYWORD_UNIQUE);

  /* ⑥ 筛选宽词「glass」:期望值按页面 data-search 实算(独立于高亮路径) */
  await page.evaluate(() => {
    const input = document.querySelector("[data-graph-filter]");
    input.value = "";
    input.focus();
  });
  await page.type('[data-graph-filter]', PROBE_KEYWORD_BROAD, { delay: 8 });
  await settle();
  const broad = await page.evaluate((kw) => {
    const expected = Array.from(document.querySelectorAll(".graph-node[data-id]")).filter((n) =>
      (n.getAttribute("data-search") ?? "").includes(kw),
    ).length;
    return {
      expected,
      matches: document.querySelectorAll(".graph-node.is-match").length,
      status: document.querySelector("[data-graph-status]")?.textContent ?? "",
    };
  }, PROBE_KEYWORD_BROAD);
  await assertTrue("宽词期望值 > 1(断言有区分度)", broad.expected > 1, `实算 ${broad.expected}`);
  await assertEq(`筛选「${PROBE_KEYWORD_BROAD}」高亮节点数 = data-search 实算期望`, broad.matches, broad.expected);
  await assertTrue(`读数行播报「匹配 ${broad.expected} 条」`, broad.status.includes(`匹配 ${broad.expected} 条`), `实际:${JSON.stringify(broad.status)}`);

  /* ⑦ Esc 清空:输入清空、匹配复位、读数行回空闲 */
  await page.keyboard.press("Escape");
  await settle();
  const esc = await page.evaluate(() => ({
    value: document.querySelector("[data-graph-filter]")?.value ?? "",
    matches: document.querySelectorAll(".graph-node.is-match").length,
    dimNodes: document.querySelectorAll(".graph-node.is-dim").length,
    filtering: document.querySelector(".graph-svg")?.classList.contains("is-filtering") ?? false,
    status: document.querySelector("[data-graph-status]")?.textContent ?? "",
  }));
  await assertEq("Esc 后输入值清空", esc.value, "");
  await assertEq("Esc 后匹配节点归零", esc.matches, 0);
  await assertEq("Esc 后淡出节点归零", esc.dimNodes, 0);
  await assertTrue("Esc 后读数行回空闲提示", esc.status.includes("悬停") && !esc.status.includes("匹配"), `实际:${JSON.stringify(esc.status)}`);

  console.log(`check-graph:PASS — ${passed} 项断言全部通过`);
  await page.close();
  await closeEdge(browser, profileDir, debugPort);
  server.close();
  process.exit(0);
} catch (err) {
  console.error(`check-graph:FAIL — ${err?.message ?? err}`);
  try {
    await page.close();
  } catch {
    /* ignore */
  }
  await closeEdge(browser, profileDir, debugPort);
  server.close();
  process.exit(1);
}
