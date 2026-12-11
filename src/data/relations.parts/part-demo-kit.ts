import { expandCurated, type CuratedRelation } from "../relations-compact";

/**
 * 精选关系 part · demo-kit(确定性演示基建族)—— 分文件填充层(批次 b36-demo-kit,
 * 调研 22§7 R2-1):relations.ts 的 curatedRelations 在构建期把本文件与其余六个
 * part 合并进注册表,既有内容原位保留、不搬动。本批覆盖 motion/demo-clock
 * (演示时钟吃狗粮条目,共享件 src/lib/demo-kit/)。
 *
 * 面板覆盖设计(与 scripts/check-relations.mjs MAX_SPARSE=0 哨兵对账,同 b35 手法):
 * 精选层在 getRecommendations 里只取前 2 条,故本条目 = 2 条出边(本条目精选)
 * + 1 条入边(scroll-driven-animations 指向它 → 反向推导)= 面板恰 3 条,不稀疏。
 * 边仅存单向:入边来源(scroll-driven-animations)刻意不同于两条出边的目标
 * (spring-integrator / count-up),同一无序对不重复建边;反方向推荐由
 * relations.ts 的 reverse 推导层自动补齐,不手写。
 *
 * 填写纪律(违反任一条会在 astro build 失败 —— assertRelationsValid /
 * assertCuratedEvidence):kind 判定句式;why 双语一句、承诺目标页内容;
 * evidence 必填(≤60 字符、目标条目 zh.mdx/schema.json 逐字引文);requires ≤2、
 * 其余合计 ≤5;不指向自身;不与既有精选重复建边。
 */
/* 元组字段序:target\tkind\twhyZh\twhyEn\tevidence(无 evidence 的段留空;展开与形态见 ../relations-compact.ts) */
export const P_MOTION_DEMO_CLOCK_1 = "motion/spring-integrator\tpairs-with\t同一「离散步进仿真」的两面:积分器把 dt 离散成物理步算弹簧,演示时钟把真实时间离散成 16.67ms 逻辑步算场景——两边对照能看清固定步长的积分语义。\tTwo faces of discrete stepping: the integrator discretizes dt into physical spring steps, the demo clock discretizes real time into 16.67ms logical scene steps — read together they make fixed-step integration semantics click.\t半隐式欧拉与显式欧拉两条轨迹叠在同一坐标系";
export const P_MOTION_DEMO_CLOCK_2 = "motion/count-up\tpairs-with\t同为 rAF 驱动的 JS 型演示:count-up 是「一次播放到终值」的最小时钟原型,演示时钟把它推广成可 scrub、可变速、可重放的完整确定性时钟。\tBoth are rAF-driven JS demos: count-up is the minimal one-shot clock that plays once to a target; the demo clock generalizes it into a scrubbable, variable-speed, replayable deterministic clock.\trAF 按缓动曲线逐帧算值";
export const P_MOTION_SCROLL_DRIVEN_ANIMATIONS_1 = "motion/demo-clock\tpairs-with\t同是「进度换时间」的确定性映射:滚动驱动把滚动进度映射成时间轴,演示时钟把 scrub 位置映射成逻辑步——它的 seed 重放与倒拖落位是逐帧对照的地基。\tBoth map progress to time deterministically: scroll-driven animations map scroll progress onto a timeline, the demo clock maps scrub position onto logical steps — its seed replay and exact reverse-scrub landings are the fixture foundation.\tscrub 到任意步(含倒拖)即时落位";
export const partDemoKit: Record<string, CuratedRelation[]> = expandCurated({
  "motion/demo-clock": [P_MOTION_DEMO_CLOCK_1, P_MOTION_DEMO_CLOCK_2],
/* ── 入边:给新条目供反向推导推荐(进度↔时间的确定性映射语境)──
     来源刻意非 spring-integrator / count-up,避免与上方两条出边构成同一无序对 */
  "motion/scroll-driven-animations": [P_MOTION_SCROLL_DRIVEN_ANIMATIONS_1],
});
