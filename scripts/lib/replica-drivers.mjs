// 盲复刻的复刻件驱动(V20 阶段 4)。判定逻辑(applicable / postChecks / timerAfter / invariants / coverage / paths)
// 原样复用条目驱动——复刻件与原件过同一套验收;只换「感知 / 驱动」两层:读数只取简报里定义过的接口
// (根元素 data-behavior-state、window.__atlasParams、录制契约的 selectors),参数经 window.__atlasParam 注入。
// 简报没定义的东西(面板类名、实现内部类名)一概不读——读了就是「凭源码可验」,不是「凭简报可验」。
import { blockingLoadingDriver } from "./behavior-drivers.mjs";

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

/** 状态时间线对拍用的触发脚本(只用简报里的 selectors;时长 / 步数 / 观测项取自原件的捕获工件) */
export const REPLICA_STIMULI = {
  [blockingLoadingReplica.id]: "blocking-loading-interrupt-selectors",
};

export const REPLICATION_DRIVERS = {
  [blockingLoadingReplica.id]: blockingLoadingReplica,
};
