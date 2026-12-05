// 站点导航指示器、指针 guide 与主题快照冻结门禁。先 build 再运行。
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { closeEdge, findEdgeExecutable, launchEdge, readConfigBase, startStaticServer } from "./lib/shot.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const outDir = join(root, "out", "nav-fx-proof");
mkdirSync(outDir, { recursive: true });
const edge = findEdgeExecutable();
if (!edge) throw new Error("Edge executable not found");
const { server, port } = await startStaticServer(join(root, "dist"), readConfigBase(root));
const origin = `http://127.0.0.1:${port}`;
const base = readConfigBase(root);
const failures = [];
let checks = 0;
const check = (id, ok, detail = "") => {
  checks += 1;
  console.log(`  [${ok ? "PASS" : "FAIL"}] ${id}${detail ? " — " + detail : ""}`);
  if (!ok) failures.push(`${id} ${detail}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  const session = await launchEdge(edge);
  const page = await session.browser.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${origin}${base}styles/`, { waitUntil: "networkidle2" });
  await page.waitForFunction(() => window.__atlasNavFx?.getDiagnostics().ready === true);
  for (const width of [1440, 1200, 360]) {
    await page.setViewport({ width, height: width === 360 ? 740 : 900, deviceScaleFactor: 1 });
    await sleep(120);
    const geometry = await page.evaluate(() => {
      const active = document.querySelector(".site-nav a[aria-current='true']");
      const indicator = document.querySelector("[data-nav-indicator]");
      const a = active.getBoundingClientRect();
      const i = indicator.getBoundingClientRect();
      return { active: { x: a.x, w: a.width }, indicator: { x: i.x, w: i.width }, diag: window.__atlasNavFx.getDiagnostics() };
    });
    check(`nav-geometry-${width}`, Math.abs(geometry.active.x - geometry.indicator.x) <= 1 && Math.abs(geometry.active.w - geometry.indicator.w) <= 1, JSON.stringify(geometry));
  }
  const site = await page.evaluate(() => window.__atlasSiteFx);
  check("single-pointer-stream", site?.pointerMoveListeners === 1, JSON.stringify(site));

  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${origin}${base}`, { waitUntil: "networkidle2" });
  const defaultGuide = await page.evaluate(() => window.__atlasPointerFx.getDiagnostics());
  check("guide-default-off", !defaultGuide.enabled && !defaultGuide.visible, JSON.stringify(defaultGuide));

  await page.goto(`${origin}${base}?guide=1`, { waitUntil: "networkidle2" });
  await page.waitForFunction(() => window.__atlasPointerFx?.getDiagnostics().enabled === true);
  // V17 首页 bento 已提前;旧坐标 600,500 会命中分类链接并导航。
  // 选 hero 右侧留白,保持「指针 guide 不拦截命中」测试的原本语义。
  await page.mouse.move(1100, 300);
  await page.waitForFunction(() => window.__atlasPointerFx.getDiagnostics().visible === true);
  const beforeHit = await page.evaluate(() => document.elementFromPoint(1100, 300)?.tagName);
  await page.mouse.click(1100, 300);
  await sleep(180);
  const guide = await page.evaluate(() => ({ diag: window.__atlasPointerFx.getDiagnostics(), hit: document.elementFromPoint(1100, 300)?.tagName, rings: document.querySelectorAll(".pointer-guide-ring.is-on").length, expression: document.querySelector("[data-guide-expression]").textContent }));
  check("guide-visible-click", guide.diag.visible && guide.diag.expressionCount === 1 && guide.expression.length > 0, JSON.stringify(guide));
  check("guide-no-hit-test", beforeHit === guide.hit, `${beforeHit} → ${guide.hit}`);
  check("guide-one-shot-rings", guide.rings === 2, `rings=${guide.rings}`);

  await page.click("[data-theme-toggle]");
  await page.waitForFunction(() => window.__atlasLiquidFx?.snapshots?.some((s) => s.event === "start"));
  const frozen = await page.evaluate(() => ({ diag: window.__atlasPointerFx.getDiagnostics(), display: getComputedStyle(document.querySelector("[data-pointer-guide]")).display }));
  await page.waitForFunction(() => window.__atlasLiquidFx?.snapshots?.some((s) => s.event === "end"), { timeout: 10000 });
  const thawed = await page.evaluate(() => window.__atlasPointerFx.getDiagnostics());
  check("guide-freeze-thaw", frozen.diag.frozen && frozen.display === "none" && !thawed.frozen, JSON.stringify({ frozen, thawed }));

  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.reload({ waitUntil: "networkidle2" });
  const reduced = await page.evaluate(() => window.__atlasPointerFx.getDiagnostics());
  check("guide-reduced-off", !reduced.enabled && !reduced.visible, JSON.stringify(reduced));

  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
  const coarse = await session.browser.newPage();
  await coarse.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await coarse.goto(`${origin}${base}?guide=1`, { waitUntil: "networkidle2" });
  const coarseGuide = await coarse.evaluate(() => window.__atlasPointerFx.getDiagnostics());
  check("guide-coarse-off", !coarseGuide.enabled && !coarseGuide.visible, JSON.stringify(coarseGuide));
  await coarse.close();

  await page.goto(`${origin}${base}?guide=1&rec`, { waitUntil: "networkidle2" });
  const recGuide = await page.evaluate(() => window.__atlasPointerFx.getDiagnostics());
  check("guide-rec-off", !recGuide.enabled && !recGuide.visible, JSON.stringify(recGuide));

  await page.goto(`${origin}${base}`, { waitUntil: "networkidle2" });
  await page.waitForFunction(() => window.__READY === true);
  await page.evaluate(() => document.querySelector("[data-selection-tab='spring']").click());
  await page.evaluate(() => document.querySelector("[data-selection-pour]").click());
  await page.waitForFunction(() => window.__atlasLiquidFx?.snapshots?.some((s) => s.event === "start"));
  const snapshot = await page.evaluate(() => ({ active: document.documentElement.hasAttribute("data-liquid-snapshot"), fx: window.__atlasLiquidFx.snapshots, origins: window.__atlasLiquidFx.origins }));
  await page.waitForFunction(() => window.__atlasLiquidFx?.snapshots?.some((s) => s.event === "end"), { timeout: 10000 });
  const ended = await page.evaluate(() => ({ active: document.documentElement.hasAttribute("data-liquid-snapshot"), fx: window.__atlasLiquidFx.snapshots, origins: window.__atlasLiquidFx.origins }));
  check("theme-snapshot-pair", snapshot.active && !ended.active && snapshot.fx[0].event === "start" && ended.fx.at(-1).event === "end", JSON.stringify({ snapshot, ended }));
  check("theme-origin", ended.origins.at(-1)?.source === "selection-lab" && ended.origins.at(-1)?.runId === ended.fx[0].runId, JSON.stringify(ended.origins.at(-1)));
  check("runtime-errors", errors.length === 0, errors.join(" | "));

  writeFileSync(join(outDir, "summary.json"), JSON.stringify({ checks, failures, defaultGuide, guide, frozen, thawed, reduced, coarseGuide, recGuide, snapshot, ended }, null, 2));
  await closeEdge(session.browser, session.profileDir, new URL(session.browserWSEndpoint).port);
} finally {
  await new Promise((r) => server.close(r));
}
console.log(`\ncheck-nav-fx: ${checks} checks, ${failures.length} failures`);
if (failures.length) process.exit(1);
