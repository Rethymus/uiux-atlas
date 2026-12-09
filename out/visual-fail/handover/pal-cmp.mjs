import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
function diffStats(aBuf, bBuf, label) {
  const a = PNG.sync.read(aBuf); const b = PNG.sync.read(bBuf);
  let d = 0, minX = 1e9, maxX = -1, minY = 1e9, maxY = -1;
  for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) {
    const i = (y * a.width + x) * 4;
    if (a.data[i]!==b.data[i]||a.data[i+1]!==b.data[i+1]||a.data[i+2]!==b.data[i+2]) { d++; minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y); }
  }
  console.log(`${label}: d=${d} bbox=[${minX},${minY}..${maxX},${maxY}]`);
}
const dir = join(root, "out/visual-fail/handover");
const base0 = readFileSync(join(root, "docs/visual-baseline/specimen-bench/palette-results-dark-1440.png"));
const r3 = readFileSync(join(dir, "pal-gate-run3.png"));
const r4 = readFileSync(join(dir, "pal-gate-run4.png"));
const mine = readFileSync(join(dir, "pal2-1.png"));
diffStats(r3, base0, "gate-run3 vs baseline");
diffStats(r4, base0, "gate-run4 vs baseline");
diffStats(r3, r4, "gate-run3 vs run4");
diffStats(mine, base0, "myrepro vs baseline");
diffStats(mine, r3, "myrepro vs gate-run3");
