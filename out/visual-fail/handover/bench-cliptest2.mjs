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
const { browser, profileDir, browserWSEndpoint } = await launchEdge(edge);
const baseline = PNG.sync.read(readFileSync(join(root, "docs/visual-baseline/specimen-bench/compare-light-1440.png")));
function diffCount(buf) {
  const cur = PNG.sync.read(buf);
  let d = 0;
  for (let i = 0; i < baseline.data.length; i += 4) if (baseline.data[i]!==cur.data[i]||baseline.data[i+1]!==cur.data[i+1]||baseline.data[i+2]!==cur.data[i+2]) d++;
  return d;
}
const shotClip = async (page, opts) => {
  const node = await page.$(".cmdk-dialog-shell");
  const box = await node.boundingBox();
  const x = Math.max(0, Math.floor(box.x));
  const y = Math.max(0, Math.floor(box.y));
  return page.screenshot({ clip: { x, y, width: Math.min(Math.ceil(box.width), 1440 - x), height: Math.min(Math.ceil(box.height), 900 - y) }, ...opts });
};
try {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "light"));
  await page.goto(`${origin}${base}?paletteRec=1`, { waitUntil: "networkidle2" });
  await page.waitForFunction(() => window.__ATLAS_BENCH__?.__READY === true);
  await page.evaluate(() => window.__ATLAS_BENCH__.__render(100));
  await page.waitForFunction(() => window.__ATLAS_BENCH__.__TRACE.at(-1)?.step === 100);
  await settle(page);
  console.log("clip WITH animations:disabled x5:");
  for (let k = 0; k < 5; k += 1) console.log("  ", diffCount(await shotClip(page, { animations: "disabled" })));
  console.log("clip WITHOUT animations option x5:");
  for (let k = 0; k < 5; k += 1) console.log("  ", diffCount(await shotClip(page, {})));
  console.log("clip with captureBeyondViewport:false x5:");
  for (let k = 0; k < 5; k += 1) console.log("  ", diffCount(await shotClip(page, { captureBeyondViewport: false })));
  console.log("clip without animations again x5:");
  for (let k = 0; k < 5; k += 1) console.log("  ", diffCount(await shotClip(page, {})));
  await page.close();
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
