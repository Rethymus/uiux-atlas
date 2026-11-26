# Round 16 报告 — V7 前沿材质域 10 条落地(materials 光感扩展 8 + styles 质感扩展 2)

- 日期:2026-11-26
- 输入三路(本会话实读):`out/design-study/17-frontier-materials.md`(调研首段与 §0–§12 全文)、`out/mapping/b29-frontier.json`(十条映射)、`git diff --stat HEAD`(工作区 6 文件改动:README×2、home 两张视觉基线、verify-dist/verify-entries)。
- 落地动作:新增 10 条条目(`src/content/entries/materials/` 8 个目录 + `styles/` 2 个目录,均为四件套 schema.json/zh.mdx/en.mdx/demo),全集 200 → **210**;`verify-entries.mjs` / `verify-dist.mjs` 期望清单同步扩编;双语 README 计数校准。

---

## 一、17 号研究结论摘要(含候选扩编清单)

**核心结论**:2025-06 WWDC25 发布设计语言 **Liquid Glass**,两周内社区复刻爆发(rdev/liquid-glass-react 创建 2025-06-10、6798★;Kyant0/AndroidLiquidGlass 创建 2025-06-18、4808★,均 GitHub API 核验)。到 2026 年玻璃系材质已分化出一条**清晰度-雾度-发光度**六档光谱:清透磨砂 → 常规磨砂 → 雾面 → 柔光玻璃 → 光晕描边 → 色散边,每档有不同 CSS 参数域(调研 17 §0)。

**官方锚点**(调研 17 附录 A 共 23 条核验清单,全部会话内实抓):Apple HIG Materials(**35% dimming** 为官方唯一给死数值;regular/clear 两变体不应混用;sparingly 原则)、WWDC25 session 219(flexes/energizes、lensing)、SwiftUI `glassEffect`/`Material` 五档厚度;MDN 六页(`backdrop-filter` Baseline 2024-09、`@property` 2024-07、`prefers-reduced-motion` 2020-01、box-shadow inset 叠序「先声明在最上」、conic-gradient、feDisplacementMap)。

**社区锚点**:rdev props 默认值五项(displacementScale 70 / blurAmount 0.0625 / saturation 140 / aberrationIntensity 2 / elasticity 0.15)、hyalite(per-channel 色散、`CSS.supports` 检测会撒谎声明)、CSS-Tricks「Gradient Borders」渐变边框六法、neobrutalism.dev 组件库。

**交付结构**:§1–§8 材质 8 条 + §9–§10 流派 2 条 + §11 十个签名巧思 + §12 候选扩编清单。调研环境限制如实声明:搜索通道(WebSearch/web-reader 配额、DDG/Bing)不可用,Framer 市场/CSS-Tricks Liquid Glass 专题文/CodePen 单件**未能核验**,社区证据由 GitHub REST API 元数据承担。

**候选扩编清单(§12,本轮未入选,下轮可立项)**:
1. **液态金属 liquid metal / chrome blob**——高反差环境映射镜面流体;Codrops 2025-03-13 WebGL 锚点已核验;
2. **极光玻璃 iridescent glass**——hue 随视角漂移的薄膜干涉(§5+§1 组合推广),未见权威综述核验;
3. **烟熏玻璃 smoked glass**——§3 mist 的暗色分支,工程推演;
4. **纸纹 / riso 材质**——噪点/网格/印刷质感;Codrops 2026-10-28 旁证已核验;
5. **折射文字 glass text**——§6 SVG 位移滤镜推广到文本级,未核验先例。

---

## 二、十条条目清单与各自核心配方

十条与映射逐一对应(`out/mapping/b29-frontier.json` entries[],配方值全部取调研 17 对应节,无发明值):

| # | 条目 id | 调研节 | 核心配方要点 |
|---|---|---|---|
| 1 | `materials/soft-glow-glass` | §1 | `backdrop-filter: blur(14px) saturate(1.6) brightness(1.08)` + box-shadow 五层:顶缘镜面 white/.45 → 内渗光 glow 30% 18px → 1px 描边 white/.18 → bloom 40px 4px glow 35% → 落影 black/.25;`::after` 定向顶光 radial(120% 70% at 50% -20%);参数 `--glow-hue/--bleed-strength/--bloom-radius/--edge-light`;bloom α 超 .45 洗白 |
| 2 | `materials/clear-frost` | §2 | blur 4px / saturate 1.8 / fill .08 / 描边 white/.10;亮背景必加 **35% dimming** 层(HIG 官方数值);厚度轴公式 blur=2+8×t、fill=.05+.25×t、sat=1.9−0.6×t;回退填充 .72 |
| 3 | `materials/mist-glass` | §3 | 统一 frost-density 轴,默认 d=0.8:blur=2+38d、fill=.05+.35d、sat=1.9−1.0d、contrast=1−0.15d(=0.88);冷灰白基底 rgb(245 247 250);回退 rgb(241 244 248/.96);「mist」非官方命名已在 origin 如实标注 |
| 4 | `materials/gel-material` | §4 | candy #FF7AA9 + radial 高光 white/.85 at 30% 18% + inset 四层(白高光/底加浓/皮层/糖色环境光)+ `transition .18s cubic-bezier(.34,1.56,.64,1)` + `:active scale(.94,.88)`(1:0.9 档,.8 档滑向塑料);锚点 WWDC219 flexes/energizes + rdev elasticity 0.15 |
| 5 | `materials/halo-glow-border` | §5 | `@property --spin <angle>` + conic 三色色标(255 176 32 / 255 86 168 / 86 128 255)首尾同色 + 双 mask xor/exclude 挖空 1.5px 环 + `::before` drop-shadow 6s 旋转 + `::after` inset -3px blur(10px) opacity .55;reduce 静止 90° |
| 6 | `materials/chromatic-edge` | §6 | 路线 A(仅 Chromium):feTurbulence baseFrequency .008 + feDisplacementMap scale 4 + feOffset ±2 + feBlend screen,`backdrop-filter: url()`;路线 B(全浏览器,落地此路线):双层 inherit + mask 挖空 1.5px + mix-blend screen .35 + hue-rotate ∓28deg saturate(3) translateX ±1.5px;`CSS.supports` 会撒谎不可依赖 |
| 7 | `materials/inner-glow-panel` | §7 | `inset 0 0 24px 2px rgb(120 180 255/.18)` 泛内光 + 上沿 white/.35 + 下沿 black/.30 + 外描边 white/.08;单侧光 `inset 0 18px 24px -12px` α .30;全基线零回退 |
| 8 | `materials/breathing-glow` | §8 | keyframes 0/100%: α .22 blur 10 → 50%: α .55 blur 26 spread 4;3.2s cubic-bezier(.4,0,.6,1);铁律只动 box-shadow 的 alpha/blur;reduce 收敛静态中间帧 18px/2px/.38 |
| 9 | `styles/soft-glow-design` | §9 | 流派级:暗场 #0B0F14 级 + 单一主光色 hue=32° + bloom 40px/α .35 + **玻璃面板 ≤3 层**(HIG sparingly 落地);内容层退回标准磨砂五档 |
| 10 | `styles/gel-candy-design` | §10 | 流派级:hue=340°(#FF7AA9 实测换算)+ 胶囊 999px + squish=1(1:0.9 档)+ 糖果色板(珊瑚粉/薄荷/柠黄,饱和度 80–90%);与 neo-brutalism 对照锚点已核验(neobrutalism.dev),与 maximalism 关系未证实不做断言 |

---

## 三、门禁实测(计数以实跑为准,含 check:visual 基线重建原因)

本次实跑命令:**`npm run check:all`**(全链 12 步:`astro check && astro build && verify-entries && verify-dist && check-theme-contrast && check-perf && check-layout && check-a11y-static && verify-prompt-test && test-mcp-server && verify-registry && check-visual`),2026-11-26 实跑 **EXIT=0**,日志 `out/round16-checkall.log`。分步计数(均为本次实跑输出):

| 门禁 | 实跑结果 |
|---|---|
| `astro check` | 291 files:**0 errors / 0 warnings** / 10 hints(既有已知可接受项) |
| `astro build` | **465 page(s)** built in 86.94s |
| `verify-entries` | `{"expected":210,"found":210,"problems":0}`;components 37/37、icons 12/12、dataviz 12/12、principles 19/19 |
| `verify-dist` | `{"checked":464,"missing":0,"contentFails":0}` |
| `check:contrast` | **12/12** 配对达标(dark 最高 16.45:1,light 最低 4.81:1) |
| `check:perf` | 6 关键页 / **36 项断言 / 0 失败** |
| `check:layout` | **49/49** 项布局不变量达标 |
| `check:a11y` | 审计 **465 页,0 违规**;图标钮具名 1164/1164、恰一 h1 465/465、html lang 465/465 |
| `verify-prompt-test` | `{"passed":7,"total":7}`(复刻代理 7/7 关键参数命中) |
| `test:mcp` | PASS(**12/12** assertions,协议 2025-03-26) |
| `verify:registry` | `{"expected":37,"items":37,"problems":0}` |
| `check:visual` | 六样页全部 **0/1,296,000 变化像素**(阈值 0.1%)PASS |
| (加测)`check:live --dist` | `{"total":464,"passed":464,"failed":0}`,0.2s |

另:`dist/llms.txt` 本次实测 258 行(含 styles (20) / materials (24) 节)。

**check:visual 基线重建原因(本会话实测量化)**:V7 批 10 条落地使首页可见内容变化——`src/components/HomeView.astro:37` hero 统计 `metas.length` 200→210、`src/components/HomeView.astro:92-94` bento 分类计数(styles 18→20、materials 16→24)。实测:HEAD 旧基线(`git show HEAD:docs/visual-baseline/*.png`)vs 本轮截图(`out/visual-proof-a/`)逐像素 diff:
- `home-dark` **1202/1,296,000 = 0.0927%**、`home-light` **1184/1,296,000 = 0.0914%**,差异 bbox x[104-772] y[382-665](正是 hero 统计 + bento 计数区);
- 其余四张样页(styles-glassmorphism/motion/resources/trends dark)**0 px 差异**,基线不动。

重建合规性:两页旧差值虽低于 0.1% 阈值(不重建也能过),但按门禁纪律「基线必须反映当前真相」主动重建;重建前先做同构建双跑稳定性证明——`out/visual-proof-a/` vs `out/visual-proof-b/` 六页逐字节 **diff = 0**(本会话复测确认),随后 `--update` 仅重建 home-dark/home-light 两张;重建后本次 `check:visual` 六页全部 0 像素差通过。

---

## 四、无法机器验证项(如实)

1. **来源可达性未复测**:V7 十条 `schema.json` `sources` 共 34 则(5/3/5/4/2/4/4/5/1/1)本会话未做 http 可达性复测;`verify-entries` 仅校验 URL 形态(实跑通过),来源内容正确性不可机器验证。
2. **调研侧未证实项**(调研 17 自我标注,照录):Framer 市场组件页、CSS-Tricks 2025–26 Liquid Glass 专题文、CodePen 单件、Awwwards 收录页(搜索通道耗尽);Wikipedia Liquid Glass 仅存在性核验;WCAG 2.3.3 原文页未核验(引用以 MDN prefers-reduced-motion 为准);「mist glass」「gel material」非官方命名;§10 与 maximalism 关系未证实;§5.6/§7.6/§8.6 逐站点代表例未核验。
3. **跨浏览器渲染未验证**:`check:visual` 仅在系统 Edge(Chromium 内核 headless)证明截图确定性,不证明配方在 Safari/Firefox 的实际渲染(尤其 chromatic-edge 路线 A 仅 Chromium、`CSS.supports` 检测不可靠,调研 17 §6.4 已标注);本会话未做跨内核实测。
4. **视觉品质不可机器验证**:bloom 是否洗白、果冻是否滑向塑料等数值域边界属主观评价,门禁无法断言。
5. **`check:live` 线上巡检未跑**(本轮未发布;README 载明线上仍为上一发布版)——本会话仅跑了本地 `--dist` 干跑 464/464。

---

## 五、后续建议(≤3 条)

1. **尽快提交本轮工作区**:10 个新条目目录、README×2、verify-entries/verify-dist、home 两张基线与 out/ 证据档案目前全部未入库(`git status` 确认),基线与校验脚本同 HEAD 漂移期间任何人重建/发布都有口径分叉风险。
2. **§12 候选立项前先恢复搜索通道核验**:液态金属、纸纹/riso 两条已有已核验 Codrops 锚点可优先;极光玻璃、烟熏玻璃、折射文字三条按「工程推演」口径如实标注后再立项。
3. **补新条目的视觉回归覆盖**:check:visual 六张样页不含 V7 新条目详情页,建议下一轮将一条新页(如 `styles/gel-candy-design`)纳入样页集。
