import { join } from "node:path";
import { launchEdge, closeEdge, startStaticServer, readConfigBase } from "../../../scripts/lib/shot.mjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
const base = readConfigBase(root);
const { server, port } = await startStaticServer(join(root, "dist"), base);
const origin = `http://127.0.0.1:${port}`;
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const { browser, profileDir, browserWSEndpoint } = await launchEdge(edge);
try {
  const page = await browser.newPage();
  await page.goto(`${origin}${base}`, { waitUntil: "domcontentloaded" });
  const support = await page.evaluate(() => {
    const el = document.createElement("input");
    const probe = (v) => { el.style.caretAnimation = v; return el.style.caretAnimation; };
    return { staticVal: probe("static"), noneVal: probe("none"), autoVal: probe("auto"), cssSupportsStatic: CSS.supports("caret-animation", "static"), cssSupportsNone: CSS.supports("caret-animation", "none") };
  });
  console.log(JSON.stringify(support));
  await page.close();
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
}
