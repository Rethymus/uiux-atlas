/**
 * useDemoClock:DemoClock 的 React 接线(零新依赖,仅 react)。
 *
 * - 时钟实例放 ref(useEffect 创建 / 卸载 dispose),不进 state——实例是可变引擎,
 *   state 只镜像 UI 关心的只读快照(step/playing/speed/loop),驱动重渲染;
 * - onStep/onState 经 ref 转发最新回调,避免「回调身份变化 → 重建时钟」的抖动
 *   (重建会丢 step,等于隐式重置,违反 scrub 语义);
 * - durationSteps 是构造期定长的循环周长;运行期变更属未定义行为,消费方
 *   (demo-clock 条目)使用常量周长,hook 不做热更。
 *
 * 用法(与 DemoControlBar 配对,见 motion/demo-clock 条目):
 *   const clock = useDemoClock({ durationSteps: 240, autoPlay: !reduced, loop: true });
 *   // onStep 里用 step 重绘 canvas:场景 = f(seed, step) 纯函数 → 逐帧确定
 */
import { useEffect, useRef, useState } from "react";
import { DemoClock } from "./clock";

export interface UseDemoClockOptions {
  /** 循环周长:step ∈ [0, durationSteps](见 DemoClockOptions.durationSteps)。 */
  durationSteps: number;
  /** 创建即播放(默认 false;reduced-motion 下必须保持 false)。 */
  autoPlay?: boolean;
  /** 到顶循环(默认 false)。 */
  loop?: boolean;
  /** 初始速度倍率(默认 1)。 */
  initialSpeed?: number;
  /** 每步回调(canvas 重绘挂这里;scrubTo 也会精确触发一次)。 */
  onTick?: (step: number) => void;
}

export interface UseDemoClockApi {
  /** 当前步(整数快照;重渲染源)。 */
  readonly step: number;
  readonly playing: boolean;
  readonly speed: number;
  readonly loop: boolean;
  /** 构造期定长的循环周长(scrub range 的 max)。 */
  readonly durationSteps: number;
  play(): void;
  pause(): void;
  toggle(): void;
  setSpeed(v: number): void;
  setLoop(v: boolean): void;
  /** scrub 到指定步(整数,越界自动 clamp)。 */
  scrubTo(step: number): void;
  /** 回到 0(不改播放状态)。 */
  restart(): void;
}

export function useDemoClock(options: UseDemoClockOptions): UseDemoClockApi {
  const { durationSteps, autoPlay = false, loop: initialLoop = false, initialSpeed = 1 } = options;

  // 最新回调经 ref 转发:引擎生命周期与回调身份解耦
  const onTickRef = useRef(options.onTick);
  onTickRef.current = options.onTick;

  // 惰性创建(首轮渲染即可读 step=0 等,不等待 effect)。
  // autoPlay 不进构造器:构造发生在渲染期,构造即 play() 会同步触发 setState
  // (渲染期更新);改在挂载 effect 里启动,保持「渲染零副作用」纪律。
  const clockRef = useRef<DemoClock | null>(null);
  if (clockRef.current === null) {
    clockRef.current = new DemoClock({
      durationSteps,
      loop: initialLoop,
      initialSpeed,
      onStep: (step) => {
        setStep(step); // UI 镜像:step 读数/scrub 位置随引擎推进(播放与 scrub 同一路径)
        onTickRef.current?.(step); // 消费方回调(canvas 重绘挂这里)
      },
      onState: () => syncFromClock(),
    });
  }
  const clock = clockRef.current;

  // UI 镜像 state:onState 里逐字段重算,天然覆盖 play/pause/setSpeed/到顶停机
  const [step, setStep] = useState(clock.step);
  const [playing, setPlaying] = useState(clock.playing);
  const [speed, setSpeed] = useState(clock.speed);
  const [loop, setLoopState] = useState(clock.loop);

  function syncFromClock(): void {
    setPlaying(clock.playing);
    setSpeed(clock.speed);
    setLoopState(clock.loop);
  }

  // onStep 推进时同步 step 镜像(与引擎回调同路径,含 scrub)
  useEffect(() => {
    if (autoPlay) clock.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- autoPlay 仅在挂载时生效,运行中切换请用 clock.play()/pause()
  }, [clock]);

  useEffect(() => {
    const off = clockRef.current;
    return () => {
      off?.dispose();
    };
  }, [clock]);

  return {
    step,
    playing,
    speed,
    loop,
    durationSteps: clock.duration,
    play: () => clock.play(),
    pause: () => clock.pause(),
    toggle: () => clock.toggle(),
    setSpeed: (v) => clock.setSpeed(v),
    setLoop: (v) => {
      setLoopState(v); // UI 镜像立即反馈
      clock.setLoop(v); // 引擎同步(onState 会再对账一次,幂等)
    },
    scrubTo: (target) => {
      clock.scrubTo(target);
      setStep(clock.step); // 同步落点立即反馈(引擎 onStep 也会发一次,幂等)
    },
    restart: () => clock.restart(),
  };
}

/**
 * prefers-reduced-motion 订阅(matchMedia + change 监听;SSR 安全)。
 * demo-kit 自带而不引 motion/react 的 useReducedMotion:让纯 vanilla 消费方
 * 也能拿到同一判定;事件驱动实时响应系统开关切换。
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}
