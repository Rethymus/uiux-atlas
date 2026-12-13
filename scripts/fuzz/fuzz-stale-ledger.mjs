// 类别 11/22:陈旧账本。
// 历史实例:round33 out/round33-report.md:39(r32 提交的 v18-debt-ledger 为 255 条 =
// 生成于三新条目落位前,notices=0 是假象;本轮重生成 262 真账本暴露 6 条目 scene 超带)、
// ca683862(重生成修正)。
// 防线锚点:
//   · scripts/check-contracts.mjs:110-117 ledger 七钉(entries/v2/interaction/capture/
//     evidence = 266、notices=0、deterministicCaptures=2);
//   · 每轮重生成真账本惯例(ca683862;out/v18-debt-ledger.json generatedAt)。
// 性质:
//   A(fuzz,文档化缺口陷阱):ledger 断言只校「钉与账本相等」——钉与账本同步成同一个
//     旧值(255=255)时一致照过;断言函数逐例锁定该行为(行为变化即需复核分类)。
//   B(fuzz,检测器咬合):生成时机检测器 —— 账本 generatedAt 早于任一条目 schema.json
//     的 mtime → 必标记「生成时机早于条目落位」(round33 形态);fresh 账本零误报。
//   C(确定,绿):当前树真账本对钉 —— metrics 与 check-contracts 七钉全等且 generatedAt
//     不早于最新条目 mtime(2026-12-13 03:04 重生成,真账本非假象)。
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

const LEDGER_PINS = { entries: 266, promptV2Entries: 266, interactionContracts: 266, captureManifests: 266, promptEvidenceEntries: 266, notices: 0, deterministicCaptures: 2 }; // check-contracts.mjs:111-117

/** check-contracts ledger 断言的语义镜像:钉 = 相等性校验(逐钉) */
function ledgerAssertionPasses(metrics, pins) {
  return Object.entries(pins).every(([k, v]) => metrics[k] === v);
}

/** 陈旧账本检测器:generatedAt 早于任一条目 schema.json mtime → 标记 */
function staleLedgerReasons(generatedAtMs, entriesRoot) {
  const reasons = [];
  for (const cat of readdirSync(entriesRoot)) {
    const catDir = join(entriesRoot, cat);
    try {
      if (!statSync(catDir).isDirectory()) continue;
    } catch {
      continue;
    }
    for (const slug of readdirSync(catDir)) {
      const schemaPath = join(catDir, slug, "schema.json");
      if (!existsSync(schemaPath)) continue;
      const mtime = statSync(schemaPath).mtimeMs;
      if (generatedAtMs < mtime) reasons.push(`${cat}/${slug} schema.json 晚于账本生成时刻(账本可能漏计该条目)`);
    }
  }
  return reasons;
}

const metricsArb = fc.record({
  entries: fc.constantFrom(255, 262, 266),
  promptV2Entries: fc.constantFrom(255, 262, 266),
  interactionContracts: fc.constantFrom(255, 262, 266),
  captureManifests: fc.constantFrom(255, 262, 266),
  promptEvidenceEntries: fc.constantFrom(255, 262, 266),
  notices: fc.constantFrom(0, 0, 6),
  deterministicCaptures: fc.constant(2),
});
/** 钉是否被同步成账本同款旧值(round33 255=255 形态) */
const pinsSyncedTo = (metrics) => ({
  entries: metrics.entries,
  promptV2Entries: metrics.promptV2Entries,
  interactionContracts: metrics.interactionContracts,
  captureManifests: metrics.captureManifests,
  promptEvidenceEntries: metrics.promptEvidenceEntries,
  notices: metrics.notices,
  deterministicCaptures: metrics.deterministicCaptures,
});

export async function run(baseSeed) {
  return runSuite("stale-ledger", baseSeed, [
    {
      name: "⑪缺口陷阱:钉与账本同步成同一个旧值(255=255)时断言照过;真值错位才红",
      property: fc.property(metricsArb, fc.boolean(), (metrics, pinsSynced) => {
        const pins = pinsSynced ? pinsSyncedTo(metrics) : LEDGER_PINS;
        const passes = ledgerAssertionPasses(metrics, pins);
        assertEq(passes, pinsSynced || Object.entries(metrics).every(([k, v]) => v === LEDGER_PINS[k]), `ledger 断言语义错(${JSON.stringify(metrics)} pinsSynced=${pinsSynced})`);
        // 文档化缺口:同步成旧值时 passes === true,notices=0 只是「没查」
        if (pinsSynced && (metrics.entries !== 266 || metrics.notices !== 0)) {
          assertTrue(passes, "钉与账本同步成同一个旧值时应照过(round33 255=255 假象)");
        }
      }),
      numRuns: 120,
      anchors: ["scripts/check-contracts.mjs:110-117", "out/round33-report.md:39"],
    },
    {
      name: "⑪生成时机检测器:账本早于任一 schema.json mtime 必标记;fresh 账本零误报",
      property: fc.property(fc.float({ min: 0, max: 1, noNaN: true }), (coin) => {
        const entriesRoot = join(ROOT, "src", "content", "entries");
        const freshMs = Date.now() + 60_000; // 新于一切 mtime
        const staleMs = 0; // 1970-01-01:必然早于全部条目
        const fresh = staleLedgerReasons(coin < 0.5 ? freshMs : Date.now(), entriesRoot);
        assertEq(fresh.length, 0, `fresh 账本被误报:${JSON.stringify(fresh.slice(0, 3))}`);
        const stale = staleLedgerReasons(staleMs, entriesRoot);
        assertTrue(stale.length > 0, "陈旧生成时刻未被标记");
      }),
      numRuns: 20,
      anchors: ["out/round33-report.md:39(r32 账本生成于三新条目落位前)"],
    },
    {
      name: "⑪绿:当前树真账本 metrics 与七钉全等、generatedAt 新于全部条目 mtime",
      kind: "deterministic",
      anchors: ["scripts/check-contracts.mjs:111-117", "ca683862(每轮重生成真账本惯例)"],
      check: async () => {
        const ledgerPath = join(ROOT, "out", "v18-debt-ledger.json");
        assertTrue(existsSync(ledgerPath), "out/v18-debt-ledger.json 缺失");
        const ledger = JSON.parse(readFileSync(ledgerPath, "utf8"));
        for (const [k, v] of Object.entries(LEDGER_PINS)) {
          assertEq(ledger.metrics[k], v, `ledger.metrics.${k}=${ledger.metrics[k]} ≠ 钉 ${v}`);
        }
        const generatedAt = Date.parse(ledger.generatedAt);
        assertTrue(Number.isFinite(generatedAt), "generatedAt 不可解析");
        const stale = staleLedgerReasons(generatedAt, join(ROOT, "src", "content", "entries"));
        assertEq(stale.length, 0, `当前账本相对条目 mtime 已陈旧(重生成惯例未闭环):${JSON.stringify(stale.slice(0, 3))}`);
      },
    },
  ]);
}
