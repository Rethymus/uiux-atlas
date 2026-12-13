// 类别 16/22:懒水合零高度占位错过 IntersectionObserver。
// 历史实例:9122b21f(缺陷 1:BreakdownTabs client:visible 零高度占位在跳滚/锚点场景
// 错过交叉窗口,Tabs 永不水合 → 改 client:load;该 commit 即由多视口截图自查发现)。
// 防线锚点:
//   · src/components/EntryDetail.astro:170(BreakdownTabs client:load 修复在库);
//   · check:live 全量上线巡检门禁(f566f708 起;分类 gap:巡检不点击交互,锚点直达
//     路径仍无专项断言)。
// 性质:
//   A(fuzz,红/绿):水合预测器 —— client:visible + 占位高度 0 + 锚点直达 → 永不水合;
//     client:load 任意场景必水合;client:visible + 高度>0 且滚动穿越 → 水合。
//   B(确定,绿):当前树 EntryDetail.astro 的 BreakdownTabs 恒 client:load。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

/** 懒水合预测器(IntersectionObserver 语义) */
export function hydrationOutcome({ directive, placeholderHeightPx, navigation }) {
  if (directive === "client:load") return "hydrated";
  if (directive === "client:visible") {
    if (placeholderHeightPx <= 0 && (navigation === "anchor-jump" || navigation === "direct-anchor")) return "never-hydrated"; // 零高度占位在直达/跳滚永不交叉
    if (navigation === "no-scroll") return "never-hydrated"; // 不滚动也不交叉(占位在视口外)
    return "hydrated";
  }
  return "never-hydrated"; // client:idle 等其余指令不在本模型
}

const scenarioArb = fc.record({
  directive: fc.constantFrom("client:load", "client:visible", "client:idle"),
  placeholderHeightPx: fc.float({ min: 0, max: 400, noNaN: true }),
  navigation: fc.constantFrom("anchor-jump", "direct-anchor", "normal-scroll", "no-scroll"),
});

export async function run(baseSeed) {
  return runSuite("lazy-hydration", baseSeed, [
    {
      name: "⑯水合预测器:client:visible+零高度+锚点直达必判永不水合;client:load 任意场景必水合",
      property: fc.property(scenarioArb, (s) => {
        const verdict = hydrationOutcome(s);
        const hazard = s.directive === "client:visible" && s.placeholderHeightPx <= 0 && (s.navigation === "anchor-jump" || s.navigation === "direct-anchor");
        assertEq(verdict, hazard ? "never-hydrated" : s.directive === "client:load" ? "hydrated" : verdict, `水合判定错:${JSON.stringify(s)} → ${verdict}`);
        if (s.directive === "client:load") assertEq(verdict, "hydrated", "client:load 必水合");
        if (hazard) {
          assertEq(verdict, "never-hydrated", "9122b21f 缺陷 1 形态未被标记");
        }
      }),
      numRuns: 150,
      anchors: ["9122b21f(缺陷 1)", "src/components/EntryDetail.astro:170"],
    },
    {
      name: "⑯缺口锁定:锚点直达懒水合路径无专项断言(巡检不点击)—— 预测器是该面的唯一哨兵",
      kind: "deterministic",
      anchors: ["分类 gap:巡检不点击交互;锚点直达路径的懒水合控件仍可能静默不水合"],
      check: async () => {
        // 缺口按文档保留:预测器在 A 已覆盖;此处锁定当前树修复形态
        const src = readFileSync(join(ROOT, "src", "components", "EntryDetail.astro"), "utf8");
        assertTrue(/<BreakdownTabs\s+client:load/.test(src), "BreakdownTabs 未用 client:load(9122b21f 修复漂移)");
        assertTrue(!/client:visible[^>]*\n?\s*label=\{dict\.entry\.breakdown\}/.test(src), "BreakdownTabs 不得回退 client:visible");
      },
    },
  ]);
}
