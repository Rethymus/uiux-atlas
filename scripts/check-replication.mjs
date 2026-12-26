// 盲复刻门禁(V20 阶段 4):复刻代理只凭简报(= 条目的一键复刻 Prompt)重建的复刻件,
// 须过与原件同一套行为验收。回答的是产品的核心承诺:prompt 够不够一个代理把行为重建出来。
// 证据链 out/replication/<条目>/:
//   brief.md      简报(与站点导出逐字节相同;门禁核对入库简报仍是当前 Prompt 的产物)
//   replica/      复刻件(纯 HTML/CSS/JS,不依赖站点代码)
//   gaps.md       复刻时发现的简报缺口与回填记录(人工撰写;没有记录 = 没有如实留痕)
//   proof.json    运行证据(种子 × 双跑 + 覆盖路径,与行为门禁同一套运行核)
//   capture-a|-b/ 复刻件的状态时间线捕获(与原件 out/frame-seq/<条目>-a 逐采样对拍)
// 口径:「同代理复刻」——复刻者见过原实现,但落笔只对照简报。「盲」指信息面(只凭简报),不指人;
// 复刻件驱动只观测简报定义过的接口(见 scripts/lib/replica-drivers.mjs),README 如实标注这一口径。
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { defineGate, runGates } from "./lib/gate-kit.mjs";
import { EVENTS_PER_RUN, MAX_GAP_MS, TICK_MS, firstDiff, fuzzRun } from "./lib/behavior-runtime.mjs";
import { REPLICA_STIMULI, REPLICATION_DRIVERS } from "./lib/replica-drivers.mjs";
import { briefPath, buildBriefs, replicationDir } from "./lib/replication-brief.mjs";
import { readTextLf } from "./lib/eol.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// 排障旋钮(默认全量):ATLAS_REPLICATION_SEEDS=2003 只跑指定种子、ATLAS_REPLICATION_ONLY=<条目> 只跑指定条目。
// 种子与行为门禁不同号:复刻件要在一组它没对拍过的随机序列上过关,才算「按契约重建」而非「按证据拟合」。
const REPLICATION_SEEDS = (process.env.ATLAS_REPLICATION_SEEDS ?? "2001,2002,2003,2004").split(",").map(Number);
const ONLY = process.env.ATLAS_REPLICATION_ONLY ?? "";
/** 简报要求复刻件暴露的行为验收接口 */
const HOOKS = ["data-behavior-state", "__atlasParam", "__atlasParams"];

const gate = defineGate({
  name: "check-replication",
  url: import.meta.url,
  needs: { dist: true, edge: true }, // dist 仅供 capture.mjs 起静态伺服;复刻件本身走 file://
  skipWithoutBrowser: true,
  async run(ctx) {
    const { check } = ctx;
    const drivers = Object.entries(REPLICATION_DRIVERS).filter(([id]) => !ONLY || id === ONLY);
    check("replication-scope", drivers.length > 0, `已登记复刻件:${drivers.length} 条(${drivers.map(([id]) => id).join(" / ")})· 种子 ${REPLICATION_SEEDS.length} 个 × ${EVENTS_PER_RUN} 次事件 · 双跑对拍 + 状态时间线对拍`);

    for (const [id, driver] of drivers) {
      const dir = replicationDir(id);
      const html = join(dir, "replica", "index.html");
      if (!existsSync(html)) {
        check(`${id} replica-present`, false, "已登记复刻驱动,但缺 out/replication/…/replica/index.html");
        continue;
      }
      const source = readFileSync(html, "utf8");

      // ① 简报与接口(静态):简报必须是当前 Prompt 的逐字节产物——契约或 Prompt 一改,复刻件就得重新复核
      // 换行先归一(V29):autocrlf 把入库的 LF 检出成 CRLF,不归一会把检出换行误报成「简报过期」(见 lib/eol.mjs)
      let brief = "";
      try {
        brief = readTextLf(briefPath(id));
      } catch {
        brief = "";
      }
      const current = `${buildBriefs([id])[id]}\n`;
      check(
        `${id} brief-current`,
        brief === current,
        brief === current ? `简报 ${current.length} 字符,与当前导出 Prompt 逐字节相同(CRLF 归一后)` : `入库简报与当前 Prompt 不同(${brief.length} vs ${current.length} 字符):契约或 Prompt 改动后须重落简报并复核复刻件`,
      );
      const missingHooks = HOOKS.filter((hook) => !source.includes(hook));
      const leaks = /_astro|src\/lib\//.test(source);
      check(
        `${id} replica-interface`,
        missingHooks.length === 0 && !leaks,
        missingHooks.length ? `缺行为验收接口:${missingHooks.join(" ")}` : leaks ? "复刻件引用了站点代码" : `行为验收接口齐全(${HOOKS.length} 项)· 复刻件 ${source.length} 字符,不依赖站点代码`,
      );
      const gapsFile = join(dir, "gaps.md");
      check(`${id} gaps-recorded`, existsSync(gapsFile) && readFileSync(gapsFile, "utf8").trim().length > 0, "复刻时发现的简报缺口有记录(gaps.md)");

      // ② 运行档:与行为门禁同一套运行核,同一套判定——只是页面换成了复刻件
      const target = { url: pathToFileURL(html).href, replica: true };
      const schema = JSON.parse(readFileSync(join(root, "src", "content", "entries", ...id.split("/"), "schema.json"), "utf8"));
      const coverage = new Map();
      const runs = [];
      let errors = 0;
      for (const seed of REPLICATION_SEEDS) {
        const a = await fuzzRun(ctx, id, schema, driver, seed, coverage, null, target);
        const b = await fuzzRun(ctx, id, schema, driver, seed, coverage, null, target);
        const diff = firstDiff(a.transitions, b.transitions) || (JSON.stringify(a.violations) === JSON.stringify(b.violations) ? "" : `违例不一致:A ${JSON.stringify(a.violations)} / B ${JSON.stringify(b.violations)}`);
        if (diff) a.violations.push(`同种子双跑不一致:${diff}`);
        errors += a.errors.length + b.errors.length;
        for (const e of a.errors.slice(0, 3)) a.violations.push(e);
        runs.push(a);
        check(
          `${id} replica seed-${seed}`,
          a.violations.length === 0,
          a.violations.length ? a.violations.slice(0, 3).join(" | ") : `${a.transitions.length} 次转移全部命中矩阵 · 到期 ${a.expiries} · 期限保持 ${a.holds} · 跳过 ${a.skipped} · 双跑一致`,
        );
      }
      for (const [k, path] of (driver.paths ?? []).entries()) {
        const r = await fuzzRun(ctx, id, schema, driver, 5000 + k, coverage, path, target);
        errors += r.errors.length;
        for (const e of r.errors.slice(0, 3)) r.violations.push(e);
        runs.push(r);
        const trace = r.transitions.map((t) => `${t.from} --${t.event}--> ${t.to}`).join(" · ");
        check(`${id} replica path-${k + 1}`, r.violations.length === 0, r.violations.length ? r.violations.slice(0, 3).join(" | ") : `${trace} · 违例 0`);
      }
      const gap = driver.coverage.filter(([s, e]) => !coverage.has(`${s}|${e}`));
      check(`${id} replica coverage`, gap.length === 0, gap.length ? `覆盖缺口:${gap.map(([s, e]) => `(${s}, ${e})`).join(" ")}` : `${driver.coverage.length} 组全部命中:${driver.coverage.map(([s, e]) => `${s}×${e}=${coverage.get(`${s}|${e}`)}`).join(" ")}`);
      check(`${id} replica console-clean`, errors === 0, errors ? `${errors} 条控制台错误:${runs.flatMap((r) => r.errors)[0]}` : `${REPLICATION_SEEDS.length * 2} 次运行 0 错`);
      ctx.writeProof(`replication/${id.replaceAll("/", "_")}/proof.json`, {
        gate: "check-replication",
        method: "同代理复刻:只凭简报(= 一键复刻 Prompt)重建;判定逻辑与行为门禁同源,读数只取简报定义的接口",
        clock: "clock-shim(时钟冻结态注入;时间流逝只在台架推进时发生)",
        entry: id,
        replica: "replica/index.html",
        seeds: REPLICATION_SEEDS,
        events: EVENTS_PER_RUN,
        maxGapMs: MAX_GAP_MS,
        tickMs: TICK_MS,
        coverage: Object.fromEntries(coverage),
        runs,
      });

      // ③ 状态时间线:复刻件与原件在同一刺激、同一采样下逐采样同态(几何属于实现,不比)
      const originalPath = join(root, "out", "frame-seq", id.replaceAll("/", "_") + "-a", "capture-session.json");
      if (!existsSync(originalPath)) {
        check(`${id} timeline-parity`, false, "缺原件捕获工件 out/frame-seq/<条目>-a(先跑 check:frame-seq)");
        continue;
      }
      const original = JSON.parse(readFileSync(originalPath, "utf8"));
      const stimulus = REPLICA_STIMULI[id];
      // 需要 scrub 轨的配方(原件工件的时间线垫片标记)照样接管文档时间线,复刻件才可确定性捕获
      const scrub = typeof original.clock === "string" && original.clock.includes("timeline-shim");
      const run = (out) =>
        execFileSync(
          process.execPath,
          [join(root, "scripts", "measure", "capture.mjs"), "--entry", id, "--stimulus", stimulus, "--duration", String(original.durationMs), "--steps", String(original.steps), ...original.watch.flatMap((w) => ["--watch", w]), ...(scrub ? ["--pause-anim"] : []), "--page-url", target.url, "--out", out],
          { timeout: 180_000, encoding: "utf8" },
        );
      const outA = join(dir, "capture-a");
      const outB = join(dir, "capture-b");
      try {
        run(outA);
        run(outB);
        const sessionA = readFileSync(join(outA, "capture-session.json"), "utf8");
        const sessionB = readFileSync(join(outB, "capture-session.json"), "utf8");
        const expected = original.samples.map((s) => s.state ?? null);
        const times = original.samples.map((s) => s.t - (original.samples[0]?.t ?? 0));
        const got = JSON.parse(sessionA).samples.map((s) => s.state ?? null);
        const firstMismatch = got.findIndex((state, i) => state !== expected[i]);
        // 区间按毫秒报(采样序号会误读成毫秒)
        const segments = (list) => {
          const out = [];
          list.forEach((state, i) => {
            const last = out[out.length - 1];
            if (last && last.state === state) last.tEnd = times[i];
            else out.push({ state, tStart: times[i], tEnd: times[i] });
          });
          return out.map((seg) => `${seg.state}[${seg.tStart}..${seg.tEnd}]`).join(" ");
        };
        check(
          `${id} timeline-parity`,
          got.length === expected.length && firstMismatch === -1,
          got.length === expected.length && firstMismatch === -1
            ? `刺激 ${stimulus} · ${got.length} 个采样逐采样同态:${segments(got)}`
            : `第 ${firstMismatch + 1} 个采样起不同态(原件 ${segments(expected)} / 复刻件 ${segments(got)})`,
        );
        const stable = sessionA === sessionB;
        check(`${id} replica artifact-stable`, stable, stable ? "复刻件 capture-session.json 双跑逐字节一致" : "复刻件捕获双跑漂移——确定性破坏");
      } catch (e) {
        check(`${id} timeline-parity`, false, String(e).slice(0, 200));
      }
    }
  },
});

process.exit(await runGates([gate]));
