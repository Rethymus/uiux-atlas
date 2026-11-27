import type { CuratedRelation } from "../relations";

/**
 * 精选关系 part · materials + color 后段 + 本批稀疏缺口(motion/styles/type 余量)
 * —— 分文件填充层(批次 b34-relations-materials):relations.ts 的
 * curatedRelations 在构建期把本文件与其余四个 part 合并进注册表,既有内联
 * 内容原位保留、不搬动。条目覆盖 scripts/check-relations.mjs --gaps 清单:
 * 每条目补到面板 ≥3 条可用推荐;边仅存单向(同一无序条目对不重复建边),
 * 反向侧由 relations.ts 的 reverse 推导层自动给出。
 *
 * 填写纪律(违反任一条会在 astro build 失败 —— 见 relations.ts 的
 * assertRelationsValid 与 assertCuratedEvidence):
 *  · kind 用判定句式:requires =「读 A 之前必须理解 B」、extends =「A 读完后,B 是自然的下一步」、
 *    pairs-with =「A 与 B 常一起用」、contrasts =「A 与 B 易混/二选一」;
 *  · why 双语一句话,必须承诺目标页内容(禁止「更多/相关」空词单独成理由);
 *  · evidence 必填(新增精选关系硬性要求):目标条目 zh.mdx 或 schema.json 的
 *    逐字引文,≤60 字符,空白归一后做子串匹配,不命中即构建失败,
 *    报错写明本 part 文件 / from / to / 引文原文;
 *  · 数量纪律:每条目 requires ≤2、其余合计 ≤5;
 *  · 不指向自身;不与既有精选(relations.ts 内联 + 其余 part)重复建边
 *    (边仅存单向,同一无序条目对不重复)。
 */
export const partMaterialsColor: Record<string, CuratedRelation[]> = {
  /* ── color(缺口:brand +1 / color-functions +2 / oklch-conversion +2 /
          status +3;light-dark、m3-dynamic-color、radix、rule-60 靠反向入边)── */

  "color/brand-color-system": [
    {
      slug: "color/status-color-system",
      kind: "pairs-with",
      why: {
        zh: "品牌色管线的收尾一站:四态状态色按同一套「同色相派生 + 整组重跑 AA」纪律从品牌色重建,demo 逐态实时复核。",
        en: "The last stop of the brand pipeline: the four status states rebuild from the brand hue under the same derive-then-audit discipline, checked live per state.",
      },
      evidence: "品牌换肤后重建状态色:四态从各自色相重新派生并整组重跑 AA",
    },
    {
      slug: "color/rule-60-30-10",
      kind: "pairs-with",
      why: {
        zh: "派生出的角色色怎么分配比重:60% 主导铺画布、30% 辅助撑表面、10% 强调做焦点的预算口诀,给品牌色一套占比纪律。",
        en: "How the derived roles share the canvas: the 60/30/10 budget mantra gives the brand color a proportion discipline.",
      },
      evidence: "60% 主导色铺画布、30% 辅助色撑表面、10% 强调色做焦点",
    },
    {
      slug: "color/m3-dynamic-color",
      kind: "contrasts",
      why: {
        zh: "派生管线的平台版对照:自建 tone 阶逐档验证,还是交给 M3 从 source 色相展开五板再映射角色——两条路线二选一。",
        en: "The platform twin of your pipeline: hand-build tone steps with audits, or let M3 expand five palettes from a source hue and map roles — pick one route.",
      },
      evidence: "从一个 source 色相出发,按变体配方展开 5 个调色板",
    },
  ],

  "color/color-functions": [
    {
      slug: "color/multi-theme-tokens",
      kind: "pairs-with",
      why: {
        zh: "相对颜色语法的主题层落点:换肤只换 primitive 变量、语义层用 color-mix 现场重派生——声明式派生的完整管线。",
        en: "Where relative color lands in theming: re-skinning swaps one primitive variable while the semantic layer re-derives live with color-mix — declarative derivation end to end.",
      },
      evidence: "语义层用 color-mix 现场重派生",
    },
    {
      slug: "color/semantic-token-layers",
      kind: "pairs-with",
      why: {
        zh: "派生色收敛到哪里:三层引用链让组件只认语义名,硬编码 hex 在语义层就没有位置。",
        en: "Where derived colors converge: the three-layer chain makes components reference semantic names only, leaving no room for hard-coded hex.",
      },
      evidence: "组件只认语义名,换一张映射表就得到 9 套主题",
    },
  ],

  "color/oklch-conversion": [
    {
      slug: "color/oklch-workflow",
      kind: "extends",
      why: {
        zh: "矩阵推导读完,看这组数字在设计里怎么用:固定 L 只调 C/H 的选色工作流,把感知均匀变成可预测的对比度。",
        en: "After the matrix math, see how the numbers get used: the fixed-L picking workflow turns perceptual uniformity into predictable contrast.",
      },
      evidence: "固定 L 只调 C/H,让对比度可预测、色板可推导",
    },
    {
      slug: "principles/contrast-ratio-formula",
      kind: "pairs-with",
      why: {
        zh: "同一段数学的两次出场:γ 解码既是 sRGB→OKLab 管线的第一步,也是 WCAG 相对亮度的第一步——两页互为对账。",
        en: "One piece of math, two appearances: gamma decode opens both the sRGB-to-OKLab pipeline and WCAG relative luminance — the two pages audit each other.",
      },
      evidence: "8bit→[0,1]→γ 解码→0.2126R+0.7152G+0.0722B 相对亮度",
    },
  ],

  "color/status-color-system": [
    {
      slug: "color/radix-color-scale",
      kind: "pairs-with",
      why: {
        zh: "四态三件套的结构原型:底/边/字各占独立步位,正是 12 步色阶「底 1–3、边 6–8、字 11–12」的分档思路。",
        en: "The structural prototype of the state triple: bg/border/text on separate steps mirrors the 12-step scale's tiering.",
      },
      evidence: "步位即语义:1–2 背景、3–5 交互表面、6–8 边框、9–10 solid、11–12 文本",
    },
    {
      slug: "color/light-dark",
      kind: "pairs-with",
      why: {
        zh: "状态色双主题怎么写:四态三件套各配一对浅/深值,light-dark() 一行声明随系统外观自动切换。",
        en: "How status triples go dual-theme: each state's bg/border/text pairs up light/dark values with one light-dark() declaration.",
      },
      evidence: "一行声明随系统外观自动切换,免写媒体查询",
    },
  ],

  /* ── materials(缺口全部在本批;发光/雾度家族内部互连,反向入边互相补位)── */

  "materials/breathing-glow": [
    {
      slug: "styles/soft-glow-design",
      kind: "pairs-with",
      why: {
        zh: "呼吸辉光要挂在哪种设计语言里:柔光设计以「光」而非色块组织层级,每个发光元素都有单一方向光源。",
        en: "Which design language breathing glow belongs to: soft-glow organizes hierarchy with light, not blocks, and every glowing element has one directional source.",
      },
      evidence: "每个发光元素都有单一方向光源",
    },
    {
      slug: "materials/halo-glow-border",
      kind: "pairs-with",
      why: {
        zh: "通知点的两种发光常同框:呼吸管时间维度,光环描边管空间轮廓——1–2px 的 conic 环外溢成光晕。",
        en: "Two glows of a notification dot often combine: breathing owns time, the halo border owns contour — a 1–2px conic ring bleeding into a halo.",
      },
      evidence: "用 conic 渐变绘制 1–2px 环,再叠一层同源渐变的模糊副本外溢成「光晕」",
    },
  ],

  "materials/chromatic-edge": [
    {
      slug: "styles/cyberpunk",
      kind: "pairs-with",
      why: {
        zh: "色散边是赛博朋克「故障即氛围」的材质级实现:扫描线与 RGB 通道错位之外,真实光学也提供红蓝错位。",
        en: "The chromatic edge is cyberpunk's material-level glitch: beyond scanlines and RGB shifts, real optics supply the red-blue misalignment.",
      },
      evidence: "叠加扫描线、色差与 RGB 通道错位",
    },
    {
      slug: "materials/glass-text",
      kind: "extends",
      why: {
        zh: "容器级的色散边读完,接文字级:同一套 SVG 位移/双层副本路线缩到字形,红蓝错位出现在笔画边缘上。",
        en: "After container-level fringing, go character-level: the same SVG-displacement and double-copy routes shrink onto glyphs.",
      },
      evidence: "把玻璃色散边从容器缩到字形上",
    },
  ],

  "materials/clear-frost": [
    {
      slug: "materials/mist-glass",
      kind: "contrasts",
      why: {
        zh: "磨砂密度轴的两端易混:超薄磨砂让背景尽量原样透过,高雾度只留色温不留信息——选型先定这一档。",
        en: "Two ends of the frost-density axis: ultra-thin frost passes the backdrop through nearly intact, high haze keeps only the color temperature.",
      },
      evidence: "与清透磨砂是同一根轴的对数两端",
    },
    {
      slug: "materials/swiftui-materials",
      kind: "pairs-with",
      why: {
        zh: "超薄档的官方对应物:ultraThinMaterial 与 Liquid Glass clear 变体的参数语义,六档磨砂表里查得到。",
        en: "The official counterpart of the ultra-thin tier: ultraThinMaterial and Liquid Glass clear semantics, findable in the six-frost table.",
      },
      evidence: "六档背景材质(ultraThin…ultraThick、bar)",
    },
  ],

  "materials/depth-of-field": [
    {
      slug: "materials/filter-functions",
      kind: "pairs-with",
      why: {
        zh: "景深分层的引擎件:远景的 blur + saturate 调制走的是元素自身滤镜链,函数语义与链序在滤镜函数族条目。",
        en: "The engine of depth layering: the far layers' blur + saturate ride the element's own filter chain — semantics and order live in filter-functions.",
      },
      evidence: "blur / brightness / contrast / hue-rotate 等十枚函数",
    },
    {
      slug: "motion/parallax",
      kind: "pairs-with",
      why: {
        zh: "深度线索的另一条路:景深用清晰度差分层,视差用滚动速率差分层——两种「伪 3D」常叠着用。",
        en: "The other depth cue: depth of field layers by sharpness, parallax by scroll-rate difference — the two pseudo-3D tricks stack well.",
      },
      evidence: "多层滚动速率差制造深度",
    },
  ],

  "materials/dimming-layer": [
    {
      slug: "motion/scroll-overflow",
      kind: "pairs-with",
      why: {
        zh: "同一张弹层的两道隔离:遮罩管视觉,overscroll-behavior 管滚动链——弹层打开时的背景锁在专门条目。",
        en: "Two isolations of one dialog: the veil owns vision, overscroll-behavior owns the scroll chain — the background lock has its own entry.",
      },
      evidence: "overflow:hidden 的容器恒在边界,天生可当弹层打开时的背景锁",
    },
    {
      slug: "motion/overlay-entrance",
      kind: "pairs-with",
      why: {
        zh: "遮罩与面板同台演出:压暗层淡入的同时,浮层按 scale 0.95 + opacity 0 的初态弹入——一套时序两个角色。",
        en: "The veil and the panel share one timeline: while the dimmer fades in, the overlay springs from scale 0.95 + opacity 0.",
      },
      evidence: "浮层从触发钮弹入的事实标准:初态 scale 0.95 + opacity 0",
    },
  ],

  "materials/gel-material": [
    {
      slug: "styles/claymorphism",
      kind: "pairs-with",
      why: {
        zh: "同为「充气」体积暗示:黏土用粉彩底与双内阴影浮出页面,凝胶用半透明糖色与高光内衬——哑光与透光两条路线。",
        en: "Two inflatable volume cues: clay floats on pastel fills with double inset shadows, gel on translucent candy with a glossy lining — matte vs translucent.",
      },
      evidence: "粉彩底、超大圆角、双内阴影+外投影做出的「充气黏土」质感",
    },
    {
      slug: "motion/swiftui-spring",
      kind: "pairs-with",
      why: {
        zh: "果冻按压回弹的手感账:overshoot 回弹要一颗欠阻尼弹簧,response/dampingFraction 两个参数就是账本。",
        en: "The feel ledger of jelly rebound: an overshooting bounce needs an underdamped spring — response and dampingFraction are the ledger.",
      },
      evidence: "dampingFraction 是相对临界阻尼的比例",
    },
    {
      slug: "motion/haptics-web",
      kind: "pairs-with",
      why: {
        zh: "按压 squash 回弹常配一段触觉脉冲:Web 唯一通道是 navigator.vibrate,段数语义对齐 HIG 三类预设。",
        en: "Squash-and-rebound often pairs with a haptic pulse: navigator.vibrate is the web's only channel, its segments aligned to HIG's three presets.",
      },
      evidence: "段数语义可对齐 HIG 三类预设(Selection 单脉冲 / Success 两段 / Error 四段)",
    },
  ],

  "materials/glass-text": [
    {
      slug: "materials/filter-functions",
      kind: "pairs-with",
      why: {
        zh: "文字透镜的位移走滤镜路线:SVG 原语经 filter: url() 挂载,与 CSS 十枚函数族同属一个属性的两套词汇。",
        en: "The text lens rides the filter route: SVG primitives mount via filter: url() — the same property, a second vocabulary beside the ten CSS functions.",
      },
      evidence: "作用于元素自身的 filter 函数族",
    },
    {
      slug: "materials/blend-modes",
      kind: "pairs-with",
      why: {
        zh: "假位移路线的合成器:字形副本色相错开后用 screen 混合叠印——混合模式把红蓝折射率差近似出来。",
        en: "The faux route's compositor: hue-shifted glyph copies stack with screen blending — blend modes approximate the red-blue refraction gap.",
      },
      evidence: "经 mix-blend-mode(元素与其背景)或 background-blend-mode(同一元素的多层背景)叠加",
    },
  ],

  "materials/halo-glow-border": [
    {
      slug: "materials/specular-highlight",
      kind: "pairs-with",
      why: {
        zh: "边缘受光的两条画法:conic 光环用锐利层做线,镜面高光用 inset 顶缘高光带——同一道「天光」两种落笔。",
        en: "Two ways to draw edge light: the conic ring's sharp layer vs the specular's inset top band — one skylight, two strokes.",
      },
      evidence: "静态版是 inset 顶缘高光带 + 同色 hairline",
    },
    {
      slug: "styles/soft-glow-design",
      kind: "pairs-with",
      why: {
        zh: "把光环放回暗场语言里用:柔光设计以光分层、光色与内容主色同族,光环的模糊层外溢也要守同一光源。",
        en: "Use the halo inside the dark-scene language: soft-glow tiers by light with glow hue in the content's family — the halo's blurred layer obeys the same source.",
      },
      evidence: "以「光」而非「色块」组织层级的暗场设计语言",
    },
  ],

  "materials/inner-glow-panel": [
    {
      slug: "styles/soft-glow-design",
      kind: "pairs-with",
      why: {
        zh: "内泛光是柔光设计语言里的静音档:暗场容器不向外溢光,只留上沿受光与下沿环境暗。",
        en: "Inner glow is the quiet tier of the soft-glow language: dark containers keep light in — a lit top edge and an ambient-dark bottom.",
      },
      evidence: "每个发光元素都有单一方向光源",
    },
    {
      slug: "materials/breathing-glow",
      kind: "contrasts",
      why: {
        zh: "发光方向二选一:内泛光把光关在面板内部当「静音版」,呼吸辉光让光斑以 2–6s 周期向外往复——一静一动。",
        en: "Pick a glow direction: inner glow locks light inside the panel (the muted take), breathing glow pulses outward on a 2–6s cycle — still vs alive.",
      },
      evidence: "柔和光斑以 2–6s 周期在 alpha/blur 上往复",
    },
  ],

  "materials/iridescent-glass": [
    {
      slug: "materials/halo-glow-border",
      kind: "pairs-with",
      why: {
        zh: "同一配方的两个尺度:conic 渐变双实例在光环条目做「锐利层做线、模糊层做光」,在面板上长成虹彩材质。",
        en: "One recipe, two scales: the conic double-instance draws a sharp line plus blurred halo on borders, and grows into a panel-wide iridescent material.",
      },
      evidence: "同一渐变的双实例:锐利层做线,模糊层做光",
    },
    {
      slug: "styles/holographic-chrome",
      kind: "pairs-with",
      why: {
        zh: "薄膜干涉的两个实现档:条目用缓慢流转的 conic 结构色,全息虹彩用跨色相光谱渐变模拟衍射薄膜。",
        en: "Two tiers of thin-film interference: drifting conic structural color here, cross-hue spectral gradients standing in for diffraction there.",
      },
      evidence: "全息虹彩用跨色相光谱渐变模拟衍射薄膜",
    },
  ],

  "materials/mist-glass": [
    {
      slug: "materials/smoked-glass",
      kind: "contrasts",
      why: {
        zh: "同一根密度轴的暗色端:高雾度亮场只留色温,黑玻璃深色基底连信息都不透——亮暗两端对照选型。",
        en: "The dark end of the same density axis: bright high haze keeps only color temperature, smoked glass gives up information entirely.",
      },
      evidence: "深色基底 + 顶部拉丝高光 + 极低透底的「黑色玻璃」",
    },
    {
      slug: "materials/backdrop-filter",
      kind: "pairs-with",
      why: {
        zh: "重度均质化的引擎就是 backdrop-filter:大半径 blur 加降饱和,把「身后」内容压成只剩色温。",
        en: "The engine of heavy homogenization is backdrop-filter: a large blur with desaturation compresses what's behind into color temperature only.",
      },
      evidence: "blur + saturate + brightness 三件套",
    },
  ],

  "materials/paper-texture": [
    {
      slug: "styles/skeuomorphism",
      kind: "pairs-with",
      why: {
        zh: "纸纹正是拟物材质清单的一员:feTurbulence 噪点、细网格与套印错位,给回潮的材质家族提供哑光纸面。",
        en: "Paper grain is a member of the skeuomorphic material list: feTurbulence noise, hairline grids and misregistered prints supply the matte paper.",
      },
      evidence: "材质贴图(皮革/拉丝金属/纸纹/木纹)",
    },
    {
      slug: "styles/maximalism",
      kind: "pairs-with",
      why: {
        zh: "riso 双色套印的 multiply 错印是「叠印」语法的最小实现:两层错位已成立,叠满三层即极繁的图案场。",
        en: "Riso's two-plate multiply misprint is the minimal form of overprint: two offset layers already work — stack to three and it becomes maximalism's motif field.",
      },
      evidence: "≥3 层图案叠印",
    },
  ],

  "materials/smoked-glass": [
    {
      slug: "materials/specular-highlight",
      kind: "pairs-with",
      why: {
        zh: "黑玻璃的「厚」感来源之一:顶部拉丝高光正是 inset 顶缘高光带在深色基底上的用法。",
        en: "One source of black glass's thickness: the brushed top highlight is the inset top-edge band at work on a dark base.",
      },
      evidence: "静态版是 inset 顶缘高光带 + 同色 hairline",
    },
    {
      slug: "styles/soft-glow-design",
      kind: "contrasts",
      why: {
        zh: "暗场的两种立场二选一:柔光设计让面板自发光、以光分层;黑玻璃把光挡在外面、以密度分层。",
        en: "Two dark-scene stances: soft-glow makes panels emit and tiers by light; smoked glass keeps light out and tiers by density.",
      },
      evidence: "以「光」而非「色块」组织层级的暗场设计语言",
    },
  ],

  "materials/soft-glow-glass": [
    {
      slug: "materials/breathing-glow",
      kind: "pairs-with",
      why: {
        zh: "泛光的时间化就是呼吸:静态 bloom 加上 2–6s 的 alpha/blur 往复,面板从「发光」变成「呼吸」。",
        en: "Breathing is bloom over time: add a 2–6s alpha/blur cycle to static bloom and the panel stops just glowing — it starts breathing.",
      },
      evidence: "柔和光斑以 2–6s 周期在 alpha/blur 上往复",
    },
    {
      slug: "materials/inner-glow-panel",
      kind: "contrasts",
      why: {
        zh: "同是玻璃面板的发光,方向相反:渗光/泛光向外,内泛光把光关在内部——发光层的两个音量档。",
        en: "Two volume levels of a glowing panel: bleed and bloom face outward, inner glow keeps light locked inside.",
      },
      evidence: "不发外光,光被「关在」面板内部",
    },
  ],

  /* ── styles/motion 既有条目的追加边(来源条目面板已满,边为缺口目标供反向推荐)── */

  "styles/soft-glow-design": [
    {
      slug: "materials/soft-glow-glass",
      kind: "extends",
      why: {
        zh: "风格语言读完接材质实现件:渗光/泛光/受光亮边三件套,让面板自己成为场景里的光源。",
        en: "After the style language, the material implementation: the bleed, bloom and lit-edge trio makes the panel a light source of its own.",
      },
      evidence: "面板自己成为场景里的光源之一",
    },
  ],

  "styles/bento-grid": [
    {
      slug: "motion/count-up",
      kind: "pairs-with",
      why: {
        zh: "bento 指标卡的数据登场仪式:数值从 0 滚到终点的计数动画,正是仪表盘指标的标配。",
        en: "The data entrance ritual of bento stat cards: the count-up from zero to the final value is the dashboard-metric standard.",
      },
      evidence: "仪表盘指标的标配",
    },
  ],

  "motion/scroll-driven-animations": [
    {
      slug: "motion/stagger-orchestration",
      kind: "pairs-with",
      why: {
        zh: "滚动侧读完看编排侧的边界:长列表(>20 项)整段 stagger 尾部等待线性增长,分界与参数轴在专门条目。",
        en: "After the scroll side, the orchestration boundary: whole-list stagger beyond ~20 items grows tail waits linearly — the cutoff and math live in stagger.",
      },
      evidence: "长列表(>20 项)慎用整段 stagger——尾部等待时间线性增长",
    },
  ],

  /* ── type(七个零推荐条目 + fluid-type-scale;韵律/字阶子网内部互连)── */

  "type/cjk-typography": [
    {
      slug: "type/measure-line-length",
      kind: "pairs-with",
      why: {
        zh: "中文字框方正使「字符数」即「字数」,45–90 字符口径可按字数折算——但中文行长指导值,目标条目如实标注未核实。",
        en: "Square CJK glyphs make character count = glyph count, so the 45–90-character rule converts per glyph — though the entry flags its Chinese line-length guidance as unverified.",
      },
      evidence: "平均行长保持 45–90 字符(含空格)",
    },
    {
      slug: "type/text-wrap-balance",
      kind: "pairs-with",
      why: {
        zh: "中文断行自带禁则(句号不落行首),balance 再叠一层各行均衡——标题断行的两道工序可以同开。",
        en: "CJK line breaking carries its own kinsoku rules; balance adds line-evening on top — the two passes can run together on headings.",
      },
      evidence: "balance 让各行字数尽量均衡(短文本专用,Chromium ≤6 行/Firefox ≤10 行)",
    },
  ],

  "type/drop-cap-initial": [
    {
      slug: "type/vertical-rhythm",
      kind: "pairs-with",
      why: {
        zh: "首字下沉的「占据 N 行」就是行高单元语言:initial-letter 按行数占位,天然要在纵向韵律里对账。",
        en: "A drop cap's 'span N lines' is line-height-unit language: initial-letter occupies by line count and must reconcile with vertical rhythm.",
      },
      evidence: "以正文行高为基本单元:标题行高反推(单元 ÷ 字号)、间距取整倍数",
    },
    {
      slug: "type/display-typography",
      kind: "pairs-with",
      why: {
        zh: "首字是展示级待遇:字号按行数放大、字重加粗——大字号的字距与行高纪律在展示排版条目。",
        en: "The initial letter gets display treatment: scaled by line count and bolded — the tracking and leading rules for large type live in display typography.",
      },
      evidence: "字号越大字距越紧(SF Pro 官方曲线)、行高比越低",
    },
  ],

  "type/font-pairing": [
    {
      slug: "type/variable-fonts",
      kind: "pairs-with",
      why: {
        zh: "单字族策略的字重实验靠真轴:Inter Variable 的 wght 轴驱动 300–900 连续变化,替代合成加粗。",
        en: "The single-family weight experiment rides a real axis: Inter Variable's wght drives 300–900 continuously instead of synthetic bold.",
      },
      evidence: "一个字体文件携带连续轴:font-variation-settings 拨动 wght/opsz",
    },
    {
      slug: "type/cjk-typography",
      kind: "pairs-with",
      why: {
        zh: "搭配的中文一侧:字族分工之外,中文正文还有缩进、对齐、中西间距、标点挤压四条自己的规矩。",
        en: "The Chinese side of pairing: beyond family roles, Chinese body text carries its own four rules — indent, justification, script spacing, punctuation squeeze.",
      },
      evidence: "段首缩进 2 字、两端对齐、中西文自动间距(≤¼ 汉字宽)、标点挤压",
    },
    {
      slug: "styles/classic-brutalism",
      kind: "pairs-with",
      why: {
        zh: "配字的零依赖极值:经典粗野停在系统默认字(Times New Roman 系)实现「零字体下载」,越过这条边界,配字问题本身消失了。",
        en: "The zero-dependency extreme of font choice: classic brutalism stops at the system default face for zero font downloads — past this boundary the pairing question disappears.",
      },
      evidence: "系统默认字体(Times New Roman 系)、黑白灰单色、直角矩形、裸功能、模块化重复",
    },
  ],

  "type/fluid-type-scale": [
    {
      slug: "type/modular-scale-math",
      kind: "extends",
      why: {
        zh: "clamp 字阶用起来之后,补它的数学底座:size(n)=base×ratioⁿ 的几何级数与 Utopia 流体公式的推导。",
        en: "Once the clamp scale is in use, its math base: the size(n)=base×ratioⁿ series and the Utopia fluid formula, derived.",
      },
      evidence: "Utopia 流体 clamp——斜率走 vw、截距藏 rem、两端钳制",
    },
  ],

  "type/modular-scale-math": [
    {
      slug: "type/fluid-spacing",
      kind: "pairs-with",
      why: {
        zh: "字阶的流体公式同样管间距:--space-3xs…3xl 令牌沿视口线性伸缩,一端定值、中间插值。",
        en: "The type scale's fluid formula also governs spacing: --space-3xs…3xl tokens scale linearly with the viewport — one end fixed, interpolated between.",
      },
      evidence: "间距令牌也走 clamp:--space-3xs…3xl 沿视口线性伸缩",
    },
    {
      slug: "type/rhythm-formula",
      kind: "pairs-with",
      why: {
        zh: "字阶的几何级数与行高的基线倍数是同一门「倍数学」:层级向上乘比率,行盒按基线半格吸附。",
        en: "The scale's geometric series and line-height's baseline multiples are the same mathematics of ratios: hierarchy multiplies upward, line boxes snap to half-steps.",
      },
      evidence: "行高 × 字号 = 基线倍数:先按密度算 lh = fs×m",
    },
  ],

  "type/small-caps-features": [
    {
      slug: "type/tabular-numbers",
      kind: "pairs-with",
      why: {
        zh: "同一套 font-variant 高层机制:小型大写之外,表格数字也是 OpenType 特性(tnum),等宽让列对齐与计数不抖。",
        en: "One font-variant mechanism, two features: beyond small caps, tabular figures are the tnum OpenType feature — equal widths keep columns and counters steady.",
      },
      evidence: "font-variant-numeric: tabular-nums 让每个数字占相同宽度",
    },
    {
      slug: "type/font-pairing",
      kind: "pairs-with",
      why: {
        zh: "同是「选字体」的决策场景:pairing 讲对比与职责分离(最多两种字体),特性表质量决定小型大写能不能落地。",
        en: "Both are font-choice decisions: pairing rules on contrast and role separation (two families max), while feature-table quality decides whether small caps land.",
      },
      evidence: "最多两种字体,第三种之前先问职责",
    },
  ],

  "type/text-wrap-balance": [
    {
      slug: "styles/editorial-magazine",
      kind: "pairs-with",
      why: {
        zh: "标题 balance 的排版语境:杂志级 headline 层级与 pull quote 的版面里,断行均衡是显学。",
        en: "The typographic home of balanced headlines: in a magazine's headline hierarchy and pull-quote spreads, evened line breaks are doctrine.",
      },
      evidence: "headline→standfirst→byline→body→caption 五级层级",
    },
    {
      slug: "type/fluid-type-scale",
      kind: "pairs-with",
      why: {
        zh: "流体标题的收尾一步:clamp 字阶让标题随视口伸缩,balance 保证每个宽度下的断行都均衡。",
        en: "The finishing step for fluid headings: the clamp scale lets headings resize with the viewport, and balance keeps every width's breaks even.",
      },
      evidence: "clamp(下限, rem+vw, 上限) 生成 --step-0..5 字阶",
    },
  ],

  "type/vertical-rhythm": [
    {
      slug: "type/baseline-grid",
      kind: "pairs-with",
      why: {
        zh: "纵向韵律的网格化执行:把行高单元落成固定步长(8px/半步 4px),再开可视化让偏离无处藏。",
        en: "Vertical rhythm's grid execution: turn the line-height unit into a fixed step (8px, half-step 4px) and overlay the visualization.",
      },
      evidence: "让垂直空间落在固定步长(如 8px,允许 4px 半步)上",
    },
    {
      slug: "type/modular-scale-math",
      kind: "pairs-with",
      why: {
        zh: "行高单元的倍数从哪来:字阶的几何级数 size(n)=base×ratioⁿ 是同一套倍数语言的字号侧。",
        en: "Where the rhythm unit's multiples come from: the scale's geometric series is the same ratio language on the type side.",
      },
      evidence: "size(n)=base×ratioⁿ 几何级数出层级",
    },
  ],

  /* ── type 既有条目的追加边(为缺口目标供反向推荐;来源面板已满不受影响)── */

  "type/rhythm-formula": [
    {
      slug: "type/vertical-rhythm",
      kind: "pairs-with",
      why: {
        zh: "行高公式的版面级应用:lh=fs×m 算出单元之后,标题反推、间距取整倍、行盒逐行叠加成整页韵律。",
        en: "The page-level application of the line-height formula: once lh=fs×m sets the unit, headings back-solve and spacing rounds into a full-page rhythm.",
      },
      evidence: "以正文行高为基本单元:标题行高反推(单元 ÷ 字号)、间距取整倍数",
    },
    {
      slug: "type/cjk-typography",
      kind: "pairs-with",
      why: {
        zh: "行高公式的中西文分岔:中文段首缩进、两端对齐与标点挤压各有硬约束,clreq 四件套逐条落地。",
        en: "Where the line-height formula forks for CJK: Chinese indent, justification and punctuation squeeze each carry hard rules, landed via the clreq quartet.",
      },
      evidence: "段首缩进 2 字、两端对齐、中西文自动间距(≤¼ 汉字宽)、标点挤压",
    },
  ],

  "type/measure-line-length": [
    {
      slug: "type/text-wrap-balance",
      kind: "pairs-with",
      why: {
        zh: "行长定宽之后断行的最后一道工序:balance 均衡标题各行,pretty 给长正文防孤行。",
        en: "The last pass after fixing the measure: balance evens heading lines, pretty guards long body text against orphans.",
      },
      evidence: "balance 让各行字数尽量均衡(短文本专用,Chromium ≤6 行/Firefox ≤10 行)",
    },
  ],

  "styles/editorial-magazine": [
    {
      slug: "type/drop-cap-initial",
      kind: "pairs-with",
      why: {
        zh: "杂志开篇的首字下沉落地件:initial-letter 占多行、正文环绕,不支持时退 ::first-letter + float。",
        en: "Where the magazine's opening drop cap lands: initial-letter spans lines with text wrap, falling back to ::first-letter + float.",
      },
      evidence: "initial-letter 让段落首字占据多行并让正文环绕",
    },
    {
      slug: "type/font-pairing",
      kind: "pairs-with",
      why: {
        zh: "五级层级的字体分工就是一套 pairing 实例:衬线展示字管调性、无衬线正文管阅读。",
        en: "The five-level hierarchy's family split is a pairing case study: serif display owns tone, sans body owns reading.",
      },
      evidence: "衬线 × 无衬线的对比搭配,或同字族多字重的单字族策略",
    },
  ],

  "type/variable-fonts": [
    {
      slug: "type/small-caps-features",
      kind: "pairs-with",
      why: {
        zh: "字体文件里的另一组开关:可变轴管连续字重,OpenType 特性表(smcp/liga/zero)管字形替换——两套系统。",
        en: "Another switchbank inside the font file: variation axes own continuous weight, OpenType feature tables (smcp/liga/zero) own glyph swaps — two systems.",
      },
      evidence: "font-variant-* 高层属性直连 OpenType 特性(smcp/c2sc/liga/zero…)",
    },
  ],

  "materials/grain-gradient": [
    {
      slug: "materials/paper-texture",
      kind: "pairs-with",
      why: {
        zh: "同一枚 feTurbulence 的两种用法:颗粒渐变用 contrast/brightness 推噪点杀色带,纸面用它铺哑光底纹。",
        en: "One feTurbulence, two uses: grain gradients push noise into anti-banding speckle, paper lays it down as matte tooth.",
      },
      evidence: "feTurbulence 噪点 + 细网格 + 双色版 multiply 错印",
    },
  ],
};
