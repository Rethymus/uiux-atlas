import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
const base = PNG.sync.read(readFileSync(join(root, "docs/visual-baseline/specimen-bench/compare-light-1440.png")));
const fail = PNG.sync.read(readFileSync(join(root, "out/visual-fail/handover/bench2-light-4.png")));
function zoom(name, sx, sy, w, h, scale) {
  const out = new PNG({ width: w * scale, height: (h * 2 + 2) * scale });
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    for (const [src, ox, oy] of [[fail, 0, 0], [base, 0, h + 2]]) {
      const i = ((sy + yy) * src.width + (sx + xx)) * 4;
      for (let s2 = 0; s2 < scale; s2++) for (let s1 = 0; s1 < scale; s1++) {
        const o = (((oy + yy) * scale + s2) * w * scale + (ox + xx) * scale + s1) * 4;
        out.data[o] = src.data[i]; out.data[o+1] = src.data[i+1]; out.data[o+2] = src.data[i+2]; out.data[o+3] = 255;
      }
    }
  }
  writeFileSync(join(root, "out/visual-fail/handover", name), PNG.sync.write(out));
}
zoom("zoom-card2-button.png", 400, 402, 90, 26, 6);
zoom("zoom-shared-row.png", 14, 170, 200, 26, 5);
console.log("ok");
