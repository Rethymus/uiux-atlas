/**
 * createLiquidSound —— 液体切换音效引擎(Web Audio 本地合成,零依赖,零远程资源)
 *
 * 职责(与动画共用实际进度,但只消费阶段事件,不反向驱动动画):
 * - pour(开始流出):短促滴落/倾倒声——3 颗短促正弦「滴」+ 一点带通噪声 tick;
 * - splash(落底):轻微水花——带通噪声爆发 + 低频正弦落体闷响;
 * - rise(上涨):低音量连续流水——循环白噪声过带通 + LFO 滤频微动;
 * - finish(切换完成):简短柔和收尾——双正弦软钟(低通)。
 * 方向语义:切深色(to-dark)整组频率 ×0.78 偏低沉;切浅色(to-light)×1.26
 * 偏清亮;统一合成风格,包络都带起落,避免尖锐突兀。
 *
 * 纪律(规格三逐条):
 * - 默认关闭(enabled=false),设置持久化 localStorage("atlas-sound",站点级
 *   同一份;JSON {enabled,volume},try/catch 静默);音量 0 视同静音不调度;
 * - AudioContext 模块单例:只在用户手势链路里创建/恢复(onPhase('pour') 由
 *   reveal 在点击回调内同步发出;试听按钮本身即手势),绝不自动播放;
 * - 阶段由动画实际进度触发(reveal 的 rAF 阶段事件),同一 run 内每阶段至多
 *   播一次;重复点击不会叠声(中断即 stop,新 run 重新计数);
 * - 中断/隐藏/静音/卸载:流水淡出、源 stop、逐节点 disconnect(stats.flowDisconnects
 *   可观测);只有 reason="completed" 才播收尾,中断不误播完成提示;
 * - reduced-motion/instant 路径:跳过长流水,仅给简短切换反馈(短钟);
 * - 全链路 try/catch 静默:音频不可用/解锁失败/播放异常时主题切换照常完成。
 */
import type {
  LiquidDirection,
  LiquidPhase,
  LiquidSoundEngine,
  LiquidSoundOptions,
  LiquidSoundPhaseInfo,
  LiquidSoundSettings,
  LiquidSoundStats,
  LiquidSoundStopReason,
} from "./types";

/** 站点级音效设置键(demo 与任何接入方共用同一份) */
export const LIQUID_SOUND_STORAGE_KEY = "atlas-sound";

const DEFAULT_SETTINGS: LiquidSoundSettings = { enabled: false, volume: 0.7 };

// 模块级单例:同一文档内所有引擎实例(站点页头/页脚引擎、条目 demo 岛屿引擎……)
// 共享同一个 AudioContext 与噪声缓冲——演示契约「同一个 AudioContext(模块单例)」
// 的落地。引擎各自的 master gain / 音源节点仍是实例私有(互不重复播放,各自只播
// 自己的 run);stats.contextCreations 只在「本引擎亲手创建单例」时计数。
let sharedCtx: AudioContext | null = null;
let sharedNoise: AudioBuffer | null = null;

/** 各阶段合成参数基准(to-dark ×0.78 / to-light ×1.26 统一缩放) */
const BASE = {
  dripF: 620, // 滴落基频(Hz)
  splashBand: 900, // 水花带通中心(Hz)
  flowBand: 640, // 流水带通中心(Hz)
  chimeF: 392, // 收尾钟基频(G4)
};

const DIR_FACTOR: Record<LiquidDirection, number> = {
  "to-dark": 0.78,
  "to-light": 1.26,
  neutral: 1,
};

/** 内部音源链登记(stop/dispose 时统一淡出→stop→disconnect) */
interface Voice {
  sources: AudioScheduledSourceNode[];
  gain: GainNode;
  extra: AudioNode[];
  /** 是否为长流水(可独立 stop) */
  flow?: boolean;
}

/** 引擎本体类型(实现 adapter + 设置 + 试听 + 统计;= types.ts 的 LiquidSoundEngine) */
type EngineShape = LiquidSoundEngine;

/** 读持久化设置(损坏/缺失即回默认;try/catch 静默) */
function readSettings(storageKey: string, fallback: LiquidSoundSettings): LiquidSoundSettings {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { ...fallback };
    const parsed = JSON.parse(raw) as Partial<LiquidSoundSettings>;
    const volume = typeof parsed.volume === "number" ? Math.min(1, Math.max(0, parsed.volume)) : fallback.volume;
    return { enabled: parsed.enabled === true, volume };
  } catch {
    return { ...fallback };
  }
}

function writeSettings(storageKey: string, s: LiquidSoundSettings): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(s));
  } catch {
    /* 存储不可用(file://、隐私模式):仅本次会话生效 */
  }
}

export function createLiquidSound(options: LiquidSoundOptions = {}): LiquidSoundEngine {
  const storageKey = options.storageKey ?? LIQUID_SOUND_STORAGE_KEY;
  const settings: LiquidSoundSettings = readSettings(storageKey, {
    enabled: options.enabled ?? DEFAULT_SETTINGS.enabled,
    volume: options.volume ?? DEFAULT_SETTINGS.volume,
  });
  const stats: LiquidSoundStats = {
    contextCreations: 0,
    phasePlays: { pour: 0, splash: 0, rise: 0, finish: 0 },
    flowStarts: 0,
    flowStops: 0,
    flowDisconnects: 0,
    finishPlays: 0,
    lastStopReason: null,
  };

  let ctx: AudioContext | null = null; // 引擎对共享单例的引用(创建者记入 stats)
  let master: GainNode | null = null;
  let flow: Voice | null = null;
  let previewFlow: Voice | null = null;
  let disposed = false;

  const getCtx = (): AudioContext | null => {
    if (disposed) return null;
    if (ctx) return ctx;
    try {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      if (sharedCtx) {
        ctx = sharedCtx; // 其他引擎已建单例:直接复用,不重复创建
      } else {
        ctx = new Ctor();
        sharedCtx = ctx;
        stats.contextCreations += 1;
        // 2s 白噪声缓冲(流水/水花共用;零远程资源;随单例只建一次)
        const len = Math.floor(ctx.sampleRate * 2);
        sharedNoise = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = sharedNoise.getChannelData(0);
        for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      }
      master = ctx.createGain();
      master.gain.value = settings.volume;
      master.connect(ctx.destination);
      onVisibility();
    } catch {
      ctx = null;
      master = null;
    }
    return ctx;
  };

  /** 每次调度前在手势链路里恢复;失败静默(播放异常不阻断主题切换) */
  const resume = (c: AudioContext): void => {
    try {
      if (c.state === "suspended") void c.resume();
    } catch {
      /* 解锁失败:本次静默 */
    }
  };

  const effective = (): boolean => settings.enabled && settings.volume > 0 && !disposed;

  // ── 合成原语(全部 try/catch 包裹;任何异常只吞掉当次声音)──
  const makeVoice = (c: AudioContext, targetGain: number): Voice | null => {
    try {
      const gain = c.createGain();
      gain.gain.value = targetGain;
      gain.connect(master as GainNode);
      return { sources: [], gain, extra: [] };
    } catch {
      return null;
    }
  };

  const killVoice = (v: Voice, fadeMs: number, when = 0): void => {
    try {
      const c = ctx as AudioContext;
      const t = c.currentTime + when;
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setTargetAtTime(0.0001, t, Math.max(0.01, fadeMs / 3000));
      const stopAt = t + fadeMs / 1000 + 0.05;
      for (const s of v.sources) {
        try {
          s.stop(stopAt);
        } catch {
          /* 已停 */
        }
      }
      // stop 之后断开全部节点(可观测:flowDisconnects)
      window.setTimeout(() => {
        try {
          v.gain.disconnect();
          for (const n of v.extra) n.disconnect();
          for (const s of v.sources) s.disconnect();
          if (v.flow) stats.flowDisconnects += v.sources.length + v.extra.length + 1;
        } catch {
          /* 已断 */
        }
      }, (fadeMs + 120) | 0);
    } catch {
      /* 静默 */
    }
  };

  /** 短促滴落/倾倒(pour):3 颗正弦滴 + 噪声 tick,总长 ~0.28s */
  const playPour = (f: number): void => {
    const c = ctx as AudioContext;
    const v = makeVoice(c, 0.5);
    if (!v) return;
    try {
      const t0 = c.currentTime;
      for (let i = 0; i < 3; i += 1) {
        const t = t0 + i * 0.085;
        const osc = c.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f * (1.18 - i * 0.16), t);
        osc.frequency.exponentialRampToValueAtTime(Math.max(60, f * (0.72 - i * 0.12)), t + 0.09);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.28 - i * 0.06, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        osc.connect(g);
        g.connect(v.gain);
        osc.start(t);
        osc.stop(t + 0.16);
        v.sources.push(osc);
        v.extra.push(g);
      }
      // 倾倒噪声 tick(带通 1.6k,20ms)
      if (sharedNoise) {
        const src = c.createBufferSource();
        src.buffer = sharedNoise;
        const bp = c.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 1600 * (f / BASE.dripF);
        bp.Q.value = 1.2;
        const g = c.createGain();
        g.gain.setValueAtTime(0.12, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05);
        src.connect(bp);
        bp.connect(g);
        g.connect(v.gain);
        src.start(t0);
        src.stop(t0 + 0.06);
        v.sources.push(src);
        v.extra.push(bp, g);
      }
    } catch {
      killVoice(v, 30);
    }
    window.setTimeout(() => killVoice(v, 20), 400);
  };

  /** 轻微水花(splash):带通噪声爆发 + 低频落体闷响,~0.3s */
  const playSplash = (f: number): void => {
    const c = ctx as AudioContext;
    const v = makeVoice(c, 0.5);
    if (!v) return;
    try {
      const t0 = c.currentTime;
      if (sharedNoise) {
        const src = c.createBufferSource();
        src.buffer = sharedNoise;
        src.playbackRate.value = 0.8 + Math.random() * 0.3;
        const bp = c.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(BASE.splashBand * f, t0);
        bp.frequency.exponentialRampToValueAtTime(BASE.splashBand * 0.55 * f, t0 + 0.22);
        bp.Q.value = 0.9;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.34, t0 + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
        src.connect(bp);
        bp.connect(g);
        g.connect(v.gain);
        src.start(t0);
        src.stop(t0 + 0.32);
        v.sources.push(src);
        v.extra.push(bp, g);
      }
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(170 * f, t0);
      osc.frequency.exponentialRampToValueAtTime(72 * f, t0 + 0.2);
      const og = c.createGain();
      og.gain.setValueAtTime(0.0001, t0);
      og.gain.exponentialRampToValueAtTime(0.3, t0 + 0.012);
      og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
      osc.connect(og);
      og.connect(v.gain);
      osc.start(t0);
      osc.stop(t0 + 0.28);
      v.sources.push(osc);
      v.extra.push(og);
    } catch {
      killVoice(v, 30);
    }
    window.setTimeout(() => killVoice(v, 20), 450);
  };

  /** 连续流水(rise):循环噪声 + 带通 + LFO 滤频,低音量;持有引用供停止 */
  const startFlow = (f: number): void => {
    const c = ctx as AudioContext;
    if (flow) return; // 同一运行不叠加
    const v = makeVoice(c, 0.0001);
    if (!v) return;
    v.flow = true;
    try {
      const src = c.createBufferSource();
      src.buffer = sharedNoise;
      src.loop = true;
      src.playbackRate.value = 0.9;
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = BASE.flowBand * f;
      bp.Q.value = 0.7;
      const lfo = c.createOscillator();
      lfo.frequency.value = 0.55; // 潺潺微动
      const lfoGain = c.createGain();
      lfoGain.gain.value = 130 * f;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      const g = c.createGain();
      g.gain.value = 0.11;
      src.connect(bp);
      bp.connect(g);
      g.connect(v.gain);
      src.start();
      lfo.start();
      v.sources.push(src, lfo);
      v.extra.push(bp, lfoGain, g);
      // 淡入到低音量
      v.gain.gain.setTargetAtTime(0.6, c.currentTime, 0.18);
      flow = v;
      stats.flowStarts += 1;
    } catch {
      killVoice(v, 30);
    }
  };

  /** 停止流水(唯一的长音源):淡出 → stop → 逐节点断开 */
  const stopFlow = (): void => {
    const v = flow;
    flow = null;
    if (!v) return;
    stats.flowStops += 1;
    killVoice(v, 140);
  };

  /** 柔和收尾钟(finish):双正弦 + 低通,~0.7s;instant 时缩短为切换反馈 */
  const playFinish = (f: number, short: boolean): void => {
    const c = ctx as AudioContext;
    const v = makeVoice(c, 0.5);
    if (!v) return;
    stats.finishPlays += 1;
    try {
      const t0 = c.currentTime;
      const dur = short ? 0.28 : 0.62;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2100 * f;
      lp.connect(v.gain);
      v.extra.push(lp);
      const partials: Array<[number, number]> = [
        [BASE.chimeF, 0.22],
        [BASE.chimeF * 1.5, 0.1],
      ];
      for (const [base, amp] of partials) {
        const osc = c.createOscillator();
        osc.type = "sine";
        osc.frequency.value = base * f;
        const g = c.createGain();
        const peak = short ? amp * 0.8 : amp;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g);
        g.connect(lp);
        osc.start(t0);
        osc.stop(t0 + dur + 0.05);
        v.sources.push(osc);
        v.extra.push(g);
      }
    } catch {
      killVoice(v, 30);
    }
    window.setTimeout(() => killVoice(v, 20), 900);
  };

  // ── 页面隐藏:及时停止声音并清理音源连接 ──
  const onVis = (): void => {
    if (document.hidden) stopAll("hidden");
  };
  let visBound = false;
  const onVisibility = (): void => {
    if (!visBound && typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVis);
      visBound = true;
    }
  };

  const stopAll = (reason: LiquidSoundStopReason = "muted"): void => {
    stopFlow();
    if (previewFlow) {
      killVoice(previewFlow, 100);
      previewFlow = null;
    }
    stats.lastStopReason = reason;
  };

  const engine: EngineShape = {
    get settings(): LiquidSoundSettings {
      return { ...settings };
    },
    get stats(): LiquidSoundStats {
      return stats;
    },
    setEnabled(enabled: boolean): void {
      settings.enabled = enabled;
      writeSettings(storageKey, settings);
      if (!enabled || settings.volume <= 0) stopAll(enabled ? "muted" : "interrupted");
    },
    setVolume(volume: number): void {
      const v = Math.min(1, Math.max(0, volume));
      settings.volume = v;
      writeSettings(storageKey, settings);
      try {
        if (ctx && master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.03);
      } catch {
        /* 静默 */
      }
      if (v <= 0) stopAll("muted");
    },
    /** 阶段触发(reveal 在点击回调内同步发 pour → 手势内建/恢复上下文) */
    onPhase(info: LiquidSoundPhaseInfo): void {
      if (!effective()) return;
      const c = getCtx();
      if (!c) return; // 音频不可用:主题切换不受影响
      resume(c);
      if (c.state !== "running") {
        // 解锁失败:不再往下调度(后续手势会再试);不抛错
        if (info.phase === "pour") return;
      }
      try {
        const f = DIR_FACTOR[info.direction] ?? 1;
        stats.phasePlays[info.phase] += 1;
        switch (info.phase) {
          case "pour":
            playPour(f);
            break;
          case "splash":
            playSplash(f);
            break;
          case "rise":
            if (!info.instant) startFlow(f);
            break; // instant(RM/直切)不进长流水
          case "finish":
            stopFlow();
            playFinish(f, info.instant);
            break;
        }
      } catch {
        /* 播放异常静默 */
      }
    },
    stop(reason: LiquidSoundStopReason = "interrupted"): void {
      // 中断:停流水、不播收尾(收尾只在 finish 阶段 = completed 时播)
      stopAll(reason);
    },
    /** 试听:bounded 播放(上涨段 ~1.4s 自动停),供试听按钮在点击手势里调用 */
    preview(phase: LiquidPhase, direction: LiquidDirection = "neutral"): void {
      if (!settings.enabled || disposed) return;
      const c = getCtx();
      if (!c) return;
      resume(c);
      try {
        const f = DIR_FACTOR[direction] ?? 1;
        if (phase === "rise") {
          if (previewFlow) {
            killVoice(previewFlow, 80);
            previewFlow = null;
          }
          const v = makeVoice(c, 0.0001);
          if (!v) return;
          v.flow = true;
          const src = c.createBufferSource();
          src.buffer = sharedNoise;
          src.loop = true;
          const bp = c.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.value = BASE.flowBand * f;
          bp.Q.value = 0.7;
          const lfo = c.createOscillator();
          lfo.frequency.value = 0.55;
          const lg = c.createGain();
          lg.gain.value = 120 * f;
          lfo.connect(lg);
          lg.connect(bp.frequency);
          const g = c.createGain();
          g.gain.value = 0.11;
          src.connect(bp);
          bp.connect(g);
          g.connect(v.gain);
          src.start();
          lfo.start();
          v.sources.push(src, lfo);
          v.extra.push(bp, lg, g);
          v.gain.gain.setTargetAtTime(0.6, c.currentTime, 0.15);
          previewFlow = v;
          stats.phasePlays.rise += 1;
          window.setTimeout(() => {
            if (previewFlow === v) {
              killVoice(v, 140);
              previewFlow = null;
            }
          }, 1400);
          return;
        }
        stats.phasePlays[phase] += 1;
        if (phase === "pour") playPour(f);
        else if (phase === "splash") playSplash(f);
        else playFinish(f, false);
      } catch {
        /* 静默 */
      }
    },
    stopAll(): void {
      stopAll("muted");
    },
    dispose(): void {
      disposed = true;
      stopAll("disposed");
      if (visBound && typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVis);
        visBound = false;
      }
      // AudioContext 是模块级单例(同文档其他引擎可能仍在用):dispose 只
      // 断开本引擎的 master、释放引用,不 close 上下文——卸载的引擎退场,
      // 共享上下文留给仍在场的引擎;页面卸载时随文档一起销毁。
      try {
        master?.disconnect();
      } catch {
        /* 已断开 */
      }
      ctx = null;
      master = null;
    },
  };
  return engine;
}
