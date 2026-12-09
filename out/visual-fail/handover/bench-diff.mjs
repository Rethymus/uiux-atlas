import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
const base = PNG.sync.read(readFileSync(join(root, "docs/visual-baseline/specimen-bench/compare-light-1440.png")));
const cur = PNG.sync.read(readFileSync(join(root, "out/visual-fail/handover/bench-light-4.png")));
const pass = PNG.sync.read(readFileSync(join(root, "out/visual-fail/handover/bench-light-1.png")));
console.log("dims", cur.width, cur.height);
let d = 0, minX = 1e9, maxX = -1, minY = 1e9, maxY = -1;
const up = [0,0,0], down = [0,0,0];
const deltas = new Map();
for (let y = 0; y < cur.height; y++) for (let x = 0; x < cur.width; x++) {
  const i = (y * cur.width + x) * 4;
  const ds = [0,1,2].map(c => cur.data[i+c] - base.data[i+c]);
  if (ds.some(v => v !== 0)) {
    d++; minX = Math.min(minX,x); maxX = Math.max(maxX,x); minY = Math.min(minY,y); maxY = Math.max(maxY,y);
    for (let c = 0; c < 3; c++) { if (ds[c] > 0) up[c]++; else if (ds[c] < 0) down[c]++; }
    const key = ds.map(v => { const s = v > 0 ? "+" : ""; return s + v; }).join(",");
    deltas.set(key, (deltas.get(key) ?? 0) + 1);
  }
}
console.log("diff", d, "bbox x", minX, "..", maxX, " y", minY, "..", maxY);
console.log("channel up:", up, "down:", down);
console.log("delta combos:", [...deltas.entries()].sort((a,b)=>b[1]-a[1]).slice(0, 12).map(([k,v]) => `${k}: ${v}`).join("  |  "));
// mask image
const out = new PNG({ width: cur.width, height: cur.height });
for (let i = 0; i < cur.data.length; i += 4) {
  const differs = cur.data[i] !== base.data[i] || cur.data[i+1] !== base.data[i+1] || cur.data[i+2] !== base.data[i+2];
  const g = (base.data[i] + base.data[i+1] + base.data[i+2]) / 3;
  out.data[i] = differs ? 255 : g; out.data[i+1] = differs ? 0 : g; out.data[i+2] = differs ? 0 : g; out.data[i+3] = 255;
}
writeFileSync(join(root, "out/visual-fail/handover/mask-bench-light.png"), PNG.sync.write(out));
console.log("mask written");
