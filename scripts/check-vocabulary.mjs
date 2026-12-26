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
//      V20 起 SKOS 分片:concepts.json(V19)+ concepts-*.json(如 concepts-behavior.json)合并后过同一套校验,
//      边可跨分片;各分片自带的计数另按分片核。
//   ⑥ 行为族(V20 阶段 5):矩阵与 SKOS 分片须是构建器的产物(--check);收录词都在 SKOS 里;
//      方言要么指向已核对通过的机器面声明(XState / Motion 的 npm 类型声明),要么带工件;每条声明只许对应一个已 ok 的核对结果。
//   ⑦ 覆盖率(V20 阶段 5):外部清单(Material 转场模式 / Apple HIG Motion / WAAPI 特性)逐条校验
//      (锚点在源笔记里、已收录指向存在的概念、站内条目存在、非收录带理由),入库报告须与数据一致(过期即 FAIL)。
// 逐项打印明细,任一断言失败 exit 1;证明写 out/vocabulary-proof/summary.json。
// 生命周期(check 累积/证明落盘/exit code)由 lib/gate-kit.mjs 引擎承担(27-cleanup L2 试点);
// 本文件只保留「断言什么」。
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { defineGate, runGates } from "./lib/gate-kit.mjs";
import { COVERAGE_OUT, coverageSummary, listCoverage, loadCoverage, renderCoverage, renderSummary, validateCoverage } from "./vocabulary/coverage.mjs";
import { readTextLf } from "./lib/eol.mjs";

const FAMILIES = ["display", "input", "feedback", "navigation", "window-panel", "overlay", "dial", "behavior"];
const REQUIRED_COVERAGE = ["hig-motion", "m3-transition-patterns", "waapi-features"];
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

    // ⑤ SKOS 受控词表校验:V19 主片 + V20 分片合并
    const partFiles = ["concepts.json", ...readdirSync(vocabDir).filter((f) => /^concepts-.+\.json$/.test(f)).sort()];
    const parts = [];
    for (const f of partFiles) {
      try {
        parts.push({ file: f, skos: JSON.parse(readFileSync(join(vocabDir, f), "utf8")) });
      } catch (e) {
        check(`SKOS 分片 ${f} 可解析`, false, String(e).slice(0, 120));
      }
    }
    const base = parts.find((p) => p.file === "concepts.json");
    const skos = base?.skos ?? null;
    const concepts = parts.flatMap((p) => p.skos.concepts ?? []);
    const pending = parts.flatMap((p) => p.skos.pending ?? []);
    const statSum = (key) => parts.reduce((n, p) => n + (p.skos.stats?.[key] ?? 0), 0);
    check("SKOS 可解析", !!skos, skos ? `${partFiles.length} 片:${partFiles.join(" + ")}` : "缺 concepts.json");
    if (skos) {
      check("SKOS 数量", concepts.length >= 100 && concepts.length === statSum("concepts"), `${concepts.length} 概念(各片 stats 合计 ${statSum("concepts")};${parts.map((p) => `${p.file} ${p.skos.concepts?.length}`).join(" / ")})`);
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
      check("SKOS 引用完整", brokenEdges === 0, `broader+related 共 ${concepts.reduce((n, c) => n + (c.broader?.length ?? 0) + (c.related?.length ?? 0), 0)} 边(含跨片),断链 ${brokenEdges}`);
      const badDisputed = concepts.filter((c) => Array.isArray(c.disputed) && c.disputed.some((d) => !nonEmpty(typeof d === "string" ? d : d?.question ?? d?.note)));
      check("SKOS disputed 注记", badDisputed.length === 0, badDisputed.length ? badDisputed.map((c) => c.id).join("、") : `${(skos.disputes ?? []).length} 条争议全带说明`);
      check("SKOS pending 计数", pending.length === statSum("pending"), `${pending.length} == 各片 stats 合计 ${statSum("pending")}`);
      for (const p of parts.slice(1)) {
        check(`SKOS 分片 ${p.file} 自洽`, (p.skos.concepts?.length ?? -1) === p.skos.stats?.concepts && (p.skos.pending?.length ?? -1) === p.skos.stats?.pending && nonEmpty(p.skos.scheme?.id), `${p.skos.concepts?.length} 概念 / pending ${p.skos.pending?.length} / 片 ${p.skos.scheme?.part ?? p.skos.scheme?.id}`);
      }

      // ⑥ 行为族(V20 阶段 5)
      if (families.behavior) {
        const behavior = families.behavior;
        let builderOk = true;
        let builderMsg = "";
        try {
          execFileSync(process.execPath, [join(ctx.root, "scripts", "vocabulary", "build-behavior-family.mjs"), "--check"], { cwd: ctx.root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
        } catch (e) {
          builderOk = false;
          builderMsg = String(e?.stderr ?? e?.message ?? e).trim().slice(-160);
        }
        check("behavior 构建器一致", builderOk, builderOk ? "behavior.json 与 SKOS 分片都是 build-behavior-family.mjs 的产物" : `入库版与构建器产物不一致:${builderMsg}`);
        const behaviorPart = parts.find((p) => p.file === "concepts-behavior.json");
        // 收录词 ↔ SKOS:矩阵行不携带概念 id(格只放词),对应关系按 SKOS 分片 provenance 里的格 id 核
        const provenCells = new Set((behaviorPart?.skos.concepts ?? []).flatMap((c) => (c.provenance ?? []).filter((x) => x.startsWith("families/behavior.json ")).map((x) => x.replace("families/behavior.json ", ""))));
        const uncovered = [...new Set(behavior.cells.filter((c) => c.state === "收录").map((c) => c.id))].filter((id) => !provenCells.has(id));
        check("behavior 收录词在 SKOS", behaviorPart && uncovered.length === 0, uncovered.length ? `收录格没有对应概念:${uncovered.join(" ")}` : `${behavior.cells.filter((c) => c.state === "收录").length} 个收录词全部在分片 concepts-behavior.json`);
        const evidencePath = join(ctx.root, "out", "design-study", "v20", "vocab-evidence", "behavior-dialects.json");
        let evidence = null;
        try {
          evidence = JSON.parse(readFileSync(evidencePath, "utf8"));
        } catch {
          evidence = null;
        }
        const okClaims = new Set((evidence?.claims ?? []).filter((c) => c.ok).map((c) => c.id));
        const dialects = behavior.cells.flatMap((c) => (Array.isArray(c.dialects) ? c.dialects.map((d) => ({ cell: c.id, ...d })) : []));
        const badDialect = dialects.filter((d) => (d.claim ? !okClaims.has(d.claim) : !nonEmpty(d.artifact)));
        check("behavior 方言可回溯", !!evidence && evidence.stats?.failed === 0 && badDialect.length === 0, badDialect.length ? badDialect.slice(0, 3).map((d) => `${d.vendor}「${d.name}」${d.claim ? `声明 ${d.claim} 未核到` : "缺工件"}`).join(" | ") : `${dialects.length} 条方言:${dialects.filter((d) => d.claim).length} 条指向已核对的机器面声明(${okClaims.size} 条全 ok),其余带工件`);
      }

      // ⑦ 覆盖率(V20 阶段 5)
      const conceptIds = new Set(concepts.map((c) => c.id));
      const coverageIds = listCoverage(ctx.root);
      check("coverage 清单在册", REQUIRED_COVERAGE.every((id) => coverageIds.includes(id)), `在册 ${coverageIds.length} 份:${coverageIds.join(" / ")}(须含 ${REQUIRED_COVERAGE.length} 份)`);
      const lists = [];
      for (const id of coverageIds) {
        const data = loadCoverage(ctx.root, id);
        lists.push({ id, data });
        const problems = validateCoverage(ctx.root, data, conceptIds);
        check(`coverage ${id} 数据自洽`, problems.length === 0 && data.id === id, problems.length ? problems.slice(0, 3).join(" | ") : `${data.items.length} 项逐条通过(锚点在源笔记、已收录指向存在的概念、站内条目存在、非收录带理由)`);
        const file = join(ctx.root, COVERAGE_OUT, `${id}.md`);
        // 入库报告与渲染结果比对前归一换行(V29,lib/eol.mjs):autocrlf 把入库的 LF 检出成 CRLF,不归一会把检出换行误报成「报告过期」
        const current = existsSync(file) ? readTextLf(file) : null;
        check(`coverage ${id} 报告未过期`, current === renderCoverage(data), current === null ? `缺 ${COVERAGE_OUT}/${id}.md(跑 node scripts/vocabulary/coverage.mjs --write)` : current === renderCoverage(data) ? "入库报告与数据逐字节一致" : "数据改过、报告没重生成");
      }
      if (coverageIds.length) {
        const summary = coverageSummary(lists);
        const file = join(ctx.root, COVERAGE_OUT, "summary.md");
        const current = existsSync(file) ? readTextLf(file) : null;
        const total = summary.total;
        check("coverage summary 未过期", current === renderSummary(summary), `适用项覆盖率 ${(total.rate * 100).toFixed(0)}%(已收录 ${total.已收录} / 待收录 ${total.待收录} / 有据不收录 ${total.有据不收录},共 ${total.total} 项)${current === renderSummary(summary) ? "" : " — 汇总过期"}`);
        familySummary.coverage = { lists: coverageIds, total };
      }
    }

    ctx.writeProof("vocabulary-proof/summary.json", {
      generatedAt: new Date().toISOString(),
      families: familySummary,
      skos: skos ? { parts: partFiles, concepts: concepts.length, stats: skos.stats, partStats: parts.map((p) => ({ file: p.file, stats: p.skos.stats })) } : null,
      checks: ctx.checks,
      failures: ctx.failures,
    });

    console.log(`\n=== check-vocabulary:${FAMILIES.length} 家族 + SKOS(${partFiles.length} 片)/ ${ctx.checks} 项断言 / ${ctx.failures.length} 项失败 ===`);
    if (ctx.failures.length > 0) {
      for (const f of ctx.failures) console.error(" -", f);
      return { ok: false };
    }
    console.log("check-vocabulary: PASS");
    return { ok: true };
  },
});

process.exit(await runGates([gate]));
