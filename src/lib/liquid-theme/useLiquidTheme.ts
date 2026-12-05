/**
 * useLiquidTheme —— createLiquidReveal / createLiquidSound 的 React 绑定
 *
 * 职责:
 * - 受控主题状态:`theme` 由调用方持有(单一事实来源),本 hook 不私存状态;
 *   `toggle()`/`switchTo()` 计算目标主题并发起液体切换;
 * - 变更回调:`onThemeChange` 与 DOM 应用(applyTheme)一起在 startViewTransition
 *   的 updateCallback 内同步执行——新主题先落 DOM(捕获即新状态),React 状态
 *   随即跟上(动画期间若发生重渲染,受控值与 DOM 一致,不会回闪旧主题);
 * - 可配置动画时长:`duration`(ms);prefers-reduced-motion / 不支持环境由核心
 *   降级为直切(时长视作 0);
 * - 音效:默认挂内置 Web Audio 引擎(设置持久化、音量控制、试听);`sound: false`
 *   可完全不用音效;`sound.adapter` 可接入调用方自己的音效系统(复用已有
 *   AudioContext 与设置)——动画与音效共用实际进度,职责分离;
 * - 主题样式作用域:默认把 `data-fx-theme` 落到 scopeRef 元素上,主题变量只作用于
 *   该子树;调用方可用 applyTheme 完全接管;
 * - 生命周期:卸载时 reveal.destroy() + sound.dispose(),动画帧/临时节点/监听器
 *   全部清理;active 仅在开始/结束时更新(逐帧进度不进 React 渲染路径)。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { createLiquidReveal } from "./reveal";
import { createLiquidSound } from "./sound";
import type {
  LiquidDebugHooks,
  LiquidOrigin,
  LiquidPhase,
  LiquidRegion,
  LiquidReveal,
  LiquidRevealTuning,
  LiquidSoundAdapter,
  LiquidSoundEngine,
  LiquidSoundOptions,
  LiquidThemeName,
} from "./types";

/** 音效配置:false = 不接音效;{ adapter } = 用调用方自己的;缺省 = 内置引擎 */
export interface UseLiquidThemeSoundConfig extends LiquidSoundOptions {
  /** 自定义音效适配(复用已有音效系统/AudioContext 时传入) */
  adapter?: LiquidSoundAdapter;
}

export interface UseLiquidThemeOptions {
  /** 受控当前主题 */
  theme: LiquidThemeName;
  /** 主题变更回调(与新主题落 DOM 同帧同步调用) */
  onThemeChange: (theme: LiquidThemeName) => void;
  /** 自定义 DOM 应用(缺省:scopeRef 元素 set data-fx-theme) */
  applyTheme?: (theme: LiquidThemeName) => void;
  /** 主题集合(方向语义与 toggle 轮转),默认 ["dark", "light"] */
  themes?: readonly LiquidThemeName[];
  /** 动画总时长 ms,默认 1600(RM/不支持时视作 0 直切) */
  duration?: number;
  /** 主题作用域元素(data-fx-theme 落点 + 默认填充区域) */
  scopeRef?: RefObject<HTMLElement | null>;
  /** 液体起点元素(缺省取其中心;通常为切换按钮) */
  originRef?: RefObject<HTMLElement | null>;
  /** 填充区域元素(缺省 = scopeRef 边界,再缺省 = 视口) */
  regionRef?: RefObject<HTMLElement | null>;
  /** 音效配置;undefined = 内置引擎(设置默认关,记忆用户选择) */
  sound?: false | UseLiquidThemeSoundConfig;
  /** 逐帧几何参数(摆幅/液滴/波幅等) */
  tuning?: LiquidRevealTuning;
  /** 二次点击防抖 ms,默认 200 */
  debounceMs?: number;
  /** 业务/调试回调(阶段、进度、结束;门禁断言靠它镜像到可观测记录) */
  hooks?: LiquidDebugHooks;
}

export interface UseLiquidThemeResult {
  /** 受控主题(透传调用方状态) */
  theme: LiquidThemeName;
  /** 是否有切换进行中(仅开始/结束时变化,不随帧刷新) */
  active: boolean;
  /** 切到主题序列里的下一个主题(origin = 液体起点元素,如按钮) */
  toggle(origin?: Element | null): void;
  /** 切到指定主题 */
  switchTo(target: LiquidThemeName, origin?: Element | null): void;
  /** 框架无关核心实例(进阶用法;一般不必直接操作) */
  reveal: LiquidReveal | null;
  /** 内置音效引擎;sound:false 或自定义 adapter 时为 null */
  sound: LiquidSoundEngine | null;
}

export function useLiquidTheme(options: UseLiquidThemeOptions): UseLiquidThemeResult {
  const { theme, themes = (["dark", "light"] as const) } = options;
  // 全部可变配置走 ref:核心实例只创建一次,配置热更新不重建引擎
  const optsRef = useRef(options);
  optsRef.current = options;
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const themesRef = useRef(themes);
  themesRef.current = themes;

  const [active, setActive] = useState(false);
  const revealRef = useRef<LiquidReveal | null>(null);
  const soundRef = useRef<LiquidSoundEngine | null>(null);
  const customAdapter: LiquidSoundAdapter | null =
    options.sound && typeof options.sound === "object" ? options.sound.adapter ?? null : null;

  // 内置音效引擎(懒创建于首次渲染;设置持久化由引擎负责;实例稳定 = 同一 AudioContext)
  const builtinSound = useMemo<LiquidSoundEngine | null>(() => {
    if (options.sound === false || customAdapter) return null;
    if (typeof window === "undefined") return null;
    const cfg = typeof options.sound === "object" ? options.sound : undefined;
    return createLiquidSound(cfg ?? {});
    // 仅以首次配置建实例;音量/开关走引擎 set*,实例必须稳定
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 引擎实例稳定性优先
  }, [customAdapter]);

  useEffect(() => {
    soundRef.current = builtinSound;
    return () => {
      builtinSound?.dispose();
      soundRef.current = null;
    };
  }, [builtinSound]);

  /** 默认 DOM 应用:作用域元素 data-fx-theme(主题变量只作用于该子树) */
  const defaultApply = (t: LiquidThemeName): void => {
    const el = optsRef.current.scopeRef?.current;
    if (el) el.setAttribute("data-fx-theme", t);
  };

  // 核心 reveal 实例(客户端一次性创建;卸载清理;配置经 getter 热读取)
  useEffect(() => {
    const soundEngine = (): LiquidSoundAdapter | null => customAdapter ?? soundRef.current;
    const reveal = createLiquidReveal({
      // 函数值配置用闭包转发(每次调用读最新 optsRef);原始值配置用 getter
      applyTheme: (t) => {
        (optsRef.current.applyTheme ?? defaultApply)(t);
        // 受控状态与 DOM 同帧提交(动画期间发生重渲染时,受控值与 DOM 一致,不回闪旧主题)
        optsRef.current.onThemeChange?.(t);
      },
      themes,
      get duration() {
        return optsRef.current.duration;
      },
      region: (): LiquidRegion | undefined => {
        const cur = optsRef.current;
        const el = cur.regionRef?.current ?? cur.scopeRef?.current ?? null;
        return regionOf(el);
      },
      origin: (): LiquidOrigin | undefined => originOf(optsRef.current.originRef?.current ?? null),
      get tuning() {
        return optsRef.current.tuning;
      },
      get debounceMs() {
        return optsRef.current.debounceMs;
      },
      hooks: {
        onPhase(phase, info) {
          // 音效消费同一份实际进度(阶段事件);职责分离:音效不反向驱动动画
          soundEngine()?.onPhase?.({
            phase,
            direction: info.direction,
            instant: info.instant,
            runId: info.runId,
          });
          optsRef.current.hooks?.onPhase?.(phase, info);
          if (phase === "pour" && !info.instant) setActive(true);
        },
        onProgress(progress, runId) {
          optsRef.current.hooks?.onProgress?.(progress, runId);
        },
        onEnd(info) {
          optsRef.current.hooks?.onEnd?.(info);
          setActive(false);
          // completed:finish 阶段已停流水并播收尾;其余原因:停声、不误播完成提示
          if (info.reason !== "completed") soundEngine()?.stop?.("interrupted");
        },
        onSnapshotStart(info) {
          optsRef.current.hooks?.onSnapshotStart?.(info);
        },
        onSnapshotEnd(info) {
          optsRef.current.hooks?.onSnapshotEnd?.(info);
        },
      },
    });
    revealRef.current = reveal;
    return () => {
      reveal.destroy();
      revealRef.current = null;
    };
    // 实例只建一次;配置经 optsRef/getter 热读取
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 引擎实例稳定性优先
  }, [customAdapter]);

  const start = (target: LiquidThemeName, origin?: Element | null): void => {
    const reveal = revealRef.current;
    if (!reveal) return;
    if (target === themeRef.current) return;
    reveal.start(target, origin instanceof Element ? originOf(origin) : undefined);
  };

  const toggle = (origin?: Element | null): void => {
    const list = themesRef.current;
    const idx = list.indexOf(themeRef.current);
    const next = list[(idx + 1) % list.length] ?? list[0];
    if (!next || next === themeRef.current) return;
    start(next, origin);
  };

  const switchTo = (target: LiquidThemeName, origin?: Element | null): void => {
    start(target, origin);
  };

  return {
    theme,
    active,
    toggle,
    switchTo,
    // getter:实例在挂载 effect 中创建,取值时读最新引用(首帧渲染后即为实例)
    get reveal() {
      return revealRef.current;
    },
    sound: builtinSound,
  };
}

/** 元素边界 → 填充区域(视口坐标;getBoundingClientRect 即视口相对坐标) */
function regionOf(el: HTMLElement | null): LiquidRegion | undefined {
  if (!el || !el.isConnected) return undefined;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return undefined;
  return { x: r.left, y: r.top, width: r.width, height: r.height };
}

/** 元素中心 → 液体起点(视口坐标) */
function originOf(el: Element | null): LiquidOrigin | undefined {
  if (!el || !el.isConnected) return undefined;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** 阶段名守卫(调试镜像用) */
export const isLiquidPhase = (v: string): v is LiquidPhase =>
  v === "pour" || v === "splash" || v === "rise" || v === "finish";
