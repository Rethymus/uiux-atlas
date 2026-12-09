// In a failing state, try layer-rebuild nudges to reach the 0-diff phase deterministically.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
import { launchEdge, closeEdge, startStaticServer, readConfigBase } from "../../../scripts/lib/shot.mjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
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
const shotClip = async (page, opts = {}) => {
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
  const info = await page.evaluate(() => {
    const shell = document.querySelector(".cmdk-dialog-shell");
    const cs = getComputedStyle(shell);
    return { transform: cs.transform, animationName: cs.animationName, animationDuration: cs.animationDuration, animationFillMode: cs.animationFillMode, transition: cs.transitionDuration, willChange: cs.willChange, backdropFilter: cs.backdropFilter };
  });
  console.log("shell styles:", JSON.stringify(info));
  const d0 = diffCount(await shotClip(page));
  console.log("baseline-state first clip:", d0);
  // Nudge A: display none -> block on the shell (layer rebuild)
  await page.evaluate(() => { const s = document.querySelector(".cmdk-dialog-shell"); s.style.display = "none"; void s.offsetHeight; s.style.display = ""; });
  await settle(page);
  console.log("after display toggle:", diffCount(await shotClip(page)));
  // Nudge B: will-change transform toggle
  await page.evaluate(() => { const s = document.querySelector(".cmdk-dialog-shell"); s.style.willChange = "transform"; void s.offsetHeight; s.style.willChange = ""; });
  await settle(page);
  console.log("after willChange toggle:", diffCount(await shotClip(page)));
  // Nudge C: transform translateZ(0) add/remove
  await page.evaluate(() => { const s = document.querySelector(".cmdk-dialog-shell"); s.style.transform = "translateZ(0)"; void s.offsetHeight; s.style.transform = ""; });
  await settle(page);
  console.log("after transformZ toggle:", diffCount(await shotClip(page)));
  // Nudge D: hidden attribute on dialog toggle is too invasive; try offsetHeight on dialog + captureBeyondViewport false
  console.log("captureBeyondViewport:false:", diffCount(await shotClip(page, { captureBeyondViewport: false })));
  console.log("captureBeyondViewport:false again:", diffCount(await shotClip(page, { captureBeyondViewport: false })));
  await page.close();
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
