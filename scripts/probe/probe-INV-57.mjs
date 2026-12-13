// probe-INV-57.mjs — palette 检索行为(invariants.json INV-57,source:
// scripts/test-palette-search.mjs:35-131)红绿探针。
//
// RED(违反输入 → 检测器报错):在 .scratch-report/inv57/ 镜像一套
// test-palette-search.mjs + src/lib/palette-search.mjs + src/lib/specimen-bench.mjs
// (硬链接,不碰真树),注入两个历史坑:
//   ① normalizePaletteIndex 放行 legacy 数组形态(「index 形态拒绝 legacy 数组」被破坏);
//   ② benchReducer 丢掉 MAX_PINS=3 钉数上限(「bench pin ≤3」被破坏)。
// 然后跑镜像测试脚本,断言 exit 1 且两处对应 check 行均 [FAIL]。
// GREEN(当前真实树):跑 scripts/test-palette-search.mjs,断言 exit 0 且 11/11。
//
// 门禁本体未被修改;镜像树用后由 harness 清理 .scratch-report/。
import { join } from "node:path";
import {
  copyFileInto, fileText, patchFile, phase, runNode, scratchDir, verdict, ATLAS_ROOT,
} from "./lib-probe.mjs";

const GATE = join(ATLAS_ROOT, "scripts", "test-palette-search.mjs");
const results = { red: [], green: [] };

// ── RED:注入历史坑的镜像树 ──
const root = scratchDir("inv57");
copyFileInto(root, GATE, "scripts/test-palette-search.mjs");
copyFileInto(root, join(ATLAS_ROOT, "src", "lib", "palette-search.mjs"), "src/lib/palette-search.mjs");
copyFileInto(root, join(ATLAS_ROOT, "src", "lib", "specimen-bench.mjs"), "src/lib/specimen-bench.mjs");
// 测试脚本还要读 root/dist/registry/palette.json(镜像树内;硬链接真实文件)
copyFileInto(root, join(ATLAS_ROOT, "dist", "registry", "palette.json"), "dist/registry/palette.json");

patchFile(root, "src/lib/palette-search.mjs", (t) =>
  t.replace(
    "  if (!index || index.version !== 1 || !Array.isArray(index.entries) || !Array.isArray(index.destinations) || !Array.isArray(index.actions)) {",
    "  if (!index) { // 注入:legacy 数组形态放行(历史坑)",
  ),
);
patchFile(root, "src/lib/specimen-bench.mjs", (t) =>
  t.replace(
    "if (state.pinnedIds.includes(action.id) || state.pinnedIds.length >= MAX_PINS) return state;",
    "if (state.pinnedIds.includes(action.id)) return state; // 注入:钉数上限被丢弃(历史坑)",
  ),
);
// 自检:注入确实生效
const legacyAccepted = (() => { try { return !fileText(root, "src/lib/palette-search.mjs").includes("index.version !== 1"); } catch { return false; } })();
const capDropped = fileText(root, "src/lib/specimen-bench.mjs").includes("// 注入:钉数上限被丢弃");

const red = await runNode(join(root, "scripts", "test-palette-search.mjs"), [], { cwd: root, timeoutMs: 120_000 });
results.red.push({ step: "run patched gate", code: red.code, expect: "exit 1" });
const r1 = phase("RED: 违例 ①(legacy 数组放行)→ 检测器报错(exit 1)", red.code === 1, `exit=${red.code}`);
const r2 = phase("RED: 检测器点名 index 形态 check 失败", red.stdout.includes("[FAIL] index shape rejects legacy arrays"), "");
const r3 = phase("RED: 违例 ②(钉数上限丢弃)→ 检测器点名 bench pin cap check 失败", red.stdout.includes("[FAIL] bench pins at most three"), "");
const r0 = phase("RED: 两个注入补丁均已落进镜像树", legacyAccepted && capDropped, "");

// ── GREEN:当前真实树 ──
const green = await runNode(GATE, [], { timeoutMs: 120_000 });
results.green.push({ step: "run real gate", code: green.code, expect: "exit 0" });
const g1 = phase("GREEN: 真实树 test-palette-search 全过(exit 0)", green.code === 0, `exit=${green.code}`);
const g2 = phase("GREEN: 汇总行为 11/11 checks passed", green.stdout.includes("11/11 checks passed"), (green.stdout.split("\n").find((l) => l.includes("checks passed")) ?? "").trim());

verdict("INV-57", r0 && r1 && r2 && r3, g1 && g2, { results });
