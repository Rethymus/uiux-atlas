// 双语交互契约质量门禁(源码 + 台账 + dist 三层)。
// (L2 推广:仅 Edge 段的生命周期——Edge 探测与 SKIP/伺服/启动/收尾/exit code——
// 迁 lib/gate-kit.mjs;源码层检查(契约字段/工作台标签/台账/prompt 报告/dist 口径)
// 为非浏览器检查,保持模块顶层原样。Edge 段断言体逐字不动;导航 networkidle2/load
// 继续直用 page.goto;SKIP 约定随引擎统一(ATLAS_ALLOW_NO_BROWSER=1 → SKIP,exit 0);
// failures 数组分隔符随引擎 check 统一为「 — 」(原为空格,仅失败文案差异)。)
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CONTRACT_DEFAULTS, DEGRADATION_EXCLUDED_SLOTS, NOT_APPLICABLE, isDegradationNote } from "../src/lib/interaction-contract.mjs";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const outDir = join(root, "out", "contracts-proof");
mkdirSync(outDir, { recursive: true });
const failures = [];
const checks = [];
const check = (id, ok, detail = "") => {
  checks.push({ id, ok: Boolean(ok), ...(detail ? { detail } : {}) });
  console.log(`  [${ok ? "PASS" : "FAIL"}] ${id}${detail ? " — " + detail : ""}`);
  if (!ok) failures.push(`${id} ${detail}`);
};
const readJson = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));

// ---------- Source stage: bilingual contract gate (reads schema.json; needs no build) ----------
const entriesRoot = join(root, "src", "content", "entries");
// Fields the compiler extracts or composes at sentence level, where truncation can surface.
// `states` and `fallback` are verbatim copies of authored fields: nothing is cut there, and
// authored prose may legitimately mention a lone `[` or number its clauses `1)`.
const EXTRACTED_FIELDS = ["trigger", "interruption", "keyboard", "pointerTouch", "focus", "feedback", "reducedCalm", "character"];
const BRACKET_CLOSERS = new Map([[")", "("], ["）", "（"], ["]", "["], ["】", "【"], ["}", "{"], ["〉", "〈"], ["》", "《"], ["」", "「"], ["』", "『"], ["”", "“"], ["’", "‘"]]);
const BRACKET_OPENERS = new Set(BRACKET_CLOSERS.values());
const bracketsBalanced = (text) => {
  const stack = [];
  for (const ch of text) {
    if (BRACKET_OPENERS.has(ch)) stack.push(ch);
    else if (BRACKET_CLOSERS.has(ch) && stack.pop() !== BRACKET_CLOSERS.get(ch)) return false;
  }
  return stack.length === 0;
};
const isDefault = (field, locale, text) => text === (CONTRACT_DEFAULTS[field]?.[locale] ?? null);
const isNotApplicable = (locale, text) => NOT_APPLICABLE[locale].test(text);
const textOf = (pair, locale) => (typeof pair?.[locale] === "string" ? pair[locale] : "");
const contractGate = {
  contracts: 0, approved: 0, derivedPending: 0, fieldValues: 0, extractedValues: 0,
  badProvenance: [], pairing: [], trailingBang: [], brackets: [], degradation: [],
};
for (const category of readdirSync(entriesRoot, { withFileTypes: true })) {
  if (!category.isDirectory() || category.name.startsWith(".")) continue;
  for (const slug of readdirSync(join(entriesRoot, category.name), { withFileTypes: true })) {
    if (!slug.isDirectory() || slug.name.startsWith(".")) continue;
    const schemaPath = join(entriesRoot, category.name, slug.name, "schema.json");
    if (!existsSync(schemaPath)) continue;
    const id = `${category.name}/${slug.name}`;
    const contract = JSON.parse(readFileSync(schemaPath, "utf8")).promptTemplate?.interaction;
    contractGate.contracts += 1;
    const provenance = contract?.provenance;
    if (provenance?.review === "approved") contractGate.approved += 1;
    else if (provenance?.source === "derived" && provenance?.review === "pending") contractGate.derivedPending += 1;
    else contractGate.badProvenance.push(`${id} (${provenance?.source ?? "?"}/${provenance?.review ?? "?"})`);
    const fields = [...EXTRACTED_FIELDS, "fallback"].map((name) => [name, contract?.[name]])
      .concat((contract?.states ?? []).map((state, index) => [`states[${index}]`, state]));
    for (const [name, pair] of fields) {
      // Bilingual atomic pairing: zh and en are "不适用" defaults together or authored together.
      if (isDefault(name, "zh", textOf(pair, "zh")) !== isDefault(name, "en", textOf(pair, "en"))
        || isNotApplicable("zh", textOf(pair, "zh")) !== isNotApplicable("en", textOf(pair, "en"))) {
        contractGate.pairing.push(`${id}.${name}`);
      }
      for (const locale of ["zh", "en"]) {
        const text = textOf(pair, locale);
        contractGate.fieldValues += 1;
        if (/!\s*$/u.test(text)) contractGate.trailingBang.push(`${id}.${name}.${locale}`);
        if (!EXTRACTED_FIELDS.includes(name)) continue;
        contractGate.extractedValues += 1;
        if (!bracketsBalanced(text)) contractGate.brackets.push(`${id}.${name}.${locale}`);
      }
    }
    for (const slot of DEGRADATION_EXCLUDED_SLOTS) {
      if (["zh", "en"].some((locale) => isDegradationNote(contract?.[slot]?.[locale], locale))) contractGate.degradation.push(`${id}.${slot}`);
    }
  }
}
const offenders = (list) => (list.length ? ` — ${list.length}: ${list.slice(0, 8).join(" | ")}${list.length > 8 ? " …" : ""}` : "");
check("contract-gate-reference", Object.values(CONTRACT_DEFAULTS).every((pair) => isNotApplicable("zh", pair.zh) && isNotApplicable("en", pair.en)), "paired defaults carry the 不适用 / Not applicable marker on both sides");
check("contract-roster", contractGate.contracts === 272 && contractGate.badProvenance.length === 0, `${contractGate.contracts} contracts: ${contractGate.approved} approved, ${contractGate.derivedPending} derived pending${offenders(contractGate.badProvenance)}`);
check("contract-bilingual-pairing", contractGate.pairing.length === 0, `${contractGate.fieldValues} bilingual field values, zh/en default-or-not agrees everywhere${offenders(contractGate.pairing)}`);
check("contract-no-trailing-bang", contractGate.trailingBang.length === 0, `${contractGate.fieldValues} field values, none ends with '!'${offenders(contractGate.trailingBang)}`);
check("contract-brackets-balanced", contractGate.brackets.length === 0, `${contractGate.extractedValues} extracted field values, brackets paired${offenders(contractGate.brackets)}`);
check("contract-no-degradation-notes", contractGate.degradation.length === 0, `${DEGRADATION_EXCLUDED_SLOTS.join("/")} free of 无 JS / Without JS / no JS notes${offenders(contractGate.degradation)}`);

// ---------- Source stage: workbench metric label (D7 — derived contracts must not read as signed-off Prompt v2) ----------
const uiSource = readFileSync(join(root, "src", "i18n", "ui.ts"), "utf8");
const workbenchSource = readFileSync(join(root, "src", "components", "ContractsWorkbench.astro"), "utf8");
const zhUi = uiSource.slice(uiSource.indexOf("\n  zh: {"), uiSource.indexOf("\n  en: {"));
const enUi = uiSource.slice(uiSource.indexOf("\n  en: {"));
const label = (block, key) => block.match(new RegExp(`\\b${key}:\\s*"([^"]*)"`))?.[1] ?? "";
const zhApproved = label(zhUi, "summaryV2Approved");
const zhDerivedPending = label(zhUi, "summaryV2DerivedPending");
const enApproved = label(enUi, "summaryV2Approved");
const enDerivedPending = label(enUi, "summaryV2DerivedPending");
check("workbench-label-zh", zhApproved.includes("已签审") && zhDerivedPending.includes("派生待审") && zhApproved !== zhDerivedPending, `zh: "${zhApproved}" / "${zhDerivedPending}"`);
check("workbench-label-en", /approved/i.test(enApproved) && /derived/i.test(enDerivedPending) && /pending/i.test(enDerivedPending) && enApproved !== enDerivedPending, `en: "${enApproved}" / "${enDerivedPending}"`);
check("workbench-label-split-rendered", !/\bsummaryV2\s*:/.test(uiSource) && !/\bsummary\.(v2|approved|pending)\b/.test(workbenchSource) && workbenchSource.includes("summary.v2Approved") && workbenchSource.includes("summary.v2DerivedPending"), "no aggregate 'Prompt v2' metric; both halves rendered");
// The tile grid (src/styles/global.css) is laid out for 9 tiles: 3×3 on desktop, 2 columns with a full-width last tile on mobile.
const tileCount = (workbenchSource.match(/<div><strong>\{summary\.[A-Za-z0-9]+\}<\/strong><span>\{copy\.[A-Za-z0-9]+\}<\/span><\/div>/g) ?? []).length;
check("workbench-tile-grid", tileCount === 9 && zhUi.includes('summaryInteraction: "交互契约"') && enUi.includes('summaryInteraction: "Interaction contracts"'), `${tileCount} metric tiles (grid expects 9)`);
check("workbench-label-census", contractGate.approved === 5 && contractGate.derivedPending === 267, `${contractGate.approved} 已签审 + ${contractGate.derivedPending} 派生待审 = ${contractGate.contracts}`);

const ledger = readJson("out/v18-debt-ledger.json");
check("ledger-entries", ledger.metrics.entries === 272, String(ledger.metrics.entries));
check("ledger-v2", ledger.metrics.promptV2Entries === 272, String(ledger.metrics.promptV2Entries));
check("ledger-interaction", ledger.metrics.interactionContracts === 272, String(ledger.metrics.interactionContracts));
check("ledger-capture", ledger.metrics.captureManifests === 272, String(ledger.metrics.captureManifests));
check("ledger-evidence", ledger.metrics.promptEvidenceEntries === 272, String(ledger.metrics.promptEvidenceEntries));
// notices = 清单字数提示(5 条 promptTemplate.scene.zh 超出 50–130 词,来自 2026-12-14 的 69b04954,非致命;
// 2026-12-20 重生成台账后如实钉 5——此前钉 0 对的是陈旧台账)
check("ledger-notices", ledger.metrics.notices === 5, String(ledger.metrics.notices));
// 台账须与源码同步(2026-12-20 实测教训:种子③落地后没重生成,这里拿陈旧值 2 对旧值 2 一直「通过」;
// 改契约后先跑 node scripts/generate-v18-debt-ledger.mjs,再核对本钉)
check("ledger-deterministic", ledger.metrics.deterministicCaptures === 5, String(ledger.metrics.deterministicCaptures));

const promptReport = readJson("out/prompt-test/v2-report.json");
// H1 Phase 2 split verify-prompt-v2's report from flat `v2Ids` (247) into `signedIds` (v2) + `unsignedIds`
// (4-layer legacy parity); derive the minimum check count from its per-entry invariants instead of the
// pre-split 6000 floor (which assumed 12×2 v2-section checks on all 247 entries).
const promptSigned = Array.isArray(promptReport.signedIds) ? promptReport.signedIds : [];
const promptUnsigned = Array.isArray(promptReport.unsignedIds) ? promptReport.unsignedIds : [];
const promptTrueOld = promptReport.trueOldParity ?? {};
const promptEligible = Number.isInteger(promptTrueOld.eligibleEntries) ? promptTrueOld.eligibleEntries : -1;
const promptPartitionOk = promptEligible >= 0
  && Array.isArray(promptTrueOld.editedSinceBase)
  && Array.isArray(promptTrueOld.newSinceBase)
  && promptEligible + promptTrueOld.editedSinceBase.length + promptTrueOld.newSinceBase.length === promptUnsigned.length;
const promptMinChecks = promptSigned.length * 31 + promptUnsigned.length * 11 + Math.max(promptEligible, 0) * 4 + 15;
check(
  "prompt-parity-report",
  promptReport.failures.length === 0
    && promptPartitionOk
    && promptReport.checks.length >= promptMinChecks
    && promptReport.checks.every((item) => item.ok === true),
  `${promptReport.checks.length} checks (min ${promptMinChecks}; ${promptSigned.length} signed + ${promptUnsigned.length} unsigned, ${promptEligible} true-old eligible)`,
);
const promptUniqueIds = new Set([...promptSigned, ...promptUnsigned]);
check(
  "prompt-parity-roster",
  promptSigned.length === contractGate.approved
    && promptUnsigned.length === contractGate.derivedPending
    && promptSigned.length + promptUnsigned.length === contractGate.contracts
    && promptUniqueIds.size === contractGate.contracts,
  `${promptSigned.length} signed + ${promptUnsigned.length} unsigned = ${promptUniqueIds.size}`,
);

const palette = readJson("dist/registry/palette.json");
check("palette-contracts-destination", palette.destinations.some((item) => item.slug === "contracts" && item.route === "contracts/"));
check("contracts-zh-html", existsSync(join(root, "dist", "contracts", "index.html")));
check("contracts-en-html", existsSync(join(root, "dist", "en", "contracts", "index.html")));
const sitemap = readFileSync(join(root, "dist", "sitemap.xml"), "utf8");
check("sitemap-contracts", sitemap.includes("/uiux-atlas/contracts/") && sitemap.includes("/uiux-atlas/en/contracts/"));

const gate = defineGate({
  name: "check-contracts",
  url: import.meta.url,
  needs: { server: true, edge: true }, // 原脚本无 dist 预检,保持不加;Edge 段生命周期由引擎承担
  skipWithoutBrowser: true,
  async run(ctx) {
    const browser = ctx.browser;
    const errors = [];

    const zh = await browser.newPage();
    zh.on("pageerror", (error) => errors.push(String(error)));
    await zh.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await zh.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "dark"));
    // Metric tiles, in DOM order (the entries count sits in the page header, outside `.contract-summary`):
    // interaction contracts, the Prompt v2 split (已签审 / 派生待审), capture, deterministic, … — 9 tiles.
    const summaryTiles = (page) => page.$$eval(".contract-summary > div", (nodes) => nodes.map((node) => ({
      value: Number(node.querySelector("strong")?.textContent),
      label: node.querySelector("span")?.textContent?.trim() ?? "",
    })));
    const splitTiles = (tiles, approvedLabel, derivedLabel) => tiles.length === 9
      && tiles.find((tile) => tile.label === approvedLabel)?.value === 5
      && tiles.find((tile) => tile.label === derivedLabel)?.value === 267;
    const splitDetail = (tiles) => `${tiles.length} tiles: ${tiles.map((tile) => `${tile.value} ${tile.label}`).join(" / ")}`;

    await zh.goto(`${ctx.origin}${ctx.base}contracts/`, { waitUntil: "networkidle2" });
    check("zh-title", (await zh.$eval("h1", (node) => node.textContent?.trim() ?? "")) === "交互契约工作台");
    check("zh-rows", (await zh.$$eval("[data-contract-row]", (nodes) => nodes.length)) === 272);
    const zhTiles = await summaryTiles(zh);
    check("zh-summary", splitTiles(zhTiles, "Prompt v2 · 已签审", "Prompt v2 · 派生待审"), splitDetail(zhTiles));
    await zh.screenshot({ path: join(outDir, "contracts-zh-dark-1440.png"), fullPage: false });

    await zh.select("select[name='category']", "前端部件");
    const componentRows = await zh.$$eval("[data-contract-row]", (nodes) => nodes.filter((node) => !node.hidden).length);
    check("filter-category", componentRows === 75, String(componentRows));
    await zh.select("select[name='category']", "");
    await zh.type("input[name='search']", "slider");
    const sliderRows = await zh.$$eval("[data-contract-row]", (nodes) => nodes.filter((node) => !node.hidden).length);
    check("filter-search", sliderRows > 0 && sliderRows < 256, String(sliderRows));

    await zh.setViewport({ width: 360, height: 740, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await zh.goto(`${ctx.origin}${ctx.base}contracts/`, { waitUntil: "networkidle2" });
    const mobile = await zh.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }));
    check("mobile-no-page-overflow", mobile.scrollWidth <= mobile.innerWidth, JSON.stringify(mobile));
    await zh.screenshot({ path: join(outDir, "contracts-zh-dark-360.png"), fullPage: false });
    await zh.close();

    const en = await browser.newPage();
    await en.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await en.goto(`${ctx.origin}${ctx.base}en/contracts/`, { waitUntil: "networkidle2" });
    check("en-title", (await en.$eval("h1", (node) => node.textContent?.trim() ?? "")) === "Interaction Contract Workbench");
    check("en-rows", (await en.$$eval("[data-contract-row]", (nodes) => nodes.length)) === 272);
    const enTiles = await summaryTiles(en);
    check("en-summary", splitTiles(enTiles, "Prompt v2 · approved", "Prompt v2 · derived, pending review"), splitDetail(enTiles));
    await en.close();

    const noJs = await browser.newPage();
    await noJs.setJavaScriptEnabled(false);
    await noJs.goto(`${ctx.origin}${ctx.base}contracts/`, { waitUntil: "load" });
    check("no-js-rows", (await noJs.$$eval("[data-contract-row]", (nodes) => nodes.length)) === 272);
    await noJs.close();

    check("runtime-errors", errors.length === 0, errors.join(" | "));
    writeFileSync(join(outDir, "summary.json"), `${JSON.stringify({ checks: checks.length, failures, evidence: { contractGate: { contracts: contractGate.contracts, approved: contractGate.approved, derivedPending: contractGate.derivedPending, fieldValues: contractGate.fieldValues, extractedValues: contractGate.extractedValues }, ledger: ledger.metrics, promptChecks: promptReport.checks.length, componentRows, sliderRows, mobile, tiles: { zh: zhTiles, en: enTiles } } }, null, 2)}\n`);
    console.log(`\ncheck-contracts: ${checks.length - failures.length}/${checks.length} checks passed`);
    return { ok: failures.length === 0 };
  },
});

process.exit(await runGates([gate]));
