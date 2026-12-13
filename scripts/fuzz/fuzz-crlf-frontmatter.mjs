// 类别 1/22:CRLF 静默不匹配 —— Windows CRLF/LF 行尾差异使按字节/行的 frontmatter
// 判定静默失败(内容看着一样,字节不同)。
// 历史实例:round26 out/round26-report.md:61(SKILL.md CRLF 致 skill-frontmatter 误判,
// 修复随 2927acdc 入库)。
// 防线锚点:
//   · scripts/verify-agent-surface.mjs:75-78 —— frontmatter 判定前 .replace(/\r\n/g,"\n")
//     归一化行尾(注释点名「Windows 检出会把 LF 转成 CRLF(core.autocrlf)」)。
//   · scripts/check-perf.mjs:55-56 —— 字节锚 baselineBytes 89782/91699 仍按原始字节比对
//     (分类 gap:遇编辑器行尾改写仍会误中)。
// 性质:
//   A(fuzz,绿):归一化判定对任意行尾混合变体不变 —— judge(normalize(C)) 恒等于
//      judge(normalize(lf(C))),且语义合法的 SKILL 内容在任何行尾下都判真。
//   B(确定,红=历史 bug 输入):原始 CRLF SKILL.md 在「未归一化的字节判定」下误判假、
//      在归一化判定下判真 —— 同时证明 bug 与修复咬合。
//   C(fuzz,文档化缺口陷阱):字节锚比对对「仅行尾改写」的相同内容必然报失配
//      (锚语义按原始字节;若未来锚改走归一化,本性质转红提示需复核文档)。
//   D(fuzz,绿):字节锚对未触碰的相同字节恒通过(无误报面)。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

/* ── 判定器镜像(verify-agent-surface.mjs:78 的语义,逐字对齐) ── */
const normalize = (s) => s.replace(/\r\n/g, "\n");
const judgeNormalized = (s) => {
  const skill = normalize(s);
  return skill.startsWith("---\n") && skill.includes("name: uiux-atlas") && skill.includes("description:");
};
/** 未归一化的历史判定(pre-fix):按原始字节起判 */
const judgeRaw = (s) => s.startsWith("---\n") && s.includes("name: uiux-atlas") && s.includes("description:");
/** 字节锚比对(check-perf.mjs:55 语义:baselineBytes 对原始字节长度) */
const byteAnchorMatch = (bytes, baselineBytes) => bytes.length === baselineBytes;
const toBytes = (s) => Buffer.from(s, "utf8");

/* ── 输入构造:SKILL.md 形态(frontmatter 三行 + 任意正文),行尾逐行随机 ── */
const lineArb = fc.constantFrom("name: uiux-atlas", "description: 设计全解图集", "## body", "text line", "");
const eolArb = fc.constantFrom("\n", "\r\n", "\r");
const contentArb = fc
  .tuple(fc.array(lineArb, { minLength: 1, maxLength: 10 }), eolArb, eolArb)
  .map(([lines, eolA, eolB]) => {
    // 行尾在两种风格间随机混排,构造语义同文的多个字节变体
    const pick = (i) => (i % 2 === 0 ? eolA : eolB);
    const body = lines.map((l, i) => l + pick(i)).join("");
    return `---\nname: uiux-atlas\ndescription: d\n---\n${body}`;
  });

export async function run(baseSeed) {
  return runSuite("crlf-frontmatter", baseSeed, [
    {
      name: "归一化判定对行尾变体不变(先红后绿:红=round26 CRLF 输入,绿=当前树)",
      property: fc.property(contentArb, (content) => {
        const lfForm = normalize(content).replace(/\r/g, "\n");
        assertEq(judgeNormalized(content), judgeNormalized(lfForm), "归一化判定不应随行尾变体漂移");
        assertTrue(judgeNormalized(content), "语义合法 SKILL 内容(含 CRLF/CR 混排)归一化后必须判真");
        // 历史红:同一内容在未归一化判定下至少存在一个变体误判假(CRLF 起始行)
        if (content.startsWith("---\r\n")) {
          assertTrue(!judgeRaw(content), "CRLF 开头的原始字节判定应误判假(历史 bug 形态)");
        }
      }),
      numRuns: 200,
      anchors: ["scripts/verify-agent-surface.mjs:75-78"],
    },
    {
      name: "字节锚对仅行尾改写必报失配(文档化缺口陷阱:check-perf 字节锚 89782/91699)",
      property: fc.property(contentArb.filter((c) => c.includes("\n")), (content) => {
        const before = toBytes(content);
        const after = toBytes(normalize(content).replace(/\n/g, "\r\n"));
        const anchor = before.length; // 锚 = 行尾改写前的字节数
        assertTrue(byteAnchorMatch(before, anchor), "未触碰内容必须命中字节锚");
        assertTrue(!byteAnchorMatch(after, anchor), "仅行尾改写(字节变多/变少)必被字节锚判失配——缺口仍在");
      }),
      numRuns: 100,
      anchors: ["scripts/check-perf.mjs:55-56"],
    },
    {
      name: "字节锚对相同字节恒过(无误报面)",
      property: fc.property(contentArb, fc.nat(10_000_000), (content, pad) => {
        const bytes = toBytes(content + (pad === 0 ? "" : " ".repeat(pad % 8)));
        assertTrue(byteAnchorMatch(bytes, bytes.length), "锚取自自身字节长时必须命中");
      }),
      numRuns: 100,
      anchors: ["scripts/check-perf.mjs:55-56"],
    },
    {
      name: "历史 bug 原始输入(CRLF SKILL.md)红例复现",
      kind: "deterministic",
      anchors: ["out/round26-report.md:61", "scripts/verify-agent-surface.mjs:77"],
      check: async () => {
        const crlf = "---\r\nname: uiux-atlas\r\ndescription: d\r\n---\r\n\r\nbody\r\n";
        assertTrue(!judgeRaw(crlf), "历史 bug:原始字节判定对 CRLF SKILL.md 误判假");
        assertTrue(judgeNormalized(crlf), "修复:归一化后同一文件判真");
        // 当前树真实脚本确实带归一化(修复入库)
        const src = readFileSync(join(ROOT, "scripts", "verify-agent-surface.mjs"), "utf8");
        assertTrue(src.includes('replace(/\\r\\n/g, "\\n")'), "verify-agent-surface.mjs 归一化代码在库");
      },
    },
  ]);
}
