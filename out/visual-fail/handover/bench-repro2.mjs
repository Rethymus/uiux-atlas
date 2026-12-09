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
  for (let i = 1; i <= 6; i += 1) {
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
      const sheets = [...document.styleSheets].map((s) => {
        try { return (s.ownerNode?.tagName ?? "?") + ":" + ((s.href ?? "inline").split("/").pop() ?? "") + ":rules=" + (() => { try { return s.cssRules.length; } catch { return "ERR"; } })(); } catch { return "?"; }
      });
      const btn = [...document.querySelectorAll(".sp-card button")].find((b) => b.textContent?.includes("打开条目"));
      const label = [...document.querySelectorAll(".sp-card label")].find((l) => l.textContent?.includes("入场时长"));
      const cs = btn ? getComputedStyle(btn) : null;
      const cl = label ? getComputedStyle(label) : null;
      return {
        sheets,
        btnBorder: cs ? cs.borderTopColor + " " + cs.borderTopWidth + " " + cs.borderTopStyle + " | font:" + cs.fontFamily.slice(0, 40) + " " + cs.fontWeight + " " + cs.fontSize : "no-btn",
        labelFont: cl ? cl.fontWeight + " " + cl.fontSize + " " + cl.fontFamily.slice(0, 40) : "no-label",
        styleTags: document.querySelectorAll("style").length,
        linkTags: [...document.querySelectorAll("link[rel=stylesheet]")].map((l) => l.href.split("/").pop()),
      };
    });
    const node = await page.$(".cmdk-dialog-shell");
    const box = await node.boundingBox();
    const x = Math.max(0, Math.floor(box.x));
    const y = Math.max(0, Math.floor(box.y));
    const width = Math.max(1, Math.min(Math.ceil(box.width), 1440 - x));
    const height = Math.max(1, Math.min(Math.ceil(box.height), 900 - y));
    const png = await page.screenshot({ clip: { x, y, width, height }, animations: "disabled" });
    const d = diffCount(png);
    writeFileSync(join(outDir, `bench2-light-${i}.png`), png);
    writeFileSync(join(outDir, `bench2-light-${i}.json`), JSON.stringify({ diff: d, evidence }, null, 2));
    console.log(`iter ${i}: diff=${d} btnBorder=${evidence.btnBorder}`);
    console.log(`   labelFont=${evidence.labelFont}`);
    console.log(`   links=${JSON.stringify(evidence.linkTags)} styles=${evidence.styleTags}`);
    await page.close();
    if (d > 0 && i >= 3) break;
  }
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
