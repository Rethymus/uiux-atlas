import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
function mask(name, curP, baseP, maxH) {
  const cur = PNG.sync.read(readFileSync(join(root, curP)));
  const base = PNG.sync.read(readFileSync(join(root, baseP)));
  const out = new PNG({ width: cur.width, height: maxH });
  for (let y = 0; y < maxH; y += 1) {
    for (let x = 0; x < cur.width; x += 1) {
      const i = (y * cur.width + x) * 4;
      const o = i;
      const differs = cur.data[i] !== base.data[i] || cur.data[i+1] !== base.data[i+1] || cur.data[i+2] !== base.data[i+2];
      // gray context from baseline, red where diff
      const g = (base.data[i] + base.data[i+1] + base.data[i+2]) / 3;
      out.data[o] = differs ? 255 : g;
      out.data[o+1] = differs ? 0 : g;
      out.data[o+2] = differs ? 0 : g;
      out.data[o+3] = 255;
    }
  }
  writeFileSync(join(root, "out/visual-fail/handover", name), PNG.sync.write(out));
  console.log("wrote", name);
}
mask("mask-resources-light.png", "out/visual-fail/resources-light-1440.png", "docs/screenshots/resources-light-1440.png", 90);
mask("mask-home-light.png", "out/visual-fail/home-light.png", "docs/visual-baseline/home-light.png", 120);
