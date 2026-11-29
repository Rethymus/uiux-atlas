/**
 * 确定性演示时钟(DemoClock):单例 requestAnimationFrame + 固定步长推进。
 * 调研 22§7 R2-1 demo-kit 的核心机制(验收①:同 seed + 同 t 两次会话逐帧一致)。
 *
 * ── 为什么是「整数步」而不是「浮点秒」──
 * 真实显示器帧率(60/120/144Hz)与时序抖动不可复现;把演示逻辑的输入收敛为
 * 整数步索引 step ∈ [0, durationSteps],场景状态写成 step 的纯函数
 * (随机量只从 mulberry32(seed) 派生流取),则任何设备、任何时刻 scrub 到
 * 同一 step 都得到逐位相同的画面。时钟引擎只负责把「真实流逝时间 × 速度」
 * 换算成应推进的整数步数——这就是「Fix Your Timestep!」(Glenn Fiedler,
 * Gaffer On Games, https://gafferongames.com/post/fix_your_timestep/)的
 * 固定步长累加器:accumulate 真实 dt,≥ STEP_MS 就前进一步,余数滚入下帧。
 *
 * ── 单例 rAF ──
 * 页面上所有 DemoClock 共享一条 rAF 循环(模块级 Set + 引用计数):第一个
 * 时钟 play() 时启动,最后一个 dispose()/到尾暂停时取消。多个 demo 同屏
 * 不叠多条 rAF;暂停的时钟留在 Set 外,零空转开销。
 *
 * ── 后台标签防螺旋 ──
 * 标签页隐藏时 rAF 停发,返回时 now - last 可达数秒;若全额补步会瞬跳数分钟
 * 演示时间(且长循环打满主线程)。按 Gaffer 的处理:单帧最多补
 * MAX_CATCH_UP_STEPS 步,超出部分直接丢弃(演示是观感件,不是账本)。
 *
 * 零依赖:不引 react、不引 motion;React 接线在 ./useDemoClock。
 */
import { mulberry32, rangeRng, type Rng } from "./random";

export { mulberry32, rangeRng };
export type { Rng };

/** 固定步长:1/60s ≈ 16.6667ms(60Hz 逻辑帧;120/144Hz 屏上同序推进,仅步进密度不同)。 */
export const STEP_MS = 1000 / 60;

/** 单帧最大补步步数(≈83ms);超出即丢弃,防后台返回时的螺旋死亡。 */
export const MAX_CATCH_UP_STEPS = 5;

export interface DemoClockOptions {
  /** scrub 范围上限:step ∈ [0, durationSteps](0 = 首帧;到顶不循环即停)。 */
  durationSteps: number;
  /** 初始速度倍率(默认 1);运行中经 setSpeed 变更。 */
  initialSpeed?: number;
  /** 到顶后是否回到 0 继续(默认 false = 到顶暂停)。 */
  loop?: boolean;
  /** 创建即播放(默认 false;reduced-motion 调用方应保持 false,R2-1 验收:RM 用户全停)。 */
  autoPlay?: boolean;
  /** 每推进一步回调一次(含 scrubTo 的精确落点;暂停中不回调)。 */
  onStep?: (step: number) => void;
  /** playing/speed/loop 状态变化时回调(供 UI 同步)。 */
  onState?: (state: { playing: boolean; speed: number; loop: boolean }) => void;
}

/** 全站单例 rAF:活跃时钟集合 + 一条共享循环(模块私有,不进全局对象)。 */
const activeClocks = new Set<DemoClock>();
let rafHandle = 0;

function ensureLoop(): void {
  if (rafHandle !== 0 || typeof requestAnimationFrame !== "function") return;
  rafHandle = requestAnimationFrame(loopTick);
}

function loopTick(now: number): void {
  // 先续帧再步进:回调里 play()/dispose() 变更集合仍安全(遍历用快照)。
  rafHandle = activeClocks.size > 0 ? requestAnimationFrame(loopTick) : 0;
  for (const clock of Array.from(activeClocks)) {
    clock.tickFrame(now);
  }
}

function retireLoop(): void {
  if (rafHandle !== 0 && activeClocks.size === 0) {
    cancelAnimationFrame(rafHandle);
    rafHandle = 0;
  }
}

export class DemoClock {
  private readonly durationSteps: number;
  private readonly onStep: ((step: number) => void) | undefined;
  private readonly onState: DemoClockOptions["onState"];

  private stepValue = 0;
  private speedValue: number;
  private loopValue: boolean;
  private playingValue = false;

  /** 固定步长累加器(毫秒,真实 dt × speed 的余数池)。 */
  private acc = 0;
  /** 上一 rAF 时间戳;首次帧只记时间不推进(prime 语义,避免 resume 跳变)。 */
  private primed = false;
  private lastNow = 0;
  private disposed = false;

  constructor(options: DemoClockOptions) {
    if (!Number.isFinite(options.durationSteps) || options.durationSteps < 1) {
      throw new RangeError(`DemoClock: durationSteps must be a finite integer >= 1, got ${options.durationSteps}`);
    }
    this.durationSteps = Math.floor(options.durationSteps);
    this.speedValue = clampSpeed(options.initialSpeed ?? 1);
    this.loopValue = options.loop ?? false;
    this.onStep = options.onStep;
    this.onState = options.onState;
    if (options.autoPlay) this.play();
  }

  // ── 只读状态 ──
  get step(): number {
    return this.stepValue;
  }
  get playing(): boolean {
    return this.playingValue;
  }
  get speed(): number {
    return this.speedValue;
  }
  get loop(): boolean {
    return this.loopValue;
  }
  get duration(): number {
    return this.durationSteps;
  }

  // ── 播放控制 ──
  play(): void {
    if (this.disposed || this.playingValue) return;
    this.playingValue = true;
    this.acc = 0;
    this.primed = false; // resume 不吃掉暂停期间流逝的时间
    activeClocks.add(this);
    ensureLoop();
    this.onState?.({ playing: true, speed: this.speedValue, loop: this.loopValue });
  }

  pause(): void {
    if (this.disposed || !this.playingValue) return;
    this.playingValue = false;
    this.acc = 0;
    activeClocks.delete(this);
    retireLoop();
    this.onState?.({ playing: false, speed: this.speedValue, loop: this.loopValue });
  }

  toggle(): void {
    if (this.playingValue) this.pause();
    else this.play();
  }

  /** 速度倍率(> 0,任意精度;控制条只暴露 0.5/1/2,引擎不设档位限制)。 */
  setSpeed(v: number): void {
    if (this.disposed) return;
    const next = clampSpeed(v);
    if (next === this.speedValue) return;
    this.speedValue = next;
    this.onState?.({ playing: this.playingValue, speed: next, loop: this.loopValue });
  }

  setLoop(v: boolean): void {
    if (this.disposed || v === this.loopValue) return;
    this.loopValue = v;
    this.onState?.({ playing: this.playingValue, speed: this.speedValue, loop: v });
  }

  /**
   * scrub 到指定步(整数、clamp 进 [0, durationSteps])。
   * 播放中 scrub = 立即改道(累加器清零,防余数越权);暂停中 scrub = 静态落点。
   * 两种情况都精确发出一次 onStep——场景函数(step 的纯函数)据此重绘逐位相同的画面。
   */
  scrubTo(step: number): void {
    if (this.disposed) return;
    const target = clampInt(step, 0, this.durationSteps);
    if (target === this.stepValue) {
      // 同步:仍发一次 onStep,让「重复 scrub 到当前位」可当作显式重绘指令
      this.onStep?.(this.stepValue);
      return;
    }
    this.stepValue = target;
    this.acc = 0;
    this.onStep?.(this.stepValue);
  }

  /** 回到 0(不改变播放状态)。 */
  restart(): void {
    this.scrubTo(0);
  }

  /** 卸载:摘出单例循环、置 disposed;此后一切调用为空操作。 */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.playingValue = false;
    activeClocks.delete(this);
    retireLoop();
  }

  // ── 单例 rAF 的每帧入口(模块内 loopTick 调用)──
  /** @internal 仅由本模块的 loopTick 调用。 */
  tickFrame(now: number): void {
    if (!this.playingValue || this.disposed) return;
    if (!this.primed) {
      this.primed = true;
      this.lastNow = now;
      return;
    }
    const dt = now - this.lastNow;
    this.lastNow = now;
    if (dt <= 0) return; // 同帧重复回调 / 时钟回拨
    this.acc += dt * this.speedValue;
    const maxAcc = MAX_CATCH_UP_STEPS * STEP_MS;
    if (this.acc > maxAcc) this.acc = maxAcc; // 后台返回:丢多余步,防螺旋
    while (this.acc >= STEP_MS && this.playingValue) {
      this.acc -= STEP_MS;
      this.advanceStep();
    }
  }

  /** 推进一步并在到顶时按 loop/停机语义收敛。 */
  private advanceStep(): void {
    const next = this.stepValue + 1;
    if (next > this.durationSteps) {
      if (this.loopValue) {
        this.stepValue = 0;
      } else {
        this.stepValue = this.durationSteps;
        this.playingValue = false;
        this.acc = 0;
        activeClocks.delete(this);
        retireLoop();
        this.onStep?.(this.stepValue);
        this.onState?.({ playing: false, speed: this.speedValue, loop: this.loopValue });
        return;
      }
    } else {
      this.stepValue = next;
    }
    this.onStep?.(this.stepValue);
  }
}

function clampSpeed(v: number): number {
  if (!Number.isFinite(v) || v <= 0) return 1;
  return v;
}

function clampInt(v: number, min: number, max: number): number {
  const n = Math.floor(Number.isFinite(v) ? v : min);
  return Math.min(max, Math.max(min, n));
}
