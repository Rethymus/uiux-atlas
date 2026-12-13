// 类别 10/22:陈旧基线(visual/perf 字节锚/demo-gate)。
// 历史实例:367488b7(round32 三新条目未随轮刷新)、round30 out/round30-report.md:41
// (第 2 轮双跑证明后选择性重锚 2 张)、round33 out/round33-report.md:40(graph-dark
// 3.669%)、round34 out/round34-report.md:28、round26 out/round26-report.md:61-63、
// 576d107b(页高定位基线内容性重建)。
// 防线锚点:
//   · scripts/check-visual.mjs:171 DEFAULT_THRESHOLD_PCT=0.1(--update 纪律:只吸收超阈张);
//   · scripts/check-demos.mjs:6-9 + out/demo-gate-baseline.json note(--all 仅对相对基线
//     「新增失败」exit 1;基线文件不存在 → 写出基线并 exit 0)。
// 性质:
//   A(fuzz,红/绿):吸收选择器对任意漂移报告集,恰好选中 diffPct>0.1 的张;亚阈张永不吸收。
//   B(fuzz,文档化缺口陷阱):亚阈漂移逐轮累积(每轮 ≤0.1%)可累积越过阈值而单轮选择器
//     逐轮零吸收 —— 累积监视器必然标记(round33 home-dark-360 0.1014% 险超先例)。
//   C(确定,缺口锁定):check-demos --all「基线文件不存在 → 写基线并 exit 0」的语义在
//     源码头注 + 基线 note 中逐字在档(陈旧/宽松基线静默放行存量失败的面仍开放)。
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

const THRESHOLD_PCT = 0.1; // check-visual.mjs:171

/** 吸收选择器(--update 纪律镜像):只吸收超阈张 */
const absorb = (drifts) => drifts.filter((d) => d.diffPct > THRESHOLD_PCT);
/** 累积监视器(缺口对面:单轮门禁不做的事,监视器做) */
const cumulativeFlag = (rounds) => {
  const perPage = new Map();
  for (const round of rounds) for (const d of round) perPage.set(d.page, (perPage.get(d.page) ?? 0) + d.diffPct);
  return [...perPage.entries()].filter(([, sum]) => sum > THRESHOLD_PCT).map(([page, sum]) => ({ page, sum }));
};

const driftArb = (maxRounds) =>
  fc.array(
    fc.record({ page: fc.constantFrom("graph-dark", "home-dark-360", "home-dark-768", "components-dark", "readme-shots-1"), diffPct: fc.float({ min: 0, max: 2, noNaN: true }) }),
    { minLength: 1, maxLength: 4 },
  ).filter((rounds) => rounds.length <= maxRounds);

export async function run(baseSeed) {
  return runSuite("stale-baseline", baseSeed, [
    {
      name: "⑩吸收选择器:恰好选中 diffPct>0.1 的张;亚阈张永不吸收(--update 纪律镜像)",
      property: fc.property(driftArb(1), (round) => {
        const picked = absorb(round);
        assertTrue(picked.every((d) => d.diffPct > THRESHOLD_PCT), "吸收了亚阈张(纪律破坏)");
        assertEq(picked.length, round.filter((d) => d.diffPct > THRESHOLD_PCT).length, "漏吸收超阈张");
        assertTrue(round.every((d) => !absorb([d]).length || d.diffPct > THRESHOLD_PCT), "单张判定漂移");
      }),
      numRuns: 150,
      anchors: ["scripts/check-visual.mjs:171", "367488b7(check-visual 头部刷新记录载档)"],
    },
    {
      name: "⑩缺口陷阱:亚阈漂移累积越阈,单轮门禁逐轮零吸收,累积监视器必标记",
      property: fc.property(
        fc.nat(12),
        fc.array(fc.record({ page: fc.constant("home-dark-360"), diffPct: fc.float({ min: Math.fround(0.01), max: Math.fround(0.0999), noNaN: true }) }), { minLength: 2, maxLength: 12 }),
        (pad, rounds) => {
          // 构造:每轮同页亚阈漂移,总量超阈
          const total = rounds.reduce((s, r) => s + r.diffPct, 0);
          if (total <= THRESHOLD_PCT) return; // 生成器未凑足超阈,跳过(亚阈恒零吸收由下断言覆盖)
          for (const round of rounds) {
            assertEq(absorb([round]).length, 0, `单轮亚阈 ${round.diffPct} 竟被吸收`);
          }
          // 每轮 = 一个亚阈漂移样本 → 按轮包装进累积监视器(逐页求和)
          const flagged = cumulativeFlag(rounds.map((r) => [r]));
          assertTrue(flagged.some((f) => f.page === "home-dark-360"), `累积 ${total}% 越阈但监视器未标记`);
        },
      ),
      numRuns: 150,
      anchors: ["out/round33-report.md:40(home-dark-360 0.1014% 险超先例)"],
    },
    {
      name: "⑩缺口锁定:check-demos --all 空基线写出并 exit 0 的语义在源码与基线 note 在档",
      kind: "deterministic",
      anchors: ["scripts/check-demos.mjs:6-9", "out/demo-gate-baseline.json"],
      check: async () => {
        const src = readFileSync(join(ROOT, "scripts", "check-demos.mjs"), "utf8");
        assertTrue(src.includes("基线文件不存在 → 写出基线并 exit 0"), "check-demos.mjs 头注空基线语义在档");
        const baselinePath = join(ROOT, "out", "demo-gate-baseline.json");
        assertTrue(existsSync(baselinePath), "out/demo-gate-baseline.json 缺失");
        const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
        assertTrue(String(baseline.note).includes("空基线表示后续任何失败都是新增回归"), "基线 note 语义在档");
      },
    },
  ]);
}
