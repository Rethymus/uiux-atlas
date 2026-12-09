import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
const base = PNG.sync.read(readFileSync(join(root, "docs/visual-baseline/specimen-bench/compare-light-1440.png")));
const fail = PNG.sync.read(readFileSync(join(root, "out/visual-fail/handover/bench2-light-4.png")));
const pass = PNG.sync.read(readFileSync(join(root, "out/visual-fail/handover/bench-light-1.png")));
const W = fail.width, H = fail.height;
function diffAt(a, b, dx, dy, x0, x1, y0, y1) {
  let d = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const xs = Math.min(Math.max(x + dx, 0), W - 1), ys = Math.min(Math.max(y + dy, 0), H - 1);
    const i = (y * W + x) * 4, j = (ys * W + xs) * 4;
    if (a.data[i] !== b.data[j] || a.data[i+1] !== b.data[j+1] || a.data[i+2] !== b.data[j+2]) d++;
  }
  return d;
}
const regions = { "shared-row": [0, 980, 170, 210], "card1-preview": [20, 300, 380, 545], "card2-preview": [350, 630, 380, 545], "card3-preview": [660, 970, 380, 545], "card1-links": [20, 300, 615, 720], "whole": [0, 980, 0, 850] };
for (const [name, [x0, x1, y0, y1]] of Object.entries(regions)) {
  const shifts = [[0,0],[0,-1],[0,1],[-1,0],[1,0]];
  const r = shifts.map(([dx,dy]) => `d(${dx},${dy})=${diffAt(fail, base, dx, dy, x0, x1, y0, y1)}`).join(" ");
  const p = diffAt(pass, base, 0, 0, x0, x1, y0, y1);
  console.log(`${name}: FAIL vs BASE ${r}  | PASS vs BASE d(0,0)=${p}`);
}
