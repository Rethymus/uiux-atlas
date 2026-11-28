# 20a · 液态主题切换技术 spike(无头 Edge 实测)

- 日期:2026-11-28
- 环境:Windows 10.0.26100,系统 Microsoft Edge(`--headless=new`,启动方式照搬 `uiux-atlas/scripts/check-visual.mjs:136-283` 的 findEdgeExecutable + spawn/DevToolsActivePort/puppeteer.connect);依赖经 `createRequire` 指向 `uiux-atlas/package.json` 加载 puppeteer-core + pngjs
- 试验产物:`F:/ZCodeData/UIUX/out/spike-theme/`(pages/*.html 试验页、run-*.mjs 运行器、shots/*.png 截图证据);仓库内文件零改动
- 视口 1440×900@1x;视图过渡生命期用「opacity 1→1 的无视觉效果 WAAPI 守护动画」拉长以便逐相位采样(所有默认动画已关)

## 结论速览

| 项 | 结论 | 推荐架构 |
| --- | --- | --- |
| S1 root 快照 WAAPI 两条同构 path() 插值 | **成立**(逐坐标精确线性插值) | 视图过渡真揭示 |
| S2 具名元素 clip-path 动画 / root 快照排除 | **成立 / 成立** | 视图过渡真揭示(局部用具名组) |
| S3 动态 SVG clipPath 引用 + rAF 逐帧改 d | **成立**(站点端液体切换的关键路径) | **视图过渡真揭示(主案)** |
| S4 CSS 变量逐帧驱动 clip-path | **成立**(过渡伪元素与普通元素均成立) | 视图过渡真揭示(S3 等价替代) |
| S5 feTurbulence+feDisplacementMap 液缘/沸腾 | **成立**(普通元素);**不成立**(挂过渡伪元素,滤镜被忽略) | 双层渲染 |
| S6 Gooey(blur+contrast)液滴融合 | **成立**(临界间隙 ≈ 1σ) | 双层渲染 |
| S7 marching squares 等值线多帧插值 | **成立**(固定环数时 0px 误差);环数不同则离散跳变 | 双层渲染(metaball 层) |
| S8 过渡中二次点击/skip/滚动/resize | 全部成立(语义见正文);resize 会跳过过渡 | 实现纪律(防抖+降级),不改变主案 |
| S9 sticky 页头两帧对齐 + 捕获耗时 | **成立**(恒等回调两帧 diff=0);捕获 ≈ 57–94ms | 视图过渡真揭示 |
| S10 无头 Edge Web Audio | **成立**(调度/时钟/生命周期全通过) | 点击手势内直用 |

---

## S1 — ::view-transition-new(root) 上 WAAPI 在两条同构 path() 间插值:**成立**

- 试验:`out/spike-theme/pages/s1.html` + `run-s1.mjs`。update 回调只翻 `data-theme`;CSS 关闭默认动画(`::view-transition-old/new(root){animation:none;mix-blend-mode:normal}`);`vt.ready` 后 `documentElement.animate({clipPath:[path(A),path(B)]},{duration:2400,easing:'linear',pseudoElement:'::view-transition-new(root)'})`,A/B 为指令结构相同的 `M L L C L Z` 波形(边缘 y 140→700,波形自上而下平移)。
- 数值证据:三帧 computed clipPath 为 `1440 213.898 / 431.66 / 657.192` —— 与线性插值理论值(213.8/431.5/655.3)逐点吻合;`document.getAnimations()` 中伪元素动画 `playState=running`。
- 像素证据:相邻帧 diff 24.7%/24.2%(1296 万像素中 32 万);探针色(上→下)从「亮亮暗暗」→「亮亮暗暗」→「全亮」,揭示面下移。
- **中间帧形态**:平滑连续的弯曲波浪边缘(light 区在上、dark 旧主题在下),曲线随时间整体下移、不变形状(贝塞尔逐坐标插值)。
- 截图:`shots/s1-frame1.png`、`s1-frame2.png`、`s1-frame3.png`、`s1-end.png`

## S2 — 具名元素上的同款动画 + root 快照排除:**成立 / 成立**

- 试验:`pages/s2.html` + `run-s2.mjs`。`#stage`(品红方块,`view-transition-name: stage`)。
- **具名元素动画成立**:clip-path WAAPI 挂 `::view-transition-new(stage)`,computed clipPath 三帧 `50.56 → 87.78 → 123.89` 线性推进;update 回调里把 stage 换成蓝色后,盒内上部探针始终蓝色(裁剪区内=新快照)、下部探针帧1/2 品红(旧快照)、帧3 蓝色(裁剪推进到位)。注意:**animate 目标必须是根元素**(在 stage 元素上调 `.animate(…, {pseudoElement})` 动画创建成功但无视觉效果,computed 恒 none)。
- **root 快照排除成立**:update 回调中删除 stage 并把 `::view-transition-group(stage)` 平移滑走后,原位 (720,450)/(650,450) 两帧均为纯背景色 `(243,245,248)` —— root 两帧快照里没有任何烤入的品红像素;滑走的旧快照像(含白字)出现在位移后的位置。
- 附加发现:元素被删除时其 group 的静态锚点落到视口原点(0,0)(而非原布局位),实现「删除元素过渡」时注意。
- 截图:`shots/s2a-frame1..3.png`(蓝波在品红上推进)、`shots/s2b-t1-group-near-origin.png`、`s2b-t2-group-moved.png`(原位露背景=挖洞证据)

## S3 — 过渡伪元素引用文档内动态 SVG clipPath,rAF 逐帧改 d:**成立(关键)**

- 试验:`pages/s3.html` + `run-s34.mjs`。CSS:`::view-transition-new(root){clip-path:url(#liquid)}`,`<clipPath id="liquid" clipPathUnits="userSpaceOnUse"><path id="clipP">`;`vt.ready` 后 rAF 循环每帧 `clipP.setAttribute('d', waveD(y))`(y 100→800)。
- 数值证据:computed clipPath 三帧恒为 `url("#liquid")`(引用有效解析);rAF 帧计数 32/98/155,d 边缘 y = 218.3/466.7/726.4。
- 像素证据:帧间 diff 28.2%/24.9%;探针色(720,100/400/700/860)边界逐帧下移(帧1「亮亮暗暗」→ 帧2「亮亮亮暗」→ 帧3「全亮」)。
- **判定:过渡进行中每帧只改一个 SVG 属性即可让裁剪逐帧跟随 —— 站点端「液体切换」的关键机制成立。**
- 截图:`shots/s3-frame1.png`、`s3-frame2.png`、`s3-frame3.png`

## S4 — CSS 变量 `var(--liquid-clip)` 每帧 setProperty:**成立**

- 试验:`pages/s4.html`。S3 的初次失败是我方脚本 bug(变量值拼错导致 path() 非法→computed 落到 none),修正后:
- 过渡伪元素:`:root{--liquid-clip: path(…)}` + rAF 每帧在 `documentElement.style.setProperty`,computed clipPath 三帧 `218.187/470.323/718.687`(与 rAF y 完全一致),帧间 diff 25.6%/24.6%,探针边界下移。
- 无过渡普通元素(300×220 盒,同一变量机制):帧间 diff 13293px,探针从「被裁(背景)」→「显露(蓝)」;computed 即当帧 path。
- 注意事项:一次非法 path() 赋值会让 clip-path 失效为 none(整帧不裁),变量驱动必须保证字符串始终合法;除此之外与 S3 完全等价。
- 截图:`shots/s4-frame1..3.png`、`s4plain-frame1/2.png`

## S5 — feTurbulence + feDisplacementMap 有机液缘与 seed 沸腾:**成立(普通元素)/ 不成立(过渡伪元素)**

- 普通**成立**:`pages/s5.html`。纯色圆角遮罩 + `feTurbulence(fractalNoise, baseFrequency 0.012/0.02, numOctaves 2)` + `feDisplacementMap(scale 60)`:边缘呈不规则有机液缘(`shots/s5-boil-edge-crop.png`);逐帧改 seed(90ms 间隔)得到沸腾边缘 —— 帧1↔2 diff 22225px、帧2↔3 diff 18831px;seed 7↔42 diff 20970px。baseFrequency 越高边缘越碎、scale 越大扭曲越强(对比 blob A/B)。
- 过渡伪元素**不成立**:`::view-transition-new(root){clip-path:…; filter:url(#vtLiquid)}`(scale 90)边缘仍是光滑曲线(滤镜被忽略,见 `shots/s5-vt-filter-frozen-seed5.png`);冻结裁剪态下 seed 5→66 帧间 diff **= 0**(滤镜链结果不随源变化重渲染)。滤镜挂在伪元素上既不生效也不沸腾。
- **架构含义:液缘要么烘进逐帧 path d 本身(在 JS 里给波形加噪声项),要么走双层渲染的普通元素;SVG 滤镜不能给揭示层直接加液缘。**
- 截图:`shots/s5-static-seed7/42.png`、`s5-boil-frame1..3.png`、`s5-boil-edge-crop.png`、`s5-vt-filter-frame1/2.png`、`s5-vt-filter-frozen-seed5/66.png`

## S6 — Gooey(blur + contrast)液滴融合:**成立**

- 试验:`pages/s6.html` + 间隙扫(4→24px,blur 12/α 25/截距 -12)。
- 结果:间隙 4/8/12px 全部融合(间隙中点 7/7 蓝采样),16/20/24px 全部分离(0/7);近贴 2px 呈经典哑铃(`shots/s6-lanes.png` B2 泳道);58px 保持分离。blur6 同间隙 26px 分离。
- 阈值关系(经验):**融合临界间隙 ≈ 1σ~1.3σ(blur 的 stdDeviation)**;α 矩阵斜率↑+截距更负 → 阈值窗口变窄、边缘更锐,60px 圆上未见明显锯齿(C 泳道 blur16/α40/-20 边缘干净),小形状+极端参数时需防锯齿。
- 截图:`shots/s6-lanes.png`、`s6-sweep-gap4..24.png`、`s6-sweep-gap12-crop.png`(融合)、`s6-sweep-gap16-crop.png`(分离)

## S7 — marching squares 等值线 → 定点数路径 → 多帧关键帧插值:**成立(固定拓扑)/ 环数不同则跳变**

- 试验:`pages/s7.html` + `run-s7.mjs`。60×34 低分辨率网格(域外一圈顶点强制 0,保证等值线闭合;鞍点按中心均值连接),阈值 0.5,边线性插值,链环后等弧长重采样为 **110 点、坐标 toFixed(2) 定点数** 的 `M…L…Z` 路径。
- 插值质量:4 个关键帧(深浸液滴沿波面滑动,恒单环)全部 1 环 × 110 点;WAAPI 多关键帧插值的中间帧与「端点线性插值」逐索引比较:**偏差点数 0、最大误差 0px** —— 浏览器对同构 L 串路径做精确逐点线性插值,**无扭曲、无跳变**(截图 s7-interp-t1..3.png 帧间 diff 7048/7180px,形状连续推进)。
- 融合连续性:液滴悬空/贴近 = 2 环(两段轮廓),浸入 = **1 环单轮廓**(`shots/s7-contour-merged.png` 液滴以光滑颈部并入主液面,轮廓连续)。
- 限制(实测):**环数不同的两条 path() 之间不能连续插值** —— 2 环→1 环的动画在 τ=0.504 时 computed 已是终值(离散跳变,`shots/s7-mismatch-mid.png`)。metaball 类形变必须保证每个关键帧子路径数恒定(液滴半浸设计),或在拓扑切换点切段动画。
- 实现踩坑记录(给接入工程师):开轮廓触网格边界会断环(需要 0 外圈)、鞍点默认连接会产生假环、扁平阈值线与液滴等值线精确共点会产生 4 度结点 —— 三者都已在本页修复并验证。
- 截图:`shots/s7-contour-far/near/merged.png`、`s7-interp-t1..3.png`、`s7-mismatch-mid.png`

## S8 — 过渡进行中的交互:**全部成立(附边角与纪律)**

- 试验:`pages/s8.html` + `run-s8.mjs` + 两轮插桩复跑。
- **二次点击**:旧过渡立即被跳过 —— A.finished 在新过渡启动时刻立即 fulfill(101ms= B 启动时刻;第二轮插桩 170ms 同样);新过渡正常捕获(ready 3-5ms)并存活(伪元素动画持续 running)。**边角**:若恰在前一过渡拆除窗口内启动,新过渡可能被立即结束(实测一次 finished 在启动后 7ms;隔离复跑无此现象)→ 站点实现应做 ~200ms 防抖或「活跃则先 skip 再启动」。
- **skipTransition()**:立即结束,finished 立即 fulfill;若在 ready 之后调用,ready 保持 fulfilled(与规范一致);页面即时呈现终态(`shots/s8-c-after-skip.png`)。
- **滚动**:不被阻塞 —— 过渡中 `scrollTo(0,600)` 立即生效(scrollY=600),过渡不被跳过(keeper 到期才 finished),overlay 仍在合成(用 clip 分界验证:上亮下暗分界在滚动后依旧存在,`shots/s8-d3-clip-prescroll/postscroll.png`);**快照内容跟随滚动重新锚定**(两帧快照中的文字都随滚动移出视口,`shots/s8-d3-crop-top.png` 无文字)——揭示边缘固定于视口、内容在其下正常滚动,对主题切换是理想行为。
- **窗口尺寸变化**:过渡立即被跳过(E.finished 在 setViewport 后立刻 fulfill,39ms)——resize 期间触发切换等价于直切,属天然降级。
- 截图:`shots/s8-a-mid.png`、`s8-b-mid.png`、`s8-c-after-skip.png`、`s8-d-scrolled-mid.png`、`s8-d3-clip-prescroll/postscroll.png`、`s8-d3-crop-top.png`、`s8-d3-crop-boundary.png`、`s8-e-after-resize.png`

## S9 — dist 真实页面:sticky 页头对齐 + root 快照捕获耗时:**成立**

- 试验:`run-s9.mjs`,经内置静态服务器伺服 `uiux-atlas/dist`(base `/uiux-atlas/`),localStorage 预置 atlas-theme=dark(Base.astro 同键)。
- 最长条目页:四候选运行时量测,`layout/custom-scrollbar` scrollHeight 3689px 最高(components/ai-answer-states 3559、ai-thinking-indicator 3538、ai-streaming-table 3485),其上 `.site-header` 存在、主题生效。
- **对齐**:滚动 1200 后 `headerTop=0`(sticky 贴视口顶);恒等回调 VT,冻结样式下分别只显 old / 只显 new 两帧:注入红底页头的行区间完全一致(first=0,last=59,count=48),**全帧差异像素 = 0**(容差 8/通道)→ sticky 页头在两帧快照中逐像素对齐。
- **捕获耗时**(主题切换真实 VT ×3):updateCallbackDone 13/4/5ms,ready 70/65/99ms → root 快照捕获 ≈ **57–94ms**(1440×900,最长条目页,含新状态重排)。旧态捕获包含在 updateDone 之前的 4-13ms 内。
- 截图:`shots/s9-ident-oldonly.png`、`s9-ident-newonly.png`(逐像素一致的两帧)、`s9-toggle-mid.png`(真实条目页 + 红头 + 切换中)、`s9-scrolled-page.png`

## S10 — 无头 Edge Web Audio:**成立**

- 试验:`pages/s10.html` + `run-s10.mjs`;浏览器启动**不放宽** autoplay 策略(`noAutoplayRelax`),点击走 CDP 受信手势。
- 无手势对照:`new AudioContext()` 直接 `running`(headless 无真实输出设备时的平台行为,不代表真实浏览器;真实浏览器仍需手势内 resume)。
- 点击路径全程无异常:① 创建 → state=running(sampleRate 48000);② resume 正常;③ 调度 sine 440Hz + gain 指数包络 setValueAtTime/exponentialRamp 无抛错;⑤ 700ms 后 currentTime 0.600(时钟推进=调度被实际执行);⑥ `osc.onended` 触发(节点生命周期完整);⑦ gain 终值 0.0001(包络回落执行)、numberOfOutputs=1;⑧ 二次调度 OK;⑨ `ctx.close()` → closed。
- 截图:`shots/s10-log.png`

---

## 推荐架构(逐效果)

1. **主题揭示主体(必选):视图过渡真揭示。** `document.startViewTransition(切主题)` + 关默认动画 + `vt.ready` 后启动 rAF 循环,**每帧改文档内 SVG clipPath 的 d(S3,首选,语义集中)**或等价地每帧 `setProperty('--liquid-clip', path(…))`(S4,免 SVG 节点;务必保证字符串合法)。旧快照天然垫底,S1 的 WAAPI 双 path 插值可作为「无 JS 逐帧」的轻量档(仅两段固定形状)。
2. **液缘/液滴装饰:双层渲染。** SVG 滤镜(S5)与 gooey(S6)、metaball 等值线(S7)都**不能挂在过渡伪元素上**(S5 反证:滤镜被忽略;S7 拓扑跳变),应做成过渡 overlay 之外的独立层:常驻液滴层 + gooey 滤镜,或揭示边缘用「普通元素 + filter」替代。若要液缘随揭示推进,把噪声项直接烘进逐帧 d(S3/S7 组合)。
3. **metaball 形变(S7)若要上**:关键帧恒定环数(液滴半浸)+ 110 点等弧长重采样 + 定点数,已验证 0px 误差;环数变化处必须切段。
4. **直切降级(必选)。** 三层:① 无 `document.startViewTransition`(如旧 Firefox)→ 直接切主题(站点已有同款渐进增强先例:global.css:494-505 的 @view-transition MPA 规则);② 过渡中窗口 resize → 浏览器自动跳过(S8),等价直切;③ 过渡中二次点击 → 防抖 ~200ms + 活跃守卫(S8 边角),必要时显式 `skipTransition()`。
5. **音效:点击手势内直接调度**(S10 全链路通过),try/catch 静默失败;真实浏览器记得在手势内 `resume()`。
6. **成本预算参考(S9)**:最长条目页 root 快照捕获 ≈ 57–94ms,与 60fps 帧预算同量级 —— 液体切换动画帧不依赖捕获(捕获只发生一次),rAF 逐帧只改 SVG 属性,可保持 60fps。
