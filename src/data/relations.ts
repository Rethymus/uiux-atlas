import { readFileSync } from "node:fs";
import { join } from "node:path";
import { listEntryMetas } from "@/lib/metas";
import { PATHS, isPublishedPath } from "@/data/paths";
import { RECIPES, isPublished as isPublishedRecipe } from "@/data/recipes";
import { entryUrl, pathUrl, recipeUrl } from "@/lib/urls";
import { CATEGORIES } from "@/lib/types";
import type { CategoryId, EntryMeta, Locale, LocalizedText } from "@/lib/types";
import { partLayout } from "./relations.parts/part-layout";
import { partComponents } from "./relations.parts/part-components";
import { partDatavizIcons } from "./relations.parts/part-dataviz-icons";
import { partPrinciplesAi } from "./relations.parts/part-principles-ai";
import { partMaterialsColor } from "./relations.parts/part-materials-color";
import { partThemeLiquid } from "./relations.parts/part-theme-liquid";
import { partDemoKit } from "./relations.parts/part-demo-kit";
import { partSliderA } from "./relations.parts/part-slider-a";
import { partSliderB } from "./relations.parts/part-slider-b";
import { partSliderC } from "./relations.parts/part-slider-c";
import { partNavA } from "./relations.parts/part-nav-a";
import { partNavB } from "./relations.parts/part-nav-b";
import { partNavC } from "./relations.parts/part-nav-c";
import { partV14 } from "./relations.parts/part-v14";
import { partRefresh } from "./relations.parts/part-refresh";
import { partFoundation } from "./relations.parts/part-foundation";

/**
 * 「条目关系」数据层 —— 站内条目关系网络(条目页推荐面板 + /graph/ 知识图谱页;
 * 依据 out/design-study/19-knowledge-graph.md 的建议,下称「19 号调研」)。
 *
 * 三层结构(构建期,纯函数、可复现;批次 b34-relations-parts 去填充重排):
 *  a. 人工精选层 —— curatedRelations = relations.ts 内联(既有 178 条原位保留)
 *     + src/data/relations.parts/ 六个分文件(新增条目必须带 evidence 逐字引文,
 *     assertCuratedEvidence 构建期逐字核对);
 *  b. 推导层:
 *     · 路径下一站(path-next)—— 条目是某已发布路径第 N 步 → 推荐第 N+1 步
 *       (条目或配方),理由引用该步现成 whyNow,前缀「路径「X」的下一站:」;
 *     · 反向推导(reverse)—— 每条精选关系 A→B 同时给 B 一条关于 A 的推荐
 *       (pairs-with / contrasts 对称保留;A 延伸 B ⇒ B 得「先修」A;
 *       A 先修 B ⇒ B 得「延伸」A),理由点明出处条目并引用 A 的原句;
 *     · 路径归属 —— 读 src/data/paths.ts 的 steps → 「属于路径 X 第 N 步」;
 *     · 配方归属 —— 读 src/data/recipes.ts 的 combines → 「用于配方 X」。
 *
 * 「同分类相邻」层(±1 序位填充)已删除:面板如实显示 1–3 条有依据的推荐,
 * 不凑数;推荐不足 3 条的稀疏条目由 scripts/check-relations.mjs(--gaps)跟踪。
 *
 * 取数顺序:本条目精选(≤2)> 路径下一站 > 反向推导 > 路径归属 > 配方归属;
 * 按目标去重后截取 3 条(19 号调研 §4.2 规则 4:条数 ≤3)。
 *
 * 零依赖纪律:本文件不引 React / 不进岛屿,只被 Astro 页面(条目详情、/graph/)
 * 在构建期消费;所有站内地址经 src/lib/urls.ts(带部署子路径,双语路由同源)。
 */

/* ── 关系类型(19 号调研 §4.1:四类文档转向关系,官方先例逐条核验) ── */

export const RELATION_KINDS = ["requires", "extends", "pairs-with", "contrasts"] as const;

export type RelationKind = (typeof RELATION_KINDS)[number];

/** 关系类型展示词(19 号调研 §1.7 对照表的「建议命名」;双语) */
export const RELATION_KIND_LABELS: Record<RelationKind, LocalizedText> = {
  requires: { zh: "先修", en: "Requires" },
  extends: { zh: "延伸", en: "Extends" },
  "pairs-with": { zh: "搭配", en: "Pairs with" },
  contrasts: { zh: "对比", en: "Contrasts" },
};

/**
 * 人工精选关系(单条)。作者填充纪律:
 *  · kind 用判定句式(19 号调研 §4.1):requires="读 A 之前必须理解 B"、
 *    extends="A 读完后,B 是自然的下一步"、pairs-with="A 与 B 常一起用"、
 *    contrasts="A 与 B 易混/二选一";
 *  · 数量纪律(19 号调研 §4.1):每条目 requires ≤2、其余合计 ≤5;
 *  · why 必须承诺目标页内容(NN/g 信息 scent),禁止「更多/相关」空词单独成理由;
 *  · slug 必须命中 src/content/entries(构建期 assertRelationsValid 守卫);
 *  · 分文件新增(src/data/relations.parts/)必须带 evidence 逐字引文
 *    (构建期 assertCuratedEvidence 守卫),既有内联豁免。
 */
export interface CuratedRelation {
  /** 目标条目 id("category/slug") */
  slug: string;
  kind: RelationKind;
  /** 一句理由(为什么是现在读它;双语) */
  why: LocalizedText;
  /**
   * 逐字引文(≤60 字符;新增精选关系必填,assertCuratedEvidence 核对):
   * 必须逐字出现在目标条目(src/content/entries/{slug}/)的 zh.mdx 或
   * schema.json 正文里(空白归一后做子串匹配);既有内联精选(无 evidence)豁免。
   */
  evidence?: string;
}

/** 一处精选关系来源(part 文件或内联;守卫报错按 file 定位) */
export interface CuratedRelationSource {
  /** 来源文件路径(仓库相对;报错信息原样引用) */
  file: string;
  /** 该来源是否强制 evidence(分文件新增 = true;既有内联 = false 豁免) */
  enforceEvidence: boolean;
  relations: Record<string, CuratedRelation[]>;
}

/**
 * 人工精选注册表 · 既有内联(作者按批填充;原位保留,不搬动):
 *  · b32-relations-a:styles 全部 20 条 + materials 前 14 条(从 glassmorphism 起
 *    按 scripts/verify-entries.mjs 的 styles/materials 清单顺序取,共 34 条;
 *    每条 2-3 个关系;边仅存单向,同一无序条目对不重复建边,19 号调研 §4.1);
 *  · why 依据 = out/design-study/17/18/16 号调研对应章节或条目内容本身
 *    (schema tagline / zh.mdx 原文),不确定的关系不写;
 *  · 本批 178 条均无 evidence,享受 assertCuratedEvidence 的既有豁免。
 */
import { expandCurated } from "./relations-compact";

/* ── 人工精选 · 既有内联(B5 元组紧凑形态:out/transform-relations.mjs 一次性变换,
   内容逐字节不变;字段序 target\tkind\twhyZh\twhyEn\tevidence,展开 = ./relations-compact.ts)── */
const P_STYLES_GLASSMORPHISM_1 = "materials/backdrop-filter\tpairs-with\t毛玻璃的 Web 底座就是 backdrop-filter:blur+saturate+brightness 三件套与实底回退,概念与实现成对读。\tThe web base of frosted glass is backdrop-filter: the blur+saturate+brightness trio and solid-surface fallback — read concept and implementation as a pair.\t";
const P_STYLES_GLASSMORPHISM_2 = "materials/theme-shadow\tpairs-with\t生产级玻璃卡的四层分工之二:材质管氛围、主题投影管海拔——玻璃缺实体边界,必须配 elevation 才有层级。\tTwo of the four production glass-card layers: material owns ambience, themed shadow owns elevation — glass lacks solid borders and needs elevation for hierarchy.\t";
const P_STYLES_GLASSMORPHISM_3 = "materials/liquid-glass\textends\t读完概念看官方终极形态:regular/clear 变体、亮背景 35% 深色压暗与「只给导航层」的纪律,是玻璃语法的参考答案。\tAfter the concept, meet the official endgame: regular/clear variants, the 35% dark dimming on bright backdrops and the nav-layer-only discipline — the reference answer of the glass syntax.\t";
const P_STYLES_NEUMORPHISM_1 = "styles/glassmorphism\tcontrasts\t同为 2018–2020 的质感风潮:玻璃靠模糊+亮边透出背景,新拟物靠同色明暗挤压——两种「柔和立体」的材质观互为对照。\tTwo texture waves of 2018–2020: glass borrows the background via blur and lit edges, neumorphism squeezes forms from same-color light and shadow — two opposing views of soft depth.\t";
const P_STYLES_NEUMORPHISM_2 = "styles/soft-glow-design\tcontrasts\t都做柔和立体,可读性下限天差地别:新拟物同色挤压对比天生孱弱,柔光设计由实底内容层兜底。\tBoth chase soft depth with very different legibility floors: same-color squeezing is inherently low-contrast, while soft-glow lets the solid content layer backstop readability.\t";
const P_STYLES_CLAYMORPHISM_1 = "styles/neumorphism\tcontrasts\t分野在结构上就能看出来:黏土元素自带底色浮于页面之上,新拟物与背景同色被对比度反噬——修复者与被修复者对照读。\tThe split shows in structure: clay elements carry their own fill floating above the page, neumorphism shares the background color and loses contrast — read the fix against the failure.\t";
const P_STYLES_CLAYMORPHISM_2 = "styles/gel-candy-design\tpairs-with\t同为「亲和系」体积暗示:黏土哑光充气、果冻透光含糖——同一情绪轴的两种材质路线。\tTwo 'friendly' volume cues: clay is matte and inflatable, gel is translucent and sugary — two material routes on the same emotional axis.\t";
const P_STYLES_NEO_BRUTALISM_1 = "styles/gel-candy-design\tcontrasts\t同代两条最大化路线共享「饱和色」,分歧在阴影的硬度与边界的有无:粗黑描边+硬投影 vs 无边柔光+弹性高光。\tTwo maximal routes of the same moment share saturated color but split on shadow hardness and borders: thick outlines with hard offsets vs borderless glow with elastic highlights.\t";
const P_STYLES_NEO_BRUTALISM_2 = "styles/memphis-design\tcontrasts\t硬偏移阴影是共享语法,骨架却不同:孟菲斯以图案为骨架,新粗野主义以描边为骨架——同款 4px 4px 0 #000 两种用法。\tHard offset shadows are shared grammar but the skeletons differ: Memphis builds on motifs, neo-brutalism on borders — the same 4px 4px 0 #000 used two ways.\t";
const P_STYLES_MINIMALISM_1 = "styles/flat-design\tpairs-with\t扁平化是极简纪律在系统语言层的执行版:两者共享「用最少的元素完成任务」的基线,互为理论与落地。\tFlat design is minimalism's discipline executed as a system language: both share the 'least elements to finish the task' baseline — theory and implementation side by side.\t";
const P_STYLES_MINIMALISM_2 = "styles/swiss-international\tcontrasts\t「朴素默认」的两个源头易混:瑞士以数学网格立客观结构,极简以受限元素立任务基线——都自称默认语言,立论不同。\tTwo sources of the 'plain default' look are easy to confuse: Swiss builds objective structure on the math grid, minimalism builds a task baseline on restrained elements — both claim the default, on different grounds.\t";
const P_STYLES_CYBERPUNK_1 = "materials/aurora-gradient\tpairs-with\t电光青/品红/酸黄只在近黑底上成立——极光渐变正是暗底氛围光的成熟配方:多层低亮度光斑缓慢平移。\tElectric cyan, magenta and acid yellow only hold on a near-black base — the aurora gradient is the mature recipe for dark-scene ambience: low-luminance blobs drifting slowly.\t";
const P_STYLES_CYBERPUNK_2 = "styles/holographic-chrome\tcontrasts\t同在暗场舞台,构图相反:赛博朋克以故障、扫描线铺满氛围,全息铬光只给一件反光主体当主角。\tBoth on the dark stage with opposite composition: cyberpunk floods the mood with glitch and scanlines, holographic chrome spotlights a single reflective subject.\t";
const P_STYLES_BENTO_GRID_1 = "dataviz/dataviz-dashboard-density\tpairs-with\t配方里的两套网格各司其职:bento 管容器构图,面板内密度交给 BI 网格口径(Grafana 8px 间距/30px 行高)。\tTwo grids with two jobs in the recipe: bento owns the container composition, in-panel density follows the BI-grid canon (Grafana 8px gap / 30px rows).\t";
const P_STYLES_BENTO_GRID_2 = "motion/skeleton-loading\tpairs-with\tbento 首屏的加载前奏:骨架块尺寸=真实卡片尺寸,内容到达零位移换载——布局的预告片。\tThe first-load overture of a bento screen: skeleton blocks sized exactly like the real cards so content lands with zero shift — the layout's trailer.\t";
const P_STYLES_FLAT_DESIGN_1 = "styles/swiss-international\tcontrasts\t都自称「网页默认语言」:瑞士立客观结构(网格+无衬线),扁平立无装饰材质观(无渐变无高光)——两种基线的分界。\tBoth claim to be the web's default language: Swiss builds objective structure (grid plus sans), flat builds an unadorned material stance (no gradient, no gloss) — where the two baselines divide.\t";
const P_STYLES_FLAT_DESIGN_2 = "styles/glassmorphism\tcontrasts\t系统语言的两次换防:2013 扁平取代拟物,2020 年代中期玻璃系又接替扁平——同一生态位的二选一。\tTwo handovers of the system-language seat: flat replaced skeuomorphism in 2013, glass took over from flat in the mid-2020s — an either/or within one niche.\t";
const P_STYLES_SKEUOMORPHISM_1 = "styles/flat-design\tcontrasts\t同一段历史的正反两面:2013 iOS 7 以「装饰干扰内容」为由转向平色——两种材质观的边界条件。\tTwo sides of the same history: iOS 7 turned to flat color in 2013 citing decoration that distracts from content — the boundary conditions of two material views.\t";
const P_STYLES_SKEUOMORPHISM_2 = "styles/y2k-retro-futurism\tpairs-with\t2026 拟物回潮的「Y2K 科技拟物」分支与复古未来主义共享铬金属、果冻塑料素材——复古科技的表亲。\tThe Y2K techno-skeuomorphism branch of the 2026 revival shares chrome and jelly-plastic stock with retro-futurism — cousins of retro tech.\t";
const P_STYLES_MEMPHIS_DESIGN_1 = "styles/maximalism\tcontrasts\t都把表面占满:孟菲斯以「图案场」为骨架的 80s 语汇,极繁以 ≥3 层叠印为总体策略——时代与手法都不同。\tBoth fill the surface: Memphis is an 80s vocabulary built on a motif field, maximalism a strategy of three-plus stacked print layers — different eras and methods.\t";
const P_STYLES_MEMPHIS_DESIGN_2 = "styles/y2k-retro-futurism\tpairs-with\t孟菲斯图形在 80s–90s 中期渗透流行文化、至今是大众记忆载体;Y2K 复古拼贴与之同属世纪末语汇,活动页常一起回潮。\tMemphis graphics saturated pop culture through the mid-90s and remain a mass-memory carrier; Y2K collage belongs to the same end-of-century vocabulary, and retro event pages revive them together.\t";
const P_STYLES_SWISS_INTERNATIONAL_1 = "type/baseline-grid\tpairs-with\t瑞士三件套「列数/栏距/基线」落到 Web 排版:基线网格条目给出固定步长与可视化开关的做法。\tThe Swiss trio — columns, gutters, baselines — lands in web typography: the baseline-grid entry gives the fixed step and visualization toggle.\t";
const P_STYLES_SWISS_INTERNATIONAL_2 = "styles/editorial-magazine\tcontrasts\t网格排版的两大纪律易混:瑞士用模块网格立客观结构(齐左不齐右),杂志用栏格服务编辑叙事(五级层级)。\tThe two grid-typography disciplines are easy to confuse: Swiss builds objective structure with the modular grid (flush left, ragged right), the magazine serves editorial narrative with column grids (five levels).\t";
const P_STYLES_EDITORIAL_MAGAZINE_1 = "type/measure-line-length\tpairs-with\t杂志级行长的落地件:45–90 字符纪律在 measure 条目里用 ch 单位定宽成形。\tWhere magazine line length lands: the 45–90-character rule takes shape with ch-unit caps in the measure entry.\t";
const P_STYLES_EDITORIAL_MAGAZINE_2 = "styles/minimalism\tpairs-with\t杂志的留白纪律与极简共享同一批刻度(65ch 行长即极简页示例值)——两页互为参照。\tThe magazine's whitespace discipline and minimalism share the same scales (65ch is the minimalism page's example) — read the two as references to each other.\t";
const P_STYLES_FRUTIGER_AERO_1 = "styles/glassmorphism\textends\t玻璃时代的前身读完,自然接玻璃语法正文:水感气泡与椭圆光泽如何长成 2018–2020 的毛玻璃。\tAfter the forerunner of the glass era, continue into the glass syntax proper: how watery bubbles and elliptical gloss grew into the 2018–2020 frosted glass.\t";
const P_STYLES_FRUTIGER_AERO_2 = "materials/backdrop-filter\tpairs-with\t水感玻璃质感在 Web 上的实现件:气泡与玻璃面板的模糊透底全靠 backdrop-filter 配方。\tThe implementation piece of watery glass on the web: bubble and panel blur-translucency rides entirely on backdrop-filter recipes.\t";
const P_STYLES_Y2K_RETRO_FUTURISM_1 = "styles/frutiger-aero\textends\t读完 Y2K 看它的后继:镀铬果冻与荧光铬银如何褪成天空蓝草绿的水感玻璃。\tAfter Y2K, meet its successor: how chrome jelly and fluorescent silver faded into sky-blue, grass-green watery glass.\t";
const P_STYLES_Y2K_RETRO_FUTURISM_2 = "materials/iridescent-glass\tpairs-with\t「虹彩油膜渐变」的材质级落地:薄膜干涉条目把油膜结构色做成会流转的面板材质(铬字色标调密即接近油膜)。\tWhere the iridescent oil-slick gradient lands as a material: the thin-film entry turns oil-slip structural color into a drifting panel material (densify the chrome stops to approach the film).\t";
const P_STYLES_HOLOGRAPHIC_CHROME_1 = "styles/y2k-retro-futurism\tcontrasts\t铬与虹彩油膜是同一批素材,用法相反:Y2K 拼成本末怀旧素材库,全息铬光立「深色舞台一件反光主体」的纪律。\tChrome and iridescent film share stock but invert the method: Y2K collages them as a nostalgia library, holographic chrome enforces one reflective subject on a dark stage.\t";
const P_STYLES_HOLOGRAPHIC_CHROME_2 = "materials/specular-highlight\tpairs-with\t卡面上跟随指针的镜面高光正是动态版配方:inset 顶缘高光带与光斑位移的做法在专门条目。\tThe pointer-tracking specular on the card face is exactly the dynamic recipe: inset top-edge highlight bands and moving light spots live in the dedicated entry.\t";
const P_STYLES_MAXIMALISM_1 = "styles/minimalism\tcontrasts\t逐项对照的两列:每屏色相 1–2 vs ≥5、字阶 1.125–1.25 vs ≥1.333、装饰 ≤1 层 vs ≥3 层——读反方向才能定边界。\tA line-by-line contrast table: 1–2 vs 5+ hues per screen, 1.125–1.25 vs 1.333+ type jumps, ≤1 vs 3+ decoration layers — read the opposite to find your boundary.\t";
const P_STYLES_MAXIMALISM_2 = "styles/editorial-magazine\tcontrasts\t版面密度之争的两极:编辑自信的慷慨留白 vs 边距收缩的叠印占满——同一版心两种立场。\tThe two poles of layout density: the editor's confident whitespace vs margin-shrinking overprint — one grid, two stances.\t";
const P_STYLES_CLASSIC_BRUTALISM_1 = "styles/neo-brutalism\tcontrasts\t判据差异一表分清:阴影(无 vs 硬偏移)、色彩(黑白灰 vs 高饱和)、字体(系统默认 vs 展示体)——共同只有直角与黑边。\tOne table settles the criteria: shadow (none vs hard offset), color (mono vs high-saturation), type (system vs display) — only right angles and black borders are shared.\t";
const P_STYLES_CLASSIC_BRUTALISM_2 = "styles/flat-design\tcontrasts\t都做「去装饰」但立场相反:扁平是设计过的系统纪律,经典粗野是未装修的诚实默认——两种朴素别混。\tBoth strip decoration from opposite stances: flat is a designed system discipline, classic brutalism is honest, unrenovated default — don't conflate the two plainnesses.\t";
const P_STYLES_SPATIAL_UI_1 = "materials/liquid-glass\tpairs-with\tApple 两代玻璃材质范式互参:visionOS 环境浮窗与 iOS 26 功能层玻璃——平台语义与「节制使用」约束一脉相承。\tApple's two glass-material paradigms in dialogue: visionOS floating windows and iOS 26 functional-layer glass — the platform semantics and use-sparingly discipline carry through.\t";
const P_STYLES_SPATIAL_UI_2 = "styles/glassmorphism\tpairs-with\t窗口模糊身后环境光斑,「环境越丰富,玻璃越立体」与 glassmorphism 同规则——彩色底纪律在空间场景同样成立。\tWindows blur the ambient blobs behind them — a richer environment makes the glass more dimensional, the same rule as glassmorphism: the colorful-backdrop discipline holds in space too.\t";
const P_STYLES_SPATIAL_UI_3 = "materials/backdrop-filter\tpairs-with\t环境模糊的 Web 落地件:blur+saturate(20px×1.4)配方与降透明度回退都在 backdrop-filter 条目。\tWhere ambient blur lands on the web: the blur+saturate (20px by 1.4) recipe and the reduced-transparency fallback live in the backdrop-filter entry.\t";
const P_STYLES_SOFT_GLOW_DESIGN_1 = "styles/glassmorphism\tcontrasts\t玻璃的辨识度在「模糊+亮边」,光非必要;柔光设计在玻璃语法之上注入光学事件(渗光/泛光/呼吸),光即层级。\tGlass is known by blur plus lit edges, light optional; soft-glow injects optical events (bleed, bloom, breathing) on top of the glass grammar — light becomes the hierarchy.\t";
const P_STYLES_SOFT_GLOW_DESIGN_2 = "materials/liquid-glass\tpairs-with\t本流派是 Liquid Glass 与早期 glassmorphism 在「发光维度」上的合流——读官方设计语言的语义与约束再谈发光。\tThis style is where Liquid Glass and early glassmorphism converge on the glow dimension — read the official language's semantics and constraints before glowing.\t";
const P_STYLES_GEL_CANDY_DESIGN_1 = "materials/gel-material\tpairs-with\t流派级组织读完接材质级配方:高光内衬+糖色加浓+弹性回弹三件套在 gel-material 条目。\tAfter the style-level organization, the material-level recipe: the glossy lining plus candy densification plus elastic rebound trio lives in the gel-material entry.\t";
const P_STYLES_GEL_CANDY_DESIGN_2 = "materials/clear-frost\tpairs-with\t糖果场景的玻璃用超薄档:糖果色已给足色彩,雾度反而要低——clear-frost 的参数域正是配套。\tCandy scenes use the ultra-thin frost: candy color already supplies saturation, so haze must stay low — clear-frost's parameter range is the matching piece.\t";
const P_MATERIALS_BACKDROP_FILTER_1 = "materials/filter-functions\tcontrasts\t同一套函数两种作用域:filter 改元素自身渲染(链序即处理序),backdrop-filter 改『身后』——分界线是两页互查的第一课。\tOne function set, two scopes: filter alters the element's own render (chain order is processing order), backdrop-filter alters what's behind — the dividing line is lesson one of both pages.\t";
const P_MATERIALS_BACKDROP_FILTER_2 = "materials/fluent-mica\tcontrasts\t系统玻璃复刻题的反例:Mica 窗口背景明确不用 backdrop-filter——静态取样烘焙 vs 实时透视的分野。\tThe counter-case of system-glass replication: Mica explicitly avoids backdrop-filter for the window background — baked single-sample vs live translucency.\t";
const P_MATERIALS_FILTER_FUNCTIONS_1 = "materials/aurora-gradient\tpairs-with\t极光渐变的整层氛围正是 filter 链的一次成片应用:blur+saturate 在层上调「密度与色彩回填」。\tThe aurora's whole-layer ambience is a filter chain applied in one pass: blur and saturate tune density and color return on the layer.\t";
const P_MATERIALS_FILTER_FUNCTIONS_2 = "materials/blend-modes\tcontrasts\t元素调色的两条路易混:filter 改像素本身,blend 改元素与背景/层间的关系——同一颗噪点的两种精修路。\tTwo color-treating routes are easy to confuse: filter changes pixels themselves, blend changes relations between element and backdrop or layers — two refinements of the same noise.\t";
const P_MATERIALS_LIQUID_GLASS_1 = "materials/backdrop-filter\trequires\t读材质范式前必须先懂 Web 底座:玻璃舱的 blur/saturate、折射回退与能力检测全部落在 backdrop-filter 上。\tUnderstand the web base before the material paradigm: the glass capsule's blur/saturate, refraction fallback and capability detection all ride on backdrop-filter.\t";
const P_MATERIALS_LIQUID_GLASS_2 = "materials/dimming-layer\tpairs-with\tclear 变体的 35% 深色压暗层是 HIG 给死的数值——压暗遮罩的通用分档在专门条目展开。\tThe clear variant's 35% dark dimming layer is a HIG-locked number — the general tiering of dimming veils unfolds in the dedicated entry.\t";
const P_MATERIALS_LIQUID_GLASS_3 = "materials/glass-effect-api\tpairs-with\t材质读完读它的声明式 API 面:glassEffect/Container/Union 三层与 morph 匹配规则。\tAfter the material, its declarative API surface: the three layers of glassEffect, GlassEffectContainer and glassEffectID, plus the morph-matching rules.\t";
const P_MATERIALS_SWIFTUI_MATERIALS_1 = "materials/backdrop-filter\tpairs-with\t六档磨砂的 Web 近似全部落在 backdrop-filter 的「透明度×模糊」组合上(vibrancy 用前景透明度近似)。\tThe web approximation of the six frost tiers rides entirely on backdrop-filter's opacity-by-blur combinations (vibrancy approximated by foreground opacity).\t";
const P_MATERIALS_SWIFTUI_MATERIALS_2 = "materials/liquid-glass\tcontrasts\tApple 两类材质的选型题:Liquid Glass 只给控件/导航功能层,内容层退回标准磨砂档位——何时用哪族。\tApple's two-material selection question: Liquid Glass belongs to controls and nav functional layers, content falls back to the standard frost tiers — which family when.\t";
const P_MATERIALS_FLUENT_ACRYLIC_1 = "materials/backdrop-filter\tpairs-with\t亚克力 Web 复刻的引擎件:blur(24px) saturate(1.25) 与 @supports 实底回退都在 backdrop-filter 条目。\tThe engine of the acrylic web replica: blur(24px) saturate(1.25) and the @supports solid fallback both live in the backdrop-filter entry.\t";
const P_MATERIALS_FLUENT_ACRYLIC_2 = "materials/grain-gradient\tpairs-with\t官方配方的第四层就是噪点:feTurbulence 噪点层的参数与用法在专门条目展开。\tThe official recipe's fourth layer is noise: the feTurbulence noise layer's parameters and usage unfold in the dedicated entry.\t";
const P_MATERIALS_FLUENT_MICA_1 = "materials/fluent-acrylic\tcontrasts\t一句分清:「要透视选 Acrylic,要稳定选 Mica」——逐元素实时透出 vs 单次采样烘焙,浮层与窗口底各归其位。\tOne sentence separates them: translucency choose Acrylic, stability choose Mica — per-element live translucency vs baked single-sample, overlays and window base each in place.\t";
const P_MATERIALS_FLUENT_MICA_2 = "materials/swiftui-materials\tcontrasts\t平台材质清单的两种性格:SwiftUI 六档半透明磨砂逐元素透底,Mica 不透明单次采样只做长驻窗口底。\tTwo temperaments in platform material menus: SwiftUI's six translucent frost tiers pass the backdrop through per element, Mica is opaque single-sample for the resident window base.\t";
const P_MATERIALS_M3_STATE_LAYERS_1 = "styles/glassmorphism\tpairs-with\t玻璃卡片的反馈层:材质管氛围、状态层管交互(hover +8%/focus +10%/press +10%)——配方 a 的四层之二。\tThe feedback layer of the glass card: material owns ambience, state layer owns interaction (hover +8%, focus +10%, press +10%) — two of recipe-a's four layers.\t";
const P_MATERIALS_M3_STATE_LAYERS_2 = "materials/theme-shadow\tpairs-with\t第三层分工:状态层管反馈、主题投影管海拔(静止 0~+3、hover 抬一级)——三层各司其职不互相越权。\tThe third division of labor: state layer owns feedback, themed shadow owns elevation (0 to +3 at rest, hover lifts one level) — three layers, no overreach.\t";
const P_MATERIALS_M3_STATE_LAYERS_3 = "motion/press-feedback\tpairs-with\t按压反馈对与状态层是官方分工:scale 0.96 的形变配内容色覆盖层,二者缺一即破功。\tThe press pair and the state layer are an official split: the scale-0.96 morph pairs with a content-color overlay — either alone breaks it.\t";
const P_MATERIALS_AURORA_GRADIENT_1 = "materials/grain-gradient\tpairs-with\t大面积多层光斑渐变是色带(banding)高发区——颗粒噪点层的消带作用正是配套解法。\tLarge multi-blob gradients are banding-prone — the grain layer's de-banding effect is the matching fix.\t";
const P_MATERIALS_AURORA_GRADIENT_2 = "motion/parallax\tpairs-with\t媒体英雄区配方把两者拼在一起:极光垫氛围底,视差用滚动速率差推内容深度。\tThe media-hero recipe puts them together: aurora lays the ambient bed, parallax pushes content depth with scroll-rate differences.\t";
const P_MATERIALS_GRAIN_GRADIENT_1 = "materials/blend-modes\tpairs-with\t精修档用 mix-blend-mode: multiply 让噪点只与渐变混合——混合模式的入口与隔离技巧在专门条目。\tThe refined tier uses mix-blend-mode: multiply so noise blends with the gradient alone — blend modes' entry points and isolation tricks live in the dedicated entry.\t";
const P_MATERIALS_GRAIN_GRADIENT_2 = "materials/filter-functions\tpairs-with\t把噪点推成颗粒靠 contrast/brightness 滤镜链——函数语义与链序在 filter 函数族条目。\tPushing noise into grain rides the contrast/brightness filter chain — function semantics and chain order live in the filter-functions entry.\t";
const P_MATERIALS_BLEND_MODES_1 = "materials/aurora-gradient\tpairs-with\t多层彩色渐变叠层是混合模式的主舞台:极光渐变把同一套多层结构做成大面积动态版。\tMulti-layer color-gradient stacks are blend modes' main stage: the aurora turns the same stacked structure into a large animated version.\t";
const P_MATERIALS_BLEND_MODES_2 = "materials/chromatic-edge\tpairs-with\t色散边的通道分离叠层以 mix-blend-mode: screen 合成——混合模式的光学应用现场。\tThe chromatic edge's channel-split layers composite with mix-blend-mode: screen — blend modes at optical work.\t";
const P_MATERIALS_THEME_SHADOW_1 = "materials/contact-shadows\tcontrasts\t高度语言的两档:「贴地」是紧贴椭圆接触阴影,「悬浮」是偏移大、更弥散的投影——先分清高度叙事再选阴影。\tTwo tiers of height language: 'grounded' is the tight elliptical contact shadow, 'floating' the larger, softer offset — settle the height story before picking shadows.\t";
const P_MATERIALS_THEME_SHADOW_2 = "styles/spatial-ui\tpairs-with\t空间 UI 以「少量大阴影」把深度当层级语言——海拔阴影正是它落到 Web 的参数化件。\tSpatial UI treats depth as hierarchy with a few large shadows — elevation shadowing is its parameterized piece on the web.\t";
const P_MATERIALS_GLASS_EFFECT_API_1 = "materials/backdrop-filter\tpairs-with\t三层 API 的 Web 近似按同一层级搭在 backdrop-filter 上:容器/单块/身份一一对应。\tThe web approximation of the three API layers builds on backdrop-filter at the same hierarchy: container, element and identity map one to one.\t";
const P_MATERIALS_GLASS_EFFECT_API_2 = "materials/swiftui-materials\tcontrasts\tSwiftUI 两套材质入口易混:Material 枚举是六档标准磨砂,glassEffect 是 Liquid Glass 声明——何时用哪套。\tSwiftUI's two material entry points are easy to confuse: the Material enum is the six-tier standard frost, glassEffect declares Liquid Glass — which to use when.\t";
const P_MATERIALS_CONTACT_SHADOWS_1 = "materials/depth-of-field\tcontrasts\t同是把 3D/摄影语汇搬进 UI,深度线索不同:接触阴影用环境光遮蔽做「贴地」,景深用 blur 分层做「焦外」。\tBoth port 3D and photography vocabulary into UI with different depth cues: contact shadow uses ambient occlusion for grounded, depth of field uses blur layering for out-of-focus.\t";
const P_MATERIALS_CONTACT_SHADOWS_2 = "styles/soft-glow-design\tpairs-with\t两者共享「单一光源」纪律:同一盏灯照亮整套 UI,阴影色相与辉光同源才有物理可信度。\tThey share the single-light-source discipline: one lamp lights the whole UI, and shadow hue and glow from the same source read as physically true.\t";
const P_MATERIALS_SPECULAR_HIGHLIGHT_1 = "materials/liquid-glass\tpairs-with\t官方 lensing 的 web 近似:「1px 内侧高光+顶缘受光」对应 Liquid Glass 的受光形态——复刻配方在玻璃舱条目。\tThe web approximation of official lensing: the 1px inner highlight plus lit top edge matches Liquid Glass's lit form — the replication recipe lives in the capsule entry.\t";
const P_MATERIALS_SPECULAR_HIGHLIGHT_2 = "styles/glassmorphism\tpairs-with\t深色玻璃卡的点睛层:顶缘高光带+同色 hairline 让磨砂面板「厚」起来——demo 底色即玻璃卡生产配方。\tThe finishing layer of the dark glass card: a top-edge highlight band plus a same-color hairline makes the frosted panel read thick — the demo base color is the production glass-card recipe.\t";
const P_MOTION_MOTION_SPRING_1 = "motion/cubic-bezier\tcontrasts\t弹簧与贝塞尔二选一时的边界:单段 cubic-bezier 画不出可打断、继承速度的真弹簧——两条目把「什么时候不该用贝塞尔」讲成对照表。\tThe boundary when choosing spring vs bezier: a single cubic-bezier cannot express an interruptible, velocity-inheriting true spring — the two entries form that comparison.\t";
const P_MOTION_MOTION_SPRING_2 = "motion/damping-craft\tpairs-with\t调 stiffness/damping 前先查 ζ 档位:Motion 默认 100/10 即 ζ=0.5(过冲约 16%),damping-craft 把「弹不弹」算给你看。\tCheck the ζ table before tuning stiffness/damping: Motion's default 100/10 is ζ=0.5 (≈16% overshoot) — damping-craft computes how bouncy a setting feels.\t";
const P_MOTION_MOTION_SPRING_3 = "motion/linear-easing\textends\t读完可打断的 physics 弹簧,durationBased 弹簧编译成纯 CSS linear() 采样是自然下一步——本条目的导出路径在这里展开成完整管线。\tAfter the interruptible physics spring, the natural next step is compiling a duration-based spring into pure-CSS linear() sampling — this entry's export path becomes a full pipeline there.\t";
const P_MOTION_CUBIC_BEZIER_1 = "motion/easing-math\textends\t会调四控制点之后,easing-math 是曲线的数学层:牛顿迭代求值、linear() 采样偏差,浏览器引擎同款算法。\tOnce you can tune the four control points, easing-math is the math layer: Newton-iteration evaluation and linear() sampling error — the algorithms browser engines run.\t";
const P_MOTION_CUBIC_BEZIER_2 = "motion/easing-pairs\tpairs-with\t单条曲线的语义(过冲、减速收尾)读完后,官方六组「曲线×时长」配对表告诉你哪种过场用哪条曲线。\tAfter reading what one curve means (overshoot, decelerating stop), the official six-pair easing×duration table tells you which curve each transition type takes.\t";
const P_MOTION_SWIFTUI_SPRING_1 = "motion/damping-craft\trequires\tdampingFraction 就是阻尼比 ζ(Apple 官方默认 0.825)——不懂 ζ 与过冲公式,读这组参数轴只能凭感觉。\tdampingFraction is exactly the damping ratio ζ (Apple's default 0.825) — without ζ and the overshoot formula, this parameter axis is just vibes.\t";
const P_MOTION_SWIFTUI_SPRING_2 = "motion/motion-spring\tcontrasts\t两套弹簧参数轴不能直接互传:SwiftUI 的 response/dampingFraction 与 Motion 的 stiffness/damping 必须走二阶阻尼谐振子换算——两条目并读就是换算对照。\tThe two spring parameter axes don't interchange directly: SwiftUI's response/dampingFraction vs Motion's stiffness/damping must go through the damped-oscillator conversion — read together they are that table.\t";
const P_MOTION_SWIFTUI_SPRING_3 = "motion/m3-spring-tokens\tpairs-with\tiOS 与 Android 各自把 ζ 做成官方 API 的两种方式:Apple 给 response/dampingFraction,Google 给 12 枚换算 token 表。\tTwo platform answers to exposing ζ as an official API: Apple's response/dampingFraction vs Google's 12-token conversion table.\t";
const P_MOTION_M3_SPRING_TOKENS_1 = "motion/cubic-bezier\trequires\ttoken 表的 Web 落地就是「cubic-bezier + 时长」逐档抄写——先会读四控制点,12 枚 token 才抄得准。\tThe Web form of these tokens is verbatim cubic-bezier + duration per token — read the four control points first to transcribe the 12 tokens accurately.\t";
const P_MOTION_M3_SPRING_TOKENS_2 = "motion/m3-duration-tokens\tpairs-with\tM3 官方 token 表的两半:本条目管曲线与 Compose damping/stiffness,duration 条目管四档 16 枚时长令牌——选档时对着读。\tThe two halves of M3's official token set: curves + Compose damping/stiffness here, the four-tier 16 duration tokens there — read side by side when picking tiers.\t";
const P_MOTION_M3_SPRING_TOKENS_3 = "motion/easing-pairs\textends\t抄完 12 枚官方数值,官方「applying easing and duration」配对表是下一步:过场类型→曲线族+时长的确定性映射。\tAfter transcribing the 12 official values, the official 'applying easing and duration' pairing table is next: transition type → curve family + duration, deterministically.\t";
const P_MOTION_SCROLL_DRIVEN_ANIMATIONS_1 = "motion/scroll-snap\tpairs-with\t滚动侧两大原生能力同框:scroll()/view() 时间轴驱动动画,scroll-snap-type 管停靠——互不替代,常一起上。\tTwo native scroll powers side by side: scroll()/view() timelines drive animations, scroll-snap-type handles docking — neither replaces the other.\t";
const P_MOTION_SCROLL_DRIVEN_ANIMATIONS_2 = "motion/choreography\tpairs-with\t长列表入场从一次性 stagger 换成滚动触发 reveal 的正规路径——choreography 条目明示 20 项以上改走这里。\tThe sanctioned path from one-shot stagger to scroll-triggered reveals — choreography explicitly redirects lists beyond ~20 items here.\t";
const P_MOTION_VIEW_TRANSITIONS_1 = "motion/page-transitions\textends\tAPI 机制(快照、伪元素树、morph 赋名)读完,page-transitions 回答更高一层的问题:哪种转场模式服务哪种起止关系。\tOnce the API mechanics are clear (snapshots, pseudo-element tree, named morphs), page-transitions answers the higher question: which pattern fits which start/end relationship.\t";
const P_MOTION_VIEW_TRANSITIONS_2 = "color/theme-transition\tpairs-with\t同一个 View Transitions API 的两种用法对照:这里是元素级 morph 赋名,theme-transition 是 root 快照的圆形揭示换肤。\tTwo uses of one View Transitions API, contrasted: element-level named morphs here vs root-snapshot circular reveal for theme switching there.\t";
const P_MOTION_VIEW_TRANSITIONS_3 = "motion/flip-technique\tcontrasts\t同一思路的两代实现二选一:手写 FLIP 自己量测反向 transform,View Transitions 让浏览器拍快照接管——flip-technique 条目把这个对照写明。\tTwo generations of one idea: hand-rolled FLIP measures and inverts transforms yourself, View Transitions lets the browser snapshot — flip-technique spells out that comparison.\t";
const P_MOTION_COUNT_UP_1 = "type/tabular-numbers\trequires\t逐帧滚动的数字必须等宽,否则宽度逐帧抖动——本条目结构第一课就是 tabular-nums,先把 OpenType tnum 的原理搞懂。\tFrame-updating digits must be tabular or the width jitters every frame — this entry's structural lesson one is tabular-nums; understand OpenType tnum first.\t";
const P_MOTION_COUNT_UP_2 = "motion/progress-motion\tpairs-with\t加载完成的收尾交接就是 count-up:进度条消失、终值揭晓——两条目把「等待」与「揭晓」拼成完整时间轴。\tThe completion hand-off is count-up: the progress bar exits and the final value reveals — together they form the full wait-then-reveal timeline.\t";
const P_MOTION_INERTIA_GESTURE_1 = "motion/handoff-curves\tcontrasts\tinertia 滑行没有到位回弹、越界才换边界弹簧;handoff 是拖拽与弹簧的速度接力——两种释放物理,条目原文互为对照。\tInertia gliding has no arrival bounce — only boundary springs on overflow; handoff is drag-to-spring velocity relay: two release physics, cross-referenced as contrasts.\t";
const P_MOTION_INERTIA_GESTURE_2 = "motion/motion-spring\tpairs-with\t越界兜底就是一颗弹簧(bounceStiffness 500 / bounceDamping 10)——inertia 与 physics 弹簧同属手势动效全家桶。\tThe boundary fallback is literally a spring (bounceStiffness 500 / bounceDamping 10) — inertia and physics springs form one gesture-motion family.\t";
const P_MOTION_SKELETON_LOADING_1 = "motion/progress-motion\textends\t骨架形态的专条读完,progress-motion 是完整时间轴:骨架→循环→百分比的形态切换阈值(NN/g)与目标梯度收尾。\tAfter the skeleton-specific entry, progress-motion is the full timeline: the skeleton→loop→percent switching thresholds (NN/g) and the goal-gradient finish.\t";
const P_MOTION_SKELETON_LOADING_2 = "motion/m3-duration-tokens\tpairs-with\t内容淡入的 200ms 不是拍脑袋:short4 200ms + Standard easing 正是 M3 时长令牌表的官方档位。\tThe 200ms content fade-in is not a guess: short4 200ms + Standard easing comes straight from M3's official duration-token table.\t";
const P_MOTION_STAGGER_ORCHESTRATION_1 = "motion/choreography\tcontrasts\t同一套交错数学的两个实现二选一:这里是 Motion staggerChildren 的库版编排,choreography 是零依赖纯 CSS 版。\tOne stagger math, two implementations: Motion's staggerChildren orchestration here vs the zero-dependency pure-CSS version in choreography — pick one.\t";
const P_MOTION_STAGGER_ORCHESTRATION_2 = "motion/kinetic-typography\tpairs-with\t逐字标题揭示就是字符级 stagger:同一套 i×间隔数学,加上 mask 裁剪与 aria 整句——kinetic-typography 展开。\tPer-character headline reveals are character-level staggers: the same i×interval math plus mask clipping and whole-sentence aria — kinetic-typography expands it.\t";
const P_MOTION_STAGGER_ORCHESTRATION_3 = "motion/motion-spring\tcontrasts\t入场编排不可打断续接(重来就整段重来),physics 弹簧从中途位置+速度续跑——两种相反的动画语义,选型前分清。\tEntrance orchestration cannot be interrupted-and-resumed (restart means restart all), while physics springs continue from position+velocity — opposite semantics to separate before choosing.\t";
const P_MOTION_LINEAR_EASING_1 = "motion/motion-spring\trequires\t采样输入就是弹簧的 k/c/m 物理参数——先懂 stiffness/damping 的弹簧语义,才谈把它们编译成 linear()。\tThe sampling inputs are spring physics k/c/m — understand stiffness/damping semantics before compiling them into linear().\t";
const P_MOTION_LINEAR_EASING_2 = "motion/easing-math\textends\t编译产物如何被浏览器消费是下一步:linear() 的段内插值、钳制与求值规范(CSS Easing 2)在 easing-math 逐条可对账。\tHow the compiled output is consumed comes next: linear() segment interpolation, clamping and the CSS Easing 2 evaluation spec, checkable step by step in easing-math.\t";
const P_MOTION_LINEAR_EASING_3 = "motion/cubic-bezier\tpairs-with\t降级搭配纪律:linear() 前先写 y 可越界的 cubic-bezier 兜底,旧浏览器丢整条 timing-function 时还有一条曲线可用。\tThe fallback pairing discipline: declare an overshooting cubic-bezier before linear(), so browsers that drop the whole timing-function still have a curve.\t";
const P_MOTION_PRESS_FEEDBACK_1 = "motion/m3-duration-tokens\tpairs-with\t小控件反馈的时长选档实例:按压瞬时、松手 100–120ms,对齐 M3 short 档的官方口径。\tThe duration-tier case study for control feedback: instant press, 100–120ms release, aligned with M3's official short tier.\t";
const P_MOTION_PRESS_FEEDBACK_2 = "motion/smooth-craft\tpairs-with\t按压反馈只动 scale/opacity/filter 的性能纪律,是 smooth-craft「只动合成器属性」总纲的具体落点。\tPress feedback animates only scale/opacity/filter — a concrete application of smooth-craft's compositor-only master rule.\t";
const P_MOTION_TOAST_SPRING_1 = "motion/damping-craft\tpairs-with\tstiffness 300 / damping 25 → ζ≈0.72、过冲≈3.8% 的「弹而不闹」档,直接查 damping-craft 的 ζ 手感表。\tstiffness 300 / damping 25 → ζ≈0.72, ≈3.8% overshoot: the 'bouncy but quiet' band, read straight off damping-craft's ζ table.\t";
const P_MOTION_TOAST_SPRING_2 = "motion/overlay-entrance\tpairs-with\t「入场短于退场」铁律的第二个浮层落点:toast 0.35s 弹入/0.4s 缓出,overlay 条目给 shadcn 200ms 入/150ms 出的同一纪律。\tThe 'enter no longer than exit' rule's second overlay instance: toast 0.35s spring-in / 0.4s ease-out; overlay-entrance gives the same discipline as shadcn 200ms in / 150ms out.\t";
const P_MOTION_TOAST_SPRING_3 = "motion/haptics-web\tpairs-with\ttoast 携带的结果反馈常配一段触觉:HIG 的 success/warning/error 脉冲序列与视觉 toast 同步触发。\tA toast's outcome often pairs with a haptic: HIG's success/warning/error pulse sequences fire alongside the visual toast.\t";
const P_MOTION_OVERLAY_ENTRANCE_1 = "motion/smooth-craft\tpairs-with\t浮层入场只动 opacity/transform、will-change 用后即撤——正是 smooth-craft 工艺清单在浮层场景的逐条执行。\tOverlay entrances animate only opacity/transform and remove will-change after use — smooth-craft's craft checklist executed in the overlay scene.\t";
const P_MOTION_OVERLAY_ENTRANCE_2 = "motion/page-transitions\textends\t浮层「从触发钮长出来」的 origin 语义读完,page-transitions 把空间模型升到屏与屏:container/forward/lateral/toplevel 六模式选型。\tAfter the 'grows from its trigger' origin semantics, page-transitions scales the spatial model up to screens: the container/forward/lateral/toplevel pattern table.\t";
const P_MOTION_DAMPING_CRAFT_1 = "motion/spring-integrator\trequires\tζ=c/(2√(km))、过冲公式与整定时间的推导和仿真对拍在 spring-integrator——先过一遍数学,ζ 档位表才不是口诀。\tThe derivation of ζ=c/(2√(km)), the overshoot formula and settling time, verified against simulation, live in spring-integrator — do the math first so the ζ table isn't a chant.\t";
const P_MOTION_DAMPING_CRAFT_2 = "motion/slot-spring\tpairs-with\t同一张 ζ 档位表的工程化落点:分段控件滑签的 300/25(ζ≈0.72)档与反例 500/50 过阻尼档,在 slot-spring 现场演示。\tThe engineering landing of the same ζ table: segmented-control pill at 300/25 (ζ≈0.72) and the overdamped 500/50 counterexample, demonstrated live in slot-spring.\t";
const P_MOTION_DAMPING_CRAFT_3 = "motion/shake-decay\tpairs-with\t错误抖动的衰减包络就是 ζ 与 λ 的应用:想要更慢衰减怎么同时调 damping 与 stiffness,本条目给公式,shake-decay 给实现。\tAn error shake's decaying envelope is ζ and λ in action: how to slow the decay by co-tuning damping and stiffness — the formulas here, the implementation in shake-decay.\t";
const P_MOTION_SMOOTH_CRAFT_1 = "motion/linear-easing\tpairs-with\t工艺清单最后一条「弹簧烤进 CSS 用 linear() 采样」的完整管线:采样、抽稀、产物体积都在 linear-easing 展开。\tThe last item of the craft checklist — baking springs into CSS via linear() — becomes a full pipeline in linear-easing: sampling, simplification, output size.\t";
const P_MOTION_SMOOTH_CRAFT_2 = "motion/magnetic-hover\tpairs-with\t磁吸按钮是「只动 transform、逐帧直写」工艺的教科书场景:magnetic-hover 条目自认与 smooth-craft 的这层关系。\tThe magnetic button is the textbook scene for write-transform-per-frame craft: magnetic-hover itself names this relationship to smooth-craft.\t";
const P_MOTION_SMOOTH_CRAFT_3 = "motion/handoff-curves\tpairs-with\t「中断接力用物理弹簧」是丝滑工艺总纲之一:速度接力的两段一线实现与反例对照在 handoff-curves。\t'Use physics springs for interrupt hand-off' is one of the smoothness master rules: the drag+spring velocity relay and its counterexample live in handoff-curves.\t";
const P_MOTION_SLOT_SPRING_1 = "motion/flip-technique\tpairs-with\tBuildUI AnimatedTabs 的单一 layoutId 气泡就是库内自动做的 FLIP——手写四步在 flip-technique,库版省掉量测样板。\tBuildUI AnimatedTabs' single layoutId pill is FLIP performed automatically inside the library — the hand-written four steps live in flip-technique, the library version skips the boilerplate.\t";
const P_MOTION_SLOT_SPRING_2 = "motion/handoff-curves\tpairs-with\t槽位间连续点击的中断续接(当前值+当前速度续跑)在 handoff-curves 展开成完整时序范式——两条目互链的「弹簧手感」专条。\tSlot-to-slot retargeting that continues from current position+velocity is expanded into a full timing pattern in handoff-curves — the two entries cross-link as spring-feel companions.\t";
const P_MOTION_SHAKE_DECAY_1 = "motion/motion-spring\trequires\t速度注入版抖动把初速度灌进欠阻尼弹簧——先懂 Motion 弹簧的 velocity 语义(缺省取当前值速度),再看抖动怎么搭。\tThe velocity-injected shake pours an initial velocity into an underdamped spring — understand Motion's velocity semantics (defaults to current value velocity) first.\t";
const P_MOTION_SHAKE_DECAY_2 = "motion/spring-integrator\tpairs-with\t衰减公式 λ=ζω₀、包络半衰期 ln2/λ 与 Motion spring.ts 的 exponentialDecay 逐字对应——数学推导全在 spring-integrator 可验算。\tThe decay formulas λ=ζω₀ and half-life ln2/λ correspond verbatim to Motion spring.ts's exponentialDecay — the full derivation is checkable in spring-integrator.\t";
const P_MOTION_SCROLL_OVERFLOW_1 = "motion/scroll-snap\tpairs-with\t「容器永远同时挂 overscroll-behavior: contain」是两条目共享的同一条纪律——snap 管停靠,overscroll 管链式滚动边界。\t'Always pair the container with overscroll-behavior: contain' is one discipline shared by both entries — snap owns docking, overscroll owns the scroll-chain boundary.\t";
const P_MOTION_SCROLL_OVERFLOW_2 = "motion/overlay-entrance\tpairs-with\t同一个弹层的两半工程:overlay-entrance 管入场编排与焦点交接,本条目管内层滚动链治理(overscroll-behavior + 锁背景)。\tTwo halves of the same dialog: overlay-entrance owns entrance choreography and focus hand-off, this entry owns inner scroll-chain containment (overscroll-behavior + background lock).\t";
const P_MOTION_M3_DURATION_TOKENS_1 = "motion/easing-pairs\tpairs-with\t同一张官方选型表的两半:这里管四档 16 枚时长令牌,easing-pairs 管「过场类型→曲线+时长」的六组配对。\tTwo halves of one official selection table: the four-tier 16 duration tokens here, the six easing×duration pairings per transition type in easing-pairs.\t";
const P_MOTION_M3_DURATION_TOKENS_2 = "motion/progress-motion\tpairs-with\t完成态淡入的 200ms + Standard 就是 short4 官方档——进度条形态切换的每一段时长都能回表对档。\tThe completion fade's 200ms + Standard is the official short4 tier — every phase of the progress timeline maps back to a token tier.\t";
const P_MOTION_EASING_PAIRS_1 = "motion/choreography\tpairs-with\t交错入场的 250ms std-decel / 退场 200ms std-accel 直接出自这张官方配对表——choreography 是它的编排应用现场。\tThe staggered entrance 250ms std-decel and exit 200ms std-accel come straight from this official pairing table — choreography is where it's applied to orchestration.\t";
const P_MOTION_EASING_PAIRS_2 = "motion/view-transitions\tpairs-with\t配对表在 SPA 路由上的 API 落地:整页过场的时长曲线覆写到 ::view-transition-* 伪元素——条目原文明示去 view-transitions。\tWhere the pairing table lands as an API for SPA routes: page-level durations and curves overwrite the ::view-transition-* pseudo-elements — this entry points to view-transitions.\t";
const P_MOTION_CHOREOGRAPHY_1 = "motion/page-transitions\tpairs-with\t「方向即空间模型」的完整模式表在 page-transitions:通知自顶部、抽屉自侧缘、sheet 自底部的 M3 官方归纳与本条目同源。\tThe full pattern table behind 'direction is the spatial model' lives in page-transitions: notifications from top, drawers from the side, sheets from the bottom — same M3 source.\t";
const P_MOTION_CHOREOGRAPHY_2 = "motion/kinetic-typography\tpairs-with\t逐字标题接力共享同一套交错数学:总铺开时间 = stagger×(字符数−1)+rise,标题越长 stagger 越要小——kinetic-typography 给出完整账。\tPer-character headline reveals share the same stagger math: total spread = stagger×(chars−1)+rise, so longer titles need smaller staggers — kinetic-typography does the accounting.\t";
const P_MOTION_PARALLAX_1 = "motion/scroll-driven-animations\trequires\t视差就是 scroll() 时间轴上的分层速率差——先懂 animation-timeline 与 animation-range 基础,分层乘数才读得懂。\tParallax is layered speed ratios on a scroll() timeline — understand animation-timeline and animation-range basics before the per-layer multipliers make sense.\t";
const P_MOTION_PARALLAX_2 = "motion/page-transitions\tpairs-with\tiOS 前进/后退的层级视差(背景慢于前景)是两条目共享的官方例证——滚动侧与转场侧各讲半边。\tiOS forward/back transitions using parallax (background slower than foreground) are the official example both entries share — scroll side and transition side each tell half.\t";
const P_MOTION_HAPTICS_WEB_1 = "motion/press-feedback\tpairs-with\t触觉脉冲必须有同步的视觉回声:按压态的色彩/透明度反馈就是那个回声——haptics 条目原文互指 press-feedback。\tA haptic pulse needs a synchronized visual echo: the press state's color/opacity feedback is that echo — the haptics entry points to press-feedback itself.\t";
const P_MOTION_HAPTICS_WEB_2 = "motion/toast-spring\tpairs-with\tHIG 的 Notification 三件套(success/warning/error)就是为操作成败设计的脉冲,与 toast 的结果反馈同步触发——两条目共享这个场景。\tHIG's Notification trio (success/warning/error) are pulse sequences designed for operation outcomes, fired alongside toasts — the shared scene of both entries.\t";
const P_MOTION_PAGE_TRANSITIONS_1 = "motion/m3-duration-tokens\tpairs-with\t六种转场模式的时长都回 M3 官方档:container 500ms、进入 decel 400ms、退出 accel 200ms——选完模式回表取令牌。\tAll six transition patterns resolve to M3's official tiers: container 500ms, entrance decel 400ms, exit accel 200ms — pick the pattern, then look the token up.\t";
const P_MOTION_PAGE_TRANSITIONS_2 = "motion/easing-pairs\tpairs-with\t模式只定语义,时长与曲线由官方配对表定:forward 的进入 decel 400 / 退出 accel 200 就是配对表两端的直用。\tPatterns decide semantics; the official pairing table decides duration and curve — forward's decel 400 in / accel 200 out is used straight from that table's ends.\t";
const P_MOTION_PAGE_TRANSITIONS_3 = "motion/skeleton-loading\tpairs-with\tskeleton 是六模式之一的两段式:骨架脉动(不确定进度)→内容快速淡入——实现细节与 NN/g 阈值在 skeleton-loading 专条。\tSkeleton is one of the six patterns and it's two-phased: skeleton pulse (indeterminate) → quick content fade-in — details and NN/g thresholds live in skeleton-loading.\t";
const P_MOTION_FLIP_TECHNIQUE_1 = "motion/handoff-curves\tcontrasts\tFLIP 明示边界:重排补间归它,连续拖拽跟手不归它——那是直接操纵+弹簧的领域(handoff-curves)。\tFLIP states its own boundary: reorder tweening is its domain, continuous drag-follow is not — that belongs to direct manipulation plus springs (handoff-curves).\t";
const P_MOTION_FLIP_TECHNIQUE_2 = "motion/smooth-craft\tpairs-with\t「昂贵的事情只做一次、只动 transform」的性能底线在本条目与 smooth-craft 之间互相引用——FLIP 是它的一次性重排特例。\t'Do expensive things once, animate only transform' is the performance floor cross-cited between this entry and smooth-craft — FLIP is its one-shot reorder special case.\t";
const P_MOTION_MAGNETIC_HOVER_1 = "motion/handoff-curves\textends\tlerp 回位是「先快后慢」的指数逼近;想要真弹簧的速度接力回弹,handoff-curves 是自然升级。\tlerp return is exponential ease-out; for true spring return with velocity hand-off, handoff-curves is the natural upgrade.\t";
const P_MOTION_MAGNETIC_HOVER_2 = "motion/press-feedback\tpairs-with\t磁吸管「预告」、按压反馈管「确认」:同一颗按钮的两层触感,HIG 高频交互告诫两边都引。\tMagnetic pull previews, press feedback confirms: two layers of feel on one button, both citing HIG's warning on high-frequency interactions.\t";
const P_MOTION_KINETIC_TYPOGRAPHY_1 = "type/variable-fonts\trequires\t轴动画的前提是轴体系:wght/wdth 注册轴范围与 @font-face 区间声明在 variable-fonts 是基础条目——本条目原文如此分工。\tAxis animation presupposes the axis system: registered wght/wdth ranges and @font-face interval declarations are the foundation entry (variable-fonts) — this entry says so itself.\t";
const P_MOTION_KINETIC_TYPOGRAPHY_2 = "motion/page-transitions\tpairs-with\t标题逐字接力可以嵌进容器转场:本条目原文明示与 page-transitions 的 container transform 衔接。\tCharacter-by-character headline reveals can nest inside container transitions: this entry itself names the connection to page-transitions.\t";
const P_MOTION_PROGRESS_MOTION_1 = "principles/goal-gradient\tpairs-with\t「越接近目标动力越强」的完整效应与伦理边界(人为进度必须诚实)在 goal-gradient 条目——本条目把它用在百分比收尾段。\tThe full goal-gradient effect and its ethical boundary (artificial progress must stay honest) live in the goal-gradient entry — this entry applies it to the percent phase's finish.\t";
const P_MOTION_PROGRESS_MOTION_2 = "motion/choreography\tpairs-with\t「用形态切换消化等待」的同一个 Google 搜索案例(调研 04§2.2)在两条目各讲一半:这里讲进度并入转场,choreography 讲滑入即编排。\tThe same Google Search case (research 04§2.2) of digesting wait into motion appears in both entries: here as progress merged into the transition, in choreography as slide-in-as-orchestration.\t";
const P_MOTION_HANDOFF_CURVES_1 = "motion/damping-craft\trequires\t「抄弹簧先算 ζ」:速度灌进低阻尼弹簧(ζ<0.4)会失控过冲——先在 damping-craft 过 ζ 手感分档,再决定释放弹簧参数。\t'Compute ζ before copying spring numbers': injecting velocity into a low-damping spring (ζ<0.4) overshoots wildly — go through damping-craft's ζ bands before picking release parameters.\t";
const P_MOTION_HANDOFF_CURVES_2 = "motion/motion-spring\tpairs-with\t释放段就是一颗 physics 弹簧:「打断瞬间速度不归零」的继承语义与 Motion 文档同源——弹簧参数语义在 motion-spring。\tThe release segment is a physics spring: the 'velocity not zeroed on interrupt' inheritance semantics come from the same Motion docs — parameter semantics live in motion-spring.\t";
const P_MOTION_SPRING_INTEGRATOR_1 = "motion/slot-spring\textends\t积分器每帧从 (xₙ, vₙ) 继续迭代,这正是「可打断物理动画」的工程含义——slot-spring 是它的槽位工程化现场(条目结尾姊妹清单明示)。\tThe integrator continues each frame from (xₙ, vₙ) — exactly what 'interruptible physics animation' means in engineering; slot-spring is its slot-based engineering landing (named in this entry's sister list).\t";
const P_MOTION_SPRING_INTEGRATOR_2 = "motion/motion-spring\tpairs-with\t同一方程的两个身份:这里解数学(k=100/c=10/m=1 即 Motion 默认弹簧的解析对拍),motion-spring 是把它做成 API 的库版。\tOne equation, two identities: the math here (k=100/c=10/m=1 is Motion's default spring, analytics cross-checked) and the library API version in motion-spring.\t";
const P_MOTION_EASING_MATH_1 = "motion/spring-integrator\tpairs-with\t动画数学的两半在此会师:easing-math 管贝塞尔反解与 linear() 采样,spring-integrator 管弹簧数值积分——条目结尾互称「另一半数学」。\tThe two halves of animation math meet here: bezier solving and linear() sampling in easing-math, spring numerical integration in spring-integrator — each calls the other 'the other half'.\t";
const P_MOTION_EASING_MATH_2 = "motion/handoff-curves\tpairs-with\t曲线求值数学如何落到设计层:进出曲线对(handoff)的 C¹ 连续交接就是本条目牛顿迭代/段插值在生产里的用法。\tHow curve-evaluation math lands at the design layer: handoff's C¹-continuous drag-to-spring junction is Newton iteration and segment interpolation in production.\t";
const P_MOTION_SCROLL_SNAP_1 = "motion/inertia-gesture\tcontrasts\t做「一滑一停」先二选一:原生 scroll-snap 零 JS 接管停靠,还是 JS inertia+modifyTarget 自算物理——两条目互指对方补另一半。\tFor 'flick-and-stop', choose first: native scroll-snap takes over docking with zero JS, or JS inertia+modifyTarget computes the physics — each entry points to the other for its half.\t";
const P_MOTION_SCROLL_SNAP_2 = "layout/position-sticky\tpairs-with\t吸顶导航与吸附滚动的配合件:scroll-padding 给 sticky 头部留位,否则停靠内容被遮——两条目在锚点定位场景互为搭子。\tSticky headers and snap scrolling are fittings for each other: scroll-padding reserves room for the sticky header, or docked content hides behind it — the anchor scene both entries serve.\t";
const P_COLOR_OKLCH_WORKFLOW_1 = "color/wcag-contrast\trequires\t固定 L 选色的全部承诺(AA 4.5:1 / AAA 7:1、4.499 不四舍五入)都是 WCAG 阈值语言——先懂四道闸,再谈「L≥87% 恒达标」。\tEvery promise of fixed-L picking (AA 4.5:1 / AAA 7:1, 4.499 doesn't round) is WCAG threshold language — learn the four gates before 'L≥87% always passes'.\t";
const P_COLOR_OKLCH_WORKFLOW_2 = "color/p3-wide-gamut\tpairs-with\t同一套取色工作流的宽色域延伸:sRGB 兜底 + @supports + @media (color-gamut: p3) 三件套在本条目引出,p3 条目给完整守卫与色域体积数据。\tThe wide-gamut extension of the same picking workflow: the sRGB fallback + @supports + @media (color-gamut: p3) trio introduced here is fully specified with gamut-volume data in the P3 entry.\t";
const P_COLOR_OKLCH_WORKFLOW_3 = "color/gradient-interpolation\tpairs-with\t工作流的渐变章:插值空间显式声明 in oklab 避开 sRGB 长距脏灰带(Tailwind v4 默认即 OKLAB)——完整语法与 hue 策略在 gradient-interpolation。\tThe gradient chapter of the workflow: declare the interpolation space (in oklab) to dodge sRGB's long-distance gray band (Tailwind v4's default) — full syntax and hue strategies in gradient-interpolation.\t";
const P_COLOR_OKLCH_SPACE_1 = "color/oklch-workflow\tpairs-with\t姊妹条目分工明确:本条讲空间本身(L/C/H 分量语义与踩坑),固定 L 只调 C/H 的选色工作流与对比度工程在 oklch-workflow。\tSister entries with a clean split: the space itself (L/C/H semantics and pitfalls) here; the fixed-L picking workflow and contrast engineering in oklch-workflow.\t";
const P_COLOR_OKLCH_SPACE_2 = "color/oklch-conversion\trequires\tL/C/H 三个数字从哪来:γ 解码→LMS→立方根→OKLab 的五段转换在 oklch-conversion 逐步可核——懂来历才敢用分量。\tWhere L/C/H come from: the five-stage γ-decode→LMS→cube-root→OKLab conversion, checkable step by step in oklch-conversion — know the origin before trusting the components.\t";
const P_COLOR_OKLCH_SPACE_3 = "color/gradient-interpolation\tpairs-with\t「同 C/H、L 等步等亮」的空间直接决定渐变质量:显式声明 in oklch 后长距色相过渡不再出灰带——两条目共享同一 CSS Color 4 §13 依据。\tA space where equal-L steps look equal-bright directly determines gradient quality: with in oklch declared, long hue travels lose the gray band — both entries rest on CSS Color 4 §13.\t";
const P_COLOR_HCT_TONAL_PALETTE_1 = "color/oklch-space\tcontrasts\t两套感知均匀刻度易混:HCT 的 tone 是 CIE L*(0–100),oklch 的 L 是 Oklab 亮度(0–1),数值互不相通、换体系整列重算——本条目原文对照。\tTwo perceptually uniform scales that get confused: HCT tone is CIE L* (0–100), oklch L is Oklab lightness (0–1); the numbers don't transfer — this entry makes the comparison.\t";
const P_COLOR_HCT_TONAL_PALETTE_2 = "color/m3-tone-surfaces\tpairs-with\ttone 体系从调色板到界面:这里生成 13 档一列,m3-tone-surfaces 把五档表面角色从同一 HCT 机制上取档。\tThe tone system from palette to interface: this entry generates 13-step columns; m3-tone-surfaces assigns the five surface roles from the same HCT mechanism.\t";
const P_COLOR_M3_DYNAMIC_COLOR_1 = "color/hct-tonal-palette\tpairs-with\t动态取色流水线的上一环:source color→五板 13 档由 tonal palette 生成,本条目负责「档→角色」的映射与亮暗取值——两条目是姊妹件。\tThe upstream stage of dynamic color: source color → five 13-step palettes come from the tonal palette; this entry maps tones to roles and light/dark values — sister entries.\t";
const P_COLOR_M3_DYNAMIC_COLOR_2 = "color/m3-tone-surfaces\textends\t角色色生成读完,surface container 五档是消费侧最常见的一族角色——层级靠 tone 档位而非海拔,两条目连读成体系。\tAfter generating color roles, the surface-container five are the most-consumed role family — hierarchy by tone tier rather than elevation; read together they form the system.\t";
const P_COLOR_M3_DYNAMIC_COLOR_3 = "color/semantic-token-layers\tpairs-with\t「语义 token 而非具体值」的移动端同构:Android 官方表述与 Primer 三层架构在两条目互证——组件永远只引用角色名。\tThe mobile twin of 'semantic tokens, not values': Android's official wording and Primer's three-layer architecture corroborate each other across the two entries — components reference role names only.\t";
const P_COLOR_RADIX_COLOR_SCALE_1 = "color/hct-tonal-palette\tcontrasts\t步位体系与 tone 体系常被混为一谈:Radix 12 步是语义槽位(每步一个用途),Material tone 是连续标尺(角色从标尺取值)——本条目并排讲清差别。\tStep scales and tone scales get conflated: Radix's 12 steps are semantic slots (one use each), Material tones are a continuous ruler roles draw from — this entry lays the difference side by side.\t";
const P_COLOR_RADIX_COLOR_SCALE_2 = "color/wcag-contrast\tpairs-with\t步 11/12 的对比保证是 APCA Lc60/90 而非 WCAG 比值——两套指标的分工与不可互冒充,wcag-contrast 条目专段讲。\tSteps 11/12 guarantee APCA Lc60/90, not WCAG ratios — the division of labor between the two metrics (and why they can't impersonate each other) has its own section in wcag-contrast.\t";
const P_COLOR_RADIX_COLOR_SCALE_3 = "color/semantic-token-layers\tpairs-with\t12 步映射进 CSS 变量后组件按语义槽位引用、换 hue 只改绑定——与三层 token 架构是同一引用纪律的两个粒度。\tOnce the 12 steps map to CSS variables, components reference semantic slots and hue swaps only rebind variables — the same reference discipline as the three-layer token architecture.\t";
const P_COLOR_LIGHT_DARK_1 = "color/wcag-contrast\trequires\t换品牌色必须两侧分别复核:亮侧 #6750A4 白字 6.44:1 过 AA、暗侧 #D0BCFF 配 #381E72 达 7.7:1 AAA——四项阈值的用法在 wcag-contrast。\tSwap the brand color and both sides re-verify separately: light #6750A4 at 6.44:1 with white (AA), dark #D0BCFF with #381E72 at 7.7:1 (AAA) — the four thresholds are applied in wcag-contrast.\t";
const P_COLOR_LIGHT_DARK_2 = "color/theme-transition\tpairs-with\tlight-dark() 管双态取值,theme-transition 管切换的视觉表演:同一篇官方教学(web.dev)把两者叠成「零 CSS 改动的换肤」。\tlight-dark() owns the two-state value; theme-transition owns the switching show: the same official lesson (web.dev) stacks them into theme switching with zero CSS changes.\t";
const P_COLOR_RULE_60_30_10_1 = "color/color-psychology-ui\tpairs-with\t强调色的「焦点/行动号召」职责与 Spotify 例证在两条目同源(调研 06§9):这里定预算,那边讲情绪叙事的边界。\tThe accent's 'focus/call-to-action' duty and the Spotify example share one source (research 06§9): the budget here, the mood-narrative boundaries there.\t";
const P_COLOR_RULE_60_30_10_2 = "color/semantic-token-layers\tpairs-with\t三个角色落进主题层的姿势:组件只引用角色变量、占比与色值集中在映射表——正是三层 token 架构的角色层实践。\tHow the three roles land in theming: components reference role variables only, ratios and values live in the mapping table — role-layer practice of the three-layer token architecture.\t";
const P_COLOR_WCAG_CONTRAST_1 = "principles/contrast-ratio-formula\trequires\t检查器的每一步(γ 解码→加权求和→比值)都有独立推导条目:先懂公式来历,四道阈值才判得明白。\tEvery step of the checker (γ decode → weighted sum → ratio) has its own derivation entry: understand the formula's origin and the four thresholds judge clearly.\t";
const P_COLOR_WCAG_CONTRAST_2 = "color/hct-tonal-palette\tpairs-with\ttone 档位与对比度的换算桥:tone 即 CIE L*,tone 80 对 tone 20 ≈7.7:1(AAA)——库内 ratioOfTones 正按相对亮度实现。\tThe conversion bridge between tone tiers and contrast: tone is CIE L*, tone 80 vs tone 20 ≈7.7:1 (AAA) — the library's ratioOfTones is implemented exactly on relative luminance.\t";
const P_COLOR_GRADIENT_INTERPOLATION_1 = "color/wcag-contrast\tpairs-with\t渐变上叠字先对账:插值空间的选择会移动中段最差点,最亮/最暗两端各跑一遍对比度——条目原文明示这条纪律。\tText over gradients must reconcile first: the interpolation space moves the worst midpoint, so both brightest and darkest ends run through contrast — the entry states this discipline itself.\t";
const P_COLOR_GRADIENT_INTERPOLATION_2 = "color/color-functions\tpairs-with\t中点色 color-mix(in oklab…) 与渐变共用同一套插值空间语法:空间选型指引(感知均匀→oklab、避免变灰→oklch)在 color-functions 成表。\tMidpoint color-mix(in oklab…) and gradients share one interpolation-space syntax: the space-selection guide (perceptual→oklab, anti-gray→oklch) is tabulated in color-functions.\t";
const P_COLOR_P3_WIDE_GAMUT_1 = "color/oklch-space\tpairs-with\t同一个 C 上限的两面:oklch 条目讲「C≈0.37 溢出 sRGB,建议手写 P3 覆盖」,本条目给完整三件套守卫与降 chroma 钳制演示。\tTwo faces of the same chroma ceiling: oklch-space explains C≈0.37 overflowing sRGB and suggests manual P3 overrides; this entry supplies the full three-guard pattern and a chroma-clamping demo.\t";
const P_COLOR_P3_WIDE_GAMUT_2 = "color/brand-color-system\tpairs-with\t同一警示的两处落点:高 C 中高 L 段越 sRGB 域后浏览器直接裁剪、色相肉眼偏移——派生管线的验证行与广色域守卫互为前提。\tOne warning, two landing sites: once high-chroma mid-high-L colors leave sRGB the browser clips and the hue visibly shifts — the derivation pipeline's audit rows and the wide-gamut guards presuppose each other.\t";
const P_COLOR_SEMANTIC_TOKEN_LAYERS_1 = "color/multi-theme-tokens\textends\t三层纪律读完,multi-theme-tokens 是它的完整管线版:换肤=重挂一张 primitive 表,主题数与组件数解耦(Primer 9 套主题实证)。\tAfter the three-layer discipline, multi-theme-tokens is its full pipeline: re-theming = swapping one primitive table, theme count decoupled from components (Primer's 9 themes as proof).\t";
const P_COLOR_SEMANTIC_TOKEN_LAYERS_2 = "color/dark-mode-patterns\tpairs-with\t「暗色是另一张按角色重挑的表,不是反转」的结构性证明:同一套组件 CSS 换映射表即换主题——GitHub dark/dark-dimmed 两套表是两条目共享的实证。\tThe structural proof that dark mode is a re-picked role table, not an inversion: one component CSS, swapped mapping tables — GitHub's dark/dark-dimmed pair is the evidence both entries share.\t";
const P_COLOR_M3_TONE_SURFACES_1 = "color/dark-mode-patterns\tpairs-with\t深色层级的方向律(提亮=前进、阴影降权重)在本条目与 dark-mode-patterns 之间同源(调研 06§13/14)——五档表面是它的档位落点。\tThe dark-hierarchy direction rule (brighter = forward, shadows demoted) is shared between this entry and dark-mode-patterns (research 06§13/14) — the five surface tiers are where it lands.\t";
const P_COLOR_M3_TONE_SURFACES_2 = "color/wcag-contrast\trequires\t彩色表面(chroma 调高)上线前逐档过闸:正文 4.5:1、状态边 3:1 的判定纪律在 wcag-contrast——本条目参数面板直接引用。\tBefore shipping tinted surfaces (raised chroma), every tier passes the gates: the 4.5:1 body-text and 3:1 border disciplines are defined in wcag-contrast — this entry's panel applies them directly.\t";
const P_COLOR_COLOR_PSYCHOLOGY_UI_1 = "color/wcag-contrast\trequires\t情绪叙事不得冒充工程结论:文字色由对比度决定、不由情绪偏好决定——黑/白字比值实时重算的硬约束先在 wcag-contrast 学起。\tMood narrative must not impersonate engineering: text color is decided by contrast, not mood preference — the hard constraint of live black/white ratio recomputation starts in wcag-contrast.\t";
const P_COLOR_COLOR_PSYCHOLOGY_UI_2 = "styles/neo-brutalism\tpairs-with\t高饱和「响亮」配色的吸睛策略与可访问性警示(浅色+微妙阴影对低视力用户是噩梦,调研 11§6)——本条目案例引用的风格本体在 neo-brutalism。\tThe loud-high-saturation attention strategy and its accessibility warning (pale colors + subtle shadows are rough for low vision, research 11§6) — the style itself cited in this entry's cases lives in neo-brutalism.\t";
const inlineCuratedRelations: Record<string, CuratedRelation[]> = expandCurated({
/* ── b32-relations-a · styles 全部 20 条(verify-entries.mjs 清单顺序)── */
  "styles/glassmorphism": [P_STYLES_GLASSMORPHISM_1, P_STYLES_GLASSMORPHISM_2, P_STYLES_GLASSMORPHISM_3],
  "styles/neumorphism": [P_STYLES_NEUMORPHISM_1, P_STYLES_NEUMORPHISM_2],
  "styles/claymorphism": [P_STYLES_CLAYMORPHISM_1, P_STYLES_CLAYMORPHISM_2],
  "styles/neo-brutalism": [P_STYLES_NEO_BRUTALISM_1, P_STYLES_NEO_BRUTALISM_2],
  "styles/minimalism": [P_STYLES_MINIMALISM_1, P_STYLES_MINIMALISM_2],
  "styles/cyberpunk": [P_STYLES_CYBERPUNK_1, P_STYLES_CYBERPUNK_2],
  "styles/bento-grid": [P_STYLES_BENTO_GRID_1, P_STYLES_BENTO_GRID_2],
  "styles/flat-design": [P_STYLES_FLAT_DESIGN_1, P_STYLES_FLAT_DESIGN_2],
  "styles/skeuomorphism": [P_STYLES_SKEUOMORPHISM_1, P_STYLES_SKEUOMORPHISM_2],
  "styles/memphis-design": [P_STYLES_MEMPHIS_DESIGN_1, P_STYLES_MEMPHIS_DESIGN_2],
  "styles/swiss-international": [P_STYLES_SWISS_INTERNATIONAL_1, P_STYLES_SWISS_INTERNATIONAL_2],
  "styles/editorial-magazine": [P_STYLES_EDITORIAL_MAGAZINE_1, P_STYLES_EDITORIAL_MAGAZINE_2],
  "styles/frutiger-aero": [P_STYLES_FRUTIGER_AERO_1, P_STYLES_FRUTIGER_AERO_2],
  "styles/y2k-retro-futurism": [P_STYLES_Y2K_RETRO_FUTURISM_1, P_STYLES_Y2K_RETRO_FUTURISM_2],
  "styles/holographic-chrome": [P_STYLES_HOLOGRAPHIC_CHROME_1, P_STYLES_HOLOGRAPHIC_CHROME_2],
  "styles/maximalism": [P_STYLES_MAXIMALISM_1, P_STYLES_MAXIMALISM_2],
  "styles/classic-brutalism": [P_STYLES_CLASSIC_BRUTALISM_1, P_STYLES_CLASSIC_BRUTALISM_2],
  "styles/spatial-ui": [P_STYLES_SPATIAL_UI_1, P_STYLES_SPATIAL_UI_2, P_STYLES_SPATIAL_UI_3],
  "styles/soft-glow-design": [P_STYLES_SOFT_GLOW_DESIGN_1, P_STYLES_SOFT_GLOW_DESIGN_2],
  "styles/gel-candy-design": [P_STYLES_GEL_CANDY_DESIGN_1, P_STYLES_GEL_CANDY_DESIGN_2],
/* ── b32-relations-a · materials 前 14 条(verify-entries.mjs 清单顺序)── */
  "materials/backdrop-filter": [P_MATERIALS_BACKDROP_FILTER_1, P_MATERIALS_BACKDROP_FILTER_2],
  "materials/filter-functions": [P_MATERIALS_FILTER_FUNCTIONS_1, P_MATERIALS_FILTER_FUNCTIONS_2],
  "materials/liquid-glass": [P_MATERIALS_LIQUID_GLASS_1, P_MATERIALS_LIQUID_GLASS_2, P_MATERIALS_LIQUID_GLASS_3],
  "materials/swiftui-materials": [P_MATERIALS_SWIFTUI_MATERIALS_1, P_MATERIALS_SWIFTUI_MATERIALS_2],
  "materials/fluent-acrylic": [P_MATERIALS_FLUENT_ACRYLIC_1, P_MATERIALS_FLUENT_ACRYLIC_2],
  "materials/fluent-mica": [P_MATERIALS_FLUENT_MICA_1, P_MATERIALS_FLUENT_MICA_2],
  "materials/m3-state-layers": [P_MATERIALS_M3_STATE_LAYERS_1, P_MATERIALS_M3_STATE_LAYERS_2, P_MATERIALS_M3_STATE_LAYERS_3],
  "materials/aurora-gradient": [P_MATERIALS_AURORA_GRADIENT_1, P_MATERIALS_AURORA_GRADIENT_2],
  "materials/grain-gradient": [P_MATERIALS_GRAIN_GRADIENT_1, P_MATERIALS_GRAIN_GRADIENT_2],
  "materials/blend-modes": [P_MATERIALS_BLEND_MODES_1, P_MATERIALS_BLEND_MODES_2],
  "materials/theme-shadow": [P_MATERIALS_THEME_SHADOW_1, P_MATERIALS_THEME_SHADOW_2],
  "materials/glass-effect-api": [P_MATERIALS_GLASS_EFFECT_API_1, P_MATERIALS_GLASS_EFFECT_API_2],
  "materials/contact-shadows": [P_MATERIALS_CONTACT_SHADOWS_1, P_MATERIALS_CONTACT_SHADOWS_2],
  "materials/specular-highlight": [P_MATERIALS_SPECULAR_HIGHLIGHT_1, P_MATERIALS_SPECULAR_HIGHLIGHT_2],
/* ── b33-relations-b · motion 全部 33 条 + color 前 13 条(verify-entries.mjs 清单序)──
   * 依据:各条目 zh.mdx 内容互引 + 19 号调研(out/design-study/19-knowledge-graph.md)
   * §4.1 判定句式;pairs-with / contrasts 边同批内只存单向,同一无序条目对不重复建边。
   * 逐条依据明细见 out/mapping/b33-relations-b.json。 */
  "motion/motion-spring": [P_MOTION_MOTION_SPRING_1, P_MOTION_MOTION_SPRING_2, P_MOTION_MOTION_SPRING_3],
  "motion/cubic-bezier": [P_MOTION_CUBIC_BEZIER_1, P_MOTION_CUBIC_BEZIER_2],
  "motion/swiftui-spring": [P_MOTION_SWIFTUI_SPRING_1, P_MOTION_SWIFTUI_SPRING_2, P_MOTION_SWIFTUI_SPRING_3],
  "motion/m3-spring-tokens": [P_MOTION_M3_SPRING_TOKENS_1, P_MOTION_M3_SPRING_TOKENS_2, P_MOTION_M3_SPRING_TOKENS_3],
  "motion/scroll-driven-animations": [P_MOTION_SCROLL_DRIVEN_ANIMATIONS_1, P_MOTION_SCROLL_DRIVEN_ANIMATIONS_2],
  "motion/view-transitions": [P_MOTION_VIEW_TRANSITIONS_1, P_MOTION_VIEW_TRANSITIONS_2, P_MOTION_VIEW_TRANSITIONS_3],
  "motion/count-up": [P_MOTION_COUNT_UP_1, P_MOTION_COUNT_UP_2],
  "motion/inertia-gesture": [P_MOTION_INERTIA_GESTURE_1, P_MOTION_INERTIA_GESTURE_2],
  "motion/skeleton-loading": [P_MOTION_SKELETON_LOADING_1, P_MOTION_SKELETON_LOADING_2],
  "motion/stagger-orchestration": [P_MOTION_STAGGER_ORCHESTRATION_1, P_MOTION_STAGGER_ORCHESTRATION_2, P_MOTION_STAGGER_ORCHESTRATION_3],
  "motion/linear-easing": [P_MOTION_LINEAR_EASING_1, P_MOTION_LINEAR_EASING_2, P_MOTION_LINEAR_EASING_3],
  "motion/press-feedback": [P_MOTION_PRESS_FEEDBACK_1, P_MOTION_PRESS_FEEDBACK_2],
  "motion/toast-spring": [P_MOTION_TOAST_SPRING_1, P_MOTION_TOAST_SPRING_2, P_MOTION_TOAST_SPRING_3],
  "motion/overlay-entrance": [P_MOTION_OVERLAY_ENTRANCE_1, P_MOTION_OVERLAY_ENTRANCE_2],
  "motion/damping-craft": [P_MOTION_DAMPING_CRAFT_1, P_MOTION_DAMPING_CRAFT_2, P_MOTION_DAMPING_CRAFT_3],
  "motion/smooth-craft": [P_MOTION_SMOOTH_CRAFT_1, P_MOTION_SMOOTH_CRAFT_2, P_MOTION_SMOOTH_CRAFT_3],
  "motion/slot-spring": [P_MOTION_SLOT_SPRING_1, P_MOTION_SLOT_SPRING_2],
  "motion/shake-decay": [P_MOTION_SHAKE_DECAY_1, P_MOTION_SHAKE_DECAY_2],
  "motion/scroll-overflow": [P_MOTION_SCROLL_OVERFLOW_1, P_MOTION_SCROLL_OVERFLOW_2],
  "motion/m3-duration-tokens": [P_MOTION_M3_DURATION_TOKENS_1, P_MOTION_M3_DURATION_TOKENS_2],
  "motion/easing-pairs": [P_MOTION_EASING_PAIRS_1, P_MOTION_EASING_PAIRS_2],
  "motion/choreography": [P_MOTION_CHOREOGRAPHY_1, P_MOTION_CHOREOGRAPHY_2],
  "motion/parallax": [P_MOTION_PARALLAX_1, P_MOTION_PARALLAX_2],
  "motion/haptics-web": [P_MOTION_HAPTICS_WEB_1, P_MOTION_HAPTICS_WEB_2],
  "motion/page-transitions": [P_MOTION_PAGE_TRANSITIONS_1, P_MOTION_PAGE_TRANSITIONS_2, P_MOTION_PAGE_TRANSITIONS_3],
  "motion/flip-technique": [P_MOTION_FLIP_TECHNIQUE_1, P_MOTION_FLIP_TECHNIQUE_2],
  "motion/magnetic-hover": [P_MOTION_MAGNETIC_HOVER_1, P_MOTION_MAGNETIC_HOVER_2],
  "motion/kinetic-typography": [P_MOTION_KINETIC_TYPOGRAPHY_1, P_MOTION_KINETIC_TYPOGRAPHY_2],
  "motion/progress-motion": [P_MOTION_PROGRESS_MOTION_1, P_MOTION_PROGRESS_MOTION_2],
  "motion/handoff-curves": [P_MOTION_HANDOFF_CURVES_1, P_MOTION_HANDOFF_CURVES_2],
  "motion/spring-integrator": [P_MOTION_SPRING_INTEGRATOR_1, P_MOTION_SPRING_INTEGRATOR_2],
  "motion/easing-math": [P_MOTION_EASING_MATH_1, P_MOTION_EASING_MATH_2],
  "motion/scroll-snap": [P_MOTION_SCROLL_SNAP_1, P_MOTION_SCROLL_SNAP_2],
/* ── b33-relations-b · color 前 13 条(verify-entries.mjs color 清单序)── */
  "color/oklch-workflow": [P_COLOR_OKLCH_WORKFLOW_1, P_COLOR_OKLCH_WORKFLOW_2, P_COLOR_OKLCH_WORKFLOW_3],
  "color/oklch-space": [P_COLOR_OKLCH_SPACE_1, P_COLOR_OKLCH_SPACE_2, P_COLOR_OKLCH_SPACE_3],
  "color/hct-tonal-palette": [P_COLOR_HCT_TONAL_PALETTE_1, P_COLOR_HCT_TONAL_PALETTE_2],
  "color/m3-dynamic-color": [P_COLOR_M3_DYNAMIC_COLOR_1, P_COLOR_M3_DYNAMIC_COLOR_2, P_COLOR_M3_DYNAMIC_COLOR_3],
  "color/radix-color-scale": [P_COLOR_RADIX_COLOR_SCALE_1, P_COLOR_RADIX_COLOR_SCALE_2, P_COLOR_RADIX_COLOR_SCALE_3],
  "color/light-dark": [P_COLOR_LIGHT_DARK_1, P_COLOR_LIGHT_DARK_2],
  "color/rule-60-30-10": [P_COLOR_RULE_60_30_10_1, P_COLOR_RULE_60_30_10_2],
  "color/wcag-contrast": [P_COLOR_WCAG_CONTRAST_1, P_COLOR_WCAG_CONTRAST_2],
  "color/gradient-interpolation": [P_COLOR_GRADIENT_INTERPOLATION_1, P_COLOR_GRADIENT_INTERPOLATION_2],
  "color/p3-wide-gamut": [P_COLOR_P3_WIDE_GAMUT_1, P_COLOR_P3_WIDE_GAMUT_2],
  "color/semantic-token-layers": [P_COLOR_SEMANTIC_TOKEN_LAYERS_1, P_COLOR_SEMANTIC_TOKEN_LAYERS_2],
  "color/m3-tone-surfaces": [P_COLOR_M3_TONE_SURFACES_1, P_COLOR_M3_TONE_SURFACES_2],
  "color/color-psychology-ui": [P_COLOR_COLOR_PSYCHOLOGY_UI_1, P_COLOR_COLOR_PSYCHOLOGY_UI_2],
});

/**
 * 精选关系来源清单(分文件 + 内联;assertCuratedEvidence 按此逐来源核对,
 * 报错写明 part 文件 / from / to / 引文原文):
 *  · 内联在首(enforceEvidence=false,既有 178 条豁免);
 *  · 六个 part 追加在后(enforceEvidence=true,新增精选必须带 evidence)。
 * 合并进 curatedRelations 时逐条目 key 拼接数组 —— 内联与 part 可共存于同一
 * 条目,互不覆盖;同一来源内保持书写顺序(graph 页关系清单与推荐面板同序)。
 */
export const curatedRelationSources: CuratedRelationSource[] = [
  { file: "src/data/relations.ts(既有内联)", enforceEvidence: false, relations: inlineCuratedRelations },
  { file: "src/data/relations.parts/part-layout.ts", enforceEvidence: true, relations: partLayout },
  { file: "src/data/relations.parts/part-components.ts", enforceEvidence: true, relations: partComponents },
  { file: "src/data/relations.parts/part-dataviz-icons.ts", enforceEvidence: true, relations: partDatavizIcons },
  { file: "src/data/relations.parts/part-principles-ai.ts", enforceEvidence: true, relations: partPrinciplesAi },
  { file: "src/data/relations.parts/part-materials-color.ts", enforceEvidence: true, relations: partMaterialsColor },
  { file: "src/data/relations.parts/part-theme-liquid.ts", enforceEvidence: true, relations: partThemeLiquid },
  { file: "src/data/relations.parts/part-demo-kit.ts", enforceEvidence: true, relations: partDemoKit },
  { file: "src/data/relations.parts/part-slider-a.ts", enforceEvidence: true, relations: partSliderA },
  { file: "src/data/relations.parts/part-slider-b.ts", enforceEvidence: true, relations: partSliderB },
  { file: "src/data/relations.parts/part-slider-c.ts", enforceEvidence: true, relations: partSliderC },
  { file: "src/data/relations.parts/part-nav-a.ts", enforceEvidence: true, relations: partNavA },
  { file: "src/data/relations.parts/part-nav-b.ts", enforceEvidence: true, relations: partNavB },
  { file: "src/data/relations.parts/part-nav-c.ts", enforceEvidence: true, relations: partNavC },
  { file: "src/data/relations.parts/part-v14.ts", enforceEvidence: true, relations: partV14 },
  { file: "src/data/relations.parts/part-refresh.ts", enforceEvidence: true, relations: partRefresh },
  { file: "src/data/relations.parts/part-foundation.ts", enforceEvidence: true, relations: partFoundation },
];

/** 合并后的精选注册表(守卫 / 推荐面板 / 图谱边共用;构建期一次性拼接) */
export const curatedRelations: Record<string, CuratedRelation[]> = (() => {
  const merged: Record<string, CuratedRelation[]> = {};
  for (const { relations } of curatedRelationSources) {
    for (const [from, rels] of Object.entries(relations)) {
      merged[from] = [...(merged[from] ?? []), ...rels];
    }
  }
  return merged;
})();

/* ── 推荐项形态(条目页「下一步学什么」面板与 /graph/ 关系清单共用) ── */

export type RecommendationType = "path" | "recipe" | "entry";

/**
 * 推荐来源层(条目页面板 li 的 data-next-source 值;scripts/check-relations.mjs
 * 以同一名单为合法域):curated = 本条目精选 / path-next = 路径下一站 /
 * reverse = 精选关系反向推导 / path = 路径归属 / recipe = 配方归属。
 */
export type NextSource = "curated" | "path-next" | "reverse" | "path" | "recipe";


export interface Recommendation {
  type: RecommendationType;
  /** 推荐来源层(data-next-source;取数顺序 curated → path-next → reverse → path → recipe) */
  source: NextSource;
  /** 目标页站内地址(经 withBase,随 locale 取 zh/en 路由) */
  href: string;
  titleZh: string;
  titleEn: string;
  reasonZh: string;
  reasonEn: string;
}

/* ── 构建期守卫(仿 assertPathsValid / assertRecipesValid) ── */

/**
 * 精选关系守卫:slug 必须真实存在于条目注册表;kind 必须落在 4 枚举内;
 * 每条目 requires ≤2、其余合计 ≤5(19 号调研 §4.1 数量纪律)。
 * 由 /graph/ 页面在构建期调用(与 paths.astro 调 assertPathsValid 同法)。
 */
export function assertRelationsValid(metas: { slug: string }[]): void {
  for (const [from, rels] of Object.entries(curatedRelations)) {
    if (!metas.some((m) => m.slug === from)) {
      throw new Error(`relations.ts: 精选关系来源条目 "${from}" 不存在于 src/content/entries`);
    }
    let requires = 0;
    let others = 0;
    for (const r of rels) {
      if (!RELATION_KINDS.includes(r.kind)) {
        throw new Error(`relations.ts: 条目 "${from}" 的精选关系 kind "${r.kind}" 不在四枚举内`);
      }
      if (!metas.some((m) => m.slug === r.slug)) {
        throw new Error(`relations.ts: 条目 "${from}" 的精选关系目标 "${r.slug}" 不存在于 src/content/entries`);
      }
      if (r.slug === from) {
        throw new Error(`relations.ts: 条目 "${from}" 的精选关系指向自身`);
      }
      if (r.kind === "requires") requires += 1;
      else others += 1;
    }
    if (requires > 2 || others > 5) {
      throw new Error(`relations.ts: 条目 "${from}" 的精选关系超数量纪律(requires ≤2、其余 ≤5)`);
    }
  }
}

/** 空白归一:连续空白折叠为单空格并去首尾(evidence 逐字匹配前的唯一放宽) */
const normalizeWhitespace = (s: string): string => s.replace(/\s+/g, " ").trim();

const readEntryText = (entriesRoot: string, slug: string, file: string): string | null => {
  try {
    return readFileSync(join(entriesRoot, slug, file), "utf8");
  } catch {
    return null;
  }
}

/**
 * evidence 守卫(构建期,/graph/ 页面与 assertRelationsValid 同点调用):
 *  · 带 evidence 的关系(任何来源,含内联)逐字核对 —— 引文必须出现在目标条目
 *    src/content/entries/{to}/zh.mdx 或 schema.json 正文里(空白归一后子串匹配),
 *    不命中即抛错:报错写明来源文件 / from / to / 引文原文;
 *  · evidence 超 60 字符同样抛错(part 填写纪律);
 *  · 分文件来源(enforceEvidence=true)的关系缺 evidence 直接抛错 ——
 *    新增精选关系必须带 evidence;既有内联 178 条(无 evidence)豁免。
 * @param entriesRoot 条目根目录(缺省 = <cwd>/src/content/entries;astro build
 *                    恒以仓库根为 cwd)
 */
export function assertCuratedEvidence(entriesRoot: string = join(process.cwd(), "src", "content", "entries")): void {
  for (const { file, enforceEvidence, relations } of curatedRelationSources) {
    for (const [from, rels] of Object.entries(relations)) {
      for (const r of rels) {
        const where = `[${file}] 精选关系 from "${from}" → to "${r.slug}"`;
        if (!r.evidence) {
          if (enforceEvidence) {
            throw new Error(`relations evidence 守卫:${where} 缺少 evidence(新增精选关系必须带目标条目正文逐字引文)`);
          }
          continue;
        }
        if (r.evidence.length > 60) {
          throw new Error(
            `relations evidence 守卫:${where} 的 evidence 超 60 字符(实测 ${r.evidence.length})`,
          );
        }
        const zh = readEntryText(entriesRoot, r.slug, "zh.mdx");
        const schema = readEntryText(entriesRoot, r.slug, "schema.json");
        if (zh === null || schema === null) {
          throw new Error(`relations evidence 守卫:${where} 的目标条目文件(zh.mdx / schema.json)读取失败`);
        }
        const quote = normalizeWhitespace(r.evidence);
        if (!normalizeWhitespace(zh).includes(quote) && !normalizeWhitespace(schema).includes(quote)) {
          throw new Error(
            `relations evidence 守卫:${where} 的 evidence 引文「${r.evidence}」未逐字命中目标条目 zh.mdx 或 schema.json 正文(空白归一子串匹配)`,
          );
        }
      }
    }
  }
}

/* ── 自动推导 + 合并(构建期;同进程缓存一次) ── */

/**
 * 推导缓存的轻量形态:只存来源层 / 目标 id 与文案,href 在 getRecommendations 里按
 * locale 现生成(entryUrl/pathUrl/recipeUrl 同源),不做字符串改写。
 */
interface RawRec {
  type: RecommendationType;
  /** 推荐来源层(面板 li 的 data-next-source 同值) */
  source: NextSource;
  /** type="entry" → 条目 id;type="path" → 路径 id;type="recipe" → 配方 id */
  targetId: string;
  titleZh: string;
  titleEn: string;
  reasonZh: string;
  reasonEn: string;
}

/** 推荐槽:按来源层分桶(合并时按「精选 → 下一站 → 反向 → 归属」顺序取用) */
interface SlugRelations {
  curated: RawRec[];
  pathNext: RawRec[];
  reverse: RawRec[];
  path: RawRec[];
  recipe: RawRec[];
}

/** 展示名:zh 优先中文名(nameZh 缺省回退 name),en 恒英文名(displayName 同法) */
const metaNameZh = (m: EntryMeta): string => m.nameZh ?? m.name;

/**
 * 反向推导的关系翻转(19 号调研 §4.1 判定句式的对称侧):
 * pairs-with / contrasts 对称保留;A 延伸 B ⇒ B 得「先修」A;A 先修 B ⇒ B 得「延伸」A。
 */
const REVERSE_KIND: Record<RelationKind, RelationKind> = {
  requires: "extends",
  extends: "requires",
  "pairs-with": "pairs-with",
  contrasts: "contrasts",
};

/**
 * 构建推荐推导表(精选 + 路径下一站 + 反向推导 + 路径/配方归属)。
 * 纯构建期计算,同进程缓存一次;数据源 = listEntryMetas + 三份注册表,
 * 同一份注册表 → 同一批推荐(可复现;推荐不足 3 条如实留空,不凑数)。
 */
async function buildRelationsIndex(): Promise<Map<string, SlugRelations>> {
  const metas = await listEntryMetas();
  const index = new Map<string, SlugRelations>();
  for (const m of metas) {
    index.set(m.slug, { curated: [], pathNext: [], reverse: [], path: [], recipe: [] });
  }

  /* 层 0:人工精选(优先级最高;注册顺序即推荐顺序) */
  for (const [from, rels] of Object.entries(curatedRelations)) {
    const slot = index.get(from);
    if (!slot) continue;
    for (const r of rels) {
      const target = metas.find((m) => m.slug === r.slug);
      if (!target || target.slug === from) continue;
      slot.curated.push({
        type: "entry",
        source: "curated",
        targetId: r.slug,
        titleZh: metaNameZh(target),
        titleEn: target.name,
        reasonZh: `${RELATION_KIND_LABELS[r.kind].zh}:${r.why.zh}`,
        reasonEn: `${RELATION_KIND_LABELS[r.kind].en}: ${r.why.en}`,
      });
    }
  }

  /* 层 1:路径下一站 —— 条目是某已发布路径第 N 步 → 推荐第 N+1 步(条目或配方),
     理由 = 该步现成 whyNow(双语),前缀「路径「X」的下一站:」点明出处 */
  for (const p of PATHS) {
    if (!isPublishedPath(p)) continue;
    for (let i = 0; i < p.steps.length - 1; i += 1) {
      const cur = p.steps[i]!;
      if (cur.kind !== "entry") continue; // 推荐面板只存在于条目页
      const slot = index.get(`${cur.category}/${cur.slug}`);
      if (!slot) continue;
      const next = p.steps[i + 1]!;
      const nextIsEntry = next.kind === "entry";
      const targetId = nextIsEntry ? `${next.category}/${next.slug}` : next.slug;
      const nextMeta = nextIsEntry ? metas.find((m) => m.slug === targetId) : undefined;
      const nextRecipe = nextIsEntry ? undefined : RECIPES.find((x) => x.id === targetId);
      if (nextIsEntry ? !nextMeta : !nextRecipe) continue;
      slot.pathNext.push({
        type: nextIsEntry ? "entry" : "recipe",
        source: "path-next",
        targetId,
        titleZh: nextIsEntry ? metaNameZh(nextMeta!) : nextRecipe!.nameZh,
        titleEn: nextIsEntry ? nextMeta!.name : nextRecipe!.name,
        reasonZh: `路径「${p.nameZh}」的下一站:${next.whyNow.zh}`,
        reasonEn: `Next stop on the "${p.name}" path: ${next.whyNow.en}`,
      });
    }
  }

  /* 层 2:反向推导 —— 每条精选关系 A→B 给 B 一条关于 A 的推荐:
     理由点明出处条目 A 并逐字引用 A 页精选的原句(出处可对账) */
  for (const [from, rels] of Object.entries(curatedRelations)) {
    const fromMeta = metas.find((m) => m.slug === from);
    if (!fromMeta) continue;
    const fromNameZh = metaNameZh(fromMeta);
    for (const r of rels) {
      const slot = index.get(r.slug);
      if (!slot || r.slug === from) continue;
      const kind = REVERSE_KIND[r.kind];
      slot.reverse.push({
        type: "entry",
        source: "reverse",
        targetId: from,
        titleZh: fromNameZh,
        titleEn: fromMeta.name,
        reasonZh: `反向自「${fromNameZh}」的精选:${RELATION_KIND_LABELS[kind].zh}关系,原句「${r.why.zh}」`,
        reasonEn: `Reverse from "${fromMeta.name}" curated: ${RELATION_KIND_LABELS[kind].en} relation, quoting "${r.why.en}"`,
      });
    }
  }

  /* 层 3a:路径归属(steps → 属于路径 X 第 N 步;注册顺序即优先顺序) */
  for (const p of PATHS) {
    if (!isPublishedPath(p)) continue;
    let stepNo = 0;
    for (const s of p.steps) {
      stepNo += 1;
      if (s.kind !== "entry") continue;
      const slug = `${s.category}/${s.slug}`;
      const slot = index.get(slug);
      if (!slot) continue;
      slot.path.push({
        type: "path",
        source: "path",
        targetId: p.id,
        titleZh: p.nameZh,
        titleEn: p.name,
        reasonZh: `属于路径「${p.nameZh}」第 ${stepNo} 步`,
        reasonEn: `Step ${stepNo} of the "${p.name}" path`,
      });
    }
  }

  /* 层 3b:配方归属(combines → 用于配方 X;注册顺序即优先顺序) */
  for (const r of RECIPES) {
    if (!isPublishedRecipe(r)) continue;
    for (const c of r.combines) {
      const slug = `${c.category}/${c.slug}`;
      const slot = index.get(slug);
      if (!slot) continue;
      slot.recipe.push({
        type: "recipe",
        source: "recipe",
        targetId: r.id,
        titleZh: r.nameZh,
        titleEn: r.name,
        reasonZh: `用于配方「${r.nameZh}」的组合条目`,
        reasonEn: `Combined in the "${r.name}" recipe`,
      });
    }
  }

  return index;
}

let relationsIndexPromise: Promise<Map<string, SlugRelations>> | null = null;

function getRelationsIndex(): Promise<Map<string, SlugRelations>> {
  relationsIndexPromise ??= buildRelationsIndex();
  return relationsIndexPromise;
}

/**
 * 推荐合并(条目页「下一步学什么」面板数据源):
 * 本条目精选(≤2)> 路径下一站 > 反向推导 > 路径归属 > 配方归属,
 * 按目标去重后取前 3 条(19 号调研 §4.2 规则 4:条数 ≤3,NN/g 渐进披露);
 * 不足 3 条如实输出,不凑数(「同分类相邻」填充层已删,稀疏条目由
 * scripts/check-relations.mjs 的 --gaps 跟踪)。
 *
 * @param slug   条目 id("category/slug")
 * @param locale 目标语言(推荐 href 的双语路由;缺省 zh)
 */
export async function getRecommendations(slug: string, locale: Locale = "zh"): Promise<Recommendation[]> {
  const index = await getRelationsIndex();
  const slot = index.get(slug);
  if (!slot) return [];
  const seen = new Set<string>();
  const out: Recommendation[] = [];
  const ordered: RawRec[] = [
    ...slot.curated.slice(0, 2),
    ...slot.pathNext,
    ...slot.reverse,
    ...slot.path,
    ...slot.recipe,
  ];
  for (const raw of ordered) {
    if (seen.has(`${raw.type}:${raw.targetId}`)) continue;
    seen.add(`${raw.type}:${raw.targetId}`);
    out.push({
      type: raw.type,
      source: raw.source,
      href:
        raw.type === "path"
          ? pathUrl(locale, raw.targetId)
          : raw.type === "recipe"
            ? recipeUrl(locale, raw.targetId)
            : entryUrl(locale, raw.targetId),
      titleZh: raw.titleZh,
      titleEn: raw.titleEn,
      reasonZh: raw.reasonZh,
      reasonEn: raw.reasonEn,
    });
    if (out.length >= 3) break;
  }
  return out;
}

/* ── /graph/ 知识图谱:节点与关系(构建期确定性数据) ── */

/** 图节点:224 条目(十分类簇)+ 资源外节点(配方/路径注册表) */
export type GraphNodeKind = "entry" | "recipe" | "path";

export interface GraphNode {
  /** 稳定 id:条目 = "category/slug";配方 = "recipe:<id>";路径 = "path:<id>" */
  id: string;
  kind: GraphNodeKind;
  /** 簇 id:条目 = 所属分类;资源外节点 = "resources" */
  cluster: CategoryId | "resources";
  titleZh: string;
  titleEn: string;
  /** 悬停 title 的副行(分类名 / 配方 / 路径) */
  subZh: string;
  subEn: string;
  hrefZh: string;
  hrefEn: string;
}

/** 图关系边:配方 combines + 路径步骤 + 精选关系(高置信子集 = 全部通过守卫的边) */
export interface GraphEdge {
  source: string;
  target: string;
  /** 边类型:配方组合 / 路径步骤 / 精选四枚举 */
  kind: "recipe" | "path" | RelationKind;
  /** kind="path" 时的步骤序号(1 起;页尾关系清单用) */
  step?: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

/**
 * 图数据构建:224 条目节点 + 8 配方 + 6 路径的「资源外节点」;
 * 边 = 配方 combines(recipe→条目)+ 路径步骤(path→条目/配方)+
 * 精选关系(条目↔条目;内联 + relations.parts 合并后的全量边)。
 * 构建可复现:同一注册表 → 同一图。
 */
export async function buildGraphData(): Promise<GraphData> {
  const metas = await listEntryMetas();
  const nodes: GraphNode[] = metas.map((m) => {
    const catId = m.slug.split("/")[0] as CategoryId;
    const cat = CATEGORIES.find((c) => c.id === catId)!;
    return {
      id: m.slug,
      kind: "entry",
      cluster: catId,
      titleZh: metaNameZh(m),
      titleEn: m.name,
      subZh: cat.zh,
      subEn: cat.en,
      hrefZh: entryUrl("zh", m.slug),
      hrefEn: entryUrl("en", m.slug),
    };
  });
  const known = new Set(nodes.map((n) => n.id));
  const edges: GraphEdge[] = [];

  for (const r of RECIPES) {
    if (!isPublishedRecipe(r)) continue;
    const rid = `recipe:${r.id}`;
    known.add(rid);
    nodes.push({
      id: rid,
      kind: "recipe",
      cluster: "resources",
      titleZh: r.nameZh,
      titleEn: r.name,
      subZh: "设计配方",
      subEn: "Design recipe",
      hrefZh: recipeUrl("zh", r.id),
      hrefEn: recipeUrl("en", r.id),
    });
    for (const c of r.combines) {
      const slug = `${c.category}/${c.slug}`;
      if (!known.has(slug)) continue;
      edges.push({ source: rid, target: slug, kind: "recipe" });
    }
  }

  for (const p of PATHS) {
    if (!isPublishedPath(p)) continue;
    const pid = `path:${p.id}`;
    known.add(pid);
    nodes.push({
      id: pid,
      kind: "path",
      cluster: "resources",
      titleZh: p.nameZh,
      titleEn: p.name,
      subZh: "学习路径",
      subEn: "Learning path",
      hrefZh: pathUrl("zh", p.id),
      hrefEn: pathUrl("en", p.id),
    });
    let stepNo = 0;
    for (const s of p.steps) {
      stepNo += 1;
      const target = s.kind === "entry" ? `${s.category}/${s.slug}` : `recipe:${s.slug}`;
      if (!known.has(target)) continue;
      edges.push({ source: pid, target, kind: "path", step: stepNo });
    }
  }

  /* 精选关系边(条目↔条目;19 号调研 §4.1:边仅存单向,页尾清单按类型分组) */
  for (const [from, rels] of Object.entries(curatedRelations)) {
    for (const r of rels) {
      if (!known.has(from) || !known.has(r.slug) || from === r.slug) continue;
      edges.push({ source: from, target: r.slug, kind: r.kind });
    }
  }

  return { nodes, edges };
}

/* ── /graph/ 知识图谱:确定性布局(构建期一次算定,纯函数可复现) ── */

export interface GraphLayoutNode extends GraphNode {
  x: number;
  y: number;
  /** 节点圆半径 */
  r: number;
  /** 不可见命中圆半径(gv-04:≤ 局部节点间距 / 2,放大触控热区而不与相邻节点重叠) */
  hr: number;
}

/** 簇框几何(簇名/计数文案由页面按 locale 用 CATEGORIES 渲染) */
export interface GraphClusterBox {
  id: CategoryId;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 资源外节点带几何(标注文案由页面按 locale 渲染) */
export interface GraphBandBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GraphLayout {
  width: number;
  height: number;
  nodes: GraphLayoutNode[];
  clusters: GraphClusterBox[];
  resourcesBand: GraphBandBox;
  /** 有向边几何(source→target 直线;target 端截短至节点圆外 NODE_R+1) */
  edges: { kind: GraphEdge["kind"]; x1: number; y1: number; x2: number; y2: number }[];
}

/** 布局常量(全部确定性;19 号调研 §3.3 公式的落点) */
const NODE_R = 7;
/** 条目网格节点命中圆半径(gv-04:GRID_PITCH 26 → r12 不重叠;spec §7 触控门禁) */
const NODE_HIT_R = 12;
/** 带行节点命中圆半径(gv-04:EXT_PITCH 118 → r20 不重叠) */
const BAND_HIT_R = 20;
const GRID_PITCH = 26;
const RING_GAP = 8;
const CLUSTER_LABEL_H = 30;
const CLUSTER_MIN_W = 132;
const COL_GAP = 30;
const ROW_GAP = 34;
const PAD = 16;
const BAND_GAP = 56;
const EXT_PITCH = 118;
const EXT_ROW_H = 44;
const EXT_BAND_LABEL_H = 26;

interface CellSize {
  w: number;
  h: number;
}

/**
 * 布局公式(19 号调研 §3.3-2):
 *  · n ≤ 8:单环,R_in = r / sin(π/n),起始 -90°(12 点钟读序);
 *  · 8 < n ≤ 15:双环(内环 ⌈n/3⌉,其余外环);
 *  · n > 15:网格(列数 = ⌈√(n×16/9)⌉,16:9 版心)。
 * 簇心按 4 列排布(CATEGORIES 注册顺序;行高 = 行内最大簇高,列宽 = 列内最大簇宽);
 * 资源外节点带在簇区之下两行(配方行 + 路径行,各自在带内独立居中;带画布不小于
 * 带所需宽 + 两侧 PAD,见 ③ gv-01)。
 * 同一份注册表 → 同一张图(构建可复现、运行时 0 JS 计算、无动画 = RM 天然安全)。
 */
export function layoutGraph(data: GraphData): GraphLayout {
  const entries = data.nodes.filter((n) => n.kind === "entry");
  const recipes = data.nodes.filter((n) => n.kind === "recipe");
  const paths = data.nodes.filter((n) => n.kind === "path");

  const nodes: GraphLayoutNode[] = [];
  const cells = new Map<CategoryId, CellSize>();

  /* ① 簇内排布(局部坐标,原点 = 簇内容中心;② 统一平移到位) */
  for (const cat of CATEGORIES) {
    const list = entries.filter((n) => n.cluster === cat.id);
    const n = list.length;
    if (n === 0) continue;
    let w: number;
    let h: number;
    if (n <= 8) {
      const rin = NODE_R / Math.sin(Math.PI / n);
      list.forEach((node, k) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * k) / n;
        // 环上相邻节点弦距恒 = 2·NODE_R,命中圆只能取 NODE_R(再大即重叠)
        nodes.push({ ...node, r: NODE_R, hr: NODE_R, x: rin * Math.cos(angle), y: rin * Math.sin(angle) });
      });
      w = rin * 2 + NODE_R * 2;
      h = rin * 2 + NODE_R * 2;
    } else if (n <= 15) {
      const innerCount = Math.ceil(n / 3);
      const outerCount = n - innerCount;
      const rin = NODE_R / Math.sin(Math.PI / innerCount);
      const rout = rin + NODE_R * 2 + RING_GAP;
      list.forEach((node, k) => {
        const ring = k < innerCount ? rin : rout;
        const j = k < innerCount ? k : k - innerCount;
        const total = k < innerCount ? innerCount : outerCount;
        const angle = -Math.PI / 2 + (2 * Math.PI * j) / total;
        nodes.push({ ...node, r: NODE_R, hr: NODE_R, x: ring * Math.cos(angle), y: ring * Math.sin(angle) });
      });
      w = rout * 2 + NODE_R * 2;
      h = rout * 2 + NODE_R * 2;
    } else {
      const cols = Math.ceil(Math.sqrt((n * 16) / 9));
      const rows = Math.ceil(n / cols);
      /* light-01/newpages-1(视觉精修 R5,high):网格分支局部坐标曾从 0 起排,
         而 ② 的平移按「局部坐标中心在 0」处理(originX = x + cell.w/2)——
         点云整体右移 (cols−1)·13、下移 (rows−1)·13,成片溢出簇框右/下缘
         (实测 225 节点 83 个不被任何簇面板包含)。改为与环形分支同一
         「中心在 0」约定:先居中再平移,w/h 公式(极值跨度)不变 */
      list.forEach((node, k) => {
        nodes.push({
          ...node,
          r: NODE_R,
          hr: NODE_HIT_R,
          x: ((k % cols) - (cols - 1) / 2) * GRID_PITCH,
          y: (Math.floor(k / cols) - (rows - 1) / 2) * GRID_PITCH,
        });
      });
      w = (cols - 1) * GRID_PITCH + NODE_R * 2;
      h = (rows - 1) * GRID_PITCH + NODE_R * 2;
    }
    cells.set(cat.id, { w: Math.max(w, CLUSTER_MIN_W), h: h + CLUSTER_LABEL_H });
  }

  /* ② 簇心 4 列排布(行高 = 行内最大簇高;列宽 = 列内最大簇宽;簇框含标注带) */
  const catIds = CATEGORIES.map((c) => c.id).filter((id) => cells.has(id));
  const COLS = 4;
  const rows: CategoryId[][] = [];
  for (let i = 0; i < catIds.length; i += COLS) rows.push(catIds.slice(i, i + COLS));

  const colX: number[] = [];
  const colW: number[] = [];
  let acc = PAD;
  for (let c = 0; c < COLS; c++) {
    let w = 0;
    for (const row of rows) {
      const cell = row[c] ? cells.get(row[c]!) : undefined;
      if (cell) w = Math.max(w, cell.w);
    }
    colW.push(w);
    colX.push(acc);
    acc += w + COL_GAP;
  }
  const contentW = acc - COL_GAP + PAD;

  const clusters: GraphClusterBox[] = [];
  let y = PAD;
  for (const row of rows) {
    const rowH = Math.max(...row.map((id) => cells.get(id)!.h));
    row.forEach((id, c) => {
      const cell = cells.get(id)!;
      const x = colX[c] + (colW[c] - cell.w) / 2;
      clusters.push({ id, x, y, w: cell.w, h: rowH });
      const originX = x + cell.w / 2;
      const originY = y + CLUSTER_LABEL_H + (cell.h - CLUSTER_LABEL_H) / 2;
      for (const node of nodes) {
        if (node.kind === "entry" && node.cluster === id) {
          node.x += originX;
          node.y += originY;
        }
      }
    });
    y += rowH + ROW_GAP;
  }
  const clusterZoneBottom = y - ROW_GAP;

  /* ③ 资源外节点带(配方行 + 路径行;各自在带内居中)。
     gv-01:带先于画布定宽 —— canvasW 取「簇区宽」与「带所需宽 + 两侧 PAD」
     的较大者,杜绝配方/路径多于簇区宽时 band.x 为负、带框两侧与首末节点圆
     越出 viewBox 被裁(8 配方 × 118 = 944 > 簇区 828 的实况即触发); */
  const bandW = Math.max(recipes.length, paths.length) * EXT_PITCH;
  const canvasW = Math.max(contentW, bandW + PAD * 2);
  const band: GraphBandBox = {
    x: (canvasW - bandW) / 2,
    y: clusterZoneBottom + BAND_GAP,
    w: bandW,
    h: EXT_BAND_LABEL_H + EXT_ROW_H * 2 + 10,
  };
  /* 两行各自在 band.w 内独立居中(行短于带时居中于带,不再共用带左原点留死空带) */
  const bandRowX = (rowLen: number) => band.x + (band.w - rowLen * EXT_PITCH) / 2;
  recipes.forEach((node, k) => {
    nodes.push({
      ...node,
      r: NODE_R,
      hr: BAND_HIT_R,
      x: bandRowX(recipes.length) + k * EXT_PITCH + EXT_PITCH / 2,
      y: band.y + EXT_BAND_LABEL_H + EXT_ROW_H / 2,
    });
  });
  paths.forEach((node, k) => {
    nodes.push({
      ...node,
      r: NODE_R,
      hr: BAND_HIT_R,
      x: bandRowX(paths.length) + k * EXT_PITCH + EXT_PITCH / 2,
      y: band.y + EXT_BAND_LABEL_H + EXT_ROW_H * 1.5,
    });
  });

  /* ④ 边几何(source→target 直线;target 端截短 NODE_R + 1 —— 有向边箭头
     (gv-06)落在节点圆外不被遮,无向线也不再隐入节点圆之下;页面侧画在
     节点层之下——SVG 文档序 = 绘制顺序) */
  const pos = new Map(nodes.map((n) => [n.id, { x: n.x, y: n.y }]));
  const edges = data.edges
    .map((e) => {
      const a = pos.get(e.source);
      const b = pos.get(e.target);
      if (!a || !b) return null;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const trim = NODE_R + 1;
      return {
        kind: e.kind,
        x1: a.x,
        y1: a.y,
        x2: b.x - (dx / len) * trim,
        y2: b.y - (dy / len) * trim,
      };
    })
    .filter((e): e is NonNullable<typeof e> => e !== null);

  return {
    width: Math.round(canvasW),
    height: Math.round(band.y + band.h + PAD),
    nodes,
    clusters,
    resourcesBand: band,
    edges,
  };
}
