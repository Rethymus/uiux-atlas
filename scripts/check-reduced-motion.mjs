// 减动效门禁(V23 静置档 + V24 交互档):每条条目页在 prefers-reduced-motion: reduce 下,静置时文档里不许有随时间
// 在跑的动画,不许残留 CSS 平滑滚动,闲置导览不许启动(静置档,全部条目);带 JS 动画信号的条目另做一轮通用交互
// (悬停 / 点击 / 拖拽 / 滚轮 / 键盘 / 改参数),交互后不许出现位移类动画(交互档)。只看 DOM
// (document.getAnimations() / getComputedStyle),全程不截图、不装时钟垫片。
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
//   静置档(全部条目):
//   ① 静置态:水合后第 1.0 / 2.5 / 4.0 / 6.0 秒各取样一次 document.getAnimations(),全程 playState === "running"
//      的并集必须为空——除非该条目在 EXEMPT 里,且并集每一项都与登记的签名逐字相同
//      (类型:名称→目标[属性]@时间线)。豁免按签名绑定:条目多出任何一条没登记的动画照常判违规。
//   ② 平滑滚动(CSS):最后一次取样后扫全文档,不许有元素的 computed scroll-behavior 为 smooth。
//   ③ 闲置导览:静置窗(6 秒)越过导览阈值(4 秒)后,不许有 data-tour-active="true"。
//   交互档(只跑 IX_SIGNAL 命中的条目,静态扫描 demo 源码;实测 2026-12-22 共 61 条):
//   ④ 通用交互后不许有位移:对舞台内前 6 个可交互元素各做悬停 + 点击,再做舞台拖拽(按住不动时与松手后各观察一段)、
//      滚轮、键盘(焦点送进舞台第一个可聚焦元素;Enter 总按,Space 只对按钮类控件,上下方向键只对取值类控件——
//      站点级快捷键 ← / → 在条目之间翻页,不能按;Space / 方向键落在滚动容器上会触发浏览器自身的平滑滚动),
//      以及参数面板前两个滑杆各打到离当前值更远的一端。每次刺激后每 50ms 取样一次(点击 500ms,其余 250–400ms),
//      下列动画不许出现(豁免同静置档,按签名逐字绑定):
//      · 非瞬时动画(有效时长 > 1ms 或无限)里,有关键帧取值在变的位移 / 几何属性
//        (transform / translate / rotate / scale / offset / top / left / width / height …);
//      · 瞬时过渡连续 ≥3 次取样在场、且位移 / 几何属性的取值在变(= 元素正被逐帧写样式,如 rAF 驱动的位移)。
//      不算违规:只有透明度 / 颜色在变的非瞬时动画(减动效下允许淡入淡出,不允许位移);按错峰 delay 依次瞬现的
//      CSS 动画(全局规则已把每次压成 0.01ms;取值在多次取样间不变)。
//   站点纪律(principles/reduced-motion-final-state、Agent Skill 的 Non-negotiables):减动效去掉位移、循环、
//   过冲、视差与平滑滚动,而不是缩短。
//   瞬时过渡的读法(静置档):全局规则把 transition-duration 压到 0.01ms,任何一次样式变化都会生成一条只活一帧的
//   瞬时过渡(总时长 ≤ 1ms)。它本身不是动,只是「样式变了」的痕迹——单次取样撞上不算违规(流式文本追加
//   列表项就会撞上:实测 components/ai-streaming-response 第 1 秒取样撞见 1 次,其余三次为 0);连续两次
//   取样都在场才算(= 元素正被逐帧写样式,如 rAF 驱动的位移)。非瞬时的动画(总时长 > 1ms 或无限)任何一次
//   取样在场就算。
//   范围(如实):测不到——条目专属的手势(多步向导的第三步、特定控件上的拖拽),减动效下「信息消失」类缺陷
//   (动画被压成 0 后什么都不显示:这类靠人读源码,V24 普查里 motion/haptics-web 的节拍圆点就是这样发现的),
//   第 6 秒之后才启动的动画,定时器触发的单次瞬跳。只写 CSS、不带 !important 的循环动画不必测——全局规则
//   已经把它压成 0.01ms × 1 次(见 MUTATIONS 的 css 对照)。交互档只跑信号条目:纯 CSS 的交互动画在减动效下
//   同样被全局规则压停,由静置档与 V24 全站普查兜底(普查里非瞬时动画只出现在信号条目上)。
//   不截图的理由(实测):截图会触发布局与样式重算,取样时会把入场 / 过渡的重跑算进去——V22 普查按「截图后
//   取样」判出 28 条有动画在跑,纯 DOM 复测只剩 2 条;整幅像素漂移还混有光栅精化伪影。
//
// 变异自测(2026-12-21 / 22 实跑,每项单独跑一次,见 MUTATIONS):
//   静置档:waapi / raf / scroll / extra / css-important 5 项全部逮住(exit 1,明细里列出入侵动画的签名);
//   css(不带 !important 的 CSS 循环)不报——全局规则已把它压停,静置态确实没有动画在跑(对照,exit 0)。
//   交互档(点击触发):ix-waapi / ix-raf / ix-important / ix-extra 4 项全部逮住;ix-fade(点击后 300ms 纯淡入)
//   不报——减动效下允许淡入(对照,exit 0)。
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DESKTOP_VIEWPORT, setNativeValue, sleep } from "./lib/shot.mjs";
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
/** 瞬时过渡:有效时长 ≤ 此值(ms)。全局规则下每条过渡都是 0.01ms,只活一帧 */
const BLIP_MS = 1;
/** 单条测量上限:静置档正常 8–11 秒(含 6 秒静置窗);带交互档的条目再加约 9 秒 */
const ENTRY_TIMEOUT_MS = 50_000;
/** 全局连续测不成达到此数即中止(实例整体挂了的信号),余下条目如实记「未测」 */
const ABORT_STREAK = 12;

/**
 * 交互档的范围:demo 源码命中任一信号(rAF / WAAPI / motion 库 / 滚动时间线)才做通用交互。
 * 纯 CSS 的交互动画在减动效下被全局规则压成 0.01ms,不会产生位移;会绕开全局规则的只有 JS 驱动的动画。
 */
const IX_SIGNAL = /requestAnimationFrame\(|\.animate\(|from ["']motion|useReducedMotion|AnimatePresence|layoutId|animation-timeline|useSpring|useMotionValue/;
/** 交互档的刺激对象与观察节奏 */
const IX_SEL =
  '.demo-stage button, .demo-stage [role="button"], .demo-stage [role="tab"], .demo-stage [role="switch"], .demo-stage [role="checkbox"], .demo-stage [role="radio"], .demo-stage [role="menuitem"], .demo-stage [role="option"], .demo-stage [role="slider"], .demo-stage [aria-pressed], .demo-stage input, .demo-stage select, .demo-stage textarea, .demo-stage summary, .demo-stage [tabindex]:not([tabindex="-1"])';
const IX_MAX_ELEMS = 6;
const IX_POLL_MS = 50;
const MOTION_PROP =
  /^(transform|translate|rotate|scale|offset|perspective|top|left|right|bottom|inset|margin|padding|width|height|gap|flexBasis|fontSize|lineHeight|letterSpacing|borderWidth|borderRadius|outlineOffset|objectPosition|backgroundPosition)/;
const SHORT_MOTION_PROP = new Set(["x", "y", "r", "d", "cx", "cy"]);
const isMotionProp = (p) => MOTION_PROP.test(p) || SHORT_MOTION_PROP.has(p);
/** 页面侧取样函数的入参(函数体要序列化进页面,不能引用本文件的作用域) */
const SAMPLE_ARG = Object.freeze({ blipMs: BLIP_MS, motionRe: MOTION_PROP.source, shortProps: [...SHORT_MOTION_PROP] });

/**
 * 豁免名单:静置态与交互后都允许在跑的动画,逐条写明理由,并绑定精确签名(类型:名称→目标[属性]@时间线)。
 * 名单外的动画照常判违规;条目改了实现、签名对不上 → 门禁失败(豁免不能变成空白支票)。
 * 裁决记录见 out/design-study/v23/减动效静置态裁决与门禁.md、out/design-study/v24/减动效交互普查与门禁.md。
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

/** 变异自测的注入项:静置档各项往舞台里放一个探针元素并制造违规;ix-* 各项等舞台上第一次点击再动手 */
const MUTATIONS = {
  waapi: "WAAPI 无限循环(不受全局 CSS 规则管)",
  raf: "rAF 逐帧写 transform(JS 驱动的位移)",
  scroll: "容器残留 CSS scroll-behavior: smooth",
  extra: "豁免条目多出一条没登记的 WAAPI 动画(须跑在 EXEMPT 里的条目上)",
  "css-important": "带 !important 的 CSS 循环动画(压过全局规则)",
  css: "对照:不带 !important 的 CSS 循环动画(全局规则已压停,不应报)",
  "ix-waapi": "点击后 400ms 的 WAAPI 位移",
  "ix-raf": "点击后 rAF 逐帧写 transform 600ms",
  "ix-important": "点击后带 !important 的 300ms CSS 缩放(压过全局规则)",
  "ix-extra": "豁免条目点击后多出一条没登记的 WAAPI 位移(须跑在 EXEMPT 里的条目上)",
  "ix-fade": "对照:点击后 300ms 纯淡入(减动效下允许,不应报)",
};
const PROBE_CSS = "position:absolute;left:8px;bottom:8px;width:24px;height:24px;border-radius:50%;background:#f00;z-index:9";

/** 水合信号(同 shoot-references / check-demos):岛屿 ssr 属性消失 + .demo-stage 挂载 */
const hydrated = () => {
  const stage = document.querySelector(".demo-stage");
  const island = document.querySelector(".demo-stage-wrap astro-island");
  return Boolean(stage && island && !island.hasAttribute("ssr"));
};

/** 一次取样:此刻 playState === "running" 的文档动画(签名 / 是否在舞台内 / 时间线 / 时长 / 取值在变的属性) */
const sample = ({ blipMs, motionRe, shortProps }) => {
  const META = ["offset", "computedOffset", "easing", "composite"];
  const motionTest = new RegExp(motionRe);
  const isMotion = (p) => motionTest.test(p) || shortProps.includes(p);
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
      const kf = effect?.getKeyframes?.() ?? [];
      const props = [...new Set(kf.flatMap((k) => Object.keys(k)))].filter((p) => !META.includes(p)).sort();
      // 取值在变的属性:关键帧之间取值不止一种(错峰 delay 依次瞬现的动画,取值在多次取样间不变)
      const moving = props.filter((p) => new Set(kf.map((k) => String(k[p]))).size > 1);
      const target = effect?.target ?? null;
      const timing = effect?.getComputedTiming?.() ?? {};
      const end = timing.endTime;
      const active = timing.activeDuration;
      return {
        sig: `${a.constructor.name}:${a.animationName ?? a.transitionProperty ?? a.id ?? ""}→${tag(target)}[${props.join(",")}]@${timelineOf(a)}`,
        inside: Boolean(target && stage && stage.contains(target)),
        ms: Number.isFinite(end) ? Math.round(end) : "infinite",
        active: Number.isFinite(active) ? Math.round(active * 10) / 10 : "infinite",
        blip: Number.isFinite(end) && end <= blipMs,
        moving,
        vals: moving
          .filter((p) => isMotion(p))
          .map((p) => [...new Set(kf.map((k) => k[p]).filter((v) => v != null))].slice(0, 4).map((v) => String(v).slice(0, 70))),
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

/**
 * 交互档的护栏(文档创建时装上):点击不许真的导航(锚点除外)、表单不许提交、不许弹窗 / 对话框。
 * 不设台架标志 __ATLAS_BENCH__——静置档第 ③ 项要在真实条件下断言导览在减动效下不启动。
 */
const IX_GUARD = () => {
  window.open = () => null;
  window.alert = () => {};
  window.confirm = () => false;
  window.addEventListener(
    "click",
    (e) => {
      const a = e.target?.closest?.("a[href]");
      if (a && !String(a.getAttribute("href")).startsWith("#")) e.preventDefault();
    },
    true,
  );
  window.addEventListener("submit", (e) => e.preventDefault(), true);
};

/** 变异注入(在页面 document 创建时装上,轮询到舞台挂载后再动手;ix-* 等舞台上第一次点击) */
function mutate(name, probeCss) {
  const timer = setInterval(() => {
    const stage = document.querySelector(".demo-stage");
    if (!stage) return;
    clearInterval(timer);
    const probe = () => {
      const el = document.createElement("div");
      el.className = "mut-probe";
      el.style.cssText = probeCss;
      stage.appendChild(el);
      return el;
    };
    const kind = name.replace(/^ix-/, "");
    if (name.startsWith("ix-")) {
      let done = false;
      document.addEventListener(
        "click",
        (e) => {
          if (done || !e.target?.closest?.(".demo-stage")) return;
          done = true;
          const el = probe();
          if (kind === "waapi" || kind === "extra") {
            el.animate([{ transform: "translateX(0)" }, { transform: "translateX(60px)" }], { duration: 400, iterations: kind === "extra" ? Infinity : 1, fill: "both" });
          }
          if (kind === "raf") {
            const t0 = performance.now();
            const step = (now) => {
              if (now - t0 > 600) return;
              el.style.transform = `translateX(${Math.round((now - t0) / 5) % 120}px)`;
              requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          }
          if (kind === "fade") el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
          if (kind === "important") {
            const style = document.createElement("style");
            style.textContent = ".demo-stage .mut-probe { animation: mut-pop 300ms linear both !important; } @keyframes mut-pop { from { transform: scale(0.5); } to { transform: scale(1); } }";
            document.head.appendChild(style);
          }
        },
        true,
      );
      return;
    }
    const el = probe();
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

/** demo 目录下的源码全文(只读 .ts / .tsx / .css / .mjs / .js;没有 demo 目录返回空串) */
function readDemoSource(entriesRoot, id) {
  let text = "";
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.(tsx?|css|mjs|js)$/.test(entry.name)) text += `\n${readFileSync(path, "utf8")}`;
    }
  };
  try {
    walk(join(entriesRoot, id, "demo"));
  } catch {
    /* 无 demo 目录 */
  }
  return text;
}

/** 交互元素的可点性读数:可见、未禁用、中心点在视口内 */
const elementInfo = (el) => {
  el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join(".") : "";
  return {
    visible: r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && cs.pointerEvents !== "none" && cs.display !== "none",
    disabled: Boolean(el.disabled) || el.getAttribute("aria-disabled") === "true",
    x: r.x + r.width / 2,
    y: r.y + r.height / 2,
    inView: r.x + r.width / 2 > 0 && r.x + r.width / 2 < innerWidth && r.y + r.height / 2 > 0 && r.y + r.height / 2 < innerHeight,
    name: `${el.tagName.toLowerCase()}${cls ? "." + cls : ""}`,
  };
};

/** 焦点落点属于哪类控件:决定哪些键可以按(避免浏览器自身的滚动动画) */
const focusKind = (sel) => {
  for (const el of document.querySelectorAll(sel)) {
    if (!el.isConnected || el.disabled || el.getBoundingClientRect().width <= 1) continue;
    el.focus({ preventScroll: true });
    const role = el.getAttribute("role") ?? "";
    const buttonLike = el.tagName === "BUTTON" || el.tagName === "SUMMARY" || el.tagName === "A" || /button|switch|checkbox|tab|radio|menuitem|option/.test(role);
    const valueLike = el.getAttribute("type") === "range" || /slider|spinbutton|combobox|listbox/.test(role);
    return buttonLike ? "button" : valueLike ? "value" : "other";
  }
  return "none";
};

/**
 * 刺激后观察一段:每 IX_POLL_MS 取样一次,保留「值得报」的动画——
 * 非瞬时(有效时长 > 1ms 或无限),或瞬时过渡连续 ≥3 次在场且位移 / 几何属性的取值在变(逐帧写样式)
 */
async function ixObserve(page, ms) {
  const polls = [];
  const t0 = Date.now();
  do {
    polls.push((await page.evaluate(sample, SAMPLE_ARG)).running);
    await sleep(IX_POLL_MS);
  } while (Date.now() - t0 < ms);
  const bySig = new Map();
  polls.forEach((list, i) => {
    for (const a of list) {
      const u = bySig.get(a.sig) ?? { ...a, present: [], snapshots: new Set() };
      u.present[i] = true;
      u.snapshots.add(JSON.stringify(a.vals));
      delete u.blip;
      bySig.set(a.sig, u);
    }
  });
  return [...bySig.values()]
    .map((u) => {
      let consecutive = 0;
      let run = 0;
      for (const p of u.present) {
        run = p ? run + 1 : 0;
        if (run > consecutive) consecutive = run;
      }
      return {
        sig: u.sig,
        inside: u.inside,
        props: u.props,
        moving: u.moving,
        vals: u.vals,
        active: u.active,
        polls: u.present.filter(Boolean).length,
        consecutive,
        changing: u.snapshots.size >= 2,
      };
    })
    .filter((u) => !(typeof u.active === "number" && u.active <= BLIP_MS) || (u.consecutive >= 3 && u.changing && u.moving.some(isMotionProp)));
}

/** 交互档一轮:通用刺激 + 观察动画。anims = 每种刺激 × 每个签名保留一条 */
async function interact(page) {
  const out = { candidates: 0, targets: [], stimuli: 0, anims: [], errors: [] };
  const seen = new Set();
  const push = (name, list) => {
    out.stimuli += 1;
    for (const a of list) {
      const key = `${name}|${a.sig}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.anims.push({ name, ...a });
    }
  };
  const run = async (name, fn, ms) => {
    try {
      await fn();
      push(name, await ixObserve(page, ms));
    } catch (err) {
      out.errors.push(`${name}:${String(err?.message ?? err).slice(0, 120)}`);
    }
  };
  const stageCenter = await page.$eval(".demo-stage", (el) => {
    el.scrollIntoView({ block: "nearest", behavior: "instant" });
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });

  // 舞台内交互元素:悬停 + 点击
  const handles = await page.$$(IX_SEL);
  out.candidates = handles.length;
  const picked = [];
  for (const h of handles) {
    if (picked.length >= IX_MAX_ELEMS) break;
    const m = await h.evaluate(elementInfo).catch(() => null);
    if (!m || !m.visible || m.disabled || !m.inView) continue;
    if (picked.some((p) => Math.hypot(p.x - m.x, p.y - m.y) < 6)) continue;
    picked.push({ h, ...m });
  }
  out.targets = picked.map((p) => p.name);
  for (const p of picked) {
    const m = await p.h.evaluate(elementInfo).catch(() => null);
    if (!m || !m.visible || !m.inView) continue;
    await run(`hover:${m.name}`, () => page.mouse.move(m.x, m.y, { steps: 5 }), 300);
    const again = await p.h.evaluate(elementInfo).catch(() => null);
    if (!again || !again.visible || !again.inView) continue;
    await run(`click:${m.name}`, () => page.mouse.click(again.x, again.y), 500);
  }

  // 舞台拖拽:按住不动时与松手后各观察一段
  await page.mouse.move(stageCenter.x, stageCenter.y, { steps: 3 });
  await page.mouse.down();
  await page.mouse.move(stageCenter.x + 48, stageCenter.y + 24, { steps: 6 });
  push("drag:hold", await ixObserve(page, 250));
  await page.mouse.up();
  push("drag:release", await ixObserve(page, 400));

  // 滚轮
  await run("wheel", async () => {
    await page.mouse.move(stageCenter.x, stageCenter.y, { steps: 2 });
    await page.mouse.wheel({ deltaY: 240 });
    await page.mouse.wheel({ deltaY: 240 });
  }, 400);

  // 键盘:按焦点落点的控件类型决定按键范围
  await run("keys", async () => {
    const kind = await page.evaluate(focusKind, IX_SEL);
    const keys = ["Enter", ...(kind === "button" ? ["Space"] : []), ...(kind === "value" ? ["ArrowDown", "ArrowUp"] : [])];
    for (const key of keys) {
      await page.keyboard.press(key);
      push(`key:${key}`, await ixObserve(page, 250));
    }
  }, 250);

  // 参数面板:前两个滑杆各打到离当前值更远的一端
  const sliders = await page.$$(".param-panel input[type=range]");
  for (const [i, s] of sliders.slice(0, 2).entries()) {
    const target = await s.evaluate((el) => {
      const min = Number(el.min ?? 0);
      const max = Number(el.max ?? 100);
      const step = Number(el.step) || 1;
      const v = Number(el.value);
      const snap = (x) => Math.round((x - min) / step) * step + min;
      return Math.abs(v - min) > Math.abs(max - v) ? snap(min) : snap(max);
    });
    await run(`param:${i + 1}→${target}`, () => s.evaluate(setNativeValue, target), 500);
  }
  return out;
}

/**
 * 一次测量:静置窗内按 SAMPLE_AT 取样,末尾扫平滑滚动;interaction = true 时接着做一轮通用交互。
 * 带看门狗:单条超过 ENTRY_TIMEOUT_MS 就关页,判「测不成」并记下卡在哪一步——门禁不许被一个页面挂死
 * (2026-12-21 首次全站实跑在第 50 条后 6 个实例都不再出结果、只烧 CPU,只能人工停掉;逐步骤探针复现不出,
 * 所以改成超时即如实报错,而不是猜原因)。
 */
async function measure(pool, origin, base, id, interaction) {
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
  const dialog = (d) => d.dismiss().catch(() => {});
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
    if (mutation) await page.evaluateOnNewDocument(mutate, mutation, PROBE_CSS);
    if (interaction) {
      await page.evaluateOnNewDocument(IX_GUARD);
      page.on("dialog", dialog);
    }
    // 不等网络空闲:静置窗从水合起算,取样的只有文档动画,晚到的图片 / 字体分片不影响判据
    await at("导航", () => page.goto(`${origin}${base}${id}/`, { waitUntil: "domcontentloaded", timeout: 60_000 }));
    await at("字体就绪", () => page.evaluate(() => document.fonts.ready));
    await at("水合", () => page.waitForFunction(hydrated, { timeout: 20_000 }));
    const t0 = Date.now();
    const samples = [];
    for (const [i, atMs] of SAMPLE_AT.entries()) {
      await sleep(Math.max(0, atMs - (Date.now() - t0)));
      samples.push(await at(`第 ${i + 1} 次取样`, () => page.evaluate(sample, SAMPLE_ARG)));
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
    const row = {
      id,
      counts: samples.map((s) => s.running.length),
      union,
      tourActive: Math.max(...samples.map((s) => s.tourActive)),
      smooth,
    };
    if (interaction) row.ix = await at("交互档", () => interact(page));
    return row;
  } catch (err) {
    throw new Error(
      timedOut ? `卡在「${step}」:超过 ${ENTRY_TIMEOUT_MS / 1000} 秒,已关页` : `卡在「${step}」:${String(err?.message ?? err).slice(0, 160)}`,
    );
  } finally {
    settled = true;
    clearTimeout(watchdog);
    if (page) {
      page.off("dialog", dialog);
      await Promise.race([page.close().catch(() => {}), sleep(5_000)]);
    }
  }
}

const describe = (r) => `${r.sig}${r.inside ? "" : "(舞台外)"}${r.ms === "infinite" ? "" : ` ${r.ms}ms`}`;
const describeIx = (r) => `${r.sig}${r.inside ? "" : "(舞台外)"} ${r.active}${r.active === "infinite" ? "" : "ms"}${r.vals.length ? ` ${JSON.stringify(r.vals)}` : ""} · ${r.name}`;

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
    const entriesRoot = join(ctx.root, "src", "content", "entries");
    const allIds = listEntries(entriesRoot);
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
    if ((mutation === "extra" || mutation === "ix-extra") && !ids.some((id) => EXEMPT.has(id))) {
      console.error(`usage: 变异 ${mutation} 须打在 EXEMPT 里的条目上`);
      ctx.exit(2);
    }
    const noPage = ids.filter((id) => !existsSync(join(ctx.dist, id, "index.html")));
    if (noPage.length) {
      ctx.fail(`dist 里没有这些条目的页面(先 build):${noPage.slice(0, 5).join("、")}${noPage.length > 5 ? "…" : ""}`);
    }
    // 交互档范围:点名了条目就都做(点名即想测交互);否则按信号扫描
    const signal = only.length ? ids : ids.filter((id) => IX_SIGNAL.test(readDemoSource(entriesRoot, id)));
    return { ids, signal };
  },
  async run(ctx) {
    const { ids, signal } = ctx.pre;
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
          row = await measure(pool, ctx.origin, ctx.base, ids[i], signal.includes(ids[i]));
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
      // 交互档:位移 / 几何属性在变的动画不许有(豁免同上);只有透明度 / 颜色在变的非瞬时动画允许
      if (r.ix) {
        r.ixTravel = r.ix.anims.filter((u) => u.moving.some(isMotionProp) && !exempt.includes(u.sig));
        r.ixFade = r.ix.anims.filter((u) => !u.moving.some(isMotionProp) && !exempt.includes(u.sig)).length;
        r.ixExempt = r.ix.anims.filter((u) => exempt.includes(u.sig)).length;
      }
      const ixBad = r.ix && (r.ixTravel.length > 0 || r.ix.errors.length > 0);
      r.ok = !r.error && r.extra === 0 && r.smooth.length === 0 && r.tourActive === 0 && !ixBad;
      const detail = [
        r.error ? `测不成:${r.error}` : "",
        r.extra ? `在跑:${r.running.filter((u) => !exempt.includes(u.sig)).map(describe).join(" | ")}` : "",
        r.ixTravel?.length ? `交互后位移:${r.ixTravel.map(describeIx).join(" | ")}` : "",
        r.ix?.errors.length ? `刺激失败:${r.ix.errors.slice(0, 3).join(" | ")}` : "",
        r.error
          ? ""
          : `静置 ${SAMPLE_AT.at(-1) / 1000}s · 取样 ${SAMPLE_AT.length} · 动画 ${r.counts.join("/")}${r.exemptHit ? ` · 豁免命中 ${r.exemptHit}` : ""}${
              r.blips.length ? ` · 单次瞬时过渡 ${r.blips.length} 条不计` : ""
            }`,
        r.error || !r.ix ? "" : `交互档 ${r.ix.stimuli} 次刺激 / 目标 ${r.ix.targets.length} · 位移 ${r.ixTravel.length} · 淡入 / 变色 ${r.ixFade}${r.ixExempt ? ` · 豁免命中 ${r.ixExempt}` : ""}`,
        r.error ? "" : r.smooth.length ? `平滑滚动:${r.smooth.join(" ")}` : "",
        r.error ? "" : r.tourActive ? `导览在跑:${r.tourActive}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      ctx.check(`rm ${r.id}${mutation ? ` [变异 ${mutation}]` : ""}`, r.ok, detail);
    }

    const okRows = rows.filter((r) => !r.error);
    const ixRows = okRows.filter((r) => r.ix);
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
      interaction: ixRows.length,
      ixStimuli: ixRows.reduce((s, r) => s + r.ix.stimuli, 0),
      ixTravel: ixRows.filter((r) => r.ixTravel.length > 0).length,
      ixFade: ixRows.filter((r) => r.ixFade > 0).length,
      ixExempt: ixRows.filter((r) => r.ixExempt > 0).length,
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
        interactionSignal: `${IX_SIGNAL}`,
        interactionEntries: signal.length,
        workers,
      },
      rows,
    });
    console.log(
      `减动效 校核 ${ids.length} 条:通过 ${summary.passed}(豁免命中 ${summary.exemptHit})· 违规 ${summary.failed} · 测不成 ${summary.errors} · 静置窗 ${SAMPLE_AT.at(-1) / 1000}s × 取样 ${SAMPLE_AT.length} · 撞见单次瞬时过渡 ${summary.blips} 条(不计)· 交互档 ${summary.interaction} 条 / ${summary.ixStimuli} 次刺激(位移 ${summary.ixTravel} · 淡入 / 变色 ${summary.ixFade} 条 · 豁免命中 ${summary.ixExempt})· 墙钟 ${(summary.wallMs / 1000).toFixed(0)}s · 单条均 ${summary.avgMs}ms${
        summary.exemptUnused.length ? ` · 豁免未命中:${summary.exemptUnused.join(" ")}` : ""
      }${mutation ? ` · 变异 ${mutation}(${MUTATIONS[mutation]})` : ""} · 证据 ${proof}`,
    );
    return { ok: ctx.failures.length === 0 };
  },
});

process.exit(await runGates([gate]));
