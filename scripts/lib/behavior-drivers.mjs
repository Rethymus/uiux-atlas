// 打断门禁的条目驱动(V20 运行档)。门禁本体与条目无关:时钟冻结态注入、逐行对拍、
// 时间流逝只许触发计时器行、每一步核不变量。这里只放条目专属知识——按钮选择器、参数控件、
// 计时器语义、不变量的可观测口径。新增种子条目 = 在此登记一个驱动,不改门禁。
//
// 约定(驱动须满足,门禁据此判定):
//   injectable    可由台架直接注入的契约事件
//   timerEvent    由时间流逝产生的契约事件(门禁在期限那一毫秒核对它)
//   lifecycle     由生命周期产生、台架不注入的契约事件(如 unmount)
//   coverage      矩阵必须写全的(状态 × 可注入事件)组合——静态覆盖检查据此判定矩阵有没有漏行
//   probe         读当前可观测状态;state 必须等于 data-behavior-state
//   applicable    该事件在此读数下是否可能发生(不可能 = 跳过,不算缺口)
//   inject        注入动作;返回 { applied, info }
//   timerAfter    一次注入之后计时器的状态(armed / deadline);deadline 不变就原样返回
//   holdsDeadline 这次注入是否声明「不动已武装的期限」(进度保持;真伪在到期那一刻兑现)
//   postChecks    注入后的条目专属断言(焦点困住这类不在状态里的事实)
//   afterTransition 一次转移落定后的驱动自有记账(门禁不解释 bag 里有什么)
//   invariants    任意时刻都必须成立的断言
//
// 驱动拿到的 ctx:{ rng, now(虚拟时刻), state(注入前), next(注入后;timerAfter / afterTransition 才有),
//                  armed, deadline, probe(注入前读数), bag }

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
    // param-change:三个参数轮着来,取随机一个
    const which = ["showSpinner", "allowCancel", "busyDuration"][Math.floor(ctx.rng() * 3)];
    if (which === "busyDuration") {
      const next = 1 + Math.floor(ctx.rng() * 5);
      const value = next === ctx.probe.busyDurationS ? (next % 5) + 1 : next;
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

export const BEHAVIOR_DRIVERS = { [blockingLoadingDriver.id]: blockingLoadingDriver };
