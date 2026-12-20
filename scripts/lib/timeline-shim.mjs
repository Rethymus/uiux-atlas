// 时间线垫片(V20 阶段 3 台架:文档时间线的确定性接管;帧序列捕获轨 --pause-anim 与打断门禁的 scrub 轨共用一份)。
// JS 时钟归时钟垫片管(clock-shim.mjs);视图过渡走文档时间线、不跟 performance.now——这里让
// 视图过渡的伪元素动画「一出现即暂停在 0」,之后只由台架推进(scrub)或一步收尾(finish)。
// 实测依据(空白页探针):冻结在 0 后 scrub 逐帧可读伪元素几何;scrub 到终点不算完成,
// 调 finish() 才兑现 vt.finished、移除伪元素树——所以「何时完成」完全由台架决定。
export const TIMELINE_SHIM_SOURCE = `
      window.__tl = { held: [] };
      (() => {
        const tl = window.__tl;
        const isVt = (a) => !!a.effect && typeof a.effect.pseudoElement === "string" && a.effect.pseudoElement.startsWith("::view-transition");
        const hold = () => {
          for (const a of document.getAnimations()) {
            if (!isVt(a) || a.__held) continue;
            a.__held = true;
            a.pause();
            a.currentTime = 0;
            tl.held.push(a);
          }
          tl.held = tl.held.filter((a) => a.playState === "paused");
          requestAnimationFrame(hold);
        };
        requestAnimationFrame(hold);
      })();
    `;

/** 在 CDP 会话上注册垫片(须在导航之前) */
export async function installTimelineShim(cdp) {
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: TIMELINE_SHIM_SOURCE });
}

/** 被冻结的过渡动画一览:伪元素名、当前时刻、终点 */
export const timelineHeld = (page) =>
  page.evaluate(() =>
    (window.__tl?.held ?? []).map((a) => ({
      pseudo: a.effect.pseudoElement,
      ct: a.currentTime,
      end: a.effect.getComputedTiming().endTime,
    })),
  );

/** 离过渡完成还差多少毫秒(无冻结动画 = null) */
export const timelineRemaining = (page) =>
  page.evaluate(() => {
    const held = window.__tl?.held ?? [];
    if (held.length === 0) return null;
    return Math.max(...held.map((a) => a.effect.getComputedTiming().endTime - a.currentTime));
  });

/**
 * scrub:被冻结的过渡动画前进 ms(各自到 endTime 截止);全部到达终点即 finish() 收尾,返回 true。
 * 非 VT 的文档时间线动画一并暂停并同步前进(捕获轨 --pause-anim 的既有口径)。
 */
export async function advanceTimeline(page, ms) {
  const finished = await page.evaluate((d) => {
    const held = window.__tl?.held ?? [];
    for (const a of document.getAnimations()) {
      if (a.__held) continue;
      if (a.playState === "running") a.pause();
      // 有限值守卫:未上时间线的动画 currentTime 为 null,不可加
      const ct = a.currentTime;
      if (a.playState === "paused" && typeof ct === "number" && Number.isFinite(ct)) a.currentTime = ct + d;
    }
    if (held.length === 0) return false;
    let done = true;
    for (const a of held) {
      const end = a.effect.getComputedTiming().endTime;
      a.currentTime = Math.min(a.currentTime + d, end);
      if (a.currentTime < end) done = false;
    }
    if (!done) return false;
    for (const a of held) {
      try {
        a.finish();
      } catch {
        /* 已被浏览器收走(被新过渡顶掉) */
      }
    }
    window.__tl.held = [];
    return true;
  }, ms);
  return finished;
}

/** 读视图过渡伪元素的计算值(存在才返回;伪元素不在文档树里,只能经 getComputedStyle 取) */
export const pseudoStyle = (page, pseudo, props) =>
  page.evaluate(
    ({ pseudo, props }) => {
      const cs = getComputedStyle(document.documentElement, pseudo);
      if (!cs.width) return null;
      return Object.fromEntries(props.map((k) => [k, cs.getPropertyValue(k)]));
    },
    { pseudo, props },
  );
