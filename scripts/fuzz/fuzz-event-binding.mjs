// 类别 17/22:事件绑定遗漏(键盘有鼠标无)。
// 历史实例:9122b21f(缺陷 2:BreakdownTabs 只绑键盘方向键未绑鼠标 click → 补 click 监听)。
// 防线锚点:
//   · src/components/BreakdownTabs.tsx:128(click)+ :144(keydown)双路径修复在库;
//   · 多视口自查 / fresh-eyes 评审惯例;a11y 静态门禁 check:a11y 锁 aria 面(b1d268b1 起)。
// 性质:
//   A(fuzz,红/绿):交互接线清单校验器 —— 键盘/指针两主路径缺一必标;双绑零误报
//     (aria-only 清单不算接线)。
//   B(确定,绿):当前树 BreakdownTabs.tsx 同时含 click 与 keydown 绑定。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

/** 交互接线校验器(9122b21f 缺陷 2 的防线镜像) */
export function wiringViolations(manifest) {
  const out = [];
  if (!manifest.keyboard) out.push("键盘路径未绑(方向键/roving tabindex)");
  if (!manifest.pointer) out.push("鼠标指针主路径未绑 click(键盘有鼠标无)");
  return out;
}

const manifestArb = fc.record({
  keyboard: fc.boolean(),
  pointer: fc.boolean(),
  ariaLabels: fc.nat(3), // aria 面齐备不等于接线齐备
});

export async function run(baseSeed) {
  return runSuite("event-binding", baseSeed, [
    {
      name: "⑰接线校验器:键盘有鼠标无必标(9122b21f 缺陷 2 形态);双绑零误报",
      property: fc.property(manifestArb, (m) => {
        const violations = wiringViolations(m);
        const expectBad = !m.keyboard || !m.pointer;
        assertEq(violations.length > 0, expectBad, `接线校验与双路径判定不一致:${JSON.stringify(m)}`);
        if (!m.keyboard && m.pointer) assertTrue(violations.some((v) => v.includes("键盘")), "缺键盘路径未标");
        if (m.keyboard && !m.pointer) assertTrue(violations.some((v) => v.includes("鼠标")), "缺鼠标路径未标(分类主角形态)");
      }),
      numRuns: 60,
      anchors: ["9122b21f(缺陷 2)", "src/components/BreakdownTabs.tsx:128,144"],
    },
    {
      name: "⑰绿:当前树 BreakdownTabs.tsx 同时含 click 与 keydown 绑定",
      kind: "deterministic",
      anchors: ["src/components/BreakdownTabs.tsx:128(click),144(keydown)"],
      check: async () => {
        const src = readFileSync(join(ROOT, "src", "components", "BreakdownTabs.tsx"), "utf8");
        assertTrue(src.includes('addEventListener("click"'), "click 监听缺失");
        assertTrue(src.includes('addEventListener("keydown"'), "keydown 监听缺失");
      },
    },
  ]);
}
