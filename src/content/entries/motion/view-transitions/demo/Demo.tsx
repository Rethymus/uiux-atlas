import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { getEntryStore, serializeParamValue } from "@/lib/store";
import { getViewTransitionDocument, type ViewTransitionLike } from "@/lib/platform-capabilities";
import { installRecorder } from "@/lib/demo-kit/deterministic-recorder";
import type { EntrySchema } from "@/lib/types";
import { demoT, type DemoLocale, type DemoT } from "@/lib/demo-locale";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

/** 卡片表改为工厂:id/color 是机器契约(录制、refs、focus)不动,zh 字段随语言取值 */
const makeCards = (t: DemoT) => [
  { id: "coral", zh: t("珊瑚 Coral", "Coral"), color: "oklch(0.72 0.16 30)" },
  { id: "amber", zh: t("琥珀 Amber", "Amber"), color: "oklch(0.78 0.14 80)" },
  { id: "jade", zh: t("翡翠 Jade", "Jade"), color: "oklch(0.7 0.14 160)" },
  { id: "lapis", zh: t("青金 Lapis", "Lapis"), color: "oklch(0.6 0.14 260)" },
];

/** 状态机(V20 种子②;契约 = schema.behavior):idle 列表静置 / entering → 详情过渡中 / entered 详情静置 / exiting → 列表过渡中 */
type Phase = "idle" | "entering" | "entered" | "exiting";

type RecEvent = "mount" | "open" | "back";
/** 确定性录制台本(?rec):录制模式不过渡(视图过渡走文档时间线,由帧序列门禁的 scrub 轨测量),每步只是列表/详情的直切 */
const REC = { steps: 300, seed: 13, cues: [[0, "mount"], [60, "open"], [180, "back"]] as Array<[number, RecEvent]> };

/** 第 step 步的帧:视图与状态都是 step 的纯函数(不读时钟、不启动过渡) */
function recFrame(step: number): { detail: boolean; phase: Phase; event: RecEvent } {
  let event: RecEvent = "mount";
  for (const [at, ev] of REC.cues) if (at <= step) event = ev;
  const detail = event === "open";
  return { detail, phase: detail ? "entered" : "idle", event };
}

/** 录制模式 = ?rec 在场(demo-kit 共享录制面的约定):视图过渡依赖文档时间线,录制时一律直切 */
const RECORDING = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("rec");

const css = `
.vt-scene { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; padding: 4px 2px; }
.vt-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.vt-card {
  display: flex; flex-direction: column; justify-content: flex-end;
  padding: 12px; border: 0; border-radius: 12px; cursor: pointer;
  color: #0b0e13; font-size: 13px; font-weight: 600; text-align: left; /* 卡片字加深到 4.9:1(V25) */
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
}
.vt-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.vt-hero {
  flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-end;
  padding: 16px; border-radius: 14px;
  color: oklch(0.22 0.03 260);
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.22);
}
/* 主图是进入详情后的焦点落点(tabIndex=-1):键盘进入时给可见焦点环,鼠标进入不画 */
.vt-hero:focus-visible { outline: 3px solid oklch(0.22 0.03 260); outline-offset: -6px; }
.vt-hero h3 { margin: 0 0 4px; font-size: 16px; }
.vt-hero p { margin: 0 0 12px; font-size: 12px; line-height: 1.6; opacity: 0.75; }
.vt-back {
  align-self: flex-start; border: 0; border-radius: 999px; padding: 6px 16px;
  font-size: 12px; cursor: pointer;
  background: rgba(20, 24, 34, 0.72); color: #fff;
}
.vt-back:focus-visible { outline: 2px solid var(--bg); outline-offset: 2px; }
.vt-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 12px; color: var(--text-dim); }
.vt-chip { padding: 2px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); font-variant-numeric: tabular-nums; }
.vt-chip[data-phase="entering"], .vt-chip[data-phase="exiting"] { color: var(--accent); }
.vt-chip-warn { color: oklch(0.65 0.15 70); }
/* 快照动画全部可覆写:duration/easing 参数经此生效(伪元素树挂在 html 下,变量由 demo 镜像到 :root) */
::view-transition-group(*),
::view-transition-old(*),
::view-transition-new(*) {
  animation-duration: var(--vt-duration, 300ms);
  animation-timing-function: var(--vt-easing, cubic-bezier(0.4, 0, 0.2, 1));
}
/* morph 模式共享名:同一时刻至多一个元素持有(官方唯一性警告) */
.vt-name { view-transition-name: vt-card; }
`;

/**
 * 视图过渡演示:列表 ⇄ 详情的同文档过渡。
 * - duration/easing:CSS 型参数(--vt-duration/--vt-easing);::view-transition 伪元素树挂在
 *   <html> 下、不继承 .demo-stage 的变量,故 demo 把两个变量镜像到 document.documentElement,
 *   卸载时移除;
 * - mode:JS 型参数。morph=旧侧给被点卡片赋名、新侧 hero 带同名(官方:两侧不必是同一 DOM
 *   节点,过渡期间动态赋名即视为同一元素),::view-transition-group 自动补间位置/宽高;
 *   fade=全程不赋名,退化为 root 交叉淡化;
 * - 状态机(V20 种子②;打断模糊器按 data-behavior-state 逐行对拍):idle / entering / entered / exiting。
 *   DOM 在 apply 回调里同步换视图(过渡只是包装),所以 entering 期间「返回」已可用——新过渡把旧过渡
 *   跳到结尾(官方行为,demo 不排队);过渡进行中 RM 开启或组件卸载,立即 skipTransition 到终态
 *   (浏览器不会自动跳;卸载不跳会在宿主页留下一段仍在截获指针的覆盖层);
 * - 焦点随视图走:进入时焦点落到新视图的主图容器,返回时落回来源卡片,都在换视图的同一拍——
 *   被点的卡片随列表一起卸载,不接管的话焦点会掉回 body(过渡期间 ::view-transition 覆盖层
 *   截获指针,键盘是这段窗口里唯一的操作通道);
 * - 名字唯一性:发射前清空全部旧名 → 至多一个持有者;过渡结束摘名;
 * - 无 startViewTransition、prefers-reduced-motion 或录制模式时直切(apply 同步执行,功能不损失)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const CARDS = makeCards(t);
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    mode: store.get("mode") as string,
    duration: store.get("duration") as number,
    easing: store.get("easing") as [number, number, number, number],
  });
  const [params, setParams] = useState(readParams);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [supported, setSupported] = useState<boolean | null>(null);
  // RM 订阅而非只读一次:过渡进行中用户开启 RM,必须当场生效(跳到终态),不能等下次交互
  const [reduced, setReduced] = useState(false);

  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const heroRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<ViewTransitionLike | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    [store],
  );

  // duration/easing 镜像到 :root(伪元素树从 html 继承变量);卸载时清理避免残留全页
  useEffect(() => {
    const apply = () => {
      const root = document.documentElement;
      root.style.setProperty("--vt-duration", serializeParamValue(store.param("duration"), store.get("duration")));
      root.style.setProperty("--vt-easing", serializeParamValue(store.param("easing"), store.get("easing")));
    };
    apply();
    const unsub = store.subscribe(apply);
    return () => {
      unsub();
      document.documentElement.style.removeProperty("--vt-duration");
      document.documentElement.style.removeProperty("--vt-easing");
    };
  }, [store]);

  useEffect(() => {
    setSupported(typeof getViewTransitionDocument().startViewTransition === "function");
  }, []);

  // mode 切到 fade 时清掉所有遗留名(fade 全程不赋名)
  useEffect(() => {
    if (params.mode !== "morph") {
      Object.values(cardRefs.current).forEach((el) => el?.classList.remove("vt-name"));
    }
  }, [params.mode]);

  // 进行中的过渡:RM 开启即跳到终态;卸载即跳(先清 activeRef,让收尾回调不再碰已卸载组件的状态)
  useEffect(() => {
    if (reduced) activeRef.current?.skipTransition?.();
  }, [reduced]);
  useEffect(
    () => () => {
      const vt = activeRef.current;
      activeRef.current = null;
      vt?.skipTransition?.();
    },
    [],
  );

  const canTransition = supported === true && !reduced && !RECORDING;
  const doc = () => getViewTransitionDocument();

  /** 过渡收尾:finished 兑现(自然完成 / 被 RM 或卸载跳过)后摘名、落终态;被新过渡顶掉的旧过渡不收尾——
   *  否则它的摘名会把新过渡刚赋给同一张卡片的名字摘掉(打断门禁逮住:返回途中再点同一张卡,新过渡缺 morph 组) */
  const track = (vt: ViewTransitionLike, target: Phase, id: string) => {
    activeRef.current = vt;
    void vt.finished
      .catch(() => undefined)
      .finally(() => {
        if (activeRef.current !== vt) return;
        cardRefs.current[id]?.classList.remove("vt-name");
        activeRef.current = null;
        setPhase(target);
      });
  };

  const open = (id: string) => {
    // 唯一性纪律:先清空所有旧名,再给被点卡片赋名(旧快照侧;fade 全程不赋名,退化为 root 交叉淡化)
    Object.values(cardRefs.current).forEach((el) => el?.classList.remove("vt-name"));
    if (params.mode === "morph") cardRefs.current[id]?.classList.add("vt-name");
    const apply = () => {
      flushSync(() => setDetailId(id));
      heroRef.current?.focus();
    };
    if (!canTransition) {
      apply(); // 直切:不过渡、功能不损失
      cardRefs.current[id]?.classList.remove("vt-name");
      setPhase("entered");
      return;
    }
    setPhase("entering");
    track(doc().startViewTransition!(apply), "entered", id);
  };

  const close = (id: string) => {
    // hero 旧快照已带名(React class);新快照侧把同名赋给对应卡片
    const apply = () => {
      flushSync(() => setDetailId(null));
      if (params.mode === "morph") cardRefs.current[id]?.classList.add("vt-name");
      cardRefs.current[id]?.focus();
    };
    if (!canTransition) {
      apply();
      cardRefs.current[id]?.classList.remove("vt-name");
      setPhase("idle");
      return;
    }
    setPhase("exiting");
    track(doc().startViewTransition!(apply), "idle", id);
  };

  const detail = detailId ? CARDS.find((c) => c.id === detailId) : null;

  // 确定性录制(?rec,demo-kit 共享录制面):render(step) 只按台本直切视图,不启动任何过渡
  useEffect(
    () =>
      installRecorder({
        durationSteps: REC.steps,
        seed: REC.seed,
        render: async (step) => {
          const f = recFrame(step);
          setDetailId(f.detail ? "coral" : null);
          setPhase(f.phase);
          return { step, state: f.phase, event: f.event };
        },
      }),
    [],
  );

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="vt-scene" data-behavior-state={phase}>
        {detail ? (
          <div
            ref={heroRef}
            className={"vt-hero" + (params.mode === "morph" ? " vt-name" : "")}
            style={{ background: detail.color }}
            tabIndex={-1}
            role="group"
            aria-label={t(`${detail.zh} · 详情 Detail`, `${detail.zh} detail`)}
          >
            <h3>{t(`${detail.zh} · 详情 Detail`, `${detail.zh} detail`)}</h3>
            <p>
              {t(
                "morph 模式下,这张主图与列表里被点的卡片携带同一 view-transition-name—— 两者不是同一 DOM 节点,group 伪元素自动补间位置与宽高 / The hero and the clicked card share one view-transition-name; the group pseudo-element tweens position and size.",
                "In morph mode the hero and the clicked card share one view-transition-name — they are not the same DOM node; the group pseudo-element tweens position and size.",
              )}
            </p>
            <button type="button" className="vt-back" onClick={() => close(detail.id)}>
              {t("返回列表 Back to list", "Back to list")}
            </button>
          </div>
        ) : (
          <div className="vt-grid" role="group" aria-label={t("卡片列表 card list", "Card list")}>
            {CARDS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="vt-card"
                style={{ background: c.color }}
                ref={(el) => {
                  cardRefs.current[c.id] = el;
                }}
                onClick={() => open(c.id)}
              >
                {c.zh}
              </button>
            ))}
          </div>
        )}
        <div className="vt-meta">
          <span className="vt-chip" data-phase={phase}>state: {phase}</span>
          <span className="vt-chip">mode: {params.mode}</span>
          <span className="vt-chip">duration: {params.duration}ms</span>
          <span className="vt-chip">
            easing: cubic-bezier({params.easing.join(", ")})
          </span>
          {supported === false && (
            <span className="vt-chip vt-chip-warn">{t("无 startViewTransition,直切 / unsupported, hard cut", "no startViewTransition, hard cut")}</span>
          )}
          {reduced && <span className="vt-chip">{t("reduced-motion: 直切 / hard cut", "reduced-motion: hard cut")}</span>}
        </div>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
