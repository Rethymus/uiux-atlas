import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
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
try {
  const hashes = [];
  let lastCrop;
  for (let run = 1; run <= 3; run += 1) {
    const page = await browser.newPage();
    await page.setViewport(viewport);
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "light"));
    await page.goto(`${origin}${base}?paletteRec=1`, { waitUntil: "networkidle2" });
    await page.waitForFunction(() => window.__ATLAS_BENCH__?.__READY === true);
    await page.evaluate(() => window.__ATLAS_BENCH__.__render(100));
    await page.waitForFunction(() => window.__ATLAS_BENCH__.__TRACE.at(-1)?.step === 100);
    await settle(page);
    const full = PNG.sync.read(await page.screenshot({ animations: "disabled" }));
    const crop = new PNG({ width: 980, height: 850 });
    PNG.bitblt(full, crop, 230, 36, 980, 850, 0, 0);
    const h = createHash("sha256").update(PNG.sync.write(crop)).digest("hex").slice(0, 12);
    hashes.push(h);
    lastCrop = crop;
    // diff stats vs baseline
    let d = 0, minX = 1e9, maxX = -1, minY = 1e9, maxY = -1, maxDelta = 0;
    for (let y = 0; y < 850; y++) for (let x = 0; x < 980; x++) {
      const i = (y * 980 + x) * 4;
      const ds = [0,1,2].map(c => Math.abs(crop.data[i+c] - baseline.data[i+c]));
      if (ds.some(v => v > 0)) {
        d++; minX=Math.min(minX,x); maxX=Math.max(maxX,x); minY=Math.min(minY,y); maxY=Math.max(maxY,y);
        maxDelta = Math.max(maxDelta, ...ds);
      }
    }
    console.log(`run ${run}: cropHash=${h} diff=${d} bbox=[${minX},${minY}..${maxX},${maxY}] maxDelta=${maxDelta}`);
    // also repeat stability within page
    const full2 = await page.screenshot({ animations: "disabled" });
    const crop2 = new PNG({ width: 980, height: 850 });
    PNG.bitblt(PNG.sync.read(full2), crop2, 230, 36, 980, 850, 0, 0);
    let dInner = 0;
    for (let i = 0; i < crop.data.length; i += 4) if (crop.data[i]!==crop2.data[i]||crop.data[i+1]!==crop2.data[i+1]||crop.data[i+2]!==crop2.data[i+2]) dInner++;
    console.log(`  within-page re-shot diff: ${dInner}`);
    await page.close();
  }
  console.log("hashes across 3 sessions:", hashes.join(", "), "=> stable:", hashes.every(h => h === hashes[0]));
  writeFileSync(join(outDir, "bench-fullcrop-stable.png"), PNG.sync.write(lastCrop));
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
