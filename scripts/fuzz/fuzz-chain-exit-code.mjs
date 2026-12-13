// 类别 12/22:后台链退出码吞没。
// 历史实例:会话纪律类;仓库证据 out/check-all-r33.log 末行「[chain exit: 1]」
// (367488b7 入库,check-visual FAIL 的 ELIFECYCLE exit 1 被链尾显式捕获)、
// docs/HANDOVER.md:158(门禁由 world.run 跑并读退出码)。
// 防线锚点:惯例 = 链尾显式 `echo "[chain exit: $?]"` 落日志;workflow 用 world.run 读退出码。
// 性质:
//   A(fuzz,红/绿):退出码解析器对任意噪声日志 —— 有「[chain exit: N]」必返回 N;
//     无标记必返回 null(绝不默认 0 = 吞没);ELIFECYCLE 行单独出现必须标
//     「unconfirmed-failure」(不能只看日志尾部就算成功)。
//   B(确定,红/绿):真实 out/check-all-r33.log 解析出 exit=1 且 ELIFECYCLE 在档。
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

const CHAIN_EXIT_RE = /\[chain exit: (\d+)\]/;
// pnpm 日志里 ELIFECYCLE 前后是 U+2009 细空格(out/check-all-r33.log:2427 实测),\s 兼容
const ELIFECYCLE_RE = /ELIFECYCLE\s+Command failed with exit code (\d+)\./;

/** 链日志退出码解析器(惯例镜像):marker 优先;无 marker 不默认 0 */
export function parseChainExit(logText) {
  const marker = logText.match(CHAIN_EXIT_RE);
  const elifecycle = logText.match(ELIFECYCLE_RE);
  return {
    exit: marker ? Number(marker[1]) : null,
    markerSeen: !!marker,
    elifecycleSeen: !!elifecycle,
    elifecycleCode: elifecycle ? Number(elifecycle[1]) : null,
    verdict: marker
      ? Number(marker[1]) === 0
        ? "success"
        : "failure"
      : elifecycle
        ? "unconfirmed-failure" // 失败行在但退出码被吞:不可当成功
        : "unknown", // 无标记无失败行:不知成败,不得记成功
  };
}

const noiseLineArb = fc.constantFrom(
  "ok: styles/glassmorphism", "[PASS] contract-roster", "astro check done",
  "verify-entries {\"expected\":266}", "check-perf: PASS", "warn: deprecated",
  "", "  ok: components/button",
);
const logArb = fc
  .tuple(fc.array(noiseLineArb, { minLength: 0, maxLength: 30 }), fc.nat(2), fc.nat(255), fc.boolean())
  .map(([noise, mode, code, elifecycle]) => {
    const lines = [...noise];
    if (mode === 1) lines.push(` ELIFECYCLE  Command failed with exit code 1.`);
    if (mode === 2 && elifecycle) lines.push(" ELIFECYCLE  Command failed with exit code 1.");
    if (mode !== 1 || elifecycle) lines.push(`[chain exit: ${mode === 0 ? 0 : code === 0 ? 1 : code}]`);
    return lines.join("\n") + (mode === 0 ? "\n[chain exit: 0]" : "");
  });

export async function run(baseSeed) {
  return runSuite("chain-exit-code", baseSeed, [
    {
      name: "⑫解析器:有 marker 必回 N;无 marker 必回 null 且 verdict≠success(不吞没)",
      property: fc.property(logArb, fc.nat(255), (log, code) => {
        const withMarker = log.includes("[chain exit:") ? log : `${log}\n[chain exit: ${code}]`;
        const r1 = parseChainExit(withMarker);
        assertTrue(r1.markerSeen && r1.exit !== null, "marker 未被解析出");
        assertEq(r1.verdict, r1.exit === 0 ? "success" : "failure", "marker verdict 错");
        // 同一日志去掉尾部 marker:绝不许判 success
        const stripped = withMarker.replace(/\n?\[chain exit: \d+\]/g, "");
        const r2 = parseChainExit(stripped);
        assertTrue(r2.exit === null, "无 marker 却解析出退出码");
        assertTrue(r2.verdict !== "success", `无 marker 被判 success(吞没形态):${JSON.stringify(stripped.slice(-80))}`);
        if (r2.elifecycleSeen) assertEq(r2.verdict, "unconfirmed-failure", "ELIFECYCLE 行应记 unconfirmed-failure");
        else assertEq(r2.verdict, "unknown", "空日志应记 unknown");
      }),
      numRuns: 200,
      anchors: ["out/check-all-r33.log 末行", "docs/HANDOVER.md:158"],
    },
    {
      name: "⑫真实证据:out/check-all-r33.log 解析 exit=1、ELIFECYCLE 在档(367488b7 载档)",
      kind: "deterministic",
      anchors: ["out/check-all-r33.log", "docs/HANDOVER.md:158"],
      check: async () => {
        const logPath = join(ROOT, "out", "check-all-r33.log");
        assertTrue(existsSync(logPath), "out/check-all-r33.log 缺失(分类证据文件不在库)");
        const r = parseChainExit(readFileSync(logPath, "utf8"));
        assertEq(r.exit, 1, "真实日志链尾退出码应为 1");
        assertTrue(r.markerSeen, "链尾 marker 缺失");
        assertTrue(r.elifecycleSeen, "ELIFECYCLE 行缺失");
      },
    },
  ]);
}
