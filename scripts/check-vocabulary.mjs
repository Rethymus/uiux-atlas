// V19 词汇受控词表门禁(零依赖:仅 node 内建模块 + gate-kit 引擎;只读 data/vocabulary/,不写页面产物)。
// 用法:node scripts/check-vocabulary.mjs(或 pnpm run check:vocabulary;已接入 check:all 链)。
//
// 校验口径(与工作区 fresh-eyes 复核器同一约定,见 out/design-study/26-vocab-p1/review/):
//   ① 模式形状:axes[{id,name{zh,en},values[]}] + cells[] + stats{total,收录,有据不适用,待提取,crossRef,争议};
//   ② 笛卡尔积覆盖:唯一格 id 数 == 各轴 values 长度乘积;同 id 允许合并行(同格第二词),行数 ≥ 唯一格数;
//   ③ stats 自洽:stats 按格(每 id 首行主判定)计数,total == 唯一格数,五态计数与首行逐格重算一致;
//   ④ 三态纪律:收录=term+双语 definition;有据不适用=note 或 evidence 非空;待提取=无 term 无方言;
//      cross-ref=crossRef 指针非空;争议=note 非空;state 拼写限定枚举(cross-ref,与 stats 键 crossRef 区分);
//   ⑤ SKOS:concepts 数量与 stats 一致且 ≥100;id 唯一;prefLabel 双语齐全;broader/related 指向存在的概念 id;
//      altLabel 须带 vendor;disputed 注记非空;pending 条数与 stats 一致。
// 逐项打印明细,任一断言失败 exit 1;证明写 out/vocabulary-proof/summary.json。
// 生命周期(check 累积/证明落盘/exit code)由 lib/gate-kit.mjs 引擎承担(27-cleanup L2 试点);
// 本文件只保留「断言什么」。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

const FAMILIES = ["display", "input", "feedback", "navigation", "window-panel", "overlay", "dial"];
const STATE_ENUM = new Set(["收录", "有据不适用", "待提取", "cross-ref", "争议"]);
const nonEmpty = (v) => typeof v === "string" && v.trim().length > 0;

const gate = defineGate({
  name: "check-vocabulary",
  url: import.meta.url,
  needs: {}, // 纯读 data/vocabulary/,无 dist / 伺服 / 浏览器
  async run(ctx) {
    const { check } = ctx;
    const vocabDir = join(ctx.root, "data", "vocabulary");

    const families = {};
    for (const f of FAMILIES) {
      const p = join(vocabDir, "families", `${f}.json`);
      let j = null;
      try {
        j = JSON.parse(readFileSync(p, "utf8"));
      } catch (e) {
        check(`family ${f} 可解析`, false, String(e).slice(0, 120));
        families[f] = null;
        continue;
      }
      families[f] = j;
    }

    // ①②③④ 家族矩阵校验
    const familySummary = {};
    for (const f of FAMILIES) {
      const j = families[f];
      if (!j) continue;
      const axes = j.axes ?? [];
      check(`${f} axes 形状`, axes.length >= 2 && axes.every((a) => nonEmpty(a.id) && nonEmpty(a.name?.zh) && nonEmpty(a.name?.en) && Array.isArray(a.values) && a.values.length >= 2), `${axes.length} 轴`);
      const product = axes.reduce((n, a) => n * a.values.length, 1);

      const cells = j.cells ?? [];
      const stateBad = cells.filter((c) => !STATE_ENUM.has(c.state));
      check(`${f} state 枚举`, stateBad.length === 0, stateBad.length ? `非法拼写:${[...new Set(stateBad.map((c) => c.state))].join("、")}(应为 cross-ref)` : `${cells.length} 行全部合法`);

      const byId = new Map();
      for (const c of cells) {
        if (!byId.has(c.id)) byId.set(c.id, []);
        byId.get(c.id).push(c);
      }
      check(`${f} 笛卡尔积覆盖`, byId.size === product, `唯一格 ${byId.size} == 乘积 ${product}(总行 ${cells.length},合并行 ${cells.length - byId.size})`);
      check(`${f} stats.total`, j.stats?.total === byId.size, `${j.stats?.total} == ${byId.size}`);

      const primary = {};
      for (const rows of byId.values()) {
        const s = rows[0].state;
        primary[s] = (primary[s] ?? 0) + 1;
      }
      const statMap = { "收录": "收录", "有据不适用": "有据不适用", "待提取": "待提取", "cross-ref": "crossRef", "争议": "争议" };
      const statsBad = Object.entries(statMap)
        .filter(([state, key]) => (j.stats?.[key] ?? -1) !== (primary[state] ?? 0))
        .map(([state, key]) => `${key}:stats=${j.stats?.[key]} 实算=${primary[state] ?? 0}`);
      check(`${f} stats 自洽(首行主判定)`, statsBad.length === 0, statsBad.join(" / ") || "五态计数与逐格重算一致");

      const bad收录 = cells.filter((c) => c.state === "收录" && !(nonEmpty(c.term) && nonEmpty(c.definition?.zh) && nonEmpty(c.definition?.en)));
      const badNA = cells.filter((c) => c.state === "有据不适用" && !nonEmpty(c.note) && !(Array.isArray(c.evidence) && c.evidence.length > 0));
      const badPending = cells.filter((c) => c.state === "待提取" && (nonEmpty(c.term) || (Array.isArray(c.dialects) && c.dialects.length > 0)));
      const badXref = cells.filter((c) => c.state === "cross-ref" && !nonEmpty(c.crossRef));
      const badDispute = cells.filter((c) => c.state === "争议" && !nonEmpty(c.note));
      check(`${f} 三态纪律`, bad收录.length + badNA.length + badPending.length + badXref.length + badDispute.length === 0,
        bad收录.length ? `收录 ${bad收录.length} 行缺 term/双语` : badNA.length ? `不适用 ${badNA.length} 行缺依据` : badPending.length ? `待提取 ${badPending.length} 行带词/方言` : badXref.length ? `cross-ref ${badXref.length} 行缺指针` : badDispute.length ? `争议 ${badDispute.length} 行缺说明` : "全过");

      familySummary[f] = { cells: byId.size, rows: cells.length, stats: j.stats };
    }

    // ⑤ SKOS 受控词表校验
    const skosPath = join(vocabDir, "concepts.json");
    let skos = null;
    try {
      skos = JSON.parse(readFileSync(skosPath, "utf8"));
      check("SKOS 可解析", true, "");
    } catch (e) {
      check("SKOS 可解析", false, String(e).slice(0, 120));
    }
    if (skos) {
      const concepts = skos.concepts ?? [];
      check("SKOS 数量", concepts.length >= 100 && concepts.length === skos.stats?.concepts, `${concepts.length} 概念(stats ${skos.stats?.concepts})`);
      const ids = new Set(concepts.map((c) => c.id));
      check("SKOS id 唯一", ids.size === concepts.length, `${ids.size}/${concepts.length}`);
      const badLabel = concepts.filter((c) => !nonEmpty(c.prefLabel?.zh) || !nonEmpty(c.prefLabel?.en));
      check("SKOS prefLabel 双语", badLabel.length === 0, badLabel.length ? badLabel.map((c) => c.id).slice(0, 5).join("、") : "全双语");
      const badAlt = concepts.flatMap((c) => (c.altLabel ?? [])).filter((a) => !nonEmpty(a.en) || !nonEmpty(a.vendor));
      check("SKOS altLabel 带 vendor", badAlt.length === 0, badAlt.length ? `${badAlt.length} 条缺 vendor/en` : `${(concepts.reduce((n, c) => n + (c.altLabel?.length ?? 0), 0))} 条全带`);
      let brokenEdges = 0;
      for (const c of concepts) {
        for (const key of ["broader", "related"]) {
          for (const t of c[key] ?? []) if (!ids.has(t)) brokenEdges += 1;
        }
      }
      check("SKOS 引用完整", brokenEdges === 0, `broader+related 共 ${concepts.reduce((n, c) => n + (c.broader?.length ?? 0) + (c.related?.length ?? 0), 0)} 边,断链 ${brokenEdges}`);
      const badDisputed = concepts.filter((c) => Array.isArray(c.disputed) && c.disputed.some((d) => !nonEmpty(typeof d === "string" ? d : d?.question ?? d?.note)));
      check("SKOS disputed 注记", badDisputed.length === 0, badDisputed.length ? badDisputed.map((c) => c.id).join("、") : `${(skos.disputes ?? []).length} 条争议全带说明`);
      check("SKOS pending 计数", Array.isArray(skos.pending) && skos.pending.length === skos.stats?.pending, `${skos.pending?.length} == ${skos.stats?.pending}`);
    }

    ctx.writeProof("vocabulary-proof/summary.json", {
      generatedAt: new Date().toISOString(),
      families: familySummary,
      skos: skos ? { concepts: skos.concepts?.length, stats: skos.stats } : null,
      checks: ctx.checks,
      failures: ctx.failures,
    });

    console.log(`\n=== check-vocabulary:${FAMILIES.length} 家族 + SKOS / ${ctx.checks} 项断言 / ${ctx.failures.length} 项失败 ===`);
    if (ctx.failures.length > 0) {
      for (const f of ctx.failures) console.error(" -", f);
      return { ok: false };
    }
    console.log("check-vocabulary: PASS");
    return { ok: true };
  },
});

process.exit(await runGates([gate]));
