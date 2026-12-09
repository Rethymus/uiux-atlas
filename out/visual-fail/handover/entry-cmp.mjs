import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
function stats(aBuf, bBuf, label) {
  const a = PNG.sync.read(aBuf); const b = PNG.sync.read(bBuf);
  let d = 0, minX = 1e9, maxX = -1, minY = 1e9, maxY = -1, maxD = 0;
  for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) {
    const i = (y * a.width + x) * 4;
    const ds = [0,1,2,3].map(c => Math.abs(a.data[i+c] - b.data[i+c]));
    if (ds.some(v => v > 0)) { d++; minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);maxD=Math.max(maxD,...ds); }
  }
  console.log(`${label}: total=${a.width}x${a.height} diff=${d} bbox=[${minX},${minY}..${maxX},${maxY}] maxDelta=${maxD}`);
}
const dir = join(root, "out/visual-fail/handover");
const ref = readFileSync(join(root, "docs/screenshots/entry-glassmorphism-light-1440.png"));
const nofooter = readFileSync(join(dir, "nofooter-entry-glassmorphism-light-1440.png"));
const withfooter = readFileSync(join(root, "out/visual-fail/entry-glassmorphism-light-1440.png"));
stats(nofooter, ref, "nofooter vs readmeRef");
stats(withfooter, ref, "withfooter(today) vs readmeRef");
stats(nofooter, withfooter, "nofooter vs withfooter");
