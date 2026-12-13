// lib-fakedemo.mjs — 构造「假 demo 条目页」夹具(违反输入),供 probe-INV-55 / probe-INV-68
// 通过 check-demos 的 --dist/--out/--baseline 旗标喂给门禁本体;不改动真树任何文件。
// 页面模拟 astro 岛屿水合信号(astro-island 移除 ssr 属性 + .demo-stage 挂载),
// 自带 .param-panel 滑杆与 :focus-visible 焦点环,使断言 ①②③④⑥ 成立;
// 违例全部注入在 ⑤ 的舞台行为上。
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PAGE = (variant) => {
  const headExtra =
    variant === "unstable"
      ? `<style>/* 违例注入:舞台挂 infinite animation —— 改值前舞台永远静止不下来 */
@keyframes probe-pulse { 0%,49.9% { background: #2a3f5f; } 50%,100% { background: #f5d76e; } }
.demo-stage { animation: probe-pulse 1s steps(1) infinite; }</style>`
      : "";
  const variantBody =
    variant === "skew"
      ? `/* 违例注入:页面时钟人为拨快 5s —— 触发门禁的「环境时钟跳变」测量作废(harness-error) */
var _now = performance.now.bind(performance);
performance.now = function () { return _now() + 5000; };`
      : "";
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>INV-55 假 demo(探针夹具)</title>
<script>
customElements.define("astro-island", class extends HTMLElement {
  connectedCallback() {
    if (this.__probeHydrated) return;
    this.__probeHydrated = true;
    this.setAttribute("ssr", "");
    setTimeout(() => this.removeAttribute("ssr"), 120);
  }
});
</script>
${headExtra}
<style>
:root { color-scheme: dark; }
body { margin: 0; background: #101014; color: #e8e8ee; font: 14px/1.4 system-ui, sans-serif; display: flex; gap: 24px; padding: 24px; box-sizing: border-box; }
.demo-stage-wrap { flex: 0 0 auto; }
.demo-stage { width: 600px; height: 360px; border-radius: 12px; background: #2a3f5f; }
.param-panel { width: 340px; padding: 16px; border: 1px solid #333; border-radius: 8px; }
input[type="range"] { width: 300px; }
input[type="range"]:focus-visible { outline: 4px solid #ff2d2d; outline-offset: 3px; }
</style>
</head>
<body>
<div class="demo-stage-wrap">
  <astro-island component-url="/fake-DemoHost.js">
    <div class="demo-stage" id="stage"></div>
  </astro-island>
</div>
<astro-island component-url="/fake-WorkbenchPanel.js">
  <section class="param-panel" aria-label="参数面板">
    <label for="blur">模糊 blur</label>
    <input id="blur" type="range" min="0" max="100" step="1" value="20" aria-label="模糊 blur">
    <output id="out">20px</output>
  </section>
</astro-island>
<script>
(function () {
  var stage = document.getElementById("stage");
  var slider = document.getElementById("blur");
  var out = document.getElementById("out");
  slider.addEventListener("input", function () { out.textContent = slider.value + "px"; });
${variantBody}
})();
</script>
</body>
</html>
`;
};

/** 建一个假 dist:dist/styles/glassmorphism/index.html = 指定变体的假 demo 页(重复调用 = 换变体) */
export function buildFakeDist(root, variant) {
  const dist = join(root, "fakedist");
  mkdirSync(join(dist, "styles", "glassmorphism"), { recursive: true });
  writeFileSync(join(dist, "styles", "glassmorphism", "index.html"), PAGE(variant));
  return dist;
}
