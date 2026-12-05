/**
 * 液体主题切换(Liquid Theme Reveal)· 共享类型
 *
 * 模块分层(types.ts 之外):
 * - reveal.ts  createLiquidReveal —— 框架无关核心:视图过渡真揭示 + 单一 rAF
 *   逐帧计算液柱/液滴/飞溅/波浪的联合轮廓 path,只改文档内 SVG clipPath 的 d;
 * - sound.ts   createLiquidSound —— Web Audio 本地合成音效引擎(设置持久化);
 * - useLiquidTheme.ts —— React 绑定(受控主题状态 + 变更回调 + 作用域)。
 *
 * 技术依据:out/design-study/20a-theme-liquid-spike.md(S3 动态 SVG clipPath
 * 逐帧改 d 成立;S5 滤镜不能挂过渡伪元素 → 液缘烘进逐帧 d;S8 二次点击防抖 /
 * resize 自动跳过;S9 root 快照仅捕获一次 57–94ms;S10 点击手势内调度音频)。
 */

/** 主题名。默认两档 "dark" | "light";调用方可用自己的字符串主题。 */
export type LiquidThemeName = string;

/** 液体动画四阶段(与音效四段一一对应) */
export type LiquidPhase = "pour" | "splash" | "rise" | "finish";

/** 切换方向语义(音效据此定调:切深色偏低沉、切浅色偏清亮) */
export type LiquidDirection = "to-dark" | "to-light" | "neutral";

/** 填充区域(视口坐标,userSpaceOnUse 与过渡伪元素同坐标系) */
export interface LiquidRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 液体起点(视口坐标;通常 = 切换按钮中心) */
export interface LiquidOrigin {
  x: number;
  y: number;
}

/** 阶段事件附带信息 */
export interface LiquidPhaseInfo {
  /** 本次切换的运行 id(同一次 start 内单调递增) */
  runId: number;
  /** 目标主题 */
  target: LiquidThemeName;
  /** 方向语义(由 themes 与 target 推导,或调用方显式传入) */
  direction: LiquidDirection;
  /** 动画总时长(ms;瞬时/降级路径为 0) */
  durationMs: number;
  /** 该次切换是否瞬时完成(reduced-motion / 无 startViewTransition 直切) */
  instant: boolean;
}

/** 结束原因 */
export type LiquidEndReason =
  | "completed" // 完整播放到收尾
  | "interrupted" // 再次点击 / 显式 skip 中断(主题已提交,不播收尾声)
  | "external-skip" // 浏览器侧跳过(resize 等,主题已提交)
  | "reduced-motion" // RM 切换中降级为直切
  | "unsupported" // 无 startViewTransition 直切
  | "destroyed"; // 组件卸载清理

/** 运行结束信息 */
export interface LiquidEndInfo extends LiquidPhaseInfo {
  reason: LiquidEndReason;
}

/**
 * 可观测调试钩子(动效实证门禁用:断言靠事件序,不靠听/看)。
 * demo 把这些回调镜像到 window 上的记录数组,check-theme-fx.mjs 逐条断言。
 */
export interface LiquidDebugHooks {
  /** 每个阶段触发时(含瞬时路径的 finish) */
  onPhase?: (phase: LiquidPhase, info: LiquidPhaseInfo) => void;
  /** 每帧进度 0..1(瞬时路径只在完成时回调一次 1) */
  onProgress?: (progress: number, runId: number) => void;
  /** 运行结束(含中断原因) */
  onEnd?: (info: LiquidEndInfo) => void;
  /** 真实 View Transition 快照开始前(仅非 instant 路径;观测钩子,不驱动动画) */
  onSnapshotStart?: (info: LiquidPhaseInfo) => void;
  /** 真实 View Transition finished 后(仅非 instant 路径;观测钩子,不驱动动画) */
  onSnapshotEnd?: (info: LiquidPhaseInfo) => void;
}

/** 逐帧几何参数(全部可选;长度类按填充区域尺寸自适应缩放) */
export interface LiquidRevealTuning {
  /** 液柱横向摆幅 px(按区域短边自适应),默认 10 */
  sway?: number;
  /** 液柱基础半宽 px,默认 7 */
  columnWidth?: number;
  /** 波面振幅 px,默认 8 */
  waveAmp?: number;
  /** 分离液滴数量上限,默认 4 */
  droplets?: number;
  /** 飞溅液滴数量,默认 7 */
  splash?: number;
}

/** createLiquidReveal 选项 */
export interface LiquidRevealOptions {
  /**
   * 应用主题(在 startViewTransition 的 updateCallback 内同步调用——浏览器
   * 在此回调返回后捕获「新状态」快照)。必须只改颜色/主题变量,不改布局。
   */
  applyTheme: (theme: LiquidThemeName) => void;
  /** 主题集合(推导方向语义用),默认 ["dark", "light"] */
  themes?: readonly LiquidThemeName[];
  /** 动画总时长 ms,默认 1600;prefers-reduced-motion / 不支持环境视作 0(直切) */
  duration?: number;
  /** 填充区域(视口坐标),默认整个视口;返回 undefined = 用默认 */
  region?: () => LiquidRegion | undefined;
  /** 液体起点(视口坐标),默认区域顶边中点;返回 undefined = 用默认 */
  origin?: () => LiquidOrigin | undefined;
  /** 方向语义(缺省按 target 在 themes 中的位置推导) */
  direction?: (target: LiquidThemeName) => LiquidDirection;
  /** 逐帧几何参数 */
  tuning?: LiquidRevealTuning;
  /** 二次点击防抖 ms(活跃时点击 → 即时收尾;窗口内忽略),默认 200 */
  debounceMs?: number;
  /** 调试/业务回调(阶段、进度、结束) */
  hooks?: LiquidDebugHooks;
}

/** 运行句柄结果 */
export interface LiquidRunResult {
  runId: number;
  target: LiquidThemeName;
  instant: boolean;
}

/** LiquidReveal 实例 */
export interface LiquidReveal {
  /** 发起一次液体切换;active 时:窗口内忽略、窗口外即时收尾不叠加新运行 */
  start(target: LiquidThemeName, originPoint?: LiquidOrigin): LiquidRunResult | null;
  /** 立即收尾(主题已提交;不触发 finish 阶段/收尾声) */
  skip(reason?: LiquidEndReason): void;
  /** 是否有运行中的切换 */
  readonly active: boolean;
  /** 当前 runId(无运行时为 -1) */
  readonly runId: number;
  /** 卸载清理:动画帧、临时节点、监听器 */
  destroy(): void;
}

/** 音效设置(persisted;键默认 "atlas-sound",与站点共用一份) */
export interface LiquidSoundSettings {
  enabled: boolean;
  /** 0..1;0 视同静音(不调度任何音源) */
  volume: number;
}

/** 音效阶段信息(createLiquidSound 的适配器入参) */
export interface LiquidSoundPhaseInfo {
  phase: LiquidPhase;
  direction: LiquidDirection;
  /** 瞬时路径(RM/直切)→ 引擎只给简短反馈,跳过长流水 */
  instant: boolean;
  runId: number;
}

/** 音效停止原因 */
export type LiquidSoundStopReason =
  | "completed"
  | "interrupted"
  | "hidden"
  | "disposed"
  | "muted";

/**
 * 音效适配接口:调用方可以不带内置引擎,自己实现它接进 useLiquidTheme;
 * createLiquidSound(...) 的返回值本身就实现本接口(Web Audio 本地合成)。
 */
export interface LiquidSoundAdapter {
  /** 阶段触发(由动画实际进度驱动;同一 run 内每阶段至多一次) */
  onPhase?(info: LiquidSoundPhaseInfo): void;
  /** 停止(流水淡出、断开源节点;completed 才允许播收尾) */
  stop?(reason: LiquidSoundStopReason): void;
  /** 卸载(关闭上下文引用、移除监听) */
  dispose?(): void;
}

/** 音效引擎统计(可观测断言用) */
export interface LiquidSoundStats {
  /** AudioContext 构造次数(音效关闭时应保持 0) */
  contextCreations: number;
  /** 各阶段实际播放次数 */
  phasePlays: Record<LiquidPhase, number>;
  /** 流水声启动/停止次数 */
  flowStarts: number;
  flowStops: number;
  /** 流水链路 disconnect 的节点数(中断清理断言用) */
  flowDisconnects: number;
  /** 收尾声播放次数(中断时不得增加) */
  finishPlays: number;
  /** 最近一次 stop 原因 */
  lastStopReason: LiquidSoundStopReason | null;
}

/** createLiquidSound 选项 */
export interface LiquidSoundOptions {
  /** localStorage 键,默认 "atlas-sound"(站点级同一份) */
  storageKey?: string;
  /** 初始音量(无持久化记录时),默认 0.7 */
  volume?: number;
  /** 覆盖开关(无持久化记录时),默认 false —— 音效默认关闭 */
  enabled?: boolean;
}

/** LiquidSoundEngine(= LiquidSoundAdapter + 设置与预听) */
export interface LiquidSoundEngine extends LiquidSoundAdapter {
  /** 当前设置(内存镜像;改动即持久化,try/catch 静默) */
  readonly settings: LiquidSoundSettings;
  setEnabled(enabled: boolean): void;
  setVolume(volume: number): void;
  /** 试听单个阶段(试听按钮用;bounded,上涨段限时自动停) */
  preview(phase: LiquidPhase, direction?: LiquidDirection): void;
  /** 立即静默所有音源(页面隐藏等) */
  stopAll(): void;
  /** 可观测统计(动效实证门禁断言用) */
  readonly stats: LiquidSoundStats;
  dispose(): void;
}
