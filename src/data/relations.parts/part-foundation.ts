import { expandCurated, type CuratedRelation } from "../relations-compact";

/** V28 地基层关系:间距刻度、断点对照与既有排版 / 令牌 / 布局条目互链(调研 out/design-study/v28-foundation/research.md)。 */
/* 元组字段序:target\tkind\twhyZh\twhyEn\tevidence(逐字出现在目标条目 zh.mdx 或 schema.json;展开与形态见 ../relations-compact.ts) */
export const P_LAYOUT_SPACING_SCALE_1 = "type/baseline-grid\tpairs-with\t横向的刻度与纵向的步长是同一套纪律:间距刻度管 margin、padding、gap 只能取哪几个值,基线网格管这些值如何让文字落回同一条线。\tHorizontal scale and vertical step are one discipline: the spacing scale decides which values margin, padding and gap may take, and the baseline grid makes those values land text back on one line.\t让垂直空间落在固定步长(如 8px,允许 4px 半步)上";
export const P_LAYOUT_SPACING_SCALE_2 = "principles/gestalt-proximity\tpairs-with\t刻度只给出可选的值,选哪一档由邻近原则决定:组内取小档、组间取大档,分组不靠线就成立。\tThe scale only offers values; proximity decides which one: small steps inside a group, large steps between groups, so grouping holds without a divider.\t间距本身就是分组语法";
export const P_LAYOUT_SPACING_SCALE_3 = "type/fluid-spacing\tcontrasts\t刻度是离散的档位,流式间距让档位随视口连续伸缩;两者二选一,不要在同一页面混用。\tA scale is discrete steps; fluid spacing stretches them with the viewport. Pick one per page and do not mix them.\t布局留白随屏宽呼吸而非断点跳变";
export const P_LAYOUT_SPACING_SCALE_4 = "layout/breakpoints\tpairs-with\tCarbon 明确允许在断点处跳一档:刻度定有哪几档,断点定什么时候跳。\tCarbon explicitly allows stepping at a breakpoint: the scale sets the steps, breakpoints set when to step.\t两套体系的断点不能混用";
export const P_LAYOUT_SPACING_SCALE_5 = "color/semantic-token-layers\textends\t刻度是 primitive 层;再往上走一层语义命名,组件就只认角色词,换一张映射表即可换密度。\tThe scale is the primitive layer; add semantic names above it and components only know roles, so one remap changes density.\t组件只认语义名,换一张映射表就得到 9 套主题";
export const P_LAYOUT_BREAKPOINTS_1 = "layout/container-queries\tcontrasts\t断点看视口,容器查询看组件自己的宽度;侧栏开合之后仍然正确的响应属于后者。\tBreakpoints watch the viewport; container queries watch the component's own width. Responsiveness that survives a sidebar toggle belongs to the latter.\t组件按『自己容器的宽度』而非视口响应";
export const P_LAYOUT_BREAKPOINTS_2 = "layout/grid-math\textends\t各档列数选定之后,列宽与槽宽用这一条公式算。\tOnce the columns per class are chosen, this formula gives the column and gutter widths.\t列随容器缩放,槽宽固定不变";
export const P_LAYOUT_BREAKPOINTS_3 = "layout/auto-fit-minmax\tcontrasts\t不想手写断点时的替代路线:让网格按容器宽度自动增减列数。\tThe alternative to hand-written breakpoints: let the grid add and drop columns by container width.\t一行声明替代全部断点";
export const P_LAYOUT_BREAKPOINTS_4 = "layout/holy-grail\textends\t整页骨架在各档之间怎么重排:三档换法只改一串字符串。\tHow a whole-page skeleton re-lays out across classes: three arrangements by changing one string.\t附三档重排(侧栏左/侧栏右/移动单列)";
export const P_FD_GRID_MATH_1 = "layout/breakpoints\textends\t公式里的列数与槽宽从哪来:六家的断点与各档栅格数值在这里逐条对照。\tWhere the formula's column count and gutter come from: six vendors' breakpoints and per-class grid numbers, value by value.\t阈值、档名与各档栅格数值逐条对照";
export const P_FD_GRID_MATH_2 = "layout/spacing-scale\tpairs-with\t公式里的槽宽也该有出处:四家官方间距刻度逐档对照,槽宽从中取值而不是手写。\tThe gutter in the formula needs a source too: four official spacing scales side by side, so the gutter takes a scale value instead of a hand-written number.\t把间距收敛成一套有名有值的刻度";
export const P_FD_WCAG_CHECKLIST_1 = "layout/spacing-scale\tpairs-with\t刻度是上限纪律,WCAG 1.4.12 是下限纪律:令牌不能写 !important,用户放大文本间距时要让得开。\tThe scale is a ceiling discipline and WCAG 1.4.12 is the floor: tokens must not use !important, so enlarged text spacing still wins.\t用户放大行距与字距时间距要能跟着走";
export const partFoundation: Record<string, CuratedRelation[]> = expandCurated({
  "layout/spacing-scale": [
    P_LAYOUT_SPACING_SCALE_1,
    P_LAYOUT_SPACING_SCALE_2,
    P_LAYOUT_SPACING_SCALE_3,
    P_LAYOUT_SPACING_SCALE_4,
    P_LAYOUT_SPACING_SCALE_5,
  ],
  "layout/breakpoints": [
    P_LAYOUT_BREAKPOINTS_1,
    P_LAYOUT_BREAKPOINTS_2,
    P_LAYOUT_BREAKPOINTS_3,
    P_LAYOUT_BREAKPOINTS_4,
  ],
  "layout/grid-math": [P_FD_GRID_MATH_1, P_FD_GRID_MATH_2],
  "principles/wcag-checklist": [P_FD_WCAG_CHECKLIST_1],
});
