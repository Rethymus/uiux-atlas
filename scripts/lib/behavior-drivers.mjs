// 打断门禁的条目驱动(V20 运行档)。门禁本体与条目无关:时钟冻结态注入、逐行对拍、
// 时间流逝只许触发计时器行、每一步核不变量。这里只放条目专属知识——按钮选择器、参数控件、
// 计时器语义、不变量的可观测口径。新增种子条目 = 在此登记一个驱动,不改门禁。
//
// 约定(驱动须满足,门禁据此判定):
//   timeline      true = 该条目的完成判据在文档时间线上(视图过渡):门禁装时间线垫片,
//                 过渡动画冻结于 0,由 afterStep 逐步推进、到终点才 finish
//   injectable    可由台架直接注入的契约事件
//   timerEvent    由时间流逝产生的契约事件(门禁在期限那一毫秒核对它)
//   lifecycle     由生命周期产生、台架不注入的契约事件(如 unmount)
//   coverage      矩阵必须写全的(状态 × 可注入事件)组合——静态覆盖检查据此判定矩阵有没有漏行
//   maxGapMs      流逝间隔上限(缺省 1500ms);过渡短的条目压短,随机事件才更容易落在过渡中
//   paths         覆盖路径:逐步脚本({ rm } / { inject } / { complete }),确定性走通「过渡态 × 事件」
//                 这类随机很难撞到的组合,每步核同一套断言
//   probe         读当前可观测状态;state 必须等于 data-behavior-state,rmMedia 必须如实
//   applicable    该事件在此读数下是否可能发生(不可能 = 跳过,不算缺口)
//   inject        注入动作;返回 { applied, info }
//   timerAfter    一次注入之后计时器的状态(armed / deadline);deadline 不变就原样返回;
//                 scrub 轨条目直接读动画的真实读数,不靠建模
//   afterStep     JS 时钟每前进一步,驱动接管的那条时间线同步前进;返回 true = 这一拍完成了过渡
//   holdsDeadline 这次注入是否声明「不动已武装的期限」(进度保持;真伪在到期那一刻兑现)
//   postChecks    注入后的条目专属断言(焦点这类不在状态里的事实)
//   afterTransition 一次转移落定后的驱动自有记账(门禁不解释 bag 里有什么)
//   invariants    任意时刻都必须成立的断言
//
// 驱动拿到的 ctx:{ rng, page, now(虚拟时刻), state(注入前), next(注入后), rm, armed, deadline,
//                  probe(注入前读数), info(注入结果;postChecks 才有), bag }

import { advanceTimeline, timelineRemaining } from "./timeline-shim.mjs";

const click = (page, sel) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return false;
    el.click();
    return true;
  }, sel);

/** 面板枚举参数:切到另一档(点当前未按下的那颗) */
const toggleEnum = (page, name) =>
  page.evaluate((n) => {
    const b = document.querySelector(`.enum-seg[aria-label="${n}"] button[aria-pressed="false"]`);
    if (!b) return false;
    b.click();
    return true;
  }, name);

/** 面板滑杆:按 min/max 定位,走原生 setter + input/change(受控组件认这条) */
const setRange = (page, min, max, value) =>
  page.evaluate(
    ({ min, max, value }) => {
      const el = [...document.querySelectorAll('input[type="range"]')].find((r) => r.min === min && r.max === max);
      if (!el) return false;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(value));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    },
    { min, max, value },
  );

/** 阻断式加载(components/blocking-loading)——契约见该条 schema.behavior */
export const blockingLoadingDriver = {
  id: "components/blocking-loading",
  injectable: ["cancel", "reload", "param-change", "rm-toggle", "focus-escape"],
  timerEvent: "complete",
  lifecycle: ["unmount"],
  coverage: [
    ["blocked", "cancel"],
    ["blocked", "reload"],
    ["blocked", "param-change"],
    ["blocked", "rm-toggle"],
    ["blocked", "focus-escape"],
    ["idle", "reload"],
    ["idle", "param-change"],
    ["idle", "rm-toggle"],
  ],
  paths: [
    // 4000ms 忙档:与站点闲置导览同长的计时器不得被台架误摘(台架以 __ATLAS_BENCH__ 关导览,不按时长摘定时器)
    [{ inject: "cancel" }, { inject: "param-change", with: { param: "busyDuration", value: 4 } }, { inject: "reload" }, { complete: true }],
    // 不困死:手动态失去取消出路 → 自动武装忙档计时器(随机种子撞不到,变异测试漏网后补的确定性路径)
    [{ inject: "param-change", with: { param: "allowCancel", value: "off" } }, { complete: true }],
    // 期限保持:忙档中途改时长不重置计时器,仍按武装时的 2s 完成
    [{ inject: "cancel" }, { inject: "reload" }, { inject: "param-change", with: { param: "busyDuration", value: 5 } }, { complete: true }],
  ],
  async probe(page) {
    return page.evaluate(() => {
      const root = document.querySelector("[data-behavior-state]");
      const overlay = document.querySelector(".bl-overlay");
      const active = document.activeElement;
      const range = [...document.querySelectorAll('input[type="range"]')].find((r) => r.min === "1" && r.max === "5");
      const enumIndex = (name) => [...document.querySelectorAll(`.enum-seg[aria-label="${name}"] button`)].findIndex((b) => b.getAttribute("aria-pressed") === "true");
      return {
        state: root?.getAttribute("data-behavior-state") ?? null,
        overlay: !!overlay,
        cancelBtn: !!overlay?.querySelector("button"),
        reloadDisabled: document.querySelector(".bl-content .bl-btn")?.disabled ?? null,
        bodyOverflow: document.body.style.overflow,
        focusInOverlay: !!overlay && !!active && overlay.contains(active),
        ring: !!document.querySelector(".bl-ring"),
        text: document.querySelector(".bl-text")?.textContent ?? "",
        busyDurationS: range ? Number(range.value) : null,
        // options 顺序 = schema(on, off)
        allowCancel: enumIndex("allowCancel") === 1 ? "off" : "on",
        showSpinner: enumIndex("showSpinner") === 1 ? "off" : "on",
        rmMedia: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      };
    });
  },
  applicable(event, p) {
    if (event === "cancel") return p.overlay && p.cancelBtn;
    if (event === "focus-escape") return p.overlay;
    return true;
  },
  async inject(page, event, ctx) {
    if (event === "cancel") return { applied: await click(page, ".bl-overlay button"), info: {} };
    if (event === "reload") return { applied: await click(page, ".bl-content .bl-btn"), info: { durationS: ctx.probe.busyDurationS } };
    if (event === "rm-toggle") {
      const rm = !ctx.probe.rmMedia;
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: rm ? "reduce" : "no-preference" }]);
      return { applied: true, info: { rm } };
    }
    if (event === "focus-escape") {
      if (ctx.rng() < 0.5) await page.keyboard.press("Tab");
      else {
        await page.keyboard.down("Shift");
        await page.keyboard.press("Tab");
        await page.keyboard.up("Shift");
      }
      return { applied: true, info: {} };
    }
    // param-change:三个参数轮着来,取随机一个(覆盖路径可点名参数与取值)
    const which = ctx.with?.param ?? ["showSpinner", "allowCancel", "busyDuration"][Math.floor(ctx.rng() * 3)];
    if (which === "busyDuration") {
      const next = 1 + Math.floor(ctx.rng() * 5);
      const value = ctx.with?.value ?? (next === ctx.probe.busyDurationS ? (next % 5) + 1 : next);
      return { applied: await setRange(page, "1", "5", value), info: { param: which, value } };
    }
    return { applied: await toggleEnum(page, which), info: { param: which, value: ctx.probe[which] === "on" ? "off" : "on" } };
  },
  timerAfter(event, info, ctx) {
    // 计时器单源 + 进度保持:重载生效(idle → blocked)按注入时的时长武装,阻断期间重载被拒、不武装;
    // 取消清零;忙档中途改参数不动期限
    if (event === "reload") return ctx.state === "idle" && ctx.next === "blocked" ? { armed: true, deadline: ctx.now + info.durationS * 1000 } : { armed: ctx.armed, deadline: ctx.deadline };
    if (event === "cancel") return { armed: false, deadline: null };
    if (event === "param-change" && info.param === "allowCancel" && info.value === "off" && ctx.state === "blocked" && !ctx.armed) {
      return { armed: true, deadline: ctx.now + ctx.probe.busyDurationS * 1000 }; // 不困死
    }
    return { armed: ctx.armed, deadline: ctx.deadline };
  },
  holdsDeadline(event) {
    return event === "param-change";
  },
  postChecks(event, before, after, ctx) {
    const bad = [];
    // 焦点困住:自重载接管起,出逃被拉回;静置态不接管
    if (event === "focus-escape" && ctx.bag.tookOver && before.focusInOverlay && !after.focusInOverlay) bad.push("接管期间 Tab 出逃未被拉回遮罩");
    if (event === "reload" && before.state === "idle" && after.state === "blocked" && !after.focusInOverlay) bad.push("重载触发后焦点未移入遮罩");
    return bad;
  },
  afterTransition(from, on, to, ctx) {
    ctx.bag.tookOver = on === "reload" ? true : to === "idle" ? false : ctx.bag.tookOver;
  },
  invariants(p) {
    const bad = [];
    if (p.state === "blocked") {
      if (!p.overlay || p.reloadDisabled !== true || p.bodyOverflow !== "hidden") bad.push("blocked 须遮罩在场、重载钮禁用、滚动锁生效");
      // RM 覆盖:圆环隐藏、文字在场;非 RM 且开了转圈则圆环在场
      if (p.rmMedia && (p.ring || !p.text)) bad.push("RM 覆盖:圆环须隐藏、文字须在场");
      if (!p.rmMedia && p.showSpinner === "on" && !p.ring) bad.push("非 RM 下圆环缺席");
    } else if (p.state === "idle") {
      if (p.overlay || p.reloadDisabled !== false || p.bodyOverflow !== "") bad.push("idle 须遮罩撤除、重载钮可用、滚动恢复");
      if (p.ring) bad.push("idle 下圆环不得残留");
    } else bad.push(`未知状态 "${String(p.state)}"`);
    return bad;
  },
};

const clickAny = (page, sel, rng) =>
  page.evaluate(
    ({ sel, pick }) => {
      const els = [...document.querySelectorAll(sel)];
      const el = els[Math.floor(pick * els.length)];
      if (!el) return false;
      el.click();
      return true;
    },
    { sel, pick: rng() },
  );

/** 视图过渡(motion/view-transitions)——契约见该条 schema.behavior;完成判据在文档时间线上,由 scrub 轨接管 */
export const MORPH_GROUP = "::view-transition-group(vt-card)";
export const DURATIONS = [100, 200, 300, 500, 800];
const clickNth = (page, sel, i) =>
  page.evaluate(
    ({ sel, i }) => {
      const el = document.querySelectorAll(sel)[i];
      if (!el) return false;
      el.click();
      return true;
    },
    { sel, i },
  );
export const viewTransitionsDriver = {
  id: "motion/view-transitions",
  timeline: true,
  injectable: ["open", "back", "param-change", "rm-toggle"],
  timerEvent: "complete",
  lifecycle: ["unmount"],
  coverage: [
    ["idle", "open"],
    ["idle", "param-change"],
    ["idle", "rm-toggle"],
    ["entering", "back"],
    ["entering", "param-change"],
    ["entering", "rm-toggle"],
    ["entered", "back"],
    ["entered", "param-change"],
    ["entered", "rm-toggle"],
    ["exiting", "open"],
    ["exiting", "param-change"],
    ["exiting", "rm-toggle"],
  ],
  /** 过渡只有 100–800ms,流逝间隔压短,随机事件才更容易落在过渡中 */
  maxGapMs: 600,
  /** 覆盖路径:每条对应 coverage 里的一组(过渡态 × 事件 靠随机很难撞到,脚本确定性走通) */
  paths: [
    [{ rm: false }, { inject: "open" }],
    [{ inject: "param-change" }],
    [{ inject: "rm-toggle" }],
    [{ rm: false }, { inject: "open" }, { inject: "back" }],
    [{ rm: false }, { inject: "open" }, { inject: "param-change" }],
    [{ rm: false }, { inject: "open" }, { inject: "param-change", with: { param: "duration" } }],
    [{ rm: false }, { inject: "open" }, { inject: "rm-toggle" }],
    [{ rm: true }, { inject: "open" }],
    [{ rm: false }, { inject: "open" }, { complete: true }, { inject: "back" }],
    [{ rm: true }, { inject: "open" }, { inject: "back" }],
    [{ rm: false }, { inject: "open" }, { complete: true }, { inject: "param-change" }],
    [{ rm: false }, { inject: "open" }, { complete: true }, { inject: "rm-toggle" }],
    [{ rm: false }, { inject: "open" }, { complete: true }, { inject: "back" }, { inject: "open" }],
    // 同一张卡:返回途中再点它(被顶掉的旧过渡不得摘掉新过渡刚赋的名字)
    [{ rm: false }, { inject: "open", with: { card: 0 } }, { complete: true }, { inject: "back" }, { inject: "open", with: { card: 0 } }],
    [{ rm: false }, { inject: "open" }, { complete: true }, { inject: "back" }, { inject: "param-change" }],
    [{ rm: false }, { inject: "open" }, { complete: true }, { inject: "back" }, { inject: "param-change", with: { param: "duration" } }],
    [{ rm: false }, { inject: "open" }, { complete: true }, { inject: "back" }, { inject: "rm-toggle" }],
    // fade 全程不赋名:两个方向的过渡里都不得出现具名 morph 组
    [{ rm: false }, { inject: "param-change", with: { param: "mode" } }, { inject: "open" }],
    [{ rm: false }, { inject: "param-change", with: { param: "mode" } }, { inject: "open" }, { complete: true }, { inject: "back" }],
  ],
  async probe(page) {
    return page.evaluate((group) => {
      const root = document.querySelector("[data-behavior-state]");
      const hero = document.querySelector(".vt-hero");
      const active = document.activeElement;
      const held = window.__tl?.held ?? [];
      const pseudos = held.map((a) => a.effect.pseudoElement);
      return {
        state: root?.getAttribute("data-behavior-state") ?? null,
        hero: !!hero,
        cards: document.querySelectorAll(".vt-card").length,
        focusInHero: !!hero && !!active && hero.contains(active),
        focusOnCard: active?.classList?.contains("vt-card") === true,
        names: document.querySelectorAll(".vt-name").length,
        held: held.length,
        elapsed: held.length ? Math.min(...held.map((a) => a.currentTime)) : null,
        remaining: held.length ? Math.max(...held.map((a) => a.effect.getComputedTiming().endTime - a.currentTime)) : null,
        // vt-card 的三种伪元素:具名组(两侧都有才生成组动画)、旧侧快照、新侧快照
        morphGroup: pseudos.includes(group),
        vtOld: pseudos.includes("::view-transition-old(vt-card)"),
        vtNew: pseudos.includes("::view-transition-new(vt-card)"),
        pseudos: [...new Set(pseudos)].sort().join(" "),
        rmMedia: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        mode: [...document.querySelectorAll('.enum-seg[aria-label="mode"] button')].findIndex((b) => b.getAttribute("aria-pressed") === "true") === 1 ? "fade" : "morph",
        durationMs: Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vt-duration")) || null,
      };
    }, MORPH_GROUP);
  },
  applicable(event, p) {
    if (event === "open") return p.cards > 0;
    if (event === "back") return p.hero;
    return true;
  },
  async inject(page, event, ctx) {
    if (event === "open" || event === "back") {
      ctx.bag.modeAtStart = ctx.probe.mode;
      const open = () => (ctx.with?.card !== undefined ? clickNth(page, ".vt-card", ctx.with.card) : clickAny(page, ".vt-card", ctx.rng));
      const applied = event === "back" ? await click(page, ".vt-back") : await open();
      return { applied, info: ctx.with?.card !== undefined ? { card: ctx.with.card } : {} };
    }
    if (event === "rm-toggle") {
      const rm = !ctx.probe.rmMedia;
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: rm ? "reduce" : "no-preference" }]);
      return { applied: true, info: { rm } };
    }
    // param-change:时长 / 缓动 / 模式轮着来,取随机一个(覆盖路径可点名)
    const which = ctx.with?.param ?? ["duration", "easing", "mode"][Math.floor(ctx.rng() * 3)];
    if (which === "duration") {
      const pool = DURATIONS.filter((d) => d !== ctx.probe.durationMs);
      const value = pool[Math.floor(ctx.rng() * pool.length)];
      return { applied: await setRange(page, "100", "800", value), info: { param: which, value } };
    }
    if (which === "easing") return { applied: await clickAny(page, ".bezier-presets.enum-seg button[aria-pressed='false']", ctx.rng), info: { param: which } };
    return { applied: await toggleEnum(page, "mode"), info: { param: which, value: ctx.probe.mode === "morph" ? "fade" : "morph" } };
  },
  async timerAfter(event, info, ctx) {
    // 期限直接读被冻结的动画:改时长即时生效、其余不动,都由真实读数说话
    const remaining = await timelineRemaining(ctx.page);
    return remaining === null ? { armed: false, deadline: null } : { armed: true, deadline: ctx.now + remaining };
  },
  async afterStep(page, ms) {
    return advanceTimeline(page, ms);
  },
  holdsDeadline() {
    return false; // 时长改动按设计即时挪动期限(已过时间保持),不是「期限保持」
  },
  postChecks(event, before, after, ctx) {
    const bad = [];
    // 焦点随视图走:切换生效后,进入 = 焦点在主图内,返回 = 焦点在来源卡片上(过渡中重入同样成立)
    if (event === "open" && (after.state === "entering" || after.state === "entered") && !after.focusInHero) bad.push("进入详情后焦点未落在主图容器");
    if (event === "back" && (after.state === "exiting" || after.state === "idle") && !after.focusOnCard) bad.push("返回列表后焦点未回到来源卡片");
    // 过渡中改参数:不打断过渡,已过时间保持;时长即时生效,缓动/模式不动进行中的过渡
    if (event === "param-change" && before.held > 0 && after.held > 0) {
      if (after.elapsed !== before.elapsed) bad.push("过渡中改参数重置了已过时间");
      if (ctx.info.param === "duration") {
        const expect = ctx.info.value - before.elapsed;
        if (Math.abs(after.remaining - expect) > 1e-6) bad.push(`时长改动未即时生效:期望余 ${expect}ms,实测 ${after.remaining}ms`);
      } else if (after.remaining !== before.remaining) bad.push(`${ctx.info.param} 改动影响了进行中的过渡`);
    }
    return bad;
  },
  invariants(p, ctx) {
    const bad = [];
    const moving = p.state === "entering" || p.state === "exiting";
    if (p.state === "entering" || p.state === "entered") {
      if (!p.hero || p.cards !== 0) bad.push(`${p.state} 须只有详情主图`);
      if (!p.focusInHero) bad.push(`${p.state} 焦点须在详情主图内`);
    } else if (moving || p.state === "idle") {
      if (p.cards !== 4 || p.hero) bad.push(`${p.state} 须只有卡片列表`);
    } else bad.push(`未知状态 "${String(p.state)}"`);
    if (moving && p.held === 0) bad.push(`${p.state} 须有被冻结的过渡动画`);
    if (!moving && p.held !== 0) bad.push(`${p.state} 不得残留过渡动画`);
    if (p.names > 1) bad.push(`共享 view-transition-name 须唯一(实测 ${p.names} 个持有者)`);
    if (p.rmMedia && moving) bad.push("RM 下不得存在过渡态");
    if (p.held > 0) {
      // morph = 旧侧卡片与新侧主图共享名字(组、旧、新三类快照齐全);fade = 全程不赋名(连单侧快照都不得有)
      const morph = ctx.bag.modeAtStart === "morph";
      if (morph && !(p.morphGroup && p.vtOld && p.vtNew)) bad.push(`morph 模式的过渡须两侧都有具名快照(冻结的伪元素:${p.pseudos})`);
      if (!morph && (p.morphGroup || p.vtOld || p.vtNew)) bad.push(`fade 模式全程不赋名,过渡里不得出现 vt-card 快照(冻结的伪元素:${p.pseudos})`);
    }
    return bad;
  },
};

const pickEnum = (page, name, idx) =>
  page.evaluate(
    ({ name, idx }) => {
      const b = document.querySelectorAll(`.enum-seg[aria-label="${name}"] button`)[idx];
      if (!b) return false;
      b.click();
      return true;
    },
    { name, idx },
  );
const clickText = (page, sel, text, allowDisabled = false) =>
  page.evaluate(
    ({ sel, text, allowDisabled }) => {
      const el = [...document.querySelectorAll(sel)].find((b) => (b.textContent ?? "").includes(text));
      if (!el || (el.disabled && !allowDisabled)) return false;
      el.click();
      return true;
    },
    { sel, text, allowDisabled },
  );

/** 流式落字(components/ai-streaming-response)——契约见该条 schema.behavior;完成判据是周期节拍,期限直接读垫片的定时器表 */
export const ANIM_NAME = { fadeIn: "srd-fade", blurIn: "srd-blur", slideUp: "srd-slide", off: "none" };
export const STREAM_PARAMS = {
  caretType: { kind: "enum", options: ["block", "circle", "none"] },
  animStyle: { kind: "enum", options: ["fadeIn", "blurIn", "slideUp", "off"] },
  unclosedRepair: { kind: "enum", options: ["on", "off"] },
  lockBottom: { kind: "enum", options: ["on", "off"] },
  animDurationMs: { kind: "range", min: 100, max: 300, step: 10 },
  smoothDelayMs: { kind: "range", min: 0, max: 50, step: 1 },
};
export const streamingResponseDriver = {
  id: "components/ai-streaming-response",
  injectable: ["pause", "continue", "replay", "param-change", "rm-toggle"],
  timerEvent: "complete",
  lifecycle: [], // 契约未声明 unmount 行
  coverage: [
    ["streaming", "pause"],
    ["streaming", "replay"],
    ["streaming", "param-change"],
    ["streaming", "rm-toggle"],
    ["paused", "continue"],
    ["paused", "replay"],
    ["paused", "param-change"],
    ["paused", "rm-toggle"],
    ["done", "replay"],
    ["done", "continue"],
    ["done", "param-change"],
    ["done", "rm-toggle"],
  ],
  paths: [
    [{ inject: "pause" }],
    [{ inject: "replay" }],
    [{ inject: "param-change" }],
    [{ inject: "rm-toggle" }],
    [{ inject: "pause" }, { inject: "continue" }],
    [{ inject: "pause" }, { inject: "replay" }],
    [{ inject: "pause" }, { inject: "param-change" }],
    [{ inject: "pause" }, { inject: "rm-toggle" }],
    [{ inject: "pause" }, { inject: "continue" }, { complete: true }, { inject: "replay" }],
    [{ inject: "pause" }, { inject: "continue" }, { complete: true }, { inject: "continue" }],
    [{ inject: "pause" }, { inject: "continue" }, { complete: true }, { inject: "param-change" }],
    [{ inject: "pause" }, { inject: "continue" }, { complete: true }, { inject: "rm-toggle" }],
    // 节拍中途变更:进度保持、新周期即时生效;RM 下的参数变更
    [{ inject: "param-change", with: { param: "smoothDelayMs", value: 25 } }],
    [{ rm: true }, { inject: "param-change" }],
  ],
  async probe(page) {
    return page.evaluate((animName) => {
      const root = document.querySelector("[data-behavior-state]");
      const body = document.querySelector(".srd-body");
      const status = document.querySelector(".srd-status")?.textContent ?? "";
      const streaming = status.match(/(\d+)\/(\d+) tokens/);
      const done = status.match(/Done · (\d+) tokens/);
      const enumIdx = (name) => [...document.querySelectorAll(`.enum-seg[aria-label="${name}"] button`)].findIndex((b) => b.getAttribute("aria-pressed") === "true");
      const rangeVal = (min, max) => {
        const r = [...document.querySelectorAll('input[type="range"]')].find((x) => x.min === min && x.max === max);
        return r ? Number(r.value) : null;
      };
      const animStyle = ["fadeIn", "blurIn", "slideUp", "off"][enumIdx("animStyle")] ?? null;
      const tok = document.querySelector(".srd-t");
      const resume = [...document.querySelectorAll(".srd-tools button")].find((b) => (b.textContent ?? "").includes("继续"));
      return {
        state: root?.getAttribute("data-behavior-state") ?? null,
        count: streaming ? Number(streaming[1]) : done ? Number(done[1]) : null,
        units: streaming ? Number(streaming[2]) : done ? Number(done[1]) : null,
        // paused 态读数行不显示计数:用已渲染 token 数守住「已落字保留」(字符数会随 unclosedRepair 的写法变,token 数不会)
        tokens: document.querySelectorAll(".srd-t").length,
        live: body?.getAttribute("data-live") ?? null,
        caret: body?.getAttribute("data-caret") ?? null,
        pinned: !document.querySelector(".srd-jump"),
        resumeDisabled: resume ? resume.disabled : null,
        tokenAnim: tok ? getComputedStyle(tok).animationName : null,
        animName: animStyle ? animName[animStyle] : null,
        // 垫片定时器表里的周期定时器(站点自身的自主定时器由台架摘除,剩下的就是 demo 的节拍)
        intervals: [...(window.__timers?.values() ?? [])].filter((t) => !t.once).map((t) => ({ iv: t.iv, next: t.next })),
        values: {
          caretType: ["block", "circle", "none"][enumIdx("caretType")] ?? null,
          animStyle,
          unclosedRepair: enumIdx("unclosedRepair") === 1 ? "off" : "on",
          lockBottom: enumIdx("lockBottom") === 1 ? "off" : "on",
          animDurationMs: rangeVal("100", "300"),
          smoothDelayMs: rangeVal("0", "50"),
        },
        rmMedia: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      };
    }, ANIM_NAME);
  },
  applicable(event, p) {
    if (event === "pause") return p.state === "streaming";
    if (event === "continue") return p.state === "paused" || (p.state === "done" && p.resumeDisabled === true);
    return true;
  },
  async inject(page, event, ctx) {
    if (event === "pause") return { applied: await clickText(page, ".srd-tools button", "停止"), info: {} };
    // done 态的「继续」钮是原生 disabled:照样点(click 落空),对拍 (done, continue → done) 这一行
    if (event === "continue") return { applied: await clickText(page, ".srd-tools button", "继续", true), info: {} };
    if (event === "replay") {
      const applied = await click(page, ".srd-tools button");
      if (applied) ctx.bag.reset = true; // 归零是重播的应有之义,先立标记再让不变量读
      return { applied, info: {} };
    }
    if (event === "rm-toggle") {
      const rm = !ctx.probe.rmMedia;
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: rm ? "reduce" : "no-preference" }]);
      return { applied: true, info: { rm } };
    }
    // param-change:六个参数轮着来(覆盖路径可点名参数与取值)
    const names = Object.keys(STREAM_PARAMS);
    const name = ctx.with?.param ?? names[Math.floor(ctx.rng() * names.length)];
    const def = STREAM_PARAMS[name];
    if (def.kind === "enum") {
      const pool = def.options.filter((o) => o !== ctx.probe.values[name]);
      const value = ctx.with?.value ?? pool[Math.floor(ctx.rng() * pool.length)];
      return { applied: await pickEnum(page, name, def.options.indexOf(value)), info: { param: name, value } };
    }
    const steps = Math.round((def.max - def.min) / def.step);
    let value = ctx.with?.value ?? def.min + Math.floor(ctx.rng() * (steps + 1)) * def.step;
    if (value === ctx.probe.values[name]) value = value === def.max ? def.min : value + def.step; // 确保值真的变了
    return { applied: await setRange(page, String(def.min), String(def.max), value), info: { param: name, value } };
  },
  async timerAfter(event, info, ctx) {
    // 周期节拍:第 r 次落字发生在「下一次到期 + (r−1) × 周期」,两个量都读垫片定时器表,不靠建模
    const p = await this.probe(ctx.page);
    const iv = Math.max(1, p.values.smoothDelayMs ?? 10);
    const mine = p.intervals.filter((t) => t.iv === iv);
    const remaining = p.units - p.count;
    if (p.state !== "streaming" || mine.length === 0 || remaining <= 0) return { armed: false, deadline: null };
    return { armed: true, deadline: Math.min(...mine.map((t) => t.next)) + (remaining - 1) * iv };
  },
  holdsDeadline() {
    return false; // 改节拍按设计挪动期限(进度保持),不是「期限保持」
  },
  postChecks(event, before, after, ctx) {
    const bad = [];
    if (event === "replay" && after.state === "streaming") {
      if (after.count !== 0) bad.push(`重播须计数归零(实测 ${after.count})`);
      if (!after.pinned) bad.push("重播须重新粘底");
    }
    if (event === "pause" && after.state === "paused" && after.tokens !== before.tokens) bad.push(`停止须保留已落字(${before.tokens} → ${after.tokens} token)`);
    if (event === "continue" && after.state === "streaming" && after.tokens !== before.tokens) bad.push(`继续须从已落字处接着流(${before.tokens} → ${after.tokens} token)`);
    if (event === "param-change" && ctx.info.param === "smoothDelayMs" && before.state === "streaming" && after.state === "streaming") {
      if (after.count !== before.count) bad.push("改节拍须保持计数进度");
      if (!after.intervals.some((t) => t.iv === Math.max(1, ctx.info.value))) bad.push(`改节拍须即时生效(期望周期 ${Math.max(1, ctx.info.value)}ms,实测 ${JSON.stringify(after.intervals)})`);
    }
    if (event === "param-change" && ctx.with?.value !== undefined && after.values[ctx.info.param] !== ctx.with.value) {
      bad.push(`参数未生效:${ctx.info.param} 期望 ${ctx.with.value},实测 ${after.values[ctx.info.param]}`);
    }
    return bad;
  },
  invariants(p, ctx) {
    const bad = [];
    const last = ctx.bag.last;
    if (p.state === "streaming") {
      if (p.live !== "true") bad.push("streaming 须 data-live=true(光标在场)");
      if (p.count === null || p.units === null) bad.push("读数行须给出 count / units");
      else if (p.count > p.units) bad.push(`计数越界 ${p.count}/${p.units}`);
      if (last?.state === "streaming" && p.count < last.count && !ctx.bag.reset) bad.push(`streaming 下计数只增不减(${last.count} → ${p.count})`);
      if (last && last.state !== "streaming" && last.tokens !== null && p.tokens !== last.tokens && !ctx.bag.reset) bad.push(`继续不得改写已落字(${last.tokens} → ${p.tokens} token)`);
    } else if (p.state === "paused" || p.state === "done") {
      if (p.live !== "false") bad.push(`${p.state} 须 data-live=false(光标移除)`);
      if (ctx.bag.hold !== undefined && p.tokens !== ctx.bag.hold) bad.push(`${p.state} 下已落字不得变化(${ctx.bag.hold} → ${p.tokens} token)`);
      if (p.state === "done" && p.count !== p.units) bad.push(`done 须计数 = 总数(${p.count}/${p.units})`);
      if (p.state === "paused" && p.resumeDisabled !== false) bad.push("paused 须「继续」钮可用");
      if (p.state === "done" && p.resumeDisabled === false) bad.push("done 须「继续」钮禁用");
    } else bad.push(`未知状态 "${String(p.state)}"`);
    // RM 覆盖:入场动画停用;非 RM 按 animStyle
    if (p.tokenAnim !== null && (p.rmMedia ? p.tokenAnim !== "none" : p.tokenAnim !== p.animName)) {
      bad.push(`入场动画与设置不符(RM=${p.rmMedia},animStyle=${p.values.animStyle},实测 ${p.tokenAnim})`);
    }
    ctx.bag.last = { state: p.state, count: p.count, tokens: p.tokens };
    ctx.bag.hold = p.state === "streaming" ? undefined : p.tokens;
    ctx.bag.reset = false;
    return bad;
  },
};

export const BEHAVIOR_DRIVERS = {
  [blockingLoadingDriver.id]: blockingLoadingDriver,
  [viewTransitionsDriver.id]: viewTransitionsDriver,
  [streamingResponseDriver.id]: streamingResponseDriver,
};
