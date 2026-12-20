// 时钟垫片(V20 阶段 1 台架核心;捕获轨与打断门禁共用一份)。
// 于文档创建时注入:setInterval / setTimeout / performance.now 全部改由 __vnow 驱动
// (rAF 泵检查到期定时器)。必须在任何页面脚本前注册——否则 mount 期创建的原生定时器
// 逃逸垫片(实测教训:ai-streaming 的逐字 interval 于 mount 创建,后装垫片拦不住,双跑漂移)。
// 消费方:scripts/measure/capture.mjs(帧序列捕获)、scripts/check-behavior-fuzzer.mjs(时钟冻结态注入)。
// window.__timers 对台架可见:驱动据此读周期定时器的下一次到期(周期节拍的期限计算不靠建模)。

/** 注入脚本原文(与 2026-12-19 起捕获轨使用的垫片逐字同源;改动 = 两处同时变) */
export const CLOCK_SHIM_SOURCE = `
      window.__vnow = 0;
      const __timers = new Map();
      window.__timers = __timers;
      let __seq = 0;
      const __proto = Object.getPrototypeOf(performance);
      Object.defineProperty(__proto, "now", { value: () => window.__vnow, configurable: true, writable: true });
      window.setInterval = (fn, iv, ...rest) => {
        const id = ++__seq;
        __timers.set(id, { fn: () => fn(...rest), iv: Math.max(1, Number(iv) || 1), next: window.__vnow + Math.max(1, Number(iv) || 1), once: false });
        return id;
      };
      window.setTimeout = (fn, iv, ...rest) => {
        const id = ++__seq;
        __timers.set(id, { fn: () => fn(...rest), iv: Math.max(0, Number(iv) || 0), next: window.__vnow + Math.max(0, Number(iv) || 0), once: true });
        return id;
      };
      window.clearInterval = (id) => __timers.delete(id);
      window.clearTimeout = (id) => __timers.delete(id);
      const __pump = () => {
        for (const [id, t] of [...__timers]) {
          while (window.__vnow >= t.next && __timers.has(id)) {
            try { t.fn(); } catch {}
            if (t.once) __timers.delete(id);
            else t.next += t.iv;
          }
        }
        requestAnimationFrame(__pump);
      };
      requestAnimationFrame(__pump);
    `;

/** 在 CDP 会话上注册垫片(须在导航之前) */
export async function installClockShim(cdp) {
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: CLOCK_SHIM_SOURCE });
}

/** 当前虚拟时刻(ms) */
export const clockNow = (page) => page.evaluate(() => window.__vnow);

/**
 * 等页面消化这一拍:2 帧 + 帧后 1 轮消息通道。到期定时器在帧内由泵触发;
 * React 的渲染提交与被动副作用落在帧间任务里(非离散事件走调度器,不走微任务)。
 */
export const settle = (page) =>
  page.evaluate(
    () =>
      new Promise((r) => {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const ch = new MessageChannel();
            ch.port1.onmessage = () => r();
            ch.port2.postMessage(0);
          }),
        );
      }),
  );

/** 推进一步虚拟时间并沉降(打断门禁的原子步:每步之后都可读状态) */
export async function stepClock(page, ms) {
  await page.evaluate((d) => {
    window.__vnow += d;
  }, ms);
  await settle(page);
}

/**
 * 站点级自主行为的定时器(闲置导览:挂载后 4s 无交互开始自动改参数)。
 * 台架推进的是虚拟时钟,这类定时器会照常到期——于是页面在台架不知情时自己改了参数,
 * 成了打断注入之外的未建模事件。台架在每一步推进前把它们摘掉:会话里只剩台架注入的事件。
 */
export const SITE_IDLE_TIMERS = [4000];

/** 推进一步虚拟时钟,顺手摘掉站点级自主行为的定时器(与 bump 合并在一次 evaluate 里) */
export const bumpClock = (page, ms) =>
  page.evaluate(
    ({ d, idle }) => {
      window.__vnow += d;
      for (const [id, t] of window.__timers ?? []) if (t.once && idle.includes(t.iv)) window.__timers.delete(id);
    },
    { d: ms, idle: SITE_IDLE_TIMERS },
  );

/** 推进一大段虚拟时间(不逐步观测;需要中途读数的调用方用 stepClock 自己循环) */
export async function advanceClock(page, ms, stepMs = 40) {
  let left = Math.max(0, Math.round(ms));
  while (left > 0) {
    const s = Math.min(stepMs, left);
    await stepClock(page, s);
    left -= s;
  }
}
