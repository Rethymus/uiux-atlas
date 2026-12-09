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
const text = (page, selector) => page.$eval(selector, (node) => node.textContent?.trim() ?? "");
const search = async (page, query) => {
  await page.$eval(".cmdk-input", (node) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setter?.call(node, "");
    node.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.type(".cmdk-input", query);
  await sleep(120);
};
function diffStats(aBuf, bBuf) {
  const a = PNG.sync.read(aBuf); const b = PNG.sync.read(bBuf);
  let d = 0, minX = 1e9, maxX = -1, minY = 1e9, maxY = -1;
  for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) {
    const i = (y * a.width + x) * 4;
    if (a.data[i]!==b.data[i]||a.data[i+1]!==b.data[i+1]||a.data[i+2]!==b.data[i+2]) { d++; minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y); }
  }
  return { d, bbox: [minX, minY, maxX, maxY] };
}
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("blocked for test")) } });
  });
  await page.goto(`${origin}${base}`, { waitUntil: "networkidle2" });
  await page.click(".site-search");
  await page.waitForSelector("dialog.cmdk-dialog[open]");
  await page.waitForFunction(() => document.activeElement?.matches(".cmdk-input"));
  await page.waitForFunction(() => document.querySelectorAll(".cmdk-opt").length > 0);
  const shots = [];
  for (let i = 1; i <= 6; i += 1) {
    await search(page, "glass");
    await page.keyboard.press("ArrowDown");
    await page.$eval(".cmdk-input", (node) => node.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true, data: "拼" })));
    await page.$eval(".cmdk-input", (node) => node.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, isComposing: true })));
    await page.$eval(".cmdk-input", (node) => node.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "拼" })));
    await search(page, "backdrop");
    await page.waitForSelector("[data-specimen-id='materials/backdrop-filter']");
    const node = await page.$(".cmdk-dialog-shell");
    const box = await node.boundingBox();
    const x = Math.max(0, Math.floor(box.x));
    const y = Math.max(0, Math.floor(box.y));
    const png = await page.screenshot({ clip: { x, y, width: Math.min(Math.ceil(box.width), 1440 - x), height: Math.min(Math.ceil(box.height), 900 - y) }, animations: "disabled", captureBeyondViewport: false });
    writeFileSync(join(outDir, `pal2-${i}.png`), png);
    shots.push(png);
    await sleep(60);
  }
  const base0 = readFileSync(join(root, "docs/visual-baseline/specimen-bench/palette-results-dark-1440.png"));
  for (let i = 0; i < shots.length; i++) {
    const vsNext = i + 1 < shots.length ? diffStats(shots[i], shots[i + 1]) : null;
    const vsBase = diffStats(shots[i], base0);
    console.log(`shot ${i + 1}: vs baseline d=${vsBase.d} bbox=${JSON.stringify(vsBase.bbox)}${vsNext ? `  vs next d=${vsNext.d} bbox=${JSON.stringify(vsNext.bbox)}` : ""}`);
  }
  await page.close();
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
