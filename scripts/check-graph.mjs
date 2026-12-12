// dist/ 知识图谱交互门禁(L2 试点已迁移 lib/gate-kit.mjs:Edge 探测/启动/关闭、
// dist 伺服、开页/导航配方、断言收尾与 exit code 全由引擎承担;做法参照
// scripts/check-visual.mjs——依赖仅 devDependencies 的 puppeteer-core,浏览器用
// 系统已装 Microsoft Edge 的 headless 模式,不下载任何浏览器二进制;Edge 探测/
// 启动失败时 ATLAS_ALLOW_NO_BROWSER=1 放行 SKIP,同口径)。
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
// 确定性辅助:prefers-reduced-motion:reduce —— 高亮/淡出过渡时长被压到 0.01ms
// (global.css §9 + 图谱段显式 transition:none),断言不需要等动画落定
// (页面以 reduce 仿真打开;导航配方 networkidle0 + 200 守卫 + fonts.ready,
// 不做 800ms 沉降 —— 与原实现一致,事件后统一等 120ms 落定)。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

/* 探针节点:styles/glassmorphism(度数 12、zh 名「毛玻璃」——由 graph.json 实取,
   不在本脚本复制常量;graph.json 与页面同源同一构建) */
const PROBE_ID = "styles/glassmorphism";
const PROBE_KEYWORD_UNIQUE = "styles/glassmorphism"; // id 全等串:预期恰命中 1 枚
const PROBE_KEYWORD_BROAD = "glass"; // 宽词:期望值按页面 data-search 实算(> 1)
const SETTLE_MS = 120; // 事件派发后的处理器落定兜底(RM 下过渡已 0.01ms)

const gate = defineGate({
  name: "check-graph",
  url: import.meta.url,
  needs: { dist: true, server: true, edge: true },
  skipWithoutBrowser: true,
  /* 期望值源:dist/registry/graph.json(同一注册表构建期出口,独立于页面脚本)。
     在起浏览器之前核对(与原实现顺序一致);失败即 FAIL 由引擎统一收尾 */
  async preflight(ctx) {
    let graphJson;
    try {
      graphJson = JSON.parse(readFileSync(join(ctx.dist, "registry", "graph.json"), "utf8"));
    } catch (err) {
      ctx.fail(`dist/registry/graph.json 不可解析:${err?.message ?? err}`);
    }
    const probe = graphJson.nodes?.find((n) => n?.id === PROBE_ID);
    if (!probe) ctx.fail(`graph.json 无探针节点 ${PROBE_ID}`);
    const probeEdges = (graphJson.edges ?? []).filter((e) => e?.source === PROBE_ID || e?.target === PROBE_ID);
    const probeDegree = probeEdges.length;
    const probeNeighbors = new Set(probeEdges.map((e) => (e.source === PROBE_ID ? e.target : e.source))).size;
    const probeTitle = probe.titleZh ?? PROBE_ID;
    if (probeDegree === 0 || probeNeighbors === 0) {
      ctx.fail(`探针节点 ${PROBE_ID} 在 graph.json 中度数为 0,断言无意义`);
    }
    return {
      probeDegree,
      probeNeighbors,
      probeTitle,
      graphNodeCount: Array.isArray(graphJson.nodes) ? graphJson.nodes.length : -1,
      graphEdgeCount: Array.isArray(graphJson.edges) ? graphJson.edges.length : -1,
    };
  },

  async run(ctx) {
    const { probeDegree, probeNeighbors, probeTitle, graphNodeCount, graphEdgeCount } = ctx.pre;
    const pageUrl = `${ctx.origin}${ctx.base}graph/`;

    console.log(`check-graph:Edge = ${ctx.edgePath}`);
    console.log(`check-graph:加载 ${pageUrl}(期望值源 = dist/registry/graph.json)`);
    console.log(`check-graph:探针 ${PROBE_ID}「${probeTitle}」度数 = ${probeDegree}(去重邻居 ${probeNeighbors})`);

    const page = await ctx.openPage({
      viewport: { width: 1440, height: 900, deviceScaleFactor: 1 },
      mediaFeatures: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await ctx.goto(page, pageUrl, { settleMs: 0 }); // 原实现不做 800ms 沉降,仅 fonts.ready

    const { assertEq, assertTrue } = ctx;
    const settle = () => ctx.sleep(SETTLE_MS);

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
    assertTrue("graph svg 带 data-graph 挂载标记", dom.hasSvg);
    assertEq("节点数(.graph-node[data-id])", dom.nodeCount, graphNodeCount);
    assertEq("边数(.graph-edge[data-source])", dom.edgeCount, graphEdgeCount);
    assertEq("边缺 data-target 数", dom.edgesMissingTarget, 0);
    assertEq("节点缺 data-title 数", dom.nodesMissingTitle, 0);
    assertEq("节点缺 data-search 数", dom.nodesMissingSearch, 0);
    assertTrue("边端点全部指向真实节点 data-id", dom.edgePairs.every(([s, t]) => dom.nodeIds.includes(s) && dom.nodeIds.includes(t)));
    assertTrue("筛选框在位", dom.filterInput);
    assertTrue("筛选框 label for ↔ input id 关联", dom.filterLabelFor !== "" && dom.filterLabelFor === dom.filterInputId);
    assertTrue("图下读数行 role=status 在位且空闲有文案", dom.statusText.trim().length > 0);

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
    assertEq("悬停后高亮边数 = graph.json 度数", st.hotEdges, probeDegree);
    assertEq("悬停后高亮节点数 = 去重邻居 + 1", st.hotNodes, probeNeighbors + 1);
    assertTrue("悬停后其余节点淡出(.is-dim)", st.dimNodes === dom.nodeCount - (probeNeighbors + 1) && st.dimNodes > 0);
    assertTrue("悬停后其余边淡出(.is-dim)", st.dimEdges === dom.edgeCount - probeDegree && st.dimEdges > 0);
    assertTrue("读数行含节点名「" + probeTitle + "」", st.status.includes(probeTitle), `实际:${JSON.stringify(st.status)}`);
    assertTrue(`读数行含「${probeDegree} 条关系」`, st.status.includes(`${probeDegree} 条关系`), `实际:${JSON.stringify(st.status)}`);
    assertTrue("读数行含边类型词(如「搭配」)", st.status.includes("搭配"), `实际:${JSON.stringify(st.status)}`);
    assertTrue("图例条不受检视影响(无高亮类)", await page.evaluate(() => !document.querySelector(".graph-legend")?.classList.contains("is-hot") && !document.querySelector(".graph-legend")?.classList.contains("is-dim")));

    /* ③ 指针移开:全部复位 */
    await page.mouse.move(5, 5);
    await settle();
    st = await hotState();
    assertEq("移开后高亮边数归零", st.hotEdges, 0);
    assertEq("移开后淡出节点归零", st.dimNodes, 0);
    assertTrue("移开后读数行回空闲提示", st.status.includes("悬停") && !st.status.includes(probeTitle));

    /* ④ 键盘聚焦同节点(SVG <a> 原生可聚焦):高亮恢复、失焦复位 */
    await page.evaluate((sel) => document.querySelector(sel)?.focus(), nodeSel);
    await settle();
    st = await hotState();
    assertEq("键盘聚焦后高亮边数 = 度数", st.hotEdges, probeDegree);
    assertEq("键盘聚焦后高亮节点数 = 去重邻居 + 1", st.hotNodes, probeNeighbors + 1);
    assertTrue("键盘聚焦后读数行含节点名", st.status.includes(probeTitle), `实际:${JSON.stringify(st.status)}`);
    await page.evaluate((sel) => document.querySelector(sel)?.blur(), nodeSel);
    await settle();
    st = await hotState();
    assertEq("失焦后高亮边数归零", st.hotEdges, 0);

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
    assertEq("筛选态 is-match 数 = 1", matchState.matches, 1);
    assertTrue("命中的是探针节点", matchState.matchId === PROBE_ID, `实际:${matchState.matchId}`);
    assertTrue("筛选态其余节点淡出", matchState.dimNodes === dom.nodeCount - 1);
    assertTrue("读数行播报「匹配 1 条」", matchState.status.includes("匹配 1 条"), `实际:${JSON.stringify(matchState.status)}`);
    assertTrue("输入值保持", matchState.value === PROBE_KEYWORD_UNIQUE);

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
    assertTrue("宽词期望值 > 1(断言有区分度)", broad.expected > 1, `实算 ${broad.expected}`);
    assertEq(`筛选「${PROBE_KEYWORD_BROAD}」高亮节点数 = data-search 实算期望`, broad.matches, broad.expected);
    assertTrue(`读数行播报「匹配 ${broad.expected} 条」`, broad.status.includes(`匹配 ${broad.expected} 条`), `实际:${JSON.stringify(broad.status)}`);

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
    assertEq("Esc 后输入值清空", esc.value, "");
    assertEq("Esc 后匹配节点归零", esc.matches, 0);
    assertEq("Esc 后淡出节点归零", esc.dimNodes, 0);
    assertTrue("Esc 后读数行回空闲提示", esc.status.includes("悬停") && !esc.status.includes("匹配"), `实际:${JSON.stringify(esc.status)}`);

    console.log(`check-graph:PASS — ${ctx.passed} 项断言全部通过`);
    return { ok: true };
  },
});

process.exit(await runGates([gate]));
