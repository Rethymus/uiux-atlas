import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
const root = "F:/ZCodeData/UIUX/uiux-atlas";
const outDir = join(root, "out", "visual-fail", "handover");
mkdirSync(outDir, { recursive: true });
function analyze(name, curPath, basePath) {
  const cur = PNG.sync.read(readFileSync(curPath));
  const base = PNG.sync.read(readFileSync(basePath));
  let diff = 0, minX = Infinity, maxX = -1, minY = Infinity, maxY = -1;
  const up = [0, 0, 0], down = [0, 0, 0];
  const rows = new Map();
  for (let y = 0; y < cur.height; y += 1) {
    for (let x = 0; x < cur.width; x += 1) {
      const i = (y * cur.width + x) * 4;
      const ds = [0, 1, 2].map((c) => cur.data[i + c] - base.data[i + c]);
      if (ds.some((d) => d !== 0)) {
        diff += 1;
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        rows.set(y, (rows.get(y) ?? 0) + 1);
        for (let c = 0; c < 3; c += 1) {
          if (ds[c] === 1) up[c] += 1;
          else if (ds[c] === -1) down[c] += 1;
          else if (Math.abs(ds[c]) > 1) console.log(`  ${name} BIG DELTA at (${x},${y}): ${ds[c]}`);
        }
      }
    }
  }
  const density = [...rows.entries()].filter(([, n]) => n > 0);
  const bands = [];
  let start = null, prev = null;
  for (const [y] of density) {
    if (start === null) { start = y; prev = y; continue; }
    if (y > prev + 2) { bands.push([start, prev]); start = y; }
    prev = y;
  }
  if (start !== null) bands.push([start, prev]);
  console.log(`${name}: diff=${diff} bbox x${minX}..${maxX} y${minY}..${maxY}`);
  console.log(`  channel +1: R=${up[0]} G=${up[1]} B=${up[2]}   channel -1: R=${down[0]} G=${down[1]} B=${down[2]}`);
  console.log(`  row bands: ${bands.map(([a, b]) => `${a}-${b}`).join(", ")}`);
}
analyze("entry-glassmorphism-light", join(root, "out/visual-fail/entry-glassmorphism-light-1440.png"), join(root, "docs/screenshots/entry-glassmorphism-light-1440.png"));
analyze("resources-light", join(root, "out/visual-fail/resources-light-1440.png"), join(root, "docs/screenshots/resources-light-1440.png"));
analyze("home-light", join(root, "out/visual-fail/home-light.png"), join(root, "docs/visual-baseline/home-light.png"));
analyze("en-home-light", join(root, "out/visual-fail/en-home-light.png"), join(root, "docs/visual-baseline/en-home-light.png"));
