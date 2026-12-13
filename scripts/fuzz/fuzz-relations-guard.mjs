// 类别 4/22:关系目标不存在/自指/镜像吞并 —— 重点性质②(目标侧)。
// 历史实例:round34 out/round34-report.md:25(timeseries 不存在→改指 chart-axes;dataviz
// 前缀写错)、round30 out/round30-report.md:21(popover 自指被构建断言拦下;漏写 sheet→pip
// 稀疏哨兵命中)、round31 out/round31-report.md:17(CONTEXT_MENU_2 镜像去重吞并)、
// round26 out/round26-report.md:63(css-random 互链镜像被 type:targetId 去重吞掉,面板仍稀)。
// 防线锚点:
//   · src/data/relations.ts:450-474 assertRelationsValid(目标不存在/自指/kind 越四枚举/
//     requires≤2 其余≤5 即 throw;GraphView.astro:42 构建时调用);
//   · src/data/relations.ts:726 推荐按 `${type}:${targetId}` 去重后取 ≤3(镜像吞并发生在此,
//     构建守卫不拦);
//   · scripts/check-relations.mjs:36 MAX_SPARSE=0 稀疏哨兵(quality<3 计数)。
// 性质:
//   A(fuzz,红/绿):守卫对「目标不存在 / 自指 / kind 越枚举 / 超数量纪律」必 throw;
//      对真实 slug 的合法关系集必放行(无误报面)。
//   B(fuzz,文档化缺口陷阱):互链完全镜像(入向=出向)且出向≤2 时,去重后可用推荐 <3
//      → 稀疏哨兵必命中;而同一集合构建守卫不 throw(缺口按文档保留)。
//      非镜像(入向含出向之外的新目标)→ 去重后 ≥3,哨兵不咬。
import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

const RELATION_KINDS = ["requires", "extends", "pairs-with", "contrasts"]; // relations.ts:54

/** 真实 slug 池(取自 src/content/entries/*;含 components 便于镜像用例) */
const realSlugs = (() => {
  const root = join(ROOT, "src", "content", "entries");
  const out = [];
  for (const cat of readdirSync(root)) {
    const catDir = join(root, cat);
    try {
      if (!existsSync(catDir)) continue;
      for (const s of readdirSync(catDir)) out.push(`${cat}/${s}`);
    } catch {
      /* 非目录跳过 */
    }
  }
  return out;
})();
const fakeSlugs = ["motion/timeseries-does-not-exist", "components/chart-axes-typo", "zzz/ghost", "components/"];

/* ── assertRelationsValid 镜像(relations.ts:450-474,布尔化:throw ↔ true) ── */
function guardThrows(metas, curated) {
  for (const [from, rels] of Object.entries(curated)) {
    if (!metas.some((m) => m.slug === from)) return "from-missing";
    let requires = 0;
    let others = 0;
    for (const r of rels) {
      if (!RELATION_KINDS.includes(r.kind)) return "kind";
      if (!metas.some((m) => m.slug === r.slug)) return "target-missing";
      if (r.slug === from) return "self";
      if (r.kind === "requires") requires += 1;
      else others += 1;
    }
    if (requires > 2 || others > 5) return "over-count";
  }
  return null;
}

/* ── 推荐面板镜像:curated 层 + reverse 层 + `${type}:${targetId}` 去重(relations.ts:726) ── */
function panelFor(curated, self) {
  const raw = [];
  for (const r of curated[self] ?? []) {
    raw.push({ type: "entry", targetId: r.slug, source: "curated" }); // 目标缺失在守卫层拦,面板层按元数据跳过
  }
  for (const [from, rels] of Object.entries(curated)) {
    for (const r of rels) {
      if (r.slug === self && from !== self) {
        raw.push({ type: "entry", targetId: from, source: "reverse" }); // REVERSE_KIND 翻转后目标 = 出向方
      }
    }
  }
  const seen = new Set();
  const deduped = [];
  for (const r of raw) {
    const key = `${r.type}:${r.targetId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(r);
  }
  return { rawCount: raw.length, dedupedCount: deduped.length };
}

/* ── 关系集构造:X 的出向 + 其余条目对 X 的入向(镜像旗标控制相等) ── */
function buildCase({ outbound, mirror, kindStart }) {
  const X = "components/button";
  const pool = ["components/card", "components/dialog", "components/tooltip"];
  const pickKind = (i) => RELATION_KINDS[(kindStart + i) % RELATION_KINDS.length];
  const curated = { [X]: [], "components/card": [], "components/dialog": [], "components/tooltip": [] };
  const targets = pool.slice(0, 1 + (outbound % 2)); // 出向 1–2 条(数量纪律内;互镜吞并的历史形态)
  targets.forEach((t, i) => curated[X].push({ slug: t, kind: pickKind(i) }));
  // 入向:mirror 时与出向目标集完全一致(互链完全镜像);否则 = 全池(必含出向之外的新目标)
  const inboundTargets = mirror ? [...targets] : [...pool];
  inboundTargets.forEach((t, i) => {
    const src = pool[i % pool.length];
    curated[src].push({ slug: X, kind: pickKind(i) });
  });
  const metas = [X, ...pool].map((slug) => ({ slug }));
  return { metas, curated, X };
}

const caseArb = fc.record({
  outbound: fc.nat(2),
  mirror: fc.boolean(),
  kindStart: fc.nat(RELATION_KINDS.length - 1),
});

export async function run(baseSeed) {
  return runSuite("relations-guard", baseSeed, [
    {
      name: "②守卫咬合:目标不存在/自指/kind 越枚举/超数量纪律必 throw(逐缺陷注入)",
      property: fc.property(
        fc.constantFrom("target-missing", "self", "kind", "over-count", "from-missing"),
        fc.nat(10),
        (fault, seed) => {
          const metas = realSlugs.slice(0, 40).map((slug) => ({ slug }));
          const from = metas[(seed * 7) % metas.length].slug;
          const okTarget = metas[(seed * 11 + 3) % metas.length].slug !== from ? metas[(seed * 11 + 3) % metas.length].slug : metas[(seed * 11 + 5) % metas.length].slug;
          const curated = { [from]: [{ slug: okTarget, kind: "pairs-with" }] };
          if (fault === "target-missing") curated[from] = [{ slug: "motion/timeseries-不存在", kind: "pairs-with" }];
          if (fault === "self") curated[from] = [{ slug: from, kind: "pairs-with" }];
          if (fault === "kind") curated[from] = [{ slug: okTarget, kind: "references" }];
          if (fault === "over-count") curated[from] = [1, 2, 3].map((i) => ({ slug: metas[(seed + i) % metas.length].slug, kind: "requires" }));
          if (fault === "from-missing") return; // 下方单独覆盖
          const why = guardThrows(metas, curated);
          assertTrue(why !== null, `缺陷 ${fault} 未被守卫咬合(relations.ts:450-474 应 throw)`);
        },
      ),
      numRuns: 100,
      anchors: ["src/data/relations.ts:450-474"],
    },
    {
      name: "②守卫绿:真实 slug 合法关系集必放行(无误报面)",
      property: fc.property(
        fc.nat(2),
        fc.nat(3),
        fc.nat(1000),
        (nTargets, nRequires, seed) => {
          const metas = realSlugs.map((slug) => ({ slug }));
          const from = metas[(seed * 13) % metas.length].slug;
          const others = metas.filter((m) => m.slug !== from);
          const rels = [];
          for (let i = 0; i < Math.min(nRequires, 2); i += 1) rels.push({ slug: others[(seed + i * 3) % others.length].slug, kind: "requires" });
          for (let i = 0; i < nTargets; i += 1) {
            const t = others[(seed * 5 + i * 7) % others.length].slug;
            if (!rels.some((r) => r.slug === t)) rels.push({ slug: t, kind: "pairs-with" });
          }
          const why = guardThrows(metas, { [from]: rels });
          assertEq(why, null, `合法关系集被守卫误伤(${why}):from=${from} rels=${JSON.stringify(rels)}`);
        },
      ),
      numRuns: 120,
      anchors: ["src/data/relations.ts:450-474"],
    },
    {
      name: "②from-missing(来源条目不存在,round34 timeseries 形态)必 throw",
      property: fc.property(fc.constantFrom(...fakeSlugs, "motion/timeseries"), (fakeFrom) => {
        const metas = realSlugs.slice(0, 40).map((slug) => ({ slug }));
        assertEq(guardThrows(metas, { [fakeFrom]: [{ slug: metas[0].slug, kind: "requires" }] }), "from-missing");
      }),
      numRuns: 20,
      anchors: ["out/round34-report.md:25", "src/data/relations.ts:452-454"],
    },
    {
      name: "②镜像吞并(文档化缺口陷阱):互镜+出向≤2 → 去重后稀疏哨兵必咬,构建守卫不拦",
      property: fc.property(caseArb, (c) => {
        const { metas, curated, X } = buildCase({ ...c, overCount: false });
        const guard = guardThrows(metas, curated);
        assertEq(guard, null, `镜像用例不应被构建守卫拦下(缺口=守卫不查推荐层):${guard}`);
        const panel = panelFor(curated, X);
        if (c.mirror) {
          // 入向=出向 → reverse 全被 `${type}:${targetId}` 吞掉 → deduped = 出向数 ≤2 <3
          assertTrue(panel.dedupedCount < 3, `镜像用例去重后应稀疏(实得 ${panel.dedupedCount}),MAX_SPARSE=0 哨兵必咬`);
          assertTrue(panel.rawCount >= panel.dedupedCount + 1, `镜像用例 reverse 应至少吞 1 条(raw=${panel.rawCount})`);
        } else {
          // 非镜像:入向含出向之外的新目标 → 去重后 = 出向 + ≥1 新 = ≥3
          assertTrue(panel.dedupedCount >= 3, `非镜像用例应凑足 3 条(实得 ${panel.dedupedCount})`);
        }
      }),
      numRuns: 100,
      anchors: ["src/data/relations.ts:726", "scripts/check-relations.mjs:36", "out/round26-report.md:63"],
    },
    {
      name: "②历史红例:round30 popover 自指 + round31 镜像形态逐字复现",
      kind: "deterministic",
      anchors: ["out/round30-report.md:21", "out/round31-report.md:17"],
      check: async () => {
        const metas = [{ slug: "components/popover" }, { slug: "components/modal" }, { slug: "components/pip" }];
        assertEq(guardThrows(metas, { "components/popover": [{ slug: "components/popover", kind: "pairs-with" }] }), "self", "round30 自指形态");
        // round31:popover↔modal 双向互链面板互吞的镜像形态守卫放行(去重层处理)
        assertEq(guardThrows(metas, { "components/popover": [{ slug: "components/modal", kind: "contrasts" }], "components/modal": [{ slug: "components/popover", kind: "contrasts" }] }), null);
        // modal 面板:curated(modal→popover) 1 条 + reverse(popover→modal 使 modal 得 targetId=popover)1 条
        // 同键 `entry:popover` 被去重吞并 → raw 2 条收敛为 1 条(round26 css-random 面板仍稀的机制)
        const p = panelFor({ "components/popover": [{ slug: "components/modal", kind: "contrasts" }], "components/modal": [{ slug: "components/popover", kind: "contrasts" }] }, "components/modal");
        assertTrue(p.rawCount === 2 && p.dedupedCount === 1, `镜像互链应被 type:targetId 去重吞并(raw=${p.rawCount} deduped=${p.dedupedCount})`);
        assertTrue(p.dedupedCount < 3, "吞并后可用推荐 <3 → 稀疏哨兵(check-relations.mjs:36)必咬");
      },
    },
  ]);
}
