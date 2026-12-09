// One-off handover analysis: compare out/visual-fail captures vs docs/visual-baseline
// for the two failing light pages. Produces diff stats + side-by-side header crops.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";

const root = "F:/ZCodeData/UIUX/uiux-atlas";
const outDir = join(root, "out", "visual-fail", "handover");
mkdirSync(outDir, { recursive: true });

function analyze(name, curPath, basePath) {
  const cur = PNG.sync.read(readFileSync(curPath));
  const base = PNG.sync.read(readFileSync(basePath));
  console.log(`\n=== ${name} ===`);
  console.log(`current: ${cur.width}x${cur.height}  baseline: ${base.width}x${base.height}`);
  if (cur.width !== base.width || cur.height !== base.height) {
    console.log("DIMENSION MISMATCH");
    return;
  }
  let diff = 0;
  let minX = Infinity, maxX = -1, minY = Infinity, maxY = -1;
  const channelMax = [0, 0, 0, 0];
  const channelCount = [0, 0, 0, 0];
  const deltaHist = new Map(); // |delta| -> count (max over channels per pixel)
  let structurallyDifferent = false; // |delta| >= 8 on any channel
  const rowsWithDiff = new Set();
  for (let y = 0; y < cur.height; y += 1) {
    for (let x = 0; x < cur.width; x += 1) {
      const i = (y * cur.width + x) * 4;
      const ds = [0, 1, 2, 3].map((c) => Math.abs(cur.data[i + c] - base.data[i + c]));
      if (ds.some((d) => d > 0)) {
        diff += 1;
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        rowsWithDiff.add(y);
        let mx = 0;
        for (let c = 0; c < 4; c += 1) {
          if (ds[c] > 0) { channelCount[c] += 1; }
          channelMax[c] = Math.max(channelMax[c], ds[c]);
          mx = Math.max(mx, ds[c]);
        }
        deltaHist.set(mx, (deltaHist.get(mx) ?? 0) + 1);
        if (mx >= 8) structurallyDifferent = true;
      }
    }
  }
  console.log(`diff pixels: ${diff} / ${cur.width * cur.height} = ${((diff / (cur.width * cur.height)) * 100).toFixed(4)}%`);
  console.log(`bbox: x ${minX}..${maxX} (w=${maxX - minX + 1}), y ${minY}..${maxY} (h=${maxY - minY + 1})`);
  console.log(`channel max |delta|: R=${channelMax[0]} G=${channelMax[1]} B=${channelMax[2]} A=${channelMax[3]}`);
  console.log(`channel counts(>0): R=${channelCount[0]} G=${channelCount[1]} B=${channelCount[2]} A=${channelCount[3]}`);
  console.log(`per-pixel max |delta| histogram:`, [...deltaHist.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}:${v}`).join("  "));
  console.log(`structural (|delta|>=8): ${structurallyDifferent}`);
  // row clusters
  const rows = [...rowsWithDiff].sort((a, b) => a - b);
  const clusters = [];
  let start = rows[0], prev = rows[0];
  for (const r of rows.slice(1)) {
    if (r > prev + 1) { clusters.push([start, prev]); start = r; }
    prev = r;
  }
  clusters.push([start, prev]);
  console.log(`row clusters: ${clusters.map(([a, b]) => `${a}-${b}`).join(", ")}`);
  // column extent per cluster band (rough)
  // side-by-side crop: header band 0..(maxY+16) full width; stack current above baseline
  const bandTop = 0;
  const bandBottom = Math.min(cur.height, maxY + 16);
  const bandH = bandBottom - bandTop;
  const combo = new PNG({ width: cur.width, height: bandH * 2 + 4 });
  PNG.bitblt(cur, combo, 0, bandTop, cur.width, bandH, 0, 0);
  PNG.bitblt(base, combo, 0, bandTop, cur.width, bandH, 0, bandH + 4);
  // red separator line
  for (let x = 0; x < cur.width; x += 1) {
    for (const yy of [bandH, bandH + 1, bandH + 2, bandH + 3]) {
      const i = (yy * cur.width + x) * 4;
      combo.data[i] = 255; combo.data[i + 1] = 0; combo.data[i + 2] = 0; combo.data[i + 3] = 255;
    }
  }
  const comboPath = join(outDir, `${name}-side-by-side.png`);
  writeFileSync(comboPath, PNG.sync.write(combo));
  console.log(`wrote ${comboPath} (top=current, bottom=baseline, band y ${bandTop}..${bandBottom})`);
  return { diff, minX, maxX, minY, maxY, structurallyDifferent, clusters };
}

const results = {};
results["home-light"] = analyze("home-light-1440", join(root, "out/visual-fail/home-light.png"), join(root, "docs/visual-baseline/home-light.png"));
results["en-home-light"] = analyze("en-home-light", join(root, "out/visual-fail/en-home-light.png"), join(root, "docs/visual-baseline/en-home-light.png"));
console.log("\nJSON:", JSON.stringify(results));
