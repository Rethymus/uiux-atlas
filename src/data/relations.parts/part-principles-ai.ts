import type { CuratedRelation } from "../relations";

/**
 * 精选关系 part · principles + components/ai(AI 界面子分组)—— 分文件填充层
 * (批次 b34-relations-principles:relations.ts 的 curatedRelations 在构建期把
 * 本文件与其余四个 part 合并进注册表,既有内联内容原位保留、不搬动。
 * 本批次目标:补齐 23 个稀疏条目(components/ai-* 6 条 + principles 17 条)的
 * 「下一步学什么」面板,每条 ≥3 条有依据推荐,不靠填充。)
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
 *
 * 本批建边依据(全部为两页互读的原句互证,不确定的关系未写):
 *  · AI 组 5 条:answer-states 页「与 AI 流式响应的衔接」、suggestion-chips 页
 *    「时序契约」、streaming-table 页「与 AI 流式响应的分工」、generative-ui 与
 *    thinking-indicator 共享 reasoning.tsx 的 AUTO_CLOSE_DELAY、thinking-indicator
 *    页「与 Doherty 阈值的关系」——且全部避开各条目的 path-next 目标
 *    (AI 界面工程路径的相邻步),否则反向推荐会与路径下一站去重合并;
 *  · principles 组 30 条:优先缺口条目互连(一条边补两个面板),边表按
 *    「面板取数 curated.slice(0,2) + 反向」核算过每条目 ≥3 条可用推荐;
 *    唯一既有内联邻边 motion/progress-motion ↔ goal-gradient 未重复建边。
 */
export const partPrinciplesAi: Record<string, CuratedRelation[]> = {
  /* ── components/ai-*:AI 界面工程路径 6 条目的互连(避开 path-next 相邻步)── */

  "components/ai-streaming-response": [
    {
      slug: "components/ai-answer-states",
      kind: "extends",
      why: {
        zh: "流式管道读完后接安全终局:refusal/error 卡就是流被打断时的落点——拒答按普通消息位渲染、重试出口必在,是管道的收官一课。",
        en: "After the streaming pipeline, its safe terminations: refusal/error cards are where an interrupted stream lands — refusal renders as a normal message slot with a retry exit, the pipeline's closing lesson.",
      },
      evidence: "安全态打断流时,流式状态机从 streaming 直接落 refusal/error 终态",
    },
  ],

  "components/ai-thinking-indicator": [
    {
      slug: "principles/doherty-threshold",
      kind: "pairs-with",
      why: {
        zh: "思考指示器的形态升降级就按 NN/g 三限画档(0.1/1/10s),而 1s 恰是 Doherty 阈值的邻居——两条时间线在等待分层上互补成套。",
        en: "The thinking indicator's form tiers follow NN/g's three limits (0.1/1/10s), and 1s sits right at Doherty's doorstep — the two timelines complement each other as one wait-layering kit.",
      },
      evidence: "0.1s 内感觉「瞬时」、1s 内保持思路、10s 是注意力上限",
    },
  ],

  "components/ai-generative-ui": [
    {
      slug: "components/ai-thinking-indicator",
      kind: "pairs-with",
      why: {
        zh: "工具卡与思考步骤卡是同一套语法的两块面板:完成 1s 自动收起(AUTO_CLOSE_DELAY)与「仅收起一次」直接同源,流中自动展开也共享。",
        en: "Tool cards and thinking step cards are two panels of one grammar: the 1s auto-collapse (AUTO_CLOSE_DELAY) and collapse-once rule share a source, and so does auto-open during streaming.",
      },
      evidence: "**AUTO_CLOSE_DELAY = 1000ms**(reasoning.tsx 源码常量,仅自动收起一次)",
    },
  ],

  "components/ai-streaming-table": [
    {
      slug: "components/ai-streaming-response",
      kind: "pairs-with",
      why: {
        zh: "表格块与正文块在流式管线上分工作业:正文按闭合态渲染、块级 memo 稳定已完成段——表格行的生长接的是同一台文本到达状态机。",
        en: "Table blocks and prose blocks split the streaming pipeline: prose renders by closed-state with block memo keeping finished paragraphs stable — table rows grow on the same text-arrival state machine.",
      },
      evidence: "渲染层必须「按闭合态渲染」而不是报错或闪烁(Streamdown 官方问题定义)",
    },
  ],

  "components/ai-suggestion-chips": [
    {
      slug: "components/ai-streaming-response",
      kind: "pairs-with",
      why: {
        zh: "chips 是流结束后的路标层:光标只在 streaming 态挂在最后一条消息上,流一结束就该整组换牌——换牌纪律以流式侧的状态为锚。",
        en: "Chips are the post-stream signpost layer: the caret hangs only on the last message while streaming, and once it ends the whole set should swap — the swap discipline anchors on the stream side's state.",
      },
      evidence: "仅 isAnimating 且 streaming 时显示,官方建议只对最后一条 assistant 消息显示",
    },
  ],

  /* ── principles:定律互连(缺口条目彼此相连,一条边补两个面板)── */

  "principles/aesthetic-usability": [
    {
      slug: "principles/wcag-checklist",
      kind: "pairs-with",
      why: {
        zh: "审美可用性效应要在测试规程里设防:首轮可用性测试用未抛光稿,好评不能替代 1.4.3 的 4.5:1 对比度法定线——美观不再能掩盖问题。",
        en: "The aesthetic-usability effect needs guards in the test protocol: run first-round tests on unpolished wireframes — good scores never replace the 4.5:1 legal line of SC 1.4.3; beauty stops masking problems.",
      },
      evidence: "对比度(最低):文本 ≥ 4.5:1",
    },
    {
      slug: "principles/doherty-threshold",
      kind: "pairs-with",
      why: {
        zh: "缺陷档 slow-response 把成功反馈拖到 900ms,就是一台小型 Doherty 实验——精修侧的感知分也扛不住「等一下再点」的迟滞。",
        en: "The slow-response handicap drags success feedback to 900ms — a miniature Doherty experiment: even the polished side's perceived score can't survive the wait-then-click lag.",
      },
      evidence: "700ms 时开始出现「等一下再点」的迟滞",
    },
  ],

  "principles/apg-patterns": [
    {
      slug: "principles/keyboard-navigation",
      kind: "extends",
      why: {
        zh: "读完 30 个模式的三段规范,到键盘导航条目看惯例跑起来的现场:roving tabindex、focus≠selected、Esc 释放困焦并归还焦点。",
        en: "After the 30 patterns' three-section specs, watch the conventions run live in the keyboard-navigation entry: roving tabindex, focus≠selected, and Esc releasing the trap back to the opener.",
      },
      evidence: "roving tabindex(活动项 `tabindex=0`、其余 `-1`)",
    },
    {
      slug: "principles/wcag-checklist",
      kind: "pairs-with",
      why: {
        zh: "APG 卡片的 roles 与 states & properties 三段规范,就是清单「健壮」组 4.1.2(名称/角色/值)的实现手册——动手前查、照抄即过。",
        en: "The APG card's roles and states & properties sections are the field manual for the checklist's Robust row 4.1.2 (name/role/value) — look it up before building, copy it and it passes.",
      },
      evidence: "健壮 2 条(4.1.2、4.1.3)",
    },
  ],

  "principles/doherty-threshold": [
    {
      slug: "principles/peak-end-rule",
      kind: "pairs-with",
      why: {
        zh: ">10s 的等待给完进度还要给「完成后的收尾」——峰终定律正是那条收尾法则:提交成功页与任务完成态值得独立打磨,不顺手带过。",
        en: "Waits beyond 10s need progress plus a designed finish — peak-end is that finish rule: success pages and completion states deserve their own polish, never an afterthought.",
      },
      evidence: "提交成功页、任务完成态、退出确认都值得独立打磨",
    },
  ],

  "principles/fitts-law": [
    {
      slug: "principles/wcag-checklist",
      kind: "pairs-with",
      why: {
        zh: "48dp 是生产参照、24×24 CSS px 是 SC 2.5.8 的法定下限——清单页自己写明「一软一硬互为补充」,目标尺寸的两把尺在这里对表。",
        en: "48dp is the production reference, 24×24 CSS px the legal floor of SC 2.5.8 — the checklist page itself calls them soft and hard complementing each other: the two rulers of target size meet here.",
      },
      evidence: "给指针目标设 24×24 CSS px 法定下限——fitts-law 条目的 48px 是更宽松的生产参照",
    },
    {
      slug: "principles/aesthetic-usability",
      kind: "pairs-with",
      why: {
        zh: "Fitts 的误点数据与「美观容忍」实验互补成对:小目标拉高误点后,精修卡片的感知分跌得更少——缺陷对两侧等量注入才隔离得出审美容忍。",
        en: "Fitts's miss data pairs with the beauty-tolerance experiment: after small targets raise misses, the polished card's perceived score drops less — only equal handicap injection on both sides isolates that tolerance.",
      },
      evidence: "small-target = 按钮 18px 高",
    },
    {
      slug: "principles/jakobs-law",
      kind: "pairs-with",
      why: {
        zh: "移动端底部主操作是两个定律的公约数:范式定了「高频沉底」的位置,Fitts 定了「做大」的拇指热区——同一段 tab bar 两个理由。",
        en: "The mobile bottom primary action is where both laws meet: convention fixes the high-frequency-sinks-to-bottom slot, Fitts fixes the enlarged thumb target — one tab bar, two justifications.",
      },
      evidence: "「高频导航沉底、5 个左右、图标+文字」是共同范式",
    },
  ],

  "principles/gestalt-proximity": [
    {
      slug: "principles/gestalt-similarity-closure",
      kind: "contrasts",
      why: {
        zh: "格式塔分组两条线索易混:接近性靠间距差(空间线索),相似性靠颜色/形状标记(特征线索)——两页的红线都是别让语义只活在视觉通道里。",
        en: "Two gestalt grouping cues are easy to confuse: proximity works by spacing gaps (spatial cue), similarity by color/shape marks (feature cue) — both pages draw the same red line: semantics must not live in vision alone.",
      },
      evidence: "相似负责「谁是一伙的」,闭合负责「残缺也能读」",
    },
    {
      slug: "principles/wcag-checklist",
      kind: "pairs-with",
      why: {
        zh: "间距分组要有语义兜底:清单「可感知」组的 1.3.1(信息关系)要求分组进结构而非只靠视觉——间距是轻分组,fieldset 才是完整答案。",
        en: "Spacing groups need a semantic floor: the Perceivable row 1.3.1 (info & relationships) wants grouping in structure, not vision alone — spacing is light grouping, fieldset completes it.",
      },
      evidence: "1.3.1、1.4.1、1.4.3 4.5:1、1.4.10 重排 320px",
    },
  ],

  "principles/gestalt-similarity-closure": [
    {
      slug: "principles/von-restorff",
      kind: "contrasts",
      why: {
        zh: "被标记行从多到一只剩一行时,相似性分组就滑进异类强调——参数表原话「冯·雷斯托夫效应的地盘」;反向纪律是同时只许一个异类。",
        en: "As marked rows shrink to one, similarity grouping slides into isolation emphasis — the parameter table's own words, von Restorff territory; the reverse discipline: only one oddball at a time.",
      },
      evidence: "多个元素同时「不一样」等于没有异类",
    },
    {
      slug: "principles/wcag-checklist",
      kind: "pairs-with",
      why: {
        zh: "闭合的错觉轮廓对读屏不存在,相似的分组要语义化——1.3.1 与 1.4.1 两条 SC 正是这两页 a11y 红线在清单里的落点。",
        en: "Closure's illusory contours don't exist for screen readers and similarity's groups must be semantic — SC 1.3.1 and 1.4.1 are exactly where these pages' a11y red lines land in the checklist.",
      },
      evidence: "1.4.1、1.4.3 4.5:1、1.4.10 重排 320px、1.4.11 3:1",
    },
  ],

  "principles/goal-gradient": [
    {
      slug: "principles/peak-end-rule",
      kind: "pairs-with",
      why: {
        zh: "达标瞬间的一次性庆祝与「再来一轮」就是终点投资:梯度定律管越近越快,峰终定律管终点记忆——收尾段的投入两个定律都背书。",
        en: "The one-shot celebration at the goal and the instant next-round button are endpoint investment: goal gradient says nearer is stronger, peak-end says the ending is the memory — both endorse spending there.",
      },
      evidence: "把「终」做成整段旅程的记忆锚点",
    },
  ],

  "principles/hick-law": [
    {
      slug: "principles/millers-law",
      kind: "pairs-with",
      why: {
        zh: "减选项(RT = a + b·log₂N)与分组块(7±2)是同一次「减负荷」的两面;两条定律还共享同一条反面告诫——不要简化到失真、别拿七当借口。",
        en: "Cutting options (RT = a + b·log₂N) and chunking (7±2) are two faces of one load reduction; both laws share the same warning — don't simplify into abstraction, don't cite seven as an excuse.",
      },
      evidence: "不要拿「神奇数字七」为不必要的设计限制辩护",
    },
    {
      slug: "principles/fitts-law",
      kind: "pairs-with",
      why: {
        zh: "一次点击耗时 = 决策段(Hick 的 a + b·log₂N)+ 运动段(Fitts 的 ID 指数)——两个反应时实验在同一颗目标按钮上相加。",
        en: "One click's time = decision segment (Hick's a + b·log₂N) plus movement segment (Fitts's ID index) — two reaction-time experiments add up on the same target button.",
      },
      evidence: "演示顶部实时计算 Shannon 形式难度指数",
    },
    {
      slug: "principles/doherty-threshold",
      kind: "pairs-with",
      why: {
        zh: "等待体感是两段之和:用户决策(RT = a + b·log₂N)+ 系统响应(400ms 线)——减选项与压延迟是互不替代的两根杠杆。",
        en: "Perceived wait is a sum: user decision (RT = a + b·log₂N) plus system response (the 400ms line) — fewer options and faster responses are levers that don't substitute for each other.",
      },
      evidence: "≤400ms 时下一次点击几乎不用减速",
    },
    {
      slug: "principles/teslers-law",
      kind: "pairs-with",
      why: {
        zh: "Hick 的「决策压到最少」在 Tesler 这里有系统侧解法:智能默认值出现后 90% 用户直接下一步——减的不是选项,是承担复杂度的一方。",
        en: "Hick's 'minimize decisions' has a system-side answer in Tesler: with smart defaults, 90% of users just hit next — what shrinks is not the options but who carries the complexity.",
      },
      evidence: "把「理解全部选项」的复杂度收归系统",
    },
  ],

  "principles/jakobs-law": [
    {
      slug: "principles/apg-patterns",
      kind: "pairs-with",
      why: {
        zh: "「遵循平台惯例」落到自绘组件就是 APG:30 个模式的键盘交互/roles/states 三段规范——发明新交互范式前,先查惯例库有没有现成答案。",
        en: "'Follow platform conventions' lands on custom widgets as APG: the keyboard/roles/states three-section specs of 30 patterns — before inventing a new interaction paradigm, check the convention library.",
      },
      evidence: "键盘交互 / roles / states & properties",
    },
    {
      slug: "principles/serial-position",
      kind: "pairs-with",
      why: {
        zh: "底部标签栏是两条定律的公共现场:范式要求「高频沉底、5 个左右」,序位要求「关键入口放最左最右」——熟悉感与记忆位同格对齐。",
        en: "The bottom tab bar is common ground for both laws: convention asks for high-frequency items sunk to the bottom in about five, serial position asks for key entries at the far left and right — familiarity and memory slots align in one grid.",
      },
      evidence: "高频入口放最左与最右(如「首页」与「我的」)",
    },
  ],

  "principles/millers-law": [
    {
      slug: "principles/gestalt-proximity",
      kind: "pairs-with",
      why: {
        zh: "分块(chunking)的组界就画在间距上:电话号 3–4 位一组与两级间距的分组感知是同一招——数字分块靠间距,强绑定才上容器。",
        en: "Chunk boundaries are drawn in spacing: phone numbers grouped 3–4 digits and two-level gap grouping are the same move — digits chunk by gaps, strong binding earns a container.",
      },
      evidence: "叠加共同区域与语义分组(fieldset/列表)才是完整答案",
    },
  ],

  "principles/pareto-principle": [
    {
      slug: "principles/serial-position",
      kind: "pairs-with",
      why: {
        zh: "80/20 分「多少」、序位效应分「位置」——头部功能集中打磨之后,还要放到首尾两个记忆热点上,本页原文明写这两条互补。",
        en: "80/20 splits 'how much', serial position splits 'where' — after polishing the vital few, place them at the first and last memory hotspots; this page's own text names the pairing.",
      },
      evidence: "关键动作放导航最左与最右",
    },
    {
      slug: "principles/hick-law",
      kind: "contrasts",
      why: {
        zh: "两条「减法」定律易混:80/20 减的是投入面(预算集中头部),Hick 减的是决策面(选项数进 log₂N);本页还点名警告「只顾减少点击次数」的机械套用。",
        en: "Two 'subtraction' laws are easy to conflate: 80/20 trims the investment surface (budget on the vital few), Hick trims the decision surface (choice count enters log₂N); this page itself warns against mechanical click-count proxies.",
      },
      evidence: "RT = a + b·log₂(N)",
    },
  ],

  "principles/peak-end-rule": [
    {
      slug: "principles/pareto-principle",
      kind: "pairs-with",
      why: {
        zh: "峰终的「优先投结尾」与 80/20 的「预算集中头部」是同一个资源分配问题的两个坐标——先用数据找到头部,再按记忆权重投放。",
        en: "Peak-end's 'spend on the ending first' and 80/20's 'concentrate the budget on the vital few' are two coordinates of one resource-allocation problem — find the vital few with data first, then spend by memory weight.",
      },
      evidence: "把打磨预算集中投给它",
    },
  ],

  "principles/serial-position": [
    {
      slug: "principles/peak-end-rule",
      kind: "pairs-with",
      why: {
        zh: "两条「记忆 ≠ 全程平均」的定律:序位给首尾位置加权,峰终给强度时刻加权——排序定谁站首尾,峰终定首尾发生什么。",
        en: "Two laws of 'memory ≠ the journey's average': serial position weights the first and last slots, peak-end weights intensity moments — ordering decides who stands at the ends, peak-end decides what happens there.",
      },
      evidence: "中间过程的改动对记忆影响最小",
    },
    {
      slug: "principles/millers-law",
      kind: "pairs-with",
      why: {
        zh: "自由回忆的近因段就活在 7±2 里:末尾几项尚未被挤出容量所以记得最牢——millers 页的容量账(10 位按 3 分块 = 4 个组块)是同一套算法。",
        en: "The recency segment of free recall lives inside 7±2: trailing items haven't been squeezed out of capacity yet — the capacity account on the millers page (10 digits in 3s = 4 chunks) runs the same math.",
      },
      evidence: "10 位数字按 3 分块 = 4 个组块,工作记忆只需持 4 项",
    },
  ],

  "principles/teslers-law": [
    {
      slug: "components/ai-generative-ui",
      kind: "pairs-with",
      why: {
        zh: "工具调用是复杂度守恒的当代样本:模型代跑 get_weather、宿主只渲染结果卡——复杂度没有消失,只是转移到系统侧,渲染权仍在白名单手里。",
        en: "Tool calls are today's sample of complexity conservation: the model runs get_weather for you and the host only renders the result card — complexity didn't vanish, it moved to the system side, rendering rights still in the allowlist.",
      },
      evidence: "模型只能\"请求\"UI,渲染权永远在宿主",
    },
    {
      slug: "principles/doherty-threshold",
      kind: "pairs-with",
      why: {
        zh: "系统代填把用户操作换成等待确认——assisted 预填需要乐观更新那样的两阶段反馈,而「修改」出口对应失败回滚:转移复杂度要连反馈策略一起设计。",
        en: "System pre-fill trades user actions for wait-then-confirm — assisted pre-fill needs two-phase feedback like optimistic updates, and the 'edit' exit maps to failure rollback: transfer complexity together with its feedback strategy.",
      },
      evidence: "立即显示「✔ 已记录(后台确认中)」、延迟后翻「已批准」",
    },
  ],

  "principles/von-restorff": [
    {
      slug: "principles/peak-end-rule",
      kind: "pairs-with",
      why: {
        zh: "负面信号在两条记忆定律里都加倍记账:异类的报错警示记得更牢要省着用,旅程的负面峰值也记得更牢要优先拆掉——两个「负面省着用」的纪律。",
        en: "Negative signals cost double in both memory laws: the oddball error alert is remembered harder (spend it sparingly), and the journey's negative peak is remembered harder (dismantle it first) — two 'negatives sparingly' disciplines.",
      },
      evidence: "负面峰值(等待、报错)的消除优先级高于正面峰值的堆砌",
    },
    {
      slug: "principles/wcag-checklist",
      kind: "pairs-with",
      why: {
        zh: "异类线索必须双通道:demo 的 shape 档不依赖色觉,正是清单里 1.4.1(不只靠颜色)与 1.4.11(非文本 3:1)的实验室版本。",
        en: "Oddball cues must be dual-channel: the demo's shape cue works without color vision — the lab version of checklist rows 1.4.1 (not color alone) and 1.4.11 (3:1 non-text).",
      },
      evidence: "1.4.11 3:1、1.4.12 文本间距 2×/1.5×/0.16×/0.12×、1.4.6 7:1",
    },
  ],

  "principles/wcag-checklist": [
    {
      slug: "principles/prefers-contrast",
      kind: "pairs-with",
      why: {
        zh: "清单里的对比度条目(1.4.3 的 4.5:1)管下限,prefers-contrast 管用户主动要的增强——法定阈值与偏好查询在焦点环/分隔线/禁用态三件套上会合。",
        en: "The checklist's contrast rows (the 4.5:1 of 1.4.3) set the floor, prefers-contrast serves the enhancement users ask for — legal thresholds and the preference query meet on the focus-ring/divider/disabled-text trio.",
      },
      evidence: "焦点环、分隔线、禁用态文字都应响应此查询增强",
    },
  ],
};
