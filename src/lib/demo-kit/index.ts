/**
 * demo-kit:确定性演示基建(调研 22§7 R2-1)统一出口。
 * - mulberry32(seed):种子确定性伪随机(演示随机量的唯一合法来源);
 * - useDemoClock:单例 rAF + 固定步长(1/60s)整数步推进,
 *   play/pause/speed/scrub 全可控,场景写成 f(seed, step) 纯函数即逐帧确定;
 * - DemoControlBar:统一控制条(播放/速度/scrub/seed/录制)。
 * 消费方走深路径:runtime→../demo-kit/clock、DemoControlBar→./recorder(条目与
 * 门禁的实际引用面,barrel 不再重导出;渐进接入纪律:纯新增共享件,不触碰
 * 任何既有条目的 demo,既有条目按需逐条迁移)。
 */
export { mulberry32, rangeRng, type Rng } from "./random";
export { useDemoClock, usePrefersReducedMotion, type UseDemoClockApi, type UseDemoClockOptions } from "./useDemoClock";
export { default as DemoControlBar, type DemoControlBarProps } from "./DemoControlBar";
