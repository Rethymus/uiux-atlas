// V21|白板·全条目上板体检(测量脚本,不入 check:all 链)。
// 用法:node scripts/measure/studio-entries.mjs [--width 1440] [--only a,b,c]
//   需要 dist 已构建(pnpm run build);跑的期间不要重建 dist。
// 做什么:打开 /studio/,把 274 个条目逐个加到画布上(单节点、默认参数),每个记:
//   · w / h:节点几何(应为 432×318:顶条 32 + 舞台 560×430/842,全条目同值)
//   · native:节点内 demo 舞台是否按条目页原尺寸 842×560 布局(再整体等比缩放)
//   · errors:该条目上板期间的控制台错误 / 未捕获异常(条数 + 首条)
//   · still:默认态 700ms 两帧截图是否逐字节一致(false = 默认态有常驻动画)
//   · missing:条目没有 demo
// 产出:out/design-study/v21/studio-entries.json(逐条目 + 汇总)。
// 这是「274 个 Demo 不改一行即可上板」这句结论的证据来源;demo 批量改动后复跑。
import { mkdirSync, writeFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { startStaticServer, launchEdge, findEdgeExecutable } from "../lib/shot.mjs";
import { STAGE, stageNodeHeight } from "../../src/lib/board.mjs";

const args = process.argv.slice(2);
const arg = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const width = Number(arg("width", "1440"));
const only = arg("only", "");
const outPath = join(root, "out", "design-study", "v21", "studio-entries.json");
const dist = join(root, "dist");
if (!existsSync(join(dist, "studio", "index.html"))) {
  console.error("dist/studio missing — run pnpm run build first");
  process.exit(2);
}

const entriesRoot = join(root, "src", "content", "entries");
const allEntries = [];
for (const cat of readdirSync(entriesRoot)) {
  const catDir = join(entriesRoot, cat);
  if (!statSync(catDir).isDirectory()) continue;
  for (const slug of readdirSync(catDir)) {
    if (existsSync(join(catDir, slug, "schema.json"))) allEntries.push(`${cat}/${slug}`);
  }
}
allEntries.sort();
const targets = only ? only.split(",").map((s) => s.trim()).filter(Boolean) : allEntries;

const edgePath = findEdgeExecutable();
if (!edgePath) {
  console.error("edge not found");
  process.exit(1);
}
const { server, port } = await startStaticServer(dist, "/uiux-atlas/");
const { browser } = await launchEdge(edgePath);
const page = await browser.newPage();
await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });

let errorSink = null;
page.on("console", (m) => {
  if (m.type() === "error" && errorSink) errorSink.push(m.text().slice(0, 160));
});
page.on("pageerror", (e) => {
  if (errorSink) errorSink.push(`PAGEERROR ${String(e).slice(0, 160)}`);
});

const results = [];
let exitCode = 0;
try {
  await page.goto(`http://127.0.0.1:${port}/uiux-atlas/studio/`, { waitUntil: "load", timeout: 60000 });
  await page.waitForSelector('.wb-app[data-wb-ready="true"]', { timeout: 30000 });
  await page.waitForSelector(".wb-palette-item", { timeout: 30000 });
  // 清掉模板节点:每轮重新聚焦顶部条再 Delete(节点被删后焦点落回 body,
  // 不重聚焦的话后续按键全部落空——首版脚本就这样卡成死循环)
  for (let guard = 0; guard < 40; guard++) {
    if ((await page.$$(".wb-node")).length === 0) break;
    await page.evaluate(() => document.querySelector(".wb-node-bar")?.focus());
    await page.keyboard.press("Delete");
    await new Promise((r) => setTimeout(r, 60));
  }

  for (const [i, entry] of targets.entries()) {
    const errors = [];
    errorSink = errors;
    const rec = { entry };
    try {
      await page.evaluate((id) => {
        const input = document.getElementById("wb-palette-search");
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        setter.call(input, id);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }, entry);
      await page.waitForSelector(`.wb-palette-item[data-entry="${entry}"]`, { timeout: 5000 });
      await page.click(`.wb-palette-item[data-entry="${entry}"]`);
      await page.waitForFunction(
        () => {
          const n = document.querySelector(".wb-node");
          if (!n) return false;
          if (n.querySelector(".demo-stage")) return true;
          return (n.querySelector(".wb-node-body")?.textContent ?? "").includes("没有演示");
        },
        { timeout: 20000 },
      );
      rec.missing = (await page.evaluate(() => document.querySelector(".wb-node-body")?.textContent ?? "")).includes("没有演示");
      if (!rec.missing) {
        await new Promise((r) => setTimeout(r, 700));
        const m = await page.evaluate(
          ({ sw, sh }) => {
            const n = document.querySelector(".wb-node");
            const stage = n?.querySelector(".demo-stage");
            n?.scrollIntoView({ block: "center", inline: "nearest" });
            return {
              w: Number(n?.dataset.w),
              h: Number(n?.dataset.h),
              // 布局尺寸(不含 transform):demo 舞台在节点里仍是条目页的原尺寸
              stageW: stage?.offsetWidth ?? null,
              stageH: stage?.offsetHeight ?? null,
              native: stage?.offsetWidth === sw && stage?.offsetHeight === sh,
            };
          },
          { sw: STAGE.w, sh: STAGE.h },
        );
        // 截图区域:节点在文档里的位置(节点在可滚动的画布视口里,scrollIntoView 已滚到位)
        const rect = await page.evaluate(() => {
          const r = document.querySelector(".wb-node")?.getBoundingClientRect();
          return r ? { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height } : null;
        });
        let still = null;
        if (rect && rect.height > 0 && rect.height < 4000) {
          const clip = { x: Math.max(0, rect.x), y: Math.max(0, rect.y), width: Math.max(2, rect.width), height: Math.max(2, rect.height) };
          const a = await page.screenshot({ clip, optimizeForSpeed: true });
          await new Promise((r) => setTimeout(r, 700));
          const b = await page.screenshot({ clip, optimizeForSpeed: true });
          still = a.equals(b);
        }
        Object.assign(rec, { ...m, still });
      }
    } catch (e) {
      rec.fail = String(e).slice(0, 160);
    }
    errorSink = null;
    rec.errors = errors.length;
    rec.firstError = errors[0] ?? null;
    results.push(rec);
    // 撤下节点:选中顶部条后 Delete,等节点数归零
    try {
      await page.evaluate(() => document.querySelector(".wb-node-bar")?.focus());
      await page.keyboard.press("Delete");
      await page.waitForFunction(() => document.querySelectorAll(".wb-node").length === 0, { timeout: 5000 });
    } catch (e) {
      rec.fail = `cleanup: ${String(e).slice(0, 120)}`;
      break;
    }
    if ((i + 1) % 10 === 0) console.log(`… ${i + 1}/${targets.length}`);
  }

  const mounted = results.filter((r) => !r.missing && !r.fail);
  const offHeight = mounted.filter((r) => r.h !== stageNodeHeight({ w: r.w }));
  const sum = {
    total: results.length,
    ok: results.filter((r) => !r.missing && !r.fail && r.errors === 0).length,
    missing: results.filter((r) => r.missing).length,
    fail: results.filter((r) => r.fail).length,
    withErrors: results.filter((r) => r.errors > 0).length,
    nativeStage: mounted.filter((r) => r.native).length,
    offHeight: offHeight.length,
    still: results.filter((r) => r.still === true).length,
    animated: results.filter((r) => r.still === false).length,
    viewportWidth: width,
  };
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify({ generatedAt: new Date().toISOString(), viewportWidth: width, summary: sum, entries: results }, null, 1)}\n`);
  console.log(JSON.stringify(sum));
  console.log("ANIMATED", results.filter((r) => r.still === false).map((r) => r.entry).join(" "));
  console.log("ERRORS", results.filter((r) => r.errors > 0 || r.fail).map((r) => `${r.entry}(${r.errors}${r.fail ? " FAIL " + r.fail : ""}${r.firstError ? " " + r.firstError.slice(0, 80) : ""})`).join(" | "));
  console.log("OFFHEIGHT", offHeight.map((r) => `${r.entry}:${r.w}x${r.h}`).join(" "));
} catch (e) {
  console.error("STUDIO_ENTRIES_FAIL", String(e).slice(0, 300));
  exitCode = 1;
} finally {
  await browser.close().catch(() => {});
  try {
    server.close();
  } catch {}
}
process.exit(exitCode);
