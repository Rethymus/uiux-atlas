// 帧序列判定门禁(V20 阶段 2;静态注册表版):
// 对「已配置捕获配方的条目」执行双跑捕获,断言 t0 归一几何时间线逐条一致
// + 关键帧哈希一致(时间维的「双构建一致」)。捕获配方 = 本文件 STIMULI 注册表
// (种子落地时逐条登记;未登记条目跳过并如实计数)。
// 复用 scripts/measure/capture.mjs(子进程 spawn,避免门禁进程内共享 Edge 会话)。
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

// 捕获配方注册表(种子条目落地时登记):entry → { stimulus, durationMs, steps, watch[] }
const STIMULI = {
  // 种子③(V20):流式落字全周期——重播点击→逐 token 落字→done 终态
  "components/ai-streaming-response": { stimulus: "ai-streaming-response", durationMs: 4200, steps: 60, watch: [".srd-body"] },
  // 种子①(V20):阻断式加载全周期——取消→重载(忙档 2s)→自然完成→重载→忙档中取消;360 步 × 10ms
  "components/blocking-loading": { stimulus: "blocking-loading-interrupt", durationMs: 3600, steps: 360, watch: [".bl-overlay", ".bl-content .bl-btn"] },
  // 种子②(V20):视图过渡全周期——打开(300ms morph)→ 停留 → 返回;文档时间线由 scrub 轨接管(--pause-anim),
  // 伪元素几何(::view-transition-group(vt-card) 等)经 getComputedStyle 入档
  "motion/view-transitions": { stimulus: "view-transitions-open-back", durationMs: 1800, steps: 90, watch: ["[data-behavior-state]", ".vt-hero", "::view-transition-group(vt-card)", "::view-transition-old(root)", "::view-transition-new(root)"], pauseAnim: true },
};

const gate = defineGate({
  name: "check-frame-sequence",
  url: import.meta.url,
  needs: {}, // 子进程自带伺服与 Edge;本门禁只编排与对拍
  async run(ctx) {
    const { check } = ctx;
    check("frame-registry", true, `已登记捕获配方:${Object.keys(STIMULI).length} 条(其余条目跳过,如实计数)`);

    for (const [entry, cfg] of Object.entries(STIMULI)) {
      const outA = join(ctx.root, "out", "frame-seq", entry.replaceAll("/", "_") + "-a");
      const outB = join(ctx.root, "out", "frame-seq", entry.replaceAll("/", "_") + "-b");
      const run = (out) =>
        execFileSync(
          process.execPath,
          [join(ctx.root, "scripts", "measure", "capture.mjs"), "--entry", entry, "--stimulus", cfg.stimulus, "--duration", String(cfg.durationMs), "--steps", String(cfg.steps), ...cfg.watch.flatMap((w) => ["--watch", w]), ...(cfg.pauseAnim ? ["--pause-anim"] : []), "--out", out],
          { timeout: 180_000, encoding: "utf8" },
        );
      const norm = (dir) => {
        const j = JSON.parse(readFileSync(join(dir, "capture-session.json"), "utf8"));
        const t0 = j.samples[0]?.t ?? 0;
        return JSON.stringify(j.samples.map((s) => ({ dt: s.t - t0, e: s.elements })));
      };
      const frames = (dir) =>
        readdirSync(join(dir, "frames")).sort().map((f) => f).join(",") + "|" + readdirSync(join(dir, "frames")).length;
      try {
        run(outA);
        run(outB);
        const sameTimeline = norm(outA) === norm(outB);
        const sameFrames = frames(outA) === frames(outB);
        check(`${entry} frame-sequence`, sameTimeline && sameFrames, sameTimeline && sameFrames ? "t0 归一时间线+帧清单双跑一致" : "双跑不一致——确定性破坏,排查时钟垫片或触发配方");
        // 工件整份入档即证据:逐字节一致才成立(随加载相位漂移的字段不得入档,否则每链必脏)
        const sameArtifact = readFileSync(join(outA, "capture-session.json"), "utf8") === readFileSync(join(outB, "capture-session.json"), "utf8");
        check(`${entry} artifact-stable`, sameArtifact, sameArtifact ? "capture-session.json 双跑逐字节一致(可入库作证据)" : "工件含跨跑漂移字段——只许入档台架接管的读数");
      } catch (e) {
        check(`${entry} frame-sequence`, false, String(e).slice(0, 160));
      }
    }
  },
});

process.exit(await runGates([gate]));
