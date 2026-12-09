import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
const base = PNG.sync.read(readFileSync(join(root, "docs/visual-baseline/specimen-bench/compare-light-1440.png")));
const fail = PNG.sync.read(readFileSync(join(root, "out/visual-fail/handover/bench2-light-4.png")));
// zoom on card1 button top border rows: clip coords y 619-630, x 30-120 at 8x
function zoom(name, sx, sy, w, h, scale) {
  const out = new PNG({ width: w * scale, height: (h * 2 + 2) * scale });
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    for (const [src, ox, oy] of [[fail, 0, 0], [base, 0, h + 2]]) {
      const i = ((sy + yy) * src.width + (sx + xx)) * 4;
      for (let sy2 = 0; sy2 < scale; sy2++) for (let sx2 = 0; sx2 < scale; sx2++) {
        const o = (((oy + yy) * scale + sy2) * w * scale + (ox + xx) * scale + sx2) * 4;
        out.data[o] = src.data[i]; out.data[o+1] = src.data[i+1]; out.data[o+2] = src.data[i+2]; out.data[o+3] = 255;
      }
    }
  }
  writeFileSync(join(root, "out/visual-fail/handover", name), PNG.sync.write(out));
}
zoom("zoom-button-border.png", 248, 654, 60, 12, 8);
// also dump exact pixel rows of the border line
for (const src of [fail, base]) console.log(src === fail ? "FAIL" : "BASE", "y=656:", Array.from({length: 12}, (_, k) => src.data[(656 * src.width + 250 + k) * 4]).join(","), " y=657:", Array.from({length: 12}, (_, k) => src.data[(657 * src.width + 250 + k) * 4]).join(","));
