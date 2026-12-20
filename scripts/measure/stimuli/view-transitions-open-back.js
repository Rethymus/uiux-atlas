// 触发序列(时钟垫片驱动:setTimeout 全部由台架按 __vnow 泵发,零真实时钟)——与 schema.behavior.timeline
// 是同一张表:300ms 点第一张卡(idle → entering,时长 300ms)→ 1200ms 返回(entered → exiting)。
// 视图过渡本身走文档时间线,由 --pause-anim 的时间线垫片冻结于 0、逐步 scrub、到终点才 finish。
const at = (ms, fn) => setTimeout(fn, ms);
at(300, () => document.querySelector(".vt-card")?.click());
at(1200, () => document.querySelector(".vt-back")?.click());
