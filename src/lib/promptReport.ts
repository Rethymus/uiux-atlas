import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { PromptVerification } from "./types";

/**
 * 构建期读取 out/prompt-test/report.json(scripts/verify-prompt-test.mjs 产物,
 * 22 号调研 A4「重建验证做成可核查证据」)。仅服务端(EntryDetail.astro 前置 matter)
 * 消费;文件缺失/损坏时返回空表——全部条目如实显示「未验证」,构建不炸。
 */
interface PromptTestReport {
  date?: string;
  methodChain?: string;
  entries?: Record<string, { state?: string; passed?: number; total?: number; date?: string; method?: string }>;
}

export type PromptVerificationMap = Record<string, PromptVerification>;

export function readPromptReport(): PromptVerificationMap {
  const path = resolve(process.cwd(), "out", "prompt-test", "report.json");
  if (!existsSync(path)) return {};
  try {
    const report = JSON.parse(readFileSync(path, "utf8")) as PromptTestReport;
    const map: PromptVerificationMap = {};
    for (const [id, rec] of Object.entries(report.entries ?? {})) {
      const state = rec.state === "verified" || rec.state === "verifying" ? rec.state : "unverified";
      map[id] = { state, passed: rec.passed, total: rec.total, date: rec.date, method: rec.method };
    }
    return map;
  } catch {
    return {};
  }
}

/** entryId 形如 "styles/glassmorphism";无记录 → unverified(未跑的如实显示未验证) */
export function entryVerification(map: PromptVerificationMap, entryId: string): PromptVerification {
  return map[entryId] ?? { state: "unverified" };
}
