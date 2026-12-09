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
function diffRegion(buf) {
  const cur = PNG.sync.read(buf);
  const bx = 230, by = 36, w = 980, h = 850;
  let d = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = ((by + y) * cur.width + (bx + x)) * 4;
    const j = (y * baseline.width + x) * 4;
    if (cur.data[i]!==baseline.data[j]||cur.data[i+1]!==baseline.data[j+1]||cur.data[i+2]!==baseline.data[j+2]) d++;
  }
  return d;
}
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
  for (let k = 0; k < 3; k += 1) {
    const full = await page.screenshot({ animations: "disabled" });
    console.log(`round ${k} FULL  (shell region vs baseline): ${diffRegion(full)}`);
    const node = await page.$(".cmdk-dialog-shell");
    const box = await node.boundingBox();
    const clipPng = await page.screenshot({ clip: { x: Math.floor(box.x), y: Math.floor(box.y), width: Math.min(Math.ceil(box.width), 1440 - Math.floor(box.x)), height: Math.min(Math.ceil(box.height), 900 - Math.floor(box.y)) }, animations: "disabled" });
    const cur = PNG.sync.read(clipPng);
    let d = 0;
    for (let i = 0; i < baseline.data.length; i += 4) if (baseline.data[i]!==cur.data[i]||baseline.data[i+1]!==cur.data[i+1]||baseline.data[i+2]!==cur.data[i+2]) d++;
    console.log(`round ${k} CLIP  vs baseline: ${d}`);
  }
  // crop a full screenshot to the shell box and save for byte compare
  const full = await page.screenshot({ animations: "disabled" });
  const fp = PNG.sync.read(full);
  const crop = new PNG({ width: 980, height: 850 });
  PNG.bitblt(fp, crop, 230, 36, 980, 850, 0, 0);
  writeFileSync(join(outDir, "bench-fullcrop.png"), PNG.sync.write(crop));
  let d2 = 0;
  for (let i = 0; i < baseline.data.length; i += 4) if (baseline.data[i]!==crop.data[i]||baseline.data[i+1]!==crop.data[i+1]||baseline.data[i+2]!==crop.data[i+2]) d2++;
  console.log(`full-crop vs baseline: ${d2}`);
  await page.close();
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
