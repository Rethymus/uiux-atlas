// 行为门禁的运行核(V20 阶段 4 抽出;行为门禁与盲复刻门禁共用)。
// 一次运行:新开页面 → 冻结时钟 → 循环「时间流逝 → 注入事件」,逐步对拍矩阵与不变量。
// 本体与条目无关、与被测页面无关:条目专属知识在驱动(scripts/lib/behavior-drivers.mjs),
// 页面来源由 target 决定(条目页 / 复刻件)。
import { bumpClock, clockNow, installClockShim, settle } from "./clock-shim.mjs";
import { installTimelineShim } from "./timeline-shim.mjs";
import { mulberry32 } from "../../src/lib/demo-kit/random.ts";

export const EVENTS_PER_RUN = 12;
export const MAX_GAP_MS = 1500;
/** 流逝期的观测粒度:状态改变是黏着的(不会自己变回去),粗粒度照样逮得到;期限处另做 ±1ms 精查 */
export const TICK_MS = 100;
/** 覆盖导向概率:当前状态下还有本次运行没打过的组合时,以这个概率优先挑它,其余均匀随机 */
export const STEER = 0.75;

/** React 岛屿水合标记:React 给它接管的每个宿主节点挂 __reactFiber$ 键(开发与生产构建同款) */
export const HYDRATED = (sel) => {
  const el = document.querySelector(sel);
  return !!el && Object.keys(el).some((k) => k.startsWith("__reactFiber$"));
};

/** 矩阵行的 guard 求值:只有 reduced-motion 由门禁求值,其余视为说明性注记 */
export const guardHolds = (guard, rm) => {
  if (!guard) return true;
  if (guard === "reduced-motion: on") return rm === true;
  if (guard === "reduced-motion: off") return rm === false;
  return true;
};

/**
 * 一次运行:种子确定的事件序列(模糊);或按 script 逐步执行(覆盖路径,确定性保证「过渡态 × 事件」
 * 这类随机很难撞到的组合)。返回轨迹与违例。target 缺省 = dist 里的条目页(等岛屿水合);
 * { url, replica: true } = 任意 URL 的复刻件(纯 DOM,不等水合)。coverage 为全门禁累计命中(双跑轨迹相同,计两遍)。
 * script 步骤:{ rm: boolean } 设 RM / { inject: 事件 } 注入 / { complete: true } 推进到期限。
 */
export async function fuzzRun(ctx, id, schema, driver, seed, coverage, script = null, target = null) {
  const page = await ctx.openPage({ viewport: { width: 1440, height: 900, deviceScaleFactor: 1 } });
  const run = { seed, initial: null, transitions: [], expiries: 0, holds: 0, skipped: 0, violations: [], errors: [] };
  try {
    page.on("pageerror", (e) => run.errors.push(`pageerror:${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") run.errors.push(`console.error:${m.text()}`);
    });
    const cdp = await page.createCDPSession();
    await cdp.send("Page.enable");
    await installClockShim(cdp);
    if (driver.timeline) await installTimelineShim(cdp);
    await page.goto(target?.url ?? `${ctx.origin}${ctx.base}${id}/`, { waitUntil: "load", timeout: 60_000 });
    await page.waitForSelector("[data-behavior-state]", { timeout: 30_000 });
    if (!target?.replica) await page.waitForFunction(HYDRATED, { polling: "raf", timeout: 30_000 }, "[data-behavior-state]");
    await settle(page);

    const states = new Set(schema.behavior.states.map((s) => s.name));
    const rows = schema.behavior.interruptions.rows;
    const hasRow = (from, on, to, rm) => rows.some((r) => r.from === from && r.on === on && r.to === to && guardHolds(r.guard, rm));
    const rng = mulberry32(seed);
    const bag = {};
    const seen = new Set();
    const st = { now: await clockNow(page), armed: false, deadline: null, state: null, rm: false };
    const ctxOf = (p, next = st.state) => ({ rng, page, now: st.now, state: st.state, next, rm: p.rmMedia, armed: st.armed, deadline: st.deadline, probe: p, bag });
    const bad = (msg) => run.violations.push(msg);
    const bump = (key) => {
      seen.add(key);
      coverage.set(key, (coverage.get(key) ?? 0) + 1);
    };
    const read = async (label) => {
      const p = await driver.probe(page);
      st.rm = p.rmMedia;
      for (const b of driver.invariants(p, ctxOf(p))) bad(`${label}:${b}`);
      return p;
    };
    /** 推进一步时间:JS 时钟前进 ms(顺手摘掉站点级自主行为的定时器);驱动接管的那条时间线(scrub 轨)同步前进;然后沉降 */
    const advance = async (ms) => {
      await bumpClock(page, ms);
      const finished = await driver.afterStep?.(page, ms, st);
      await settle(page);
      if (finished) await settle(page);
    };
    /** 时间流逝到虚拟时刻 to:未武装或未到期,状态不得自发改变 */
    const elapse = async (to, label) => {
      while (st.now < to && run.violations.length === 0) {
        await advance(Math.min(TICK_MS, to - st.now));
        st.now = await clockNow(page);
        const q = await read(label);
        if (q.state !== st.state) bad(`时间流逝致状态自发改变:${st.state} → ${q.state} @${st.now}ms(${label})`);
      }
    };

    const first = await read("初始");
    st.state = first.state;
    run.initial = first.state;
    if (!states.has(first.state)) bad(`初始态 "${first.state}" 不在契约 states 内`);

    /** 注入一次事件并逐行对拍;返回是否真的注入了(不适用 / 未命中控件 = 没注入) */
    const injectEvent = async (event, withProps) => {
      const p = await driver.probe(page);
      if (!driver.applicable(event, p)) return false;
      const from = p.state;
      const res = await driver.inject(page, event, { ...ctxOf(p), with: withProps });
      if (!res.applied) return false;
      await settle(page);
      await settle(page);
      const q = await read(`注入 ${event}`);
      await settle(page);
      const late = await driver.probe(page);
      if (late.state !== q.state) bad(`注入 ${event} 后状态晚到:${q.state} → ${late.state}`);
      if (!states.has(q.state)) bad(`未知状态 "${String(q.state)}"`);
      else if (!hasRow(from, event, q.state, q.rmMedia)) bad(`矩阵外转移:${from} --${event}--> ${q.state}(rm=${q.rmMedia})@${st.now}ms`);
      for (const b of driver.postChecks(event, p, q, { ...ctxOf(p), info: res.info })) bad(`注入 ${event}:${b}`);
      // 计时器:由驱动按「注入后的真实读数」给出(scrub 轨的期限直接读自动画,不靠建模)
      const next = await driver.timerAfter(event, res.info, ctxOf(p, q.state));
      if (st.armed && next.armed && next.deadline === st.deadline && driver.holdsDeadline(event)) run.holds += 1;
      st.armed = next.armed;
      st.deadline = next.deadline;
      st.state = q.state;
      driver.afterTransition?.(from, event, q.state, ctxOf(q, q.state));
      bump(`${from}|${event}`);
      run.transitions.push({ t: st.now, event, from, to: q.state, armed: st.armed, deadline: st.deadline, info: res.info });
      return true;
    };
    /** 到期:期限前 1ms 仍是原状态,到点那一毫秒必须走计时器行 */
    const expire = async () => {
      await elapse(st.deadline - 1, "到期前");
      if (run.violations.length) return;
      await advance(1);
      st.now = await clockNow(page);
      const q = await read("到期");
      run.expiries += 1;
      bump(`${st.state}|${driver.timerEvent}`);
      if (!hasRow(st.state, driver.timerEvent, q.state, st.rm)) bad(`到期未走计时器行:${st.state} --${driver.timerEvent}--> ${q.state} @${st.now}ms`);
      run.transitions.push({ t: st.now, event: driver.timerEvent, from: st.state, to: q.state, armed: false, deadline: null });
      driver.afterTransition?.(st.state, driver.timerEvent, q.state, ctxOf(q, q.state));
      st.armed = false;
      st.deadline = null;
      st.state = q.state;
    };

    if (script) {
      for (const step of script) {
        if (run.violations.length) break;
        if (step.rm !== undefined) {
          await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: step.rm ? "reduce" : "no-preference" }]);
          await settle(page);
          await settle(page);
          await read("设 RM");
        } else if (step.complete) await expire();
        else if (step.inject) await injectEvent(step.inject, step.with);
      }
    } else {
      for (let i = 0; i < EVENTS_PER_RUN && run.violations.length === 0; i++) {
        const target = st.now + Math.floor(rng() * (driver.maxGapMs ?? MAX_GAP_MS));
        if (st.armed && target >= st.deadline) {
          await expire();
          await elapse(target, "到期后");
        } else {
          await elapse(target, "流逝");
        }
        if (run.violations.length) break;

        const p = await driver.probe(page);
        const possible = driver.injectable.filter((ev) => driver.applicable(ev, p));
        if (possible.length === 0) {
          run.skipped += 1;
          continue;
        }
        // 覆盖导向只看「本次运行还没打过的组合」:种子的随机流不依赖全局进度,双跑才可能逐条一致
        const fresh = possible.filter((ev) => !seen.has(`${p.state}|${ev}`));
        const pool = fresh.length > 0 && rng() < STEER ? fresh : possible;
        const event = pool[Math.floor(rng() * pool.length)];
        if (!(await injectEvent(event))) run.skipped += 1;
      }
    }
    if (run.violations.length === 0) await read("终检");
  } catch (err) {
    run.violations.push(`台架异常:${err?.message ?? err}`);
  } finally {
    await page.close().catch(() => {});
  }
  return run;
}

export const firstDiff = (a, b) => {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const x = JSON.stringify(a[i] ?? null);
    const y = JSON.stringify(b[i] ?? null);
    if (x !== y) return `第 ${i + 1} 条:A ${x} / B ${y}`;
  }
  return "";
};
