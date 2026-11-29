/**
 * demo-kit:确定性演示基建(调研 22§7 R2-1)统一出口。
 * - mulberry32(seed):种子确定性伪随机(演示随机量的唯一合法来源);
 * - DemoClock / useDemoClock:单例 rAF + 固定步长(1/60s)整数步推进,
 *   play/pause/speed/scrub 全可控,场景写成 f(seed, step) 纯函数即逐帧确定;
 * - DemoControlBar:统一控制条(播放/速度/scrub/seed/录制);
 * - recordCanvasToWebm / canvasRecordingSupport:canvas → webm 录制导出,
 *   不支持的环境经探测降级隐藏按钮。
 *
 * 渐进接入纪律:本目录为纯新增共享件,不触碰任何既有条目的 demo;
 * 既有条目按需逐条迁移(迁移时才改对应 Demo.tsx)。
 */
export { mulberry32, rangeRng, type Rng } from "./random";
export { DemoClock, STEP_MS, MAX_CATCH_UP_STEPS, type DemoClockOptions } from "./clock";
export { useDemoClock, usePrefersReducedMotion, type UseDemoClockApi, type UseDemoClockOptions } from "./useDemoClock";
export {
  canvasRecordingSupport,
  recordCanvasToWebm,
  downloadBlob,
  type WebmSupport,
  type RecordCanvasOptions,
  type RecordedWebm,
} from "./recorder";
export { default as DemoControlBar, type DemoControlBarProps } from "./DemoControlBar";
