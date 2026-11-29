/**
 * mulberry32 伪随机数生成器(32 位、种子确定性;零依赖,纯函数)。
 *
 * 出处:社区广泛流传的 mulberry32 实现(bryc 的 PRNG 汇编 gist,
 * https://github.com/bryc/code/blob/master/jshash/PRNGs.md)。选它的理由:
 * 状态只有一个 uint32、实现十余行、质量足够演示级用途(周期 2^32),
 * 且对同一 seed 的输出序列在所有 JS 引擎上逐位一致(仅用 `|0` / `Math.imul` /
 * `>>>0` 三类整数运算,不涉浮点累加的平台差)。
 *
 * 确定性纪律:任何 demo 严禁用 Math.random()——同 seed 重放必须逐帧一致
 * (调研 22§7 R2-1 验收①)。demo-kit 全部随机量只能来自本函数派生的流。
 */

/** 随机流:每次调用返回 [0, 1) 的均匀浮点(与 Math.random() 同口径)。 */
export type Rng = () => number;

/**
 * 由 32 位整数种子创建确定性随机流。
 * seed 会被 `>>> 0` 归一到 uint32(负数/超范围输入安全);
 * 同一 seed 永远得到同一序列,不同 seed 序列不同。
 */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 从一条流里取一个 [min, max) 区间浮点(mulberry32 输出的线性映射,无舍入歧义)。
 * 便于把「第 n 次调用」的语义固定下来,避免 demo 代码里散落 min/max 算术。
 */
export function rangeRng(rng: Rng, min: number, max: number): number {
  return min + rng() * (max - min);
}
