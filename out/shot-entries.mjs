// 一次性验证脚本(SJ 批次复拍):复用 scripts/check-visual.mjs 的确定性配方
// (RM 仿真 + networkidle0 + fonts.ready + 800ms settle + 同款 Edge 启动参数),
// 对本轮被批判的 7 个条目页各拍一张 dark 1440×900,落盘 out/visual-postfix/entries/。
// 仅读 dist、写截图,不参与任何门禁。
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, statSync, mkdtempSync } from "node:fs";
import { createServer } from "node:http";
import { join, dirname, resolve, extname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const dist = join(root, "dist");
const _base = (readFileSync(join(root, "astro.config.mjs"), "utf8").match(/\bbase:\s*["']([^"']+)["']/) ?? [])[1] ?? "/";
const CONFIG_BASE = _base.endsWith("/") ? _base : `${_base}/`;
const OUT = join(scriptDir, "visual-postfix", "entries");

const PAGES = [
  { name: "dark-soft-glow-design", rel: "styles/soft-glow-design/index.html" },
  { name: "dark-gel-candy-design", rel: "styles/gel-candy-design/index.html" },
  { name: "dark-chromatic-edge", rel: "materials/chromatic-edge/index.html" },
  { name: "dark-soft-glow-glass", rel: "materials/soft-glow-glass/index.html" },
  { name: "light-inner-glow-panel", rel: "materials/inner-glow-panel/index.html", theme: "light" },
  { name: "dark-halo-glow-border", rel: "materials/halo-glow-border/index.html" },
  { name: "dark-breathing-glow", rel: "materials/breathing-glow/index.html" },
];

const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".svg": "image/svg+xml", ".txt": "text/plain", ".xml": "application/xml", ".map": "application/json" };
const server = createServer((req, res) => {
  try {
    let p = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
    if (p === "/") p = CONFIG_BASE;
    if (p.startsWith(CONFIG_BASE)) p = p.slice(CONFIG_BASE.length);
    else if (p.startsWith("/")) p = p.slice(1);
    else throw new Error("bad");
    let f = resolve(dist, p);
    if (!f.startsWith(resolve(dist))) throw new Error("traversal");
    if (!existsSync(f) || !statSync(f).isFile()) f = join(f, "index.html");
    if (!existsSync(f)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": MIME[extname(f).toLowerCase()] ?? "application/octet-stream" });
    res.end(readFileSync(f));
  } catch { res.writeHead(400); res.end(); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const port = server.address().port;

const edgePath = process.env.ATLAS_EDGE_PATH ?? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const profileDir = mkdtempSync(join(tmpdir(), "atlas-shot-"));
const child = spawn(edgePath, [
  `--remote-debugging-port=0`, `--user-data-dir=${profileDir}`, "--headless=new",
  "--no-first-run", "--disable-gpu", "--hide-scrollbars", "--disable-background-networking",
  "--disable-component-update", "--disable-partial-raster", "--force-color-profile=srgb",
  "--disable-features=CalculateNativeWinOcclusion",
], { stdio: "ignore", windowsHide: true });
let browser = null;
const wsDeadline = Date.now() + 30_000;
while (Date.now() < wsDeadline) {
  try {
    const [portLine, browserPath] = readFileSync(join(profileDir, "DevToolsActivePort"), "utf8")
      .split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    if (portLine && browserPath) {
      try {
        browser = await puppeteer.connect({ browserWSEndpoint: `ws://127.0.0.1:${portLine}${browserPath}`, defaultViewport: null });
        break;
      } catch { /* handshake not ready */ }
    }
  } catch { /* file not written yet */ }
  await new Promise((r) => setTimeout(r, 150));
}
if (!browser) throw new Error("Edge DevTools endpoint timeout");

for (const { name, rel, theme = "dark" } of PAGES) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument((t) => {
    localStorage.setItem("atlas-theme", t);
  }, theme);
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: theme }, { name: "prefers-reduced-motion", value: "reduce" }]);
  await page.goto(`http://127.0.0.1:${port}${CONFIG_BASE}${rel}`, { waitUntil: "networkidle0", timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 800));
  const probe = await page.evaluate(() => ({
    url: location.href.slice(0, 90),
    sheets: document.styleSheets.length,
    rules: [...document.styleSheets].map((s) => { try { return s.cssRules.length; } catch { return "ERR"; } }),
    skip: document.querySelector(".skip-link") ? getComputedStyle(document.querySelector(".skip-link")).position : "none",
    bodyBg: getComputedStyle(document.body).backgroundColor,
  }));
  console.log(`[probe] ${JSON.stringify(probe)}`);
  const out = join(OUT, `${name}-1440.png`);
  writeFileSync(out, Buffer.from(await page.screenshot({ type: "png" })));
  console.log(`[shot] ${name} → ${out} (${statSync(out).size}B)`);
  await page.close();
}
await browser.close();
child.kill();
server.close();
console.log("done");
