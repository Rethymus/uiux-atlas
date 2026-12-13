// fast-check 性质套件共享骨架(scripts/fuzz/*)。
// 纪律(与性质测试工作流一致):每条性质先红后绿 —— 红 = 用历史 bug 的原始输入
// 证明检查器/门禁语义咬合;绿 = 当前树全过。反例 = 「该被拒的输入没被拒」或
// 「等价性被打破」,发现即记录 gaps,不在本套件内补门禁。
//
// 本文件只负责:
//   · 固定种子派生(seed ^ (i+1)·黄金比率 0x9e3779b9)→ 逐性质可复现;
//   · 运行 fc.assert,统计生成输入数(失败时从 fc 报文解析「after N tests」);
//   · 反例捕获(fc 报文里的 Counterexample / path);
//   · 确定性校验(单例 check,无随机)。
import * as fc from "fast-check";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
/** uiux-atlas 仓库根(scripts/fuzz/lib/ → ../../..) */
export const ROOT = resolve(here, "..", "..", "..");

/**
 * 跑一个套件的全部性质。
 * @param defs 性质定义数组:
 *   - { name, property: fc.Property, numRuns?, anchors? }  fuzz 性质
 *   - { name, kind: "deterministic", check: async () => void, anchors?, note? } 确定性校验
 *   - { name, kind: "deterministic", skip: "原因", ... } 显式跳过(generated=0,如实上报)
 * @returns 逐性质结果行
 */
export async function runSuite(suite, baseSeed, defs) {
  const rows = [];
  for (const [i, def] of defs.entries()) {
    const kind = def.kind ?? "fuzz";
    const numRuns = def.numRuns ?? 100;
    const seed = (baseSeed ^ Math.imul(i + 1, 0x9e3779b9)) >>> 0;
    const row = {
      suite,
      property: def.name,
      kind,
      seed,
      numRuns,
      generated: 0,
      ok: true,
      skipped: false,
      counterexample: null,
      anchors: def.anchors ?? [],
    };
    if (def.skip) {
      row.skipped = true;
      row.note = def.skip;
      rows.push(row);
      continue;
    }
    const t0 = Date.now();
    if (kind === "deterministic") {
      row.generated = 1;
      try {
        await def.check();
      } catch (e) {
        row.ok = false;
        row.counterexample = summarize(e);
      }
    } else {
      try {
        await fc.assert(def.property, { seed, numRuns, endOnFailure: true, verbose: false });
        row.generated = numRuns;
      } catch (e) {
        const msg = String(e?.message ?? e);
        const after = msg.match(/after (\d+) tests/);
        row.generated = after ? Number(after[1]) : numRuns;
        row.ok = false;
        row.counterexample = summarize(e);
      }
    }
    row.ms = Date.now() - t0;
    rows.push(row);
  }
  return rows;
}

function summarize(e) {
  // fc v4:原断言消息在 e.cause.message;外层 message 只有 seed/counterexample
  const raw = `${e?.cause?.message ?? ""} | ${String(e?.message ?? e)}`.replace(/\s+/g, " ");
  const ce = raw.match(/Counterexample: ("(?:[^"\\]|\\.)*"|\[[^\]]*\])/);
  const path = raw.match(/path: "([^"]*)"/);
  return {
    detail: raw.slice(0, 500),
    counterexample: ce ? ce[1] : null,
    shrinkPath: path ? path[1] : null,
  };
}

export const fail = (msg) => {
  throw new Error(msg);
};
export const assertTrue = (cond, msg) => {
  if (!cond) throw new Error(msg);
};
export const assertEq = (a, b, msg) => {
  if (a !== b) throw new Error(`${msg}: got ${JSON.stringify(a)} expected ${JSON.stringify(b)}`);
};
