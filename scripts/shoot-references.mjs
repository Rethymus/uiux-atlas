// 条目参考图门禁与采集器(V22):每个条目一张演示舞台的确定性截图,入库 public/references/,
// 构建原样进 dist;路径事实源 src/lib/references.mjs(站点 / MCP / 门禁三处共用)。
//
// 用法:
//   node scripts/shoot-references.mjs              校核(默认):全部条目重新截图,与入库参考图逐条比对;
//                                                 任何条目缺失 / 过期 / 截不成 → exit 1
//   node scripts/shoot-references.mjs --update     写入:每条双跑截图,双跑一致才落盘;任何条目双跑不一致
//                                                 → 不写、如实报告、exit 1(没拍稳的不许入库)
//   可选:--only <条目id...> 只处理这些条目(id 形如 styles/glassmorphism)
//        --workers <n>(默认 4,独立 Edge 实例数;见 gate-kit 的 spec.pool)
//        --dump <目录>     写入模式下把双跑不一致的条目落 A / B 两张原图 + 差异图 PNG(排查用)
//   参数用法错误 exit 2;Edge 缺失默认 exit 1 + 安装指引,ATLAS_ALLOW_NO_BROWSER=1 → SKIP exit 0;
//   dist 缺失 exit 1。证据落 out/reference-proof/summary.json。
//
// 确定性配方 = shot.mjs 六项(视口 / 主题预置 / 减动效 / fonts.ready + 沉降 / 本地伺服 / 全新 profile)
//   之上另加三项:
//   ⑦ 就绪:水合(岛屿 ssr 属性消失 + .demo-stage 挂载,同 check:demos 的水合信号)→ 舞台内 <img>
//      全部 complete → 网络重新空闲(懒加载照片在首屏 waterfall 之后才发出;实测毛玻璃舞台
//      37KB 无图 / 518KB 有图两种帧都截到过)→ 固定沉降;
//   ⑧ 钉拍:导航前装时钟垫片(scripts/lib/clock-shim.mjs,与打断门禁同源)+ rAF 时间戳垫片(RAF_SHIM_SOURCE,
//      只在本采集器里),就绪后把虚拟时间推进到 PIN_MS——JS 定时器 / rAF(回调时间戳与 performance.now)
//      驱动的演示(自播放状态机、流式落字、弹簧、进度百分比)都停在同一虚拟时刻;再把文档时间线上的动画
//      (CSSAnimation / CSSTransition / WAAPI,不受垫片管)统一暂停并钉到同一时刻。不钉的话实测 16 条样本里
//      6 条在减动效下 2.5s 内画面仍在变、7 条两次加载截不一致(根因见 out/design-study/v22/条目参考图-采集台架与普查.md;
//      注意:整幅像素漂移这个指标混有光栅伪影,不能单独当「演示在动」的证据)。
//      V25 另装日期垫片(scripts/lib/date-shim.mjs,只在本采集器里):时钟垫片不接管 Date,挂载时读真实日期的演示
//      (实测 components/date-picker 的「今天」环)参考图会随采集日变——2026-12-23 对 12-22 入库图差 0.094%,贴着
//      0.1% 的容差线,跨月时默认视图整月翻页会判过期。Date 钉在 2026-12-22 12:00(UTC+8)+ __vnow,时区钉 Asia/Shanghai。
//      V26 另把虚拟时钟改为从 1ms 起步(capture 里 window.__vnow = 1;垫片自身置 0,只在本采集器里覆盖,不动
//      clock-shim.mjs——与打断门禁同源):motion 库的 VisualElement.scheduleRender 用「renderScheduledAt <
//      time.now()」去重,而垫片把 performance.now() 冻在 __vnow,起步 0 时「0 < 0」永远不成立,冻结时刻发生的
//      motion 值变化(减动效下 jump() 直达终态)永远排不进渲染——motion/damping-craft、motion/swiftui-spring 的
//      入库参考图因此停在起点。2026-12-23 沙箱全量实测:1ms 起步后 272 条里只有这三条图变了(第三条
//      motion/inertia-gesture),其余 269 条逐字节不变(墙钟 544 秒)。
//   ⑨ 定格确认:正式截图前连拍两张,字节相同才算画面静止(见 settledShot)——并行负载下晚到的布局 /
//      解码 / rAF 链会让截图落在中间态。
// 判定:两张图字节相同 = 一致;不同时在空白页里把两张都解码成像素再比——通道差 ≥ TOL_DELTA 的
//   像素占比 ≤ TOL_RATIO 仍算一致(抗锯齿 ±1 级抖动不该把参考图判过期);超阈 = 过期(校核)或
//   不稳定(写入:不落盘)。缩略图由原图像素派生(makeThumb),原图一致则缩略图必然一致。
//   读数容差(READOUT_TOLERANCE):少数演示的读数文字随加载时序变,按条目把占比阈值放宽,证据里如实标「容差内」。
// 随机样张:设计上就随机的演示(SAMPLE_ENTRIES,原生 CSS random())每次加载都不同——写入不要求双跑一致,
//   校核只核文件在;证据里如实标 sample,参考图口径是「一张随机样张」。
// 每个 worker 一个独立 Edge 实例:同一实例开多页时软件光栅被串行化(实测 4 页共用一个实例
//   比单页还慢),分实例才有并行。
// 重锚记录(V33,2026-12-29):演示文案本地化后全量校核,44 条从「逐字节一致」掉到「容差内」(通道差 ≥24 的像素
//   2 – 444 个,≤0.0942%)。查清既不是回归也不是环境漂移(同一台机器对 V32 构建重拍其中 4 条,4 / 4 逐字节一致):
//   V32 的 JSX 插值把「卡片 {n}」渲染成多个相邻文本节点,V33 经 t() 拼成一个字符串后只有一个文本节点(实测);
//   推断 Blink 按文本节点分别取整行进,合并后总宽差 1/64 px 量级(实测到的只是 ±k/64 px 的行进差,机制本身未核验),
//   后面芯片 / 标签的 x 跟着偏 1/64 – 3/64 px,字形边缘的抗锯齿像素随之变。
//   46 条(44 + 修回原文的 2 条)逐元素比位置与计算样式:矩形差(≥0.1px)0、舞台 innerText 全同。处置:44 张按 V33 构建
//   重锚(43 张文件变化,typography 还原原文后与旧图逐字节相同),全量复跑 44 / 44 回到逐字节一致——不留容差,留着等于
//   给这 44 条长期放宽 0.1%。详见 out/design-study/v33/演示文案跟随页面语言-调研与修复.md §4.3。
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DESKTOP_VIEWPORT, SETTLE_MS, sleep } from "./lib/shot.mjs";
import { advanceClock, installClockShim } from "./lib/clock-shim.mjs";
import { installDateShim } from "./lib/date-shim.mjs";
import { defineGate, runGates } from "./lib/gate-kit.mjs";
import {
  REFERENCE_FORMAT,
  REFERENCE_QUALITY,
  REFERENCE_THUMB_QUALITY,
  REFERENCE_THUMB_SCALE,
  referenceFile,
} from "../src/lib/references.mjs";

const args = process.argv.slice(2);
const update = args.includes("--update");
const valueAfter = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : def;
};
const onlyIdx = args.indexOf("--only");
const only = onlyIdx >= 0 ? args.slice(onlyIdx + 1).filter((a) => !a.startsWith("--") && a.includes("/")) : [];
const workers = Number(valueAfter("--workers", "4"));
const dumpDir = valueAfter("--dump", "");

/** 截图前虚拟时钟推进到的时刻(ms):挂载期的 0ms / 短定时器(显示内容、起跑弹簧)都已到期,弹簧已静止 */
const PIN_MS = 1000;
/** 通道差 ≥ 此值的像素才算「真变了」 */
const TOL_DELTA = 24;
/** 真变了的像素占比 ≤ 此值仍算一致(842×560 下 = 471 像素) */
const TOL_RATIO = 0.001;
/** 定格确认:连拍两张的间隔与最多轮数(见 settledShot)。上限放到 ~4 秒:实测 components/context-menu 的
 *  边界读数徽章在挂载后约 1 秒内还会闪换两态(按当时的布局测量),5 轮(1.75 秒)在并行负载下不够 */
const QUIESCE_MS = 350;
const QUIESCE_TRIES = 12;
/** 设计上就随机的演示:原生 CSS random() 每次加载坐标都不同(实测 layout/css-random 双跑差 4.5% 像素) */
const SAMPLE_ENTRIES = new Set(["layout/css-random"]);
/**
 * 读数容差(按条目放宽,其余仍是 TOL_RATIO):这几条演示的读数文字随加载时序变——挂载过程中某一刻测出来、
 * 存进状态的数字(锚点位置 / 边界判定徽章 / 状态徽章 / 浏览器命中了哪个 srcset 候选),并行负载下更明显。
 * 实测双跑差异图的红区只在读数文字上,画面主体逐像素一致。放宽到的占比 = 实测差异的 1.2 倍以上。
 */
const READOUT_TOLERANCE = new Map([
  ["components/context-menu", 0.02],
  ["components/popconfirm", 0.02],
  ["components/picture-in-picture", 0.01],
  ["layout/responsive-images", 0.01],
]);
const toleranceOf = (id) => READOUT_TOLERANCE.get(id) ?? TOL_RATIO;
const PROOF = "reference-proof/summary.json";
const BAD = new Set(["missing", "stale", "unstable", "error"]);
const MIME = `image/${REFERENCE_FORMAT}`;

/**
 * rAF 时间戳也归虚拟时钟(装在时钟垫片之后,此时 __vnow 已定义):时钟垫片只接管 performance.now 与
 * 定时器,rAF 回调拿到的仍是真实帧时刻——用回调时间戳推进的演示(motion/progress-motion 的百分比 /
 * 剩余秒数)照常按真实时间走,连拍永远静止不下来。只在本采集器里加,不动打断门禁 / 帧序列台架共用的垫片。
 */
const RAF_SHIM_SOURCE = `
  (() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf(() => cb(window.__vnow));
  })();
`;

/** 全部条目 id(src/content/entries 下的 schema.json 所在目录,口径同 verify-agent-surface) */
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

/** 等舞台内的 <img> 全部 complete(懒加载 / 晚到的照片);超时照常继续,由后续网络空闲与沉降兜底 */
const waitStageImages = (page) =>
  page
    .evaluate(
      () =>
        Promise.race([
          Promise.all(
            [...document.querySelectorAll(".demo-stage img")].map(
              (img) =>
                img.complete
                  ? null
                  : new Promise((done) => {
                      img.addEventListener("load", done, { once: true });
                      img.addEventListener("error", done, { once: true });
                    }),
            ),
          ),
          new Promise((done) => setTimeout(done, 8000)),
        ]),
    )
    .catch(() => {});

/** 视口 ±1px 往返:强制终态全量重栅(shot.mjs 配方 ③ 的同款,消除加载期瓦片残留) */
async function jitter(page) {
  await page.setViewport({ ...DESKTOP_VIEWPORT, height: DESKTOP_VIEWPORT.height + 1 });
  await page.setViewport(DESKTOP_VIEWPORT);
  await sleep(SETTLE_MS / 4);
}

/**
 * 定格确认:连拍两张(间隔 QUIESCE_MS),字节相同才算画面静止;最多 QUIESCE_TRIES 轮。
 * 并行负载下晚到的布局 / 图片解码 / rAF 链会让截图落在中间态——实测 5 路并行时 context-menu /
 * responsive-images 双跑差 0.5–1.7% 像素,而单跑逐字节相同。restless = 到上限仍静止不下来。
 */
async function settledShot(page, shotOpts) {
  let prev = null;
  for (let i = 1; i <= QUIESCE_TRIES; i += 1) {
    const cur = await page.screenshot(shotOpts);
    if (prev && prev.equals(cur)) return { buf: cur, tries: i, restless: false };
    prev = cur;
    await sleep(QUIESCE_MS);
  }
  return { buf: prev, tries: QUIESCE_TRIES, restless: true };
}

/** 一次截图:返回原图 webp 与现场读数 */
async function capture(browser, origin, base, id) {
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  try {
    await page.setViewport(DESKTOP_VIEWPORT);
    await page.emulateMediaFeatures([
      { name: "prefers-reduced-motion", value: "reduce" },
      { name: "prefers-color-scheme", value: "dark" },
    ]);
    await page.evaluateOnNewDocument((t) => {
      localStorage.setItem("atlas-theme", t);
    }, "dark");
    const cdp = await page.createCDPSession();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await installClockShim(cdp);
    // V26:虚拟时钟从 1ms 起步(垫片自身置 0;只在本采集器里覆盖,不动 clock-shim.mjs——与打断门禁同源)。
    // motion 库的 VisualElement.scheduleRender 用「this.renderScheduledAt < time.now()」去重,而垫片把
    // performance.now() 冻在 __vnow,起步 0 时「0 < 0」永远不成立,冻结时刻发生的 motion 值变化(减动效下
    // jump() 直达终态)永远排不进渲染——motion/damping-craft、motion/swiftui-spring 的入库参考图因此停在起点。
    // 1ms 起步后全量复测:272 条里只有这三条图变了(第三条 motion/inertia-gesture),其余 269 条逐字节不变
    // (2026-12-23 沙箱实测,墙钟 544 秒;详见文件头配方 ⑧)
    await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__vnow = 1;" });
    await installDateShim(cdp);
    await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: RAF_SHIM_SOURCE });
    await page.goto(`${origin}${base}${id}/`, { waitUntil: "networkidle0", timeout: 60_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(
      () => {
        const stage = document.querySelector(".demo-stage");
        const island = document.querySelector(".demo-stage-wrap astro-island");
        return Boolean(stage && island && !island.hasAttribute("ssr"));
      },
      { timeout: 20_000 },
    );
    await waitStageImages(page);
    await page.waitForNetworkIdle({ idleTime: 250, timeout: 8_000 }).catch(() => {});
    // 字体二次就绪:分片字体按用到的字懒加载,演示挂载后才请求的那几片不在上面的 fonts.ready 里
    await page.evaluate(() => document.fonts.ready).catch(() => {});
    await sleep(SETTLE_MS / 2);
    await advanceClock(page, PIN_MS, 40);
    await page.evaluate(() => document.fonts.ready).catch(() => {});
    // 动画 / 过渡的延迟一并归零:全局减动效规则只压时长,错峰入场的 delay 仍按真实时间排队,
    // 截图会落在「有的面板还没出现」的中间态
    await page.addStyleTag({ content: "*, *::before, *::after { animation-delay: 0s !important; transition-delay: 0s !important; }" });
    const frozen = await page.evaluate((pin) => {
      const list = document.getAnimations();
      for (const a of list) {
        try {
          a.pause();
          a.currentTime = pin;
        } catch {
          /* 不可 Seek 的动画照常留在原处 */
        }
      }
      return list.length;
    }, PIN_MS);
    await jitter(page);
    // 取整:小数偏移会让光栅落在半像素上,取整后两次加载的图才对得上
    const clip = await page.$eval(".demo-stage", (el) => {
      const r = el.getBoundingClientRect();
      return {
        x: Math.round(r.x + window.scrollX),
        y: Math.round(r.y + window.scrollY),
        width: Math.round(r.width),
        height: Math.round(r.height),
      };
    });
    const full = await settledShot(page, { type: REFERENCE_FORMAT, quality: REFERENCE_QUALITY, clip, captureBeyondViewport: true });
    return {
      full: full.buf,
      box: `${clip.width}x${clip.height}`,
      facts: { vnow: await page.evaluate(() => window.__vnow), anims: frozen },
      errors,
      restless: full.restless,
      quiesceTries: full.tries,
    };
  } finally {
    await page.close();
  }
}

/**
 * 缩略图由原图像素派生(空白页里解码 → 2:1 缩放 → 重新编码),不单独截图:单独按 0.5 比例截图时
 * 缩略图自己连拍都不稳(实测 components/validation-message 原图已静止、缩略图连拍 5 轮仍在变),
 * 派生则「原图字节相同 ⇒ 缩略图字节相同」。
 */
const makeThumb = (diffPage, full) =>
  diffPage.evaluate(
    async ({ img64, mime, scale, quality }) => {
      const load = (src) =>
        new Promise((ok, err) => {
          const img = new Image();
          img.onload = () => ok(img);
          img.onerror = () => err(new Error("decode failed"));
          img.src = src;
        });
      const img = await load(`data:${mime};base64,${img64}`);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((ok) => canvas.toBlob(ok, mime, quality / 100));
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let bin = "";
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return btoa(bin);
    },
    { img64: full.toString("base64"), mime: MIME, scale: REFERENCE_THUMB_SCALE, quality: REFERENCE_THUMB_QUALITY },
  );

/**
 * 在空白页里把两张图解码成像素再比(字节不同时才走):通道差 ≥ TOL_DELTA 的像素占比 + 包围盒;
 * withImage = 另出一张差异图 PNG(变化像素标红、其余压暗),给 --dump 落盘排查用
 */
const pixelDiff = (diffPage, a, b, withImage = false) =>
  diffPage.evaluate(
    async ({ a64, b64, mime, delta, withImage: image }) => {
      const load = (src) =>
        new Promise((ok, err) => {
          const img = new Image();
          img.onload = () => ok(img);
          img.onerror = () => err(new Error("decode failed"));
          img.src = src;
        });
      const [ia, ib] = await Promise.all([load(`data:${mime};base64,${a64}`), load(`data:${mime};base64,${b64}`)]);
      const w = ia.naturalWidth;
      const h = ia.naturalHeight;
      if (ib.naturalWidth !== w || ib.naturalHeight !== h) {
        return { ratio: 1, max: 255, bbox: [0, 0, w, h], size: [w, h, ib.naturalWidth, ib.naturalHeight], png64: "" };
      }
      const pixels = (img) => {
        const canvas = new OffscreenCanvas(w, h);
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, w, h).data;
      };
      const A = pixels(ia);
      const B = pixels(ib);
      let big = 0;
      let max = 0;
      let x0 = w;
      let y0 = h;
      let x1 = -1;
      let y1 = -1;
      for (let p = 0, i = 0; i < A.length; p += 1, i += 4) {
        const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2]));
        if (d > max) max = d;
        if (d >= delta) {
          big += 1;
          const x = p % w;
          const y = Math.floor(p / w);
          if (x < x0) x0 = x;
          if (y < y0) y0 = y;
          if (x > x1) x1 = x;
          if (y > y1) y1 = y;
        }
      }
      let png64 = "";
      if (image) {
        const canvas = new OffscreenCanvas(w, h);
        const ctx = canvas.getContext("2d");
        const out = ctx.createImageData(w, h);
        for (let i = 0; i < A.length; i += 4) {
          const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2]));
          if (d >= delta) {
            out.data[i] = 255;
            out.data[i + 1] = 0;
            out.data[i + 2] = 0;
          } else {
            out.data[i] = A[i] / 3;
            out.data[i + 1] = A[i + 1] / 3;
            out.data[i + 2] = A[i + 2] / 3;
          }
          out.data[i + 3] = 255;
        }
        ctx.putImageData(out, 0, 0);
        const blob = await canvas.convertToBlob({ type: "image/png" });
        const bytes = new Uint8Array(await blob.arrayBuffer());
        let bin = "";
        for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        png64 = btoa(bin);
      }
      return { ratio: big / (w * h), max, bbox: big ? [x0, y0, x1, y1] : null, png64 };
    },
    { a64: a.toString("base64"), b64: b.toString("base64"), mime: MIME, delta: TOL_DELTA, withImage },
  );

/** 两张图是否一致:字节相同即一致;否则像素比,阈值按条目(读数容差)。返回 { same, how: exact | tolerated | diff, ratio?, bbox? } */
async function sameImage(diffPage, a, b, id, withImage = false) {
  if (a.equals(b)) return { same: true, how: "exact" };
  const d = await pixelDiff(diffPage, a, b, withImage);
  return d.ratio <= toleranceOf(id) ? { same: true, how: "tolerated", ratio: d.ratio } : { same: false, how: "diff", ratio: d.ratio, bbox: d.bbox, png64: d.png64 };
}

const kb = (n) => `${(n / 1024).toFixed(1)}KB`;
const HOW = { sample: "随机样张(设计上随机,不比对)", restless: "静止不下来", exact: "逐字节一致", tolerated: "容差内一致", diff: "超阈不一致", thumb: "缩略图不一致" };

const gate = defineGate({
  name: "check-references",
  url: import.meta.url,
  needs: { dist: true, server: true, edge: true },
  skipWithoutBrowser: true,
  pool: workers,
  preflight(ctx) {
    if (!Number.isInteger(workers) || workers < 1 || workers > 12) {
      console.error("usage: --workers 须为 1–12 的整数");
      ctx.exit(2);
    }
    const allIds = listEntries(join(ctx.root, "src", "content", "entries"));
    const ids = only.length ? only : allIds;
    const unknown = ids.filter((id) => !allIds.includes(id));
    if (unknown.length) {
      console.error(`未知条目 id:${unknown.join("、")}`);
      ctx.exit(2);
    }
    const noPage = ids.filter((id) => !existsSync(join(ctx.dist, id, "index.html")));
    if (noPage.length) {
      ctx.fail(`dist 里没有这些条目的页面(先 build):${noPage.slice(0, 5).join("、")}${noPage.length > 5 ? "…" : ""}`);
    }
    return { ids, publicDir: join(ctx.root, "public") };
  },
  async run(ctx) {
    const { ids, publicDir } = ctx.pre;
    const pools = ctx.pools.map((p) => ({ ...p }));
    for (const pool of pools) pool.diffPage = await pool.browser.newPage();
    const fileOf = (id, variant = "full") => join(publicDir, referenceFile(id, variant));
    const read = (file) => (existsSync(file) ? readFileSync(file) : null);
    const write = (id, full, thumb) => {
      mkdirSync(dirname(fileOf(id)), { recursive: true });
      writeFileSync(fileOf(id), full);
      writeFileSync(fileOf(id, "thumb"), thumb);
    };

    const rows = new Array(ids.length);
    let next = 0;
    const t0 = Date.now();
    const work = async (pool) => {
      while (next < ids.length) {
        const i = next++;
        const id = ids[i];
        const started = Date.now();
        let row;
        try {
          const a = await capture(pool.browser, ctx.origin, ctx.base, id);
          const errors = a.errors.slice(0, 2).join(" | ").slice(0, 160);
          const prev = read(fileOf(id));
          const prevThumb = read(fileOf(id, "thumb"));
          if (a.restless) {
            // 到上限仍静止不下来:截图不可信,写入与校核都判不稳定
            row = { id, status: "unstable", how: "restless", note: `连拍 ${a.quiesceTries} 轮画面仍在变` };
          } else if (SAMPLE_ENTRIES.has(id)) {
            // 设计上随机的演示:参考图 = 一张随机样张(写入落盘;校核只核文件在、不做像素比对)
            if (update) {
              const thumb = Buffer.from(await makeThumb(pool.diffPage, a.full), "base64");
              if (!prev || !prev.equals(a.full) || !prevThumb || !prevThumb.equals(thumb)) {
                write(id, a.full, thumb);
                row = { id, status: "written", how: "sample", bytes: a.full.length, thumbBytes: thumb.length };
              } else {
                row = { id, status: "kept", how: "sample", bytes: a.full.length, thumbBytes: thumb.length };
              }
            } else {
              row = { id, status: "sample", how: "sample", bytes: prev?.length ?? 0, thumbBytes: prevThumb?.length ?? 0 };
            }
          } else if (update) {
            // 写入:双跑一致才落盘(字节相同,或只剩抗锯齿级抖动)
            const b = await capture(pool.browser, ctx.origin, ctx.base, id);
            if (b.restless) {
              row = { id, status: "unstable", how: "restless", note: `第二跑连拍 ${b.quiesceTries} 轮画面仍在变` };
            } else {
              const twice = await sameImage(pool.diffPage, a.full, b.full, id, Boolean(dumpDir));
              if (!twice.same) {
                row = { id, status: "unstable", how: "diff", ratio: twice.ratio, bbox: twice.bbox };
                if (dumpDir) {
                  mkdirSync(dumpDir, { recursive: true });
                  const name = id.replaceAll("/", "__");
                  writeFileSync(join(dumpDir, `${name}.A.webp`), a.full);
                  writeFileSync(join(dumpDir, `${name}.B.webp`), b.full);
                  writeFileSync(join(dumpDir, `${name}.diff.png`), Buffer.from(twice.png64, "base64"));
                }
              } else {
                const thumb = Buffer.from(await makeThumb(pool.diffPage, a.full), "base64");
                const changed = !prev || !prev.equals(a.full) || !prevThumb || !prevThumb.equals(thumb);
                if (changed) write(id, a.full, thumb);
                row = { id, status: changed ? "written" : "kept", how: twice.how, ratio: twice.ratio, bytes: a.full.length, thumbBytes: thumb.length };
              }
            }
          } else if (!prev || !prevThumb) {
            row = { id, status: "missing" };
          } else {
            // 校核:入库图 vs 此刻重截(缩略图由原图派生,原图一致即一致,不单独比)
            const now = await sameImage(pool.diffPage, prev, a.full, id);
            row = {
              id,
              status: now.same ? "ok" : "stale",
              how: now.how,
              ratio: now.ratio,
              bbox: now.bbox,
              bytes: prev.length,
              thumbBytes: prevThumb.length,
            };
          }
          Object.assign(row, { box: a.box, anims: a.facts.anims, vnow: a.facts.vnow, quiesceTries: a.quiesceTries, errors });
        } catch (err) {
          row = { id, status: "error", note: String(err?.message ?? err).slice(0, 200) };
        }
        row.ms = Date.now() - started;
        rows[i] = row;
        if ((i + 1) % 25 === 0 || i + 1 === ids.length) {
          console.error(`  … ${i + 1}/${ids.length} ${Math.round((Date.now() - t0) / 1000)}s`);
        }
      }
    };
    await Promise.all(pools.map(work));
    for (const pool of pools) await pool.diffPage.close().catch(() => {});

    for (const r of rows) {
      const detail = [
        r.note,
        r.box,
        r.how ? (HOW[r.how] ?? r.how) : "",
        r.bytes ? `${kb(r.bytes)} + 缩略 ${kb(r.thumbBytes)}` : "",
        r.ratio !== undefined ? `变化像素占比 ${(r.ratio * 100).toFixed(2)}%` : "",
        r.bbox ? `包围盒 x${r.bbox[0]}–${r.bbox[2]} y${r.bbox[1]}–${r.bbox[3]}` : "",
        r.errors ? `console:${r.errors}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      ctx.check(`reference ${r.id}${update ? "(双跑)" : ""}`, !BAD.has(r.status), detail);
    }

    const count = (status) => rows.filter((r) => r.status === status).length;
    const shot = rows.filter((r) => !BAD.has(r.status) || r.status === "stale");
    const summary = {
      mode: update ? "update" : "check",
      entries: ids.length,
      ok: count("ok"),
      sample: rows.filter((r) => r.how === "sample").length,
      written: count("written"),
      kept: count("kept"),
      missing: count("missing"),
      stale: count("stale"),
      unstable: count("unstable"),
      error: count("error"),
      tolerated: rows.filter((r) => r.how === "tolerated").length,
      boxes: [...new Set(rows.filter((r) => r.box).map((r) => r.box))],
      documentAnimations: rows.filter((r) => r.anims > 0).length,
      bytes: shot.reduce((s, r) => s + (r.bytes ?? 0), 0),
      thumbBytes: shot.reduce((s, r) => s + (r.thumbBytes ?? 0), 0),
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
        pinMs: PIN_MS,
        format: REFERENCE_FORMAT,
        quality: REFERENCE_QUALITY,
        thumbScale: REFERENCE_THUMB_SCALE,
        thumbQuality: REFERENCE_THUMB_QUALITY,
        tolDelta: TOL_DELTA,
        tolRatio: TOL_RATIO,
        sampleEntries: [...SAMPLE_ENTRIES],
        readoutTolerance: Object.fromEntries(READOUT_TOLERANCE),
        workers,
      },
      rows,
    });
    console.log(
      `参考图 ${summary.mode === "update" ? "写入" : "校核"} ${ids.length} 条:${summary.mode === "update" ? `落盘 ${summary.written} · 未变 ${summary.kept}` : `一致 ${summary.ok}(容差通过 ${summary.tolerated})· 过期 ${summary.stale} · 缺失 ${summary.missing}`} · 随机样张 ${summary.sample} · 不稳定 ${summary.unstable} · 截不成 ${summary.error} · 舞台尺寸 ${summary.boxes.join("/")} · 合计 ${(summary.bytes / 1048576).toFixed(2)}MB + 缩略 ${(summary.thumbBytes / 1048576).toFixed(2)}MB · 墙钟 ${(summary.wallMs / 1000).toFixed(0)}s · 单条均 ${summary.avgMs}ms · 证据 ${proof}`,
    );
    return { ok: ctx.failures.length === 0 };
  },
});

process.exit(await runGates([gate]));
