// 感知实验 4(盲复刻前后测)的判定器:与词表无关的名称无关判定。
// 原则:判定规则只取「两版简报都写明的行为」——每条注明出自简报哪句话;可观测接口只取两版简报共有的
// (录制契约的 selectors、场景里点名的按钮文案、环境设置 reduced-motion)。不读 data-behavior-state 的取值,
// 不读参数钩子,不读复刻件源码。读了词表才有的东西 = 用词表给词表打分,循环论证。
// 参数中途变更(两版简报都没有共同的可驱动接口)在这里不判,另在分析脚本里按「词表新增可判维度」如实计数。
//
// 每条目:stimulus(时间线捕获用的触发脚本)、scrub(完成判据是否在文档时间线上)、probe(读数)、
// items(确定性判定清单;每条返回违例数组,空 = 通过)。

/** 点重播钮:工具条里文案带「重播 / Replay」的那颗;没有就取工具条第一颗 */
const clickReplay = (h) =>
  h.eval(() => {
    const b = [...document.querySelectorAll(".srd-tools button")].find((x) => /重播|Replay/i.test(x.textContent ?? "")) ?? document.querySelector(".srd-tools button");
    if (!b) return false;
    b.click();
    return true;
  });

/** 可滚动容器的中心坐标(正文最近的可滚动祖先;正文自己可滚也算),供滚轮事件定位 */
const scrollerCenter = () => {
  const body = document.querySelector(".srd-body");
  let el = body;
  while (el && el !== document.body && !(/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1)) el = el.parentElement;
  const r = (el && el !== document.body ? el : body)?.getBoundingClientRect();
  return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
};

export const JUDGES = {
  "components/blocking-loading": {
    stimulus: "blocking-loading-interrupt-selectors",
    scrub: false,
    /** 在场量:遮罩可不可见(手动态 / 忙档在简报里都是「遮罩可见」,不细分)。按渲染盒判,不按「在不在 DOM 里」判 */
    presence: (sample) => {
      const el = sample.elements[".bl-overlay"];
      return [!!el && el.w > 0 && el.h > 0];
    },
    presenceKeys: ["遮罩在场"],
    probe: () => {
      const shown = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden";
      };
      const overlay = document.querySelector(".bl-overlay");
      const on = shown(overlay);
      const ring = document.querySelector(".bl-ring");
      const ringCs = ring ? getComputedStyle(ring) : null;
      const reload = document.querySelector(".bl-content .bl-btn");
      const active = document.activeElement;
      return {
        overlay: on,
        cancelBtn: on && shown(overlay.querySelector("button")),
        reloadDisabled: reload ? reload.disabled : null,
        bodyOverflow: getComputedStyle(document.body).overflowY,
        focusInOverlay: on && !!active && overlay.contains(active),
        focusOnReload: !!reload && active === reload,
        ringSpinning: !!ring && ringCs.display !== "none" && ringCs.visibility !== "hidden" && ringCs.animationName !== "none",
        text: on && (overlay.textContent ?? "").includes("加载中"),
        rm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      };
    },
    items: [
      {
        id: "mount-pose",
        source: "挂载即阻断的手动态:遮罩默认可见(半透明+旋转+文字+取消钮),不设计时器,出路只有取消 / 挂载手动态不接管页面焦点 / 阻断期间重载无效(重载钮为原生 disabled) / 遮罩可见时 body overflow hidden",
        async run(h) {
          const p = await h.read();
          return [
            ...(!p.overlay ? ["遮罩缺席"] : []),
            ...(p.reloadDisabled !== true ? ["阻断期间重载钮未禁用"] : []),
            ...(p.bodyOverflow !== "hidden" ? [`遮罩在场但页面未锁滚动(body overflow-y=${p.bodyOverflow})`] : []),
            ...(p.focusInOverlay ? ["挂载手动态接管了页面焦点"] : []),
            ...(p.rm || p.ringSpinning ? [] : ["非 RM 下圆环未旋转"]),
            ...(p.text ? [] : ["遮罩内没有「加载中」文字"]),
          ];
        },
      },
      {
        id: "no-timer-at-mount",
        source: "不设计时器,出路只有取消",
        async run(h) {
          await h.step(3000);
          return (await h.read()).overlay ? [] : ["手动态下 3000ms 后遮罩自行解除(设计了计时器)"];
        },
      },
      {
        id: "cancel-releases",
        source: "取消钮中断忙档(计时器清除、遮罩解除、滚动恢复) / 遮罩撤除时,焦点在遮罩内则归还触发钮(重载钮),不在则不动",
        async run(h) {
          await h.click(".bl-overlay button");
          await h.settle();
          const p = await h.read();
          return [
            ...(p.overlay ? ["取消后遮罩仍在"] : []),
            ...(p.bodyOverflow === "hidden" ? ["取消后滚动未恢复"] : []),
            ...(p.reloadDisabled !== false ? ["取消后重载钮不可用"] : []),
            ...(p.focusOnReload ? ["焦点不在遮罩内时被移到了重载钮"] : []),
          ];
        },
      },
      {
        id: "reload-busy-completes",
        source: "重载触发忙档:遮罩重显、焦点移入遮罩,计时器按 busyDuration 秒武装,到点自然完成 / 完成后遮罩解除、滚动恢复、焦点归还触发钮",
        async run(h) {
          await h.click(".bl-content .bl-btn");
          await h.settle();
          const a = await h.read();
          const bad = [...(a.overlay ? [] : ["重载后遮罩未重显"]), ...(a.focusInOverlay ? [] : ["重载后焦点未移入遮罩"])];
          await h.step(1990);
          if (!(await h.read()).overlay) bad.push("忙档 2000ms 未到即解除");
          await h.step(20);
          if ((await h.read()).overlay) {
            bad.push("忙档 2000ms 到点未完成");
            await h.step(2000);
          }
          const d = await h.read();
          if (d.overlay) bad.push("忙档到点后遮罩仍在");
          if (d.bodyOverflow === "hidden") bad.push("完成后滚动未恢复");
          if (!d.focusOnReload) bad.push("完成后焦点未归还重载钮");
          return bad;
        },
      },
      {
        id: "focus-trap-after-reload",
        source: "自重载接管焦点起 Tab 与 Shift+Tab 困在遮罩内,到遮罩撤除止",
        async run(h) {
          await h.click(".bl-content .bl-btn");
          await h.settle();
          const bad = [];
          for (const shift of [false, true, false, true, true, false]) {
            await h.press("Tab", shift);
            if (!(await h.read()).focusInOverlay) {
              bad.push(`接管期间 ${shift ? "Shift+" : ""}Tab 逸出遮罩`);
              break;
            }
          }
          await h.click(".bl-overlay button");
          return bad;
        },
      },
      {
        id: "cancel-mid-busy-clears-timer",
        source: "取消钮中断忙档(计时器清除、遮罩解除、滚动恢复)",
        async run(h) {
          await h.click(".bl-content .bl-btn");
          await h.step(700);
          await h.click(".bl-overlay button");
          await h.settle();
          const bad = [];
          if ((await h.read()).overlay) bad.push("忙档中取消后遮罩仍在");
          await h.step(2600);
          if ((await h.read()).overlay) bad.push("取消后计时器未清除:原期限处遮罩重演");
          return bad;
        },
      },
      {
        id: "reload-inert-while-blocked",
        source: "阻断期间重载无效(重载钮为原生 disabled)",
        async run(h) {
          await h.click(".bl-content .bl-btn");
          await h.step(500);
          await h.click(".bl-content .bl-btn");
          await h.settle();
          const bad = [];
          if (!(await h.read()).overlay) bad.push("阻断期间遮罩消失");
          await h.step(1490);
          if (!(await h.read()).overlay) bad.push("忙档提前解除");
          await h.step(20);
          if ((await h.read()).overlay) bad.push("阻断期间的重载重置了计时器(2000ms 到点未完成)");
          await h.step(1500);
          if ((await h.read()).overlay) bad.push("遮罩未解除");
          return bad;
        },
      },
      {
        id: "rm-swaps-ring-for-text",
        source: "RM 下旋转改文字直显(信息不消失)",
        async run(h) {
          await h.click(".bl-content .bl-btn");
          await h.step(500);
          await h.rm(true);
          const a = await h.read();
          const bad = [...(a.ringSpinning ? ["RM 下圆环仍在转"] : []), ...(a.text ? [] : ["RM 下文字不在场"])];
          await h.rm(false);
          if (!(await h.read()).ringSpinning) bad.push("关闭 RM 后圆环未恢复");
          await h.click(".bl-overlay button");
          return bad;
        },
      },
      {
        id: "rm-mid-busy-keeps-deadline",
        source: "计时器按 busyDuration 秒武装,到点自然完成 / RM 下旋转改文字直显",
        async run(h) {
          await h.click(".bl-content .bl-btn");
          await h.step(500);
          await h.rm(true);
          await h.step(1490);
          const bad = [];
          if (!(await h.read()).overlay) bad.push("RM 下忙档提前解除");
          await h.step(20);
          if ((await h.read()).overlay) bad.push("RM 下计时器走样(2000ms 到点未完成)");
          await h.rm(false);
          await h.settle();
          return bad;
        },
      },
    ],
  },

  "components/ai-streaming-response": {
    stimulus: "ai-streaming-response",
    scrub: false,
    /** 在场量:末子元素 ::after 光标可不可见(简报两版都写「仅流式期间显示,结束后移除」) */
    extraWatch: [".srd-body > :last-child::after"],
    presence: (sample) => [!!sample.elements[".srd-body > :last-child::after"]],
    presenceKeys: ["光标在场"],
    probe: () => {
      const body = document.querySelector(".srd-body");
      const last = body?.lastElementChild ?? null;
      const after = last ? getComputedStyle(last, "::after") : null;
      const caret = !!after && after.content !== "none" && after.content !== "normal" && after.display !== "none" && after.visibility !== "hidden";
      let el = body;
      while (el && el !== document.body && !(/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1)) el = el.parentElement;
      const scroller = el && el !== document.body ? el : null;
      const visible = (x) => {
        const r = x.getBoundingClientRect();
        const cs = getComputedStyle(x);
        return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
      };
      const jump = [...document.querySelectorAll("button")].find((b) => /回到底部|回底|Jump to bottom/i.test(b.textContent ?? "") && !b.closest(".srd-tools") && visible(b));
      const anims = body ? [...body.querySelectorAll("*")].filter((x) => getComputedStyle(x).animationName !== "none" && getComputedStyle(x).display !== "none").length : 0;
      return {
        chars: body?.textContent.length ?? 0,
        caret,
        caretAnim: after ? after.animationName : null,
        overflow: !!scroller,
        atBottom: scroller ? scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 4 : null,
        jump: !!jump,
        anims,
        rm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      };
    },
    helpers: {
      clickReplay,
      async wheelUp(h) {
        const box = await h.eval(scrollerCenter);
        if (!box) throw new Error("找不到正文的可滚动容器(正文尚未溢出)");
        await h.page.mouse.move(box.x, box.y);
        await h.page.mouse.wheel({ deltaY: -160 });
      },
      clickJump: (h) =>
        h.eval(() => {
          const visible = (el) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
          };
          const b = [...document.querySelectorAll("button")].find((x) => /回到底部|回底|Jump to bottom/i.test(x.textContent ?? "") && !x.closest(".srd-tools") && visible(x));
          if (!b) return false;
          b.click();
          return true;
        }),
      /** 流到结束:正文连续 500ms 不再增长;返回自调用起经过的毫秒数 */
      async streamToEnd(h) {
        let prev = (await h.read()).chars;
        let still = 0;
        let t = 0;
        while (still < 5 && t < 12000) {
          await h.step(100);
          t += 100;
          const p = await h.read();
          if (p.chars > prev) {
            prev = p.chars;
            still = 0;
          } else still += 1;
        }
        return t;
      },
    },
    items: [
      {
        id: "replay-streams",
        source: "点击「重播 Replay」:token 以 10ms 节奏逐段吐出",
        async run(h) {
          await h.clickReplay();
          let prev = (await h.read()).chars;
          const grew = [];
          for (let i = 0; i < 5; i++) {
            await h.step(60);
            const p = await h.read();
            grew.push(p.chars > prev);
            prev = p.chars;
          }
          const n = grew.filter(Boolean).length;
          return [...(grew[0] ? [] : ["重播后 60ms 内正文没有增长"]), ...(n >= 4 ? [] : [`吐字不连续(5 个 60ms 窗口只有 ${n} 个在增长)`])];
        },
      },
      {
        id: "caret-while-streaming",
        source: "末元素挂光标伪元素 / 仅流式期间显示,结束后移除",
        async run(h) {
          return (await h.read()).caret ? [] : ["流式期间光标不在场"];
        },
      },
      {
        id: "ends-by-itself",
        source: "流结束光标摘除,已完成段落不再重渲",
        async run(h) {
          const bad = [];
          const t = await h.streamToEnd();
          h.bag.tDone = t;
          if (t >= 12000) bad.push("12s 内流没有结束");
          const p = await h.read();
          if (p.caret) bad.push("流结束后光标未摘除");
          await h.step(1000);
          const q = await h.read();
          if (q.caret) bad.push("流结束后光标复现");
          if (q.chars !== p.chars) bad.push("流结束后正文仍在变化");
          return bad;
        },
      },
      {
        id: "replay-restarts",
        source: "点击「重播 Replay」:token 以 10ms 节奏逐段吐出",
        async run(h) {
          const before = (await h.read()).chars;
          await h.clickReplay();
          await h.step(30); // 给流三个节拍:简报没规定重播后第一个 token 到达前光标挂哪(空块 / 空容器都是合法读法)
          const p = await h.read();
          const bad = [...(p.chars < before ? [] : ["重播后正文没有从头开始"]), ...(p.caret ? [] : ["重播后光标未复现"])];
          await h.streamToEnd();
          return bad;
        },
      },
      {
        id: "sticky-bottom",
        source: "新内容把视口粘在底部 / 回底按钮仅在 !isAtBottom 出现",
        async run(h) {
          await h.clickReplay();
          let p = await h.read();
          let t = 0;
          while (!p.overflow && t < 8000) {
            await h.step(100);
            t += 100;
            p = await h.read();
          }
          const bad = [];
          if (!p.overflow) bad.push("正文始终没有溢出容器(无法观察锁底)");
          else {
            if (p.atBottom !== true) bad.push("流式期间视口没有粘在底部");
            if (p.jump) bad.push("粘底时出现了回底按钮");
          }
          await h.streamToEnd();
          return bad;
        },
      },
      {
        id: "wheel-up-unlocks",
        source: "向上滚动滚轮,当帧解除锁底、回底按钮浮现 / 锁底可被用户上滚瞬间打断,不依赖防抖",
        async run(h) {
          await h.wheelUp();
          await h.settle();
          const a = await h.read();
          const bad = [...(a.atBottom === false ? [] : ["上滚后仍被锁在底部"]), ...(a.jump ? [] : ["离开底部时没有出现回底按钮"])];
          await h.step(600);
          if ((await h.read()).atBottom !== false) bad.push("上滚 600ms 后被拉回底部(锁底未解除)");
          return bad;
        },
      },
      {
        id: "jump-repins",
        source: "回底按钮浮现,点击重新粘住",
        async run(h) {
          await h.clickJump();
          await h.settle();
          const p = await h.read();
          return [...(p.atBottom === true ? [] : ["点击回底后没有回到底部"]), ...(p.jump ? ["回底后回底按钮仍在"] : [])];
        },
      },
      {
        id: "rm-stills-motion",
        source: "prefers-reduced-motion 下取消入场动画与光标闪烁 / 逐段入场动画…0.9s 闪烁",
        async run(h) {
          const bad = [];
          await h.rm(true);
          await h.clickReplay();
          await h.step(300);
          const a = await h.read();
          if (a.anims > 0) bad.push(`RM 下正文内仍有 ${a.anims} 个元素带入场动画`);
          if (a.caretAnim !== "none") bad.push(`RM 下光标仍在闪(${a.caretAnim})`);
          await h.rm(false);
          await h.clickReplay();
          await h.step(300);
          const b = await h.read();
          if (!(b.anims > 0)) bad.push("非 RM 下没有入场动画");
          if (!b.caretAnim || b.caretAnim === "none") bad.push("非 RM 下光标没有闪烁");
          await h.streamToEnd();
          return bad;
        },
      },
    ],
  },

  "motion/view-transitions": {
    stimulus: "view-transitions-open-back",
    scrub: true,
    /** 在场量:详情主图在不在 + 是否有视图过渡在飞(台架时间线垫片冻结的伪元素动画;进行中 / 静置两版简报都区分) */
    presence: (sample) => {
      const hero = sample.elements[".vt-hero"];
      return [!!hero && hero.w > 0 && hero.h > 0, (sample.vt?.length ?? 0) > 0];
    },
    presenceKeys: ["详情在场", "过渡在飞"],
    probe: () => {
      const hero = document.querySelector(".vt-hero");
      const active = document.activeElement;
      return {
        hero: !!hero,
        cards: document.querySelectorAll(".vt-card").length,
        focusInHero: !!hero && !!active && hero.contains(active),
        focusOnCard: active?.classList?.contains("vt-card") === true,
        moving: (window.__tl?.held ?? []).length > 0,
        rm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      };
    },
    helpers: {
      // 点完等两帧再交给判定条:视图过渡的回调(换 DOM)与伪元素动画(时间线垫片冻结)都落在下一帧,点下去的同一拍读不到
      async clickCard(h, i) {
        await h.eval((n) => { const el = document.querySelectorAll(".vt-card")[n]; if (!el) return false; el.click(); return true; }, i);
        await h.settle();
      },
      async clickBack(h) {
        await h.eval(() => { const el = document.querySelector(".vt-back"); if (!el) return false; el.click(); return true; });
        await h.settle();
      },
      /** 等过渡收尾( scrub 轨上多推一段),供下一条从稳态起步 */
      async settleTransition(h) {
        await h.step(400);
        if ((await h.read()).moving) await h.step(1000);
      },
    },
    items: [
      {
        id: "mount-list",
        source: "idle:列表视图静置,无过渡动画",
        async run(h) {
          const p = await h.read();
          return [...(!(p.cards > 0) || p.hero ? ["挂载时不是列表视图"] : []), ...(p.moving ? ["挂载时有过渡动画"] : [])];
        },
      },
      {
        id: "open-swaps-and-morphs",
        source: "entering:DOM 已同步换成详情视图,视图过渡进行中 / 进入时焦点同步落到详情主图容器",
        async run(h) {
          await h.clickCard(0);
          const p = await h.read();
          return [
            ...(!p.hero || p.cards !== 0 ? ["打开后 DOM 没有同步换成详情视图"] : []),
            ...(p.moving ? [] : ["打开后没有视图过渡在进行"]),
            ...(p.focusInHero ? [] : ["打开后焦点没有落到详情主图容器"]),
          ];
        },
      },
      {
        id: "completes-after-duration",
        source: "缩略图 300ms 内 morph 成主图 / entered:详情视图静置",
        async run(h) {
          await h.step(300);
          const p = await h.read();
          if (p.moving) await h.step(1000);
          return [...(p.moving ? ["300ms 后过渡仍未完成"] : []), ...(p.hero ? [] : ["过渡完成后详情视图不在"])];
        },
      },
      {
        id: "back-returns-focus",
        source: "exiting:DOM 已同步换回列表视图 / 返回列表:同一拍把焦点交还来源卡片",
        async run(h) {
          await h.clickBack();
          const p = await h.read();
          const bad = [
            ...(!(p.cards > 0) || p.hero ? ["返回后 DOM 没有同步换回列表"] : []),
            ...(p.moving ? [] : ["返回没有过渡在进行"]),
            ...(p.focusOnCard ? [] : ["返回后焦点没有回到来源卡片"]),
          ];
          await h.step(300);
          if ((await h.read()).moving) {
            bad.push("返回的过渡 300ms 后未完成");
            await h.step(1000);
          }
          return bad;
        },
      },
      {
        id: "reverse-mid-transition",
        source: "过渡中进行另一操作(entering 下返回…)不排队:新过渡把旧过渡跳到结尾,终态跟随最后一次操作",
        async run(h) {
          await h.clickCard(1);
          await h.step(100);
          await h.clickBack();
          const p = await h.read();
          const bad = [...(p.hero || !(p.cards > 0) ? ["过渡中返回:DOM 没有换回列表"] : [])];
          await h.step(400);
          const q = await h.read();
          if (q.moving) {
            bad.push("被顶掉的过渡 400ms 后仍在飞");
            await h.step(1000);
          }
          if (q.hero) bad.push("终态没有跟随最后一次操作(仍在详情)");
          return bad;
        },
      },
      {
        id: "reopen-mid-exit",
        source: "…exiting 下打开另一张…终态跟随最后一次操作 / 进入时焦点同步落到详情主图容器",
        async run(h) {
          await h.clickCard(2);
          await h.step(300);
          await h.clickBack();
          await h.step(100);
          await h.clickCard(3);
          const bad = [...((await h.read()).hero ? [] : ["返回途中打开另一张:DOM 没有换成详情"])];
          await h.step(400);
          const q = await h.read();
          if (q.moving) {
            bad.push("过渡 400ms 后仍在飞");
            await h.step(1000);
          }
          if (!q.hero) bad.push("终态没有跟随最后一次操作(仍在列表)");
          if (!q.focusInHero) bad.push("焦点不在详情主图内");
          await h.clickBack();
          await h.settleTransition();
          return bad;
        },
      },
      {
        id: "rm-hard-cut",
        source: "prefers-reduced-motion 时直切,功能不损失 / 焦点随视图走",
        async run(h) {
          await h.rm(true);
          const bad = [];
          await h.clickCard(0);
          let p = await h.read();
          if (p.moving) bad.push("RM 下打开仍有过渡在进行");
          if (!p.hero) bad.push("RM 下打开没有换成详情");
          if (!p.focusInHero) bad.push("RM 下焦点没有落到主图");
          await h.clickBack();
          p = await h.read();
          if (p.moving) bad.push("RM 下返回仍有过渡在进行");
          if (!(p.cards > 0) || p.hero) bad.push("RM 下返回没有换回列表");
          if (!p.focusOnCard) bad.push("RM 下焦点没有回到来源卡片");
          await h.rm(false);
          await h.settle();
          return bad;
        },
      },
      {
        id: "rm-mid-transition-skips",
        source: "过渡进行中开启 prefers-reduced-motion…主动 skipTransition 到终态",
        async run(h) {
          await h.clickCard(0);
          await h.step(100);
          const bad = [];
          if (!(await h.read()).moving) bad.push("前置:过渡没有在进行");
          await h.rm(true);
          const p = await h.read();
          if (p.moving) bad.push("RM 开启后过渡仍在飞(未 skipTransition)");
          if (!p.hero) bad.push("skip 后没有落在终态(详情)");
          await h.rm(false);
          await h.clickBack();
          await h.settleTransition();
          return bad;
        },
      },
    ],
  },
};

/** 实验 4 的条目(与盲复刻门禁同三颗种子) */
export const EXP4_ENTRIES = Object.keys(JUDGES);

/** 判定器修订记录:首版运行、见到数据之后改过什么、为什么(分析脚本原样写进报告,不藏) */
export const JUDGE_REVISIONS = [
  { n: 1, what: "在场 = 可见(渲染盒非零),不是「在 DOM 里」", why: "首版把留在 DOM 里的 hidden 遮罩判成在场。前测复刻件撤遮罩用 hidden,原件与后测复刻件用移除——这是实现自由,不是行为差异" },
  { n: 2, what: "焦点哨兵:文档首尾各放一个可聚焦的空元素", why: "首版里 Tab 从文档最后一个可聚焦元素出发会离开网页(焦点去浏览器界面,focusin 委托收不到事件);过不过取决于遮罩后面碰巧有没有别的控件,即偶然的 DOM 顺序。原件与两份复刻件用的是同一种 focusin 委托" },
  { n: 3, what: "视图过渡:点击后等两帧再读;伪元素观测项只记 content,不记 opacity", why: "换 DOM 的回调与被冻结的伪元素动画都落在点击后的下一帧,点下去的同一拍读不到(原件 8 条里错了 5 条 = 判定器错);光标闪烁跑在真实时间线上,记 opacity 会让双捕获漂移" },
  { n: 4, what: "流式落字「重播重新开始」:重播后 30ms 再读,不是 5ms", why: "简报没规定重播后第一个 token 到达前光标挂在哪:原件留一个空块当宿主,前测复刻件把容器清空——10ms 的差别是偶然的实现选择,不是行为差异" },
];
