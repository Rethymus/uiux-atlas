import type { Locale } from "@/lib/types";

/** 站点 UI 文案字典(条目正文在 MDX 里,不在这里) */
export const ui = {
  zh: {
    siteName: "UI/UX 设计全解图集",
    siteTagline: "可交互实例 · 代码拆解 · 参数实时调节 · 一键复刻 Prompt",
    /* mobile-9:移动档「全部分类」小钮文案(常驻于横滑导航右缘,链到首页 bento) */
    nav: { home: "首页", atlas: "图集", resources: "资源", skip: "跳到主内容", allCategories: "全部分类 ›" },
    home: {
      heroTitle: "现代前端 UI/UX 设计全解",
      heroSub:
        "每个设计条目配可交互实例、代码拆解、参数实时调节面板,并一键把参数快照浓缩成供 AI agent 一比一复刻的结构化 prompt。",
      browse: "按分类浏览",
      featured: "精选条目",
      entriesCount: "条",
      stats: { entries: "条目", categories: "分类", tunable: "全参数化" },
      openEntry: "进入条目 →",

      heroBrowseCta: "浏览设计分类 →",
      heroSearchCta: "搜索图集",
      labAppendixTitle: "实验室附录",
      labAppendixSub: "把图集里的参数、材质与反馈模型放在同一张工作台上验证。",
      selectionLab: {
        kicker: "PRECISION SLIDER LAB · 交互标本 01",
        title: "Precision Slider Lab · 滑杆的三种精度",
        titleEn: "Precision Slider Lab",
        titleName: "滑杆的三种精度",
        intro: "同一个原生滑杆，三种响应策略。目标值始终即时；直接跟随、刻度吸附或轻微过冲的弹簧落位，都在同一条响应轨迹上可见。",
        tabs: { direct: "直接", detent: "刻度", spring: "落位" },
        panels: {
          direct: { title: "直接 · 1:1 的确定性", body: "每次输入立即量化并同步范围、数值与读数。没有滞后、没有吸附，适合精确参数与高频调节。" },
          detent: { title: "刻度 · 带回差的磁吸", body: "6px 进入、10px 退出、12px 释放吸附。刻度区不 chatter，Direct 始终是逃逸路径。" },
          spring: { title: "落位 · 价值先行，视觉后到", body: "range 与 ARIA 立即到达目标值；只有响应轨迹使用 k=800、c=50 的轻微过冲弹簧追随。" },
        },
        force: {
          label: "精密值",
          direct: "直接",
          detent: "刻度",
          spring: "落位",
          hint: "0–100，步进 1；刻度停在 0 / 20 / 40 / 60 / 80 / 100。",
          numberLabel: "精密值数值",
        },
        controls: {
          play: "播放 12 秒演示",
          pause: "暂停演示",
          reset: "复位到默认帧",
          reduced: "减少动态效果已开启：播放与弹簧关闭，参数仍可即时调节。",
          noscript: "JavaScript 未启用：三种说明均可阅读，交互控制不可用。",
        },
        pour: { action: "从此处倒入主题", status: "主题切换由页头同一引擎完成。" },
        stage: {
          target: "目标 / 输入",
          response: "响应 / 呈现",
          direct: "直接跟随",
          detent: "刻度锁定",
          detentFree: "自由跟随",
          spring: "弹簧收敛",
          settled: "弹簧已落位",
          idle: "等待输入",
          relationSame: "目标与响应一致",
          relationDifferent: "目标 {target},响应 {response}",
        },

      },
      /* vd-03(视觉评审·桌面深浅):跨行 bento 格(styles 2×2、materials/motion
         1×2 tall)中部的分类 tagline,术语与分类名对齐(spec §2.1 十分类命名) */
      bentoNote: {
        styles: "从瑞士国际主义到新粗野主义的流派谱系",
        materials: "玻璃、颗粒与光影的材质配方",
        motion: "弹簧、缓动与滚动驱动的微交互语法",
      },
    },
    palette: {
      dialogTitle: "搜索图集 / Search atlas",
      inputLabel: "搜索条目、配方、路径与目的地",
      placeholder: "搜索条目、配方、路径…",
      listLabel: "搜索结果",
      loading: "正在载入图集索引…",
      empty: "没有匹配结果",
      error: "图集索引载入失败",
      retry: "重试",
      results: "条结果",
      preview: "预览标本",
      addToBench: "加入标本台",
      onBench: "已在标本台",
      benchFull: "标本台最多固定 3 个标本",
      duplicate: "这个标本已在标本台",
      compare: "对比标本",
      compareTitle: "标本对比",
      previewTitle: "标本预览",
      remove: "移除",
      clear: "清空",
      back: "返回结果",
      openEntry: "打开条目",
      relatedRecipe: "相关配方",
      relatedPath: "相关路径",
      copyPrompt: "复制对比 Prompt",
      copied: "对比 Prompt 已复制",
      copyFailed: "复制失败,请手动选择文本",
      manualCopy: "手动复制",
      sharedDuration: "共享时长",
      sharedHint: "同时作用于浮层入场与按压释放",
      pinnedCount: "已固定标本",
      close: "关闭",
      navigate: "选择",
      open: "打开",

      noPins: "先固定至少一个标本。",

      groups: { recipes: "配方", paths: "学习路径", destinations: "目的地", actions: "操作" },
      previewValue: "数值",
      trigger: "触发",
      pressPreview: "按住预览按压反馈",
      pressHold: "按住我",
      pressed: "按压中",
      released: "释放",
    },
    list: {
      filterSystem: "来源体系",
      filterStar: "参数化程度",
      /** 第三过滤维(22 号报告 §7 R2-3):按技法(封闭词表 src/data/techniques.ts;
          条目尚未标注 techniques 时下拉只有「全部」,自然空转不报错) */
      filterTechnique: "按技法",
      /** 关键词搜索(22 号报告 §7 R2-5):匹配 id / 双语名 / 别名 / 一句话简介,
          大小写不敏感,与既有三维过滤 AND 组合 */
      filterSearch: "搜索",
      /* dark-3(视觉精修 R5·dark):占位符本身是示例查询词,24ch 输入框装不下
          CJK 为主的长示例(全角字符宽 ≈ 2ch),「backdrop」曾被截断在词中间失去
          示范作用——缩短到 24ch 内(如:毛玻璃、backdrop ≈ 20ch),保住中英混合示范 */
      filterSearchPlaceholder: "如:毛玻璃、backdrop",
      /** 排序(22 号报告 §7 R2-5):相关度=默认(策展序;有关键词时按命中层级),
          名称=本站语言字典序,星级=参数化程度降序 */
      filterSort: "排序",
      sortRelevance: "相关度",
      sortName: "名称",
      sortStar: "星级",
      all: "全部",
      star3: "★★★ 全参数化",
      star2: "★★ 部分参数化",
      star1: "★ 演示为主",
      empty: "没有符合筛选条件的条目。",
      backHome: "返回首页",
    },
    contracts: {
      title: "交互契约工作台",
      intro: "检查 247 个条目的契约、捕获与证据覆盖；每一行都深链回可操作条目。",
      backHome: "返回首页",
      summaryEntries: "契约条目",
      summaryInteraction: "交互契约",
      summaryV2Approved: "Prompt v2 · 已签审",
      summaryV2DerivedPending: "Prompt v2 · 派生待审",
      summaryCapture: "捕获清单",
      summaryDeterministic: "确定性捕获",
      summaryEvidence: "证据记录",
      summaryPresets: "Presets",
      summaryTechniques: "技法覆盖",
      summaryReachable: "导航可达",
      filterCategory: "分类",
      filterStatus: "捕获模式",
      filterSearch: "搜索契约",
      all: "全部",
      static: "静态",
      deterministic: "确定性",
      missing: "缺失",
      tableEntry: "条目",
      tablePrompt: "Prompt",
      tableMotion: "Motion",
      tableCapture: "捕获",
      tableEvidence: "证据",
      tablePresets: "Presets",
      tableTechniques: "技法",
      tableReachable: "可达",
      yes: "是",
      no: "否",
      empty: "没有符合筛选条件的契约。",
      footer: "契约数据由 schema、recipes、paths 与验证产物在构建期生成。",
    },
    entry: {
      demo: "实例演示",
      params: "参数",
      resetAll: "复位官方默认",
      copyPrompt: "复制复刻 Prompt",
      copied: "已复制 ✓",
      viewPrompt: "查看 Prompt",
      /** 复刻验证三态徽章(22 号调研 A4/R1-4:「查看 Prompt」旁;数据源 out/prompt-test/report.json,未跑如实显示未验证) */
      promptVerified: "已验证",
      promptVerifying: "验证中",
      promptUnverified: "未验证",
      promptBadgeHint: "复刻验证状态:机检 n/n 命中 · 日期 · 方法链(scripts/verify-prompt-test.mjs)",
      /** 参数皮肤预设(22 号报告 §7 R2-4;机制批:chip 行/按预设产出随 schema.presets 数据出现) */
      presets: "参数皮肤预设",
      presetApplyHint: "点击整组应用该预设参数",
      /** 复刻 Prompt 折叠 FAQ(22 号报告 §7 R2-5;机制批,四问口径见 docs/faq.md):
          「未验证」一问如实声明——未跑复刻夹具 ≠ 效果差 */
      faqHeading: "复刻 Prompt 常见问题",
      faqQ1: "为什么要用 Prompt 复刻,而不是直接抄代码?",
      faqA1:
        "每条复刻 Prompt 都是结构化规格:参数快照(可直接写成 CSS 变量)+ 目标 + 验收要点,任何 AI agent、任何技术栈都能照做;本站示例代码只是其中一种 React 实现。抄代码得到一份固定实现,复制 Prompt 得到的是可迁移、可校验的效果规格。",
      faqQ2: "复刻出来不像,怎么办?",
      faqA2:
        "逐条对照 Prompt 里的参数快照与验收要点排查:先确认 agent 是否原样采用了每个数值(模糊半径、时长、缓动函数最容易被改写),再把「验收要点」当核对清单逐条要求 agent 自检。也可以用「分享参数链接」回本站打开同一参数状态对照。仍不理想时,微调 agent 侧参数直到验收要点逐条命中,而不是重写整段描述。",
      faqQ3: "参数面板和 Prompt 是什么关系?",
      faqA3:
        "Prompt 由当前参数快照实时生成:你在面板上改的每个值都会写进下一次复制的 Prompt,「复制复刻 Prompt」复制到的永远是当前调节结果;选择预设篇则复制该预设的确定性快照(同预设恒同文)。所以正确顺序是:先调参,再复制。",
      faqQ4: "徽章「未验证」意味着什么?",
      faqA4:
        "如实状态:「未验证」表示该条目的复刻 Prompt 还没有跑过机检复刻夹具(scripts/verify-prompt-test.mjs 逐条对照 n/n),仅此而已——它不代表效果差或不能用;「已验证 n/n」表示机检逐条命中,方法链可在徽章悬停提示里复跑。",
      /** PromptExport 按预设产出(R2-4):默认篇 + 每预设篇;默认篇 = 当前调节快照 */
      promptDefaultVariant: "默认",
      /** EntryCard 微元数据徽章(22 号报告 §7 R2-4):「N 参数 · N 预设 · 已验证」短词 */
      statParams: "参数",
      statPresets: "预设",
      statBadgeHint: "参数个数 · 预设数 · 复刻验证状态(数据源 out/prompt-test/report.json,未跑如实显示未验证)",
      shareLink: "分享参数链接",
      dtcgExport: "下载 DTCG 令牌",
      agentSkill: "Agent Skill",
      openV0: "在 v0 打开",
      openV0Hint: "在 v0 打开复刻 Prompt(新窗口打开,自动预填) · Open replication prompt in v0 (new tab, prefilled)",
      /** v0 说明态(PromptExport):编码后链接超过长度上限时不生成外链,改为不可聚焦的只读说明;
          可见文案即原因,title(hint)给出替代做法;复制 / 查看 / 下载三种出口保留 */
      openV0TooLong: "在 v0 打开不可用:Prompt 过长",
      openV0TooLongHint:
        "复刻 Prompt 编码后的链接超过长度上限,不再提供 v0 直达链接;请点「复制复刻 Prompt」复制后粘贴到 v0。 · The v0 link is unavailable for this prompt: copy it with “Copy replication prompt” and paste it into v0.",
      breakdown: "代码拆解",
      scenarios: "适用场景",
      avoid: "何时不要用",
      a11y: "无障碍",
      sources: "来源",
      support: "浏览器支持",
      fallback: "兼容回退",
      origin: "起源",
      aliases: "别名",
      officialDefault: "官方默认",
      /** V22 条目参考图(演示面板头入口,新窗口打开图片) */
      referenceImage: "参考图",
      referenceImageTip:
        "演示舞台的确定性截图(默认参数 · 深色主题 · 减动效定格,842×560 WebP)。可直接喂给多模态模型当视觉目标;站内自摄,不是官方产品截图。",

      /** 闲置自动导览 RM 降级说明(调研 22§7 R2-2;RM 全停时的一行静态说明,显隐纯 CSS) */
      tourNoteRm: "自动导览已在减少动态效果下停用",
      /** 同分类「上一条 / 下一条」分页器(spec §4.3 底部导航;核对清单 entry-prev-next-pager) */
      pagerPrev: "上一条",
      pagerNext: "下一条",
      pagerNav: "同分类条目",
      /** ←/→ 方向键前后条导航的快捷键提示 Chip(条目页分页器内;清单 entry-keyboard-nav) */
      pagerKbd: "方向键切换",
      /** 「下一步学什么」推荐面板(19 号调研 §4.2:关系词 + 目标条目 + 一句理由,≤3 条) */
      nextTitle: "下一步学什么",
      nextHint: "按依据排序:本条目精选 > 路径下一站 > 反向推导 > 路径与配方归属",
      nextTypePath: "路径",
      nextTypeRecipe: "配方",
      nextTypeEntry: "条目",
      nextAll: "查看知识图谱 →",
    },
    footer: {
      /* dd-10:原 note(「demo 代码 MIT · 正文 CC BY-NC 4.0 · 数值均注明一手来源」)
         与「许可」栏逐字重复,随 .site-footer-note 渲染处一并移除 */
      /** 三栏页脚(清单 footer-thin):许可 / 分类导航 / 机器入口 */
      colLicense: "许可",
      colNav: "分类导航",
      colMachine: "机器入口",
      licenseDemo: "demo 代码",
      licenseText: "正文",
      licenseSource: "数值均注明一手来源",
      machineLlms: "llms.txt · 全部条目索引",
      machineRegistry: "registry · 部件发布件",
      machineMcp: "MCP · 复刻 Prompt 服务器",
      /* 站点「切换音效」区(液体主题切换的同步音效;规格三:默认关、
         可见 label、记忆用户选择;设置存 localStorage "atlas-sound") */
      soundHeading: "切换音效",
      soundToggle: "音效",
      soundVolume: "音量",
      soundPreview: "试听",
      soundPhasePour: "流出",
      soundPhaseSplash: "落底",
      soundPhaseRise: "上涨",
      soundPhaseFinish: "完成",
      soundHint: "液体主题切换的同步音效;开关与音量保存在本浏览器。",
    },
    resources: {
      title: "深入学习的资源地图",
      intro:
        "扫盲只是开始——把本站条目学透之后,这里是下一站:官方规范、组件库、交互工具、灵感画廊与深学文档,每条写明「什么时候该用它」。全部外链在新窗口打开。",
      countLabel: "条资源",
      groups: {
        spec: { name: "官方设计规范" },
        lib: { name: "组件库" },
        tool: { name: "交互与动效工具" },
        gallery: { name: "灵感画廊" },
        docs: { name: "深学文档" },
      },
      goDeeper: "继续深入",
      goDeeperHint: "该体系的官方入口与上手工具",
      more: "全部资源 →",
      homeEntry: "授人以渔:规范 · 组件库 · 工具 · 画廊 →",
    },
    trends: {
      title: "设计趋势追踪",
      intro:
        "从 2023–2026 年度趋势报告与一手生成统计中提炼的 10 条方向信号:哪些风格正在兴起,哪些正在退潮。每条注明统计口径与调研出处,并互链到站内常青条目。",
      countLabel: "条趋势",
      /** 页头固定声明:趋势是时点快照,刷新方式与口径在数据文件里 */
      snapshotNote:
        "趋势 = 时点快照(2026-11-20 调研),非实时数据;刷新脚本与统计口径见数据文件 src/data/trends.ts。",
      rising: "正在兴起",
      cooling: "正在退潮",
      badgeRising: "兴起",
      badgeCooling: "退潮",
      relatedLabel: "站内条目",
      noteLabel: "口径",
      sourceLabel: "出处",
      homeEntry: "趋势追踪 →",
      resourcesEntry: "趋势追踪:兴起与退潮 →",
    },
    /** 设计配方层(/recipes/ 与 /en/recipes/;蓝图 V2):组合既有条目的配方页 */
    recipes: {
      navLabel: "设计配方",
      title: "设计配方",
      /* mobile-8/newpages-10(视觉精修 R5):导语删除两处面向访客不该出现的
         内部开发用语——仓库文件路径 + 「逐份填充」待办指令、「16 号调研」内部编号;
         数据来源已由页面计数与页尾出处行承担 */
      intro:
        "把既有条目组合成完整方案的配方层:每份配方声明它组合哪些条目、为何这样组合,并给出一键复刻的组合式 Prompt(目标 → 逐组件参数快照 → 逐组件验收要点)。",
      countLabel: "份配方",
      /* dark-1/mobile-7/newpages-5(视觉精修 R5):CTA 文案不再内嵌「→」——
         模板已渲染 .recipe-cta-arrow span(承担 hover 提亮动画),文案里再带一枚
         曾渲染成「进入配方 → →」双箭头。文案规范:按钮/CTA 文案不得内嵌图标字形,
         图标一律由模板层 span 承担(en 同规) */
      entryCta: "进入配方",
      combinesLabel: "组合条目",
      combinesCountSuffix: "个条目",
      rationaleTitle: "组合依据",
      promptTitle: "组合式复刻 Prompt",
      draftBadge: "撰写中",
      homeEntry: "设计配方 →",
      /* newpages-4(视觉精修 R5·newpages):配方详情页尾「下一步学什么」互链面板
         (容器工艺同条目页 .next-panel;理由句 {n} 占位由页面插值) */
      relatedHint: "同族配方与所属路径,读完即可继续",
      reasonShared: "共享 {n} 个组合条目",
      reasonPath: "路径步骤引用本配方",
    },
    /** 学习路径层(/paths/ 与 /en/paths/):把条目与配方编排成有序学习路线;架构逐字对照 recipes 层 */
    paths: {
      navLabel: "学习路径",
      title: "学习路径",
      /* mobile-8 同修:删除「以注册表数据为准…逐条填充」内部指令句(同 recipes.intro) */
      intro:
        "把既有条目与配方编排成有序学习路线的路径层:每条路径写明目标人群、学完能做什么、按序引用哪些条目/配方(每步附「为什么现在学」),并以完成自测判据收尾(勾选进度保存在本浏览器)。",
      countLabel: "条路径",
      /* dark-1 同修:箭头由模板 .recipe-cta-arrow 承担(见 recipes.entryCta 注) */
      entryCta: "进入路径",
      audienceLabel: "目标人群",
      stepsLabel: "路径步骤",
      stepsCountSuffix: "步",
      whyNowLabel: "为什么现在学",
      checklistTitle: "完成自测",
      checklistHint: "逐条勾选自测判据;进度保存在本浏览器(localStorage),不同步到服务器。",
      checklistReset: "重置进度",
      progressLabel: "已完成",
      draftBadge: "撰写中",
      homeEntry: "学习路径 →",
      /* newpages-4 同构:路径详情页尾互链面板(同族路径 + 用得上这套步骤的配方) */
      relatedHint: "同族路径与用得上这套步骤的配方",
      reasonShared: "共享 {n} 个步骤目标",
      reasonRecipe: "配方组合了本路径的步骤条目",
    },
    /** 白板页(/studio/ 与 /en/studio/,V21):条目拖上画布、调参、导出复刻 Prompt */
    studio: {
      navLabel: "白板",
      title: "白板",
      tagline: "从图集里挑条目拖上画布,摆位、调参,再导出让 agent 一比一复刻的 Prompt。不必从零画线。",
      howTitle: "三步上手",
      how1: "左侧搜条目,点一下或拖到画布上。",
      how2: "拖节点顶部条摆位;点选中后,右侧面板调参,每个节点各调各的。",
      how3: "右上「复刻 Prompt」导出,或下载板文件交给接了 MCP 的 agent。",
      loading: "白板加载中…",
      needJs: "白板在浏览器里实时运行,需要启用 JavaScript。",
      paletteTitle: "条目库",
      searchLabel: "搜索条目",
      searchPlaceholder: "搜中英文名或别名,如:毛玻璃、backdrop",
      allCategories: "全部",
      more: "还有 {n} 条,输入关键词缩小范围",
      noMatch: "没有匹配的条目",
      paletteLoading: "条目库加载中…",
      paletteError: "条目库加载失败,刷新重试",
      badgeFixedId: "固定 id",
      badgeGlobal: "改全局",
      tipFixedId: "这个 demo 用了写死的 DOM id。同一张板放两个副本会 id 重复,label 与焦点都指向第一个实例。",
      tipGlobal: "这个 demo 会改 document 级状态(html / body 属性或 View Transition),同板其他节点可能受影响。",
      boardName: "板名称",
      boardNamePlaceholder: "未命名板",
      template: "模板",
      templatePick: "套用模板…",
      frame: "画布",
      frames: { phone: "手机 390", tablet: "平板 834", desktop: "桌面 1440", free: "自由画布" },
      frameW: "宽",
      frameH: "高",
      bg: "画布背景",
      zoomIn: "放大",
      zoomOut: "缩小",
      zoomFit: "适应画布",
      tidy: "纵向整理",
      nodesCount: "{n} 个节点",
      emptyTitle: "画布是空的",
      emptyHint: "从左侧挑一个条目拖进来,或从工具栏套一个模板。",
      nodeAria: "{id},{name}。方向键移动,Shift 加速,Delete 删除",
      resizeAria: "调整 {id} 的宽高",
      loadingDemo: "载入演示…",
      missingDemo: "该条目没有演示",
      inspectorNode: "节点",
      inspectorBoard: "画板",
      geometry: "位置与尺寸(px)",
      openEntry: "打开条目页 →",
      fitHeight: "高度跟随内容",
      raise: "上移一层",
      lower: "下移一层",
      duplicate: "复制",
      remove: "删除节点",
      noSelection: "没有选中节点",
      noSelectionHint: "点画布上节点的顶部条选中它,这里会出现它的参数面板。",
      boardNodes: "节点清单",
      conflictNotice: "板上 {n} 处样式互相覆盖({list}):画布预览可能失真。导出的 Prompt 由条目参数编译,不读画布 DOM,不受影响。",
      clearBoard: "清空画布",
      clearConfirm: "确定清空?当前板会从本浏览器移除。",
      limitReached: "节点数已达上限 {n}",
      exportTitle: "复刻 Prompt",
      modeFull: "完整",
      modeCompact: "精简",
      modeFullHint: "每个节点逐字内嵌条目页「复制复刻 Prompt」全文。给能读长文的 agent。",
      modeCompactHint: "每个节点只留目标、场景与规格段,并附条目地址。给接了 MCP 或能联网的 agent。",
      exportStats: "{n} 个节点 · {chars} 字符",
      copy: "复制复刻 Prompt",
      copied: "已复制 ✓",
      copyFailed: "复制失败,请在预览里手动选择文本",
      downloadMd: "下载 .md",
      downloadBoard: "下载板文件",
      importBoard: "导入板文件",
      share: "分享链接",
      shared: "分享链接已复制 ✓",
      mcpTitle: "交给 agent",
      mcpHint: "下载板文件存到本地,agent 用 MCP 工具 build_board_prompt 读取同一份 Prompt;或直接把分享链接交给它(url 参数)。",
      saveTitle: "存到浏览器",
      saveName: "板名",
      save: "保存当前板",
      savedList: "已保存的板",
      savedEmpty: "还没有保存的板。",
      load: "载入",
      deleteSaved: "删除",
      statusSaved: "已自动保存到本浏览器",
      statusImported: "已导入:{name}({n} 个节点)",
      statusCorrected: "已导入:{n} 处不合法的值被自动修正",
      statusImportFail: "导入失败:{msg}",
      statusShareFail: "分享链接里的板无效:{msg}",
      statusCleared: "画布已清空",
      statusTemplate: "已套用模板:{name}",
    },
    /** 知识图谱页(/graph/ 与 /en/graph/):站内条目关系网络(19 号调研 §4.3 信息层级) */
    graph: {
      navLabel: "知识图谱",
      title: "知识图谱",
      /* newpages-6(视觉精修 R5·newpages):简介不再硬编码条目数(曾与页头动态
         计数「225 个条目」同屏矛盾)——{n} 由 GraphView.astro 按构建期 entryCount
         插值,两处数字永远同源 */
      intro:
        "站内条目的关系网络:{n} 个条目按十分类成簇,配方与路径作为资源外节点挂在簇区之下;连线只画「配方 combines」「路径 steps」与「精选关系」三类高置信子集。静态 SVG 构建期生成——同一份数据永远长同一张图,零 JS、无动画(reduced-motion 天然安全);每个节点可悬停、可点、可 Tab,页尾附按关系类型分组的文本版关系清单。",
      countLabel: "个条目",
      edgeCountLabel: "条关系",
      legendTitle: "图例",
      legendRecipe: "配方组合",
      legendPath: "路径步骤",

      legendRequires: "先修",
      legendExtends: "延伸",
      legendPairsWith: "搭配",
      legendContrasts: "对比",
      bandLabel: "资源外节点 · 配方与路径",
      footNote:
        "布局在构建期一次算定(簇内 ≤8 单环、≤15 双环、>15 网格;依据 out/design-study/19-knowledge-graph.md §3.3),运行时零计算;移动端可横向滚动查看全图。",
      /* 图上筛选框(可见 label + 占位示例;示例须能真实命中:data-search =
         zh 标题 + en 标题 + id 三者小写拼接,三个示例分别命中三种匹配维度) */
      filterLabel: "按标题或 id 筛选",
      filterPlaceholder: "如:毛玻璃、backdrop、styles/glassmorphism",
      /* 图下关系读数行(role="status";{n} 单复数同形故双键同值)。
         statusRelTpl:{title}=节点名,{n}=关系条数,{list}=`类型词 目标名`列表(· 分隔);
         statusNoRelation = 无关系节点的中性文案,与前缀以「 · 」拼接 */
      statusIdle: "悬停或键盘聚焦节点查看关系;或用上方筛选框按中英标题或 id 定位节点。",
      statusNoRelation: "暂无站内关系",
      statusRelTpl: "{title} · {n} 条关系:{list}",
      statusMatchOne: "匹配 {n} 条",
      statusMatchMany: "匹配 {n} 条",
      listTitle: "关系清单",
      listHint: "按关系类型分组;每行均可点击进入对应页面。",
      groupRecipe: "配方组合",
      groupPath: "路径步骤",


      stepLabel: "第",
      stepSuffix: "步",
      homeEntry: "知识图谱 →",
    },
    /** 404 页(zh 单页;设计语言内,清单 missing-404-page) */
    notFound: {
      title: "页面未找到",
      message: "你要找的页面不存在或已被移动——从首页或下方分类重新出发。",
      /** 分类快捷链接 <nav> 的可访问名:站头主导航也叫「图集」,两处同名地标须可辨(axe landmark-unique,V25) */
      catsLabel: "按分类重新出发",
    },
    /** 语言切换钮文案 = 目标语言(VD-06):zh 站链接去 en 版,应标「EN」;
        此前标「中文」读作指向自身,与 en 站(en.langSwitch="中文" 指向 zh,正确)不对称 */
    langSwitch: "EN",
  },
  en: {
    siteName: "UI/UX Design Atlas",
    siteTagline: "Interactive examples · Code breakdown · Live parameter tuning · One-click replication prompt",
    /* mobile-9: persistent "all categories" pill on the mobile nav rail */
    nav: { home: "Home", atlas: "Atlas", resources: "Resources", skip: "Skip to content", allCategories: "All categories ›" },
    home: {
      heroTitle: "Modern Frontend UI/UX, Fully Explained",
      heroSub:
        "Every entry ships an interactive example, a code breakdown, a live parameter panel — and a one-click structured prompt that any AI agent can replicate one-to-one.",
      browse: "Browse by category",
      featured: "Featured entries",
      entriesCount: "entries",
      stats: { entries: "Entries", categories: "Categories", tunable: "Fully tunable" },
      openEntry: "Open entry →",

      selectionLab: {
        kicker: "PRECISION SLIDER LAB · SPECIMEN 01",
        title: "Precision Slider Lab · Three Precisions",
        titleEn: "Precision Slider Lab",
        titleName: "Three Precisions",
        intro: "One native slider, three response strategies. The target stays immediate; direct tracking, detent snapping or a slightly underdamped spring landing become visible on one response trace.",
        tabs: { direct: "Direct", detent: "Detent", spring: "Spring" },
        panels: {
          direct: { title: "Direct · deterministic 1:1", body: "Every input is quantized and synchronized to range, number and readout immediately. No lag or snapping; built for precise, high-frequency parameters." },
          detent: { title: "Detent · magnetic with hysteresis", body: "6px enter, 10px exit and 12px release snap. The band never chatters, and Direct remains the escape path." },
          spring: { title: "Spring · value first, visuals follow", body: "Range and ARIA reach the target immediately; only the response trace uses a slightly underdamped k=800, c=50 spring." },
        },
        force: {
          label: "Precision value",
          direct: "Direct",
          detent: "Detent",
          spring: "Spring",
          hint: "0–100, step 1; detents at 0 / 20 / 40 / 60 / 80 / 100.",
          numberLabel: "Precision value number",
        },
        controls: {
          play: "Play the 12-second demo",
          pause: "Pause demo",
          reset: "Reset to the default frame",
          reduced: "Reduced motion is on: playback and spring are off while parameters remain immediate.",
          noscript: "JavaScript is off: all three explanations remain readable and interactive controls are unavailable.",
        },
        pour: { action: "Pour the theme from here", status: "The header's single theme engine handles the switch." },
        stage: {
          target: "Target / input",
          response: "Response / output",
          direct: "Direct tracking",
          detent: "Detent locked",
          detentFree: "Free tracking",
          spring: "Spring settling",
          settled: "Spring settled",
          idle: "Waiting for input",
          relationSame: "Target and response match",
          relationDifferent: "Target {target}, response {response}",
        },
        expressions: { pick: "pick", tune: "tune", pour: "pour" },
      },
      heroBrowseCta: "Browse design categories →",
      heroSearchCta: "Search atlas",
      labAppendixTitle: "Laboratory appendix",
      labAppendixSub: "Test the atlas parameter, material and feedback models on one shared workbench.",
      /* vd-03:跨行 bento 格的分类 tagline(与 zh 同位;术语对应分类名) */
      bentoNote: {
        styles: "A lineage from Swiss Style to neo-brutalism",
        materials: "Recipes of glass, grain and light",
        motion: "Springs, easings and scroll-driven motion",
      },
    },
    palette: {
      dialogTitle: "Search atlas / 搜索图集",
      inputLabel: "Search entries, recipes, paths and destinations",
      placeholder: "Search entries, recipes, paths…",
      listLabel: "Search results",
      loading: "Loading the atlas index…",
      empty: "No matching results",
      error: "Could not load the atlas index",
      retry: "Retry",
      results: "results",
      preview: "Preview specimen",
      addToBench: "Add to bench",
      onBench: "On the bench",
      benchFull: "The bench holds up to 3 specimens",
      duplicate: "This specimen is already on the bench",
      compare: "Compare specimens",
      compareTitle: "Specimen comparison",
      previewTitle: "Specimen preview",
      remove: "Remove",
      clear: "Clear",
      back: "Back to results",
      openEntry: "Open entry",
      relatedRecipe: "Related recipe",
      relatedPath: "Related path",
      copyPrompt: "Copy comparison prompt",
      copied: "Comparison prompt copied",
      copyFailed: "Copy failed. Select the text manually.",
      manualCopy: "Manual copy",
      sharedDuration: "Shared duration",
      sharedHint: "Updates overlay entrance and press release together",
      pinnedCount: "Pinned specimens",
      close: "Close",
      navigate: "navigate",
      open: "open",

      noPins: "Pin at least one specimen first.",

      groups: { recipes: "Recipes", paths: "Learning paths", destinations: "Destinations", actions: "Actions" },
      previewValue: "Value",
      trigger: "Trigger",
      pressPreview: "Hold to preview press feedback",
      pressHold: "Hold me",
      pressed: "Pressed",
      released: "Released",
    },
    list: {
      filterSystem: "Source system",
      filterStar: "Parameterization",
      /** Third filter dimension (22 §7 R2-3): by technique (closed vocabulary
          src/data/techniques.ts; inert "All"-only dropdown until entries carry data) */
      filterTechnique: "By technique",
      /** Keyword search (22 §7 R2-5): matches id / bilingual names / aliases /
          tagline, case-insensitive, AND-combined with the three filter dimensions */
      filterSearch: "Search",
      /* dark-3: same 24ch budget as zh — trimmed to fit without mid-word truncation */
      filterSearchPlaceholder: "e.g. glass, backdrop",
      /** Sort (22 §7 R2-5): relevance = default (curated order; match tiers when
          a keyword is set), name = dictionary order in the page language,
          star = parameterization descending */
      filterSort: "Sort",
      sortRelevance: "Relevance",
      sortName: "Name",
      sortStar: "Rating",
      all: "All",
      star3: "★★★ Fully tunable",
      star2: "★★ Partially tunable",
      star1: "★ Demo-first",
      empty: "No entries match the current filters.",
      backHome: "Back home",
    },
    contracts: {
      title: "Interaction Contract Workbench",
      intro: "Inspect contract, capture and evidence coverage across 247 entries; every row links back to a operable entry.",
      backHome: "Back home",
      summaryEntries: "Contract entries",
      summaryInteraction: "Interaction contracts",
      summaryV2Approved: "Prompt v2 · approved",
      summaryV2DerivedPending: "Prompt v2 · derived, pending review",
      summaryCapture: "Capture manifests",
      summaryDeterministic: "Deterministic capture",
      summaryEvidence: "Evidence records",
      summaryPresets: "Presets",
      summaryTechniques: "Technique coverage",
      summaryReachable: "Reachable",
      filterCategory: "Category",
      filterStatus: "Capture mode",
      filterSearch: "Search contracts",
      all: "All",
      static: "Static",
      deterministic: "Deterministic",
      missing: "Missing",
      tableEntry: "Entry",
      tablePrompt: "Prompt",
      tableMotion: "Motion",
      tableCapture: "Capture",
      tableEvidence: "Evidence",
      tablePresets: "Presets",
      tableTechniques: "Techniques",
      tableReachable: "Reachable",
      yes: "Yes",
      no: "No",
      empty: "No contracts match the current filters.",
      footer: "Contract data is generated at build time from schemas, recipes, paths and verification artifacts.",
    },
    entry: {
      demo: "Live demo",
      params: "Parameters",
      resetAll: "Reset to official defaults",
      copyPrompt: "Copy replication prompt",
      copied: "Copied ✓",
      viewPrompt: "View prompt",
      /** Replication verification tri-state badge (22 A4/R1-4: next to "View prompt"; source out/prompt-test/report.json, unverified stays truthful) */
      promptVerified: "Verified",
      promptVerifying: "Verifying",
      promptUnverified: "Unverified",
      promptBadgeHint: "Replication verification status: machine-checked n/n hits · date · method chain (scripts/verify-prompt-test.mjs)",
      /** Parameter presets (22 §7 R2-4; mechanism batch: chip row / per-preset prompts appear once schema.presets data lands) */
      presets: "Parameter presets",
      presetApplyHint: "Click to apply this preset's parameters as a whole",
      /** Collapsible replication-prompt FAQ (22 §7 R2-5; mechanism batch, wording
          contract in docs/faq.md): the "Unverified" answer states plainly that the
          fixture was not run — it does not mean the effect is poor */
      faqHeading: "Replication prompt FAQ",
      faqQ1: "Why replicate via a prompt instead of copying the code?",
      faqA1:
        "Every replication prompt here is a structured spec: a parameter snapshot (writable straight into CSS variables) plus a goal and acceptance criteria that any AI agent on any stack can follow. The demo code on this site is only one React implementation of it. Copying code yields one fixed implementation; copying the prompt yields a portable, checkable spec of the effect.",
      faqQ2: "The replica doesn't look right — what now?",
      faqA2:
        "Go through the parameter snapshot and acceptance criteria in the prompt line by line: first check the agent kept every value verbatim (blur radii, durations and easing functions are the most commonly rewritten), then use the acceptance criteria as a checklist and ask the agent to self-check each one. You can also open the same parameter state here via the share-parameter link. If it is still off, tune the agent-side parameters until every criterion passes instead of rewriting the whole description.",
      faqQ3: "How do the parameters relate to the prompt?",
      faqA3:
        "The prompt is generated live from the current parameter snapshot: every value you change in the panel is written into the next prompt you copy, so \"Copy replication prompt\" always reflects your current tuning; picking a preset chip copies that preset's deterministic snapshot instead (same preset, same text). The right order is: tune first, then copy.",
      faqQ4: "What does the \"Unverified\" badge mean?",
      faqA4:
        "Plainly: it means this entry's replication prompt has not been run through the machine-checked replication fixture (scripts/verify-prompt-test.mjs compares n/n criteria) — nothing more. It does not mean the effect is poor or unusable; \"Verified n/n\" means the machine check passed every criterion, and the hover tooltip carries the method chain so anyone can re-run it.",
      /** PromptExport per-preset output (R2-4): default variant + one per preset; default = live snapshot */
      promptDefaultVariant: "Default",
      /** EntryCard micro-metadata badge (22 §7 R2-4): "N params · N presets · Verified" short words */
      statParams: "params",
      statPresets: "presets",
      statBadgeHint: "Parameter count · preset count · replication verification status (source out/prompt-test/report.json, unverified stays truthful)",
      shareLink: "Share parameter link",
      dtcgExport: "Download DTCG tokens",
      agentSkill: "Agent Skill",
      openV0: "Open in v0",
      /* a11y 名 / tooltip 须以可见文案「Open in v0」开头:可见文字不在可访问名里即
         label-content-name-mismatch(axe,V25;语音控制用户念的是屏幕上的字) */
      openV0Hint: "Open in v0 — replication prompt prefilled, opens in a new tab · 在 v0 打开复刻 Prompt(新窗口打开,自动预填)",
      /** v0 explanatory state (PromptExport): when the encoded link exceeds the length cap no
          external link is rendered; a non-focusable read-only note replaces it while the
          copy / view / download exits stay */
      openV0TooLong: "Open in v0 unavailable: prompt too long",
      openV0TooLongHint:
        "The encoded replication prompt is too long for a v0 link; use “Copy replication prompt” and paste it into v0. · 复刻 Prompt 编码后的链接超过长度上限,不再提供 v0 直达链接;请点「复制复刻 Prompt」复制后粘贴到 v0。",
      breakdown: "Code breakdown",
      scenarios: "When to use",
      avoid: "When not to use",
      a11y: "Accessibility",
      sources: "Sources",
      support: "Browser support",
      fallback: "Fallback",
      origin: "Origin",
      aliases: "Aliases",
      officialDefault: "official default",
      /** V22 entry reference image (link in the demo panel head; opens the image in a new tab) */
      referenceImage: "Reference image",
      referenceImageTip:
        "Deterministic capture of the live-demo stage (default params · dark theme · reduced motion, 842×560 WebP). Feed it to a multimodal model as the visual target; captured on this site, not an official product screenshot.",

      /** Idle auto-tour RM degradation note (research 22 §7 R2-2; one static line shown under reduced motion, toggle is pure CSS) */
      tourNoteRm: "Auto-tour is disabled under reduced motion",
      /** Same-category prev/next pager (spec §4.3 bottom nav; checklist entry-prev-next-pager) */
      pagerPrev: "Previous",
      pagerNext: "Next",
      pagerNav: "Entries in this category",
      /** Hint chip for the ←/→ entry keyboard navigation (in the entry pager; checklist entry-keyboard-nav) */
      pagerKbd: "Arrow keys",
      /** "What's next" recommendation panel (research 19 §4.2: relation word + target entry + one-line reason, ≤3 items) */
      nextTitle: "What's next",
      nextHint: "Ordered by grounding: curated > path next stop > reverse > path & recipe membership",
      nextTypePath: "Path",
      nextTypeRecipe: "Recipe",
      nextTypeEntry: "Entry",
      nextAll: "Open the knowledge graph →",
    },
    footer: {
      /* dd-10: previous note ("Demo code MIT · Text CC BY-NC 4.0 · …") duplicated the
         License column verbatim; removed together with the .site-footer-note render */
      /** Three-column footer (footer-thin): license / category nav / machine entry points */
      colLicense: "License",
      colNav: "Categories",
      colMachine: "Machine entry points",
      licenseDemo: "Demo code",
      licenseText: "Text",
      licenseSource: "Every value cites a first-party source",
      machineLlms: "llms.txt · full entry index",
      machineRegistry: "registry · component items",
      machineMcp: "MCP · replication prompt server",
      /* Site "switch sounds" panel (liquid theme reveal; default off, visible
         labels, persisted per browser via localStorage "atlas-sound") */
      soundHeading: "Switch sounds",
      soundToggle: "Sounds",
      soundVolume: "Volume",
      soundPreview: "Preview",
      soundPhasePour: "Pour",
      soundPhaseSplash: "Splash",
      soundPhaseRise: "Rise",
      soundPhaseFinish: "Finish",
      soundHint: "Synchronized sounds for the liquid theme switch; the toggle and volume are stored in this browser.",
    },
    resources: {
      title: "A map for going deeper",
      intro:
        "The primer is only the start — once you have finished an entry, these are the next stops: official specs, component libraries, interaction tools, inspiration galleries and deep-dive docs, each saying when to use it. All links open in a new window.",
      countLabel: "resources",
      groups: {
        spec: { name: "Official design specs" },
        lib: { name: "Component libraries" },
        tool: { name: "Interaction and motion tools" },
        gallery: { name: "Inspiration galleries" },
        docs: { name: "Deep-dive docs" },
      },
      goDeeper: "Go deeper",
      goDeeperHint: "Official entry points and hands-on tools for this system",
      more: "All resources →",
      homeEntry: "Go beyond: specs · libraries · tools · galleries →",
    },
    trends: {
      title: "Design trend tracker",
      intro:
        "Ten directional signals distilled from 2023–2026 annual trend reports and first-party generation stats: which styles are rising, which are cooling. Every trend carries its stat basis and research source, cross-linked to evergreen entries on this site.",
      countLabel: "trends",
      /** Page-head standing notice: trends are point-in-time snapshots; refresh method and definitions live in the data file */
      snapshotNote:
        "Trends are point-in-time snapshots (research dated 2026-11-20), not live data; the refresh recipe and stat definitions live in src/data/trends.ts.",
      rising: "Rising",
      cooling: "Cooling",
      badgeRising: "Rising",
      badgeCooling: "Cooling",
      relatedLabel: "On this site",
      noteLabel: "Basis",
      sourceLabel: "Source",
      homeEntry: "Design trends →",
      resourcesEntry: "Trend tracker: rising & cooling →",
    },
    /** Design recipes layer (/recipes/ and /en/recipes/; blueprint V2): compositions of existing entries */
    recipes: {
      navLabel: "Recipes",
      title: "Design recipes",
      /* mobile-8: dropped the registry-filling instruction sentence and the internal
         dossier number — visitor-facing copy only */
      intro:
        "The recipes layer: ready-made compositions of existing entries — each recipe declares which entries it combines and why, plus a one-click composite replication prompt (goal → per-component parameter snapshots → per-component acceptance criteria).",
      countLabel: "recipes",
      /* dark-1: arrow glyph moved to the .recipe-cta-arrow span (see zh recipes.entryCta) */
      entryCta: "Open recipe",
      combinesLabel: "Combines",
      combinesCountSuffix: "entries",
      rationaleTitle: "Why these combine",
      promptTitle: "Composite replication prompt",
      draftBadge: "In writing",
      homeEntry: "Design recipes →",
      /* newpages-4: recipe-detail related panel (same .next-panel craft as entry pages) */
      relatedHint: "Related recipes and the paths that use this one",
      reasonShared: "shares {n} combined entries",
      reasonPath: "this path steps through this recipe",
    },
    /** Learning paths layer (/paths/ and /en/paths/): ordered routes through entries and recipes; architecture mirrors the recipes layer */
    paths: {
      navLabel: "Learning paths",
      title: "Learning paths",
      /* mobile-8: dropped the registry-filling instruction sentence (same as recipes.intro) */
      intro:
        "The paths layer: ordered learning routes through existing entries and recipes — each path states who it is for, what you can do when you finish, which entries/recipes it cites in order (each step with a \"why now\" note), and closes with a self-check list (progress is saved in your browser).",
      countLabel: "paths",
      /* dark-1: arrow glyph moved to the .recipe-cta-arrow span (see zh recipes.entryCta) */
      entryCta: "Open path",
      audienceLabel: "Who it's for",
      stepsLabel: "Path steps",
      stepsCountSuffix: "steps",
      whyNowLabel: "Why now",
      checklistTitle: "Self-check",
      checklistHint: "Tick each criterion as you verify it; progress is saved in your browser (localStorage), never synced to a server.",
      checklistReset: "Reset progress",
      progressLabel: "Done",
      draftBadge: "In writing",
      homeEntry: "Learning paths →",
      /* newpages-4: path-detail related panel (sibling paths + recipes built on these steps) */
      relatedHint: "Related paths and recipes built on these steps",
      reasonShared: "shares {n} step targets",
      reasonRecipe: "combines entries from this path",
    },
    /** Studio page (/studio/ and /en/studio/, V21): drag entries onto a canvas, tune, export a replication prompt */
    studio: {
      navLabel: "Studio",
      title: "Studio",
      tagline: "Pick entries from the atlas, drag them onto the canvas, position and tune them, then export a prompt an agent replicates one-to-one. No drawing lines from scratch.",
      howTitle: "Three steps",
      how1: "Search the entry library on the left; click an entry or drag it onto the canvas.",
      how2: "Drag a node's top bar to place it; select it and tune its parameters in the right pane. Every node is tuned independently.",
      how3: "Export with Replication prompt, or download the board file and hand it to an agent connected to the MCP.",
      loading: "Loading studio…",
      needJs: "The studio runs live in the browser and needs JavaScript enabled.",
      paletteTitle: "Entry library",
      searchLabel: "Search entries",
      searchPlaceholder: "Search zh/en names or aliases, e.g. glass, backdrop",
      allCategories: "All",
      more: "{n} more — type to narrow down",
      noMatch: "No matching entries",
      paletteLoading: "Loading library…",
      paletteError: "Failed to load the library — refresh to retry",
      badgeFixedId: "fixed id",
      badgeGlobal: "global fx",
      tipFixedId: "This demo uses hard-coded DOM ids. Two copies on one board duplicate the ids; labels and focus resolve to the first instance.",
      tipGlobal: "This demo mutates document-level state (html / body attributes or View Transition); other nodes on the board may be affected.",
      boardName: "Board name",
      boardNamePlaceholder: "Untitled board",
      template: "Template",
      templatePick: "Apply a template…",
      frame: "Canvas",
      frames: { phone: "Phone 390", tablet: "Tablet 834", desktop: "Desktop 1440", free: "Free canvas" },
      frameW: "W",
      frameH: "H",
      bg: "Canvas background",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      zoomFit: "Fit canvas",
      tidy: "Tidy spacing",
      nodesCount: "{n} nodes",
      emptyTitle: "The canvas is empty",
      emptyHint: "Drag an entry in from the left, or apply a template from the toolbar.",
      nodeAria: "{id}, {name}. Arrow keys move, Shift accelerates, Delete removes",
      resizeAria: "Resize {id}",
      loadingDemo: "Loading demo…",
      missingDemo: "This entry has no demo",
      inspectorNode: "Node",
      inspectorBoard: "Board",
      geometry: "Position & size (px)",
      openEntry: "Open entry page →",
      fitHeight: "Fit content height",
      raise: "Raise",
      lower: "Lower",
      duplicate: "Duplicate",
      remove: "Remove node",
      noSelection: "No node selected",
      noSelectionHint: "Click a node's top bar on the canvas to select it; its parameter panel appears here.",
      boardNodes: "Nodes",
      conflictNotice: "{n} style overlap(s) on this board ({list}): the canvas preview may be off. The exported prompt is compiled from each entry's parameters and never reads the canvas DOM, so it is unaffected.",
      clearBoard: "Clear canvas",
      clearConfirm: "Clear the canvas? The current board is removed from this browser.",
      limitReached: "Node limit reached ({n})",
      exportTitle: "Replication prompt",
      modeFull: "Full",
      modeCompact: "Compact",
      modeFullHint: "Each node embeds the full text of its entry page's Copy replication prompt, verbatim. For agents that read long prompts.",
      modeCompactHint: "Each node keeps only its Goal, Scene and Spec sections plus the entry URL. For agents on the MCP or with web access.",
      exportStats: "{n} nodes · {chars} chars",
      copy: "Copy replication prompt",
      copied: "Copied ✓",
      copyFailed: "Copy failed — select the text in the preview manually",
      downloadMd: "Download .md",
      downloadBoard: "Download board file",
      importBoard: "Import board file",
      share: "Share link",
      shared: "Share link copied ✓",
      mcpTitle: "Hand it to an agent",
      mcpHint: "Save the board file locally; an agent reads the same prompt through the MCP tool build_board_prompt, or takes the share link directly (url argument).",
      saveTitle: "Keep in this browser",
      saveName: "Board name",
      save: "Save current board",
      savedList: "Saved boards",
      savedEmpty: "No saved boards yet.",
      load: "Load",
      deleteSaved: "Delete",
      statusSaved: "Autosaved in this browser",
      statusImported: "Imported: {name} ({n} nodes)",
      statusCorrected: "Imported; {n} invalid values were corrected automatically",
      statusImportFail: "Import failed: {msg}",
      statusShareFail: "The board in this share link is invalid: {msg}",
      statusCleared: "Canvas cleared",
      statusTemplate: "Template applied: {name}",
    },
    /** Knowledge graph page (/graph/ and /en/graph/): the entry relation network (research 19 §4.3 hierarchy) */
    graph: {
      navLabel: "Graph",
      title: "Knowledge graph",
      /* newpages-6: {n} interpolated with the build-time entry count (see zh graph.intro) */
      intro:
        "The site's entry relation network: {n} entries clustered into the ten categories, with recipes and paths hanging below as resource nodes; edges draw only the high-confidence subset of recipe combines, path steps and curated relations. The static SVG is generated at build time — the same data always yields the same graph, zero JS, no animation (naturally reduced-motion safe); every node is hoverable, clickable and tabbable, and the text relation list grouped by relation type sits at the bottom.",
      countLabel: "entries",
      edgeCountLabel: "relations",
      legendTitle: "Legend",
      legendRecipe: "Recipe combines",
      legendPath: "Path steps",

      legendRequires: "Requires",
      legendExtends: "Extends",
      legendPairsWith: "Pairs with",
      legendContrasts: "Contrasts",
      bandLabel: "Resource nodes · recipes & paths",
      footNote:
        "The layout is computed once at build time (in-cluster: ≤8 single ring, ≤15 double ring, >15 grid; per out/design-study/19-knowledge-graph.md §3.3) with zero runtime computation; on mobile the whole graph scrolls horizontally.",
      /* Graph filter (visible label + placeholder examples; every example must really
         match: data-search = zh title + en title + id lowercased and joined — the three
         examples hit the three matching dimensions) */
      filterLabel: "Filter by title or id",
      filterPlaceholder: "e.g. Glassmorphism, backdrop, styles/glassmorphism",
      /* Relation readout line under the graph (role="status"; {n} has no plural split so
         both keys hold the same shape). statusRelTpl: {title}=node name, {n}=relation
         count, {list}=`kind word target name` items (· separated);
         statusNoRelation = neutral copy for relation-less nodes, joined with " · " */
      statusIdle: "Hover or keyboard-focus a node to see its relations; or use the filter above to locate nodes by zh/en title or id.",
      statusNoRelation: "no relations",
      statusRelTpl: "{title} · {n} relations: {list}",
      statusMatchOne: "{n} match",
      statusMatchMany: "{n} matches",
      listTitle: "Relation list",
      listHint: "Grouped by relation type; every row links to its page.",
      groupRecipe: "Recipe combines",
      groupPath: "Path steps",


      stepLabel: "step",
      stepSuffix: "",
      homeEntry: "Knowledge graph →",
    },
    /** 404 page (zh-only page; kept in the site design language, checklist missing-404-page) */
    notFound: {
      title: "Page not found",
      message: "The page you are looking for doesn't exist or has moved — head back home or pick a category below.",
      catsLabel: "Restart from a category",
    },
    langSwitch: "中文",
  },
} as const;

export type UiDict = (typeof ui)["zh"];

export function t(locale: Locale): UiDict {
  return ui[locale] as UiDict;
}
