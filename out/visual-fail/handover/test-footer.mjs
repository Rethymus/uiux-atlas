import { readFileSync, writeFileSync, copyFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { launchEdge, capturePage, closeEdge, startStaticServer, readConfigBase, sha256 } from "../../../scripts/lib/shot.mjs";

const root = "F:/ZCodeData/UIUX/uiux-atlas";
const LI = '<li><a href="/uiux-atlas/contracts/">交互契约工作台</a></li>';
const LI_EN = "<li><a href=\"/uiux-atlas/en/contracts/\">Interaction Contract Workbench</a></li>";
for (const rel of ["index.html", "en/index.html"]) {
  const p = join(root, "dist", rel);
  const src = readFileSync(p, "utf8");
  copyFileSync(p, p + ".bak");
  const removed = src.includes(LI) || src.includes(LI_EN);
  writeFileSync(p, src.replace(LI, "").replace(LI_EN, ""));
  console.log(`${rel}: footer li present=${removed}`);
}
const base = readConfigBase(root);
const { server, port } = await startStaticServer(join(root, "dist"), base);
const origin = `http://127.0.0.1:${port}`;
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const { browser, profileDir, browserWSEndpoint } = await launchEdge(edge);
try {
  for (const def of [{ name: "home-light", rel: "index.html", theme: "light" }, { name: "en-home-light", rel: "en/index.html", theme: "light" }]) {
    const { png } = await capturePage(browser, origin, base, def);
    const out = join(root, "out", "visual-fail", "handover", `nofooter-${def.name}.png`);
    writeFileSync(out, png);
    console.log(`${def.name}: ${png.length}B sha=${sha256(png).slice(0, 16)}`);
  }
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
  for (const rel of ["index.html", "en/index.html"]) {
    const p = join(root, "dist", rel);
    copyFileSync(p + ".bak", p);
    unlinkSync(p + ".bak");
  }
  console.log("dist restored");
}
