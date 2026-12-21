// 感知实验 4(盲复刻前后测):执行器。三个条件 × 三颗种子 × 双跑:
//   original  原件(dist 里的条目页;对照上限:名称无关判定清单在原件上应当全过,否则是判定器写错了)
//   before    前测复刻件(out/replication/<条目>/replica-before/,只凭 V20 之前的简报 brief-before.md)
//   after     后测复刻件(out/replication/<条目>/replica/,只凭携带行为契约的简报 brief.md)
// 每个条件记两样:
//   ① 判定清单的逐条结果(scripts/perception/exp4-checklists.mjs;与词表无关,只取两版简报共有的行为)
//   ② 状态时间线:与原件同一刺激、同一采样的在场量序列(capture.mjs),用于帧匹配率
// 这里的断言只管「实验是否成立」:清单全部执行且无判定器异常、双跑一致、捕获工件齐备且双跑逐字节一致、
// 原件全过清单。前后测的差值不设断言——假设成立与否由 scripts/perception/analyze.mjs 读数据后如实报。
// 口径:「同代理复刻」——两个条件的复刻件都出自同一个代理(它见过原件),盲的是信息面(只凭简报),不是人。
// 用法:node scripts/perception/exp4-run.mjs(需要 dist 与 Edge;ATLAS_EXP4_ONLY=<条目> 只跑一条)
//      → out/design-study/v20/perception/exp4/data.json + captures/<条件>/<条目>/{a,b}/capture-session.json
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { defineGate, runGates } from "../lib/gate-kit.mjs";
import { HYDRATED } from "../lib/behavior-runtime.mjs";
import { bumpClock, installClockShim, settle } from "../lib/clock-shim.mjs";
import { advanceTimeline, installTimelineShim } from "../lib/timeline-shim.mjs";
import { replicationDir } from "../lib/replication-brief.mjs";
import { BEFORE_REF, BEFORE_SCHEMA_REF } from "./before-brief.mjs";
import { EXP4_ENTRIES, JUDGES } from "./exp4-checklists.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = "design-study/v20/perception/exp4";
const CONDITIONS = ["original", "before", "after"];
const RUNS = 2;
const ONLY = process.env.ATLAS_EXP4_ONLY ?? "";

const gitHead = () => execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim();

const targetOf = (ctx, condition, id) => {
  if (condition === "original") return { url: `${ctx.origin}${ctx.base}${id}/`, label: "dist 条目页", hydrate: true };
  const html = join(replicationDir(id), condition === "before" ? "replica-before" : "replica", "index.html");
  return { url: pathToFileURL(html).href, label: relative(root, html).replaceAll("\\", "/"), hydrate: false };
};

/** 判定清单的一轮:新开页面 → 冻结时钟( scrub 轨再装时间线垫片)→ 逐条执行 */
async function runChecklist(ctx, target, judge) {
  const page = await ctx.openPage({ viewport: { width: 1440, height: 900, deviceScaleFactor: 1 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror:${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error:${m.text()}`);
  });
  const cdp = await page.createCDPSession();
  await cdp.send("Page.enable");
  await installClockShim(cdp);
  if (judge.scrub) await installTimelineShim(cdp);
  await page.goto(target.url, { waitUntil: "load", timeout: 60_000 });
  await page.waitForSelector("[data-behavior-state]", { timeout: 30_000 });
  if (target.hydrate) await page.waitForFunction(HYDRATED, { polling: "raf", timeout: 30_000 }, "[data-behavior-state]");
  await page.evaluate(() => document.fonts.ready);
  await settle(page);
  // 焦点哨兵:文档首尾各放一个可聚焦的空元素。没有它,Tab 从文档最后一个可聚焦元素出发会离开网页
  // (焦点去浏览器界面,focusin 委托收不到事件)——焦点困的判定就被「遮罩后面还有没有别的控件」这种
  // 偶然的 DOM 顺序左右。三个条件同样处置,判的才是焦点困逻辑本身。
  await page.evaluate(() => {
    const mk = () => {
      const s = document.createElement("span");
      s.tabIndex = 0;
      return s;
    };
    document.body.append(mk());
    document.body.prepend(mk());
  });

  const h = {
    page,
    bag: {},
    settle: () => settle(page),
    async step(ms) {
      await bumpClock(page, ms);
      if (judge.scrub) await advanceTimeline(page, ms);
      await settle(page);
    },
    read: () => page.evaluate(judge.probe),
    eval: (fn, ...args) => page.evaluate(fn, ...args),
    click: (sel) =>
      page.evaluate((s) => {
        const el = document.querySelector(s);
        if (!el) return false;
        el.click();
        return true;
      }, sel),
    async rm(on) {
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: on ? "reduce" : "no-preference" }]);
      await settle(page);
      await settle(page);
    },
    async press(key, shift) {
      if (shift) await page.keyboard.down("Shift");
      await page.keyboard.press(key);
      if (shift) await page.keyboard.up("Shift");
      await settle(page);
    },
  };
  for (const [name, fn] of Object.entries(judge.helpers ?? {})) h[name] = (...args) => fn(h, ...args);

  const items = [];
  for (const item of judge.items) {
    const row = { id: item.id };
    try {
      const violations = await item.run(h);
      row.pass = violations.length === 0;
      row.violations = violations;
    } catch (err) {
      row.pass = false;
      row.violations = [];
      row.harnessError = String(err?.message ?? err).slice(0, 300);
    }
    items.push(row);
  }
  await page.close().catch(() => {});
  return { items, errors, bag: h.bag };
}

/** 状态时间线捕获:与原件帧序列门禁同一刺激 / 时长 / 步数 / 观测项(外加判定器的在场量),截帧不入库 */
function captureTimeline(ctx, condition, id, judge, tag) {
  const key = id.replaceAll("/", "_");
  const recipe = JSON.parse(readFileSync(join(root, "out", "frame-seq", key + "-a", "capture-session.json"), "utf8"));
  const watch = [...recipe.watch, ...(judge.extraWatch ?? [])];
  const outDir = join(root, "out", OUT, "captures", condition, key, tag);
  const target = condition === "original" ? null : targetOf(ctx, condition, id);
  execFileSync(
    process.execPath,
    [
      join(root, "scripts", "measure", "capture.mjs"),
      "--entry", id,
      "--stimulus", judge.stimulus,
      "--duration", String(recipe.durationMs),
      "--steps", String(recipe.steps),
      ...watch.flatMap((w) => ["--watch", w]),
      ...(judge.scrub ? ["--pause-anim"] : []),
      ...(target ? ["--page-url", target.url] : []),
      "--out", outDir,
    ],
    { timeout: 180_000, encoding: "utf8" },
  );
  rmSync(join(outDir, "frames"), { recursive: true, force: true });
  return readFileSync(join(outDir, "capture-session.json"), "utf8");
}

/** 在场量序列的区间表示:key=0 的在场量名用 1/0 标注 */
const segmentsOf = (presence, keys) => {
  const out = [];
  presence.forEach((vector, i) => {
    const label = keys.map((k, j) => `${k}=${vector[j] ? 1 : 0}`).join(",");
    const last = out[out.length - 1];
    if (last && last.label === label) last.tEnd = i;
    else out.push({ label, tStart: i, tEnd: i });
  });
  return out.map((seg) => `${seg.label}[采样 ${seg.tStart}..${seg.tEnd}]`).join(" ");
};

const gate = defineGate({
  name: "perception-exp4",
  url: import.meta.url,
  needs: { dist: true, server: true, edge: true },
  skipWithoutBrowser: true,
  async run(ctx) {
    const entries = EXP4_ENTRIES.filter((id) => !ONLY || id === ONLY);
    const data = {
      experiment: "exp4",
      title: "盲复刻前后测:无词表 prompt vs 带词表 prompt",
      date: new Date().toISOString().slice(0, 10),
      refs: { beforeRenderer: BEFORE_REF, beforeSchema: BEFORE_SCHEMA_REF, head: gitHead() },
      conditions: CONDITIONS,
      runs: RUNS,
      scope: "同代理复刻:两个条件的复刻件出自同一代理(见过原件);盲的是信息面(只凭各自简报),不是人",
      judge: "名称无关:只取两版简报共有的行为与接口;不读状态名、不读参数钩子、不读复刻件源码",
      entries: {},
    };

    for (const id of entries) {
      const judge = JUDGES[id];
      const record = { stimulus: judge.stimulus, scrub: judge.scrub, presenceKeys: judge.presenceKeys, items: judge.items.map(({ id: itemId, source }) => ({ id: itemId, source })), conditions: {} };
      data.entries[id] = record;
      let baseline = null;

      for (const condition of CONDITIONS) {
        const target = targetOf(ctx, condition, id);
        if (condition !== "original" && !existsSync(join(root, target.label))) {
          ctx.check(`exp4 ${id} ${condition} present`, false, `缺 ${target.label}`);
          continue;
        }
        // ① 判定清单 × 双跑
        const runs = [];
        for (let r = 0; r < RUNS; r++) runs.push(await runChecklist(ctx, target, judge));
        const first = runs[0];
        const harnessErrors = runs.flatMap((run) => run.items.filter((item) => item.harnessError).map((item) => `${item.id}:${item.harnessError}`));
        const pageErrors = runs.flatMap((run) => run.errors);
        const failed = first.items.filter((item) => !item.pass).map((item) => item.id);
        const vectorOf = (run) => run.items.map((item) => item.pass);
        const stable = runs.every((run) => JSON.stringify(vectorOf(run)) === JSON.stringify(vectorOf(first)));
        ctx.check(`exp4 ${id} ${condition} checklist-executed`, harnessErrors.length === 0, harnessErrors.length ? harnessErrors.slice(0, 2).join(" | ") : `${first.items.length} 条判定全部执行完毕`);
        ctx.check(`exp4 ${id} ${condition} double-run-consistent`, stable, stable ? "双跑逐条同果" : "双跑结果不一致");
        ctx.check(`exp4 ${id} ${condition} console-clean`, pageErrors.length === 0, pageErrors.length ? `${pageErrors.length} 条控制台错误:${pageErrors[0]}` : `${RUNS} 轮 0 错`);
        if (condition === "original") ctx.check(`exp4 ${id} original ceiling`, failed.length === 0, failed.length ? `判定清单在原件上未全过(判定器写错了):${failed.join(" ")}` : "名称无关判定清单在原件上全过(判定器成立)");

        // ② 状态时间线 × 双捕获
        let timeline;
        try {
          const a = captureTimeline(ctx, condition, id, judge, "a");
          const b = captureTimeline(ctx, condition, id, judge, "b");
          const session = JSON.parse(a);
          const presence = session.samples.map((s) => judge.presence(s));
          timeline = { samples: presence.length, stable: a === b, segments: segmentsOf(presence, judge.presenceKeys) };
          if (condition === "original") baseline = presence;
          else {
            const matches = presence.filter((vector, i) => JSON.stringify(vector) === JSON.stringify(baseline?.[i] ?? null)).length;
            timeline.matches = matches;
            timeline.rate = +(matches / Math.max(1, presence.length)).toFixed(4);
            timeline.originalSegments = segmentsOf(baseline, judge.presenceKeys);
          }
          ctx.check(`exp4 ${id} ${condition} timeline-captured`, presence.length > 0 && timeline.stable && (condition === "original" || presence.length === baseline.length), `在场量 ${judge.presenceKeys.join(" + ")} · ${presence.length} 个采样 · ${timeline.stable ? "双捕获逐字节一致" : "双捕获漂移"}${timeline.rate !== undefined ? ` · 与原件逐采样一致 ${timeline.rate * 100}%` : ""}`);
        } catch (err) {
          ctx.check(`exp4 ${id} ${condition} timeline-captured`, false, String(err?.message ?? err).slice(0, 200));
        }
        record.conditions[condition] = { target: target.label, runs, timeline };
      }
    }
    const file = ctx.writeProof(`${OUT}/data.json`, data);
    console.log(`EXP4_DATA ${relative(root, file)}`);
    return { ok: ctx.failures.length === 0 };
  },
});

process.exit(await runGates([gate]));
