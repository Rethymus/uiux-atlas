import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
function px(png, x, y) { const i = (y * png.width + x) * 4; return [png.data[i], png.data[i+1], png.data[i+2]]; }
function pair(name, curP, baseP, points) {
  const cur = PNG.sync.read(readFileSync(join(root, curP)));
  const base = PNG.sync.read(readFileSync(join(root, baseP)));
  console.log(`-- ${name}`);
  for (const [x, y] of points) {
    console.log(`  (${x},${y}) cur=${px(cur,x,y)} base=${px(base,x,y)}`);
  }
}
pair("home header flat", "out/visual-fail/home-light.png", "docs/visual-baseline/home-light.png", [[900,30],[400,15],[200,45],[1100,50]]);
pair("home below-header wash", "out/visual-fail/home-light.png", "docs/visual-baseline/home-light.png", [[30,70],[30,90],[1430,70],[720,65],[700,85]]);
pair("resources below-header", "out/visual-fail/resources-light-1440.png", "docs/screenshots/resources-light-1440.png", [[30,65],[30,72],[720,66]]);
pair("entry below-header", "out/visual-fail/entry-glassmorphism-light-1440.png", "docs/screenshots/entry-glassmorphism-light-1440.png", [[30,62],[30,68]]);
pair("resources deep bg (no diff expected)", "out/visual-fail/resources-light-1440.png", "docs/screenshots/resources-light-1440.png", [[30,300],[720,400]]);
