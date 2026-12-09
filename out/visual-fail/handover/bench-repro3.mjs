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
  const results = [];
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
    const evidence = await page.evaluate(() => {
      const pick = (el) => {
        if (!el) return null;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return { text: (el.textContent ?? "").trim().slice(0, 12), font: cs.fontFamily, size: cs.fontSize, weight: cs.fontWeight, ls: cs.letterSpacing, color: cs.color, border: cs.borderTopColor + "/" + cs.borderTopWidth, rect: [Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10, Math.round(r.width * 100) / 100, Math.round(r.height * 100) / 100] };
      };
      const sharedLabel = document.querySelector(".sp-shared label");
      const readonlySpan = document.querySelector(".sp-control.is-readonly span");
      const cardLink = document.querySelector(".sp-card-actions a");
      const output = document.querySelector(".sp-shared output");
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const root = document.documentElement;
      const fontsUsed = [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family + "@" + f.weight + ":" + f.status).sort();
      return { reduced, theme: root.getAttribute("data-theme"), sharedLabel: pick(sharedLabel), readonlySpan: pick(readonlySpan), cardLink: pick(cardLink), output: pick(output), fontsUsed };
    });
    const node = await page.$(".cmdk-dialog-shell");
    const box = await node.boundingBox();
    const x = Math.max(0, Math.floor(box.x));
    const y = Math.max(0, Math.floor(box.y));
    const png = await page.screenshot({ clip: { x, y, width: Math.min(Math.ceil(box.width), 1440 - x), height: Math.min(Math.ceil(box.height), 900 - y) }, animations: "disabled" });
    const d = diffCount(png);
    results.push({ i, d, evidence });
    console.log(`iter ${i}: diff=${d} reduced=${evidence.reduced} theme=${evidence.theme}`);
    await page.close();
    if (results.filter((r) => r.d > 0).length >= 1 && i >= 4) break;
  }
  const passing = results.find((r) => r.d === 0);
  const failing = results.find((r) => r.d > 0);
  if (passing && failing) {
    for (const key of ["sharedLabel", "readonlySpan", "cardLink", "output"]) {
      console.log(`\n== ${key} ==`);
      console.log("  PASS:", JSON.stringify(passing.evidence[key]));
      console.log("  FAIL:", JSON.stringify(failing.evidence[key]));
    }
    console.log("\nfonts PASS==FAIL:", JSON.stringify(passing.evidence.fontsUsed) === JSON.stringify(failing.evidence.fontsUsed));
  }
  writeFileSync(join(outDir, "bench3-compare.json"), JSON.stringify(results, null, 2));
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
