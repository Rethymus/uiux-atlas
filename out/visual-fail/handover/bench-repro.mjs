// Reproduce the lightCompare flow of check-specimen-bench.mjs in a loop,
// saving every capture + evidence, comparing to baseline to catch the failing state.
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
const { browser, profileDir, browserWSEndpoint } = await launchEdge(edge);
const baseline = PNG.sync.read(readFileSync(join(root, "docs/visual-baseline/specimen-bench/compare-light-1440.png")));
function diffCount(buf) {
  const cur = PNG.sync.read(buf);
  let d = 0;
  for (let i = 0; i < baseline.data.length; i += 4) if (baseline.data[i]!==cur.data[i]||baseline.data[i+1]!==cur.data[i+1]||baseline.data[i+2]!==cur.data[i+2]) d++;
  return d;
}
try {
  for (let i = 1; i <= 8; i += 1) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "light"));
    await page.goto(`${origin}${base}?paletteRec=1`, { waitUntil: "networkidle2" });
    await page.waitForFunction(() => window.__ATLAS_BENCH__?.__READY === true);
    await page.evaluate(() => window.__ATLAS_BENCH__.__render(100));
    await page.waitForFunction(() => window.__ATLAS_BENCH__.__TRACE.at(-1)?.step === 100);
    await settle(page);
    const evidence = await page.evaluate(() => ({
      fonts: document.fonts.status,
      loaded: [...document.fonts].filter(f => f.status === "loaded").length,
      failed: [...document.fonts].filter(f => f.status === "error").length,
      overlay: (() => { const node = document.querySelector(".sp-overlay-card"); const style = getComputedStyle(node); return { animationName: style.animationName, duration: style.animationDuration, transform: style.transform, opacity: style.opacity }; })(),
      animations: document.getAnimations({ subtree: true }).map((animation) => ({ name: animation.animationName, state: animation.playState })),
    }));
    const node = await page.$(".cmdk-dialog-shell");
    const box = await node.boundingBox();
    const x = Math.max(0, Math.floor(box.x));
    const y = Math.max(0, Math.floor(box.y));
    const width = Math.max(1, Math.min(Math.ceil(box.width), 1440 - x));
    const height = Math.max(1, Math.min(Math.ceil(box.height), 900 - y));
    const png = await page.screenshot({ clip: { x, y, width, height }, animations: "disabled" });
    const d = diffCount(png);
    const total = baseline.width * baseline.height;
    writeFileSync(join(outDir, `bench-light-${i}.png`), png);
    writeFileSync(join(outDir, `bench-light-${i}.json`), JSON.stringify({ diff: d, ratio: (d/total*100).toFixed(6)+"%", box, evidence }, null, 2));
    console.log(`iter ${i}: diff=${d} (${(d/total*100).toFixed(4)}%) box=${JSON.stringify(box)} fonts=${evidence.fonts} loaded=${evidence.loaded} failed=${evidence.failed} anims=${JSON.stringify(evidence.animations)}`);
    await page.close();
    if (d > 0 && i >= 4) break;
  }
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
