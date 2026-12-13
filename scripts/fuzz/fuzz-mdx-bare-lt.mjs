// 类别 6/22:MDX 裸 <数字 —— 重点性质④(解析鲁棒性)。
// 历史实例:round33 out/round33-report.md:52(mdx 表格裸 `<40px` 被 MDX 当 JSX,已改
// 「低于 40px」措辞;随 ca683862 轮内修)。
// 防线锚点:astro check + build(check:all 链第 1/2 道)构建期炸出 —— 本套件用仓库实际
// 依赖树里的 @mdx-js/mdx(node_modules/.pnpm,@astrojs/mdx 同款编译器)做逐输入同源编译。
// 性质:
//   A(fuzz,红/绿):任意含裸 `<数字` 的 MDX 输入 → 编译必拒(prose / 表格两形态);
//      「低于 N px」措辞必过且文本逐字保留。
//   B(fuzz,文档化缺口陷阱):`<字母` 形态(合法 JSX)编译静默通过 —— 内容被当元素吞入,
//      构建期零报错(缺口按文档保留;本性质锁定「不报错」这一事实,若未来加 lint 需复核)。
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

/** 从仓库实际依赖树装载 @mdx-js/mdx(pnpm 布局;.pnpm/@mdx-js+mdx@*) */
async function loadMdxCompiler() {
  const pnpmDir = join(ROOT, "node_modules", ".pnpm");
  const entry = readdirSync(pnpmDir).find((d) => d.startsWith("@mdx-js+mdx@"));
  assertTrue(entry, "node_modules/.pnpm 找不到 @mdx-js+mdx(astro 依赖树被换?)");
  const pkgDir = join(pnpmDir, entry, "node_modules", "@mdx-js", "mdx");
  const pkg = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
  const mainFile = pkg.exports?.["."]?.import ?? pkg.exports?.["."]?.default ?? pkg.module ?? pkg.main ?? "index.js";
  return import(pathToFileURL(join(pkgDir, mainFile)).href);
}

let mdxModulePromise = null;
const getMdxModule = () => (mdxModulePromise ??= loadMdxCompiler());

const compileMdx = async (src) => {
  const mdx = await getMdxModule();
  try {
    const out = await mdx.compile(src);
    return { ok: true, value: String(out.value ?? out) };
  } catch (e) {
    return { ok: false, error: String(e?.message ?? e).split("\n")[0] };
  }
};

/* ── 输入构造:裸 <数字 的常见落笔形态 ── */
const digitFragArb = fc
  .tuple(fc.nat(999), fc.constantFrom("px", "ms", "%", "em", ""), fc.constantFrom("以下", "以内", "低于", " ≤ ", "之前", ""))
  .map(([n, unit, tail]) => `<${n}${unit}${tail}`);
const docArb = fc.tuple(digitFragArb, fc.constantFrom("prose", "table"), fc.boolean()).map(([frag, shape, heading]) =>
  shape === "table"
    ? `${heading ? "# 标题\n\n" : ""}| a | b |\n| - | - |\n| 尺寸 | ${frag} |\n`
    : `${heading ? "# 标题\n\n" : ""}按钮高度需要${frag}的预留。\n`,
);
const safeArb = fc.tuple(fc.nat(999), fc.constantFrom("px", "ms", "%")).map(([n, unit]) =>
  `按钮高度需要低于 ${n}${unit} 的预留。\n`,
);
const letterTagArb = fc
  .tuple(fc.constantFrom("px", "min", "value"), fc.nat(999), fc.constantFrom("px", "ms", ""))
  .map(([tag, n, unit]) => `尺寸标注 <${tag}>${n}${unit}</${tag}> 的读数。\n`);

export async function run(baseSeed) {
  return runSuite("mdx-bare-lt", baseSeed, [
    {
      name: "④裸 <数字 的 MDX 必被编译器拒(prose/表格两形态;round33 红例族)",
      property: fc.asyncProperty(docArb, async (src) => {
        const r = await compileMdx(src);
        assertTrue(!r.ok, `裸 <数字 输入编译竟然通过(应被 astro check/build 炸出):${JSON.stringify(src)} → ${r.value?.slice(0, 120)}`);
      }),
      numRuns: 40,
      anchors: ["out/round33-report.md:52", "package.json check:all(astro check 第 1 道)"],
    },
    {
      name: "④绿:「低于 N px」措辞编译通过且文本逐字保留",
      property: fc.asyncProperty(safeArb, async (src) => {
        const r = await compileMdx(src);
        assertTrue(r.ok, `安全措辞编译失败:${r.error}`);
        assertTrue(r.value.includes(src.split("\n")[0].slice(0, 12)), "编译产物丢失源文本");
      }),
      numRuns: 30,
      anchors: ["out/round33-report.md:52"],
    },
    {
      name: "④缺口陷阱:<字母 合法 JSX 形态静默通过,内容被当元素吞入(构建期零报错)",
      property: fc.asyncProperty(letterTagArb, async (src) => {
        const r = await compileMdx(src);
        assertTrue(r.ok, `<字母 形态被拒了(与文档化缺口「静默吞内容」不符,需复核分类):${r.error}`);
        assertTrue(r.value.includes(JSON.stringify(src.match(/<([a-z]+)>/)[1])), "字母标签未以 JSX 元素形态进编译产物(吞入语义变化)");
      }),
      numRuns: 20,
      anchors: ["分类 gap:MDX 裸 <数字,无预检 lint"],
    },
    {
      name: "④历史红例逐字复现:表格内裸 `<40px` 拒;改写「低于 40px」过",
      kind: "deterministic",
      anchors: ["out/round33-report.md:52", "ca683862"],
      check: async () => {
        const bad = "| a | b |\n| - | - |\n| 尺寸 | <40px |\n";
        const badR = await compileMdx(bad);
        assertTrue(!badR.ok, `历史红例 <40px 编译通过?!:${badR.value?.slice(0, 120)}`);
        const good = await compileMdx("| a | b |\n| - | - |\n| 尺寸 | 低于 40px |\n");
        assertTrue(good.ok, `改写后编译失败:${good.error}`);
        const prose = await compileMdx("值 <40px 不行\n");
        assertTrue(!prose.ok, "prose 形态 <40px 应拒");
      },
    },
  ]);
}
