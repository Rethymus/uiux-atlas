// gate-kit.mjs — 声明式门禁引擎(L2 DSL;深度清理轨 27-cleanup L2 产出)。
//
// 动机(基线 out/design-study/27-cleanup/baselines/gate-patterns.json):~30 个门禁
// 脚本的「怎么跑」骨架高度重复,而「断言什么」各不相同。冗余在样板而非断言:
//   · Class A 纯读门禁(无浏览器):root 定位 → 读文件/数据 → check() 累积 → 汇总 → exit;
//   · Class B Edge 会话门禁:找 Edge → SKIP/FAIL → 伺服 dist → launchEdge → 开页/仿真
//     → 交互断言 → 落证据 → finally 收尾(原脚本普遍把收尾在 try/catch 两路各抄一遍)→ exit。
// 本引擎把生命周期(伺服/浏览器/页面、结果累积、exit code、证明落盘)单源化;
// 每个门禁只保留自己的「断言什么」(run 回调完全控制,断言语义零变化)。
//
// 用法(单个门禁脚本):
//   import { defineGate, runGates } from "./lib/gate-kit.mjs";
//   const gate = defineGate({
//     name: "check-xxx",
//     url: import.meta.url,                    // 引擎据此定位 repo root
//     needs: { dist: true, server: true, edge: true }, // 按需声明;缺省全否
//     skipWithoutBrowser: true,                // Edge 缺失/启动失败 + ATLAS_ALLOW_NO_BROWSER=1 → SKIP(exit 0)
//     pool: 4,                                 // 可选:独立 Edge 实例数(缺省 1);run 里经 ctx.pools[i].browser 并行开页
//     preflight(ctx) { ...读期望值源,不满足 throw... return { ...期望值 } }, // 先于浏览器启动
//     async run(ctx) { ...独有断言...; return { ok: ctx.failures.length === 0 } },
//   });
//   process.exit(await runGates([gate]));
//
// ctx 供给(全部单源,均与既有门禁原实现逐字同款):
//   · 路径:root / dist / base(readConfigBase 归一尾斜杠)/ origin(server 模式);
//   · 断言累积:check(id, ok, detail)(打印 `  [PASS|FAIL] id — detail` 并累积);
//     assertEq/assertTrue(throw 快败式,打印 `  [PASS] ...`,字符串与 check-graph 原版逐字一致);
//     计数:checks / passed / failures;
//   · 资源:openPage({ viewport, mediaFeatures })(登记自动关闭)/ goto(page, url, { settleMs })
//     (networkidle0 + 主文档 200 守卫 + fonts.ready + 可选沉降;settleMs 缺省 = SETTLE_MS,
//     与 gotoAndSettle 同配方;不需要沉降的门禁传 { settleMs: 0 })/ sleep;
//   · 收尾:writeProof(outRel, data)(mkdir -p out/<dir> + JSON 落盘,尾换行)/
//     fail(msg)(throw)/ exit(code)(携带码退出,如用法错误 exit 2)。
//
// 引擎打印纪律:除 SKIP / FAIL(dist 缺失、断言 throw、浏览器缺失)三类必要行外,
// 引擎不打印任何行——汇总行格式各家不同,由门禁自己打印;runGates 仅在
// specs.length > 1 时补一行聚合(单门禁脚本的 stdout 与迁移前逐字节一致)。
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  NO_BROWSER_GUIDANCE,
  SETTLE_MS,
  closeEdge,
  findEdgeExecutable,
  launchEdge,
  readConfigBase,
  startStaticServer,
} from "./shot.mjs";

/** 门禁内显式携带码退出(用法错误 exit 2 等);引擎捕获后按码退出、不再打印 */
class GateExit extends Error {
  constructor(code) {
    super(`gate-exit:${code}`);
    this.code = code;
  }
}

export function defineGate(spec) {
  if (!spec?.name) throw new Error("gate-kit:defineGate — 缺 name");
  if (typeof spec.run !== "function") throw new Error(`gate-kit:defineGate(${spec.name}) — 缺 run 回调`);
  return { needs: {}, skipWithoutBrowser: false, ...spec };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makeCtx(spec, root) {
  const ctx = {
    spec,
    root,
    dist: join(root, "dist"),
    base: readConfigBase(root),
    checks: 0,
    passed: 0,
    failures: [],
    sleep,
    /** 累积式断言(打印 `  [PASS|FAIL] id — detail`;失败进 failures,不断言中止) */
    check(id, ok, detail = "") {
      ctx.checks += 1;
      console.log(`  [${ok ? "PASS" : "FAIL"}] ${id}${detail ? " — " + detail : ""}`);
      if (!ok) ctx.failures.push(`${id}${detail ? " — " + detail : ""}`);
    },
    /** 快败式断言(字符串与 check-graph 原版逐字一致;失败即 throw,由引擎统一收尾) */
    assertEq(label, actual, expected) {
      if (actual !== expected) throw new Error(`断言失败:${label} = ${actual},期望 ${expected}`);
      ctx.passed += 1;
      console.log(`  [PASS] ${label} = ${actual}`);
    },
    assertTrue(label, ok, detail = "") {
      if (!ok) throw new Error(`断言失败:${label}${detail ? `(${detail})` : ""}`);
      ctx.passed += 1;
      console.log(`  [PASS] ${label}`);
    },
    fail(message) {
      throw new Error(message);
    },
    exit(code) {
      throw new GateExit(code);
    },
    /** 证明落盘:root/out/<outRel>,JSON 两空格缩进 + 尾换行(与既有各门禁同款) */
    writeProof(outRel, data) {
      const p = join(root, "out", outRel);
      mkdirSync(dirname(p), { recursive: true });
      writeFileSync(p, `${JSON.stringify(data, null, 2)}\n`);
      return p;
    },
  };
  return ctx;
}

/** 仓库根:从门禁脚本所在目录向上找到带 astro.config.mjs 的那一层(脚本可直接放 scripts/,也可放子目录如 scripts/perception/) */
function findRepoRoot(from) {
  const fallback = resolve(dirname(fileURLToPath(from)), "..");
  let dir = dirname(fileURLToPath(from));
  for (;;) {
    if (existsSync(join(dir, "astro.config.mjs"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return fallback;
    dir = parent;
  }
}

/** 单门禁生命周期:dist 预检 → preflight → Edge 探测 → 伺服 → 启动浏览器 → run → 收尾。返回 exit code */
async function runOne(spec) {
  const root = findRepoRoot(spec.url);
  const ctx = makeCtx(spec, root);
  const needs = spec.needs;
  const session = { pages: [], pools: [], server: null };

  const finishSkip = (line) => {
    console.log(line);
    return 0;
  };
  const finishFail = (line) => {
    console.error(line);
    return 1;
  };

  // ① dist 预检(文案与 check-a11y-static / check-perf / check-layout / check-graph 原版逐字一致)
  if (needs.dist && !existsSync(ctx.dist)) {
    return finishFail(`dist missing: ${ctx.dist} — run "pnpm -C uiux-atlas run build" first`);
  }

  // ② preflight:门禁读取期望值源(如 registry/graph.json);失败即 FAIL,
  //    与原脚本「起浏览器之前先核对期望值」的顺序与开销一致
  if (spec.preflight) {
    try {
      const pre = await spec.preflight(ctx);
      if (pre !== undefined) ctx.pre = pre;
    } catch (err) {
      return finishFail(`${spec.name}:FAIL — ${err?.message ?? err}`);
    }
  }

  // ③ Edge 探测(先于伺服,与 check-graph / check-nav-fx 原顺序一致)
  let edgePath = null;
  if (needs.edge) {
    edgePath = findEdgeExecutable();
    if (!edgePath) {
      if (spec.skipWithoutBrowser && process.env.ATLAS_ALLOW_NO_BROWSER === "1") {
        return finishSkip(`${spec.name}:SKIP — 未探测到 Microsoft Edge(ATLAS_ALLOW_NO_BROWSER=1,按约定放行)`);
      }
      return finishFail(`${spec.name}:FAIL — 未探测到 Microsoft Edge\n${NO_BROWSER_GUIDANCE}`);
    }
    ctx.edgePath = edgePath;
  }

  // ④ 伺服 dist(base 从 astro.config.mjs 实读)
  if (needs.server) {
    const { server, port } = await startStaticServer(ctx.dist, ctx.base);
    session.server = server;
    ctx.port = port;
    ctx.origin = `http://127.0.0.1:${port}`;
  }

  // ⑤ 启动 Edge(spawn + DevToolsActivePort + connect,见 shot.mjs 文件头)。
  //    spec.pool = N 时起 N 个独立实例(ctx.pools):同一实例开多页时软件光栅被串行化
  //    (实测 4 页共用一个实例比单页还慢),逐条目并行拍照的门禁要分实例才有吞吐;
  //    缺省 1 个,ctx.browser 恒指向第一个,单实例门禁的行为与从前逐字节一致。
  if (needs.edge) {
    try {
      const count = Math.max(1, Math.min(12, Number(spec.pool) || 1));
      for (let i = 0; i < count; i += 1) {
        const s = await launchEdge(edgePath);
        session.pools.push({ browser: s.browser, profileDir: s.profileDir, debugPort: new URL(s.browserWSEndpoint).port });
      }
      ctx.browser = session.pools[0].browser;
      ctx.pools = session.pools;
    } catch (err) {
      if (spec.skipWithoutBrowser && process.env.ATLAS_ALLOW_NO_BROWSER === "1") {
        return finishSkip(`${spec.name}:SKIP — Edge 启动失败(ATLAS_ALLOW_NO_BROWSER=1,按约定放行):${err?.message ?? err}`);
      }
      return finishFail(`${spec.name}:FAIL — Edge 启动失败:${err?.message ?? err}\n${NO_BROWSER_GUIDANCE}`);
    }
  }

  // 开页助手:登记自动关闭;viewport/mediaFeatures 按需
  ctx.openPage = async ({ viewport, mediaFeatures } = {}) => {
    const page = await ctx.browser.newPage();
    if (viewport) await page.setViewport(viewport);
    if (mediaFeatures) await page.emulateMediaFeatures(mediaFeatures);
    session.pages.push(page);
    return page;
  };
  // 导航配方:networkidle0 + 主文档 200 守卫 + fonts.ready(+ 可选固定沉降)。
  // settleMs 缺省 = SETTLE_MS(与 gotoAndSettle 同配方);不需要沉降的门禁传 0。
  ctx.goto = async (page, url, { settleMs = SETTLE_MS } = {}) => {
    const res = await page.goto(url, { waitUntil: "networkidle0", timeout: 60_000 });
    if (!res || res.status() !== 200) {
      throw new Error(`主文档 HTTP ${res ? res.status() : "无响应"}(期望 200):${url}`);
    }
    await page.evaluate(() => document.fonts.ready);
    if (settleMs > 0) await sleep(settleMs);
  };

  // ⑥ run(独有断言)+ 统一收尾
  let code;
  try {
    const r = await spec.run(ctx);
    if (r && typeof r === "object") {
      if (Number.isInteger(r.exitCode)) code = r.exitCode;
      else if (typeof r.ok === "boolean") code = r.ok ? 0 : 1;
    } else {
      code = ctx.failures.length === 0 ? 0 : 1;
    }
  } catch (err) {
    if (err instanceof GateExit) {
      code = err.code;
    } else {
      code = finishFail(`${spec.name}:FAIL — ${err?.message ?? err}`);
    }
  } finally {
    for (const page of session.pages) {
      try {
        await page.close();
      } catch {
        /* 已退出 */
      }
    }
    for (const pool of session.pools) await closeEdge(pool.browser, pool.profileDir, pool.debugPort);
    if (session.server) await new Promise((r) => session.server.close(r));
  }
  return code;
}

/**
 * 依序执行门禁,返回最重 exit code。单门禁脚本 stdout 零附加;多门禁聚合时
 * 补一行汇总(供未来「一门禁一文件」合并为「 Runner 一进程多门禁」演进)。
 */
export async function runGates(specs) {
  let worst = 0;
  let failed = 0;
  for (const spec of specs) {
    const code = await runOne(spec);
    if (code !== 0) failed += 1;
    worst = Math.max(worst, code);
  }
  if (specs.length > 1) {
    console.log(`\ngate-kit:${specs.length} gates / ${failed} failed / exit ${worst}`);
  }
  return worst;
}
