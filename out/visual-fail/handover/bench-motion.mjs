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
const viewport = { width: 1440, height: 900, deviceScaleFactor: 1 };
const { browser, profileDir, browserWSEndpoint } = await launchEdge(edge);
try {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "light"));
  await page.goto(`${origin}${base}?paletteRec=1`, { waitUntil: "networkidle2" });
  await page.waitForFunction(() => window.__ATLAS_BENCH__?.__READY === true);
  await page.evaluate(() => window.__ATLAS_BENCH__.__render(100));
  await page.waitForFunction(() => window.__ATLAS_BENCH__.__TRACE.at(-1)?.step === 100);
  await sleep(400);
  const a = PNG.sync.read(await page.screenshot({ animations: "disabled" }));
  await sleep(250);
  const b = PNG.sync.read(await page.screenshot({ animations: "disabled" }));
  await sleep(250);
  const c = PNG.sync.read(await page.screenshot({ animations: "disabled" }));
  function diffMask(x, y, label) {
    const out = new PNG({ width: x.width, height: x.height });
    let d = 0, minX = 1e9, maxX = -1, minY = 1e9, maxY = -1;
    for (let yy = 0; yy < x.height; yy++) for (let xx = 0; xx < x.width; xx++) {
      const i = (yy * x.width + xx) * 4;
      const differs = x.data[i]!==y.data[i]||x.data[i+1]!==y.data[i+1]||x.data[i+2]!==y.data[i+2];
      if (differs) { d++; minX=Math.min(minX,xx); maxX=Math.max(maxX,xx); minY=Math.min(minY,yy); maxY=Math.max(maxY,yy); }
      const g = (y.data[i] + y.data[i+1] + y.data[i+2]) / 3;
      out.data[i] = differs ? 255 : g; out.data[i+1] = differs ? 0 : g; out.data[i+2] = differs ? 0 : g; out.data[i+3] = 255;
    }
    writeFileSync(join(outDir, label), PNG.sync.write(out));
    console.log(`${label}: diff=${d} bbox=[${minX},${minY} .. ${maxX},${maxY}]`);
  }
  diffMask(a, b, "motion-ab.png");
  diffMask(b, c, "motion-bc.png");
  diffMask(a, c, "motion-ac.png");
  // also step trace + clock diagnostics
  const diag = await page.evaluate(() => ({
    traceLen: window.__ATLAS_BENCH__.__TRACE.length,
    lastStep: window.__ATLAS_BENCH__.__TRACE.at(-1)?.step,
    anims: document.getAnimations({ subtree: true }).length,
  }));
  console.log("diag:", JSON.stringify(diag));
  await page.close();
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
