import type { CategoryId, LocalizedText } from "@/lib/types";

/**
 * 「设计配方」层注册表 —— 把既有条目组合成完整方案(/recipes/;蓝图 V2)。
 * 数据纪律:每份配方 = 组合依据(rationale)+ 组合条目(combines)+ 复刻种子
 * (promptSeeds),全部提炼自 16 号组合配方调研 out/design-study/16-composition-recipes.md
 * (§7「八份配方逐份官方依据」配方 a–h 与 §8「十条签名巧思」),rationale 与
 * source 字段逐条注明调研小节出处。
 *
 * combines 纪律:slug 形如 "category/slug",必须与 src/content/entries 真实目录
 * 一致(trends.ts 同规;配方页构建期会做守卫校验,见 src/pages/recipes/[id].astro)。
 * 参数快照/验收要点不在本文件重复:构建期直接读各条目 schema.json 的
 * params 默认值与 promptTemplate(单一事实来源在条目,注册表只存引用)。
 *
 * demo 引用纪律:demo 存「组件键」而非组件本体 —— client: 指令要求页面静态
 * import 组件(src/pages/recipes/[id].astro 的 RECIPE_DEMOS 静态表把键解析为
 * 组件引用后挂岛),注册表本身保持可序列化(llms.txt / sitemap 端点直接消费,
 * 不牵 React 进端点模块)。组件本体统一放 src/components/recipes/{Key}.tsx。
 *
 * 本阶段(批次 b28-recipes-b)收齐 8 份:批次 b27-recipes-a 先发配方 a–e
 * (glass-card-pro + dashboard-tile + segmented-form-flow + command-surface +
 * media-hero),本批补齐配方 f–h(notification-stack · onboarding-journey ·
 * analytics-table)为 published(完整数据 + demo 岛屿 + 组合式 Prompt),
 * 并按 16 号调研 §7-配方 a 校对完善 glass-card-pro(nameZh 显示名定为
 * 「玻璃卡片·完整版」,rationale 补全 §7-a 官方依据引用);全站无 draft 占位。
 */

/** demo 组件键:↔ src/components/recipes/{Key}.tsx(页面侧 RECIPE_DEMOS 静态解析) */
export type RecipeDemoKey =
  | "GlassCardPro"
  | "DashboardTile"
  | "SegmentedFormFlow"
  | "CommandSurface"
  | "MediaHero"
  | "NotificationStack"
  | "OnboardingJourney"
  | "AnalyticsTable"
  | "SelectionLab";

/** 配方 prompt 种子(配方级;逐组件参数/验收由条目 schema 供给) */
export interface RecipePromptSeeds {
  /** 目标段:多组件方案一句话 */
  goal: LocalizedText;
  /** 配方级验收要点(组合衔接纪律,16 号调研 §8 巧思) */
  acceptance: LocalizedText[];
}

interface RecipeBase {
  /** 稳定 id(kebab-case;路由 /recipes/[id]/ 与清单引用) */
  id: string;
  /** 中文名(zh 站展示名) */
  nameZh: string;
  /** 英文名(en 站展示名;zh 站小字并列可检索) */
  name: string;
  /** 一句话定位 */
  tagline: LocalizedText;
  /** 组合条目(指向既有条目;category 必须落在 CATEGORIES 封闭列表) */
  combines: { category: CategoryId; slug: string }[];
  /** 组合依据(引用 16 号组合配方调研要点) */
  rationale: LocalizedText;
  /** 调研出处:out/design-study/16-composition-recipes.md 的具体小节(逐份强制标注) */
  source: string;
}

/** 已发布配方:demo 岛屿 + 复刻种子齐备 */
export interface PublishedRecipe extends RecipeBase {
  status: "published";
  demo: RecipeDemoKey;
  promptSeeds: RecipePromptSeeds;
}

/** 撰写中配方:占位卡片(列表渲染「撰写中」态;不产出详情页、不进 sitemap) */
export interface DraftRecipe extends RecipeBase {
  status: "draft";
  demo: null;
  promptSeeds: null;
}

export type Recipe = PublishedRecipe | DraftRecipe;

/** published 守卫(getStaticPaths / prompt 构建前收窄) */
export function isPublished(r: Recipe): r is PublishedRecipe {
  return r.status === "published";
}

/**
 * 构建期守卫(常驻版, trends.astro 同法):combines 的 slug 必须真实存在于
 * src/content/entries,否则构建直接失败 —— 防止注册表写死失效互链;
 * published 配方必须带 demo 与 promptSeeds(壳阶段即保证接线面完整)。
 */
export function assertRecipesValid(
  metas: { slug: string }[],
  recipeIds: string[],
): void {
  const seen = new Set<string>();
  for (const r of RECIPES) {
    if (seen.has(r.id)) throw new Error(`recipes.ts: 配方 id "${r.id}" 重复`);
    seen.add(r.id);
    for (const c of r.combines) {
      const slug = `${c.category}/${c.slug}`;
      if (!metas.some((m) => m.slug === slug)) {
        throw new Error(`recipes.ts: 配方 ${r.id} 的 combines "${slug}" 不存在于 src/content/entries`);
      }
    }
    if (isPublished(r)) {
      if (!recipeIds.includes(r.id)) {
        throw new Error(`recipes.ts: 配方 ${r.id} status=published 但不在 RECIPE_IDS 发布清单`);
      }
    } else if (recipeIds.includes(r.id)) {
      throw new Error(`recipes.ts: 配方 ${r.id} status=draft 却出现在 RECIPE_IDS 发布清单`);
    }
  }
  for (const id of recipeIds) {
    if (!RECIPES.some((r) => r.id === id)) {
      throw new Error(`recipes.ts: RECIPE_IDS 含未注册的配方 id "${id}"`);
    }
  }
}

/** 已发布(有详情页)配方 id 清单 —— getStaticPaths / sitemap / llms.txt 同源 */
export const RECIPE_IDS = [
  "glass-card-pro",
  "dashboard-tile",
  "segmented-form-flow",
  "command-surface",
  "media-hero",
  "notification-stack",
  "onboarding-journey",
  "analytics-table",
  "selection-lab",
] as const;

/** 配方总数(页头 mono 计数用;含撰写中占位) */
export const RECIPE_COUNT = 9;

/** 注册顺序 = 16 号调研 §7 配方 a–h 顺序 */
export const RECIPES: Recipe[] = [
  /* ── 配方 a · 玻璃卡片·完整版(唯一格式样板;完整数据 + demo 岛屿;
        nameZh 显示名带「·」,16 号调研 §7 小节标题原文为「玻璃卡片完整版」)── */
  {
    id: "glass-card-pro",
    nameZh: "玻璃卡片·完整版",
    name: "Glass Card Pro",
    status: "published",
    tagline: {
      zh: "玻璃拟态材质 + M3 内容色状态层 + Fluent 主题投影 + 按压反馈对:四层各司其职的生产级玻璃卡完整方案。",
      en: "Glassmorphism material + M3 content-color state layers + Fluent theme shadow + press-feedback pair: a production-grade glass card in four cooperating layers.",
    },
    combines: [
      { category: "styles", slug: "glassmorphism" },
      { category: "materials", slug: "m3-state-layers" },
      { category: "materials", slug: "theme-shadow" },
      { category: "motion", slug: "press-feedback" },
    ],
    rationale: {
      zh: "16 号调研 §7-配方 a:玻璃拟态的唯一完整官方体系是 Apple Liquid Glass——玻璃只给控件与导航层(Don't use Liquid Glass in the content layer)、Use Liquid Glass effects sparingly;两个变体按语义选:regular(模糊+调亮度,适合 alert/sidebar/popover 等文字多的浮层)与 clear(高透,只给媒体之上的组件;底层内容亮时加 35% 不透明度暗色压暗层),厚度 ultraThin/thin/regular/thick 按语义选、越厚对比越好;材质上放文字必须用 vibrant 色(https://developer.apple.com/design/human-interface-guidelines/materials )。按压反馈不靠玻璃表达,交给 M3 内容色状态层:颜色取内容色(on color)而非容器色、一次只叠一层,固定档 hover +8%/focus +10%/press +10%/drag +16%(https://m3.material.io/foundations/interaction/states/state-layers );海拔语义交给投影——M3 静止卡只允许 0~+3、hover 可抬一级,阴影「小而锐=近、大而柔=远」(https://m3.material.io/styles/elevation/applying-elevation );Ant 三级阴影中卡片 hover 用第 1 层 @shadow-1(0 1px 2px -2px rgba(0,0,0,.16)…,§2.3 精确值),配 motionDurationFast 0.1s 过渡(https://ant.design/docs/spec/shadow-cn/ ),只在层级真变化时换档。自定义按钮必配按压态——Apple「Always include a press state for a custom button」(https://developer.apple.com/design/human-interface-guidelines/buttons ),本站按压对 = scale 0.96 + alpha 状态层成对出现。TDesign/Arco/Semi 无官方玻璃拟态卡片配方 → 未证实(§9 清单;容器/间距可引 TDesign 布局数值辅助,https://tdesign.tencent.com/design/layout )。四件套分工:材质管氛围、状态层管反馈、投影管海拔、按压对管触感(§8 巧思 1–3;组合衔接口径 = 玻璃管氛围、别再叠装饰,按压态交给状态层/按压变形,Liquid Glass 对直接触摸加强反馈)。",
      en: "Research 16 §7 recipe-a: Apple Liquid Glass is the only complete official glass system — glass belongs to controls/nav layers only (Don't use Liquid Glass in the content layer), use it sparingly; pick variants by semantics: regular (blur + brightness tuning for text-heavy overlays like alerts/sidebars/popovers) and clear (highly translucent, only over media; add a 35%-opacity dark dimming layer when the underlying content is bright), thickness ultraThin/thin/regular/thick by semantics — thicker = better contrast; text on materials must use vibrant colors (https://developer.apple.com/design/human-interface-guidelines/materials ). Press feedback is NOT expressed with glass but with M3 content-color state layers: color from the content color (on color), one layer at a time, fixed tiers hover +8% / focus +10% / press +10% / drag +16% (https://m3.material.io/foundations/interaction/states/state-layers ); elevation semantics live in shadows — M3 allows 0~+3 at rest with hover lifting one level, and \"small and sharp = near, large and soft = far\" (https://m3.material.io/styles/elevation/applying-elevation ); card hover takes Ant's level-1 shadow @shadow-1 (0 1px 2px -2px rgba(0,0,0,.16)…, exact §2.3 values) with a motionDurationFast 0.1s transition (https://ant.design/docs/spec/shadow-cn/ ), switching levels only when hierarchy truly changes. Custom buttons always carry a press state — Apple's \"Always include a press state for a custom button\" (https://developer.apple.com/design/human-interface-guidelines/buttons ), here as the paired scale-0.96 + alpha state layer. TDesign/Arco/Semi have no official glassmorphism card recipe → unverified (§9 list; container/spacing may lean on TDesign layout numbers, https://tdesign.tencent.com/design/layout ). Division of labor (§8 craft 1–3): material owns ambience, state layer owns feedback, shadow owns elevation, press pair owns touch (composition glue: glass owns ambience, never stack decoration on it; press states go to state layers / press morphing, and Liquid Glass intensifies feedback for direct touch).",
    },
    source:
      "out/design-study/16-composition-recipes.md §7 配方 a「玻璃卡片完整版」+ §8 巧思 1–3(依据:HIG Materials/Buttons、M3 State layers/Elevation、Ant shadow-cn/message Token)",
    demo: "GlassCardPro",
    promptSeeds: {
      goal: {
        zh: "组合一块生产级玻璃卡片:玻璃拟态材质层(磨砂玻璃面板)+ M3 内容色状态层反馈 + Fluent 主题投影海拔 + 按压反馈对,悬浮于彩色渐变/照片背景之上;四层各司其职——材质管氛围、状态层管反馈、投影管海拔、按压对管触感。",
        en: "Compose a production-grade glass card: glassmorphism material layer (frosted panel) + M3 content-color state-layer feedback + Fluent theme-shadow elevation + a press-feedback pair, floating over a colorful gradient/photo backdrop; four cooperating layers — material owns ambience, state layer owns feedback, shadow owns elevation, press pair owns touch.",
      },
      acceptance: [
        {
          zh: "玻璃材质层与交互反馈层严格分层:材质只管氛围(blur/fill/border/radius),反馈交给状态层与按压对,不在玻璃上再叠装饰",
          en: "Material and interaction layers stay separated: the material only sets ambience (blur/fill/border/radius); feedback goes to state layers and the press pair — never stack decoration on glass",
        },
        {
          zh: "状态层颜色取内容色(on color)而非容器色,一次只叠一层;hover +8%、focus +10%、press +10%",
          en: "State layers use the content color (on color), not the container color; one layer at a time; hover +8%, focus +10%, press +10%",
        },
        {
          zh: "投影只在层级真变化时换档:hover 抬升至第一层悬浮阴影(Ant @shadow-1 语义),静止回落",
          en: "Shadow levels change only when hierarchy truly changes: hover lifts to the level-1 shadow (Ant @shadow-1 semantics) and settles back at rest",
        },
        {
          zh: "自定义按钮必须配按压态(Apple Buttons 铁律):scale 0.96 + alpha 状态层成对出现",
          en: "Custom buttons always carry a press state (Apple Buttons rule): scale 0.96 paired with an alpha state layer",
        },
        {
          zh: "玻璃上文字按透出的最亮/最暗背景两端核对 4.5:1;不支持 backdrop-filter 时提供实底回退",
          en: "Check text on glass against the brightest and darkest backdrop extremes for 4.5:1; provide a solid-surface fallback when backdrop-filter is unsupported",
        },
      ],
    },
  },

  /* ── 配方 b–h:撰写中占位(数据以本注册表为准;填充时把 status 改为
     "published" 并补 demo/promptSeeds,详情页与 sitemap 自动跟随)── */
  /* ── 配方 b · 仪表盘数据卡(bento 网格 + 密度规范 + 骨架加载 + 磁吸点缀)── */
  {
    id: "dashboard-tile",
    nameZh: "仪表盘数据卡",
    name: "Dashboard Tile",
    status: "published",
    tagline: {
      zh: "bento 网格 + 密度规范 + 骨架加载 + 磁吸点缀:仪表盘数据卡的组合方案。",
      en: "Bento grid + density rules + skeleton loading + a magnetic accent: the dashboard data tile composition.",
    },
    combines: [
      { category: "styles", slug: "bento-grid" },
      { category: "dataviz", slug: "dataviz-dashboard-density" },
      { category: "motion", slug: "skeleton-loading" },
      { category: "motion", slug: "magnetic-hover" },
    ],
    rationale: {
      zh: "16 号调研 §7-配方 b:「bento grid」官方术语未证实(§9 清单),替代依据是各系栅格数值——容器层 bento 取调研配方 repeat(4, minmax(0,1fr))/行高 180px/间隙 16px/圆角 24px(superdesign.dev 条目 schema 官方默认);面板密度层走 Grafana 面板数值 gap 8px(GRID_CELL_VMARGIN)/行高 30px(GRID_CELL_HEIGHT)/KPI 面板 3 格=90px、Power BI 字号阶梯 45/12/12/10;宏观栅格依据 = Ant 24 栅格/基数 8(https://ant.design/docs/spec/layout-cn/ )+ TDesign 基数 8px/gutter 16px(https://tdesign.tencent.com/design/layout )+ M3 spacing 线性 scale(https://m3.material.io/styles/spacing/applying-spacing )。密度切换只动间距不动字号(Ant Table 三档 cellPadding 16/12/8 而 cellFontSize 恒 14,https://ant.design/components/table-cn/ ;ProTable 密度切换是一等工具栏能力)。骨架占位尺寸=真实卡片尺寸、加载完成零位移——Ant「只在第一次加载数据时使用骨架屏」(https://ant.design/components/skeleton-cn/ )+ Apple Loading「show something as soon as possible」内容到达即替换(https://developer.apple.com/design/human-interface-guidelines/loading )+ M3 把 Skeleton loaders 官方列为六大转场模式之一(https://m3.material.io/styles/motion/transitions/transition-patterns )+ TDesign 首屏禁顺序动画(https://tdesign.tencent.com/design/motion )(§8 巧思 5「骨架屏是布局的预告片」)。磁吸按钮为点缀层(radius 0.45/lerp 0.15,条目 schema 默认),触屏与 reduced-motion 用户直接关掉磁吸走普通按压态。",
      en: "Research 16 §7 recipe-b: \"bento grid\" is not an official term anywhere (§9 unverified list) — the working basis is each system's grid numbers. The container bento takes the researched recipe repeat(4, minmax(0,1fr))/180px rows/16px gap/24px radius (entry-schema defaults from superdesign.dev); the panel density layer uses Grafana panel numbers — gap 8px (GRID_CELL_VMARGIN), row height 30px (GRID_CELL_HEIGHT), KPI panel = 3 rows = 90px, Power BI type ladder 45/12/12/10. Macro-grid grounding: Ant 24-col/base-8 (https://ant.design/docs/spec/layout-cn/ ) + TDesign base 8px/gutter 16px (https://tdesign.tencent.com/design/layout ) + M3 linear spacing scale (https://m3.material.io/styles/spacing/applying-spacing ). Density switches spacing only, never font size (Ant Table three cellPadding tiers 16/12/8 with cellFontSize fixed at 14, https://ant.design/components/table-cn/ ; ProTable ships density switching as a first-class toolbar action). Skeleton sizes equal real card sizes so loading lands with zero shift — Ant \"use skeletons only on the first data load\" (https://ant.design/components/skeleton-cn/ ) + Apple Loading \"show something as soon as possible\", replace on arrival (https://developer.apple.com/design/human-interface-guidelines/loading ) + M3 officially lists skeleton loaders among its six transition patterns (https://m3.material.io/styles/motion/transitions/transition-patterns ) + TDesign forbids first-screen sequential animation (https://tdesign.tencent.com/design/motion ) (§8 craft 5: \"the skeleton is the layout's trailer\"). The magnetic button is an accent layer (radius 0.45 / lerp 0.15, entry-schema defaults) — touch and reduced-motion users get plain press states with magnetics off.",
    },
    source:
      "out/design-study/16-composition-recipes.md §7 配方 b「仪表盘数据卡」+ §8 巧思 5(依据:HIG Loading、M3 transition-patterns/skeleton loaders、Ant Skeleton/Table/layout-cn、TDesign layout/motion、Grafana/Power BI 密度数值)",
    demo: "DashboardTile",
    promptSeeds: {
      goal: {
        zh: "组合一块仪表盘数据卡页面:容器层用 bento 网格(repeat(4, minmax(0,1fr))/行高 180px/间隙 16px/圆角 24px),面板内部按仪表盘密度规范(Grafana gap 8px/行高 30px/KPI 面板 3 格、Power BI 字号阶梯 45/12/12/10),首次加载用与真实卡片同尺寸的骨架占位(扫光脉动 1200ms、完成零位移换载),hero 格配一枚磁吸按钮点缀(radius 0.45/lerp 0.15);密度切换只动间距不动字号。",
        en: "Compose a dashboard data-tile page: a bento container grid (repeat(4, minmax(0,1fr))/180px rows/16px gap/24px radius), panels following dashboard-density rules (Grafana gap 8px / row height 30px / KPI = 3 rows, Power BI type ladder 45/12/12/10), first-load skeletons sized exactly like the real cards (1200ms shimmer, zero-shift swap on arrival), and one magnetic accent button on the hero tile (radius 0.45 / lerp 0.15); density switching touches spacing only, never font size.",
      },
      acceptance: [
        {
          zh: "两套网格各司其职:容器 bento(cols 4/rowHeight 180px/gap 16px/radius 24px)管板块构图,面板内密度(gap 8px/rowHeight 30px,--dvz-gap/--dvz-row)管信息密度;间隙不统一 bento 立刻散架",
          en: "Two grids, two jobs: the container bento (cols 4 / rowHeight 180px / gap 16px / radius 24px) owns composition, in-panel density (gap 8px / rowHeight 30px via --dvz-gap/--dvz-row) owns information density; uneven gaps break the bento instantly",
        },
        {
          zh: "密度切换只动间距与行高、字号阶梯基本不动(comfortable 45/12/12/10;compact 演示档:间距减半、行高 ×0.8、callout 45→32、label 10→9——官方无 compact 数值惯例,未证实;9px 已是 AA 可读下限);Ant Table 口径:三档 cellPadding 16/12/8 而 cellFontSize 恒 14",
          en: "Density switching changes spacing and row height, leaving the type ladder mostly intact (comfortable 45/12/12/10; compact demo tier: halved spacing, ×0.8 rows, callout 45→32, label 10→9 — no official compact conventions exist, unverified; 9px is at the AA readability floor); Ant Table: cellPadding 16/12/8 across three tiers while cellFontSize stays 14",
        },
        {
          zh: "骨架占位尺寸=真实卡片尺寸(同一 grid 模板),内容到达快速淡入、零位移;骨架只用于首次加载(重放按钮仅为演示),「正在加载」语义用 aria-busy/状态文字兜底而非只靠扫光动画",
          en: "Skeleton sizes equal real card sizes (same grid template); content fades in fast with zero shift; skeletons are first-load only (the replay button is a demo affordance); \"loading\" semantics ride on aria-busy/status text, never on the shimmer alone",
        },
        {
          zh: "扫光脉动 1200ms 水平档为社区常见值(未证实:M3 只要求「微妙脉动」未记载数值);reduced-motion 时脉动停用、色块保持静态基色",
          en: "The 1200ms horizontal shimmer is a common community value (unverified: M3 only demands a \"subtle pulse\" and records no number); under reduced-motion the pulse stops and blocks keep their static base color",
        },
        {
          zh: "磁吸按钮是点缀不是必需:radius 0.45/lerp 0.15(逐帧插值 current += (target−current)×0.15),prefers-reduced-motion 或 hover:none 时整体关闭、直出普通按压态;键盘聚焦走 focus-visible 描边不产生位移",
          en: "The magnetic button is an accent, not a requirement: radius 0.45 / lerp 0.15 (per-frame current += (target−current)×0.15); fully off under prefers-reduced-motion or hover:none with plain press states instead; keyboard focus keeps the focus-visible ring with zero translation",
        },
      ],
    },
  },
  /* ── 配方 c · 分段表单流(步骤条 + 状态层 + 提交反馈弹簧 + 键盘导航)── */
  {
    id: "segmented-form-flow",
    nameZh: "分段表单流",
    name: "Segmented Form Flow",
    status: "published",
    tagline: {
      zh: "步骤条 + M3 状态层 + 提交反馈弹簧 + 键盘导航:分步表单的组合方案。",
      en: "Steps + M3 state layers + a spring submit toast + keyboard navigation: the stepped-form composition.",
    },
    combines: [
      { category: "components", slug: "stepper" },
      { category: "materials", slug: "m3-state-layers" },
      { category: "motion", slug: "toast-spring" },
      { category: "principles", slug: "keyboard-navigation" },
    ],
    rationale: {
      zh: "16 号调研 §7-配方 c:步骤条用 Ant Steps——「任务复杂或有先后关系时分解成一系列步骤」,宽度 <532px 自动转竖排,status 四态可把 error 标到出错步,percent 进度环(https://ant.design/components/steps-cn/ );ProForm StepsForm 每步是完整数据、最后合并提交(https://procomponents.ant.design/components/steps-form/ );Ant 表单页模板铁律:分步表单 = 线性任务拆解 + 步骤条告知进度 + **最后一步前再次确认**(https://ant.design/docs/spec/research-form-cn/ )(§8 巧思 6「步条是承诺清单」)。表单内所有按钮/可点步骤头的交互反馈交给 M3 内容色状态层:hover +8%、focus +10%、press +10%、一次只叠一层、颜色取内容色(https://m3.material.io/foundations/interaction/states/state-layers )。提交轻反馈 = 吐司弹簧:官方弹簧依据是 M3 Expressive motion-physics(spatial springs + effects springs,https://m3.material.io/blog/building-with-m3-expressive ),demo 参数取条目 schema 默认 stiffness 300/damping 25(ζ≈0.722、过冲≈3.8%)、edge bottom、lifetime 4000ms(sonner TOAST_LIFETIME 源码值);Ant 口径:轻反馈 = message 3s、重反馈 = 结果页倒计时(https://ant.design/components/message-cn/ ;https://ant.design/docs/spec/research-result-cn/ );反面规则:TDesign「UI 一律 Cubic,Elastic 只给卡通插图」——弹簧只到轻微过冲为止(https://tdesign.tencent.com/design/motion );四家均无「表单步进弹簧参数表」→ 未证实。键盘导航 = Ant Modal keyboard Esc 默认 true + focusable{trap} 焦点陷阱(https://ant.design/components/modal-cn/ )+ Apple「主按钮绑 Return」(https://developer.apple.com/design/human-interface-guidelines/buttons ),法则引用补 WAI-ARIA APG Dialog Pattern 焦点管理(https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ );步骤头工具栏用 roving tabindex + 方向键(APG Toolbar/键盘导航条目口径)。",
      en: "Research 16 §7 recipe-c: steps use Ant Steps — \"split into a series of steps when the task is complex or ordered\", auto-vertical under 532px, status's four states can mark the error step, percent progress ring (https://ant.design/components/steps-cn/ ); ProForm StepsForm keeps full data per step and merges at the end (https://procomponents.ant.design/components/steps-form/ ); the Ant form-page template rule: a stepped form = linear task split + progress made visible by the step bar + **one final confirmation right before submitting** (https://ant.design/docs/spec/research-form-cn/ ) (§8 craft 6: \"the step bar is a promise list\"). All button/step-header feedback goes to M3 content-color state layers: hover +8%, focus +10%, press +10%, one layer at a time, color taken from the content color (https://m3.material.io/foundations/interaction/states/state-layers ). Submit feedback = a spring toast: the official spring basis is M3 Expressive motion-physics (spatial + effects springs, https://m3.material.io/blog/building-with-m3-expressive ), demo params take the entry-schema defaults stiffness 300 / damping 25 (ζ≈0.722, overshoot ≈3.8%), edge bottom, lifetime 4000ms (sonner TOAST_LIFETIME source value); Ant's split: light feedback = 3s message, heavy = result page countdown (https://ant.design/components/message-cn/ ; https://ant.design/docs/spec/research-result-cn/ ); the counter-rule: TDesign \"UI uses Cubic curves only, Elastic is for cartoon illustration\" — the spring stops at a slight overshoot (https://tdesign.tencent.com/design/motion ); no vendor publishes a form-step spring parameter table → unverified. Keyboard navigation = Ant Modal keyboard-Esc default true + focusable{trap} (https://ant.design/components/modal-cn/ ) + Apple \"bind the primary button to Return\" (https://developer.apple.com/design/human-interface-guidelines/buttons ), with the law citation backed by WAI-ARIA APG Dialog focus management (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ ); step headers form a toolbar with roving tabindex + arrow keys (APG / keyboard-navigation entry).",
    },
    source:
      "out/design-study/16-composition-recipes.md §7 配方 c「分段表单流」+ §8 巧思 6(依据:Ant Steps/Form/message/research-form、ProForm StepsForm、M3 state-layers/m3-expressive、TDesign motion、Ant Modal focusable、Apple Buttons、WAI-ARIA APG Dialog)",
    demo: "SegmentedFormFlow",
    promptSeeds: {
      goal: {
        zh: "组合一条分段表单流:Ant Steps 步骤条(任务分解、error 可标出错步、<532px 自动竖排)+ 每一步按钮/步骤头的 M3 内容色状态层反馈(hover +8%/focus +10%/press +10%,一次一层)+ 最后一步「再次确认」后提交,底部弹出一枚弹簧吐司(stiffness 300/damping 25/edge bottom/lifetime 4000ms,悬停暂停、✕ 可关、Esc 关闭并归还焦点)+ 步骤头工具栏 roving tabindex 方向键导航、主按钮绑 Return。",
        en: "Compose a segmented form flow: an Ant-Steps step bar (task split, error marks on the failing step, auto-vertical under 532px) + M3 content-color state layers on every button/step header (hover +8% / focus +10% / press +10%, one layer at a time) + a final-step \"confirm again\" gate before submit, which pops a bottom-edge spring toast (stiffness 300 / damping 25 / edge bottom / lifetime 4000ms, pause on hover, ✕ closable, Esc closes and restores focus) + roving-tabindex arrow-key navigation on the step-header toolbar and Return bound to the primary button.",
      },
      acceptance: [
        {
          zh: "步骤条是承诺清单:线性任务才分步、步骤头始终告知进度、出错步用 error 态显式标出;每步是完整数据、最后合并提交(Ant StepsForm 口径);宽度 <532px 自动转竖排",
          en: "The step bar is a promise list: split only linear tasks, always show progress in the headers, mark the failing step with the error state; each step holds complete data merged at the end (Ant StepsForm); auto-vertical below 532px",
        },
        {
          zh: "最后一步必须「再次确认」后才提交(Ant 表单页模板铁律),成功给明确结果反馈:轻反馈 = 弹簧吐司(重反馈才用结果页倒计时)",
          en: "The last step requires an explicit \"confirm again\" before submit (Ant form-page template rule), and success gets a clear result feedback: light = spring toast (heavy = result-page countdown)",
        },
        {
          zh: "状态层颜色取内容色(on color)而非容器色,一次只叠一层:hover +8%、focus +10%、press +10%;焦点态另配 focus-visible 描边,状态不只靠颜色承载",
          en: "State layers take the content color (on color), one layer at a time: hover +8%, focus +10%, press +10%; focus adds a focus-visible ring; state never rides on color alone",
        },
        {
          zh: "弹簧吐司参数 = 条目官方默认:stiffness 300 / damping 25(ζ≈0.722、过冲≈3.8%,轻微过冲即止——TDesign「UI 一律 Cubic」)/ edge bottom / lifetime 4000ms;悬停暂停计时、✕ 可手动关闭;reduced-motion 时入出场退化为纯 fade",
          en: "Spring toast params = entry official defaults: stiffness 300 / damping 25 (ζ≈0.722, overshoot ≈3.8% and no more — TDesign's \"UI is Cubic only\") / edge bottom / lifetime 4000ms; hover pauses the timer, ✕ closes manually; reduced-motion degrades entrance/exit to pure fade",
        },
        {
          zh: "键盘路径完整:步骤头 roving tabindex + 方向键;Esc 关吐司并归还焦点到提交按钮;主按钮绑 Return;无 tabindex≥1、无 outline:0(键盘导航工程红线)",
          en: "Complete keyboard path: roving tabindex + arrow keys on step headers; Esc dismisses the toast and restores focus to the submit button; the primary button binds Return; no tabindex≥1, no outline:0 (keyboard-navigation engineering red lines)",
        },
      ],
    },
  },
  /* ── 配方 d · 命令操作面(命令面板 + 浮层入场 + 键盘导航)── */
  {
    id: "command-surface",
    nameZh: "命令操作面",
    name: "Command Surface",
    status: "published",
    tagline: {
      zh: "命令面板 + 浮层入场 + 键盘导航:键盘优先操作面的组合方案。",
      en: "Command palette + overlay entrance + keyboard navigation: the keyboard-first command surface.",
    },
    combines: [
      { category: "components", slug: "command-palette" },
      { category: "motion", slug: "overlay-entrance" },
      { category: "principles", slug: "keyboard-navigation" },
    ],
    rationale: {
      zh: "16 号调研 §7-配方 d:命令面板组件本体四家均无官方组件(未证实,§9 清单),官方零件齐——Apple Searching(全应用一个可发现的搜索入口/给最近搜索与预测建议,https://developer.apple.com/design/human-interface-guidelines/searching )+ M3 Search(输入即出建议列表、app bar 级全局入口,https://m3.material.io/components/search/overview )(§8 巧思 8「命令面板 = 搜索模式 × 浮层 × 焦点陷阱」);demo 匹配与上限取条目 schema 默认:subsequence 子序列匹配(「gsm」能搜到 Glassmorphism,VS Code/Linear 同口径)、maxResults 8、快捷键徽标 Ctrl K(实际同时收 Ctrl+K 与 Cmd+K)。浮层入场取条目 schema 默认 initialScale 0.95/shiftY 8px/入 200ms/出 150ms/standard 曲线——官方时长带 = Ant motionDurationMid 0.2s(https://ant.design/components/message-cn/ Token 表)、TDesign 抽屉/消息通知/全局提示 280ms 档且弹窗类归 Z 轴运动(https://tdesign.tencent.com/design/motion )、M3 Enter and exit + medium 400ms+Emphasized(https://m3.material.io/styles/motion/transitions/transition-patterns ;https://m3.material.io/styles/motion/easing-and-duration/tokens-specs );出场更快且不排队(Ant「出场整块消失不排队」、TDesign ease-in 出画曲线),退场必须短于入场。键盘导航 = Ant Modal keyboard Esc 默认 true + focusable{trap} 焦点陷阱(https://ant.design/components/modal-cn/ )+ M3 focus 状态层 +10%(https://m3.material.io/foundations/interaction/states/state-layers )+ 法则引用 WAI-ARIA APG Dialog(https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ );组合衔接:输入框永久聚焦 + Esc 退栈 + 关闭归还焦点 + Esc/点击外部关闭不依赖入场动画。",
      en: "Research 16 §7 recipe-d: no vendor ships an official command-palette component (unverified, §9 list) — but the official parts are all there: Apple Searching (one discoverable search entry per app, recents and predicted suggestions, https://developer.apple.com/design/human-interface-guidelines/searching ) + M3 Search (suggestions as you type, app-bar global entry, https://m3.material.io/components/search/overview ) (§8 craft 8: \"command palette = search pattern × overlay × focus trap\"). Demo matching and caps take entry-schema defaults: subsequence matching (\"gsm\" finds Glassmorphism, the VS Code/Linear convention), maxResults 8, Ctrl K badge (actual listening accepts both Ctrl+K and Cmd+K). Overlay entrance takes entry-schema defaults: initialScale 0.95 / shiftY 8px / in 200ms / out 150ms / standard curve — official duration bands: Ant motionDurationMid 0.2s (https://ant.design/components/message-cn/ token table), TDesign drawer/notification/message 280ms band with dialogs classified as Z-axis motion (https://tdesign.tencent.com/design/motion ), M3 Enter and exit + medium 400ms + Emphasized (https://m3.material.io/styles/motion/transitions/transition-patterns ; https://m3.material.io/styles/motion/easing-and-duration/tokens-specs ); exit is faster and never queued (Ant \"exits vanish as whole blocks\", TDesign ease-in out-curve) — exit must be shorter than entrance. Keyboard navigation = Ant Modal keyboard-Esc default true + focusable{trap} (https://ant.design/components/modal-cn/ ) + M3 focus state layer +10% (https://m3.material.io/foundations/interaction/states/state-layers ) + the law citation WAI-ARIA APG Dialog (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ ); composition glue: input stays focused, Esc unwinds the stack, focus returns to the trigger on close, and Esc/outside-click dismissal never depends on the entrance animation.",
    },
    source:
      "out/design-study/16-composition-recipes.md §7 配方 d「命令操作面」+ §8 巧思 8(依据:Apple Searching、M3 Search、Ant message Token/Modal focusable、TDesign motion、M3 tokens-specs/transition-patterns/state-layers、WAI-ARIA APG Dialog)",
    demo: "CommandSurface",
    promptSeeds: {
      goal: {
        zh: "组合一个键盘优先的命令操作面:Ctrl K/Cmd K 唤出命令面板浮层,输入即出建议(子序列 subsequence 匹配、同屏最多 8 条、词首命中加权),浮层入场 scale 0.95 + shiftY 8px + 200ms standard、出场 150ms 更快且不排队,Esc 逐层退栈并归还焦点、Tab 在面板内困焦、输入框永久聚焦、点击外部可关。",
        en: "Compose a keyboard-first command surface: Ctrl K / Cmd K summons a command-palette overlay, suggestions appear as you type (subsequence matching, at most 8 results on screen, prefix hits weighted), the overlay enters at scale 0.95 + shiftY 8px over 200ms standard and exits in 150ms — faster, never queued — while Esc unwinds the stack and restores focus, Tab traps inside the panel, the input stays permanently focused, and clicking outside dismisses.",
      },
      acceptance: [
        {
          zh: "命令面板本体无官方组件(未证实):按官方零件拼装——单一可发现入口(快捷键徽标 Ctrl K,同时收 Ctrl+K 与 Cmd+K)、输入即出建议、最近/建议置顶",
          en: "No official command-palette component exists (unverified): assemble from official parts — one discoverable entry (Ctrl K badge, accepting both Ctrl+K and Cmd+K), suggestions as you type, recents/suggestions on top",
        },
        {
          zh: "匹配 = 子序列 subsequence(逐字符按序命中即命中,词首加权、连击加权、残余更短微加权),同屏上限 maxResults 8,超出靠继续键入收窄;空结果态给出「无匹配」而非空白",
          en: "Matching = subsequence (characters hit in order; prefix weighted, consecutive hits weighted, shorter residue slightly weighted), maxResults 8 on screen, further typing narrows; an empty state shows \"no matches\" instead of blank",
        },
        {
          zh: "浮层入场 = scale 0.95 + translateY 8px + 200ms cubic-bezier(0.4,0,0.2,1),出场 150ms 更快且不排队(退场必须短于入场);reduced-motion 时取消位移/缩放、保留纯 fade",
          en: "Overlay entrance = scale 0.95 + translateY 8px over 200ms cubic-bezier(0.4,0,0.2,1); exit 150ms, faster and never queued (exit shorter than entrance); reduced-motion drops the transform and keeps a pure fade",
        },
        {
          zh: "浮层的可发现性与退出不依赖动画:Esc 关闭并归还焦点到触发按钮、点击 backdrop 关闭、Tab 困焦在面板内、输入框永久聚焦、方向键在结果间移动且 Enter 执行",
          en: "Discoverability and dismissal never depend on animation: Esc closes and restores focus to the trigger, backdrop click closes, Tab traps within the panel, the input keeps focus, arrow keys move between results and Enter runs them",
        },
        {
          zh: "焦点管理法则引用 WAI-ARIA APG Dialog(模态困焦必须 Esc 可释放,SC 2.1.2)+ Ant Modal keyboard Esc 默认 true / focusable{trap};M3 focus 状态层 +10% 叠在选中项内容色上",
          en: "Focus management cites WAI-ARIA APG Dialog (modal trap must release on Esc, SC 2.1.2) + Ant Modal keyboard-Esc default true / focusable{trap}; the M3 focus state layer +10% rides on the selected item's content color",
        },
      ],
    },
  },
  /* ── 配方 e · 媒体头图叙事(视差 + 动态排版 + 极光渐变)── */
  {
    id: "media-hero",
    nameZh: "媒体头图叙事",
    name: "Media Hero",
    status: "published",
    tagline: {
      zh: "视差滚动 + 动态排版 + 极光渐变:媒体头图的组合方案。",
      en: "Parallax scrolling + kinetic typography + aurora gradient: the media hero composition.",
    },
    combines: [
      { category: "motion", slug: "parallax" },
      { category: "motion", slug: "kinetic-typography" },
      { category: "materials", slug: "aurora-gradient" },
    ],
    rationale: {
      zh: "16 号调研 §7-配方 e:视差有官方背书——M3 转场文档明写 iOS 前进/后退转场用 parallax(「background slides slower than the foreground」)以减少运动量,是减动效手段而非炫技(https://m3.material.io/styles/motion/transitions/transition-patterns )(§8 巧思 9);Apple 补 background extension effect + scroll edge effect(https://developer.apple.com/design/human-interface-guidelines/layout );demo 取条目 schema 默认 rate 0.3(官方未给推荐值,0.2–0.6 为社区常见分层,未证实)、mode css = animation-timeline: scroll() 声明式滚动驱动(可离主线程),不支持自动落 JS(rAF + scroll 事件)兜底。动态排版 = Apple Dynamic Type 层级(Large 默认档 Body 17pt/Large Title 34pt,visionOS 编辑类 Extra Large Title,https://developer.apple.com/design/human-interface-guidelines/typography )+ M3 type-scale-tokens(https://m3.material.io/styles/typography/type-scale-tokens );demo 取条目 schema 默认 stagger 40ms/rise 600ms cubic-bezier(.2,.7,.3,1)/wght 400(Inter Variable 轴域 100–900)/reveal chars,逐字 aria-hidden + 整句 aria-label 保读屏语义。极光渐变背景四家官方规范均无 → 未证实(§9 清单);落地按 Apple「Don't use Liquid Glass in the content layer」自行降级——条目 schema 默认 spots 4/blur 42px/saturate 115%/drift 18s(演示档,生产氛围光建议 60s 级)/spotA 20%/spotB 70%,文字卡独立于滤镜层保 4.5:1。动效红线:visionOS 禁 ~0.2Hz 持续振荡、反馈短促精准(https://developer.apple.com/design/human-interface-guidelines/motion );reduced-motion 时视差与漂移全停、逐字直接呈现。",
      en: "Research 16 §7 recipe-e: parallax is officially endorsed — M3's transition doc states iOS forward/backward transitions use parallax (\"background slides slower than the foreground\") to reduce motion, a reduction tool not a flourish (https://m3.material.io/styles/motion/transitions/transition-patterns ) (§8 craft 9); Apple adds the background extension effect + scroll edge effect (https://developer.apple.com/design/human-interface-guidelines/layout ). Demo values take entry-schema defaults: rate 0.3 (no official recommendation exists; 0.2–0.6 is the common community band, unverified) and mode css = declarative animation-timeline: scroll() (can run off the main thread), auto-falling back to JS (rAF + scroll events) when unsupported. Kinetic typography = Apple Dynamic Type hierarchy (Large default: Body 17pt / Large Title 34pt; visionOS Extra Large Title for editorial layouts, https://developer.apple.com/design/human-interface-guidelines/typography ) + M3 type-scale-tokens (https://m3.material.io/styles/typography/type-scale-tokens ); demo takes entry-schema defaults: stagger 40ms / rise 600ms cubic-bezier(.2,.7,.3,1) / wght 400 (Inter Variable axis range 100–900) / reveal chars, with per-char aria-hidden + a whole-sentence aria-label preserving screen-reader semantics. The aurora-gradient backdrop has no official spec in any of the four systems → unverified (§9 list); it degrades per Apple's \"Don't use Liquid Glass in the content layer\" — entry-schema defaults: spots 4 / blur 42px / saturate 115% / drift 18s (demo tier; production ambience should be ~60s) / spotA 20% / spotB 70%, with the text card outside the filter layer holding 4.5:1. Motion red line: visionOS forbids ~0.2Hz sustained oscillation and feedback stays short and precise (https://developer.apple.com/design/human-interface-guidelines/motion ); under reduced-motion, parallax and drift stop entirely and characters render directly.",
    },
    source:
      "out/design-study/16-composition-recipes.md §7 配方 e「媒体头图叙事」+ §8 巧思 9(依据:M3 transition-patterns parallax、Apple layout/materials/motion/typography、M3 type-scale-tokens;极光渐变未证实,按条目 schema 演示默认落地)",
    demo: "MediaHero",
    promptSeeds: {
      goal: {
        zh: "组合一个媒体头图叙事页:极光渐变背景层(4 光斑 + conic 底、blur 42px + saturate 115%、18s 慢漂)以视差(rate 0.3,背景慢于前景以减动效)随内层滚动拖曳,前景文字 1:1 随滚动;大标题按 Dynamic Type 层级做逐字动态排版(stagger 40ms/rise 600ms/字重轴 wght 400);顶部保留 scroll edge 压暗 scrim,文字卡独立于滤镜层保 4.5:1。",
        en: "Compose a media hero: an aurora-gradient background (4 radial spots + conic base, blur 42px + saturate 115%, 18s slow drift) trails the inner scroll with parallax (rate 0.3, background slower than foreground to reduce motion) while foreground copy scrolls 1:1; the large title runs per-char kinetic typography at Dynamic-Type scale (stagger 40ms / rise 600ms / weight axis wght 400); a scroll-edge dimming scrim sits on top and the text card stays outside the filter layer holding 4.5:1.",
      },
      acceptance: [
        {
          zh: "视差是减动效手段(M3 官方定义「背景慢于前景以减少运动量」):背景层 rate 0.3、前景文字 1:1,内容永不依赖视差层传达;css 模式走 animation-timeline: scroll(),不支持自动落 JS 兜底",
          en: "Parallax is a motion-reduction tool (M3's own definition: background slower than foreground to reduce motion): background rate 0.3, foreground 1:1, content never depends on the parallax layer; css mode uses animation-timeline: scroll() with automatic JS fallback",
        },
        {
          zh: "极光渐变无官方规范(未证实):按条目 schema 演示默认落地(spots 4/blur 42px/saturate 115%/drift 18s,生产建议 60s 级);光斑只动 transform,整层 filter 融化硬边",
          en: "Aurora gradient has no official spec (unverified): land it on the entry-schema demo defaults (spots 4 / blur 42px / saturate 115% / drift 18s; production ~60s); blobs animate transform only, with the whole-layer filter melting hard edges",
        },
        {
          zh: "文字独立于滤镜层、深色底上保 4.5:1;头图上的压暗 scrim(clear 变体 35% 压暗语义)按最亮/最暗背景两端核对",
          en: "Text sits outside the filter layer and holds 4.5:1 on the dark base; the hero dimming scrim (clear-variant 35% dimming semantics) is checked against the brightest and darkest backdrop extremes",
        },
        {
          zh: "动态排版按 Dynamic Type 层级(大标题 ≥34pt 档):逐字 stagger 40ms、单字 rise 600ms cubic-bezier(.2,.7,.3,1)、字重轴 wght 400(轴域 100–900);逐字 aria-hidden + 整句 aria-label 保读屏整句",
          en: "Kinetic type follows the Dynamic Type hierarchy (large title at ≥34pt tier): per-char stagger 40ms, rise 600ms cubic-bezier(.2,.7,.3,1), weight axis wght 400 (range 100–900); per-char aria-hidden + whole-sentence aria-label keep screen readers intact",
        },
        {
          zh: "reduced-motion 一刀切:视差停(所有层静态直出)、极光漂移停、逐字上升停(直接呈现);文本语义不依赖任何一层动画",
          en: "reduced-motion cuts everything at once: parallax stops (all layers render statically), aurora drift stops, per-char rise stops (direct render); text semantics never depend on any layer's animation",
        },
      ],
    },
  },
  /* ── 配方 f · 通知栈(吐司弹簧 + 进度动效 + 摇晃衰减;批次 b28-recipes-b)── */
  {
    id: "notification-stack",
    nameZh: "通知栈",
    name: "Notification Stack",
    status: "published",
    tagline: {
      zh: "吐司弹簧 + 进度动效 + 摇晃衰减:通知栈的组合方案。",
      en: "Toast spring + progress motion + shake decay: the notification stack composition.",
    },
    combines: [
      { category: "motion", slug: "toast-spring" },
      { category: "motion", slug: "progress-motion" },
      { category: "motion", slug: "shake-decay" },
    ],
    rationale: {
      zh: "16 号调研 §7-配方 f(§8 巧思 7「吐司栈的三件套:栈是状态机,不是消息流」):栈管理数值 Ant 最全——message duration 3s/top 8/maxCount 超限自动关最早/key 复用同条消息/stack 堆叠模式(6.4.0),notification duration 4.5s/placement topRight/stack{threshold:3}/showProgress 进度条(5.18+)/pauseOnHover(默认 true)/width 384/top·bottom 24px(https://ant.design/components/notification-cn/ ;https://ant.design/components/message-cn/ );M3 snackbar 作反面配重——无操作 4~10s 自动消失、全屏同时只允许一条、最多一个动作,Web 端自动消失必须配行内反馈或改为可操作(https://m3.material.io/components/snackbar/guidelines )。demo 栈纪律取 Ant 数值,弹簧参数取 toast-spring 条目官方默认:stiffness 300/damping 25(ζ≈0.722、过冲≈3.8%,轻微过冲即止)/edge bottom/lifetime 4000ms(sonner TOAST_LIFETIME 源码值);官方弹簧依据 = M3 Expressive motion-physics(spatial springs + effects springs,后者专管颜色/透明度过渡——进度条收窄即其形态,https://m3.material.io/blog/building-with-m3-expressive );入场时长档 = TDesign 抽屉/消息通知/全局提示 280ms(桌面)/140ms(移动)、弹窗气泡类归 Z 轴运动,感知恒常性公式「桌面 = 移动 ×2」(https://tdesign.tencent.com/design/motion );demo 进度条 = Ant notification showProgress 语义(lifetime 倒计时收窄,悬停暂停 = pauseOnHover 默认 true)。摇晃衰减四家均无官方配方 → 未证实(§9 清单),唯一官方相邻依据 = TDesign 把「输入框抖动」列为微观动效示例 + Apple visionOS 避免约 0.2Hz 持续振荡(对该频率极敏感,https://developer.apple.com/design/human-interface-guidelines/motion );demo 取 shake-decay 条目官方默认 A=10px(animate.css shakeX ±10px 同量级)/λ=6s⁻¹(调研 10§4.3 采样示例:5 拍/0.5s,包络每拍 ×0.74)——瞬态衰减、非持续振荡。组合衔接:弹簧只管入出场、进度条只管剩余寿命、摇晃只管字段级错误,三动效互不叠加;Esc 关最新一条并归还焦点;reduced-motion 入出场退化纯 fade、摇晃停(错误语义由文案与描边兜底)。",
      en: "Research 16 §7 recipe-f (§8 craft 7: \"the toast stack is a state machine, not a message stream\"): Ant has the fullest stack numbers — message duration 3s / top 8 / maxCount auto-closing the oldest / key reuse of the same toast / stack mode (6.4.0); notification duration 4.5s / placement topRight / stack{threshold:3} / showProgress bar (5.18+) / pauseOnHover (default true) / width 384 / top·bottom 24px (https://ant.design/components/notification-cn/ ; https://ant.design/components/message-cn/ ); M3 snackbar is the counterweight — no-action auto-dismiss 4–10s, only one at a time full-screen, at most one action, and web auto-dismiss must pair with inline feedback or an operable path (https://m3.material.io/components/snackbar/guidelines ). The demo takes Ant numbers as stack discipline and toast-spring entry defaults as spring params: stiffness 300 / damping 25 (ζ≈0.722, overshoot ≈3.8% and no more) / edge bottom / lifetime 4000ms (sonner TOAST_LIFETIME source value); the official spring basis is M3 Expressive motion-physics (spatial + effects springs, the latter owning color/opacity transitions — the narrowing progress bar is exactly that form, https://m3.material.io/blog/building-with-m3-expressive ); the entrance band = TDesign drawer/notification/message 280ms desktop / 140ms mobile with dialogs classified as Z-axis motion, and the perceptual-constancy rule \"desktop = mobile ×2\" (https://tdesign.tencent.com/design/motion ); the demo progress bar = Ant notification showProgress semantics (countdown narrowing with remaining lifetime, hover pauses = pauseOnHover default true). Shake decay has no official recipe anywhere → unverified (§9 list); the nearest official neighbors are TDesign listing \"input shake\" as a micro-motion example and Apple's visionOS line against ~0.2Hz sustained oscillation (https://developer.apple.com/design/human-interface-guidelines/motion ); the demo takes shake-decay entry defaults A=10px (animate.css shakeX's ±10px scale) / λ=6s⁻¹ (research 10 §4.3 sampling example: 5 beats/0.5s, envelope ×0.74 per beat) — a decaying transient, not sustained oscillation. Composition glue: the spring owns entrance/exit only, the progress bar owns remaining lifetime only, the shake owns field-level errors only — the three motions never stack; Esc dismisses the newest toast and restores focus; reduced-motion degrades entrance/exit to pure fade and stops the shake (error semantics carried by text and border).",
    },
    source:
      "out/design-study/16-composition-recipes.md §7 配方 f「通知栈」+ §8 巧思 7(依据:Ant message/notification Token、M3 snackbar/m3-expressive、TDesign motion、Apple Motion ~0.2Hz 红线;摇晃衰减未证实,按条目 schema 默认落地)",
    demo: "NotificationStack",
    promptSeeds: {
      goal: {
        zh: "组合一个通知栈:空标题提交 → 输入框摇晃衰减(A 10px/λ 6s⁻¹,5 拍/0.5s 指数衰减);有效标题 → 通知从底部弹簧弹入(stiffness 300/damping 25、ζ≈0.722 轻微过冲即止)、宽度 384/距边 24px(Ant notification 口径)、超出 3 条收成「+N」堆叠牌(Ant stack{threshold:3});每条通知带剩余寿命倒计时进度条(showProgress 语义、悬停暂停计时 = pauseOnHover)、lifetime 4000ms 到点从同一条边弹簧退场;每条最多一个动作(✕),Esc 关最新一条并归还焦点。",
        en: "Compose a notification stack: an empty-title submit shakes the input with exponential decay (A 10px / λ 6s⁻¹, 5 beats/0.5s); a valid title springs a toast in from the bottom edge (stiffness 300 / damping 25, ζ≈0.722 with slight overshoot only), at width 384 / 24px from the edge (Ant notification numbers), collapsing into a \"+N\" pill beyond 3 toasts (Ant stack{threshold:3}); every toast carries a countdown progress bar (showProgress semantics, hover pauses the timer = pauseOnHover), and at lifetime 4000ms it springs back out the same edge; each toast has at most one action (✕), and Esc dismisses the newest while restoring focus.",
      },
      acceptance: [
        {
          zh: "栈是状态机,不是消息流(§8 巧思 7):Ant stack{threshold:3}/maxCount 截断/key 复用语义——超出 3 条收成「+N」堆叠牌、点开可展开;M3 snackbar 全屏一次只许一条、最多一个动作,demo 每条通知只有 ✕ 一个动作",
          en: "The stack is a state machine, not a message stream (§8 craft 7): Ant stack{threshold:3} / maxCount truncation / key-reuse semantics — beyond 3 toasts collapse into a \"+N\" pill that expands on click; M3 snackbar allows one at a time and one action max, so each demo toast carries only ✕",
        },
        {
          zh: "弹簧参数 = 条目官方默认:stiffness 300 / damping 25(ζ≈0.722、过冲≈3.8%,轻微过冲即止——TDesign「UI 一律 Cubic」)/ edge bottom / lifetime 4000ms(sonner TOAST_LIFETIME 源码值);从哪条边来、回哪条边去,退场同边且更快",
          en: "Spring params = entry official defaults: stiffness 300 / damping 25 (ζ≈0.722, overshoot ≈3.8% and no more — TDesign's \"UI is Cubic only\") / edge bottom / lifetime 4000ms (sonner TOAST_LIFETIME source value); the toast returns to the edge it came from, exit on the same edge and faster",
        },
        {
          zh: "进度条 = Ant notification showProgress 语义:宽度随剩余寿命收窄,悬停暂停计时(pauseOnHover 默认 true);Ant duration 4.5s / message 3s 为官方参考值,demo 生命周期取 toast-spring 条目默认 4000ms",
          en: "The progress bar = Ant notification showProgress semantics: width narrows with remaining lifetime and hover pauses the timer (pauseOnHover default true); Ant duration 4.5s / message 3s are the official references, while the demo lifetime takes the toast-spring entry default 4000ms",
        },
        {
          zh: "摇晃衰减无官方配方(未证实):唯一官方相邻依据 = TDesign「输入框抖动」微观动效示例 + Apple visionOS ~0.2Hz 持续振荡红线;demo A=10px/λ=6s⁻¹(条目默认:5 拍/0.5s,包络每拍 ×0.74)是瞬态衰减、非持续振荡;reduced-motion 摇晃停、错误语义由文案与描边兜底",
          en: "Shake decay has no official recipe (unverified): the nearest official neighbors are TDesign's \"input shake\" micro-motion example and Apple's visionOS ~0.2Hz sustained-oscillation red line; the demo A=10px / λ=6s⁻¹ (entry defaults: 5 beats/0.5s, envelope ×0.74 per beat) is a decaying transient, not sustained oscillation; under reduced-motion the shake stops and error semantics ride on text and border",
        },
        {
          zh: "自动消失的信息不丢:进度条只是视觉,通知语义由 role=status/aria-live 与 ✕ 兜底(M3:Web 自动消失必须配行内反馈);Esc 关最新一条并归还焦点到发送按钮;reduced-motion 时入出场退化为纯 fade",
          en: "Auto-dismiss never loses the message: the bar is visual only; toast semantics ride on role=status/aria-live and the ✕ action (M3: web auto-dismiss must pair with inline feedback); Esc dismisses the newest and restores focus to the send button; reduced-motion degrades entrance/exit to pure fade",
        },
      ],
    },
  },
  /* ── 配方 g · 首启引导(编排动效 + 目标梯度法则 + 空状态过渡;批次 b28-recipes-b)── */
  {
    id: "onboarding-journey",
    nameZh: "首启引导",
    name: "Onboarding Journey",
    status: "published",
    tagline: {
      zh: "编排动效 + 目标梯度法则 + 空状态过渡:首启引导的组合方案。",
      en: "Choreographed motion + goal-gradient + empty-state handoff: the onboarding composition.",
    },
    combines: [
      { category: "motion", slug: "choreography" },
      { category: "components", slug: "empty" },
      { category: "principles", slug: "goal-gradient" },
    ],
    rationale: {
      zh: "16 号调研 §7-配方 g:Apple Onboarding 主依据——onboarding 在 launching 之后、不属于启动流程;用可交互方式教学(优于说明书);上下文相关提示就近显示(TipKit);前置流程要简短;教程可跳过且不再重复弹出;推迟非必要设置、给默认值;评分/付费请求放在体验之后(https://developer.apple.com/design/human-interface-guidelines/onboarding )。编排纪律 = TDesign「页面首次加载不用顺序动画表达内容顺序,直接呈现或淡入淡出」(https://tdesign.tencent.com/design/motion )——demo 首屏直出(纯 fade),交错只给用户触发的步进转场:choreography 条目官方默认 stagger 40ms(社区常见值,未证实;官方无交错间隔推荐值)/方向 up、入 250ms std-decel cubic-bezier(0,0,0,1)/出 200ms std-accel cubic-bezier(0.3,0,1,1) = M3 官方配对表 + Ant「出场整块消失、不设队列依次出场」(https://ant.design/docs/spec/motion-cn/ )+ M3 container transform 保引导卡→功能页连续感(https://m3.material.io/styles/motion/transitions/transition-patterns )。「目标梯度法则」四家规范未以该名收录 → 未证实(§9 清单),替代数值 = visionOS 按钮中心距 ≥60pt、M3 状态层 40dp/交互目标 48dp(https://developer.apple.com/design/human-interface-guidelines/layout ;https://m3.material.io/foundations/interaction/states/state-layers );demo 取 goal-gradient 条目官方默认 steps=10/headStart=1(起点预盖 1 章人为进度,「步骤条/会员卡预盖一枚已完成章」签名巧思)。空状态→内容过渡 = Ant Empty——无数据时显式提示 + 初始化引导、children 即 CTA(<Empty><Button>创建</Button></Empty>)、Select/Table 等组件内置 Empty 可全局统一(https://ant.design/components/empty-cn/ ;空状态模板页 https://ant.design/docs/spec/research-empty-cn/ )+ Apple Loading「show something as soon as possible」内容到达即替换(https://developer.apple.com/design/human-interface-guidelines/loading )+ M3 把 Skeleton loaders 官方列为转场模式;demo 换载零位移(空态占位尺寸 = 内容尺寸,内容到达快速淡入)。",
      en: "Research 16 §7 recipe-g: Apple Onboarding leads — onboarding runs after launching, never inside it; teach interactively (better than manuals); show contextual tips near their target (TipKit); keep pre-flows short; tutorials are skippable and never re-shown; defer non-essential setup with defaults; rating/paywall requests come after the experience (https://developer.apple.com/design/human-interface-guidelines/onboarding ). Choreography discipline = TDesign's \"never express content order with sequential animation on first load — present directly or cross-fade\" (https://tdesign.tencent.com/design/motion ) — the demo's first paint renders directly (pure fade), and stagger is reserved for user-triggered step transitions: choreography entry defaults stagger 40ms (a common community value, unverified; no official inter-item interval exists) / direction up, in 250ms std-decel cubic-bezier(0,0,0,1) / out 200ms std-accel cubic-bezier(0.3,0,1,1) = M3's official pairing + Ant \"exits vanish as whole blocks, never queued\" (https://ant.design/docs/spec/motion-cn/ ) + M3 container transform for card→workspace continuity (https://m3.material.io/styles/motion/transitions/transition-patterns ). \"Goal gradient\" is not codified under that name in any of the four systems → unverified (§9 list); proxy numbers = visionOS ≥60pt button-center spacing and M3 40dp state layer / 48dp target (https://developer.apple.com/design/human-interface-guidelines/layout ; https://m3.material.io/foundations/interaction/states/state-layers ); the demo takes goal-gradient entry defaults steps=10 / headStart=1 (one artificial progress stamp pre-stamped at the start, the \"pre-stamp one tick\" craft note). Empty→content handoff = Ant Empty — explicit no-data hint plus initialization guidance, children as CTA (<Empty><Button>create</Button></Empty>), Empty built into Select/Table etc. for global consistency (https://ant.design/components/empty-cn/ ; the empty-state template page https://ant.design/docs/spec/research-empty-cn/ ) + Apple Loading \"show something as soon as possible\", replacing placeholders on arrival (https://developer.apple.com/design/human-interface-guidelines/loading ) + M3's official skeleton-loaders transition pattern; the demo swaps with zero shift (empty placeholder sized = content size, content fading in fast).",
    },
    source:
      "out/design-study/16-composition-recipes.md §7 配方 g「首启引导」(依据:HIG Onboarding/Loading/layout、M3 transition-patterns/state-layers、Ant Empty/motion-cn/research-empty、TDesign motion;目标梯度未证实,按条目 schema 默认落地)",
    demo: "OnboardingJourney",
    promptSeeds: {
      goal: {
        zh: "组合一条首启引导:三步卡(欢迎 → 试一试 → 完成)在启动完成后运行,首屏按 TDesign 纪律直出不编排;步进转场用 choreography(stagger 40ms/方向 up,入 250ms std-decel/出 200ms std-accel,出场整块不排队);每步可「跳过」且不再弹(Apple Onboarding);完成后落在空工作台——空状态(插画+标题+说明+children CTA「创建第一个项目」)与内容零位移换载;10 章集章卡预盖 1 章人为进度(headStart=1「完成首启引导」),创建项目即集章并读出剩余章数(目标梯度)。",
        en: "Compose a first-run onboarding: a three-step card (Welcome → Try it → Done) running after launch, with the first paint rendered directly per TDesign (no choreography on load); step transitions use choreography (stagger 40ms / direction up, in 250ms std-decel / out 200ms std-accel, exits as whole blocks); every step is skippable and never re-shown (Apple Onboarding); completion lands on an empty workspace — an empty state (art + title + description + children CTA \"Create first project\") swapping to content with zero shift; a 10-stamp card pre-stamps 1 artificial stamp (headStart=1 for finishing onboarding), and each created project adds a stamp while a readout counts the remaining ones (goal gradient).",
      },
      acceptance: [
        {
          zh: "引导纪律(Apple Onboarding):在启动完成后、不在启动路径上加塞;可交互教学(真实开关,试用前下一步给轻提示)优于说明书;可跳过且跳过不再重复弹出;推迟非必要设置——demo 不含任何设置项",
          en: "Onboarding discipline (Apple Onboarding): runs after launch, never inside it; interactive teaching (a real switch; a light nudge on Next before it's tried) beats manuals; skippable and never re-shown; non-essential setup deferred — the demo carries no settings",
        },
        {
          zh: "编排纪律(TDesign/Ant/M3):首次加载不用顺序动画——首屏直出(纯 fade 200ms);交错只给用户触发的步进转场:delay = i×40ms、整组统一方向 up、入 250ms std-decel/出 200ms std-accel(M3 官方配对),出场整块消失不排队(Ant)",
          en: "Choreography discipline (TDesign/Ant/M3): no sequential animation on first load — the first paint renders directly (pure 200ms fade); stagger is reserved for user-triggered step transitions: delay = i×40ms, one shared up direction, in 250ms std-decel / out 200ms std-accel (M3's official pairing), exits as whole blocks never queued (Ant)",
        },
        {
          zh: "目标梯度法则四家未成文收录(未证实,§9 清单):替代数值 = visionOS 按钮中心距 ≥60pt、M3 状态层 40dp/交互目标 48dp(CTA min-height 48px);demo 参数 = 条目官方默认 steps=10/headStart=1(预盖人为进度);进度由 progressbar(aria-valuenow)承载,不只靠集章图形",
          en: "\"Goal gradient\" is not codified by the four systems (unverified, §9 list): proxy numbers = visionOS ≥60pt button centers, M3 40dp state layer / 48dp target (CTA min-height 48px); demo params = entry official defaults steps=10 / headStart=1 (artificial progress pre-stamped); progress rides on progressbar semantics (aria-valuenow), never on the stamp graphic alone",
        },
        {
          zh: "空状态→内容 = Ant Empty 解剖(插画+标题+说明+children CTA)+ Apple Loading 占位即换:占位尺寸 = 内容尺寸(min-height 118px),内容到达快速淡入、零位移;CTA 是真实按钮(可聚焦、有按压态)",
          en: "Empty→content = Ant Empty anatomy (art + title + description + children CTA) + Apple Loading's placeholder swap: placeholder sized = content size (min-height 118px), content fades in fast with zero shift; the CTA is a real button (focusable, with a pressed state)",
        },
        {
          zh: "reduced-motion 一刀切:交错退化为纯 opacity 淡入(位移清零)、集章弹跳停、换载零动画;步骤进度与集章语义全部由文本/aria 承载,不依赖任何一层动画",
          en: "reduced-motion cuts everything at once: stagger degrades to opacity-only fade (transforms zeroed), stamp pop stops, the swap loses all animation; step progress and stamp semantics are carried by text/aria, never by any layer's animation",
        },
      ],
    },
  },
  /* ── 配方 h · 数据分析表盘(数据表 + 图表轴 + 提示框图例 + 小倍数点缀;批次 b28-recipes-b)── */
  {
    id: "analytics-table",
    nameZh: "数据分析表盘",
    name: "Analytics Table",
    status: "published",
    tagline: {
      zh: "数据表 + 图表轴 + 提示框图例(小倍数点缀):数据分析表盘的组合方案。",
      en: "Data table + chart axes + tooltip/legend (small multiples as accent): the analytics board composition.",
    },
    combines: [
      { category: "components", slug: "table" },
      { category: "dataviz", slug: "dataviz-chart-axes" },
      { category: "dataviz", slug: "dataviz-tooltip-legend" },
      { category: "dataviz", slug: "small-multiples" },
    ],
    rationale: {
      zh: "16 号调研 §7-配方 h:数据表 = Ant Table——密度三档 size large/medium/small(cellPaddingBlock/Inline 16/12/8 而 cellFontSize 三档恒 14:密度只动间距不动字号)、固定列必须给 width 且配 scroll.x、固定表头同、sticky 表头(4.6+)、virtual 虚拟滚动(5.9+,scroll.x/y 必须为 number)、rowHoverBg #fafafa(https://ant.design/components/table-cn/ );ProTable request/schema 驱动 + options 工具栏 {reload,density,setting} 密度切换是一等能力(https://procomponents.ant.design/components/table/ );TDesign Starter「统计报表」模板(https://tdesign.tencent.com/ )。图表轴 = AntV 轴构成五件套(轴标题/轴标签/轴线/刻度线/网格线)——轴标题默认要加,单位(如「亿元」)进轴标题、轴标签省略单位,其他元素已表意时可省轴标题精简画面(https://antv.antgroup.com/zh/specification/module/axis/ );demo 取 dataviz-chart-axes 条目官方默认 gridOpacity 0.09(Grafana getGridColor 9% 透明度公式)/axisLine on(#6E7079 宽 1 = ECharts axisDefault 默认)/tickCount 5(ECharts splitNumber 默认,nice-ticks 取整档距)。提示框与图例 = AntV「信息组件」统一框架(标签 Label/图例 Legend/提示信息 Tooltip/指标卡 Index Card)——PC hover→Tooltip、移动端→指标卡平铺,「信息不丢失地转换形态」;图例位置遵循阅读动线、高阶图例带数值带操作(https://antv.antgroup.com/zh/specification/module/info/ );demo 取 dataviz-tooltip-legend 条目官方默认 legendPos right(ggplot2 源码默认)/tooltipFollow on(ECharts mousemove 触发、showDelay 0/hideDelay 100ms 悬停宽限,WCAG 1.4.13 可关/可悬停/常驻);小倍数点缀 = small-multiples 条目官方默认 layout multiples/scaleMode shared(全面板共用 0–100 同标度,Tufte 定义性要求)/panelGap 8px(Grafana GRID_CELL_VMARGIN 源码值)。表格数字排版 = AntV 数字字体三条件 → font-variant-numeric: tabular-nums 等宽数字、金融财会数值右对齐(https://antv.antgroup.com/zh/specification/language/basic/ );图表内部层级 = 「组件海拔」四档透明度(次要/辅助/正文/强调信息)。表盘级规范 = AntV graph/pubDashboard(通用)/graph/conDashboard(监控)(https://antv.antgroup.com/llms.txt 索引)+ Ant visualization-page-cn/detail-page-cn 模板文档。M3 官方无图表组件与图表指引 → 未证实(components 为通用组件集,sitemap 实测)。价值层:AntV 三价值观 信任感/轻松感/意义感——参考线/事件标记/智能洞见是表盘「意义感」的官方要求(https://antv.antgroup.com/zh/specification/principles/basic/ )。",
      en: "Research 16 §7 recipe-h: the data table = Ant Table — three density tiers size large/medium/small (cellPaddingBlock/Inline 16/12/8 while cellFontSize stays 14 across all tiers: density changes spacing only, never type size), fixed columns require width + scroll.x, fixed headers likewise, sticky header (4.6+), virtual scrolling (5.9+, scroll.x/y must be numbers), rowHoverBg #fafafa (https://ant.design/components/table-cn/ ); ProTable is request/schema-driven with the options toolbar {reload,density,setting} making density switching a first-class capability (https://procomponents.ant.design/components/table/ ); TDesign Starter's \"statistics report\" template (https://tdesign.tencent.com/ ). Chart axes = AntV's five-part axis anatomy (title/labels/line/ticks/grid) — the axis title is on by default, units (like \"亿元\") live in the title while labels omit them, and the title can be dropped when other elements already say it (https://antv.antgroup.com/zh/specification/module/axis/ ); the demo takes dataviz-chart-axes entry defaults gridOpacity 0.09 (Grafana's getGridColor 9%-opacity formula) / axisLine on (#6E7079 at width 1 = the ECharts axisDefault) / tickCount 5 (ECharts splitNumber default, nice-ticks rounding). Tooltip & legend = AntV's unified \"info components\" frame (Label/Legend/Tooltip/Index Card) — PC hover→Tooltip, mobile→tiled index cards, \"morphing without losing information\"; legend position follows the reading flow; advanced legends carry values and actions (https://antv.antgroup.com/zh/specification/module/info/ ); the demo takes dataviz-tooltip-legend entry defaults legendPos right (the ggplot2 source default) / tooltipFollow on (ECharts mousemove trigger, showDelay 0 / hideDelay 100ms hover grace, WCAG 1.4.13 dismissible/hoverable/persistent); the small-multiples accent = small-multiples entry defaults layout multiples / scaleMode shared (every panel shares one 0–100 scale, Tufte's defining requirement) / panelGap 8px (Grafana GRID_CELL_VMARGIN source value). Table numerals = AntV's three conditions for number fonts → font-variant-numeric: tabular-nums with financial figures right-aligned (https://antv.antgroup.com/zh/specification/language/basic/ ); in-chart hierarchy = \"component elevation\" four-band opacity (secondary/support/body/emphasis). Board-level specs = AntV graph/pubDashboard (general) / graph/conDashboard (monitoring) (indexed at https://antv.antgroup.com/llms.txt ) + Ant's visualization-page-cn/detail-page-cn template docs. M3 ships no chart components or chart guidance → unverified (components is a generic set, sitemap checked). The value layer: AntV's trust/ease/significance — reference lines, event marks and smart insights are the official requirements for a board's \"sense of significance\" (https://antv.antgroup.com/zh/specification/principles/basic/ ).",
    },
    source:
      "out/design-study/16-composition-recipes.md §7 配方 h「数据分析表盘」(依据:Ant Table/ProTable、AntV axis/info/language/principles/llms.txt、Grafana GRID_CELL 数值、TDesign Starter;M3 图表指引未证实)",
    demo: "AnalyticsTable",
    promptSeeds: {
      goal: {
        zh: "组合一个数据分析表盘:左侧手绘 SVG 折线图(网格 opacity 0.09/轴线 #6E7079 宽 1/nice-ticks 5 档/单位进轴标题「活跃指数(分)」且标签省略单位;图例右置;tooltip 跟随指针 + 移出 100ms 悬停宽限 + Esc 可关 + 月带可聚焦键盘读值),右侧数据表(Ant Table 三档密度 cellPadding 16/12·8/8、sticky 表头 + 滚动列、数字列 tabular-nums 右对齐、本年列可排序 aria-sort),底部小倍数点缀(四区域面板共用 0–100 标度、面板 gap 8px);密度切换只动 cellPadding 不动字号。",
        en: "Compose an analytics board: a hand-drawn SVG line chart on the left (grid opacity 0.09 / axis line #6E7079 at width 1 / nice-ticks 5 tiers / the unit lives in the axis title \"Activity index (pts)\" while labels omit it; legend on the right; a tooltip that follows the pointer with a 100ms hover grace, dismissible via Esc, and focusable month bands for keyboard reading), a data table on the right (Ant Table three density tiers, cellPadding 16/12·8/8, sticky header + scrollable body, numeric columns tabular-nums right-aligned, the This-year column sortable with aria-sort), and a small-multiples accent strip at the bottom (four region panels sharing one 0–100 scale, panel gap 8px); density switching changes cellPadding only, never font size.",
      },
      acceptance: [
        {
          zh: "轴纪律(AntV 五件套 + dataviz-chart-axes 条目默认):网格只画值轴方向且极浅(opacity 0.09 = Grafana getGridColor 公式)、轴线 #6E7079 宽 1(ECharts 默认)、刻度 5 档 nice-ticks 取整(实际档数可能少 1–2 档);单位进轴标题、轴标签省略单位;类目自明时省 X 轴标题",
          en: "Axis discipline (AntV's five-part anatomy + dataviz-chart-axes entry defaults): grid only on the value axis and very light (opacity 0.09 = Grafana's getGridColor formula), axis line #6E7079 at width 1 (ECharts default), 5 nice-ticks tiers after rounding (the real count may be 1–2 fewer); the unit lives in the axis title and labels omit it; the X-axis title drops when categories are self-evident",
        },
        {
          zh: "读值双通道(dataviz-tooltip-legend 条目默认):图例右置(ggplot2 legend.position 源码默认)+ tooltip 跟随指针(ECharts mousemove 触发);WCAG 1.4.13 三条全齐——Esc 可关、pointer-events auto 可移入、移出 100ms 宽限(hideDelay);键盘读值走月带 tabIndex + aria-label,信息不依赖悬停动画",
          en: "Dual reading channels (dataviz-tooltip-legend entry defaults): legend on the right (ggplot2's legend.position source default) + tooltip following the pointer (ECharts mousemove trigger); WCAG 1.4.13 fully covered — Esc dismissible, pointer-events auto hoverable, 100ms leave grace (hideDelay); keyboard reading rides on month-band tabIndex + aria-label, never on hover animation",
        },
        {
          zh: "表格 = Ant Table 口径:三档密度只动 cellPadding(lg 16/md 12·8/sm 8)不动字号(cellFontSize 三档恒 14);sticky 表头 + 滚动列(scroll.y 语义,region 可 Tab 聚焦);行 hover 恒开;固定列配 width+scroll.x、virtual 需 scroll 为 number 等官方前提记录在案,demo 不复现",
          en: "Table = Ant Table's terms: three density tiers change cellPadding only (lg 16 / md 12·8 / sm 8), never font size (cellFontSize stays 14); sticky header + scrollable body (scroll.y semantics, the region is Tab-focusable); row hover always on; official preconditions like fixed columns needing width+scroll.x and virtual scrolling requiring numeric scroll are on record but not reproduced in the demo",
        },
        {
          zh: "数字排版与图内层级(AntV 语言规范):font-variant-numeric: tabular-nums + 右对齐;图内元素用透明度排 Z 序——网格最浅(0.09)、轴线/标签次之、数据线最实(组件海拔四档语义)",
          en: "Numerals and in-chart hierarchy (AntV language spec): font-variant-numeric: tabular-nums + right alignment; in-chart elements order their Z by opacity — grid lightest (0.09), axis line/labels next, data lines most solid (component-elevation four-band semantics)",
        },
        {
          zh: "小倍数点缀(small-multiples 条目默认):四面板共用 0–100 同标度(shared,量级跨面板可直接比)、面板 gap 8px(Grafana GRID_CELL_VMARGIN 源码值);M3 无官方图表指引(未证实,sitemap 实测)——图表层全部依据出自 AntV",
          en: "Small-multiples accent (small-multiples entry defaults): four panels share one 0–100 scale (shared, magnitudes comparable across panels), panel gap 8px (Grafana GRID_CELL_VMARGIN source value); M3 has no chart guidance (unverified, sitemap checked) — every chart-layer basis comes from AntV",
        },
      ],
    },
  },
  /* ── 配方 i · Selection Lab(V14 站点同源标本)── */
  {
    id: "selection-lab",
    nameZh: "选择动作实验室",
    name: "Selection Lab",
    status: "published",
    tagline: {
      zh: "Tabs 选择编排 + 滑杆精确输入 + 液体主题切换 + 指针向导:一份可复现的前沿交互标本。",
      en: "Tab-selection choreography + precision slider + liquid theme switch + pointer guide: a reproducible frontier-interaction specimen.",
    },
    combines: [
      { category: "components", slug: "tabs" },
      { category: "components", slug: "slider-fill" },
      { category: "motion", slug: "theme-liquid-reveal" },
      { category: "motion", slug: "pointer-guide-expression" },
    ],
    rationale: {
      zh: "22 号调研与 V14 设计裁决:Tabs 保留 APG 语义骨架,滑杆提供精确数值与键盘大步进,主题 pour 由页头单一引擎负责,指针向导默认关闭且不承载信息。四者组合成首页 Selection Lab,用来证明「参数 → 状态 → 动效 → 验收」的完整闭环。",
      en: "Research 22 and the V14 design decision: Tabs keeps the APG semantic skeleton, the slider provides precise values and keyboard steps, theme pour stays owned by the single header engine, and the pointer guide is opt-in and non-informational. Together they form the homepage Selection Lab and prove the full parameter → state → motion → acceptance loop.",
    },
    source: "out/design-study/22-uberdesigner-frontier.md §4 + out/plan-v14.md Phase 2",
    demo: "SelectionLab",
    promptSeeds: {
      goal: {
        zh: "组合一个 Selection Lab:三种选择语气、可调反馈强度、12 秒确定性时间轴,以及由页头引擎执行的主题 pour;指针向导仅作可选装饰。",
        en: "Compose a Selection Lab with three selection temperaments, adjustable feedback force, a 12-second deterministic timeline and a theme pour owned by the header engine; the pointer guide is optional decoration.",
      },
      acceptance: [
        { zh: "Tabs 使用 APG 语义与方向键,滑杆与数值输入同步并支持 PageUp/PageDown/Home/End", "en": "Tabs use APG semantics and arrows; slider and number stay synchronized with PageUp/PageDown/Home/End" },
        { zh: "12.0s / 60fps / 720 帧,同 seed 同 step 三次运行逐像素一致", en: "12.0s / 60fps / 720 frames with pixel-identical output across three runs for the same seed and step" },
        { zh: "reduced-motion 下时间轴静止,主题 pour 直切,指针向导关闭", en: "Reduced motion freezes the timeline, cuts the theme pour and disables the pointer guide" },
        { zh: "不新增 Astro island、远程资产、追踪或存储键", en: "No new Astro island, remote asset, tracking or storage key" },
      ],
    },
  },
];
