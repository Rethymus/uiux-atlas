import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
const base = PNG.sync.read(readFileSync(join(root, "docs/visual-baseline/specimen-bench/compare-light-1440.png")));
const cur = PNG.sync.read(readFileSync(join(root, "out/visual-fail/handover/bench-light-4.png")));
function stack(name, x, y, w, h) {
  const out = new PNG({ width: w, height: h * 3 + 8 });
  PNG.bitblt(cur, out, x, y, w, h, 0, 0);
  PNG.bitblt(base, out, x, y, w, h, 0, h + 4);
  PNG.bitblt(pass0(), out, x, y, w, h, 0, 2 * h + 8);
  for (let xx = 0; xx < w; xx++) for (const yy of [h, h + 1, 2 * h + 6, 2 * h + 7]) {
    const i = (yy * w + xx) * 4; out.data[i] = 255; out.data[i + 1] = 0; out.data[i + 2] = 0; out.data[i + 3] = 255;
  }
  writeFileSync(join(root, "out/visual-fail/handover", name), PNG.sync.write(out));
}
function pass0() { return PNG.sync.read(readFileSync(join(root, "out/visual-fail/handover/bench-light-1.png"))); }
// shared slider row: label area, thumb area, value area
stack("crop-shared-label.png", 0, 165, 320, 45);
stack("crop-shared-thumb.png", 560, 165, 200, 45);
stack("crop-shared-value.png", 860, 165, 120, 45);
// card1 header + value row
stack("crop-card1-value.png", 10, 545, 300, 50);
// card3 slider labels
stack("crop-card3-top.png", 650, 380, 330, 130);
console.log("crops written (top=current-failing, middle=baseline, bottom=passing)");
