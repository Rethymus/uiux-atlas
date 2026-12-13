// 类别 7/22:逗号语法缺陷(CSS 函数缺逗号)—— 重点性质④(解析鲁棒性族)。
// 历史实例:round26 out/round26-report.md:50(css-random `random(--cr-key 0%…)` 缺逗号
// → Chromium 解析非法,8 贴纸全 0px、断言空转;生成器/MDX/探测三处补)、
// 2927acdc(复核 6 修复含 random 逗号)。
// 防线锚点:
//   · check:demos 断言真实渲染值 + fresh-eyes Edge 实拍复验(round26 §二 12/12);
//   · 新 CSS 函数用 data-pattern-ok 探测门控(round26 §二 fix5)。
//   本套件做「探测门控的静态镜像」:对逗号分隔型函数(random / color-mix / light-dark),
//   参数被空白直连(缺逗号)必须被标记;嵌套函数体内按 CSS 语法的空格分隔(如
//   oklch(0.7 0.1 200))不误报。浏览器渲染面不在本套件覆盖内(如实记档)。
// 性质:
//   A(fuzz,红/绿):缺逗号调用(参数空白直连)必被标记;
//      逗号分隔的合法调用(含 var(--x, fallback)、嵌套 oklch 空格语法)零误报。
//   B(确定,红):历史 bug 逐字形态 `random(--cr-key 0% 100%)` 被标记;
//      修复形态 `random(--cr-key, 0%, 100%)` 干净。
import * as fc from "fast-check";
import { runSuite, assertTrue, assertEq } from "./lib/harness.mjs";
const splitTopLevel = (s) => {
  const parts = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(") depth += 1;
    if (ch === ")") depth -= 1;
    if (ch === "," && depth === 0) {
      parts.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  parts.push(cur);
  return parts;
};

/** CSS 逗号分隔型函数缺逗号探测器(data-pattern-ok 静态镜像;只查逗号分隔型函数 ——
 *  oklch() 等空格分隔语法与 calc() 表达式语法合法无逗号,不在判定面) */
const COMMA_SEPARATED_FNS = new Set(["random", "color-mix", "light-dark", "var"]);
function commaDefects(value) {
  const out = [];
  const re = /([a-zA-Z-]+)\s*\(/g;
  let m;
  while ((m = re.exec(value))) {
    const fn = m[1];
    if (!COMMA_SEPARATED_FNS.has(fn)) continue;
    const open = m.index + m[0].length;
    let depth = 1;
    let close = open;
    while (close < value.length && depth > 0) {
      if (value[close] === "(") depth += 1;
      else if (value[close] === ")") depth -= 1;
      close += 1;
    }
    const inner = value.slice(open, close - 1);
    const nonEmptyArgs = splitTopLevel(inner).filter((a) => a.trim() !== "");
    if (nonEmptyArgs.length === 0) continue;
    // 嵌套括号整体遮蔽后数顶层 token:遮蔽后仍 ≥2 个 token 而顶层非空参数只有 1 个 → 缺逗号
    let d = 0;
    let masked = "";
    for (const ch of inner) {
      if (ch === "(") d += 1;
      masked += d > 0 ? "•" : ch;
      if (ch === ")") d -= 1;
    }
    const tokens = masked.trim().split(/\s+/).filter(Boolean);
    if (tokens.length >= 2 && nonEmptyArgs.length === 1) {
      out.push(`${fn}():参数空白直连缺逗号 «${inner.trim()}»`);
    }
  }
  return out;
}

/* ── 输入构造 ── */
const FN_NAMES = ["random", "color-mix", "light-dark"]; // 逗号分隔型函数族
const simpleArgArb = fc.constantFrom("--cr-key", "0%", "100%", "10px", "deg", "0.3");
const brokenFnArb = fc
  .tuple(fc.constantFrom(...FN_NAMES), fc.array(simpleArgArb, { minLength: 2, maxLength: 3 }), fc.nat(2))
  .map(([fn, args, pad]) => `${fn}(${Array.from({ length: pad }, () => " ").join("")}${args.join(" ")})`);
const legalUnitArb = fc.constantFrom("--cr-key", "0%", "100%", "10px", "oklch(0.7 0.1 200)", "var(--a, 1px)");
const legalFnArb = fc
  .tuple(fc.constantFrom(...FN_NAMES), fc.array(legalUnitArb, { minLength: 1, maxLength: 3 }))
  .map(([fn, args]) => `${fn}(${args.join(", ")})`);

export async function run(baseSeed) {
  return runSuite("css-fn-comma", baseSeed, [
    {
      name: "⑦缺逗号函数调用必被探测器标记(参数空白直连形态)",
      property: fc.property(brokenFnArb, (value) => {
        const defects = commaDefects(value);
        assertTrue(defects.length > 0, `缺逗号形态未被标记:${value}`);
      }),
      numRuns: 120,
      anchors: ["out/round26-report.md:50", "round26 §二 fix5 data-pattern-ok"],
    },
    {
      name: "⑦绿:逗号分隔合法调用零误报(含 var fallback 与嵌套空格语法)",
      property: fc.property(legalFnArb, (value) => {
        const defects = commaDefects(value);
        assertEq(defects.length, 0, `合法调用被误报:${value} → ${JSON.stringify(defects)}`);
      }),
      numRuns: 120,
      anchors: ["out/round26-report.md:50"],
    },
    {
      name: "⑦历史红例逐字:`random(--cr-key 0% 100%)` 标记;修复形态干净",
      kind: "deterministic",
      anchors: ["out/round26-report.md:50", "2927acdc"],
      check: async () => {
        assertTrue(commaDefects("random(--cr-key 0% 100%)").length > 0, "历史缺逗号形态未被标记");
        assertEq(commaDefects("random(--cr-key, 0%, 100%)").length, 0, "修复形态被误报");
        assertEq(commaDefects("calc(var(--x, 1px) + 2px)").length, 0, "嵌套 var fallback 被误报");
        assertEq(commaDefects("color-mix(in oklch, red 30%, blue)").length, 0, "合法 color-mix 被误报");
      },
    },
  ]);
}
