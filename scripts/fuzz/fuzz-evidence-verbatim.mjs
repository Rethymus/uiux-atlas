// 类别 5/22:evidence 非逐字 —— 重点性质②(引文侧)。
// 历史实例:round34 out/round34-report.md:19、26(12 元组引文四处经证据守卫逮住后改取
// 目标真实子串)、round26 out/round26-report.md:64(§四教训:evidence 先 node 子串预验
// 5/5 再跑全链)、round33 out/round33-report.md:18(enforceEvidence 逐字引文全过)。
// 防线锚点:
//   · src/data/relations.ts:477 normalizeWhitespace(唯一放宽);
//   · relations.ts:498-528 assertCuratedEvidence:空白归一后子串匹配不命中即 throw、
//     >60 字符 throw(:509)、enforceEvidence 来源缺 evidence throw(:503-507);
//   · 只查 zh.mdx 与 schema.json 两文件(:514-515;分类 gap 记档)。
// 性质:
//   A(fuzz,红/绿):真实条目真实子串(含空白变体)必过;任意单字符替换必拒。
//   B(fuzz):长度闸 —— 原始长度 >60 一律拒;≤60 不命中正文一律拒。
//   C(确定,红):改动一字的引文(历史「凭记忆改写」形态)被拒;enforceEvidence 缺 evidence 被拒。
//   D(确定,绿):当前树 real-tree 抽查 —— 从真实 zh.mdx 取的子串过、其变体过。
// 分类已记档缺口(不在本套件内补):真实子串但拼接/截断致语义失真照过;仅查两文件;
// 既有 178 条内联关系 enforceEvidence=false 豁免。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

const normalizeWhitespace = (s) => s.replace(/\s+/g, " ").trim(); // relations.ts:477

/** assertCuratedEvidence 单元镜像(relations.ts:498-528):返回 throw 理由或 null */
function evidenceThrows({ evidence, enforceEvidence, zh, schemaJson }) {
  if (!evidence) {
    if (enforceEvidence) return "missing";
    return null;
  }
  if (evidence.length > 60) return "too-long";
  const quote = normalizeWhitespace(evidence);
  if (!normalizeWhitespace(zh).includes(quote) && !normalizeWhitespace(schemaJson).includes(quote)) return "not-verbatim";
  return null;
}

/** 真实条目正文(绿例素材;只读) */
const sampleEntry = (() => {
  const slugDir = join(ROOT, "src", "content", "entries", "components", "button");
  const zh = readFileSync(join(slugDir, "zh.mdx"), "utf8");
  const schemaJson = readFileSync(join(slugDir, "schema.json"), "utf8");
  return { zh, schemaJson };
})();

/** 从真实正文提取一个规范化后必然命中的子串(取一行中段,避开边界空白) */
function genuineQuote(text, minLen, maxLen) {
  const norm = normalizeWhitespace(text);
  const start = (minLen * 7919) % Math.max(1, Math.floor(norm.length / 2));
  const len = minLen + ((maxLen - minLen) > 0 ? start % (maxLen - minLen) : 0);
  return norm.slice(start, start + Math.max(8, Math.min(len, 60)));
}

/** 单字符替换突变(非空白位替换为不同字符) */
function mutateOnce(quote, pos, ch) {
  const chars = [...quote];
  const idx = pos % chars.length;
  const cur = chars[idx];
  const replacement = /\s/.test(cur) ? cur : ch === cur ? (ch === "a" ? "b" : "a") : ch;
  chars[idx] = replacement;
  return chars.join("");
}

export async function run(baseSeed) {
  const quoteSmall = genuineQuote(sampleEntry.zh, 10, 30);
  const quoteMid = genuineQuote(sampleEntry.zh, 30, 60);
  return runSuite("evidence-verbatim", baseSeed, [
    {
      name: "②真实子串含空白变体必过(唯一放宽=空白归一);单字符替换必拒",
      property: fc.property(
        fc.constantFrom("zh", "schema"),
        fc.nat(6),
        fc.constantFrom("x", "字", "7", "!", "本"),
        fc.nat(1000),
        (file, wsKind, ch, seed) => {
          const text = file === "zh" ? sampleEntry.zh : sampleEntry.schemaJson;
          const quote = seed % 2 === 0 ? quoteSmall : quoteMid;
          // (1) 原文必过
          assertEq(evidenceThrows({ evidence: quote, enforceEvidence: true, zh: sampleEntry.zh, schemaJson: sampleEntry.schemaJson }), null, "真实子串被误拒");
          // (2) 空白变体 —— normalizeWhitespace 的放宽面;但 >60 字符闸在空白归一前判
          // (:509 原始长度),膨胀过长的变体按门禁语义记 too-long(非误拒)
          const ws = ["  ", "\n", "\t", " \n "][wsKind % 4];
          const variant = quote.replace(/ /g, (m, i) => (i % 3 === 0 ? ws : m));
          const whyVariant = evidenceThrows({ evidence: variant, enforceEvidence: true, zh: sampleEntry.zh, schemaJson: sampleEntry.schemaJson });
          assertEq(whyVariant, variant.length > 60 ? "too-long" : null, `空白变体处置错(len=${variant.length}):${JSON.stringify(variant)} → ${whyVariant}`);
          // (3) 单字符替换(非空白位)必拒
          const mutated = mutateOnce(quote, seed, ch);
          if (mutated !== quote) {
            const why = evidenceThrows({ evidence: mutated, enforceEvidence: true, zh: sampleEntry.zh, schemaJson: sampleEntry.schemaJson });
            assertTrue(why === "not-verbatim" || why === null, `突变应被拒或(巧合命中他处)如实放行,实得:${why}`);
            if (why === null) {
              // 巧合命中:确认命中的是另一处真实正文(仍是真实子串,不属守卫误判)
              const q = normalizeWhitespace(mutated);
              assertTrue(normalizeWhitespace(sampleEntry.zh).includes(q) || normalizeWhitespace(sampleEntry.schemaJson).includes(q), "放行的突变必须仍是真实子串");
            }
          }
        },
      ),
      numRuns: 150,
      anchors: ["src/data/relations.ts:477,519-524"],
    },
    {
      name: "②长度闸:原始长度 >60 一律拒(:509);≤60 不命中正文一律拒",
      property: fc.property(
        fc.nat(300),
        fc.nat(300),
        (lenA, lenB) => {
          const long = "甲".repeat(61 + lenA); // 原始 length > 60(逐字符长度,normalize 前判定)
          assertEq(evidenceThrows({ evidence: long, enforceEvidence: true, zh: sampleEntry.zh, schemaJson: sampleEntry.schemaJson }), "too-long");
          const short = "甲".repeat(1 + (lenB % 20)) + "绝不出现于正文"; // ≤60 且不可能命中
          assertEq(evidenceThrows({ evidence: short, enforceEvidence: true, zh: sampleEntry.zh, schemaJson: sampleEntry.schemaJson }), "not-verbatim");
        },
      ),
      numRuns: 100,
      anchors: ["src/data/relations.ts:509-524"],
    },
    {
      name: "②enforceEvidence 语义:缺 evidence → enforce 来源 throw / 内联豁免(:503-507)",
      property: fc.property(fc.boolean(), (enforce) => {
        const why = evidenceThrows({ evidence: "", enforceEvidence: enforce, zh: sampleEntry.zh, schemaJson: sampleEntry.schemaJson });
        assertEq(why, enforce ? "missing" : null, "enforceEvidence 缺引文语义错");
      }),
      numRuns: 20,
      anchors: ["src/data/relations.ts:503-507"],
    },
    {
      name: "②历史红例复现:凭记忆改写一字即被拒;真实子串预验通过(round26 §四惯例)",
      kind: "deterministic",
      anchors: ["out/round26-report.md:64", "out/round34-report.md:19"],
      check: async () => {
        const q = genuineQuote(sampleEntry.zh, 20, 40);
        const rewritten = mutateOnce(q, 3, "x");
        assertTrue(rewritten !== q, "突变构造失败");
        assertTrue(evidenceThrows({ evidence: rewritten, enforceEvidence: true, zh: sampleEntry.zh, schemaJson: sampleEntry.schemaJson }) === "not-verbatim", "改写一字应被拒(记忆改写形态)");
        assertEq(evidenceThrows({ evidence: q, enforceEvidence: true, zh: sampleEntry.zh, schemaJson: sampleEntry.schemaJson }), null, "子串预验(先 node 预验再跑全链)应通过");
        // 61 字符红线(逐字符)
        const l61 = normalizeWhitespace(sampleEntry.zh).slice(0, 61);
        assertEq(evidenceThrows({ evidence: l61, enforceEvidence: true, zh: sampleEntry.zh, schemaJson: sampleEntry.schemaJson }), "too-long", "61 字符必须拒");
        const l60 = normalizeWhitespace(sampleEntry.zh).slice(0, 60);
        assertEq(evidenceThrows({ evidence: l60, enforceEvidence: true, zh: sampleEntry.zh, schemaJson: sampleEntry.schemaJson }), null, "60 字符真实子串必须过");
      },
    },
  ]);
}
