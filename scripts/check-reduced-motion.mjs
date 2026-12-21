// 减动效静置态门禁(V23):每条条目页在 prefers-reduced-motion: reduce 下静置,文档里不许有随时间在跑的
// 动画,不许残留 CSS 平滑滚动,闲置导览不许启动。只看 DOM(document.getAnimations() / getComputedStyle),
// 全程不截图、不装时钟垫片。
//
// 用法:
//   node scripts/check-reduced-motion.mjs             全部条目;任一条目违规 → exit 1
//   可选:--only <条目id...>  只查这些条目(id 形如 motion/progress-motion)
//        --workers <n>       独立 Edge 实例数(默认 5;见 gate-kit 的 spec.pool)
//        --mutate <变异名>   自测用:往页面里注入一种违规,验证门禁逮得住(见 MUTATIONS);须与 --only 同用
//   参数用法错误 exit 2;Edge 缺失默认 exit 1 + 安装指引,ATLAS_ALLOW_NO_BROWSER=1 → SKIP exit 0;
//   dist 缺失 exit 1。证据落 out/reduced-motion-proof/summary.json。
//
// 判据(每条目):
//   ① 静置态:水合后第 1.0 / 2.5 / 4.0 / 6.0 秒各取样一次 document.getAnimations(),全程 playState === "running"
//      的并集必须为空——除非该条目在 EXEMPT 里,且并集每一项都与登记的签名逐字相同
//      (类型:名称→目标[属性]@时间线)。豁免按签名绑定:条目多出任何一条没登记的动画照常判违规。
//   ② 平滑滚动(CSS):最后一次取样后扫全文档,不许有元素的 computed scroll-behavior 为 smooth。
//   ③ 闲置导览:静置窗(6 秒)越过导览阈值(4 秒)后,不许有 data-tour-active="true"。
//   站点纪律(principles/reduced-motion-final-state、Agent Skill 的 Non-negotiables):减动效去掉位移、循环、
//   过冲、视差与平滑滚动,而不是缩短。
//   瞬时过渡的读法:全局规则把 transition-duration 压到 0.01ms,任何一次样式变化都会生成一条只活一帧的
//   瞬时过渡(总时长 ≤ 1ms)。它本身不是动,只是「样式变了」的痕迹——单次取样撞上不算违规(流式文本追加
//   列表项就会撞上:实测 components/ai-streaming-response 第 1 秒取样撞见 1 次,其余三次为 0);连续两次
//   取样都在场才算(= 元素正被逐帧写样式,如 rAF 驱动的位移)。非瞬时的动画(总时长 > 1ms 或无限)任何一次
//   取样在场就算。
//   范围(如实):测的是静置态「持续在跑」的动画——CSS 动画 / 过渡、WAAPI、滚动时间线动画,以及 JS 逐帧
//   写样式(靠上面的瞬时过渡看出来)。测不到:交互触发后才出现的位移(归交互门禁管)、第 6 秒之后才启动的
//   动画、定时器触发的单次瞬跳。只写 CSS、不带 !important 的循环动画不必测——全局规则已经把它压成
//   0.01ms × 1 次(见 MUTATIONS 的 css 对照)。
//   不截图的理由(实测):截图会触发布局与样式重算,取样时会把入场 / 过渡的重跑算进去——V22 普查按「截图后
//   取样」判出 28 条有动画在跑,纯 DOM 复测只剩 2 条;整幅像素漂移还混有光栅精化伪影。
//
// 变异自测(2026-12-21 实跑,每项单独跑一次,见 MUTATIONS):
//   waapi / raf / scroll / extra / css-important 5 项全部逮住(exit 1,明细里列出入侵动画的签名);
//   css(不带 !important 的 CSS 循环)不报——全局规则已把它压停,静置态确实没有动画在跑(对照,exit 0)。
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { DESKTOP_VIEWPORT, sleep } from "./lib/shot.mjs";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

const args = process.argv.slice(2);
const valueAfter = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : def;
};
const onlyIdx = args.indexOf("--only");
const only = onlyIdx >= 0 ? args.slice(onlyIdx + 1).filter((a) => !a.startsWith("--") && a.includes("/")) : [];
const workers = Number(valueAfter("--workers", "5"));
const mutation = valueAfter("--mutate", "");

/** 取样时刻(ms,自水合完成起算):最后一次要越过闲置导览阈值(src/lib/demo-tour.ts TOUR_IDLE_MS = 4000) */
const SAMPLE_AT = [1000, 2500, 4000, 6000];
const PROOF = "reduced-motion-proof/summary.json";

/**
 * 豁免名单:静置态允许在跑的动画,逐条写明理由,并绑定精确签名(类型:名称→目标[属性]@时间线)。
 * 名单外的动画照常判违规;条目改了实现、签名对不上 → 门禁失败(豁免不能变成空白支票)。
 * 裁决记录见 out/design-study/v23/减动效静置态裁决与门禁.md。
 */
const EXEMPT = new Map([
  [
    "motion/scroll-driven-animations",
    {
      why: "进度条绑定 scroll() 滚动时间线:currentTime 只随用户滚动变、不随时间走,静置不动;位移揭示卡片在减动效下已停",
      signatures: ["CSSAnimation:sd-grow→div.sd-bar[transform]@scroll"],
    },
  ],
  [
    "motion/progress-motion",
    {
      why: "信息型:rAF 单次推进进度条宽度与百分比,到点自停;扫光 / 循环 / 淡入已停。宽度逐帧写入在全局规则下留一条 0.01ms 的瞬时过渡",
      signatures: ["CSSTransition:width→div.pm-fill[width]@time"],
    },
  ],
]);

/** 变异自测的注入项:每项往舞台里放一个探针元素,再制造一种违规 */
const MUTATIONS = {
  waapi: "WAAPI 无限循环(不受全局 CSS 规则管)",
  raf: "rAF 逐帧写 transform(JS 驱动的位移)",
  scroll: "容器残留 CSS scroll-behavior: smooth",
  extra: "豁免条目多出一条没登记的 WAAPI 动画(须跑在 EXEMPT 里的条目上)",
  "css-important": "带 !important 的 CSS 循环动画(压过全局规则)",
  css: "对照:不带 !important 的 CSS 循环动画(全局规则已压停,不应报)",
};

/** 瞬时过渡:总时长 ≤ 此值(ms)。全局规则下每条过渡都是 0.01ms,只活一帧 */
const BLIP_MS = 1;
/** 单条测量上限:正常 8–11 秒(含 6 秒静置窗) */
const ENTRY_TIMEOUT_MS = 40_000;
/** 全局连续测不成达到此数即中止(实例整体挂了的信号),余下条目如实记「未测」 */
const ABORT_STREAK = 12;

/** 水合信号(同 shoot-references / check-demos):岛屿 ssr 属性消失 + .demo-stage 挂载 */
const hydrated = () => {
  const stage = document.querySelector(".demo-stage");
  const island = document.querySelector(".demo-stage-wrap astro-island");
  return Boolean(stage && island && !island.hasAttribute("ssr"));
};

/** 一次取样:此刻 playState === "running" 的文档动画(签名 / 是否在舞台内 / 时间线 / 总时长)+ 导览态 */
const sample = (blipMs) => {
  const META = ["offset", "computedOffset", "easing", "composite"];
  const stage = document.querySelector(".demo-stage");
  const tag = (el) => {
    if (!el) return "?";
    const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).filter(Boolean)[0] : "";
    return `${el.tagName.toLowerCase()}${cls ? "." + cls : ""}`;
  };
  const timelineOf = (a) =>
    typeof ScrollTimeline !== "undefined" && a.timeline instanceof ScrollTimeline
      ? "scroll"
      : typeof ViewTimeline !== "undefined" && a.timeline instanceof ViewTimeline
        ? "view"
        : "time";
  const running = document
    .getAnimations()
    .filter((a) => a.playState === "running")
    .map((a) => {
      const effect = a.effect;
      const props = [...new Set((effect?.getKeyframes?.() ?? []).flatMap((k) => Object.keys(k)))]
        .filter((p) => !META.includes(p))
        .sort()
        .join(",");
      const target = effect?.target ?? null;
      const end = effect?.getComputedTiming?.().endTime;
      return {
        sig: `${a.constructor.name}:${a.animationName ?? a.transitionProperty ?? a.id ?? ""}→${tag(target)}[${props}]@${timelineOf(a)}`,
        inside: Boolean(target && stage && stage.contains(target)),
        ms: Number.isFinite(end) ? Math.round(end) : "infinite",
        blip: Number.isFinite(end) && end <= blipMs,
      };
    });
  return { running, tourActive: document.querySelectorAll('[data-tour-active="true"]').length };
};

/** 全文档扫一遍 computed scroll-behavior(最多报 5 个) */
const smoothScan = () => {
  const hits = [];
  for (const el of document.querySelectorAll("*")) {
    if (getComputedStyle(el).scrollBehavior !== "smooth") continue;
    const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).filter(Boolean)[0] : "";
    hits.push(`${el.tagName.toLowerCase()}${cls ? "." + cls : ""}`);
    if (hits.length >= 5) break;
  }
  return hits;
};

/** 变异注入(在页面 document 创建时装上,轮询到舞台挂载后再动手) */
function mutate(name) {
  const timer = setInterval(() => {
    const stage = document.querySelector(".demo-stage");
    if (!stage) return;
    clearInterval(timer);
    const el = document.createElement("div");
    el.className = "mut-probe";
    el.style.cssText = "position:absolute;left:8px;bottom:8px;width:24px;height:24px;border-radius:50%;background:#f00;z-index:9";
    stage.appendChild(el);
    if (name === "waapi") el.animate([{ transform: "translateX(0)" }, { transform: "translateX(40px)" }], { duration: 1000, iterations: Infinity });
    if (name === "extra") el.animate([{ opacity: 1 }, { opacity: 0.5 }], { duration: 800, iterations: Infinity });
    if (name === "raf") {
      const t0 = performance.now();
      const step = (now) => {
        el.style.transform = `translateX(${Math.round((now - t0) / 10) % 200}px)`;
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    if (name === "scroll") Object.assign(el.style, { width: "96px", height: "48px", overflow: "auto", scrollBehavior: "smooth" });
    if (name === "css" || name === "css-important") {
      const style = document.createElement("style");
      style.textContent = `${name === "css-important" ? ".demo-stage " : ""}.mut-probe { animation: mut-spin 600ms linear infinite${
        name === "css-important" ? " !important" : ""
      }; } @keyframes mut-spin { to { transform: rotate(360deg); } }`;
      document.head.appendChild(style);
    }
  }, 20);
}

/** 全部条目 id(src/content/entries 下的 schema.json 所在目录,口径同 shoot-references) */
function listEntries(entriesRoot) {
  const ids = [];
  for (const category of readdirSync(entriesRoot, { withFileTypes: true })) {
    if (!category.isDirectory() || category.name.startsWith(".")) continue;
    const catDir = join(entriesRoot, category.name);
    for (const slug of readdirSync(catDir, { withFileTypes: true })) {
      if (slug.isDirectory() && !slug.name.startsWith(".") && existsSync(join(catDir, slug.name, "schema.json"))) {
        ids.push(`${category.name}/${slug.name}`);
      }
    }
  }
  return ids.sort();
}

/**
 * 一次测量:静置窗内按 SAMPLE_AT 取样,末尾扫平滑滚动。
 * 带看门狗:单条超过 ENTRY_TIMEOUT_MS 就关页,判「测不成」并记下卡在哪一步——门禁不许被一个页面挂死
 * (2026-12-21 首次全站实跑在第 50 条后 6 个实例都不再出结果、只烧 CPU,只能人工停掉;逐步骤探针复现不出,
 * 所以改成超时即如实报错,而不是猜原因)。
 */
async function measure(pool, origin, base, id) {
  let page = null;
  let step = "开页";
  let settled = false;
  let timedOut = false;
  const watchdog = setTimeout(() => {
    if (settled || !page) return;
    timedOut = true;
    page.close().catch(() => {});
  }, ENTRY_TIMEOUT_MS);
  const at = async (name, fn) => {
    step = name;
    return fn();
  };
  try {
    page = await Promise.race([pool.browser.newPage(), sleep(ENTRY_TIMEOUT_MS).then(() => null)]);
    if (!page) throw new Error(`开页超过 ${ENTRY_TIMEOUT_MS / 1000} 秒`);
    await at("视口", () => page.setViewport(DESKTOP_VIEWPORT));
    await at("仿真媒体", () =>
      page.emulateMediaFeatures([
        { name: "prefers-reduced-motion", value: "reduce" },
        { name: "prefers-color-scheme", value: "dark" },
      ]),
    );
    await page.evaluateOnNewDocument((t) => localStorage.setItem("atlas-theme", t), "dark");
    if (mutation) await page.evaluateOnNewDocument(mutate, mutation);
    // 不等网络空闲:静置窗从水合起算,取样的只有文档动画,晚到的图片 / 字体分片不影响判据
    await at("导航", () => page.goto(`${origin}${base}${id}/`, { waitUntil: "domcontentloaded", timeout: 60_000 }));
    await at("字体就绪", () => page.evaluate(() => document.fonts.ready));
    await at("水合", () => page.waitForFunction(hydrated, { timeout: 20_000 }));
    const t0 = Date.now();
    const samples = [];
    for (const [i, atMs] of SAMPLE_AT.entries()) {
      await sleep(Math.max(0, atMs - (Date.now() - t0)));
      samples.push(await at(`第 ${i + 1} 次取样`, () => page.evaluate(sample, BLIP_MS)));
    }
    const smooth = await at("扫平滑滚动", () => page.evaluate(smoothScan));
    // 逐签名汇总:各次取样是否在场 → hits / consecutive(相邻两次都在场)
    const bySig = new Map();
    samples.forEach((s, i) => {
      for (const r of s.running) {
        const u = bySig.get(r.sig) ?? { sig: r.sig, inside: r.inside, ms: r.ms, blip: r.blip, present: SAMPLE_AT.map(() => false) };
        u.present[i] = true;
        bySig.set(r.sig, u);
      }
    });
    const union = [...bySig.values()]
      .map((u) => ({ ...u, hits: u.present.filter(Boolean).length, consecutive: u.present.slice(1).some((p, i) => p && u.present[i]) }))
      .sort((a, b) => a.sig.localeCompare(b.sig));
    return {
      id,
      counts: samples.map((s) => s.running.length),
      union,
      tourActive: Math.max(...samples.map((s) => s.tourActive)),
      smooth,
    };
  } catch (err) {
    throw new Error(
      timedOut ? `卡在「${step}」:超过 ${ENTRY_TIMEOUT_MS / 1000} 秒,已关页` : `卡在「${step}」:${String(err?.message ?? err).slice(0, 160)}`,
    );
  } finally {
    settled = true;
    clearTimeout(watchdog);
    if (page) await Promise.race([page.close().catch(() => {}), sleep(5_000)]);
  }
}

const describe = (r) => `${r.sig}${r.inside ? "" : "(舞台外)"}${r.ms === "infinite" ? "" : ` ${r.ms}ms`}`;

const gate = defineGate({
  name: "check-reduced-motion",
  url: import.meta.url,
  needs: { dist: true, server: true, edge: true },
  skipWithoutBrowser: true,
  pool: workers,
  preflight(ctx) {
    if (!Number.isInteger(workers) || workers < 1 || workers > 12) {
      console.error("usage: --workers 须为 1–12 的整数");
      ctx.exit(2);
    }
    if (mutation && !MUTATIONS[mutation]) {
      console.error(`usage: 未知变异名 ${mutation}(可选:${Object.keys(MUTATIONS).join(" / ")})`);
      ctx.exit(2);
    }
    if (mutation && !only.length) {
      console.error("usage: --mutate 须与 --only 同用(变异只该打在点名的那几条上)");
      ctx.exit(2);
    }
    const allIds = listEntries(join(ctx.root, "src", "content", "entries"));
    const ids = only.length ? only : allIds;
    const unknown = ids.filter((id) => !allIds.includes(id));
    if (unknown.length) {
      console.error(`未知条目 id:${unknown.join("、")}`);
      ctx.exit(2);
    }
    const ghost = [...EXEMPT.keys()].filter((id) => !allIds.includes(id));
    if (ghost.length) {
      console.error(`EXEMPT 里有已不存在的条目:${ghost.join("、")}`);
      ctx.exit(2);
    }
    if (mutation === "extra" && !ids.some((id) => EXEMPT.has(id))) {
      console.error("usage: 变异 extra 须打在 EXEMPT 里的条目上");
      ctx.exit(2);
    }
    const noPage = ids.filter((id) => !existsSync(join(ctx.dist, id, "index.html")));
    if (noPage.length) {
      ctx.fail(`dist 里没有这些条目的页面(先 build):${noPage.slice(0, 5).join("、")}${noPage.length > 5 ? "…" : ""}`);
    }
    return { ids };
  },
  async run(ctx) {
    const { ids } = ctx.pre;
    const rows = new Array(ids.length);
    let next = 0;
    let streak = 0;
    let aborted = "";
    const t0 = Date.now();
    const work = async (pool) => {
      let stalled = 0;
      while (next < ids.length && !aborted) {
        const i = next++;
        const started = Date.now();
        let row;
        try {
          row = await measure(pool, ctx.origin, ctx.base, ids[i]);
          stalled = 0;
          streak = 0;
        } catch (err) {
          row = { id: ids[i], error: String(err?.message ?? err).slice(0, 200) };
          // 同一实例连续两条都卡在开页:这个实例挂了,停用它,余下条目由别的实例接手
          stalled = row.error.includes("卡在「开页」") ? stalled + 1 : 0;
          streak += 1;
          if (streak >= ABORT_STREAK && !aborted) aborted = `连续 ${ABORT_STREAK} 条测不成,中止`;
        }
        row.ms = Date.now() - started;
        rows[i] = row;
        if ((i + 1) % 50 === 0 || i + 1 === ids.length) {
          console.error(`  … ${i + 1}/${ids.length} ${Math.round((Date.now() - t0) / 1000)}s`);
        }
        if (stalled >= 2) return;
      }
    };
    await Promise.all(ctx.pools.map(work));
    for (let i = 0; i < rows.length; i += 1) if (!rows[i]) rows[i] = { id: ids[i], error: aborted ? `未测(${aborted})` : "未测(实例退出)" };

    for (const r of rows) {
      const exempt = EXEMPT.get(r.id)?.signatures ?? [];
      // 瞬时过渡只在连续两次取样都在场时才算在跑(逐帧写样式的痕迹);非瞬时的动画一次在场就算
      r.blips = r.error ? [] : r.union.filter((u) => u.blip && !u.consecutive);
      r.running = r.error ? [] : r.union.filter((u) => !(u.blip && !u.consecutive));
      r.extra = r.running.filter((u) => !exempt.includes(u.sig)).length;
      r.exemptHit = r.running.filter((u) => exempt.includes(u.sig)).length;
      r.ok = !r.error && r.extra === 0 && r.smooth.length === 0 && r.tourActive === 0;
      const detail = [
        r.error ? `测不成:${r.error}` : "",
        r.extra ? `在跑:${r.running.filter((u) => !exempt.includes(u.sig)).map(describe).join(" | ")}` : "",
        r.error
          ? ""
          : `静置 ${SAMPLE_AT.at(-1) / 1000}s · 取样 ${SAMPLE_AT.length} · 动画 ${r.counts.join("/")}${r.exemptHit ? ` · 豁免命中 ${r.exemptHit}` : ""}${
              r.blips.length ? ` · 单次瞬时过渡 ${r.blips.length} 条不计` : ""
            }`,
        r.error ? "" : r.smooth.length ? `平滑滚动:${r.smooth.join(" ")}` : "",
        r.error ? "" : r.tourActive ? `导览在跑:${r.tourActive}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      ctx.check(`rm ${r.id}${mutation ? ` [变异 ${mutation}]` : ""}`, r.ok, detail);
    }

    const okRows = rows.filter((r) => !r.error);
    const summary = {
      mutation: mutation || null,
      entries: ids.length,
      passed: rows.filter((r) => r.ok).length,
      failed: rows.filter((r) => !r.error && !r.ok).length,
      errors: rows.filter((r) => r.error).length,
      exemptHit: okRows.filter((r) => r.exemptHit > 0).length,
      exemptUnused: okRows.filter((r) => EXEMPT.has(r.id) && r.exemptHit === 0).map((r) => r.id),
      withRunning: okRows.filter((r) => r.running.length > 0).length,
      blips: okRows.filter((r) => r.blips.length > 0).length,
      smooth: okRows.filter((r) => r.smooth.length > 0).length,
      tourActive: okRows.filter((r) => r.tourActive > 0).length,
      wallMs: Date.now() - t0,
      avgMs: Math.round(rows.reduce((s, r) => s + (r.ms ?? 0), 0) / Math.max(1, rows.length)),
    };
    const proof = ctx.writeProof(PROOF, {
      ...summary,
      recipe: {
        viewport: DESKTOP_VIEWPORT,
        theme: "dark",
        locale: "zh",
        reducedMotion: "reduce",
        sampleAt: SAMPLE_AT,
        clockShim: false,
        screenshots: false,
        exempt: Object.fromEntries(EXEMPT),
        workers,
      },
      rows,
    });
    console.log(
      `减动效静置态 校核 ${ids.length} 条:通过 ${summary.passed}(豁免命中 ${summary.exemptHit})· 违规 ${summary.failed} · 测不成 ${summary.errors} · 撞见单次瞬时过渡 ${summary.blips} 条(不计)· 静置窗 ${SAMPLE_AT.at(-1) / 1000}s × 取样 ${SAMPLE_AT.length} · 墙钟 ${(summary.wallMs / 1000).toFixed(0)}s · 单条均 ${summary.avgMs}ms${summary.exemptUnused.length ? ` · 豁免未命中:${summary.exemptUnused.join(" ")}` : ""}${mutation ? ` · 变异 ${mutation}(${MUTATIONS[mutation]})` : ""} · 证据 ${proof}`,
    );
    return { ok: ctx.failures.length === 0 };
  },
});

process.exit(await runGates([gate]));
