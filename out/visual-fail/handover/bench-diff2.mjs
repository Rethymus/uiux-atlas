import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
const base = PNG.sync.read(readFileSync(join(root, "docs/visual-baseline/specimen-bench/compare-light-1440.png")));
const cur = PNG.sync.read(readFileSync(join(root, "out/visual-fail/handover/bench-light-4.png")));
const W = cur.width;
// connected column clusters of diff
const colCount = new Array(W).fill(0);
const rowCount = new Array(cur.height).fill(0);
for (let y = 0; y < cur.height; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 4;
  if (cur.data[i]!==base.data[i]||cur.data[i+1]!==base.data[i+1]||cur.data[i+2]!==base.data[i+2]) { colCount[x]++; rowCount[y]++; }
}
function clusters(arr, min) {
  const out = []; let s = -1;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] >= min && s < 0) s = i;
    if (arr[i] < min && s >= 0) { out.push([s, i - 1]); s = -1; }
  }
  if (s >= 0) out.push([s, arr.length - 1]);
  return out.filter(([a,b]) => b - a > 0);
}
console.log("col clusters:", clusters(colCount, 1).map(([a,b]) => `${a}-${b}(n=${colCount.slice(a,b+1).reduce((s,v)=>s+v,0)})`).join(" "));
console.log("row clusters:", clusters(rowCount, 1).map(([a,b]) => `${a}-${b}(n=${rowCount.slice(a,b+1).reduce((s,v)=>s+v,0)})`).join(" "));
// dump slider track row pixels around fill boundary (y=185)
for (const y of [184, 185, 186]) {
  let s = "y=" + y + " base:";
  for (let x = 590; x <= 700; x += 5) s += ` ${base.data[(y*W+x)*4]},${base.data[(y*W+x)*4+1]},${base.data[(y*W+x)*4+2]}`;
  console.log(s);
  let s2 = "y=" + y + " curr:";
  for (let x = 590; x <= 700; x += 5) s2 += ` ${cur.data[(y*W+x)*4]},${cur.data[(y*W+x)*4+1]},${cur.data[(y*W+x)*4+2]}`;
  console.log(s2);
}
