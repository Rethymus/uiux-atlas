import { readFileSync, writeFileSync, copyFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { launchEdge, capturePage, closeEdge, startStaticServer, readConfigBase, sha256 } from "../../../scripts/lib/shot.mjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
const LI = '<li><a href="/uiux-atlas/contracts/">交互契约工作台</a></li>';
const targets = ["styles/glassmorphism/index.html", "resources/index.html"];
for (const rel of targets) {
  const p = join(root, "dist", rel);
  const src = readFileSync(p, "utf8");
  copyFileSync(p, p + ".bak");
  writeFileSync(p, src.replace(LI, ""));
  console.log(`${rel}: li removed=${src.includes(LI)}`);
}
const base = readConfigBase(root);
const { server, port } = await startStaticServer(join(root, "dist"), base);
const origin = `http://127.0.0.1:${port}`;
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const { browser, profileDir, browserWSEndpoint } = await launchEdge(edge);
try {
  for (const def of [{ name: "entry-glassmorphism-light-1440", rel: "styles/glassmorphism/index.html", theme: "light" }, { name: "resources-light-1440", rel: "resources/index.html", theme: "light" }]) {
    const { png } = await capturePage(browser, origin, base, def);
    writeFileSync(join(root, "out", "visual-fail", "handover", `nofooter-${def.name}.png`), png);
    console.log(`${def.name}: sha=${sha256(png).slice(0, 16)}`);
  }
} finally {
  await closeEdge(browser, profileDir, new URL(browserWSEndpoint).port);
  await new Promise((r) => server.close(r));
  for (const rel of targets) {
    const p = join(root, "dist", rel);
    copyFileSync(p + ".bak", p);
    unlinkSync(p + ".bak");
  }
  console.log("dist restored");
}
