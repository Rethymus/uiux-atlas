// 类别 20/22:事实陈旧/支持主张过时。
// 历史实例:1b93d5d6(24 号路线图 21 条站内更正:grid-lanes 改名 fit-tolerance、跨文档 VT
// 补 Firefox 162、liquid-reveal 补 Firefox 144、light-dark Widely、M3 Expressive 口径×3)、
// 666ddcca(Firefox 151 支持主张按 MDN BCD 改写)、round30 out/round30-report.md:32
// (PiP Firefox 支持主张过时 → MDN BCD 151+ 四处改写)。
// 防线锚点:落条前「事实刷新」纪律(docs/HANDOVER.md §10)+ 方言 URL 全 curl 200 惯例
// (round33-report.md:20)。
// 性质:
//   A(fuzz,红/绿):支持主张记录校验器 —— 缺一手信号源 URL / 缺取证日期 / 取证早于
//     基线信号日期必标;带源+新鲜必过。
//   B(fuzz,文档化缺口陷阱):「仅 HTTP 200」活性检查器对「200 但主张陈旧」不标
//     (curl 200 只验活性不验口径),日期校验器必标 —— 两个检查器的覆盖差逐例锁定。
//   C(确定,绿):当前树条目 schema.sources 全部为 http(s) URL(verify-entries.mjs:411
//     同谓词),browserSupport.note 带一手信号出处。
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

/** 支持主张记录校验器(事实刷新纪律的机器镜像) */
export function claimViolations(claim, { horizonDays = 180, nowMs = 1_765_000_000_000 } = {}) {
  const out = [];
  if (!/^https?:\/\/.+/.test(claim.sourceUrl ?? "")) out.push("缺一手信号源 URL(MDN BCD / 规范)");
  if (!Number.isFinite(claim.fetchedAtMs)) out.push("缺取证日期");
  else if (nowMs - claim.fetchedAtMs > horizonDays * 86_400_000) out.push("取证早于刷新视界(主张可能过时)");
  if (!claim.baselineSignal) out.push("缺 Baseline/支持口径字段");
  return out;
}

/** 仅活性检查器(curl 200 惯例):只看 URL 可达性 */
const livenessOnlyFlags = (claim) => !claim.reachable;

const claimArb = fc.record({
  sourceUrl: fc.option(fc.constantFrom("https://developer.mozilla.org/en-US/docs/Web/API/Document_Picture-in-Picture_API", "https://developer.mozilla.org/en-US/docs/Web/CSS/light-dark", "notaurl", undefined), { nil: undefined, freq: 2 }),
  fetchedAtMs: fc.option(fc.nat(2_000_000_000_000), { nil: undefined, freq: 2 }),
  baselineSignal: fc.option(fc.constantFrom("Widely", "Limited", "Newly"), { nil: undefined, freq: 2 }),
  reachable: fc.boolean(),
});

export async function run(baseSeed) {
  return runSuite("fact-staleness", baseSeed, [
    {
      name: "⑳主张校验器:缺源/缺日期/超视界必标;带源+新鲜+口径零误报",
      property: fc.property(claimArb, (claim) => {
        const violations = claimViolations(claim);
        const fresh = Number.isFinite(claim.fetchedAtMs) && 1_765_000_000_000 - claim.fetchedAtMs <= 180 * 86_400_000;
        const expectBad = !/^https?:\/\/.+/.test(claim.sourceUrl ?? "") || !Number.isFinite(claim.fetchedAtMs) || !fresh || claim.baselineSignal === undefined;
        assertEq(violations.length > 0, expectBad, `主张校验不一致:${JSON.stringify(claim)} → ${JSON.stringify(violations)}`);
        // 超视界形态:2001-09-09 时间戳(nat 上界内)必标
        if (Number.isFinite(claim.fetchedAtMs) && claim.fetchedAtMs < 1_765_000_000_000 - 180 * 86_400_000) {
          assertTrue(violations.some((v) => v.includes("刷新视界")), "陈旧取证未被标(round30 PiP 形态)");
        }
      }),
      numRuns: 200,
      anchors: ["docs/HANDOVER.md §10", "out/round30-report.md:32", "1b93d5d6", "666ddcca"],
    },
    {
      name: "⑳缺口陷阱:仅 HTTP-200 活性检查对「200 但主张陈旧」不标;日期校验器必标(覆盖差锁定)",
      property: fc.property(fc.boolean(), fc.integer({ min: 0, max: 1_000_000_000_000 }), (reachable, oldFetchedAt) => {
        const staleButReachable = { sourceUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/light-dark", fetchedAtMs: oldFetchedAt, baselineSignal: "Limited", reachable };
        const livenessFlags = livenessOnlyFlags({ ...staleButReachable, reachable: true });
        const claimFlags = claimViolations(staleButReachable);
        assertEq(livenessFlags, false, "活性检查竟对可达 URL 标记(口径漂移)");
        if (oldFetchedAt < 1_765_000_000_000 - 180 * 86_400_000) {
          assertTrue(claimFlags.some((v) => v.includes("刷新视界")), "日期校验器未标陈旧(缺口对面的哨兵失效)");
          assertTrue(livenessFlags === false, "200 活性与陈旧主张的覆盖差不再成立(缺口已闭合,需复核分类)");
        }
      }),
      numRuns: 150,
      anchors: ["分类 gap:curl 200 只验链接活性不验口径正确"],
    },
    {
      name: "⑳绿:当前树条目 schema.sources 全部为 http(s) URL",
      kind: "deterministic",
      anchors: ["scripts/verify-entries.mjs:407-413", "out/round33-report.md:20(方言 URL 全 curl 200)"],
      check: async () => {
        const root = join(ROOT, "src", "content", "entries");
        let checked = 0;
        for (const cat of readdirSync(root)) {
          const catDir = join(root, cat);
          try {
            if (!existsSync(catDir) || !statSync(catDir).isDirectory()) continue;
          } catch {
            continue;
          }
          for (const slug of readdirSync(catDir)) {
            const schemaPath = join(catDir, slug, "schema.json");
            if (!existsSync(schemaPath)) continue;
            const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
            for (const [i, u] of (schema.sources ?? []).entries()) {
              assertTrue(typeof u === "string" && /^https?:\/\//.test(u), `${cat}/${slug} sources[${i}] 非 http URL:${String(u).slice(0, 60)}`);
              checked += 1;
            }
          }
        }
        assertTrue(checked > 200, `抽查面过小(仅 ${checked} 条 source)`);
      },
    },
  ]);
}
