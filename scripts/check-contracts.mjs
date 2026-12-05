import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { closeEdge, findEdgeExecutable, launchEdge, readConfigBase, startStaticServer } from "./lib/shot.mjs";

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

const ledger = readJson("out/v18-debt-ledger.json");
check("ledger-entries", ledger.metrics.entries === 247, String(ledger.metrics.entries));
check("ledger-v2", ledger.metrics.promptV2Entries === 247, String(ledger.metrics.promptV2Entries));
check("ledger-interaction", ledger.metrics.interactionContracts === 247, String(ledger.metrics.interactionContracts));
check("ledger-capture", ledger.metrics.captureManifests === 247, String(ledger.metrics.captureManifests));
check("ledger-evidence", ledger.metrics.promptEvidenceEntries === 247, String(ledger.metrics.promptEvidenceEntries));
check("ledger-notices", ledger.metrics.notices === 0, String(ledger.metrics.notices));
check("ledger-deterministic", ledger.metrics.deterministicCaptures === 2, String(ledger.metrics.deterministicCaptures));

const promptReport = readJson("out/prompt-test/v2-report.json");
check("prompt-parity-report", promptReport.failures.length === 0 && promptReport.checks.length >= 6000, `${promptReport.checks.length} checks`);
check("prompt-parity-roster", promptReport.v2Ids.length === 247, String(promptReport.v2Ids.length));

const palette = readJson("dist/registry/palette.json");
check("palette-contracts-destination", palette.destinations.some((item) => item.slug === "contracts" && item.route === "contracts/"));
check("contracts-zh-html", existsSync(join(root, "dist", "contracts", "index.html")));
check("contracts-en-html", existsSync(join(root, "dist", "en", "contracts", "index.html")));
const sitemap = readFileSync(join(root, "dist", "sitemap.xml"), "utf8");
check("sitemap-contracts", sitemap.includes("/uiux-atlas/contracts/") && sitemap.includes("/uiux-atlas/en/contracts/"));

const edge = findEdgeExecutable();
if (!edge) throw new Error("Edge executable not found");
const { server, port } = await startStaticServer(join(root, "dist"), readConfigBase(root));
const origin = `http://127.0.0.1:${port}`;
const base = readConfigBase(root);
let session;
try {
  session = await launchEdge(edge);
  const browser = session.browser;
  const errors = [];

  const zh = await browser.newPage();
  zh.on("pageerror", (error) => errors.push(String(error)));
  await zh.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await zh.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "dark"));
  await zh.goto(`${origin}${base}contracts/`, { waitUntil: "networkidle2" });
  check("zh-title", (await zh.$eval("h1", (node) => node.textContent?.trim() ?? "")) === "交互契约工作台");
  check("zh-rows", (await zh.$$eval("[data-contract-row]", (nodes) => nodes.length)) === 247);
  check("zh-summary", (await zh.$$eval(".contract-summary strong", (nodes) => nodes.map((node) => Number(node.textContent))))[0] === 247);
  await zh.screenshot({ path: join(outDir, "contracts-zh-dark-1440.png"), fullPage: false });

  await zh.select("select[name='category']", "前端部件");
  const componentRows = await zh.$$eval("[data-contract-row]", (nodes) => nodes.filter((node) => !node.hidden).length);
  check("filter-category", componentRows === 54, String(componentRows));
  await zh.select("select[name='category']", "");
  await zh.type("input[name='search']", "slider");
  const sliderRows = await zh.$$eval("[data-contract-row]", (nodes) => nodes.filter((node) => !node.hidden).length);
  check("filter-search", sliderRows > 0 && sliderRows < 247, String(sliderRows));

  await zh.setViewport({ width: 360, height: 740, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await zh.goto(`${origin}${base}contracts/`, { waitUntil: "networkidle2" });
  const mobile = await zh.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }));
  check("mobile-no-page-overflow", mobile.scrollWidth <= mobile.innerWidth, JSON.stringify(mobile));
  await zh.screenshot({ path: join(outDir, "contracts-zh-dark-360.png"), fullPage: false });
  await zh.close();

  const en = await browser.newPage();
  await en.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await en.goto(`${origin}${base}en/contracts/`, { waitUntil: "networkidle2" });
  check("en-title", (await en.$eval("h1", (node) => node.textContent?.trim() ?? "")) === "Interaction Contract Workbench");
  check("en-rows", (await en.$$eval("[data-contract-row]", (nodes) => nodes.length)) === 247);
  await en.close();

  const noJs = await browser.newPage();
  await noJs.setJavaScriptEnabled(false);
  await noJs.goto(`${origin}${base}contracts/`, { waitUntil: "load" });
  check("no-js-rows", (await noJs.$$eval("[data-contract-row]", (nodes) => nodes.length)) === 247);
  await noJs.close();

  check("runtime-errors", errors.length === 0, errors.join(" | "));
  writeFileSync(join(outDir, "summary.json"), `${JSON.stringify({ checks: checks.length, failures, evidence: { ledger: ledger.metrics, promptChecks: promptReport.checks.length, componentRows, sliderRows, mobile } }, null, 2)}\n`);
  await closeEdge(browser, session.profileDir, new URL(session.browserWSEndpoint).port);
} finally {
  await new Promise((resolve) => server.close(resolve));
}
console.log(`\ncheck-contracts: ${checks.length - failures.length}/${checks.length} checks passed`);
if (failures.length) process.exit(1);
