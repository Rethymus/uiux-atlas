import { useEffect, useRef, useState } from "react";
import type { AnimationEvent, CSSProperties } from "react";
import { getEntryStore } from "@/lib/store";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

type Theme = "light" | "dark";
type Direction = "left" | "right" | "alternate";
type Phase = "idle" | "out" | "in";

interface FlipParams {
  stagger: number;
  duration: number;
  direction: Direction;
}

/* 六张卡各演示一个主题角色:色块用该角色的角色变量取色,翻面时两套配色一起换 */
const ROLES: { zh: string; en: string; varName: string }[] = [
  { zh: "Surface 表面", en: "Surface", varName: "--tf-card" },
  { zh: "On-Surface 表面文字", en: "On-Surface", varName: "--tf-fg" },
  { zh: "Primary 主色", en: "Primary", varName: "--tf-accent" },
  { zh: "Primary Container 主色容器", en: "Primary Container", varName: "--tf-accent-c" },
  { zh: "Surface Variant 表面变体", en: "Surface Variant", varName: "--tf-variant" },
  { zh: "Outline 描边", en: "Outline", varName: "--tf-line" },
];
const N = ROLES.length; // n = 6:总时长 = duration + (n − 1) × stagger

const css = `
.tf-scene {
  position: absolute; inset: 0; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
  padding: 8px;
  background: var(--fx-bg); color: var(--fx-fg);
}
/* 主题变量只作用于舞台内部(data-fx-theme 开关),不动站点主题 */
.tf-scene[data-fx-theme="light"] {
  --fx-bg: #f2efe8; --fx-card: #ffffff; --fx-fg: #1f2430;
  --fx-muted: #626b7a; --fx-accent: #6d4fe0; --fx-line: #dcd7cd;
}
.tf-scene[data-fx-theme="dark"] {
  --fx-bg: #14161b; --fx-card: #21252d; --fx-fg: #eceff5;
  --fx-muted: #9aa2b1; --fx-accent: #b3a1ff; --fx-line: #3c434e;
}
.tf-grid {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px;
  width: min(520px, calc(100% - 24px));
  perspective: 900px; /* 六张卡共享一个灭点 */
}
.tf-card {
  display: flex; flex-direction: column; gap: 8px; padding: 12px;
  border: 1px solid var(--tf-line); border-radius: 14px;
  background: var(--tf-card); color: var(--tf-fg);
  transform: rotateY(0deg);
  transform-style: preserve-3d;
  backface-visibility: hidden;
}
/* 单面元素:两套配色变量表由 data-face 驱动(演示配色,文字对比按两套面分别核对) */
.tf-card[data-face="light"] {
  --tf-card: #ffffff; --tf-fg: #1f2430; --tf-line: #dcd7cd; --tf-muted: #626b7a;
  --tf-accent: #6d4fe0; --tf-accent-c: #e6ddff; --tf-variant: #ece8f0;
}
.tf-card[data-face="dark"] {
  --tf-card: #21252d; --tf-fg: #eceff5; --tf-line: #3c434e; --tf-muted: #9aa2b1;
  --tf-accent: #b3a1ff; --tf-accent-c: #3d3163; --tf-variant: #2b303a;
}
/* 两段翻转(曲线/不对称时序出处:调研 20§6.5,加速出 / 减速进 = M3 §5 原则):
   --tf-half-out 默认 200ms(40%)、--tf-half-in 默认 300ms(60%),随 duration 等比缩放 */
.tf-card[data-phase="out"] { animation: tf-out var(--tf-half-out) cubic-bezier(0.4, 0, 1, 1) forwards; }
.tf-card[data-phase="in"] { animation: tf-in var(--tf-half-in) cubic-bezier(0, 0, 0.2, 1) forwards; }
@keyframes tf-out { to { transform: rotateY(calc(var(--tf-sign) * 90deg)); } }
@keyframes tf-in {
  from { transform: rotateY(calc(var(--tf-sign) * 90deg)); }
  to { transform: rotateY(0deg); }
}
.tf-swatch { height: 34px; border-radius: 8px; border: 1px solid var(--tf-line); }
.tf-role { font-size: 12.5px; font-weight: 650; }
.tf-var { font-family: var(--font-mono); font-size: 10.5px; color: var(--tf-muted); }
.tf-meta { margin: 0; font-family: var(--font-mono); font-size: 11px; color: var(--fx-muted); text-align: center; padding: 0 12px; }
.tf-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 2;
  padding: 6px 14px; border: 1px solid var(--fx-line); border-radius: 999px;
  background: var(--fx-card); color: var(--fx-fg);
  font-size: 12px; cursor: pointer;
}
.tf-toggle:focus-visible { outline: 2px solid var(--fx-accent); outline-offset: 2px; }
@media (max-width: 900px) {
  .tf-scene { position: relative; min-height: 320px; padding: var(--plate-h, 40px) 8px 10px; }
}
@media (max-width: 640px) {
  .tf-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
/* reduced-motion 双保险:JS 已瞬时换面;万一有相位残留也绝不动画 */
@media (prefers-reduced-motion: reduce) {
  .tf-card { animation: none !important; }
}
`;

/**
 * 元素级翻转换肤演示:六张卡逐张错峰,绕纵轴(rotateY)翻到 90° 侧棱时换肤再翻回。
 * stagger / duration / direction 为 JS 型参数——订阅 store 后驱动:
 * - 单面元素 + data-face 两套配色表;换面挂在转出段 animationend(恰好 90° 侧棱,
 *   宽度为 0),同一批次内接转回段——不靠猜时长的 setTimeout;
 * - 总时长 = duration + (n − 1) × stagger(n=6),data-fx-duration 写实际值;
 * - 中断(动画进行中再次点击)= 清全部计时器、所有卡瞬时落平并归位到中断前主题
 *   (= 旧编排终态,语义同 Chrome 文档「新过渡开始时旧过渡跳到结尾」,调研 20a§S8),
 *   再从该状态错峰翻向新目标——不停在半途;
 * - prefers-reduced-motion:时长视作 0——点击瞬时换面,无旋转(调研 20§5/C39)。
 * 曲线与时序出处:调研 20§6.5(加速出/减速进、200/300 不对称,M3 §5 原则)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = (): FlipParams => ({
    stagger: store.get("stagger") as number,
    duration: store.get("duration") as number,
    direction: store.get("direction") as Direction,
  });
  const [params, setParams] = useState<FlipParams>(readParams);
  const [theme, setTheme] = useState<Theme>("light");
  const [phases, setPhases] = useState<Phase[]>(() => Array(N).fill("idle") as Phase[]);
  const [faces, setFaces] = useState<Theme[]>(() => Array(N).fill("light") as Theme[]);
  const [reduced, setReduced] = useState(false);
  const timersRef = useRef<number[]>([]);
  const targetRef = useRef<Theme>("light");

  // JS 型参数 → demo:订阅 store
  useEffect(() => store.subscribe(() => setParams(readParams())), [store]);

  // prefers-reduced-motion 动态跟随(调研 §5:matchMedia 变化即时生效)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  // 卸载兜底:清计时器
  useEffect(() => () => clearTimers(), []);

  // 时间结构:转出 40%(默认 200ms)+ 转回 60%(默认 300ms),出处调研 20§6.5 的 200/300
  const halfOut = Math.round(params.duration * 0.4);
  const halfIn = params.duration - halfOut;
  const total = params.duration + (N - 1) * params.stagger; // 总时长公式

  const signOf = (i: number) =>
    params.direction === "left" ? -1 : params.direction === "right" ? 1 : i % 2 === 0 ? 1 : -1;

  // 参数改动:终止进行中的编排——全部卡瞬时落平、归位到当前舞台主题,不留半途
  useEffect(() => {
    clearTimers();
    setPhases(Array(N).fill("idle") as Phase[]);
    setFaces(Array(N).fill(targetRef.current) as Theme[]);
  }, [params.stagger, params.duration, params.direction]);

  // reduced-motion 开启瞬间:同样瞬时归位
  useEffect(() => {
    if (!reduced) return;
    clearTimers();
    setPhases(Array(N).fill("idle") as Phase[]);
    setFaces(Array(N).fill(targetRef.current) as Theme[]);
    setTheme(targetRef.current);
  }, [reduced]);

  const toggle = () => {
    const from = targetRef.current;
    const target: Theme = from === "light" ? "dark" : "light";
    targetRef.current = target;
    clearTimers();
    setTheme(target); // 契约:点击即切换 data-fx-theme
    if (reduced) {
      // 时长视作 0:瞬时完成
      setPhases(Array(N).fill("idle") as Phase[]);
      setFaces(Array(N).fill(target) as Theme[]);
      return;
    }
    // 中断 = 旧编排跳到终态:全部卡归位 from 面(已在那里的不动,没翻到的瞬时补上),
    // 再从该状态错峰翻向新目标
    setPhases(Array(N).fill("idle") as Phase[]);
    setFaces(Array(N).fill(from) as Theme[]);
    ROLES.forEach((_, i) => {
      timersRef.current.push(
        window.setTimeout(() => {
          setPhases((p) => p.map((v, j) => (j === i ? "out" : v)));
        }, i * params.stagger),
      );
    });
  };

  // 转出段结束(恰好 90° 侧棱)→ 同一批次内换面 + 接转回段;转回段结束 → 归位 idle
  const onAnimEnd = (e: AnimationEvent<HTMLDivElement>) => {
    const card = e.target as HTMLElement;
    if (!card.classList.contains("tf-card")) return;
    const i = Number(card.dataset.index);
    if (card.dataset.phase === "out") {
      const target = targetRef.current;
      setPhases((p) => p.map((v, j) => (j === i ? "in" : v)));
      setFaces((f) => f.map((v, j) => (j === i ? target : v)));
    } else if (card.dataset.phase === "in") {
      setPhases((p) => p.map((v, j) => (j === i ? "idle" : v)));
    }
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div
        className="tf-scene"
        data-fx-stage=""
        data-fx-theme={theme}
        data-fx-duration={reduced ? 0 : total}
        style={{ "--tf-half-out": `${halfOut}ms`, "--tf-half-in": `${halfIn}ms` } as CSSProperties}
      >
        <div className="tf-grid" onAnimationEnd={onAnimEnd}>
          {ROLES.map((role, i) => (
            <div
              key={role.varName}
              className="tf-card"
              data-index={i}
              data-face={faces[i]}
              data-phase={phases[i]}
              style={{ "--tf-sign": signOf(i) } as CSSProperties}
            >
              <i className="tf-swatch" style={{ background: `var(${role.varName})` }} />
              <span className="tf-role">{t(role.zh, role.en)}</span>
              <span className="tf-var">{role.varName}</span>
            </div>
          ))}
        </div>
        <p className="tf-meta">
          {t(
            `n=${N} · 单卡 ${params.duration}ms(转出 ${halfOut} + 转回 ${halfIn})· 错峰 ${params.stagger}ms · 总时长 ${total}ms = duration + (n−1)×stagger`,
            `n=${N} · ${params.duration}ms per card (out ${halfOut} + in ${halfIn}) · stagger ${params.stagger}ms · total ${total}ms = duration + (n−1)×stagger`,
          )}
        </p>
        <button
          type="button"
          className="tf-toggle"
          data-fx-toggle
          aria-pressed={theme === "dark"}
          onClick={toggle}
        >
          {t("切换主题 Toggle theme", "Toggle theme")}
        </button>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
