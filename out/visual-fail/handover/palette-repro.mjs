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
const { browser, profileDir, browserWSEndpoint } = await launchEdge(edge);
function diffCount(buf, ref) {
  const cur = PNG.sync.read(buf);
  let d = 0;
  for (let i = 0; i < ref.data.length; i += 4) if (ref.data[i]!==cur.data[i]||ref.data[i+1]!==cur.data[i+1]||ref.data[i+2]!==cur.data[i+2]) d++;
  return d;
}
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("blocked for test")) } });
  });
  await page.goto(`${origin}${base}`, { waitUntil: "networkidle2" });
  await sleep(500);
  const results = [];
  for (let i = 1; i <= 6; i += 1) {
    await page.click(".site-search");
    await page.waitForSelector("dialog.cmdk-dialog[open]");
    await page.waitForFunction(() => document.activeElement?.matches(".cmdk-input"));
    await page.waitForFunction(() => document.querySelectorAll(".cmdk-opt").length > 0);
    await page.$eval(".cmdk-input", (node) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      setter?.call(node, "");
      node.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await page.type(".cmdk-input", "glass");
    await sleep(120);
    const node = await page.$(".cmdk-dialog-shell");
    const box = await node.boundingBox();
    const x = Math.max(0, Math.floor(box.x));
    const y = Math.max(0, Math.floor(box.y));
    const png = await page.screenshot({ clip: { x, y, width: Math.min(Math.ceil(box.width), 1440 - x), height: Math.min(Math.ceil(box.height), 900 - y) }, animations: "disabled", captureBeyondViewport: false });
    writeFileSync(join(outDir, `palette-${i}.png`), png);
    results.push([i, png]);
    // close dialog
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog.cmdk-dialog")?.open);
    await sleep(150);
  }
  const ref = PNG.sync.read(results[0][1]);
  for (const [i, png] of results) {
    console.log(`shot ${i}: diff vs shot1 = ${diffCount(png, ref)}  vs baseline = ${diffCount(png, PNG.sync.read(readFileSync(join(root, "docs/visual-baseline/specimen-bench/palette-results-dark-1440.png"))))}`);
  }
  await page.close();
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
