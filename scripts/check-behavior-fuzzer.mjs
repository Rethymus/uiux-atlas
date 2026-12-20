// 行为契约门禁(V20:阶段 2 结构档 + 阶段 3 运行档;零依赖:node 内建 + gate-kit + 时钟垫片 + 时间线垫片 + 条目驱动)。
// 结构档(纯读 src/content):
//   ① 携带 behavior 的条目:states 命名唯一且 ≥2;interruptions.states/events 覆盖
//      所有 rows 引用;rows 的 from/to ∈ states、on ∈ events;invariants ≥1;
//   ② timeline(如有):tStart 递增、tEnd>tStart、终态 tEnd ≤ durationMs;
//   ③ measuredCurves(如有):每条必带 provenance(测量工件或一手 URL);
//   ④ 有驱动的条目:驱动声明的事件 ⊆ 契约 events、覆盖组合在矩阵里有行、demo 带 data-behavior-state;
//      有 behavior 无驱动的条目:如实计 runtime-tier-pending,不 FAIL。
// 运行档(打断门禁;两条时间轴各有一种确定性机制;needs dist + server + Edge):
//   JS 时钟 = 时钟冻结态注入(clock-shim):文档创建前劫持 setTimeout / setInterval / performance.now,
//     时间只在台架推进时流逝;站点级自主行为(闲置导览)由台架标志 __ATLAS_BENCH__ 关闭——会话里只剩台架注入的事件;
//   周期节拍(流式落字)= 期限直接读垫片的定时器表(下一次到期 + (剩余次数 − 1) × 周期),不靠建模;
//   文档时间线 = scrub 轨(timeline-shim,驱动声明 timeline: true 时安装):视图过渡的伪元素动画
//     一出现即冻结于 0,由台架逐步推进,到终点才 finish——「何时完成」完全由台架决定。
//   每个种子新开页面 → 等水合 → 循环「时间流逝 → 注入事件」:
//     · 时间流逝:未武装或未到期,状态不得自发改变;武装且跨过期限,必须恰在期限那一毫秒
//       走计时器行(期限前 1ms 仍是原状态,到期即转移——不早不晚);
//     · 事件注入:转移逐行命中矩阵;每步核不变量;驱动可追加条目专属断言(焦点、期限保持等);
//   矩阵行的 guard:只有 "reduced-motion: on|off" 由门禁求值,其余 guard 视为说明性注记(恒成立)。
//   种子确定(mulberry32),每个种子双跑、轨迹须逐条一致;证据落 out/behavior-fuzz-proof/。
//   运行核(一次运行的循环与对拍)在 scripts/lib/behavior-runtime.mjs,与盲复刻门禁共用。
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { defineGate, runGates } from "./lib/gate-kit.mjs";
import { BEHAVIOR_DRIVERS } from "./lib/behavior-drivers.mjs";
import { EVENTS_PER_RUN, MAX_GAP_MS, TICK_MS, firstDiff, fuzzRun } from "./lib/behavior-runtime.mjs";

// 排障旋钮(默认全量):ATLAS_FUZZ_SEEDS=1003 只跑指定种子、ATLAS_FUZZ_ONLY=<条目> 只跑指定条目——
// 复现某个失败种子时用;证据文件照常重写,提交前须全量重跑。
const RUN_SEEDS = (process.env.ATLAS_FUZZ_SEEDS ?? "1001,1002,1003,1004,1005,1006,1007,1008").split(",").map(Number);
const ONLY = process.env.ATLAS_FUZZ_ONLY ?? "";
function scanBehavior(ctx) {
  const entriesDir = join(ctx.root, "src", "content", "entries");
  const withBehavior = [];
  for (const cat of readdirSync(entriesDir, { withFileTypes: true })) {
    if (!cat.isDirectory() || cat.name.startsWith(".")) continue;
    for (const slug of readdirSync(join(entriesDir, cat.name), { withFileTypes: true })) {
      if (!slug.isDirectory()) continue;
      const p = join(entriesDir, cat.name, slug.name, "schema.json");
      let j = null;
      try {
        j = JSON.parse(readFileSync(p, "utf8"));
      } catch {
        continue;
      }
      if (j.behavior) withBehavior.push({ id: `${cat.name}/${slug.name}`, schema: j, dir: join(entriesDir, cat.name, slug.name) });
    }
  }
  return withBehavior;
}

const staticGate = defineGate({
  name: "check-behavior-fuzzer",
  url: import.meta.url,
  needs: {}, // 纯读 src/content;运行时注入层由同文件运行档承担(见 ④)
  async run(ctx) {
    const { check } = ctx;
    const withBehavior = scanBehavior(ctx);
    const driven = withBehavior.filter((e) => BEHAVIOR_DRIVERS[e.id]);
    check("fuzzer-scope", true, `携带 behavior 的条目:${withBehavior.length} 条,其中已登记驱动:${driven.length} 条(其余跳过)`);

    for (const { id, schema, dir } of withBehavior) {
      const b = schema.behavior;
      const names = b.states.map((s) => s.name);
      check(`${id} states-unique`, new Set(names).size === names.length && names.length >= 2, `${names.length} 状态`);
      const stateSet = new Set([...b.interruptions.states, ...names]);
      const badRef = b.interruptions.rows.filter((r) => !stateSet.has(r.from) || !stateSet.has(r.to) || !b.interruptions.events.includes(r.on));
      check(`${id} rows-references`, badRef.length === 0, badRef.length ? `越界引用:${JSON.stringify(badRef.slice(0, 2))}` : `${b.interruptions.rows.length} 行全部落在声明集内`);
      check(`${id} invariants`, b.interruptions.invariants.length >= 1, `${b.interruptions.invariants.length} 条不变量`);
      if (b.timeline) {
        const mono = b.timeline.states.every((s, i) => i === 0 || s.tStart >= b.timeline.states[i - 1].tStart);
        const cover = b.timeline.states[b.timeline.states.length - 1].tEnd <= b.timeline.durationMs + 1e-6;
        check(`${id} timeline-shape`, mono && cover, mono && cover ? `${b.timeline.states.length} 段单调且闭合` : "时间轴不单调或越界");
      }
      if (b.measuredCurves) {
        const noProv = b.measuredCurves.filter((c) => !c.provenance);
        check(`${id} curves-provenance`, noProv.length === 0, noProv.length ? `${noProv.length} 条缺出处` : `${b.measuredCurves.length} 条曲线均可溯源`);
      }
      const driver = BEHAVIOR_DRIVERS[id];
      if (!driver) {
        check(`${id} runtime-tier-pending`, true, "有契约、未登记驱动:运行时注入待驱动落地(诚实计数,不 FAIL)");
        continue;
      }
      const declared = new Set(b.interruptions.events);
      const unknown = [...driver.injectable, driver.timerEvent, ...driver.lifecycle].filter((e) => !declared.has(e));
      check(`${id} driver-events`, unknown.length === 0, unknown.length ? `驱动事件不在契约 events 内:${unknown.join(",")}` : `注入 ${driver.injectable.length} + 计时 ${driver.timerEvent} + 生命周期 ${driver.lifecycle.length},全部在契约 events 内`);
      const missing = driver.coverage.filter(([s, e]) => !b.interruptions.rows.some((r) => r.from === s && r.on === e));
      check(`${id} driver-coverage`, missing.length === 0, missing.length ? `矩阵缺行:${missing.map(([s, e]) => `(${s}, ${e})`).join(" ")}` : `${driver.coverage.length} 组(状态 × 可注入事件)矩阵均有行`);
      const demo = readFileSync(join(dir, "demo", "Demo.tsx"), "utf8");
      check(`${id} state-attribute`, demo.includes("data-behavior-state"), "demo 暴露 data-behavior-state(运行档对拍依据)");
    }
  },
});

const runtimeGate = defineGate({
  name: "check-behavior-fuzzer-runtime",
  url: import.meta.url,
  needs: { dist: true, server: true, edge: true },
  skipWithoutBrowser: true,
  async run(ctx) {
    const { check } = ctx;
    const driven = scanBehavior(ctx).filter((e) => BEHAVIOR_DRIVERS[e.id] && (!ONLY || e.id === ONLY));
    check("runtime-scope", driven.length > 0, `运行档条目:${driven.length} 条(${driven.map((e) => `${e.id}·${BEHAVIOR_DRIVERS[e.id].timeline ? "scrub 轨" : "时钟冻结"}`).join(" / ")})· 种子 ${RUN_SEEDS.length} 个 × ${EVENTS_PER_RUN} 次事件 · 双跑对拍`);

    for (const { id, schema } of driven) {
      const driver = BEHAVIOR_DRIVERS[id];
      const coverage = new Map();
      const runs = [];
      let errors = 0;
      for (const seed of RUN_SEEDS) {
        const a = await fuzzRun(ctx, id, schema, driver, seed, coverage);
        const b = await fuzzRun(ctx, id, schema, driver, seed, coverage);
        const diff = firstDiff(a.transitions, b.transitions) || (JSON.stringify(a.violations) === JSON.stringify(b.violations) ? "" : `违例不一致:A ${JSON.stringify(a.violations)} / B ${JSON.stringify(b.violations)}`);
        if (diff) a.violations.push(`同种子双跑不一致:${diff}`);
        errors += a.errors.length + b.errors.length;
        for (const e of a.errors.slice(0, 3)) a.violations.push(e);
        runs.push(a);
        check(
          `${id} seed-${seed}`,
          a.violations.length === 0,
          a.violations.length
            ? a.violations.slice(0, 3).join(" | ")
            : `${a.transitions.length} 次转移全部命中矩阵 · 到期 ${a.expiries} · 期限保持 ${a.holds} · 跳过 ${a.skipped} · 双跑一致`,
        );
      }
      // 覆盖路径(驱动声明):逐步脚本,确定性走通「过渡态 × 事件」这类随机很难撞到的组合
      for (const [k, path] of (driver.paths ?? []).entries()) {
        const r = await fuzzRun(ctx, id, schema, driver, 3000 + k, coverage, path);
        errors += r.errors.length;
        for (const e of r.errors.slice(0, 3)) r.violations.push(e);
        runs.push(r);
        const trace = r.transitions.map((t) => `${t.from} --${t.event}--> ${t.to}`).join(" · ");
        check(`${id} path-${k + 1}`, r.violations.length === 0, r.violations.length ? r.violations.slice(0, 3).join(" | ") : `${trace} · 违例 0`);
      }
      const gap = driver.coverage.filter(([s, e]) => !coverage.has(`${s}|${e}`));
      check(`${id} coverage`, gap.length === 0, gap.length ? `覆盖缺口:${gap.map(([s, e]) => `(${s}, ${e})`).join(" ")}` : `${driver.coverage.length} 组全部命中:${driver.coverage.map(([s, e]) => `${s}×${e}=${coverage.get(`${s}|${e}`)}`).join(" ")}`);
      check(`${id} console-clean`, errors === 0, errors ? `${errors} 条控制台错误:${runs.flatMap((r) => r.errors)[0]}` : `${RUN_SEEDS.length * 2} 次运行 0 错`);
      ctx.writeProof(`behavior-fuzz-proof/${id.replaceAll("/", "_")}.json`, {
        gate: "check-behavior-fuzzer-runtime",
        clock: driver.timeline ? "clock-shim(JS 时钟冻结)+ timeline-shim(视图过渡冻结于 0,scrub 轨推进,到终点才 finish)" : "clock-shim(时钟冻结态注入;时间流逝只在台架推进时发生)",
        entry: id,
        events: EVENTS_PER_RUN,
        maxGapMs: MAX_GAP_MS,
        tickMs: TICK_MS,
        coverage: Object.fromEntries(coverage),
        runs,
      });
    }
  },
});

process.exit(await runGates([staticGate, runtimeGate]));
