// 盲复刻的复刻件驱动(V20 阶段 4)。判定逻辑(applicable / postChecks / timerAfter / invariants / coverage / paths)
// 原样复用条目驱动——复刻件与原件过同一套验收;只换「感知 / 驱动」两层:读数只取简报里定义过的接口
// (根元素 data-behavior-state、window.__atlasParams、录制契约的 selectors),参数经 window.__atlasParam 注入。
// 简报没定义的东西(面板类名、实现内部类名)一概不读——读了就是「凭源码可验」,不是「凭简报可验」。
import { ANIM_NAME, DURATIONS, MORPH_GROUP, STREAM_PARAMS, blockingLoadingDriver, streamingResponseDriver, viewTransitionsDriver } from "./behavior-drivers.mjs";

/** 参数注入走简报约定的钩子:与用户改控件同一条代码路径(简报对复刻件的要求) */
const injectParam = (page, name, value) =>
  page.evaluate(
    ({ name, value }) => {
      if (typeof window.__atlasParam !== "function") return false;
      window.__atlasParam(name, value);
      return true;
    },
    { name, value },
  );

/** 阻断式加载——简报给的 selectors:root / .bl-overlay / .bl-ring / .bl-overlay button(取消)/ .bl-content .bl-btn(重载) */
const blockingLoadingReplica = {
  ...blockingLoadingDriver,
  async probe(page) {
    return page.evaluate(() => {
      const root = document.querySelector("[data-behavior-state]");
      const overlay = document.querySelector(".bl-overlay");
      const active = document.activeElement;
      const params = window.__atlasParams?.() ?? {};
      // 圆环「隐藏」按不可见观测(在场但 display:none / hidden 都算隐藏):简报的措辞是隐藏,不是移除
      const ringEl = document.querySelector(".bl-ring");
      const ringStyle = ringEl ? getComputedStyle(ringEl) : null;
      return {
        state: root?.getAttribute("data-behavior-state") ?? null,
        overlay: !!overlay,
        cancelBtn: !!overlay?.querySelector("button"),
        reloadDisabled: document.querySelector(".bl-content .bl-btn")?.disabled ?? null,
        bodyOverflow: document.body.style.overflow,
        focusInOverlay: !!overlay && !!active && overlay.contains(active),
        ring: !!ringEl && !ringEl.hidden && ringStyle.display !== "none" && ringStyle.visibility !== "hidden",
        // 加载中文字:简报的目标句与 showSpinner=off 档都点名「加载中」;按钮文案不算
        text: (overlay?.textContent ?? "").includes("加载中") ? "加载中" : "",
        busyDurationS: params.busyDuration ?? null,
        allowCancel: params.allowCancel ?? null,
        showSpinner: params.showSpinner ?? null,
        rmMedia: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      };
    });
  },
  async inject(page, event, ctx) {
    if (event !== "param-change") return blockingLoadingDriver.inject(page, event, ctx);
    // 取值规则与条目驱动一致:三个参数轮着来,覆盖路径可点名参数与取值
    const which = ctx.with?.param ?? ["showSpinner", "allowCancel", "busyDuration"][Math.floor(ctx.rng() * 3)];
    let value = ctx.with?.value;
    if (value === undefined) {
      if (which === "busyDuration") {
        const next = 1 + Math.floor(ctx.rng() * 5);
        value = next === ctx.probe.busyDurationS ? (next % 5) + 1 : next;
      } else value = ctx.probe[which] === "on" ? "off" : "on";
    }
    return { applied: await injectParam(page, which, value), info: { param: which, value } };
  },
};

/** 流式落字——简报给的可观测接口:.srd-body 的 data-live / data-caret / data-anim、行内片段 .srd-t、
 *  状态行 .srd-status(N/M tokens)、跳转钮 .srd-jump(不在场 = 粘底)、.srd-tools 的按钮序与文案、入场动画名 */
const streamingResponseReplica = {
  ...streamingResponseDriver,
  async probe(page) {
    return page.evaluate((animName) => {
      const root = document.querySelector("[data-behavior-state]");
      const body = document.querySelector(".srd-body");
      const status = document.querySelector(".srd-status")?.textContent ?? "";
      const streaming = status.match(/(\d+)\/(\d+) tokens/);
      const done = status.match(/Done · (\d+) tokens/);
      const params = window.__atlasParams?.() ?? {};
      const tok = document.querySelector(".srd-t");
      const resume = [...document.querySelectorAll(".srd-tools button")].find((b) => (b.textContent ?? "").includes("继续"));
      return {
        state: root?.getAttribute("data-behavior-state") ?? null,
        count: streaming ? Number(streaming[1]) : done ? Number(done[1]) : null,
        units: streaming ? Number(streaming[2]) : done ? Number(done[1]) : null,
        tokens: document.querySelectorAll(".srd-t").length,
        live: body?.getAttribute("data-live") ?? null,
        caret: body?.getAttribute("data-caret") ?? null,
        pinned: !document.querySelector(".srd-jump"),
        resumeDisabled: resume ? resume.disabled : null,
        tokenAnim: tok ? getComputedStyle(tok).animationName : null,
        animName: animName[params.animStyle] ?? null,
        // 垫片定时器表里的周期定时器(复刻件只有节拍这一个)
        intervals: [...(window.__timers?.values() ?? [])].filter((t) => !t.once).map((t) => ({ iv: t.iv, next: t.next })),
        values: {
          caretType: params.caretType ?? null,
          animStyle: params.animStyle ?? null,
          unclosedRepair: params.unclosedRepair ?? null,
          lockBottom: params.lockBottom ?? null,
          animDurationMs: params.animDurationMs ?? null,
          smoothDelayMs: params.smoothDelayMs ?? null,
        },
        rmMedia: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      };
    }, ANIM_NAME);
  },
  async inject(page, event, ctx) {
    if (event !== "param-change") return streamingResponseDriver.inject(page, event, ctx);
    // 取值规则与条目驱动一致:六个参数轮着来,覆盖路径可点名参数与取值
    const names = Object.keys(STREAM_PARAMS);
    const name = ctx.with?.param ?? names[Math.floor(ctx.rng() * names.length)];
    const def = STREAM_PARAMS[name];
    let value = ctx.with?.value;
    if (value === undefined) {
      if (def.kind === "enum") {
        const pool = def.options.filter((option) => option !== ctx.probe.values[name]);
        value = pool[Math.floor(ctx.rng() * pool.length)];
      } else {
        const steps = Math.round((def.max - def.min) / def.step);
        value = def.min + Math.floor(ctx.rng() * (steps + 1)) * def.step;
        if (value === ctx.probe.values[name]) value = value === def.max ? def.min : value + def.step; // 确保值真的变了
      }
    }
    return { applied: await injectParam(page, name, value), info: { param: name, value } };
  },
};

/** 缓动预设:与原件同一组控制点,注入时换到另一个 */
const EASINGS = [
  [0.4, 0, 0.2, 1],
  [0.2, 0, 0, 1],
  [0.4, 0, 1, 1],
  [0, 0, 0.2, 1],
];

/** 视图过渡——简报给的可观测接口:.vt-scene 根、.vt-grid 内 4 颗 .vt-card、.vt-hero(含 .vt-back)、
 *  共享名 vt-card 的持有者 .vt-name;完成判据在被冻结的过渡动画上(时间线垫片,与条目驱动同一读法) */
const viewTransitionsReplica = {
  ...viewTransitionsDriver,
  async probe(page) {
    return page.evaluate((group) => {
      const root = document.querySelector("[data-behavior-state]");
      const hero = document.querySelector(".vt-hero");
      const active = document.activeElement;
      const held = window.__tl?.held ?? [];
      const pseudos = held.map((a) => a.effect.pseudoElement);
      const params = window.__atlasParams?.() ?? {};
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
        morphGroup: pseudos.includes(group),
        vtOld: pseudos.includes("::view-transition-old(vt-card)"),
        vtNew: pseudos.includes("::view-transition-new(vt-card)"),
        pseudos: [...new Set(pseudos)].sort().join(" "),
        rmMedia: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        mode: params.mode ?? null,
        durationMs: params.duration ?? null,
      };
    }, MORPH_GROUP);
  },
  async inject(page, event, ctx) {
    if (event !== "param-change") return viewTransitionsDriver.inject(page, event, ctx);
    // 取值规则与条目驱动一致:时长 / 缓动 / 模式轮着来,覆盖路径可点名
    const which = ctx.with?.param ?? ["duration", "easing", "mode"][Math.floor(ctx.rng() * 3)];
    if (which === "duration") {
      const pool = DURATIONS.filter((d) => d !== ctx.probe.durationMs);
      const value = ctx.with?.value ?? pool[Math.floor(ctx.rng() * pool.length)];
      return { applied: await injectParam(page, "duration", value), info: { param: which, value } };
    }
    if (which === "easing") {
      const current = JSON.stringify((await page.evaluate(() => window.__atlasParams?.().easing)) ?? []);
      const pool = EASINGS.filter((e) => JSON.stringify(e) !== current);
      return { applied: await injectParam(page, "easing", pool[Math.floor(ctx.rng() * pool.length)]), info: { param: which } };
    }
    const value = ctx.probe.mode === "morph" ? "fade" : "morph";
    return { applied: await injectParam(page, "mode", value), info: { param: which, value } };
  },
};

/** 状态时间线对拍用的触发脚本(只用简报里的 selectors;时长 / 步数 / 观测项取自原件的捕获工件) */
export const REPLICA_STIMULI = {
  [blockingLoadingReplica.id]: "blocking-loading-interrupt-selectors",
  [streamingResponseReplica.id]: "ai-streaming-response",
  [viewTransitionsReplica.id]: "view-transitions-open-back",
};

export const REPLICATION_DRIVERS = {
  [blockingLoadingReplica.id]: blockingLoadingReplica,
  [streamingResponseReplica.id]: streamingResponseReplica,
  [viewTransitionsReplica.id]: viewTransitionsReplica,
};
