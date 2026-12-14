/** 条目一级分类 */
export const CATEGORIES = [
  { id: "styles", zh: "风格流派", en: "Styles" },
  { id: "materials", zh: "材质与光影", en: "Materials" },
  { id: "motion", zh: "动效与微交互", en: "Motion" },
  { id: "color", zh: "色彩与主题", en: "Color" },
  { id: "type", zh: "排版", en: "Typography" },
  { id: "layout", zh: "布局与响应式", en: "Layout" },
  { id: "components", zh: "前端部件", en: "Components" },
  { id: "icons", zh: "图标体系", en: "Icons" },
  { id: "dataviz", zh: "数据可视化", en: "Data Viz" },
  { id: "principles", zh: "交互法则", en: "Principles" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

/**
 * 子分组(仅 components 分类使用;组件库分类学:基础/表单/反馈/数据/导航/其他)。
 * 条目 schema.json 里的 subgroup 可选字段取这里的 id。
 */
export const SUBGROUPS = [
  { id: "basic", zh: "基础", en: "Basic" },
  { id: "form", zh: "表单", en: "Form" },
  { id: "feedback", zh: "反馈", en: "Feedback" },
  { id: "data", zh: "数据", en: "Data" },
  { id: "navigation", zh: "导航", en: "Navigation" },
  { id: "other", zh: "其他", en: "Other" },
  { id: "ai", zh: "AI 界面", en: "AI Interfaces" },
] as const;

export type SubgroupId = (typeof SUBGROUPS)[number]["id"];

/** 来源体系 */
export const SYSTEMS = [
  { id: "apple", zh: "Apple HIG", en: "Apple HIG" },
  { id: "m3", zh: "Material 3", en: "Material 3" },
  { id: "fluent", zh: "Fluent", en: "Fluent" },
  { id: "web-std", zh: "Web 标准", en: "Web Standard" },
  { id: "component-lib", zh: "组件库", en: "Component Lib" },
  { id: "community", zh: "社区流派", en: "Community" },
] as const;

export type SystemId = (typeof SYSTEMS)[number]["id"];

export type Locale = "zh" | "en";
export interface LocalizedText {
  zh: string;
  en: string;
}

/** 阴影单层 */
export interface ShadowLayer {
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
}

interface ParamBase {
  /** 参数名(英文原词,如 blur / dampingFraction) */
  name: string;
  /** 这个参数对效果的影响说明 */
  effect: LocalizedText;
  /** CSS 变量型参数的变量名;缺省 = JS 型参数(demo 自行消费) */
  cssVar?: string;
}

export interface DimensionParam extends ParamBase {
  type: "dimension";
  unit: string;
  min: number;
  max: number;
  step: number;
  default: number;
}

export interface NumberParam extends ParamBase {
  type: "number";
  min: number;
  max: number;
  step: number;
  default: number;
  unit?: string;
}

export interface ColorParam extends ParamBase {
  type: "color";
  format: "oklch" | "hex";
  default: string;
  /**
   * 预设色板(清单 color-no-preset-swatches):面板按参数语义逐条目声明的一排
   * swatch,点击即 set。oklch 型参数的取值须为 oklch() 串(OklchControl 以
   * parseOklch 消费);hex 型参数取 #RRGGBB(AA)。缺省时面板按默认值程序化派生
   * (L 阶/α 阶,站点推导;见 ParamPanel colorPresets)。
   */
  presets?: string[];
}

export interface BezierParam extends ParamBase {
  type: "cubicBezier";
  default: [number, number, number, number];
}

export interface EnumOption {
  value: string;
  label: LocalizedText;
}

export interface EnumParam extends ParamBase {
  type: "enum";
  options: EnumOption[];
  default: string;
}

export interface ShadowParam extends ParamBase {
  type: "shadow";
  default: ShadowLayer[];
  /** 逐层 color 的预设色板(可选;格式与层内 color 字符串一致,点击整层替换 color) */
  presets?: string[];
}

export type Param =
  | DimensionParam
  | NumberParam
  | ColorParam
  | BezierParam
  | EnumParam
  | ShadowParam;

export type ParamValue = number | string | [number, number, number, number] | ShadowLayer[];

/**
 * 参数皮肤预设(22 号报告 §7 R2-4;可选机制,本批只建机制不填数据):
 * name 双语;values 键 = schema.params[].name,值形状须与对应参数 type 一致
 * (dimension/number→number、color/enum→string、cubicBezier→[x1,y1,x2,y2]、
 * shadow→ShadowLayer[])。应用路径走 store.set 既有参数通道(WorkbenchPanel
 * 预设 chip 整组应用;色彩通道经 check-theme-contrast 同源 oklch 数学可校验)。
 */
/* ── 行为契约(V20 行为层转型;模板与语义见 out/design-study/v20/phase0-打断矩阵模板.md)── */

/** 状态图节点:进入/退出条件必填,完成判据(事件或时限)声明后才能被模糊器判定 */
export interface BehaviorState {
  name: string;
  /** 进入条件(触发事件 + 守卫的自然语言与机器可核条件) */
  enterCondition: string;
  /** 退出条件 */
  exitCondition: string;
  /** 该状态下动画可被打断(打断矩阵行只对 interruptible 状态生效) */
  interruptible?: boolean;
  /** 完成判据:"animationend" | "timer:<ms>" | "event:<name>" 等 */
  completion?: string;
}

/** 打断矩阵行:from 状态 × on 事件 → to 目标态(必须落状态枚举内) */
export interface BehaviorInterruptionRow {
  from: string;
  on: string;
  to: string;
  /** 守卫(如 capacity-ok / preserve-progress: true) */
  guard?: string;
  note?: string;
}

/** 状态时间轴:timeline.states 按时间排布,驱动 DemoStage 时间轴播放头 */
export interface BehaviorTimelineState {
  name: string;
  tStart: number;
  tEnd: number;
  note?: string;
}

/** 实测曲线:参数 + 出处(测量工件或一手 URL;每数值可溯源) */
export interface BehaviorMeasuredCurve {
  /** "spring" | "cubic-bezier" | … */
  model: string;
  params: Record<string, number>;
  /** 出处:测量工件路径或一手 URL */
  provenance: string;
  /** 拟合残差(归一化进度单位) */
  rmse?: number;
  /** 与厂商声称值的分歧标注(以测量为准;无分歧可省) */
  divergenceNote?: string;
}

/** 行为契约整体(EntrySchema.behavior;全部字段可选缺省跳过) */
export interface BehaviorContract {
  /** 标准状态枚举:idle/entering/entered/exiting/exited 为标准词,条目可增补 */
  states: BehaviorState[];
  /** 打断矩阵:states × events → to;模糊器逐行对拍 */
  interruptions: {
    states: string[];
    events: string[];
    rows: BehaviorInterruptionRow[];
    /** 不变量(终态不丢/舞台可静置等),模糊器逐条断言 */
    invariants: string[];
  };
  /** 状态时间轴(演示一段典型周期的状态排布;存在时 DemoStage 渲染时间轴) */
  timeline?: { stimulus: string; durationMs: number; states: BehaviorTimelineState[] };
  /** 实测曲线(测量台架产物的条目内引用) */
  measuredCurves?: BehaviorMeasuredCurve[];
}

export interface EntryPreset {
  name: LocalizedText;
  values: Record<string, unknown>;
}

/** 快照项:导出给 agent 的 DTCG 兼容形态 */
export interface SnapshotItem {
  name: string;
  value: string;
}

export interface InteractionContract {
  version: 1;
  trigger: LocalizedText;
  states: LocalizedText[];
  interruption: LocalizedText;
  keyboard: LocalizedText;
  pointerTouch: LocalizedText;
  focus: LocalizedText;
  feedback: LocalizedText;
  motionProfile: "static" | "standard" | "surface" | "expressive";
  reducedCalm: LocalizedText;
  fallback: LocalizedText;
  character: LocalizedText;
  provenance: {
    source: "authored" | "derived";
    review: "approved" | "pending";
  };
}

export interface CaptureManifest {
  version: 1;
  mode: "static" | "deterministic";
  fps: number;
  durationSteps: number;
  seed: number;
  checkpoints: number[];
  viewports: string[];
  themes: Array<"light" | "dark">;
  settleRules: string[];
  forbiddenInputs: string[];
  artifacts: string[];
  provenance: {
    source: "authored" | "derived";
    review: "approved" | "pending";
  };
}

/** 条目 schema(schema.json 的形状) */
export interface EntrySchema {
  name: string;
  /** 中文名(zh 站展示名;缺省回退 name。由 scripts/add-name-zh.mjs 批量写入) */
  nameZh?: string;
  aliases: string[];
  category: CategoryId;
  /** 子分组(仅 category="components" 条目使用;值域 SUBGROUPS 的 id,缺省归 other) */
  subgroup?: SubgroupId;
  /**
   * 技法标注(22 号报告 §7 R2-3;可选,缺失合法):值必须命中封闭词表
   * src/data/techniques.ts 的 TECHNIQUES id(verify-entries / zod 双重校验,
   * 非法值报错)。本批为机制批,225 条条目均未填充,数据延后下一批。
   */
  techniques?: string[];
  /**
   * 参数皮肤预设(22 号报告 §7 R2-4;可选,缺失合法):WorkbenchPanel 渲染
   * 预设 chip 行,点击整组应用;PromptExport 有预设时支持按预设产出 N+1 篇
   * prompt(默认 + 每预设)。本批为机制批,数据延后下一批。
   */
  presets?: EntryPreset[];
  /**
   * 行为契约(V20 行为层转型;可选,缺失合法):状态图 + 打断矩阵 + 状态时间轴
   * + 实测曲线。存在时:prompt v2 追加「行为契约」段、DemoStage 渲染时间轴
   * (timeline 存在时)、check-behavior-fuzzer / check-frame-sequence 两门禁
   * 对其实施打断注入与帧序列判定;缺失时全部跳过(旧 schema 不炸)。
   * 字段语义与模板见 out/design-study/v20/phase0-打断矩阵模板.md。
   */
  behavior?: BehaviorContract;
  system: SystemId;
  /** 参数化程度 1-3 */
  star: number;
  tagline: LocalizedText;
  origin: LocalizedText;
  params: Param[];
  browserSupport: { note: LocalizedText; baseline?: string };
  fallback: LocalizedText;
  scenarios: { use: LocalizedText[]; avoid: LocalizedText[] };
  a11y: LocalizedText;
  sources: string[];
  /**
   * 复刻 Prompt 模板。四层结构(22 号调研 §2.4)向后兼容:scene / visualChecks /
   * interface 三个可选字段全部缺失时,buildPrompt 产物与旧版逐字节一致
   * (无 scene 条目行为零变化);scene 存在时才启用四层结构。
   */
  promptTemplate: {
    /** v2 结构化复刻契约;缺失时保持既有四层输出逐字节兼容 */
    schemaVersion?: 2;
    goal: LocalizedText;
    acceptance: LocalizedText[];
    /** 创意方向:艺术主张、隐喻、构图、材质光感、语气与不变项 */
    creativeDirection?: LocalizedText;
    /** 参考层级:官方/社区/项目内参考的优先级、必须匹配与可适配区域 */
    referenceHierarchy?: LocalizedText;
    /** 非参数规格:视口、布局、内容、资产、状态与设计令牌角色 */
    specContract?: LocalizedText;
    /** 反默认约束:明确禁止与必须出现的替代方案 */
    antiDefaults?: {
      banned: LocalizedText[];
      required: LocalizedText[];
    };
    /** 动效编排:触发、相位、时长、缓动、交错、中断与循环接缝 */
    motionChoreography?: LocalizedText;
    /** 角色表演:身份、姿态、表情、注视、手势、次级运动与无障碍处理 */
    characterPerformance?: LocalizedText;
    /** 验收证据:把 acceptance 映射到可复跑的方法、阈值、产物与环境 */
    acceptanceEvidence?: Array<{
      id: string;
      checkIds: string[];
      method: "computed-style" | "screenshot-diff" | "pixel-diff" | "trace" | "static-scan" | "hybrid" | "manual";
      target: string;
      threshold: Record<string, unknown>;
      artifact: string;
      environment: string;
      required?: boolean;
    }>;
    /** 确定性录制契约 */
    recorder?: {
      query: string;
      readyHook: string;
      renderHook: string;
      loopHook: string;
      traceHook?: string;
      clock: "integer-step";
      fps: number;
      durationSteps: number;
      seed: number;
      capture: string;
      selectors: Record<string, string>;
      waitFor: string[];
      outputs: Record<string, unknown>;
      determinismRules: string[];
    };
    /** V18 交互契约:触发、状态、中断、键盘、指针/触摸、焦点、反馈与降级。 */
    interaction?: InteractionContract;
    /** V18 确定性捕获清单;static 表示无需逐帧录制。 */
    captureManifest?: CaptureManifest;
    /**
     * 可选场景层(四层结构①):体裁标签+舞台+主体物 → 时序剧本(用户操作或
     * 自播剧本)→ 物理词汇 → 循环/降级闭合,60–120 词。存在时 buildPrompt 在
     * 「目标」段之后插入场景段;缺失时整段跳过(旧 schema 不炸)。
     */
    scene?: LocalizedText;
    /**
     * 可选视觉验收(四层结构③):画面要素 + 数值终点,逐条可对照;仅 scene
     * 条目消费(并入「验收要点」的视觉小节)。条目为单语字符串(双语并列写在
     * 同一条内),verify-entries 做非空结构检查。
     */
    visualChecks?: string[];
    /**
     * 可选接口声明(四层结构④):技术栈与依赖(禁 JS 降级)+ reduced-motion
     * 声明。含 scene 的条目必须携带(verify-entries 强制);缺失时 buildPrompt
     * 从 browserSupport.note / fallback 提炼兜底。
     */
    interface?: LocalizedText;
  };
}

/** 列表页用的精简元数据(可序列化) */
export interface EntryMeta {
  slug: string;
  name: string;
  /** 中文名(zh 站展示名;缺省回退 name,与 EntrySchema.nameZh 同步透传) */
  nameZh?: string;
  /**
   * 别名(EntrySchema.aliases 透传;22 号报告 §7 R2-5 关键词搜索的匹配字段之一,
   * 仅供列表页 FilterBar 搜索;缺省 = 空数组,不参与匹配)。
   */
  aliases: string[];
  /** 子分组(仅 components 条目;与 EntrySchema.subgroup 同步透传,缺省归 other) */
  subgroup?: SubgroupId;
  system: SystemId;
  star: number;
  tagline: LocalizedText;
  /** 参数个数(schema.params.length,构建期同源直算;EntryCard 微元数据徽章用) */
  paramCount: number;
  /** 参数皮肤预设数(schema.presets?.length ?? 0;无预设数据时为 0,如实显示) */
  presetCount: number;
  /** 技法标注(EntrySchema.techniques 透传;未标注 = undefined,「按技法」维自然空转) */
  techniques?: string[];
  /** 复刻验证三态(构建期读 out/prompt-test/report.json 内联;缺记录如实 unverified) */
  verification: PromptVerification;
}

/**
 * 复刻验证三态(22 号调研 A4/R1-4):数据源 = 构建期 scripts/verify-prompt-test.mjs
 * 产出的 out/prompt-test/report.json(每条目 n/n · 日期 · 方法链)。
 * verified = 夹具满分;verifying = 夹具在测未满分;unverified = 未跑(如实显示)。
 */
export interface PromptVerification {
  state: "verified" | "verifying" | "unverified";
  passed?: number;
  total?: number;
  date?: string;
  method?: string;
}
