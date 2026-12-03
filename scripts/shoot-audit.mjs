// 评审清单批量确定性截图(shoot-audit)——对「从未做过像素评审的页面」按清单
// 逐项重拍,产物供人工/agent 视觉评审(与 audit/ audit-r2/ … audit-r4/ 同族)。
// 用法:
//   node scripts/shoot-audit.mjs <输出目录> <清单json>
// 清单为 JSON 数组,每项:{ "name": "...-dark-1440", "rel": "recipes/index.html",
//                           "theme": "dark", "width": 1440, "height": 900,
//                           "scrollY": 1884 }   ← scrollY 可选
// scrollY(非负整数 px):「先滚动到指定文档纵向位再截」,给首屏视口外的页底区域取证
//   (条目页「下一步学什么」面板、配方/路径页尾互链面板);不写 = 不滚动(首屏)。
//   取值口径:面板文档顶 − 吸顶页头高 − 24px 留白;超出可滚动范围时落到页底。
//   页面上方内容增减后面板文档位会漂移,评审时若截图没框到面板,重测该值即可
//   (脚本不判定取景,只保证同一值每次落在同一文档位)。
// 行为:逐项按共享确定性配方(scripts/lib/shot.mjs,与 check-visual 同源)截图,
// 落 <输出目录>/<name>.png;结束后核对「实落 PNG 张数 == 清单条数」,不等则 exit 1
// (漏拍/重名/多余文件都算不等,绝不交出张数对不上的评审产物)。
// 参数用法错误 exit 2;清单文件缺失/非数组/字段缺失 exit 2;截图阶段失败 exit 1。
// 不写清单以外的任何文件;输出目录不存在时递归创建。
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  NO_BROWSER_GUIDANCE,
  capturePage,
  closeEdge,
  findEdgeExecutable,
  launchEdge,
  readConfigBase,
  sha256,
  startStaticServer,
} from "./lib/shot.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const dist = join(root, "dist");
const BASE = readConfigBase(root);

function usage() {
  console.error("用法:node scripts/shoot-audit.mjs <输出目录> <清单json>(清单为 [{name, rel, theme, width, height, scrollY?}] 数组;scrollY 可选,非负整数 px)");
}

// ── 参数与清单校验 ──
const [outArg, manifestArg] = process.argv.slice(2);
if (!outArg || !manifestArg) {
  usage();
  process.exit(2);
}
const outDir = isAbsolute(outArg) ? outArg : resolve(process.cwd(), outArg);
const manifestPath = isAbsolute(manifestArg) ? manifestArg : resolve(process.cwd(), manifestArg);

let manifest;
try {
  manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
} catch (err) {
  console.error(`shoot-audit:FAIL — 清单读取/解析失败(${manifestPath}):${err?.message ?? err}`);
  process.exit(2);
}
if (!Array.isArray(manifest) || manifest.length === 0) {
  console.error(`shoot-audit:FAIL — 清单须为非空 JSON 数组(${manifestPath})`);
  process.exit(2);
}
const seen = new Set();
for (const [i, item] of manifest.entries()) {
  const bad = (why) => {
    console.error(`shoot-audit:FAIL — 清单第 ${i + 1} 项非法:${why}(${JSON.stringify(item)})`);
    process.exit(2);
  };
  if (!item || typeof item !== "object") bad("非对象");
  for (const k of ["name", "rel", "theme", "width", "height"]) if (typeof item[k] !== "string" && typeof item[k] !== "number") bad(`缺字段或类型不对:${k}`);
  if (!/^(dark|light)$/.test(item.theme)) bad(`theme 须为 dark|light,收到:${item.theme}`);
  if (!Number.isInteger(item.width) || item.width <= 0 || !Number.isInteger(item.height) || item.height <= 0) bad("width/height 须为正整数");
  // scrollY 可选:写了就必须是非负整数(px);不写 = 首屏不滚动
  if (item.scrollY !== undefined && (!Number.isInteger(item.scrollY) || item.scrollY < 0)) {
    bad(`scrollY 可选,写了须为非负整数(px),收到:${JSON.stringify(item.scrollY)}`);
  }
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(item.name)) bad(`name 须为文件名安全串,收到:${item.name}`);
  if (seen.has(item.name)) bad(`name 重复:${item.name}(重名会互相覆盖,张数必然对不上)`);
  seen.add(item.name);
}
if (!existsSync(dist)) {
  console.error(`shoot-audit:FAIL — dist missing: ${dist} — run "pnpm run build" first`);
  process.exit(1);
}
for (const item of manifest) {
  const target = join(dist, item.rel);
  if (!existsSync(target)) {
    console.error(`shoot-audit:FAIL — 清单引用的页面在 dist 缺失:${item.rel}(item ${item.name})— 先 pnpm run build`);
    process.exit(1);
  }
}

// ── 浏览器与伺服(共享基建;评审是显式产出动作,无 ATLAS_ALLOW_NO_BROWSER 放行)──
const edge = findEdgeExecutable();
if (!edge) {
  console.error("shoot-audit:FAIL — 未探测到 Microsoft Edge\n" + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

let serverHandle;
try {
  serverHandle = await startStaticServer(dist, BASE);
} catch (err) {
  console.error(`shoot-audit:FAIL — 本地静态服务器启动失败:${err?.message ?? err}`);
  process.exit(1);
}
const { server, port } = serverHandle;
const origin = `http://127.0.0.1:${port}`;

let browser;
let profileDir;
let debugPort;
let browserWSEndpoint;
try {
  ({ browser, profileDir, browserWSEndpoint } = await launchEdge(edge));
  debugPort = new URL(browserWSEndpoint).port;
} catch (err) {
  server.close();
  console.error(`shoot-audit:FAIL — Edge 启动失败:${err?.message ?? err}\n` + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

console.log(`shoot-audit:Edge = ${edge}`);
console.log(`shoot-audit:dist 静态伺服 ${origin}${BASE}(清单 ${manifest.length} 项 → ${outDir})`);
mkdirSync(outDir, { recursive: true });

try {
  for (const [i, item] of manifest.entries()) {
    const { png, url, ms, scrollY } = await capturePage(browser, origin, BASE, item);
    const p = join(outDir, `${item.name}.png`);
    writeFileSync(p, png);
    // 带 scrollY 的项把实际落点一并打出:被浏览器钳到页底时实际值 < 清单值,评审一眼可见
    const at = item.scrollY !== undefined ? ` @scrollY=${scrollY}` : "";
    console.log(`  [shot ${i + 1}/${manifest.length}] ${item.name} ← ${url}${at} (${png.length}B, ${ms}ms, ${sha256(png).slice(0, 8)})`);
  }
} catch (err) {
  await closeEdge(browser, profileDir, debugPort);
  server.close();
  console.error(`shoot-audit:FAIL — 截图阶段失败:${err?.message ?? err}`);
  process.exit(1);
}
await closeEdge(browser, profileDir, debugPort);
server.close();

// ── 张数核对:实落 PNG 必须恰好等于清单条数(漏拍/重名/多余文件都判失败)──
const actualPngs = readdirSync(outDir).filter((f) => f.toLowerCase().endsWith(".png")).sort();
const expectedNames = manifest.map((item) => `${item.name}.png`).sort();
const missing = expectedNames.filter((n) => !actualPngs.includes(n));
const extra = actualPngs.filter((n) => !expectedNames.includes(n));
if (actualPngs.length !== manifest.length || missing.length > 0 || extra.length > 0) {
  console.error(
    `shoot-audit:FAIL — 张数核对不通过:清单 ${manifest.length} 项,实落 ${actualPngs.length} 张` +
      (missing.length ? `;缺失:${missing.join(", ")}` : "") +
      (extra.length ? `;多余:${extra.join(", ")}` : ""),
  );
  process.exit(1);
}
console.log(`shoot-audit:PASS — ${manifest.length} 项全部落盘且张数一致(${outDir})`);
process.exit(0);
