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
      /* vd-03(视觉评审·桌面深浅):跨行 bento 格(styles 2×2、materials/motion
         1×2 tall)中部的分类 tagline,术语与分类名对齐(spec §2.1 十分类命名) */
      bentoNote: {
        styles: "从瑞士国际主义到新粗野主义的流派谱系",
        materials: "玻璃、颗粒与光影的材质配方",
        motion: "弹簧、缓动与滚动驱动的微交互语法",
      },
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
      openV0: "在 v0 打开",
      openV0Hint: "在 v0 打开复刻 Prompt(新窗口打开,自动预填) · Open replication prompt in v0 (new tab, prefilled)",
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
      paramEffectHint: "改动即时生效",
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
      categories: { styles: "风格流派", materials: "材质与光影", motion: "动效与微交互", color: "色彩与主题", type: "排版", layout: "布局与响应式", components: "前端部件", icons: "图标体系", dataviz: "数据可视化", principles: "交互法则" },
      subgroups: { basic: "基础", form: "表单", feedback: "反馈", data: "数据", navigation: "导航", other: "其他", ai: "AI 界面" },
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
      legendCurated: "精选关系",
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
      groupCurated: "精选关系",
      curLabel: "组合",
      stepLabel: "第",
      stepSuffix: "步",
      homeEntry: "知识图谱 →",
    },
    /** 404 页(zh 单页;设计语言内,清单 missing-404-page) */
    notFound: {
      title: "页面未找到",
      message: "你要找的页面不存在或已被移动——从首页或下方分类重新出发。",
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
      /* vd-03:跨行 bento 格的分类 tagline(与 zh 同位;术语对应分类名) */
      bentoNote: {
        styles: "A lineage from Swiss Style to neo-brutalism",
        materials: "Recipes of glass, grain and light",
        motion: "Springs, easings and scroll-driven motion",
      },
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
      openV0: "Open in v0",
      openV0Hint: "Open the replication prompt in v0 (new tab, prefilled) · 在 v0 打开复刻 Prompt(新窗口打开,自动预填)",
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
      paramEffectHint: "changes apply instantly",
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
      categories: { styles: "Styles", materials: "Materials", motion: "Motion", color: "Color", type: "Typography", layout: "Layout", components: "Components", icons: "Icons", dataviz: "Data Viz", principles: "Principles" },
      subgroups: { basic: "Basic", form: "Form", feedback: "Feedback", data: "Data", navigation: "Navigation", other: "Other", ai: "AI Interfaces" },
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
      legendCurated: "Curated relations",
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
      groupCurated: "Curated relations",
      curLabel: "combines",
      stepLabel: "step",
      stepSuffix: "",
      homeEntry: "Knowledge graph →",
    },
    /** 404 page (zh-only page; kept in the site design language, checklist missing-404-page) */
    notFound: {
      title: "Page not found",
      message: "The page you are looking for doesn't exist or has moved — head back home or pick a category below.",
    },
    langSwitch: "中文",
  },
} as const;

export type UiDict = (typeof ui)["zh"];

export function t(locale: Locale): UiDict {
  return ui[locale] as UiDict;
}
