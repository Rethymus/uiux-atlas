import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
const base = PNG.sync.read(readFileSync(join(root, "docs/visual-baseline/specimen-bench/compare-light-1440.png")));
const cur = PNG.sync.read(readFileSync(join(root, "out/visual-fail/handover/bench-light-4.png")));
function stack(name, x, y, w, h, scale) {
  const out = new PNG({ width: w * scale, height: (h * 3 + 8) * scale });
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    const put = (src, ox, oy) => {
      const i = ((y + yy) * src.width + (x + xx)) * 4;
      for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) {
        const o = (((oy + yy) * scale + sy) * w * scale + (ox + xx) * scale + sx) * 4;
        out.data[o] = src.data[i]; out.data[o+1] = src.data[i+1]; out.data[o+2] = src.data[i+2]; out.data[o+3] = 255;
      }
    };
    put(cur, 0, 0); put(base, 0, h + 4); put(cur, 0, 2 * h + 8); // failing, baseline, failing again (2 rows enough)
  }
  for (let xx = 0; xx < w * scale; xx++) for (const yy of [h, h + 1, 2 * h + 6, 2 * h + 7]) {
    const o = (yy * w * scale + xx) * 4; out.data[o] = 255; out.data[o+1] = 0; out.data[o+2] = 0; out.data[o+3] = 255;
  }
  writeFileSync(join(root, "out/visual-fail/handover", name), PNG.sync.write(out));
}
stack("crop-buttons-zoom.png", 18, 619, 280, 100, 2);
stack("crop-sharedlabel-zoom.png", 14, 172, 130, 26, 4);
console.log("done");
