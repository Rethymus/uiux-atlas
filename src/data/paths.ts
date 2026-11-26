import type { CategoryId, LocalizedText } from "@/lib/types";

/**
 * 「学习路径」层注册表 —— 把既有条目与配方编排成有序学习路线(/paths/;架构
 * 逐字对照 /recipes/ 层:src/data/recipes.ts 同构)。
 *
 * 数据纪律:每条路径 = 目标人群(audience)+ 学完能做什么(outcome)+ 有序
 * 步骤(steps)+ 完成自测判据(checklist)。步骤只存「引用」不存内容:
 * kind="entry" 的 slug 形如 "category/slug"(必须与 src/content/entries 真实
 * 目录一致);kind="recipe" 的 slug = 配方 id(必须指向已发布配方,撰写中
 * 配方无详情页、链接会 404,守卫直接拒绝)。构建期守卫 assertPathsValid
 * 仿 assertRecipesValid:任何失效引用让构建直接失败,防止注册表写死失效互链。
 *
 * 注册表保持可序列化(不牵 React 进端点模块;llms.txt / sitemap 直接消费)。
 * 路径页的勾选进度不进注册表 —— 由路径详情页的纯脚本(localStorage)承载,
 * 岛屿数与资源/趋势页同级(check-perf 兼容)。
 *
 * 全 6 条路径均已发布(status="published",完整数据):样板 path-zero-to-glass
 * 逐字不动,其余 5 条与样板同构 —— 每步 whyNow 双语一句话,排序依据
 * out/design-study/18-learning-paths.md §3 路径 b–f(弹簧族 → 曲线 → 数学 →
 * 按压 → 编排;OKLCH 工作流 → 空间 → HCT → 语义层 → 暗色;语义层 → 多主题 →
 * 切换 → 流式字 → 流式距 → 源色产线;流式 → 思考 → 生成式 → 表格 → chips →
 * 六态 → 空态;WCAG 清单 → 键盘 → 对比 → 表单 → 图表):
 *   - path-zero-to-glass             从零到一块玻璃卡(样板)
 *   - path-motion-fundamentals       动效基本功
 *   - path-color-systems             色彩系统
 *   - path-design-tokens             设计令牌工程
 *   - path-ai-interface              AI 界面工程
 *   - path-accessibility-essentials  无障碍必修
 * id 清单(与 PATH_IDS 同源):path-zero-to-glass, path-motion-fundamentals,
 * path-color-systems, path-design-tokens, path-ai-interface,
 * path-accessibility-essentials。
 */

/** 路径步骤:引用既有条目(kind="entry")或已发布配方(kind="recipe") */
export interface PathStep {
  /** 条目 = 组合学习单元;配方 = 收口的完整方案 */
  kind: "entry" | "recipe";
  /** kind="entry" 时必填:条目一级分类(styles/materials/motion/…) */
  category?: CategoryId;
  /** entry → "category/slug" 的 slug 段;recipe → 配方 id */
  slug: string;
  /** 为什么现在学这一步(编排依据一句话) */
  whyNow: LocalizedText;
}

/** 已发布路径:完整编排(outcome/steps/checklist 齐备,产出详情页) */
export interface LearningPath {
  /** 稳定 id(kebab-case;路由 /paths/[id]/ 与清单引用) */
  id: string;
  /** 中文名(zh 站展示名) */
  nameZh: string;
  /** 英文名(en 站展示名;zh 站小字并列可检索) */
  name: string;
  status: "published";
  /** 目标人群(这条路径为谁而设) */
  audience: LocalizedText;
  /** 学完能做什么(产出物口径) */
  outcome: LocalizedText;
  /** 有序步骤(顺序即推荐学习顺序) */
  steps: PathStep[];
  /** 完成自测判据(勾选进度由路径详情页纯脚本承载) */
  checklist: LocalizedText[];
}

/** 撰写中路径:占位卡(列表渲染「撰写中」态;不产出详情页、不进 sitemap) */
export interface DraftLearningPath {
  id: string;
  nameZh: string;
  name: string;
  status: "draft";
  /** 目标人群(占位卡也展示;帮助读者判断要不要等这条路径) */
  audience: LocalizedText;
}

export type LearningPathEntry = LearningPath | DraftLearningPath;

/** published 守卫(getStaticPaths / sitemap / llms.txt 前收窄) */
export function isPublishedPath(p: LearningPathEntry): p is LearningPath {
  return p.status === "published";
}

/**
 * 构建期守卫(仿 assertRecipesValid):路径 id 唯一;published 路径的每个
 * step 引用必须真实存在 —— kind="entry" 的 "category/slug" 必须命中
 * src/content/entries,kind="recipe" 的 slug 必须命中「已发布」配方
 * (撰写中配方无详情页);published 路径必须编排 ≥1 步、自测判据 ≥1 条。
 * pathIds = 全量 id 清单(含 draft;与配方层「RECIPE_IDS = 发布清单」不同,
 * 学习路径按 ask 的 manifest 口径 6 份全列),故一致性断言为
 * 「注册表 ⊆ pathIds 且 pathIds ⊆ 注册表」而非发布状态对表。
 */
export function assertPathsValid(
  metas: { slug: string }[],
  pathIds: string[],
  publishedRecipeIds: string[],
): void {
  const seen = new Set<string>();
  for (const p of PATHS) {
    if (seen.has(p.id)) throw new Error(`paths.ts: 路径 id "${p.id}" 重复`);
    seen.add(p.id);
    if (!pathIds.includes(p.id)) {
      throw new Error(`paths.ts: 路径 ${p.id} 不在 PATH_IDS 全量 id 清单`);
    }
    if (isPublishedPath(p)) {
      if (p.steps.length === 0) {
        throw new Error(`paths.ts: 路径 ${p.id} status=published 但 steps 为空`);
      }
      if (p.checklist.length === 0) {
        throw new Error(`paths.ts: 路径 ${p.id} status=published 但 checklist 为空`);
      }
      for (const s of p.steps) {
        if (s.kind === "entry") {
          if (!s.category) {
            throw new Error(`paths.ts: 路径 ${p.id} 的 entry 步骤 "${s.slug}" 缺 category`);
          }
          const slug = `${s.category}/${s.slug}`;
          if (!metas.some((m) => m.slug === slug)) {
            throw new Error(`paths.ts: 路径 ${p.id} 的 step "${slug}" 不存在于 src/content/entries`);
          }
        } else if (!publishedRecipeIds.includes(s.slug)) {
          throw new Error(`paths.ts: 路径 ${p.id} 的 recipe 步骤 "${s.slug}" 不是已发布配方`);
        }
      }
    }
  }
  for (const id of pathIds) {
    if (!PATHS.some((p) => p.id === id)) {
      throw new Error(`paths.ts: PATH_IDS 含未注册的路径 id "${id}"`);
    }
  }
}

/** 全部路径 id 清单(含撰写中占位;manifest / 占位注释同源) */
export const PATH_IDS = [
  "path-zero-to-glass",
  "path-motion-fundamentals",
  "path-color-systems",
  "path-design-tokens",
  "path-ai-interface",
  "path-accessibility-essentials",
] as const;

/** 路径总数(页头 mono 计数用;含撰写中占位) */
export const PATH_COUNT = 6;

/** 注册顺序 = PATH_IDS 顺序(样板在首) */
export const PATHS: LearningPathEntry[] = [
  /* ── 样板 · 从零到一块玻璃卡(唯一完整数据样板;风格 → 材质引擎 → 海拔
        投影 → 按压反馈 → 可读性验证 → 收口配方,六步全是真实存在的引用)── */
  {
    id: "path-zero-to-glass",
    nameZh: "从零到一块玻璃卡",
    name: "Zero to Glass",
    status: "published",
    audience: {
      zh: "刚入门的现代前端开发者:想要把「玻璃拟态」从一张截图变成自己能写、能调参、能复刻的生产级组件,而不只是会加一个 blur() 滤镜。",
      en: "Early-career frontend developers who want to turn glassmorphism from a screenshot into a production-grade component they can write, tune and replicate — not just a blur() filter.",
    },
    outcome: {
      zh: "学完你能:独立写出一块悬浮于彩色背景上的磨砂玻璃卡;为它配上 M3 内容色状态层反馈、主题化投影海拔与按压反馈对;用对比度公式核对玻璃上文字的 4.5:1;并按玻璃卡完整配方把四层组装成可交付方案。",
      en: "When you finish you can: write a frosted glass card floating over a colorful backdrop on your own; equip it with M3 content-color state-layer feedback, themed shadow elevation and a press-feedback pair; verify 4.5:1 text contrast with the ratio formula; and assemble the four layers into a deliverable via the Glass Card Pro recipe.",
    },
    steps: [
      {
        kind: "entry",
        category: "styles",
        slug: "glassmorphism",
        whyNow: {
          zh: "先看全貌:玻璃拟态的流派定义、适用场景与「只给控件/导航层、不进内容层」的纪律,是后面每一步的判断基准。",
          en: "See the whole picture first: the style's definition, when to use it, and the discipline that glass belongs to controls/nav layers only — the baseline for every later step.",
        },
      },
      {
        kind: "entry",
        category: "materials",
        slug: "backdrop-filter",
        whyNow: {
          zh: "玻璃的物理引擎:backdrop-filter 的 blur/saturate 参数、能力检测与不支持时的实底回退,决定你的玻璃在所有浏览器上都成立。",
          en: "The physical engine of glass: backdrop-filter's blur/saturate parameters, capability detection and the solid-surface fallback that keeps your glass working everywhere.",
        },
      },
      {
        kind: "entry",
        category: "materials",
        slug: "theme-shadow",
        whyNow: {
          zh: "玻璃卡需要海拔语义:投影参数如何随主题token化、「小而锐=近、大而柔=远」,hover 只在层级真变化时换档。",
          en: "A glass card needs elevation semantics: how shadow params tokenize per theme, \"small and sharp = near, large and soft = far\", and switching levels only when hierarchy truly changes.",
        },
      },
      {
        kind: "entry",
        category: "motion",
        slug: "press-feedback",
        whyNow: {
          zh: "自定义控件必配按压态(Apple 铁律):scale 0.96 + alpha 状态层为什么必须成对出现,触感不靠玻璃本身表达。",
          en: "Custom controls always carry a press state (Apple's rule): why scale 0.96 + an alpha state layer must appear as a pair, and why touch feedback never rides on the glass itself.",
        },
      },
      {
        kind: "entry",
        category: "principles",
        slug: "contrast-ratio-formula",
        whyNow: {
          zh: "玻璃最易翻车在可读性:掌握对比度公式,才能按透出的最亮/最暗背景两端核对玻璃上文字的 4.5:1。",
          en: "Readability is where glass fails: master the contrast ratio formula to check text-on-glass against the brightest and darkest backdrop extremes for 4.5:1.",
        },
      },
      {
        kind: "recipe",
        slug: "glass-card-pro",
        whyNow: {
          zh: "收口:四层各司其职(材质管氛围、状态层管反馈、投影管海拔、按压对管触感)的完整配方,把前五步组装成生产级方案并一键复刻。",
          en: "The capstone: the full recipe where four layers each own one job (material ambience, state-layer feedback, shadow elevation, press-pair touch) assembles the previous five steps into a production-grade, one-click-replicable card.",
        },
      },
    ],
    checklist: [
      {
        zh: "能说出玻璃只该用在控件与导航层、不进内容层的理由(Apple Liquid Glass 纪律)",
        en: "Can say why glass belongs to controls and nav layers only, never the content layer (Apple Liquid Glass discipline)",
      },
      {
        zh: "能用 backdrop-filter 独立写出磨砂玻璃面板,并给不支持的浏览器配实底回退",
        en: "Can write a frosted glass panel with backdrop-filter on your own, with a solid-surface fallback for unsupported browsers",
      },
      {
        zh: "能给玻璃卡配投影海拔:静止 0~+3、hover 抬一级,只在层级真变化时换档",
        en: "Can give the card shadow elevation: 0~+3 at rest, hover lifts one level, switched only when hierarchy truly changes",
      },
      {
        zh: "能复述按压对为什么成对出现:scale 0.96 + alpha 状态层,二者缺一即破功",
        en: "Can explain why the press pair is inseparable: scale 0.96 + an alpha state layer, either alone breaks it",
      },
      {
        zh: "能用对比度公式按最亮/最暗背景两端核对玻璃上文字 4.5:1",
        en: "Can verify 4.5:1 text-on-glass with the ratio formula against the brightest and darkest backdrop extremes",
      },
      {
        zh: "能按玻璃卡完整配方组装四层,并用「复制复刻 Prompt」把参数快照交给 AI agent 一比一复刻",
        en: "Can assemble the four layers per the Glass Card Pro recipe and hand the parameter snapshot to an AI agent via \"Copy replication prompt\"",
      },
    ],
  },

  /* ── 动效基本功(18 号调研 §3 路径 b:弹簧族 → cubic-bezier → easing-math
     → press-feedback → choreography;M3 motion 组官方顺序「先原理、再曲线/
     时长、再编排」)── */
  {
    id: "path-motion-fundamentals",
    nameZh: "动效基本功",
    name: "Motion Fundamentals",
    status: "published",
    audience: {
      zh: "会写页面但动效全靠感觉的前端:想建立「时长 × 缓动 × 弹簧」的参数化动效观,而不是照抄 curve 库。",
      en: "Frontend devs who ship pages but wing the motion: build a parameterized view of duration × easing × springs instead of pasting curve libraries.",
    },
    outcome: {
      zh: "学完你能:用 M3 弹簧族(spatial/effects 两类 ×12 枚 token)表达「运动有性格」;手写并预测 cubic-bezier 曲线形状,对齐 M3 standard/emphasized 曲线族与时长档;把曲线落成按压反馈对(官方 state-layer 值);并用编排规则完成多元素错峰入场——prefers-reduced-motion 下整体衰减为淡入。",
      en: "When you finish you can: express \"motion with character\" via the M3 spring family (12 tokens across spatial/effects); hand-write and predict cubic-bezier shapes aligned to M3's standard/emphasized families and duration tiers; land curves as a press-feedback pair at official state-layer values; and orchestrate multi-element staggered entrances that decay to fades under prefers-reduced-motion.",
    },
    steps: [
      {
        kind: "entry",
        category: "motion",
        slug: "m3-spring-tokens",
        whyNow: {
          zh: "先建立「运动有性格」的物理直觉:弹簧是新手经验最多的一族,M3 Expressive 以 spatial/effects 两类弹簧替代旧 easing+duration,为后面曲线与编排打底。",
          en: "Build the physical intuition that \"motion has character\" first: springs are the family novices already feel, and M3 Expressive replaces the old easing+duration with spatial/effects spring types, grounding every later step.",
        },
      },
      {
        kind: "entry",
        category: "motion",
        slug: "cubic-bezier",
        whyNow: {
          zh: "会「感受」之后学「确定性曲线」的语法层:手写 ease-in-out 类 cubic-bezier 并预测形状,是下一步官方 token 体系的入口。",
          en: "After feel comes the syntax layer of deterministic curves: hand-write an ease-in-out-style cubic-bezier and predict its shape — the gateway to the official token system next.",
        },
      },
      {
        kind: "entry",
        category: "motion",
        slug: "easing-math",
        whyNow: {
          zh: "语法之上学官方 token 体系:M3 standard/emphasized 曲线族与时长档把手感数值化——对应 M3 motion 组「先原理、再曲线/时长、再编排」的官方顺序。",
          en: "Above syntax sits the official token system: M3's standard/emphasized curve families and duration tiers turn feel into numbers — matching M3's official motion order of principles, then curves and durations, then orchestration.",
        },
      },
      {
        kind: "entry",
        category: "motion",
        slug: "press-feedback",
        whyNow: {
          zh: "曲线知识立刻用于最小交互单元(按压):Material 的 state layer 是官方落点,HIG「输入方式决定动效强度」在此落成手感。",
          en: "Curve knowledge lands immediately on the smallest interaction unit, the press: Material's state layer is the official anchor, and HIG's \"input method sets motion intensity\" becomes feel here.",
        },
      },
      {
        kind: "entry",
        category: "motion",
        slug: "choreography",
        whyNow: {
          zh: "单点反馈通过后学多元素编排:sequencing 错峰、persistent 容器选 container transform,对应 M3 transitions patterns 的收尾位——「原子 → 模式/成品」是六家共同规律。",
          en: "After single-point feedback comes multi-element orchestration: sequenced staggering and container transform for persistent containers, mirroring M3 transitions patterns as the finale — \"atoms then patterns\" is the rule shared by all six systems.",
        },
      },
    ],
    checklist: [
      {
        zh: "能说清 spatial springs 与 effects springs 的分工,并指出 M3 12 枚弹簧 token 的 scheme × speed × type 结构",
        en: "Can explain the split between spatial and effects springs, and name the scheme × speed × type structure of M3's 12 spring tokens",
      },
      {
        zh: "能手写 ease-in-out 类 cubic-bezier 并预测其曲线形状",
        en: "Can hand-write an ease-in-out-style cubic-bezier and predict its curve shape",
      },
      {
        zh: "能默画 M3 standard/emphasized 曲线族形状,并给出 medium 时长档建议值",
        en: "Can redraw M3's standard/emphasized curve families from memory and give the suggested medium duration tier",
      },
      {
        zh: "能把按压反馈对齐官方 state-layer 值(scale + alpha 成对出现)",
        en: "Can align a press state to the official state-layer values (scale + alpha appearing as a pair)",
      },
      {
        zh: "双元素入场能按 sequenced 规则错峰、persistent 容器选 container transform,且 prefers-reduced-motion 下全部衰减为淡入",
        en: "Can stagger a two-element entrance per the sequenced rule and pick container transform for persistent containers, all decaying to fades under prefers-reduced-motion",
      },
    ],
  },

  /* ── 色彩系统(18 号调研 §3 路径 c:oklch-workflow → oklch-space →
     hct-tonal-palette → semantic-token-layers → dark-mode-patterns;M3 Styles
     以 color 恒居第一组、「原理 → 角色 → 选色方案 → 应用」)── */
  {
    id: "path-color-systems",
    nameZh: "色彩系统",
    name: "Color Systems",
    status: "published",
    audience: {
      zh: "从「拍脑袋选色」转向「可计算色彩体系」的开发者与设计师:OKLCH、语义 token、可访问对比度一体化。",
      en: "Devs and designers moving from gut-feel color picks to a computable color system: OKLCH, semantic tokens and accessible contrast in one line.",
    },
    outcome: {
      zh: "学完你能:用恒定 C 的 OKLCH 生成色阶并说清 L/C/H 各轴含义;从源色生成 T0–T100 tonal palette 并映射到 M3 roles;把色板令牌化为 primitive → semantic 两层;最后只改一份 semantic 映射完成亮/暗双主题,两主题对比度全过。",
      en: "When you finish you can: generate scales in OKLCH at constant C and say what each of L/C/H means; derive a T0–T100 tonal palette from a source color and map it to M3 roles; tokenize the palette into primitive → semantic layers; and finish by delivering light/dark themes with one semantic-mapping edit, contrast passing in both.",
    },
    steps: [
      {
        kind: "entry",
        category: "color",
        slug: "oklch-workflow",
        whyNow: {
          zh: "从「日常能写」入手:感知均匀的 OKLCH 坐标是现代色板的操作单元,用恒定 C 生成色阶先练手感——M3 Styles 恒以 color 居第一组,Ant 全局样式亦以色彩居首。",
          en: "Start from what you can write daily: perceptually uniform OKLCH is the working unit of modern palettes — practice scales at constant C first, as M3 Styles always opens with color and Ant's global styles lead with color too.",
        },
      },
      {
        kind: "entry",
        category: "color",
        slug: "oklch-space",
        whyNow: {
          zh: "语法之上补「为什么」:CSS Color 4 在规范层定义 OKLab/OKLCH,会用之后再说清 L/C/H 各轴含义与取值范围。",
          en: "Add the \"why\" above the syntax: CSS Color 4 defines OKLab/OKLCH at spec level — after using it, say precisely what each of L/C/H means and spans.",
        },
      },
      {
        kind: "entry",
        category: "color",
        slug: "hct-tonal-palette",
        whyNow: {
          zh: "学会个人操作后看平台方案:Google 的 HCT tonal palette 与 OKLCH 互证,roles 表是官方「色板→角色」映射。",
          en: "After personal operations, study the platform scheme: Google's HCT tonal palette cross-checks OKLCH, and the roles table is the official palette-to-role mapping.",
        },
      },
      {
        kind: "entry",
        category: "color",
        slug: "semantic-token-layers",
        whyNow: {
          zh: "色板要变成可维护系统必须令牌化:primitive → semantic 分层是 W3C Design Tokens 官方方法学,同一色板改一份映射即换语义。",
          en: "A palette becomes a maintainable system only when tokenized: the primitive → semantic layering is the official W3C Design Tokens methodology — one mapping edit re-semantics the same palette.",
        },
      },
      {
        kind: "entry",
        category: "color",
        slug: "dark-mode-patterns",
        whyNow: {
          zh: "semantic 层就位后,暗色只是第二份映射——放最后是「令牌先行」的官方理由;Apple 甚至明示避免应用内自设外观开关。",
          en: "With the semantic layer in place, dark mode is just a second mapping — placed last for the official \"tokens first\" reason; Apple even says to avoid an app-specific appearance setting.",
        },
      },
    ],
    checklist: [
      {
        zh: "能用恒定 C 的 OKLCH 生成双色阶手写样张,并说清 L/C/H 各轴含义与取值范围",
        en: "Can generate a two-step scale at constant C in OKLCH as a hand sample, and say what each of L/C/H means and spans",
      },
      {
        zh: "能从源色生成 T0–T100 tonal palette 并映射到 M3 roles",
        en: "Can derive a T0–T100 tonal palette from a source color and map it to M3 roles",
      },
      {
        zh: "能把色板令牌化为 primitive → semantic 两层,同一色板改一份 semantic 映射即换语义",
        en: "Can tokenize a palette into primitive → semantic layers, so one semantic-mapping edit re-semantics the same palette",
      },
      {
        zh: "能仅改 semantic 映射完成亮/暗双主题,组件代码零改动",
        en: "Can deliver light/dark themes by editing only the semantic mapping, with zero component changes",
      },
      {
        zh: "两个主题下正文对比度全部通过 4.5:1(WCAG 1.4.3)",
        en: "Body-text contrast passes 4.5:1 in both themes (WCAG 1.4.3)",
      },
    ],
  },

  /* ── 设计令牌工程(18 号调研 §3 路径 d:semantic-token-layers →
     multi-theme-tokens → theme-transition → fluid-type-scale → fluid-spacing
     → brand-color-system;三家官方「令牌 → 多主题 → 定制」序)── */
  {
    id: "path-design-tokens",
    nameZh: "设计令牌工程",
    name: "Design Tokens",
    status: "published",
    audience: {
      zh: "要把设计语言落成代码资产的前端/设计工程师:三层 token、多主题映射与 registry 工程化。",
      en: "Frontend/design engineers turning a design language into code assets: three-layer tokens, multi-theme mapping and registry engineering.",
    },
    outcome: {
      zh: "学完你能:定义 primitive/semantic/component 三层令牌清单;用「一套词表、多份映射」支撑多主题(切映射零组件改动);给主题切换挂过渡并带 reduced-motion 闸门;用 clamp 把字号与间距做成随视口流动的响应式令牌;最后从 brand 源色自动派生全部 roles——换源色 + 切主题 + 缩窗口三者叠加无回归。",
      en: "When you finish you can: define a primitive/semantic/component token inventory; support multi-theme with \"one vocabulary, many mappings\" (swap mappings, zero component changes); give theme switching a transition gated by reduced-motion; make type and spacing flow with the viewport via clamp as responsive token values; and auto-derive every role from a brand source color — source swap + theme switch + window resize stack with no regression.",
    },
    steps: [
      {
        kind: "entry",
        category: "color",
        slug: "semantic-token-layers",
        whyNow: {
          zh: "词表先行:平台无关的令牌方法学是一切后续的地基——M3 把 design-tokens 置于 Foundations 尾段、customization 之前,「先学令牌再谈换肤」。",
          en: "Vocabulary first: the platform-agnostic token methodology underpins everything after — M3 places design-tokens at the end of Foundations before customization, \"learn tokens before reskinning\".",
        },
      },
      {
        kind: "entry",
        category: "color",
        slug: "multi-theme-tokens",
        whyNow: {
          zh: "词表之上学「一套词表、多份映射」:M3/Semi/Arco 三家官方主题机制共同给出「令牌 → 多主题 → 定制」的官方序,三主题只切映射文件、零组件改动。",
          en: "Above the vocabulary comes \"one vocabulary, many mappings\": the official theming mechanisms of M3/Semi/Arco share the order tokens → multi-theme → customization — three themes by swapping the mapping file alone, zero component changes.",
        },
      },
      {
        kind: "entry",
        category: "color",
        slug: "theme-transition",
        whyNow: {
          zh: "主题有了之后才有「切换」:View Transitions 承载换肤过渡,且必须挂 prefers-reduced-motion 闸门降级为直切。",
          en: "Switching exists only once themes do: View Transitions carries the crossfade, gated by prefers-reduced-motion downgrading to an instant swap.",
        },
      },
      {
        kind: "entry",
        category: "type",
        slug: "fluid-type-scale",
        whyNow: {
          zh: "从「静态映射」升级到「响应式 token 值」:clamp 让字号随视口流动,M3 type-scale tokens 提供档位参照。",
          en: "Upgrade from static mappings to responsive token values: clamp lets type scale flow with the viewport, with M3 type-scale tokens as the tier reference.",
        },
      },
      {
        kind: "entry",
        category: "type",
        slug: "fluid-spacing",
        whyNow: {
          zh: "与上一步同一工具(clamp/calc)换到间距轴——刻意相邻形成迁移练习,间距随视口连续缩放、断点无跳变。",
          en: "The same tools (clamp/calc) move to the spacing axis — deliberately adjacent to transfer practice, with spacing scaling continuously and no breakpoint jumps.",
        },
      },
      {
        kind: "entry",
        category: "color",
        slug: "brand-color-system",
        whyNow: {
          zh: "收束到完整产线:源色 → 调色板 → roles 自动派生是 M3 dynamic color 官方链路,换源色后全部 roles 同步再生、组件零改。",
          en: "Converge on the full pipeline: source color → palette → roles auto-derivation is M3's official dynamic color chain — swap the source and every role regenerates with zero component changes.",
        },
      },
    ],
    checklist: [
      {
        zh: "能定义 primitive/semantic/component 三层令牌清单",
        en: "Can define a three-layer token inventory: primitive / semantic / component",
      },
      {
        zh: "三主题只切映射文件即可切换,组件零改动",
        en: "Three themes switch by swapping the mapping file alone, zero component changes",
      },
      {
        zh: "主题切换动画在 prefers-reduced-motion 下降级为直切",
        en: "The theme-switch animation downgrades to an instant swap under prefers-reduced-motion",
      },
      {
        zh: "320px 与 1440px 两端标题行长相近且不溢出,间距随视口连续缩放、断点无跳变",
        en: "Headline measure stays similar and overflow-free at 320px and 1440px, with spacing scaling continuously and no breakpoint jumps",
      },
      {
        zh: "换 brand 源色后全部 roles 同步再生;换源色 + 切主题 + 缩窗口三者叠加页面无回归",
        en: "Swapping the brand source regenerates every role in sync; source swap + theme switch + window resize stack with no page regression",
      },
    ],
  },

  /* ── AI 界面工程(18 号调研 §3 路径 e:六条 ai-* 条目全序列「先流式与思考
     态,后生成式与表格,再建议与安全态」,再补 empty 收口空态;NN/g 第三范式
     开篇、状态机收官)── */
  {
    id: "path-ai-interface",
    nameZh: "AI 界面工程",
    name: "AI Interface Patterns",
    status: "published",
    audience: {
      zh: "正在做 AI 产品的界面工程师:流式响应、思考态、建议 chips 到生成式 UI 的完整模式库。",
      en: "Interface engineers building AI products: the full pattern set from streaming responses and thinking states to suggestion chips and generative UI.",
    },
    outcome: {
      zh: "学完你能:搭通 SSE 流式管线(分片组装 + 中断续传);在首分片到达前给出思考指示;由 JSON Schema 流式渲染可交互卡与逐行流式表格;用建议 chips 引导下一轮;并以 loading/部分/错误/空/无来源/重试 六态状态机收官——把空态做成引导下一轮的邀请,一条对话流跑完全链演示。",
      en: "When you finish you can: stand up an SSE streaming pipeline (chunk assembly + resume after interruption); show a thinking indicator before the first chunk lands; stream-render an interactive card from JSON Schema and a table row by row; steer the next turn with suggestion chips; and close with a six-state machine of loading/partial/error/empty/no-source/retry — turning the empty state into an invitation — with one conversation demonstrating the whole chain.",
    },
    steps: [
      {
        kind: "entry",
        category: "components",
        slug: "ai-streaming-response",
        whyNow: {
          zh: "流式管线是 AI UI 的地基设施,先通管道再做壳——NN/g 判定 AI 正引入第三种界面范式(意图式结果说明),管道是范式的第一块基石。",
          en: "The streaming pipeline is the infrastructure of AI UI — build the pipe before the shell; NN/g declares AI is introducing the third UI paradigm (intent-based outcome specification), and the pipe is its first stone.",
        },
      },
      {
        kind: "entry",
        category: "components",
        slug: "ai-thinking-indicator",
        whyNow: {
          zh: "流式引入的第一个 UI 问题=「未完成态」:首分片到达前要有思考指示,官方载体是 progress indicators。",
          en: "Streaming's first UI problem is the \"not-done-yet\" state: a thinking indicator must appear before the first chunk arrives, and progress indicators are the official carrier.",
        },
      },
      {
        kind: "entry",
        category: "components",
        slug: "ai-generative-ui",
        whyNow: {
          zh: "从「文本流」升维到「组件流」:由 JSON Schema 流式渲染可交互卡,是意图范式的官方实现路径(AI SDK 生成式 UI / Ant Design X)。",
          en: "Upgrade from text streams to component streams: rendering an interactive card from streamed JSON Schema is the official implementation path of the intent paradigm (AI SDK generative UI / Ant Design X).",
        },
      },
      {
        kind: "entry",
        category: "components",
        slug: "ai-streaming-table",
        whyNow: {
          zh: "生成式 UI 之后攻最难形态:结构化数据的逐行流——本站自定义条目,无任何厂商专页(官方依据为 MDN Streams + M3 组件组合锚点,如实标注未证实)。",
          en: "After generative UI comes the hardest shape, row-by-row streaming of structured data — a site-original entry with no vendor page of its own (official basis is the combined MDN Streams + M3 components anchor, honestly marked unverified).",
        },
      },
      {
        kind: "entry",
        category: "components",
        slug: "ai-suggestion-chips",
        whyNow: {
          zh: "答案完整后学「引导下一轮」:建议 chips 是官方建议组件,充当「回答」与「追问」两幕之间的桥。",
          en: "Once answers complete, learn to steer the next turn: suggestion chips are the official suggestion component, the bridge between the answer act and the follow-up act.",
        },
      },
      {
        kind: "entry",
        category: "components",
        slug: "ai-answer-states",
        whyNow: {
          zh: "收官永远是状态完备性:loading/部分/错误/空/无来源/重试 六态状态机全部可达,是 AI 界面的终验。",
          en: "The finale is always state completeness: a six-state machine of loading/partial/error/empty/no-source/retry, all reachable — the final acceptance of an AI interface.",
        },
      },
      {
        kind: "entry",
        category: "components",
        slug: "empty",
        whyNow: {
          zh: "六态里「空」最常被敷衍:empty 条目把空态从「没有数据」升级为引导下一轮的邀请——状态机收官后的最后一块收口练习。",
          en: "Among the six states, empty is the one most often faked: the empty entry upgrades a blank from \"no data\" to an invitation steering the next turn — the final closing exercise after the state machine.",
        },
      },
    ],
    checklist: [
      {
        zh: "SSE 分片能组装成完整流式渲染,且支持中断后续传",
        en: "SSE chunks assemble into a complete streamed render, with resume after interruption",
      },
      {
        zh: "首分片到达前 ≤300ms 出现思考指示",
        en: "A thinking indicator appears within 300ms before the first chunk lands",
      },
      {
        zh: "能由 JSON Schema 流式渲染一张可交互卡,表格逐行流式且骨架行稳定不抖",
        en: "Can stream-render an interactive card from JSON Schema, and stream a table row by row with a stable skeleton that never jitters",
      },
      {
        zh: "建议 chips 点击即作为下一轮输入,对话旁保留传统导航(Hybrid UI)",
        en: "Suggestion chips feed straight into the next turn on click, with traditional navigation kept beside the conversation (hybrid UI)",
      },
      {
        zh: "六态状态机(loading/部分/错误/空/无来源/重试)全部可达并截图存证,空态按 empty 条目做成引导",
        en: "All six states (loading/partial/error/empty/no-source/retry) are reachable and screenshot-provable, with the empty state built as an invitation per the empty entry",
      },
    ],
  },

  /* ── 无障碍必修(18 号调研 §3 路径 f:wcag-checklist → keyboard-navigation
     → prefers-contrast → components/input 表单可达性 → dataviz/chart-accessibility;
     「先官方全图,再行为层地基,再呈现偏好,组件收口,最难媒体收官」)── */
  {
    id: "path-accessibility-essentials",
    nameZh: "无障碍必修",
    name: "Accessibility Essentials",
    status: "published",
    audience: {
      zh: "要把可访问性从「上线前检查表」变成「日常手艺」的团队:WCAG 清单、键盘导航、对比度公式逐条落地。",
      en: "Teams turning accessibility from a pre-launch checklist into daily craft: WCAG checklist, keyboard navigation and the contrast ratio formula, item by item.",
    },
    outcome: {
      zh: "学完你能:对任一页面跑完 WAI Easy Checks 全项;保证纯键盘可完成核心任务且焦点永远可见;在强制增强对比下保持文字/描边/焦点环可读;把两条偏好落到表单控件(标签/错误/描述);并给图表类复杂图像配文本替代与数据表,让色彩不单独承载含义。",
      en: "When you finish you can: run every WAI Easy Checks item on any page; keep core tasks keyboard-only completable with focus always visible; keep text, strokes and focus rings readable under forced increased contrast; land both preferences on form controls (labels, errors, descriptions); and give chart-like complex images text alternatives and data tables, so color never carries meaning alone.",
    },
    steps: [
      {
        kind: "entry",
        category: "principles",
        slug: "wcag-checklist",
        whyNow: {
          zh: "先拿官方「全图 + 自检法」:WAI Easy Checks 本就是官方新手顺序,对任一条目页跑完全项再往下走。",
          en: "Take the official \"whole map + self-check method\" first: WAI Easy Checks is itself the official beginner order — run every check on any entry page before moving on.",
        },
      },
      {
        kind: "entry",
        category: "principles",
        slug: "keyboard-navigation",
        whyNow: {
          zh: "第一硬依赖:键盘先行是行为层无障碍的地基——纯键盘完成核心任务,焦点永远可见。",
          en: "The first hard dependency: keyboard first is the bedrock of behavioral accessibility — core tasks complete with keys alone and focus always visible.",
        },
      },
      {
        kind: "entry",
        category: "principles",
        slug: "prefers-contrast",
        whyNow: {
          zh: "从行为偏好进入呈现偏好:强制增强对比是呈现层的考官,文字/描边/焦点环都要经得起它。",
          en: "From behavioral to presentational preferences: forced increased contrast is the presentational examiner — text, strokes and focus rings must all survive it.",
        },
      },
      {
        kind: "entry",
        category: "components",
        slug: "input",
        whyNow: {
          zh: "键盘与对比两条判据的最常交汇处是表单:M3 把每个组件页第四节固定为 accessibility——学完偏好立即在组件上收口。",
          en: "Forms are where the keyboard and contrast criteria most often meet: M3 fixes accessibility as the fourth section of every component page — close the loop on a real component right after the preferences.",
        },
      },
      {
        kind: "entry",
        category: "dataviz",
        slug: "chart-accessibility",
        whyNow: {
          zh: "收官用最难的媒体类型(图表)综合运用前四步:复杂图像要有文本替代与数据表,色彩不单独承载含义。",
          en: "Close with the hardest medium, charts, to exercise all four previous steps: complex images need text alternatives and data tables, and color never carries meaning alone.",
        },
      },
    ],
    checklist: [
      {
        zh: "能对任一条目页跑完 WAI Easy Checks 全项",
        en: "Can run every WAI Easy Checks item on any entry page",
      },
      {
        zh: "纯键盘能完成核心任务,焦点永远可见(键盘接口实践)",
        en: "Core tasks complete with keys alone and focus is always visible (keyboard interface practices)",
      },
      {
        zh: "强制增强对比下文字、描边与焦点环仍可读",
        en: "Text, strokes and focus rings stay readable under forced increased contrast",
      },
      {
        zh: "表单控件(以 input 为例)标签、错误与描述可达:键盘操作与对比两偏好同时通过",
        en: "Form controls (input as the example) keep labels, errors and descriptions accessible: keyboard and contrast preferences pass together",
      },
      {
        zh: "图表类复杂图像有文本替代与数据表,色彩不单独承载含义",
        en: "Chart-like complex images carry text alternatives and data tables, and color never carries meaning alone",
      },
    ],
  },
];

/* 构建期守卫在页面侧运行(paths.astro / paths/[id].astro / sitemap 同法):
   需要真实 metas 与已发布配方 id,模块加载期无法自证,不做空跑。 */
