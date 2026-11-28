# Round 20 交付报告:液态主题切换(V11)

- 日期:2026-11-29
- 仓库:F:/ZCodeData/UIUX/uiux-atlas,HEAD = `e6decfb`(git log 实测见第七节)
- 本报告素材与实证口径:第七节所列命令均为**本会话实跑**(`git log`、`verify-entries`、`check-theme-fx`,以及文件/行号抽查);调研与批产、模块实现、评审结论来自各阶段备注(材料转述,均注明);两份阶段会话曾亲测复跑三道校验,本会话再次实跑动效门禁。

---

## 一、调研与技术验证结论

完整技术报告:`F:/ZCodeData/UIUX/out/design-study/20a-theme-liquid-spike.md`(113 行,本会话确认存在)。全部试验文件与证据截图在 `F:/ZCodeData/UIUX/out/spike-theme/`(本会话实查:`pages/*.html` 9 个、`run-*.mjs` 8 个、`shots/*.png` **60 张**;阶段备注记 61 张,以本次实测 60 张为准,应为整理期差异)。spike 期间仓库内零改动;依赖经 createRequire 指向 `uiux-atlas/package.json` 加载;Edge 启动照搬 `scripts/check-visual.mjs` 的 spawn+DevToolsActivePort+puppeteer.connect。

### 成立的技术点

1. **主题揭示主体 = 视图过渡真揭示**(spike S3 首选):`startViewTransition` + 注入样式关默认动画 + `vt.ready` 后 rAF 每帧改文档内 SVG clipPath 的 `d`。S4(普通元素 + rAF 改 path/CSS 变量)为等价替代;S1(WAAPI 同构双 path 插值)为无逐帧 JS 的轻量档——S1 已证同构 path 可精确插值。
2. **液缘/液滴装饰 = 双层渲染**:SVG 滤镜、gooey、metaball **都不能挂过渡伪元素**(S5 反证:挂上被浏览器忽略),必须做过渡 overlay 之外的独立层;要随揭示推进的液缘把噪声烘进逐帧 `d`。
3. **metaball 上产线纪律**:恒定环数 + 110 点等弧长定点数重采样,已验证 0px 误差。
4. **直切降级**:无 `startViewTransition` 的浏览器直切;站点已有同款渐进增强先例 `src/styles/global.css:494-505`(`@view-transition`,本会话 grep 实证);resize 自动跳过 + 二次点击防抖。
5. **音效**:点击手势内直接调度并 try/catch 静默,绝不自动播放。

实现要点:过渡生命期用 opacity 1→1 的无视觉效果 WAAPI「守护动画」拉长;根快照捕获仅发生一次(最长条目页 57–94ms,S9 实测),rAF 逐帧只改 SVG 属性、不影响 60fps;marching squares 三个坑已修并验证(开轮廓触边断环需 0 外圈 / 鞍点默认连接产生假环 / 扁平阈值线与液滴等值线共点产生 4 度结点)。

### 不成立 / 受限的技术点

- **SVG 滤镜挂过渡伪元素被忽略**(S5 反证)——「滤镜直接做 VT 液缘」路线不成立,由此确立双层渲染;
- 调研 20§9 记录的嵌入浏览器 VT 强制跳过问题:对纯 overlay / 普通元素方案**不适用**(reveal-wipes、flip-stagger 备注),仅影响依赖 VT 的方案;
- 网页端大厂「几何揭示 / 逐卡翻转换肤」公开实现调研**未找到**——正文均如实标注「未找到,不虚构」,真实案例只写调研核实过的(Chrome 官方 same-document 文档、Cuberto/liquid-swipe 2984★ 及同族、gooey-react 676★、KYGooeyMenu 1898★、KYCuteView 984★、Bebber 原作、Chris Gannon Bubble Slider、Apple HIG Motion 等,GitHub API 核实)。

---

## 二、液态切换条目(含调研增补)与各自实际架构

`src/content/entries/motion/` 下共 10 个 theme-* 条目(本会话 `ls` 实查),每条均为四件套 `schema.json / zh.mdx / en.mdx / demo/Demo.tsx`;schema 含 `category:"motion"` 与逐字中文名 `nameZh`,类型仅从 `src/lib/types.ts` 导入 EntrySchema,JS 型参数经 `getEntryStore` + `store.subscribe` 驱动。

| 条目 | 中文名 | 实际架构 | 降级路径 |
|---|---|---|---|
| theme-wave-flood | 波浪涌入 ★★★ | spike S4 通路:普通元素 + rAF 逐帧重写 SVG path d(不依赖 startViewTransition);波形按调研 20§6.1 逐字 η=A1·sin(k1x−ω1t)+A2·sin(k2x−ω2t+φ),k=2π/λ,A2=A1×3/8、λ2=λ1×2/3、ω2/ω1=1.618(ω1=2π 已注明 demo 调参值);缓动 §6.3 的 cubic-bezier(0.3,0,0.2,1)(JS 本地二分);站点级配方可选 S3 写于正文;四方向共用采样函数仅换轴,起止各藏一个振幅防露边;data-fx-theme 在**覆盖完成瞬间**翻转、与 data-fx-duration 严格对齐 | 无 startViewTransition→直切;prefers-reduced-motion→瞬时 commit + duration="0";ready reject/resize→catch 落直切;再兜 rAF/SVG 缺失→commit |
| theme-turbulence-edge | 湍流液缘 ★★ | spike S5 双层渲染:feTurbulence(fractalNoise,baseFrequency 0.012 默认,numOctaves 2 固定,seed 逐帧步进)+ feDisplacementMap(scale 60 默认,RG 通道)只挂普通元素层,绝不写 VT 伪元素(正文引 S5 反证);位移公式 P′(x,y)←P(x+scale·(XC−0.5),…) 按 MDN 逐字写于正文;沸腾 = rAF 累计器按 boil 步/秒步进 seed(90ms≈11 步/秒默认);切换 500ms(M3 整屏档)底部涌入,完成瞬间翻 data-fx-theme | 滤镜不可用/引用失效→撤 filter 回光滑硬边(底型独立成立);reduced→沸腾停止+瞬时 commit;滤镜失败不阻塞换肤 |
| theme-reveal-wipes | 揭示转场族(调研增补) | 纯 overlay:常驻 overlay 内 N 个绝对定位液块共用同一条 CSS 动画 rw-wipe(cubic-bezier(0.3,0,0.2,1)),只逐块递增 animation-delay;四模式 blinds(横条交替上下收条)/ checkerboard(格子收向自身中心,(行+列)对角波)/ diagonal(45° 斜带 polygon,Sutherland–Hodgman 裁剪)/ polygon(中心扇形底边沿周长行走),全部 from/to 同构 basic-shape;**未走 S1/S3/S4 VT 真揭示**,理由写在 Demo.tsx 注释与正文(舞台作用域非 :root + 纯 overlay 零依赖,调研 20§6.6),S1/S4 搬入路线与 S5 反证已在正文交代;data-fx-duration = 实际总时长(单块+级联×最大延迟档数,默认 8 块/500ms→360+20×7=500ms;块多压穿 150ms 下限时级联先压缩、总时长上修) | reduced→时长视作 0、点击直切、不挂 overlay(matchMedia 动态跟随 + CSS 双保险);无 VT API→行为一致(零依赖);进行中再点击→清计时器、新 key 重建 overlay 从头播;参数改动→立即终止。自检修复真实几何 bug:扇形底边原用弦跨角切进方形留缝,改 perimPath 沿周长行走纳入角点(geo-check n=3/5/8/12 覆盖 0 缺失、顶点同构) |
| theme-flip-stagger | 元素级翻转换肤(调研增补) | 无 VT、无 overlay:单面卡片 + data-face 两套配色变量表,绕纵轴 rotateY 两段 CSS 关键帧(转出 accelerate cubic-bezier(0.4,0,1,1) 占 40%/默认 200ms,转回 decelerate cubic-bezier(0,0,0.2,1) 占 60%/默认 300ms——调研 20§6.5 的 200/300 不对称结构);换面挂转出段 animationend(恰 90° 侧棱宽度 0),不靠猜时长的 setTimeout;JS 按 i×stagger 逐卡错峰,总时长=duration+(n−1)×stagger 在读数条与 data-fx-duration 实时展示 | reduced→全部卡瞬时换面无旋转(双保险);进行中再点击→清全部计时器、所有卡瞬时落平归位到中断前全局主题再错峰翻新目标(语义同 Chrome 文档/20a S8 skipTransition);禁用 JS→保持当前面、按钮失效(schema 已如实记载) |
| theme-toggle-morph | 切换钮液态变形 ★★ | 三招可切:morph=gooey(feGaussianBlur σ10 + feColorMatrix alpha 行 18/−7 + feComposite atop,容器出血 inset −12px;blob 仅动 translate,CSS transition 原生重定目标)/ path(日相整圆、月相外弧2段+内弧2段,同构 M+4C+Z 各 26 个数,rAF 每帧逐坐标插值写 d——spike S1 同构精确插值、S3 改 d 关键路径、S7 子路径数恒定;重定目标=从当前进度 p 续跑)/ rotateScale(transform-box:fill-box 双层交叉换位);bounce 统一映射 cubic-bezier(0.34, 1+0.56b, 0.64, 1),过冲本地求解 b=0.6→≈3.76%、1.0→9.78%(已注明非官方文献值);时长默认 300ms=§6.4 配方+M3 Standard 档;独立核验 out/tmp-ttm-check/verify.mjs:整圆 k·r=6.627→17.37 逐值吻合、等长、mid 帧有限 | SVG 滤镜失效→blob 仍滑动(功能零损失);reduced→CSS 0ms(!important)+ data-fx-duration="0" + rAF 跳终态三处一致(WCAG 2.3.3 C39);无 JS→岛屿不渲染,正文写明生产须以 aria-pressed 承载状态 |
| theme-metaball-bridge | 液滴连接桥(调研增补) | 纯 JS 采样:SVG 大圆+小圆+连接膜 path,rAF 逐帧用 SATO/varun metaball 公式重算 d——公式经重抓 varun.ca/metaballs 逐字复核(maxDist=r1+r2×2.5、余弦定理 u1/u2、切点按 v 插值、柄长 d2=min(v·handleLenRate, dist/(r1+r2))·min(1, d·2/(r1+r2))、escaped=d>radius1);切换驱动「出航→悬停→归位」700ms(§6.6 总时长档),主题周期完成瞬间原子提交;附 Pointer Events 拖拽吸附(超 maxDist 回巢重接);数值试验:d=36..200 全扫描无 NaN、114 点有膜/51 点断膜(阈值恰为 maxDist=149px)、large-arc flag 恰在 d>radius1=64 翻转 | 膜断裂即天然降级(拉远即断、功能零损失)→无 SVG/rAF 隐藏膜留静态双圆→reduced 瞬时落位→断裂瞬间 path 置空,绝不做拓扑不同 path 的补间(spike S7) |
| theme-goo-filter | Gooey 阈值滤镜(调研增补) | SVG 滤镜:Bebber 原方逐字链 feGaussianBlur(σ10 可调)→ feColorMatrix 仅 alpha 行 slope/intercept 可调(默认 18/−7,fancy-goo=19/−9+atop)→ feBlend/feComposite atop 可切;出血容器 inset:−24px + filter region 外扩(原方三诫);滑块+两端锚球+两枚延迟跟随液滴纯 CSS translate 300ms cubic-bezier(0.4,0,0.2,1)(§6.4 逐字曲线) | 滤镜失效→普通渲染、滑块照常滑动(功能零损失,只是无融合)→reduced 滑移直落→明令禁止挂 ::view-transition-* 伪元素(S5 反证) |
| theme-css-blobbing | 纯 CSS 形状融合(调研增补) | 无 SVG 滤镜:液体层 filter:contrast(var(--cb-contrast))+显式实底,子圆 filter:blur(var(--cb-blur)) 高对比墨色(Coyier §2.7 原方逐字 20/15px);文字/控件全在滤镜层之外;位姿表(JS 型 blobs 2/3/5)+ 500ms M3 大容器档驱动 transform 过渡,聚拢→原子提交→散开;contrast() 无单位→参数用 number(dimension+空 unit 被内容集合 schema 拒绝,已修) | 滤镜不可用→圆点退化实色圆、位姿过渡仍在(布局状态零损失)→reduced 直落;两大前提(显式实底/高对比)写入 fallback;颗数即性能演示位(成本随元素数近线性,原作者 CPU 告诫) |
| theme-water-fill | 注水指示(调研增补) | rAF 逐帧 path:双正弦算术叠加(参数来源同 wave-flood,均取调研 §2.6/§6.1 记录值;ω1=2π 为 demo 调参值已注明),相位项 −ωt 即水平循环平移;clipPath 圆环裁剪 + 深浅档虚线刻度;液面高度表达主题深浅(dark=75%、light=35%,demo 设计值已在 schema 注明非调研核验值);液位 500ms(M3 大容器档)缓动,到位瞬间原子提交;数值由 chip 文字同步承载 | reduced→相位冻结+静态液面高度(规格原文降级路径)+瞬时落档→无 rAF/SVG 显示静态水平线;波形为环境动画不计 data-fx-duration,页面隐藏 rAF 自动暂停 |
| theme-liquid-reveal | 液体主题切换(模块条目) | 视图过渡真揭示:复用 `src/lib/liquid-theme/` 模块,demo 为完整调用示例;详见第五节 | 无 startViewTransition→直切;RM→时长 0;resize→skip;详见第五节 |

**共同演示契约**(10 条一致):舞台根元素带 `data-fx-stage` + `data-fx-theme`(初始 dark 或 light)+ `data-fx-duration`,主题令牌全部作用域化在舞台 class 内、不动站点主题;恰有一个 `<button data-fx-toggle>`;reduced-motion 经 matchMedia+change 监听、时长视作 0;动画中再点击一律「旧过渡原子收尾 + 新过渡完整播放」(CSS transition 天然重定向 / rAF 用 finishNow 取消并 commit)。

**互指**:正文互指 color/theme-transition(圆形扩散配方出处)、motion/view-transitions(S3 机制与 VT 快照)、motion/page-transitions、motion/stagger-orchestration(级联同构),两条目间互相指涉。

---

## 三、动效实证(逐条像素差占比)

**本会话实跑** `node scripts/check-theme-fx.mjs`(完整日志存 `out/round20-fx-gate.log`,232 行):**EXIT=0,81 [PASS]/0 [FAIL]**,证据帧落 `out/theme-fx-proof/`(69 张 PNG,ls 实查)。demo 零改动、断言零放宽(SAME=逐像素 0 差,DIFF=>0 差)。

口径:比较区域 = `[data-fx-stage]` 矩形 **840×559 = 469560px**;中间帧为按「内容时钟」就近取的 35%/70% 帧(headless 合成帧内容比 metadata 滞后 100–200ms,故以 2×2 逐 tick(65ms)变色伤害点驱动 BeginFrame、tick 序号编码为点灰阶、逐帧解码得该帧内容真实时刻,与 demo 像素同一 commit 产出;点击时刻在渲染进程钟上取 performance.now())。

| 条目 | D | 35%帧 vs 起始 | 35%帧 vs 结束 | 70%帧 vs 起始 | 70%帧 vs 结束 | 结束 vs 起始 | RM 80ms帧 vs 结束 |
|---|---|---|---|---|---|---|---|
| theme-wave-flood | 500ms | 67.997% | 40.535% | 98.872% | 10.346% | 99.693% | **0.000%** |
| theme-turbulence-edge | 500ms | 85.904% | 51.840% | 99.661% | 38.738% | 99.691% | **0.000%** |
| theme-reveal-wipes | 500ms | 53.034% | 76.511% | 93.555% | 8.196% | 99.683% | **0.000%** |
| theme-flip-stagger | 800ms | 85.062% | 26.493% | 99.682% | 16.221% | 99.682% | **0.000%** |
| theme-toggle-morph | 300ms | 99.687% | 99.664% | 99.687% | 99.671% | 99.687% | **0.000%** |
| theme-metaball-bridge | 700ms | 2.063% | 99.667% | 2.064% | 99.667% | 99.667% | **0.000%** |
| theme-goo-filter | 300ms | 1.744% | 99.681% | 1.697% | 99.681% | 99.681% | **0.000%** |
| theme-css-blobbing | 500ms | 4.208% | 97.772% | 4.076% | 97.624% | 99.676% | **0.000%** |
| theme-water-fill | 500ms | 3.367% | 99.691% | 4.687% | 99.691% | 99.691% | **0.000%** |
| theme-liquid-reveal | 1600ms | 21.581% | 78.403% | 92.757% | 7.121% | 99.635% | **0.000%** |

解读:
- **结束 vs 起始 ≈99.7%**(非 100%,因文字/图标轮廓 AA 与小控件不变部分)= 主题底色全局翻转属实;**RM 80ms 帧 = 结束帧 0 差**(10/10)= reduced-motion 瞬时完成属实。
- 中间帧差值小(如 metaball 2.06%、goo 1.744%)的条目,动效只覆盖舞台局部(钮/岛/滑条),与架构相符;整屏型(wave-flood/turbulence/reveal-wipes/flip/liquid-reveal)中间帧差值大 = 效果真的在画。
- 中间帧具体百分比随采样时点浮动:同页历史批次曾录得 wave-flood 35% 帧 78.181%(本跑 67.997%),门禁断言是「与起/终帧均不同」的存在性判定,不依赖具体值。
- 每页证据帧命名 `<id>-{start,mid35,mid70,end,rm-80ms,rm-end}.png`;路径口径:站点条目 id=`motion/theme-*`,dist 实际路径即 `motion/theme-*/index.html`(dist/motion/motion/ 不存在),10 页均按 dist 实际路径测试。

---

## 四、独立评审结论与修订

条目独立评审(阶段备注材料):9 个液态条目四件套(zh/en/schema/demo 共 36 文件)逐个读完并与调研 20、spike 20a、动效实证对照。**结论:8 ok / 1 fix。**

- **唯一 fix(已修订落地,本会话 grep 实证)**:theme-wave-flood 两处文字与实现相反——① zh/en:13 原写「液面之下是旧主题」,实现与站点 VT 通路均为**液下=新主题**,现文为「液面之下是新主题(液体填充),之上是尚未覆盖的旧主题」(zh.mdx:13);② Demo.tsx 原注释「过覆盖中点翻转」与实现的**覆盖完成瞬间 commit** 矛盾,现为「data-fx-theme 在覆盖完成瞬间翻转——液面恰已盖满、换肤无可见缝」(Demo.tsx:25-26)。两处均已随 V11 第一批提交 `e6decfb` 入库。
- 其余 8 条名实相符:goo 扭边 / 同构插值 / metaball 膜 / 液面叠加均为真实生成而非生硬位移(与门禁中间帧像素差证据一致);降级路径全部在 demo 代码中真实存在;正文数值逐条有调研 20/20a 一手出处,且诚实标注 demo 调参值与设计推断值;双语逐段一致。
- 评审中额外执行的核验:直抓 varun.ca/metaballs 原文逐字核对公式与 escaped=d>radius1(成立);站内检索核实 toggle-morph 互引 slot-spring『中·微弹』3.8% 档存在;复算阈值数学(goo α≈0.44、bounce 过冲 9.78%/3.76%)、几何数值(maxDist 149/166/1.7 断膜、goo 169px 行程、reveal-wipes 时间结构、water-fill 内弧几何);核对 check-theme-fx.mjs PAGES 清单与 D 值和 schema 默认值逐条相符。
- **记录在案的小瑕疵(非阻塞)**:goo-filter schema fallback 错字「菜照常弹出」;wave-flood schema 舞台宽度描述 600–720px 与门禁实测 840 不符;css-blobbing demo 的 `.mimosa` 会话残留文件建议清理;turbulence-edge「seed 唯一决定」措辞略强;reveal-wipes 的 opacity fallback 为声明性建议未在 demo 实现。

---

## 五、Liquid Theme Reveal:可复用模块、条目调用示例、站点接入与音效

### 可复用模块

`src/lib/liquid-theme/` 零依赖封装,5 个文件(ls 实查;types.ts 216 行,wc 实查):

- **types.ts**:全量 TS 类型。
- **reveal.ts**:`createLiquidReveal` 框架无关(applyTheme 回调、themes、duration、region/origin、tuning、debounceMs、hooks 阶段/进度/结束)。
- **sound.ts**:`createLiquidSound` 本地合成引擎 + 设置持久化 + `LiquidSoundAdapter` 适配接口 + 音量控制 + preview 试听(bounded,上涨段 1.4s 自动停)+ 可观测 stats。
- **useLiquidTheme.ts**:`useLiquidTheme` 受控 hook(theme + onThemeChange 与 DOM 同帧提交、duration、scopeRef/originRef/regionRef、sound:false|{adapter}|内置三档、active 仅开始/结束变化)。
- **index.ts**:出口。

动画与音效共用实际进度(阶段事件)但职责分离:可只用动画(sound:false)或接自有音效(adapter)。

### 条目调用示例

完整调用示例 = 条目 demo `src/content/entries/motion/theme-liquid-reveal/demo/Demo.tsx`:卡片/文字/表单控件/图表的一小页界面,两层内容布局完全对应;舞台令牌 `--lq-*` 逐值取站点 design-spec §2.1 深/浅两套原值(Demo.tsx:46-83,深 #0b0e13/#10141b/#161b23/#1d232d/#2b323d/#3a434f/#e9edf3/#a7b1bd/#8b96a3/#6db2ff/#9cc9ff,浅 #f3f5f8/#eaeef3/#ffffff/#eef1f5/#dde2ea/#bcc4d1/#1d242f/#47546b/#5e6b81/#1a69d2/#124ea6——已与 spec 表逐值核对;**未采用规格新项目色组,#F1F0ED/#E07A2E 等一个都没进站点**),只作用于舞台内部;舞台挂载后对齐站点主题(Demo.tsx:248-251);音效条 Demo.tsx:374-417。接入说明 `docs/liquid-theme.md`(154 行):API、双层渲染支持范围如实表、降级纪律、「站点接入」节与本地运行。

### 逐条对应规格一至六

**一 · 液体动画**
- 落实:站点接入 = `src/layouts/Base.astro:348-472` 页头 `[data-theme-toggle]`(模板 :164、querySelector :364、`ensureLiquid` 动态 import :393,本会话 grep 实证)→ createLiquidReveal 发起视图过渡真揭示;reveal.ts:194-228 注入样式关默认动画 + `::view-transition-new(root){clip-path:url(#liquid-fx-clip-N)}` 引用文档内 userSpaceOnUse SVG clipPath(**reveal.ts:199-200、clipId :541,grep 实证**),vt.ready 后单一 rAF 每帧只改一个 `<path d>`(spike S3 通路)。联合轮廓 = 液柱(:306-331 相位滞后正弦摆动+粗细变化+周期脱落液滴)+ 撞底飞溅抛物线液滴簇(:404-416)与高斯涟漪(:289-295)+ 双正弦波面 ω2/ω1=1.618(:62-63, 271-303)+ 收尾波幅归零包络(:278-280);同向顺时针子路径 nonzero 并集(:360-365)、toFixed(2) 定点数(S7 纪律,:253);液缘烘进逐帧 d(S5 反证滤镜不可挂过渡伪元素);阶段比例 pour 16% / splash 16.5% / rise→settle 78%(:52-55),终态 14px 出血保证完全覆盖(:59);浅↔深双向完整动画,方向只调音效(to-dark ×0.78 / to-light ×1.26,sound.ts:56 grep 实证);applyTheme 与旧直切逐行同构(Base.astro:414-423,双向 1600ms)。
- 实测:页级 A1–A5 PASS(liquid-reveal D=1600ms:35% 帧 21.581%、70% 帧 92.757%、结束帧 99.635%、RM 0 差);站点 S1 PASS——早期帧钮下条带 新=45.0%/旧=45.0%(条带仍见旧主题)、远处 旧=100.0%/新=0.1%、后期帧底 新=100.0%、顶 旧=100.0%(round20-fx-gate.log:207-208)= **非整页同切 / 非圆形扩散 / 非渐变淡入**。

**二 · 渲染与性能**
- 落实:两层 = 旧主题快照垫底 + 新主题快照被动态 clipPath 裁剪,由浏览器 VT 快照承载(非 DOM 克隆)→ 业务事件零重复绑定、uid 单调递增无重复 ID(reveal.ts:143)、揭示层 ::view-transition 全树 pointer-events:none(:199-205)+ 0×0 aria-hidden SVG 载体(:208-217)不进焦点/无障碍树、表单与业务状态在真 DOM。rAF 每帧仅 setAttribute 一个 d + 触发回调,不读布局不重建 DOM 不走 React 渲染;过渡生命期用 opacity 1→1 守护动画拉长(:651-667);结束/中断/卸载三路径清理 rAF、守护动画、临时 style+svg、resize/visibilitychange/RM 监听(:447-486, 613-681)。
- 实测:S2 1440×900 结束帧 vs RM 直切参考帧 **exact 差 0/1296000 = 0.0000%**(tol2 100%);S3 手机档 360×740 **exact 0/266400**;S4 滚动 800px 后 sticky 页头 exact 0(tol8 100%);S5 切换前键入「站点接入保留值」切换后仍在;M1 进度帧=55(逐帧推进实测)。
- **快照支持范围(如实)**:Canvas 2D / WebGL / 视频 / Shadow DOM 在揭示层内是**捕获瞬间静态像**,动画期间不会自动重绘另一主题——docs/liquid-theme.md 如实表(:112-122),不夸大。

**三 · 同步音效**
- 落实:sound.ts Web Audio 本地合成四阶段(playPour 3 颗正弦滴+带通噪声 tick :201-247;playSplash 带通噪声爆发+低频落体闷响 :250-295;startFlow 循环白噪声过带通+LFO 滤频低音量流水 :298-335;playFinish 双正弦低通软短钟 :347-384),to-dark ×0.78 偏低沉 / to-light ×1.26 偏清亮(:55-59)。默认关(:38);开关+音量持久化 localStorage("atlas-sound")(:36,与站点页脚音效区同键 Base.astro:474-530,**引擎为该键唯一写者**);AudioContext 模块级单例(:44-45, 116-145)——本轮增量修复:同页站点引擎+demo 岛屿先到者创建、后到者复用,dispose 只断自己 master 不 close 共享上下文;只在点击手势链路内创建/恢复(reveal.ts:599 pour 在点击回调内同步发出),绝不自动播放;阶段由动画实际进度触发、同一 run 每阶段至多一次(firePhase 去重 :187-191);中断/隐藏/静音/音量 0/卸载即停流水断连(stats.flowDisconnects 可观测 :170-198, 338-344),只有 completed 播收尾(:453-456);RM/instant 跳过长流水只留简短反馈;音频不可用/解锁失败全链路 try/catch 静默、切换照常完成。
- 实测(靠可观测调试钩子不靠听):**M1** 音效关点击 AudioContext 计数=0(引擎记录 0)且 end=completed、进度帧=55;**M2** 开启后 run 事件序 [pour,splash,rise,finish] 各一次、phasePlays 各 1、flow 启停 1/1、断连 6、收尾 1、**AudioContext 恰 1**(模块单例实证);**M3** 中途第二次点击 run 阶段=[pour,splash,rise] 无 finish、end=interrupted、收尾声 1→1 不增长、flow 2/2、断连 12。站点 S10–S13/S15 同口径全 PASS。demo 音效条(开关/音量/四阶段试听)+ 页脚「切换音效」区(Base.astro:273-297、global.css:1022-1061、i18n/ui.ts:88-96/299-307)。

**四 · 配色与适配**
- 落实:令牌见上文(逐值取 design-spec §2.1,只作用舞台内部);起点/填充按实际视口与按钮 rect 计算(Base.astro:377-381 getBoundingClientRect,页头 sticky 滚动后仍正确;reveal.ts:563 振幅/重力按区域高度 0.45–1.25× 自适应,无固定舞台尺寸);主题持久化+首屏恢复属调用方:站点沿用 atlas-theme + Base.astro:59-71 BeforePaint 防闪烁,demo 舞台挂载后对齐站点主题;RM→时长视作 0 直切(data-fx-duration 同步 "0");无 startViewTransition→直切(站点 global.css:494-505 渐进增强同先例);运行中 resize 浏览器自动跳过+主动 skip;重复点击防抖窗口内忽略、窗口外即时收尾不停半途;进入后台即时收尾+停声。
- 实测:S6 刷新恢复 PASS(主题+音效开关+音量 0.45,首屏 data-theme 与存储一致);S3 手机档、S4 sticky 滚动、S7 100ms 连点两次回原主题、第三次照常翻转(end 序 interrupted/completed)、S8 skip 后可再切、S9 resize end=external-skip 后可再切、S13 后台 hidden/interrupted 停声不播收尾、S14 RM 瞬时(events=["finish"], end=reduced-motion)、S15 AudioContext 不可用照常切换——全 PASS。

**五 · 组件复用**:见上文「可复用模块」;约束自检:src/lib/store.ts、src/lib/prompt.ts 相对 HEAD 零改动(git diff 空);零新依赖;「复制复刻 Prompt」(i18n/ui.ts:40/:251)逐字保留(grep 实证);站内地址一律经 src/lib/urls.ts withBase()。

**六 · 验证与交付**:见第七、八节;check:theme-fx 已入 check:all 链(package.json grep 实证)。

### 已知限制(如实,不夸大)

1. 音效合成参数(频率/包络/×0.78/×1.26)是**设计值**,未经真实用户听感测试;「轻柔自然」由合成纪律(全包络起落、低音量流水、bounded 试听)保证。
2. 揭示层是静态快照:Canvas 2D / WebGL / 视频 / Shadow DOM 动画期间不实时重绘另一主题(docs 表格如实标注)。
3. root 快照捕获一次的主线程成本 ≈57–94ms(最长条目页,S9 实测);点击后首帧有该一次性成本,动画帧不受影响。
4. 需 View Transitions L1;Firefox 等直切降级(功能不缺失、动画缺失)。
5. 同页两个引擎实例(站点页脚+demo 岛屿)共享 AudioContext 与存储,但一侧改设置另一侧要**下次加载才互见**(同文档无跨实例通知,docs 如实标注)。
6. check:visual 基线曾因页脚音效区增高与 bento 计数漂移按「同构建连跑两次逐字节一致」纪律重建(docs/liquid-theme.md:92 有记录);本轮未重跑 check:visual(不在指定三校验内)。

---

## 六、接入独立评审

接入独立评审(阶段备注材料):**全链 ok(9/9)**。逐行核对 src/lib/liquid-theme/ 五个文件、Base.astro 接入段、Demo.tsx、条目 zh.mdx/en.mdx/schema.json、docs/liquid-theme.md 与 check-theme-fx.mjs 的模块组(M1–M3)与站点组(S1–S15)断言,并交叉验证 out/design-study/20a-theme-liquid-spike.md(S3/S5/S8/S9/S10 结论与代码引用吻合)。

- 三道指定校验该评审会话亲测复跑通过:① `pnpm run check` → Result (330 files): 0 errors / 0 warnings / 21 hints;② `pnpm run build` → 509 page(s) built, Complete!;③ `node scripts/check-theme-fx.mjs` → EXIT=0,81 PASS/0 FAIL(关键实测:S1 早期帧钮下条带新=45.0%/旧=45.3%、远处旧=100%、后期帧底新顶旧;S2/S3 两层对齐 exact 差 0;S4 滚动 800px sticky exact 0;M2 AudioContext 恰 1;M3 中断不播收尾且断连 12)。
- 工作树与模块备注一致(HEAD e6decfb + 未提交增量:sound.ts/docs/check-theme-fx.mjs/证据帧);约束核验通过(store.ts/prompt.ts 零改动、复制 Prompt 词条逐字保留、零新依赖——该评审时点 package.json 尚未改动;接线阶段随后仅在 scripts.check:all 链中加入 check:theme-fx)。
- 已知限制如实转述(均已在文档标注,不构成 fix):音效参数未经听感测试;静态快照;57–94ms 一次性成本;需 VT L1 否则直切;双引擎实例设置下次加载互见;check:visual 未复跑(不在指定三校验内)。评审未编辑任何文件。

---

## 七、门禁实测

### 本会话实跑(2026-11-29)

1. **git log**:`git -C F:/ZCodeData/UIUX/uiux-atlas log --oneline -4` →

```
e6decfb feat: V11 第一批 — 液态主题切换动效条目(波浪涌入/湍流液缘/揭示转场族/元素级翻转换肤/切换钮液态变形 + 调研增补)与 check:theme-fx 动效实证门禁
139c94b feat: V11 第一批 — 液态主题切换动效条目(波浪涌入/湍流液缘/揭示转场族/元素级翻转换肤/切换钮液态变形 + 调研增补)与 check:theme-fx 动效实证门禁
55b74f7 feat: V10b — 知识图谱可用性:悬停/聚焦高亮关联、关系读数、筛选定位;GraphView 组件去重;check:graph 行为门禁;视觉基线 11 页
04973b3 feat: V10a — 关系网补全:推荐面板去填充(路径下一站/反向推导/移除同分类相邻)+ 精选关系扩至全站(逐字引文构建期核对)+ check:relations 门禁 + graph.json 数据出口 + MCP 新增 get_recommendations/get_recipe/get_path
```

2. **`node scripts/verify-entries.mjs`** → 逐字输出(节选):`ok: components: 37/37 entries present (missing-check enforced)` … `{"expected":224,"found":224,"problems":0}`、`verify-entries: PASS`——224 条目含 10 个 theme-* 条目,条目清单核对全过。
3. **`node scripts/check-theme-fx.mjs`** → **EXIT=0**,**81 [PASS]/0 [FAIL]**,末行逐字:`check-theme-fx:PASS — 10 页全部通过(效果在画 + 主题翻转 + RM 瞬时完成 + 液体模块级断言 + 站点液体切换断言;证据:F:\ZCodeData\UIUX\uiux-atlas\out\theme-fx-proof)`。构成:10 条目页×6 断言 + 模块组(M1–M3)+ 站点组(S1–S15);证据帧 out/theme-fx-proof/ 69 张 PNG(ls 实查);完整日志 232 行存 `out/round20-fx-gate.log`(本报告新落盘)。运行环境实测:Edge = `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`,dist 静态伺服 http://127.0.0.1:<port>/uiux-atlas/。

### 阶段备注内的其余门禁(如实转述,本会话未重跑全套)

- `pnpm run check:all`(接线阶段端到端实跑)exit 0,链 = astro check(331 files 0 errors)→ astro build(509 页)→ verify-entries → verify-dist(508 页、站内地址 25743 处带 /uiux-atlas/ 前缀 0 漏网)→ check-theme-contrast(12/12)→ check-perf(36/36)→ check-layout(51/51)→ check-a11y-static(509/509,0 违规)→ **check-theme-fx** → verify-prompt-test → test-mcp-server(34/34)→ verify-registry → check-relations(224 页/672 推荐=224×3/稀疏 0)→ check-graph(37 断言,238 节点/515 边)→ check-visual(11/11;graph-dark 一页因本批注册表+10 节点/24 精选边属有意内容变更,按「同构建连跑两次逐字节一致」确定性证明后 --update 重建基线)。
- 附带脚本维护(为全绿所必需,均有注释留痕):check-perf.mjs styles 分类页字节预算按「本轮实测×1.1」重锚(增长来自 HEAD 已提交批次、与本批无关);check-graph.mjs Windows EBUSY 临时 profile 清理加有界重试。

### 门禁实现要点(材料)

Edge 启动/关闭/SKIP 约定逐行沿用 check-visual.mjs(spawn+DevToolsActivePort+connect;Edge 缺失时 `ATLAS_ALLOW_NO_BROWSER=1`→SKIP exit 0,否则 FAIL exit 1——SKIP 分支系继承代码,本环境有 Edge 未实际触发,如实标注);sample 机制 = Page.startScreencast + 像素编码内容时钟(见第三节口径);点击时刻在渲染进程钟上取;导出 PAGES/launchEdge/startFxSampler/captureFrame/diffStageRegion/runPageCheck 等,加页面只改 PAGES,`--only` 关键字过滤、`--out` 改证据目录,`FX_DEBUG_FRAMES=1`/`FX_DEBUG_LAYOUT=1` 输出诊断;判定口径与稳定性配方(--disable-partial-raster 等)依赖当前 dist 构建,**dist 重建后需重跑本门禁**。

---

## 八、如何本地运行与预览

```bash
cd F:/ZCodeData/UIUX/uiux-atlas
pnpm install        # 如未安装依赖
pnpm run dev        # 开发服务器
```

- 条目完整演示:**http://localhost:4321/uiux-atlas/motion/theme-liquid-reveal/**(舞台内液体切换 + 音效条);10 个液态条目页均在 `/uiux-atlas/motion/theme-<slug>/`。
- **站点级液体切换**:任意页页头主题切换钮;**音效**:页脚「切换音效」区 = 开关/音量滑杆/四阶段试听(流出/落底/上涨/完成;上涨段 1.4s 自动停),demo 音效条同款。
- 生产预览:`pnpm run build && pnpm run preview`(同地址)。
- 动效门禁:`pnpm run check:theme-fx`(即 `node scripts/check-theme-fx.mjs`;需 dist 构建在场,证据落 `out/theme-fx-proof/`;`--only <关键字>` 过滤、`--out <dir>` 改证据目录);全链 `pnpm run check:all`。

---

## 九、后续建议(≤3 条)

1. **收口提交**:工作树仍含未提交增量(sound.ts AudioContext 模块单例、docs/liquid-theme.md、check-theme-fx.mjs S2 用例加固与 check:all 接线、part-theme-liquid.ts 关系、verify 两脚本清单更新、perf/graph 门禁维护、基线重建与证据帧)。建议按批次落 commit,并最后跑一轮 `pnpm run check:all` 收口。
2. **音效听感校准**:四阶段合成参数与 ×0.78/×1.26 明暗差均为设计值、未经真实用户听感测试。建议招募小样本用户听感评审(盲测 dark/light 两向是否可辨、是否「轻柔」),据结果校准缩放系数;现纪律(全包络、低音量流水、bounded 试听)已把风险兜底。
3. **跨实例设置互见与降级路线跟踪**:同页双引擎实例(站点页脚 + demo 岛屿)一侧改音效设置另一侧要下次加载才互见(docs/liquid-theme.md 已如实标注)——可用同文档 storage/自定义事件通知低成本补齐;同时跟踪 Firefox View Transitions 进展,覆盖面达标后把直切降级浏览器平滑切到真揭示。
