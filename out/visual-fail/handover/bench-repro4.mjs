// Loop until failing state; then on the SAME page: (a) plain re-shot, (b) jitter + settle + shot.
// Compare both to baseline to test the raster-phase hypothesis.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
import { launchEdge, closeEdge, startStaticServer, readConfigBase } from "../../../scripts/lib/shot.mjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
const outDir = join(root, "out", "visual-fail", "handover");
const base = readConfigBase(root);
const { server, port } = await startStaticServer(join(root, "dist"), base);
const origin = `http://127.0.0.1:${port}`;
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const settle = async (page) => {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const finite = document.getAnimations({ subtree: true }).filter((animation) => {
      const timing = animation.effect?.getComputedTiming();
      return timing && timing.iterations !== Infinity && Number.isFinite(timing.endTime);
    });
    await Promise.all(finite.map((animation) => animation.finished.catch(() => undefined)));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  await sleep(120);
};
const viewport = { width: 1440, height: 900, deviceScaleFactor: 1 };
const shotShell = async (page) => {
  const node = await page.$(".cmdk-dialog-shell");
  const box = await node.boundingBox();
  const x = Math.max(0, Math.floor(box.x));
  const y = Math.max(0, Math.floor(box.y));
  return page.screenshot({ clip: { x, y, width: Math.min(Math.ceil(box.width), 1440 - x), height: Math.min(Math.ceil(box.height), 900 - y) }, animations: "disabled" });
};
const { browser, profileDir, browserWSEndpoint } = await launchEdge(edge);
const baseline = PNG.sync.read(readFileSync(join(root, "docs/visual-baseline/specimen-bench/compare-light-1440.png")));
function diffCount(buf) {
  const cur = PNG.sync.read(buf);
  let d = 0;
  for (let i = 0; i < baseline.data.length; i += 4) if (baseline.data[i]!==cur.data[i]||baseline.data[i+1]!==cur.data[i+1]||baseline.data[i+2]!==cur.data[i+2]) d++;
  return d;
}
try {
  let page;
  let first;
  for (let i = 1; i <= 10; i += 1) {
    page = await browser.newPage();
    await page.setViewport(viewport);
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "light"));
    await page.goto(`${origin}${base}?paletteRec=1`, { waitUntil: "networkidle2" });
    await page.waitForFunction(() => window.__ATLAS_BENCH__?.__READY === true);
    await page.evaluate(() => window.__ATLAS_BENCH__.__render(100));
    await page.waitForFunction(() => window.__ATLAS_BENCH__.__TRACE.at(-1)?.step === 100);
    await settle(page);
    first = await shotShell(page);
    const d = diffCount(first);
    console.log(`load ${i}: first-shot diff=${d}`);
    if (d > 0) break;
    await page.close();
  }
  writeFileSync(join(outDir, "bench4-failing.png"), first);
  // (a) plain re-shot on the SAME page
  const reshoot1 = await shotShell(page);
  console.log(`re-shot (no jitter) diff=${diffCount(reshoot1)}`);
  writeFileSync(join(outDir, "bench4-reshoot.png"), reshoot1);
  await sleep(400);
  const reshoot2 = await shotShell(page);
  console.log(`re-shot after 400ms diff=${diffCount(reshoot2)}`);
  // (b) viewport jitter ±1 round-trip + settle, then shot
  await page.setViewport({ ...viewport, height: viewport.height + 1 });
  await page.setViewport({ ...viewport });
  await settle(page);
  const jitter = await shotShell(page);
  const dj = diffCount(jitter);
  console.log(`jitter re-shot diff=${dj}`);
  writeFileSync(join(outDir, "bench4-jitter.png"), jitter);
  // (c) another fresh load with jitter in the flow
  let dj2 = -1;
  for (let i = 1; i <= 8; i += 1) {
    const p2 = await browser.newPage();
    await p2.setViewport(viewport);
    await p2.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await p2.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "light"));
    await p2.goto(`${origin}${base}?paletteRec=1`, { waitUntil: "networkidle2" });
    await p2.waitForFunction(() => window.__ATLAS_BENCH__?.__READY === true);
    await p2.evaluate(() => window.__ATLAS_BENCH__.__render(100));
    await p2.waitForFunction(() => window.__ATLAS_BENCH__.__TRACE.at(-1)?.step === 100);
    await p2.setViewport({ ...viewport, height: viewport.height + 1 });
    await p2.setViewport({ ...viewport });
    await settle(p2);
    const png = await shotShell(p2);
    const dd = diffCount(png);
    console.log(`load-with-jitter ${i}: diff=${dd}`);
    if (dd > 0) { writeFileSync(join(outDir, "bench4-jitterload-fail.png"), png); dj2 = dd; }
    await p2.close();
    if (dd > 0) break;
  }
  console.log(`jitter-in-flow failing loads encountered: ${dj2 < 0 ? "none in 8 loads" : dj2}`);
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
