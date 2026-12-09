import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
function stats(aBuf, bBuf, label) {
  const a = PNG.sync.read(aBuf); const b = PNG.sync.read(bBuf);
  let dAny = 0, dAlphaOnly = 0, dRgbOnly = 0;
  const boxes = { any: [1e9, 1e9, -1, -1], alpha: [1e9, 1e9, -1, -1] };
  const alphaVals = new Set();
  for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) {
    const i = (y * a.width + x) * 4;
    const rgbDiff = a.data[i]!==b.data[i]||a.data[i+1]!==b.data[i+1]||a.data[i+2]!==b.data[i+2];
    const aDiff = a.data[i+3]!==b.data[i+3];
    if (rgbDiff || aDiff) {
      dAny++;
      if (x < boxes.any[0]) boxes.any[0] = x; if (x > boxes.any[2]) boxes.any[2] = x;
      if (y < boxes.any[1]) boxes.any[1] = y; if (y > boxes.any[3]) boxes.any[3] = y;
      if (aDiff && !rgbDiff) {
        dAlphaOnly++;
        alphaVals.add(`${b.data[i+3]}->${a.data[i+3]}`);
        if (x < boxes.alpha[0]) boxes.alpha[0] = x; if (x > boxes.alpha[2]) boxes.alpha[2] = x;
        if (y < boxes.alpha[1]) boxes.alpha[1] = y; if (y > boxes.alpha[3]) boxes.alpha[3] = y;
      } else if (rgbDiff) dRgbOnly++;
    }
  }
  console.log(`${label}: total=${dAny} rgbOnly=${dRgbOnly} alphaOnly=${dAlphaOnly} alphaVals=${[...alphaVals].slice(0,5).join(",")} alphaBox=[${boxes.alpha}]`);
  console.log(`  dims: a=${a.width}x${a.height} b=${b.width}x${b.height}`);
}
const dir = join(root, "out/visual-fail/handover");
const base0 = readFileSync(join(root, "docs/visual-baseline/specimen-bench/palette-results-dark-1440.png"));
const r3 = readFileSync(join(dir, "pal-gate-run3.png"));
const r4 = readFileSync(join(dir, "pal-gate-run4.png"));
stats(r4, base0, "run4 vs baseline");
stats(r3, base0, "run3 vs baseline");
stats(r3, r4, "run3 vs run4");
