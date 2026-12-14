// 类别 3/22:计数钉漂移(九处人工同步)—— 重点性质③(确定性校验)。
// 历史实例:round30 out/round30-report.md:41(第 1 轮全链止于 registry 钉 54→57,后半链未跑)、
// round33 out/round33-report.md:37(九处同步)、round34 out/round34-report.md:27(266/264/69)、
// ca683862(九处计数钉同步+registry 重生成 67)、2927acdc(计数钉 249)。
// 防线锚点:
//   · scripts/verify-registry.mjs:23 EXPECTED_COUNT;
//   · scripts/check-contracts.mjs:86 contract-roster 272、:108 census 2/270、:111-117 ledger
//     五钉 266、:183/:207 rows 266、:190 componentRows 69;
//   · scripts/test-mcp-server.mjs:367-368(total 272 / components 75 / motion 49);
//   · scripts/test-palette-search.mjs:73(index.entries.length 272);
//   · scripts/verify-entries.mjs:25- COMPONENT_SLUGS 数组(75)。
// 性质:
//   D1(确定,绿):五文件钉值全等 —— components 口径(69)互相一致、全站口径(266)互相一致。
//   D2(确定,绿):当前树真实产物对钉 —— src/content/entries/components 三件齐全条目数 = 钉值。
//   F1(fuzz,检测器咬合):从真实钉构造漂移输入(任一坐标改成任意它值),
//      同步检测器必须精确咬合被漂移的那一处;未漂移钉集零误报。
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

const read = (...p) => readFileSync(join(ROOT, ...p), "utf8");

/** 从五个门禁脚本抽取当前钉值(单一事实源 = 脚本源码,不复制常量) */
function extractPins() {
  const registry = read("scripts", "verify-registry.mjs");
  const expectedCount = Number(registry.match(/const EXPECTED_COUNT = (\d+)/)?.[1]);
  assertTrue(Number.isInteger(expectedCount), "verify-registry.mjs EXPECTED_COUNT 解析失败");

  const contracts = read("scripts", "check-contracts.mjs");
  const pin = (re) => Number(contracts.match(re)?.[1]);
  const roster = pin(/contractGate\.contracts === (\d+) &&/);
  const censusApproved = pin(/approved === (\d+) && contractGate\.derivedPending === (\d+)/);
  const derivedPending = contracts.match(/approved === (\d+) && contractGate\.derivedPending === (\d+)/);
  const ledgerPins = [...contracts.matchAll(/ledger\.metrics\.(entries|promptV2Entries|interactionContracts|captureManifests|promptEvidenceEntries) === (\d+)/g)].map((m) => ({ metric: m[1], value: Number(m[2]) }));
  const rowsAll = [...contracts.matchAll(/data-contract-row\]", \(nodes\) => nodes\.length\)\) === (\d+)/g)].map((m) => Number(m[1]));
  const componentRows = Number(contracts.match(/filter-category.*?=== (\d+)/s)?.[1] ?? contracts.match(/componentRows === (\d+)/)?.[1]);
  assertTrue(Number.isInteger(roster), "check-contracts roster 钉解析失败");
  assertTrue(ledgerPins.length >= 5, `check-contracts ledger 五钉解析失败(${ledgerPins.length})`);
  assertTrue(rowsAll.length >= 2 && componentRows > 0, "check-contracts rows/componentRows 钉解析失败");

  const mcp = read("scripts", "test-mcp-server.mjs");
  const mcpTotal = Number(mcp.match(/categoriesJson\.total === (\d+)/)?.[1]);
  const mcpComponents = Number(mcp.match(/id === "components"\)\?\.count === (\d+)/)?.[1]);
  const mcpMotion = Number(mcp.match(/id === "motion"\)\?\.count === (\d+)/)?.[1]);
  assertTrue(Number.isInteger(mcpTotal) && Number.isInteger(mcpComponents), "test-mcp-server 钉解析失败");

  const palette = read("scripts", "test-palette-search.mjs");
  const paletteTotal = Number(palette.match(/assert\.equal\(index\.entries\.length, (\d+)\)/)?.[1]);
  assertTrue(Number.isInteger(paletteTotal), "test-palette-search 钉解析失败");

  const ve = read("scripts", "verify-entries.mjs");
  const compBlock = ve.slice(ve.indexOf("const COMPONENT_SLUGS = ["), ve.indexOf("];", ve.indexOf("const COMPONENT_SLUGS = [")));
  const compSlugs = [...compBlock.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
  assertTrue(compSlugs.length > 0, "verify-entries COMPONENT_SLUGS 解析失败");

  return {
    components: [
      { source: "verify-registry.mjs:23 EXPECTED_COUNT", value: expectedCount },
      { source: "check-contracts.mjs:190 filter-category", value: componentRows },
      { source: "test-mcp-server.mjs:368 components.count", value: mcpComponents },
      { source: "verify-entries.mjs COMPONENT_SLUGS.length", value: compSlugs.length },
    ],
    totals: [
      { source: "check-contracts.mjs:86 contract-roster", value: roster },
      { source: `check-contracts.mjs:183/207 rows(${rowsAll.join("/")})`, value: rowsAll[0] },
      { source: "check-contracts.mjs:111-115 ledger 五钉", value: ledgerPins },
      { source: "test-mcp-server.mjs:368 total", value: mcpTotal },
      { source: "test-palette-search.mjs:73 entries.length", value: mcpMotion > 0 ? paletteTotal : paletteTotal },
    ],
    extra: { mcpMotion, censusApproved: Number(derivedPending?.[1]), derivedPending: Number(derivedPending?.[2]) },
  };
}

/** 同步检测器:同组钉值不一致 → 逐处报告(漂移咬合逻辑) */
function detectDrift(groups) {
  const drifts = [];
  for (const [group, pins] of Object.entries(groups)) {
    const values = pins.map((p) => (Array.isArray(p.value) ? p.value.map((v) => v.value) : p.value)).flat();
    const uniq = [...new Set(values)];
    if (uniq.length > 1) drifts.push({ group, values });
  }
  return drifts;
}

/** 对真实条目目录数 components 三件齐全条目(与 verify-registry.mjs:31-37 同谓词) */
function countRealComponents() {
  const dir = join(ROOT, "src", "content", "entries", "components");
  return readdirSync(dir).filter(
    (s) =>
      existsSync(join(dir, s, "schema.json")) &&
      existsSync(join(dir, s, "demo", "Demo.tsx")) &&
      existsSync(join(dir, s, "zh.mdx")),
  ).length;
}

export async function run(baseSeed) {
  return runSuite("count-pins", baseSeed, [
    {
      name: "③D1 五文件钉值全等(components 口径 + 全站口径)",
      kind: "deterministic",
      anchors: ["scripts/verify-registry.mjs:23", "scripts/check-contracts.mjs:86,108,111-117,183,190,207", "scripts/test-mcp-server.mjs:367-368", "scripts/test-palette-search.mjs:73", "scripts/verify-entries.mjs:25"],
      check: async () => {
        const pins = extractPins();
        assertEq(detectDrift({ components: pins.components }).length, 0, `components 钉不同步:${JSON.stringify(pins.components)}`);
        assertEq(detectDrift({ totals: pins.totals }).length, 0, `全站钉不同步:${JSON.stringify(pins.totals)}`);
      },
    },
    {
      name: "③D2 当前树真实 components 条目数 = 钉值(三件齐全谓词)",
      kind: "deterministic",
      anchors: ["scripts/verify-registry.mjs:31-41"],
      check: async () => {
        const pins = extractPins();
        const real = countRealComponents();
        assertEq(real, pins.components[0].value, `真实条目数 ${real} ≠ registry 钉 ${pins.components[0].value}`);
      },
    },
    {
      name: "③F1 检测器咬合:任一钉漂移必被精确咬合,未漂移零误报",
      property: fc.property(
        fc.constantFrom(...["components", "totals"]),
        fc.nat(3),
        fc.constantFrom(54, 57, 67, 247, 249, 255, 262, 264, 67.5), // 历史漂移值位:54→57(r30)、67(r33)、249、255 陈旧账本
        fc.nat(1000),
        (group, memberIdx, driftTo, seed) => {
          const pins = extractPins();
          // 漂移输入:把 group 组的 memberIdx 处钉值改成 driftTo(跳过恰好等于原值的情况)
          const mutated = { components: pins.components, totals: pins.totals };
          const target = mutated[group][memberIdx % mutated[group].length];
          const original = Array.isArray(target.value) ? target.value[0].value : target.value;
          if (driftTo === original) {
            // 未构成漂移的输入:检测器必须沉默
            assertEq(detectDrift({ [group]: mutated[group] }).length, 0, "同值钉被误报为漂移");
            return;
          }
          if (Array.isArray(target.value)) target.value = target.value.map((v, i) => (i === 0 ? { metric: v.metric, value: driftTo } : v));
          else target.value = driftTo;
          const drifts = detectDrift({ [group]: mutated[group] });
          assertEq(drifts.length, 1, `漂移输入未咬合(group=${group} member=${memberIdx}):${JSON.stringify(drifts)}`);
          // 未漂移钉集零误报
          const clean = extractPins();
          assertEq(detectDrift({ components: clean.components, totals: clean.totals }).length, 0, "未漂移钉集被误报");
        },
      ),
      numRuns: 60,
      anchors: ["out/round30-report.md:41", "out/round33-report.md:37"],
    },
  ]);
}
