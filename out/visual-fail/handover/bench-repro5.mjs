// On a failing-state page: identify elements at diff locations; time-series of re-shots.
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
  // identify elements at known diff locations (clip coords + dialog offset 230,36)
  const ids = await page.evaluate(() => {
    const off = document.querySelector(".cmdk-dialog-shell").getBoundingClientRect();
    const points = [[440, 410], [250, 185], [280, 577], [280, 630], [400, 415], [695, 415], [955, 185]];
    return points.map(([cx, cy]) => {
      const els = document.elementsFromPoint(off.x + cx, off.y + cy).slice(0, 4).map((el) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return `${el.tagName}.${String(el.className).slice(0, 40)} bg=${cs.backgroundColor} rect=[${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)}x${Math.round(r.height)}]`;
      });
      return { point: [cx, cy], els };
    });
  });
  console.log(JSON.stringify(ids, null, 1));
  // time series: 8 re-shots at ~200ms intervals, no interactions
  const series = [];
  for (let k = 0; k < 8; k += 1) {
    const png = await shotShell(page);
    series.push(diffCount(png));
    await sleep(200);
  }
  console.log("time series diffs:", series.join(" → "));
  writeFileSync(join(outDir, "bench5-series.json"), JSON.stringify(series));
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
