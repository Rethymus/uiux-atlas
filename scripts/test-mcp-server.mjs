// uiux-atlas MCP server 冒烟测试:spawn mcp/server.mjs,走 initialize → tools/list → tools/call JSON-RPC 序列。
// 门禁:全部断言通过 exit 0;任一断言失败打印明细并 exit 1。
// 用法: node uiux-atlas/scripts/test-mcp-server.mjs  (或 pnpm -C uiux-atlas run test:mcp)
import { spawn } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readConfigBase } from "./lib/shot.mjs";
import { buildShareUrl, toBoardFile } from "../src/lib/board.mjs";
import { STUDIO_TEMPLATES } from "../src/data/studio-templates.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const serverPath = join(root, "mcp", "server.mjs");

const REQUEST_TIMEOUT_MS = 15_000;
const OVERALL_TIMEOUT_MS = 30_000;

const child = spawn(process.execPath, [serverPath], { stdio: ["pipe", "pipe", "pipe"] });
const failures = [];

const rl = createInterface({ input: child.stdout, terminal: false });
const waiters = new Map(); // id → { resolve, timer }

rl.on("line", (line) => {
  if (line.trim() === "") return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch (e) {
    failures.push(`server stdout 输出了非 JSON 行(spec:stdout 只允许合法 MCP 消息): ${JSON.stringify(line.slice(0, 200))} — ${e.message}`);
    return;
  }
  const waiter = waiters.get(msg.id);
  if (waiter) {
    clearTimeout(waiter.timer);
    waiters.delete(msg.id);
    waiter.resolve(msg);
  }
  // 通知/无 waiter 的消息忽略
});

child.stderr.on("data", (d) => process.stderr.write(`[server:stderr] ${d}`));
child.on("exit", (code) => {
  if (!finished && code !== 0 && code !== null) {
    failures.push(`server 进程异常退出(code=${code})`);
  }
});

function send(message) {
  child.stdin.write(`${JSON.stringify(message)}\n`);
}

function request(id, method, params) {
  return new Promise((resolveRequest) => {
    const timer = setTimeout(() => {
      waiters.delete(id);
      resolveRequest({ __timeout: true, method });
    }, REQUEST_TIMEOUT_MS);
    waiters.set(id, { resolve: resolveRequest, timer });
    send({ jsonrpc: "2.0", id, method, params });
  });
}

let totalAssertions = 0;
const assert = (name, ok, detail = "") => {
  totalAssertions += 1;
  if (ok) console.log(`  ok: ${name}`);
  else failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
};

const overallTimer = setTimeout(() => {
  failures.push(`overall timeout: 序列在 ${OVERALL_TIMEOUT_MS}ms 内未完成(疑似 server 挂起)`);
  finish();
}, OVERALL_TIMEOUT_MS);

let finished = false;

function finish() {
  if (finished) return;
  finished = true;
  clearTimeout(overallTimer);
  for (const { timer } of waiters.values()) clearTimeout(timer);
  try {
    child.stdin.end();
    child.kill();
  } catch {
    /* 进程可能已退出 */
  }
  console.log("");
  if (failures.length > 0) {
    console.error(`=== test-mcp-server: FAIL — ${failures.length} assertion(s) failed ===`);
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  }
  console.log(`test-mcp-server: PASS (${totalAssertions}/${totalAssertions} assertions)`);
  process.exit(0);
}

async function main() {
  console.log(`spawning: ${process.execPath} ${serverPath}`);

  // ── 1) initialize:响应含 capabilities(且按 spec 回显请求的 protocolVersion)──
  const init = await request(1, "initialize", {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: "uiux-atlas-mcp-smoke", version: "0.0.0" },
  });
  if (init.__timeout) {
    failures.push(`断言 1 initialize:15s 内未收到响应`);
    return finish();
  }
  console.log(`  info: negotiated protocolVersion = ${init.result?.protocolVersion}`);
  assert(
    "断言 1 initialize 响应含 capabilities(对象)",
    typeof init.result?.capabilities === "object" && init.result?.capabilities !== null,
    `got ${JSON.stringify(init.result?.capabilities)}`,
  );
  assert(
    "断言 1b initialize protocolVersion 回显 2025-03-26(spec 版本协商)",
    init.result?.protocolVersion === "2025-03-26",
    `got ${JSON.stringify(init.result?.protocolVersion)}`,
  );
  assert(
    "断言 1c initialize 响应含 serverInfo.name",
    typeof init.result?.serverInfo?.name === "string" && init.result.serverInfo.name.length > 0,
    `got ${JSON.stringify(init.result?.serverInfo)}`,
  );
  // 端到端示例话术(instructions 引导):必须点名 slot-spring 案例与 get_entry → build_prompt 的续调用法
  const instructionsText = init.result?.instructions ?? "";
  assert(
    "断言 1d initialize instructions 含端到端示例话术(slot-spring 与 get_entry→build_prompt 用法)",
    typeof init.result?.instructions === "string" &&
      instructionsText.length > 0 &&
      instructionsText.includes("slot-spring") &&
      instructionsText.includes("get_entry") &&
      instructionsText.includes("build_prompt") &&
      instructionsText.includes("复刻"),
    `instructions = ${JSON.stringify(instructionsText).slice(0, 300)}`,
  );

  // 初始化完成通知(spec:client MUST 发送;server 不回响应)
  send({ jsonrpc: "2.0", method: "notifications/initialized" });

  // ── 2) tools/list:含四工具 ──
  const tools = await request(2, "tools/list", {});
  if (tools.__timeout) {
    failures.push("断言 2 tools/list:15s 内未收到响应");
    return finish();
  }
  const names = (tools.result?.tools ?? []).map((t) => t.name);
  for (const expected of ["search_entries", "get_entry", "build_prompt", "list_categories"]) {
    assert(
      `断言 2 tools/list 含 ${expected}`,
      names.includes(expected),
      `tools = ${JSON.stringify(names)}`,
    );
  }

  // ── 3) tools/call get_entry(glassmorphism):文本含「毛玻璃」──
  const entry = await request(3, "tools/call", { name: "get_entry", arguments: { id: "glassmorphism" } });
  if (entry.__timeout) {
    failures.push("断言 3 get_entry:15s 内未收到响应");
    return finish();
  }
  const entryText = (entry.result?.content ?? []).map((c) => c?.text ?? "").join("\n");
  assert(
    "断言 3 get_entry(glassmorphism) 未报错(isError 非 true)",
    entry.result?.isError !== true,
    `result = ${JSON.stringify(entry.result)?.slice(0, 300)}`,
  );
  assert(
    '断言 3 get_entry(glassmorphism) 文本含「毛玻璃」',
    entryText.includes("毛玻璃"),
    `text 前 300 字: ${JSON.stringify(entryText.slice(0, 300))}`,
  );
  // 条目 URL 必须带部署子路径:站点是 <base>/ 下的项目页,根路径地址会 404。
  // 期望值直接取 astro.config.mjs 的 base,server 与站点配置若漂移会在这里报错。
  const configBase = readConfigBase(root);
  const expectedEntryUrl = `${configBase.replace(/\/+$/, "")}/styles/glassmorphism/`;
  assert(
    `断言 3b get_entry 条目 URL 带部署子路径(${expectedEntryUrl})`,
    entryText.includes(expectedEntryUrl),
    `text 中未出现该地址: ${JSON.stringify(entryText.slice(0, 400))}`,
  );
  // V22 参考图地址:与站点 index.md 端点 / 条目页 og:image 同一路径事实源(src/lib/references.mjs)
  const expectedReferenceUrl = `${configBase}references/styles/glassmorphism.webp`;
  assert(
    `断言 3c get_entry 参考图地址带部署子路径(${expectedReferenceUrl})`,
    entryText.includes(`reference image: ${expectedReferenceUrl}`),
    `text 中未出现该地址: ${JSON.stringify(entryText.slice(0, 500))}`,
  );

  // ── 4) tools/call build_prompt(styles/glassmorphism, 覆盖 blur=30):含 blur 30px ──
  const prompt = await request(4, "tools/call", {
    name: "build_prompt",
    arguments: { id: "styles/glassmorphism", params: { blur: 30 } },
  });
  if (prompt.__timeout) {
    failures.push("断言 4 build_prompt:15s 内未收到响应");
    return finish();
  }
  const promptText = (prompt.result?.content ?? []).map((c) => c?.text ?? "").join("\n");
  assert(
    "断言 4 build_prompt 未报错(isError 非 true)",
    prompt.result?.isError !== true,
    `result = ${JSON.stringify(prompt.result)?.slice(0, 300)}`,
  );
  assert(
    "断言 4 build_prompt(参数覆盖 blur=30) 文本含 blur 30px",
    promptText.includes("blur 30px"),
    `text 前 400 字: ${JSON.stringify(promptText.slice(0, 400))}`,
  );

  // ── 5) tools/list 三新工具(get_recommendations / get_recipe / get_path)──
  for (const expected of ["get_recommendations", "get_recipe", "get_path"]) {
    assert(
      `断言 5 tools/list 含 ${expected}`,
      names.includes(expected),
      `tools = ${JSON.stringify(names)}`,
    );
  }

  // ── 6) get_recommendations("glassmorphism", next 默认):含 backdrop-filter 且带关系类型 ──
  const recs = await request(5, "tools/call", { name: "get_recommendations", arguments: { id: "glassmorphism" } });
  if (recs.__timeout) {
    failures.push("断言 6 get_recommendations:15s 内未收到响应");
    return finish();
  }
  const recsText = (recs.result?.content ?? []).map((c) => c?.text ?? "").join("\n");
  assert(
    "断言 6 get_recommendations(glassmorphism) 未报错(isError 非 true)",
    recs.result?.isError !== true,
    `result = ${JSON.stringify(recs.result)?.slice(0, 300)}`,
  );
  let recsJson = null;
  try {
    recsJson = JSON.parse(recsText);
  } catch {
    /* 断言 6b 会报 */
  }
  const glassNext = recsJson?.recommendations ?? [];
  const backdrop = glassNext.find((r) => r.id === "materials/backdrop-filter");
  assert(
    '断言 6b get_recommendations(glassmorphism) 含 materials/backdrop-filter 且关系类型为 "curated"',
    Boolean(backdrop) && backdrop.relation === "curated",
    `recommendations = ${JSON.stringify(glassNext).slice(0, 500)}`,
  );
  assert(
    "断言 6c get_recommendations(glassmorphism) ≤3 条且字段齐全(type/id/title/relation/reason/url)",
    glassNext.length > 0 &&
      glassNext.length <= 3 &&
      glassNext.every((r) => r.type && r.id && r.title && r.relation && r.reason && r.url),
    `recommendations = ${JSON.stringify(glassNext).slice(0, 500)}`,
  );

  // ── 6b) locale=en:标题/地址切英文 ──
  const recsEn = await request(6, "tools/call", {
    name: "get_recommendations",
    arguments: { id: "glassmorphism", locale: "en" },
  });
  if (recsEn.__timeout) {
    failures.push("断言 6d get_recommendations(locale=en):15s 内未收到响应");
    return finish();
  }
  const recsEnJson = JSON.parse((recsEn.result?.content ?? []).map((c) => c?.text ?? "").join("\n") || "{}");
  assert(
    '断言 6d get_recommendations(locale=en) 标题为英文("Backdrop Filter")且地址在 /en/ 下',
    recsEnJson.recommendations?.some((r) => r.id === "materials/backdrop-filter" && r.title === "Backdrop Filter") &&
      recsEnJson.recommendations.every((r) => r.url.includes("/en/")),
    `recommendations = ${JSON.stringify(recsEnJson.recommendations)?.slice(0, 400)}`,
  );

  // ── 7) include="all":入向反向非空;路径归属与配方归属命中 ──
  const recsAll = await request(7, "tools/call", {
    name: "get_recommendations",
    arguments: { id: "styles/glassmorphism", include: "all" },
  });
  if (recsAll.__timeout) {
    failures.push("断言 7 get_recommendations(all):15s 内未收到响应");
    return finish();
  }
  const allJson = JSON.parse((recsAll.result?.content ?? []).map((c) => c?.text ?? "").join("\n") || "{}");
  assert(
    "断言 7 get_recommendations(glassmorphism, all) 未报错(isError 非 true)",
    recsAll.result?.isError !== true,
    `result = ${JSON.stringify(recsAll.result)?.slice(0, 300)}`,
  );
  assert(
    "断言 7b include=all 的入向反向(incomingReverse)非空",
    Array.isArray(allJson.incomingReverse) && allJson.incomingReverse.length > 0,
    `incomingReverse = ${JSON.stringify(allJson.incomingReverse)}`,
  );
  assert(
    '断言 7c include=all 命中配方归属(glass-card-pro)与路径归属(path-zero-to-glass 第 1 步,下一站 backdrop-filter)',
    allJson.recipes?.some((r) => r.id === "glass-card-pro") &&
      allJson.paths?.some((p) => p.id === "path-zero-to-glass" && p.stepIndex === 1 && p.nextStep?.id === "materials/backdrop-filter"),
    `recipes = ${JSON.stringify(allJson.recipes)}; paths = ${JSON.stringify(allJson.paths)}`,
  );

  // ── 8) get_recipe("glass-card-pro"):prompt 含关键参数;配方页地址带子路径 ──
  const recipe = await request(8, "tools/call", { name: "get_recipe", arguments: { id: "glass-card-pro" } });
  if (recipe.__timeout) {
    failures.push("断言 8 get_recipe:15s 内未收到响应");
    return finish();
  }
  const recipeText = (recipe.result?.content ?? []).map((c) => c?.text ?? "").join("\n");
  assert(
    "断言 8 get_recipe(glass-card-pro) 未报错(isError 非 true)",
    recipe.result?.isError !== true,
    `result = ${JSON.stringify(recipe.result)?.slice(0, 300)}`,
  );
  assert(
    "断言 8b get_recipe(glass-card-pro) 复刻 Prompt 含关键参数(blur 20px)",
    recipeText.includes("blur") && recipeText.includes("20px"),
    `text 前 400 字: ${JSON.stringify(recipeText.slice(0, 400))}`,
  );
  const recipeBase = configBase.replace(/\/+$/, "");
  assert(
    `断言 8c get_recipe 配方页地址带部署子路径(${recipeBase}/recipes/glass-card-pro/)`,
    recipeText.includes(`${recipeBase}/recipes/glass-card-pro/`),
    `text 中未出现该地址: ${JSON.stringify(recipeText.slice(0, 400))}`,
  );

  // ── 9) get_path("path-zero-to-glass"):6 步、每步 whyNow、末步指向配方 ──
  const pathRes = await request(9, "tools/call", { name: "get_path", arguments: { id: "path-zero-to-glass" } });
  if (pathRes.__timeout) {
    failures.push("断言 9 get_path:15s 内未收到响应");
    return finish();
  }
  const pathJson = JSON.parse((pathRes.result?.content ?? []).map((c) => c?.text ?? "").join("\n") || "{}");
  assert(
    "断言 9 get_path(path-zero-to-glass) 未报错(isError 非 true)",
    pathRes.result?.isError !== true,
    `result = ${JSON.stringify(pathRes.result)?.slice(0, 300)}`,
  );
  assert(
    "断言 9b get_path(path-zero-to-glass) 步骤数为 6",
    Array.isArray(pathJson.steps) && pathJson.steps.length === 6,
    `steps = ${JSON.stringify(pathJson.steps?.map((s) => s.id))}`,
  );
  assert(
    "断言 9c get_path 每步带 whyNow 与地址,末步(第 6 步)指向配方 glass-card-pro",
    Array.isArray(pathJson.steps) &&
      pathJson.steps.every((s) => s.whyNow && s.url && s.id && s.title) &&
      pathJson.steps[5]?.kind === "recipe" &&
      pathJson.steps[5]?.id === "glass-card-pro",
    `steps = ${JSON.stringify(pathJson.steps)?.slice(0, 500)}`,
  );
  assert(
    "断言 9d get_path 自测清单非空且受众/学完能做什么字段齐备",
    Array.isArray(pathJson.checklist) && pathJson.checklist.length > 0 && pathJson.audience && pathJson.outcome,
    `checklist = ${JSON.stringify(pathJson.checklist)?.slice(0, 200)}`,
  );

  // ── 10) V14 agent surface: DTCG, Prompt v2, live counts, Selection Lab recipe ──
  const v2Entry = await request(12, "tools/call", { name: "get_entry", arguments: { id: "components/login-form-mascot" } });
  const v2EntryText = (v2Entry.result?.content ?? []).map((c) => c?.text ?? "").join("\n");
  assert(
    "断言 12a get_entry(V14) 返回 DTCG tokens 地址",
    v2Entry.result?.isError !== true && v2EntryText.includes("/components/login-form-mascot/tokens.json"),
    `text 前 300 字: ${JSON.stringify(v2EntryText.slice(0, 300))}`,
  );
  const v2Prompt = await request(13, "tools/call", { name: "build_prompt", arguments: { id: "components/login-form-mascot", locale: "zh" } });
  const v2PromptText = (v2Prompt.result?.content ?? []).map((c) => c?.text ?? "").join("\n");
  assert(
    "断言 13 build_prompt(V14) 含八段 v2 与 recorder 契约",
    v2Prompt.result?.isError !== true &&
      ["## 目标(Goal)", "## 场景(Scene)", "## 规格(Spec)", "## 验收(Checks)", "## 接口(Interface)", "### 创意方向", "### 参考层级", "### 反默认约束", "### 动效编排", "### 角色表演", "### 验收证据", "### 确定性录制契约"].every((section) => v2PromptText.includes(section)),
    `text 前 500 字: ${JSON.stringify(v2PromptText.slice(0, 500))}`,
  );
  const categories = await request(14, "tools/call", { name: "list_categories", arguments: {} });
  const categoriesJson = JSON.parse((categories.result?.content ?? []).map((c) => c?.text ?? "").join("\n") || "{}");
  assert(
    "断言 14 list_categories 实时计数 274 / components 75 / motion 49",
    categoriesJson.total === 274 && categoriesJson.categories?.find((c) => c.id === "components")?.count === 75 && categoriesJson.categories?.find((c) => c.id === "motion")?.count === 49,
    `categories = ${JSON.stringify(categoriesJson)}`,
  );
  const selectionRecipe = await request(15, "tools/call", { name: "get_recipe", arguments: { id: "selection-lab", locale: "zh" } });
  const selectionRecipeText = (selectionRecipe.result?.content ?? []).map((c) => c?.text ?? "").join("\n");
  assert(
    "断言 15 get_recipe(selection-lab) 返回复合 Prompt 与 V14 组件",
    selectionRecipe.result?.isError !== true && selectionRecipeText.includes("selection-lab") && selectionRecipeText.includes("components/tabs") && selectionRecipeText.includes("components/slider-fill") && selectionRecipeText.includes("motion/theme-liquid-reveal") && selectionRecipeText.includes("motion/pointer-guide-expression"),
    `text 前 500 字: ${JSON.stringify(selectionRecipeText.slice(0, 500))}`,
  );

  // ── 30) build_board_prompt(V21 白板):三种入参 + 节点内嵌条目 Prompt 逐字包含 + 错误路径 ──
  const boardText = async (id, args) => {
    const res = await request(id, "tools/call", { name: "build_board_prompt", arguments: args });
    return { res, text: (res.result?.content ?? []).map((c) => c?.text ?? "").join("\n") };
  };
  assert("断言 30a tools/list 含 build_board_prompt", names.includes("build_board_prompt"), `tools = ${JSON.stringify(names)}`);
  const loginBoard = STUDIO_TEMPLATES[0].board;
  const boardFile = join(tmpdir(), `uiux-atlas-mcp-test-${process.pid}.atlas-board.json`);
  writeFileSync(boardFile, toBoardFile(loginBoard));
  const byPath = await boardText(30, { path: boardFile });
  assert(
    "断言 30b build_board_prompt(path) 未报错,含板规格段、ASCII 示意图与逐节点小节",
    byPath.res.result?.isError !== true && byPath.text.includes("## Spec") && byPath.text.includes("+----") && byPath.text.includes("### 1. n1") && byPath.text.includes("## Replication prompt (full / zh)"),
    `text 前 400 字: ${JSON.stringify(byPath.text.slice(0, 400))}`,
  );
  const byDup = await boardText(38, {
    board: {
      v: 1,
      name: "dup",
      frame: { id: "free", w: 960, h: 640 },
      bg: "transparent",
      nodes: [
        { id: "n1", entry: "components/button", x: 32, y: 32, w: 416, h: 240, params: { variant: "primary" } },
        { id: "n2", entry: "components/button", x: 512, y: 32, w: 416, h: 240, params: { variant: "text" } },
      ],
    },
  });
  assert(
    "断言 30c 同条目多实例提示(两枚按钮 = components/button 出现 2 次)",
    byDup.res.result?.isError !== true && byDup.text.includes("同一组件在本板出现 2 次(n1, n2)"),
    `未找到多实例提示;text 长 ${byDup.text.length}`,
  );
  const nodePrompt = await request(31, "tools/call", { name: "build_prompt", arguments: { id: "components/input", params: { size: "lg", clearable: "on" } } });
  const nodePromptText = (nodePrompt.result?.content ?? []).map((c) => c?.text ?? "").join("\n");
  assert(
    "断言 30d 板 Prompt 逐字包含节点条目的 build_prompt 产物(n2 = input,size lg + clearable on)",
    nodePromptText.length > 200 && byPath.text.includes(nodePromptText),
    `build_prompt 长 ${nodePromptText.length};包含 = ${byPath.text.includes(nodePromptText)}`,
  );
  const byUrl = await boardText(32, { url: buildShareUrl("https://example.github.io/uiux-atlas/studio/", loginBoard), locale: "en", mode: "compact" });
  const compactBody = byUrl.text.split("## Replication prompt (compact / en)")[1] ?? "";
  assert(
    "断言 30e build_board_prompt(url, en, compact):英文叙述、示意图在、节点验收段已裁掉、出处段保留",
    byUrl.res.result?.isError !== true && compactBody.includes("Canvas: free") && compactBody.includes("+----") && !compactBody.includes("## Acceptance Criteria") && compactBody.includes("components/checkbox/"),
    `compact 体前 300 字: ${JSON.stringify(compactBody.slice(0, 300))}`,
  );
  const byInline = await boardText(33, {
    board: { v: 1, name: "x", frame: { id: "phone", w: 390, h: 844 }, bg: "transparent", nodes: [{ id: "n1", entry: "components/ai-streaming-response", x: 24, y: 24, w: 300, h: 200 }] },
  });
  assert(
    "断言 30f build_board_prompt(board 内联):已签审条目走 v2 渲染(含规格段与行为契约)",
    byInline.res.result?.isError !== true && byInline.text.includes("## 规格(Spec)") && byInline.text.includes("## 交互契约(Interaction Contract)"),
    `text 片段: ${JSON.stringify(byInline.text.slice(byInline.text.indexOf("## Replication prompt"), byInline.text.indexOf("## Replication prompt") + 300))}`,
  );
  const byWarn = await boardText(34, {
    board: { v: 1, name: "w", frame: { id: "phone", w: 390, h: 844 }, bg: "url(https://invalid)", nodes: [{ id: "n1", entry: "components/switch", x: 9999, y: -5, w: 20, h: 10, params: { bogus: 1 } }] },
  });
  assert(
    "断言 30g 越界几何 / 非法背景 / 未知参数 → 不报错但逐条列入 Warnings(宽钳到下限 48,x 钳到 390−48 = 342)",
    byWarn.res.result?.isError !== true && byWarn.text.includes("Warnings (3;") && byWarn.text.includes('"x": 342') && byWarn.text.includes('"w": 48') && byWarn.text.includes('"y": 0') && byWarn.text.includes("bogus"),
    `text 前 500 字: ${JSON.stringify(byWarn.text.slice(0, 500))}`,
  );
  for (const [idx, args] of [
    { path: `${boardFile}.missing` },
    { path: boardFile, url: "x" },
    { board: { v: 9 } },
  ].entries()) {
    const bad = await boardText(35 + idx, args);
    assert(`断言 30h${["a", "b", "c"][idx]} 入参不合法(缺文件 / 多入参 / 版本不符)返回 isError`, bad.res.result?.isError === true, `result = ${JSON.stringify(bad.res.result)?.slice(0, 200)}`);
  }
  rmSync(boardFile, { force: true });

  // ── 16) 未知 id:三个工具一律 isError ──
  for (const [idx, call] of [
    ["get_recommendations", { id: "no-such-entry" }],
    ["get_recipe", { id: "no-such-recipe" }],
    ["get_path", { id: "no-such-path" }],
  ].entries()) {
    const res = await request(16 + idx, "tools/call", { name: call[0], arguments: call[1] });
    assert(
      `断言 16${["a", "b", "c"][idx]} ${call[0]}(未知 id)返回 isError`,
      res.result?.isError === true,
      `result = ${JSON.stringify(res.result)?.slice(0, 300)}`,
    );
  }

  // ── 11) graph.json 缺失提示(独立探针进程,ATLAS_GRAPH_JSON 指向不存在文件)──
  await probeMissingGraph();

  finish();
}

/**
 * 断言 11:graph.json 缺失的提示 —— 以 ATLAS_GRAPH_JSON 指向不存在文件拉起第二个
 * server 进程,initialize 后调 get_recommendations,应返回 isError 且说明含
 * 「请先 pnpm build」(数据源纪律:不静默降级)。独立探针,不影响主进程序列。
 */
async function probeMissingGraph() {
  const missingPath = join(root, "dist", "registry", "graph-not-exist.json");
  const child = spawn(process.execPath, [serverPath], {
    stdio: ["pipe", "pipe", "pipe"],
    env: { ...process.env, ATLAS_GRAPH_JSON: missingPath },
  });
  const lines = [];
  const rl2 = createInterface({ input: child.stdout, terminal: false });
  rl2.on("line", (line) => {
    if (line.trim() !== "") lines.push(JSON.parse(line));
  });
  const done = new Promise((resolveProbe) => {
    const timer = setTimeout(() => resolveProbe(false), REQUEST_TIMEOUT_MS);
    const poll = setInterval(() => {
      if (lines.length >= 2) {
        clearTimeout(timer);
        clearInterval(poll);
        resolveProbe(true);
      }
    }, 20);
  });
  child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "probe", version: "0.0.0" } } })}\n`);
  child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "get_recommendations", arguments: { id: "glassmorphism" } } })}\n`);
  const ok = await done;
  try {
    child.stdin.end();
    child.kill();
  } catch {
    /* 进程可能已退出 */
  }
  if (!ok) {
    failures.push("断言 11 graph.json 缺失探针:15s 内未收到两次响应");
    return;
  }
  const resp = lines.find((m) => m.id === 2);
  const text = (resp?.result?.content ?? []).map((c) => c?.text ?? "").join("\n");
  assert(
    `断言 11 graph.json 缺失(ATLAS_GRAPH_JSON 指向不存在文件)→ get_recommendations 返回 isError`,
    resp?.result?.isError === true,
    `result = ${JSON.stringify(resp?.result)?.slice(0, 400)}`,
  );
  assert(
    "断言 11b graph.json 缺失的错误说明含「请先 pnpm build」(不静默降级)",
    text.includes("请先 pnpm build"),
    `text = ${JSON.stringify(text.slice(0, 400))}`,
  );
}

main().catch((e) => {
  failures.push(`test harness 自身异常: ${e?.stack ?? e}`);
  finish();
});
