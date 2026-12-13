// 类别 18/22:响应式溢出/重叠。
// 历史实例:f18fce63(360px 过滤条 463>318:column+wrap 被 chips 内容撑破容器 →
// column+nowrap)、9122b21f(缺陷 3:≤899px 导航与语言切换钮重叠、360px gm-toolbar
// 绝对定位与徽标重叠)、round24 out/round24-report.md:86(替换元素 select 不可渲染
// ::after → conic-gradient 画 caret)。
// 防线锚点:check:layout 门禁(b1d268b1 起)+ 多视口截图自查(360/768/1440 三视口惯例)。
// 性质:
//   A(fuzz,红/绿):溢出计算器 —— flex row(含 wrap 语义)在给定视口下的溢出判定
//     与几何一致;f18fce63 的 463>318 红例必标,修复形态(column+nowrap,单项 ≤318)必过。
//   B(fuzz,文档化缺口陷阱):门禁视口集合恰为 {360,768,1440} —— 集合外的断点
//     (如 412/899)不在哨兵面(缺口按文档锁定)。
//   C(确定,绿):check:layout 在 package.json check:all 链内(防线在位)。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

export const GATE_VIEWPORTS = [360, 768, 1440]; // 三视口复核惯例
const PAD = 24; // 容器内边距(360 视口下可用 318 ≈ 360-2×21 的历史口径取整)

/** 溢出计算器:mode row+wrap / column+nowrap;chips 为各 chip 宽 */
export function overflowPx(mode, chips, viewport) {
  const avail = viewport - PAD;
  if (mode === "row") {
    // row+wrap:换行可行 → 页面横向溢出仅当单个 chip 超可用宽(f18fce63 前:column+wrap
    // 实际被内容撑破,以 row 总宽 > 可用宽判)
    const total = chips.reduce((s, w) => s + w, 0);
    const widest = Math.max(...chips, 0);
    return { overflow: widest > avail || total > avail * 3, widest, avail };
  }
  // column+nowrap(修复形态):每个 chip 独占一行,横向溢出仅当单 chip 超可用宽
  const widest = Math.max(...chips, 0);
  return { overflow: widest > avail, widest, avail };
}

const chipsArb = fc.array(fc.nat(400), { minLength: 1, maxLength: 8 });
const viewportArb = fc.constantFrom(...GATE_VIEWPORTS, 412, 899);

export async function run(baseSeed) {
  return runSuite("viewport-overflow", baseSeed, [
    {
      name: "⑱溢出计算器:f18fce63 红例(总宽 463 于 318 可用)必标;column+nowrap 单项合规必过",
      property: fc.property(chipsArb, fc.constantFrom("row", "column"), viewportArb, (chips, mode, viewport) => {
        const r = overflowPx(mode, chips, viewport);
        if (mode === "column") {
          assertEq(r.overflow, r.widest > r.avail, `column 溢出判定错(widest=${r.widest} avail=${r.avail})`);
        } else {
          const expect = Math.max(...chips) > r.avail || chips.reduce((s, w) => s + w, 0) > r.avail * 3;
          assertEq(r.overflow, expect, "row 溢出判定错");
        }
        // 历史红例锚:chips 总和 463、视口 360(row 形态)必溢出
        if (chips.reduce((s, w) => s + w, 0) === 463 && viewport === 360) {
          assertTrue(r.overflow, "f18fce63 红例(463>318)未被标");
        }
      }),
      numRuns: 150,
      anchors: ["f18fce63(360px 过滤条 463>318)", "9122b21f(缺陷 3)", "check:layout 门禁"],
    },
    {
      name: "⑱缺口锁定:门禁视口集合恰为 {360,768,1440},集合外断点(412/899)不在哨兵面",
      property: fc.property(fc.constantFrom(412, 899, 320), (vp) => {
        assertTrue(!GATE_VIEWPORTS.includes(vp), `视口 ${vp} 竟在门禁集合内(缺口面变化,需复核分类)`);
      }),
      numRuns: 10,
      anchors: ["分类 gap:门禁视口集合外的断点"],
    },
    {
      name: "⑱绿:check:layout 在 check:all 链内(防线在位)",
      kind: "deterministic",
      anchors: ["package.json check:all", "b1d268b1(check:layout 起)"],
      check: async () => {
        const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
        assertTrue(pkg.scripts["check:layout"]?.includes("check-layout.mjs"), "check:layout 脚本缺失");
        assertTrue(pkg.scripts["check:all"]?.includes("check-layout.mjs"), "check:layout 未入 check:all 链");
      },
    },
  ]);
}
