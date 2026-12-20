import { getEntryStore } from "./store";
import type { ParamStore } from "./store";
import { isInstanceKey } from "./board.mjs";
import { isAtlasBench } from "./platform-capabilities";
import type { DimensionParam, EntrySchema, NumberParam, ParamValue } from "./types";

/**
 * DemoTour——条目页共享「闲置自动导览」机制(调研 22§7 R2-2,本批为机制基建,
 * 纯新增共享件:不改 store.ts 既有逻辑、不动任何条目 MDX/schema 数据)。
 *
 * 行为契约(全为硬要求):
 * ① 触发:条目页挂载后无任何 pointerdown/keydown/focus,闲置 TOUR_IDLE_MS(4s,
 *    4–6s 带内取下沿,门禁 6s 断言留水合裕量)→ 参数面板开始缓慢巡游;
 * ② 巡游只动参数值:逐个数值参数(dimension/number,滑杆型)沿「官方默认(或
 *    分享链接恢复值)→ 预设点位(量程 75%,撞值则 25%)→ 回位」滑行——写值一律经
 *    store.set(与手动拖杆完全同通道,面板滑杆/数值框/迷你刻度条同步动),绝不
 *    模拟鼠标指针;enum/color/cubicBezier/shadow 等非滑杆型参数不参与;
 * ③ 击杀:任何 pointerdown / keydown / focus(document capture,focus 不冒泡)
 *    立即停,且本页不再自动启动(直到刷新);巡游进行中用户手动调参(任何非本
 *    模块发出的 store.set)同样立即停、不再自启——绝不覆盖用户调出的值;
 * ④ IO 门控:演示区(.demo-stage,由 DemoStage attach 传入)不在视口内不倒计时
 *    不自播;巡游中滚出视口立即停(本页不再自启);
 * ⑤ RM:prefers-reduced-motion 全停(出现即粘滞,本页不再自启);静态说明行由
 *    ParamPanel 直出 + global.css 的 @media (prefers-reduced-motion: reduce) 显隐
 *    (零 JS 依赖,禁 JS 也显示)。
 *
 * 时序细节:巡游是单程(全部参数走一遍即 done),不做无限循环——闲置导览的
 * 使命是「给路过的目光一次完整演示」,持续自动动画本身即打扰;每个参数回位后
 * 才轮到下一个,异常中断时把「本模块最后写入且未被用户改动」的参数瞬时回位到
 * 巡游前快照(瞬时 set,不是动画——停就是停,不留残余也不产生二次运动)。
 *
 * 可观测标记(ParamPanel 消费,行为门禁 scripts/check-demo-tour.mjs 断言):
 *   data-tour-active="true" 仅巡游进行中存在;
 *   data-tour-state ∈ idle | waiting | active | done | stopped | killed | reduced。
 *
 * 渐进增强:零依赖、零测试后门——无 JS 时面板照常手动调参,本机制整体不存在;
 * IntersectionObserver/matchMedia 不可用时按「不播」失败闭合。
 */

export type TourState =
  | "idle" /* 未武装:演示区不在视口 / 无可导览参数 */
  | "waiting" /* 闲置倒计时中(随时可被击杀) */
  | "active" /* 巡游进行中(data-tour-active="true") */
  | "done" /* 单程巡游自然走完(本页不再自启) */
  | "stopped" /* 巡游中滚出视口中止(本页不再自启) */
  | "killed" /* 用户交互 / 手动调参击杀(本页不再自启,直到刷新) */
  | "reduced"; /* prefers-reduced-motion:全停(本页不再自启) */

/** 闲置阈值(ms):4–6s 带内取下沿 4s */
export const TOUR_IDLE_MS = 4000;
/** 单段滑行(去/回)时长(ms):缓慢巡游 */
export const TOUR_SLIDE_MS = 1100;
/** 预设点位停留(ms) */
export const TOUR_DWELL_MS = 350;
/** 演示区交叉判定阈值(可见比例) */
const IO_THRESHOLD = 0.35;

type NumericParam = DimensionParam | NumberParam;

/** 时间线段:某参数从 from 滑到 to(t 为巡游起点起的 ms 偏移) */
interface TourSegment {
  name: string;
  from: number;
  to: number;
  start: number;
  end: number;
}

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* step 吸附 + 范围截断:与 ParamPanel.snapToStep 同一契约(滑杆原生 snap /
   ScrubName 手动 snap / NumberBox 键入 snap 的第四条同路径——巡游写值同样不持有
   违反 step 的值)。ParamPanel 的版本是组件私有,这里按同一公式落地。 */
const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));
const snapToStep = (raw: number, min: number, max: number, step: number): number =>
  clamp(Number((min + Math.round((raw - min) / step) * step).toFixed(4)), min, max);

const jsonEq = (a: ParamValue, b: ParamValue): boolean => JSON.stringify(a) === JSON.stringify(b);

export class DemoTour {
  private readonly store: ParamStore;
  private state: TourState = "idle";
  private listeners = new Set<(s: TourState) => void>();
  /** 可巡游参数:schema 序的数值型(滑杆)参数 */
  private readonly tourables: NumericParam[];
  private attached = false;
  private detachFns: (() => void)[] = [];
  /** 交互击杀:本页不再自动启动(直到刷新) */
  private killed = false;
  /** 出现过 reduce:粘滞,本页不再自动启动 */
  private rmSeen = false;
  /** 单程巡游已启动过:不再二次自启 */
  private passStarted = false;
  private inView = false;
  private idleTimer = 0;
  private rafId = 0;
  private mq: MediaQueryList | null = null;
  private io: IntersectionObserver | null = null;
  /** 本模块 store.set 的重入哨兵:订阅回调借此区分「巡游写值」与「用户调参」 */
  private selfSet = false;
  private startValues = new Map<string, ParamValue>();
  private lastWritten = new Map<string, ParamValue>();
  private segments: TourSegment[] = [];
  private totalMs = 0;
  private t0 = 0;

  constructor(store: ParamStore, schema: EntrySchema) {
    this.store = store;
    this.tourables = schema.params.filter(
      (p): p is NumericParam =>
        (p.type === "dimension" || p.type === "number") && p.max > p.min && p.step > 0,
    );
  }

  /* ── 对外只读接口(ParamPanel 消费:渲染 data-tour-* 标记) ── */

  getState(): TourState {
    return this.state;
  }

  subscribe(fn: (s: TourState) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  /* ── 挂载/卸载(DemoStage effect 调用;SSR 侧永不执行) ── */

  attach(stage: HTMLElement | null): void {
    if (this.attached || typeof window === "undefined" || typeof document === "undefined") return;
    // 白板实例键("entry@node",V21):永不巡游——板上的参数就是用户的存档,
    // 闲置 4 秒后自动改值等于悄悄改坏已保存的板。实例的 state 恒为 idle。
    if (isInstanceKey(this.store.entryId)) return;
    // 台架开关:测量台架在文档创建前置 window.__ATLAS_BENCH__(scripts/lib/clock-shim.mjs)——
    // 台架冻结时钟、只注入自己的事件;闲置 4s 倒计时在虚拟时钟下会照常到期并自改参数,成了未建模事件。永不巡游。
    if (isAtlasBench()) return;
    this.attached = true;

    // ① 交互击杀(pointerdown / keydown / focus;capture:focus 不冒泡,
    //    capture 还保证「立即」先于任何业务 handler,一分钟都不多演)
    const kill = (): void => this.kill();
    document.addEventListener("pointerdown", kill, { capture: true });
    document.addEventListener("keydown", kill, { capture: true });
    document.addEventListener("focus", kill, { capture: true });
    this.detachFns.push(() => {
      document.removeEventListener("pointerdown", kill, { capture: true });
      document.removeEventListener("keydown", kill, { capture: true });
      document.removeEventListener("focus", kill, { capture: true });
    });

    // ② RM 订阅:reduce 即全停;rmSeen 粘滞(本页出现过 reduce 就不再自启,
    //    避免系统设置切换瞬间突然开始自动动画)
    if (typeof window.matchMedia === "function") {
      this.mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      this.rmSeen = this.mq.matches;
      const onMq = (): void => {
        if (this.mq?.matches) {
          this.rmSeen = true;
          this.halt("reduced");
        }
      };
      this.mq.addEventListener("change", onMq);
      this.detachFns.push(() => this.mq?.removeEventListener("change", onMq));
    }

    // ③ IO 门控:演示区不在视口内不倒计时不自播;巡游中滚出 → 立即停且回位
    if (stage && typeof IntersectionObserver === "function") {
      this.io = new IntersectionObserver(
        (entries) => {
          const e = entries[entries.length - 1];
          if (!e) return;
          this.inView = e.isIntersecting;
          if (!e.isIntersecting) {
            if (this.state === "active") this.halt("stopped");
            else this.disarm();
          }
          this.arm();
        },
        { threshold: IO_THRESHOLD },
      );
      this.io.observe(stage);
      this.detachFns.push(() => this.io?.disconnect());
    }

    // ④ 巡游中手动调参 → 立即停(任何非本模块发出的 store.set 都当作用户意图;
    //    kill 会瞬时回位「未被用户改动」的残余,绝不覆盖用户刚调出的值)
    const unsub = this.store.subscribe(() => {
      if (this.state === "active" && !this.selfSet) this.kill();
    });
    this.detachFns.push(unsub);

    if (this.rmSeen) this.setState("reduced");
    else this.arm();
  }

  detach(): void {
    if (!this.attached) return;
    this.attached = false;
    if (this.state === "active") this.restoreResidue();
    window.clearTimeout(this.idleTimer);
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    for (const fn of this.detachFns) {
      try {
        fn();
      } catch {
        /* 逐个清理,单点失败不阻断其余 */
      }
    }
    this.detachFns = [];
    this.io = null;
    this.mq = null;
    this.killed = false;
    this.rmSeen = false;
    this.passStarted = false;
    this.inView = false;
    this.setState("idle");
  }

  /* ── 内部状态机 ── */

  /** 武装闲置倒计时(条件不满足即空操作;终态后永不再武装) */
  private arm(): void {
    if (this.killed || this.rmSeen || this.passStarted || !this.inView) return;
    if (this.tourables.length === 0) return; // 无滑杆型参数的条目:无可导览,永不起播
    if (this.state === "waiting" || this.state === "active") return;
    window.clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => this.beginPass(), TOUR_IDLE_MS);
    this.setState("waiting");
  }

  /** 撤掉闲置倒计时(演示区滚出视口时;不算击杀,回视口可重新武装) */
  private disarm(): void {
    window.clearTimeout(this.idleTimer);
    if (this.state === "waiting") this.setState("idle");
  }

  /** 击杀:任何 pointerdown/keydown/focus、巡游中手动调参——本页不再自动启动 */
  private kill(): void {
    this.killed = true;
    this.halt("killed");
  }

  /** 立即停止 + 瞬时回位(瞬时 set,无收尾动画——「停就是停」) */
  private halt(next: TourState): void {
    window.clearTimeout(this.idleTimer);
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    this.restoreResidue();
    this.setState(next);
  }

  /** 单程巡游起点:快照巡游前值 → 预编译时间线 → rAF 循环 */
  private beginPass(): void {
    if (this.state !== "waiting") return;
    if (this.killed || this.rmSeen || this.passStarted || !this.inView) return;
    const segs: TourSegment[] = [];
    let t = 0;
    this.startValues = new Map();
    this.lastWritten = new Map();
    for (const p of this.tourables) {
      const start = this.store.get(p.name);
      if (typeof start !== "number") continue;
      const wp = this.waypoint(p, start);
      if (wp === null) continue; // 默认值占满量程两端且无可行点位:跳过该参数
      this.startValues.set(p.name, start);
      segs.push({ name: p.name, from: start, to: wp, start: t, end: t + TOUR_SLIDE_MS });
      t += TOUR_SLIDE_MS + TOUR_DWELL_MS;
      segs.push({ name: p.name, from: wp, to: start, start: t, end: t + TOUR_SLIDE_MS });
      t += TOUR_SLIDE_MS + TOUR_DWELL_MS;
    }
    if (segs.length === 0) {
      this.setState("idle");
      return;
    }
    this.segments = segs;
    this.totalMs = t;
    this.t0 = performance.now();
    this.passStarted = true;
    this.setState("active");
    const loop = (now: number): void => {
      if (this.state !== "active") return; // 被击杀/滚出/RM:循环立即自毁
      const t = now - this.t0;
      if (t >= this.totalMs) {
        this.finishPass();
        return;
      }
      const seg = this.segments.find((s) => t >= s.start && t <= s.end);
      if (seg) {
        const p = this.tourables.find((x) => x.name === seg.name);
        if (p) {
          const k = easeInOutCubic((t - seg.start) / (seg.end - seg.start));
          this.writeParam(p, seg.from + (seg.to - seg.from) * k);
        }
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  /** 单程走完:回位兜底(正常时各参数末段已归位,此处是 no-op 断言)→ done */
  private finishPass(): void {
    this.restoreResidue();
    this.setState("done");
  }

  /** 预设点位:量程 75% 吸附,与巡游起点同值(默认值贴着该点)时退 25% */
  private waypoint(p: NumericParam, start: number): number | null {
    for (const frac of [0.75, 0.25]) {
      const cand = snapToStep(p.min + (p.max - p.min) * frac, p.min, p.max, p.step);
      if (cand !== start) return cand;
    }
    return null;
  }

  /** 巡游写值:与手动调参完全同通道(store.set),step 吸附,同值不再重写 */
  private writeParam(p: NumericParam, raw: number): void {
    const v = snapToStep(raw, p.min, p.max, p.step);
    const last = this.lastWritten.get(p.name);
    if (last !== undefined && v === last) return;
    this.selfSet = true;
    try {
      this.store.set(p.name, v);
    } finally {
      this.selfSet = false;
    }
    this.lastWritten.set(p.name, v);
  }

  /**
   * 残余回位:对本模块最后写入、且当前值仍等于该写入(= 用户没动过)的参数,
   * 瞬时 set 回巡游前快照;用户已改动的参数绝不触碰。写完清空台账。
   */
  private restoreResidue(): void {
    for (const [name, written] of this.lastWritten) {
      const start = this.startValues.get(name);
      if (start === undefined) continue;
      const cur = this.store.get(name);
      if (jsonEq(cur, written) && !jsonEq(cur, start)) {
        this.selfSet = true;
        try {
          this.store.set(name, start);
        } finally {
          this.selfSet = false;
        }
      }
    }
    this.lastWritten = new Map();
    this.startValues = new Map();
    this.segments = [];
  }

  private setState(s: TourState): void {
    if (this.state === s) return;
    this.state = s;
    for (const fn of this.listeners) fn(s);
  }
}

/** 同页面板/舞台共享一个导览控制器的注册表(与 store 注册表同构) */
const tourRegistry = new Map<string, DemoTour>();

export function getEntryTour(entryId: string, schema: EntrySchema): DemoTour {
  let tour = tourRegistry.get(entryId);
  if (!tour) {
    tour = new DemoTour(getEntryStore(entryId, schema), schema);
    tourRegistry.set(entryId, tour);
  }
  return tour;
}
