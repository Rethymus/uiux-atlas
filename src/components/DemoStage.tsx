import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { getEntryStore, serializeParamValue } from "@/lib/store";
import { getEntryTour } from "@/lib/demo-tour";
import { applyShareHash } from "@/lib/shareLink";
import type { EntrySchema } from "@/lib/types";
import ContrastChecker from "@/components/ContrastChecker";
import { BehaviorTimeline } from "@/components/BehaviorTimeline";

interface DemoStageProps {
  entryId: string;
  schema: EntrySchema;
  children?: ReactNode;
}

/**
 * 演示舞台(.demo-stage):容器本身即 CSS 变量注入点。
 * 挂载时把节点交给 store.setRoot,所有 cssVar 型参数立即落到该节点上;
 * 卸载时归还 null,避免残留对已卸载节点的引用。
 * Demo 组件把舞台内容作为 children 放进来,即可被参数面板实时驱动。
 *
 * 舞台观感(spec §2.4 radius-xl 舞台 + §6-1 网格底/聚光,样式在 global.css):
 * 左上角叠加舞台铭牌(stage-plate,条目名 + 分类色点,纯装饰 aria-hidden);
 * demo 侧右上工具/左下说明为既定占位,左上是空档;hero 舞台已有
 * hero-stage-tag,由 `.hero-live .stage-plate { display: none }` 让位。
 *
 * 挂载时解析分享参数链接(location.hash 的 #s=name=value&…):
 * 仅恢复 schema 中存在的参数,逐参数 store.set(src/lib/shareLink.ts);
 * 解析失败/非法值自动跳过,不影响默认参数。
 *
 * color 分类两条目(oklch-workflow / wcag-contrast)额外内嵌对比度校验
 * 附加面板(ContrastChecker,舞台右下角可收起),不动这两条目的 schema 与 demo。
 *
 * 闲置自动导览(调研 22§7 R2-2):挂载时把舞台元素交给共享控制器
 * getEntryTour(src/lib/demo-tour.ts)做 IntersectionObserver 门控目标——
 * 条目页闲置 4s 后参数面板缓慢巡游(store.set 通道,与手动调参同路径),
 * 任何 pointerdown/keydown/focus 立即停且本页不再自启;RM 全停。
 * 本组件只负责挂/卸,行为细节与可观测标记(data-tour-active)见 ParamPanel。
 *
 * SJ-04(视觉评审·V7):cssVar 型参数此前仅在挂载后的 useEffect(store.setRoot →
 * applyAll)才落到 .demo-stage 上——首帧绘制早于 effect,demo 配方里所有依赖
 * var(--xxx-*) 的声明在那一帧「invalid at computed-value time」整条失效
 * (静态色还在、变量面全透明:糖果果冻风舞台曾只剩网格纸)。现于渲染期把
 * schema 各 cssVar 参数的官方默认值序列化成内联 style 挂在舞台元素上:
 * SSR HTML / 首帧即有变量,.effect 再以同一 setProperty 接管(默认值一致,
 * 分享 hash / 用户调参照常覆盖)。序列化复用 store 的 serializeParamValue,
 * 与 setRoot 后写入的值逐字相同。
 */
export default function DemoStage({ entryId, schema, children }: DemoStageProps) {
  const store = getEntryStore(entryId, schema);
  const rootRef = useRef<HTMLDivElement>(null);
  const withChecker = entryId === "color/oklch-workflow" || entryId === "color/wcag-contrast";
  const behavior = schema.behavior;

  const defaultVarsStyle = Object.fromEntries(
    schema.params
      .filter((p) => p.cssVar)
      .map((p) => [p.cssVar as string, serializeParamValue(p, p.default)]),
  ) as CSSProperties;

  useEffect(() => {
    const el = rootRef.current;
    store.setRoot(el);
    applyShareHash(store, schema);
    const tour = getEntryTour(entryId, schema);
    tour.attach(el); // IO 门控目标 = 演示区本体(不在视口内不自播)
    return () => {
      tour.detach();
      store.setRoot(null);
    };
  }, [store, schema, entryId]);

  const locale: "zh" | "en" =
    typeof document !== "undefined" && document.documentElement.lang === "en" ? "en" : "zh";

  return (
    <div ref={rootRef} className="demo-stage" style={defaultVarsStyle}>
      <span className="stage-plate" aria-hidden="true">
        <span className="stage-plate-dot" />
        {schema.name}
      </span>
      {children}
      {withChecker && <ContrastChecker entryId={entryId} schema={schema} locale={locale} />}
      {behavior && behavior.timeline && (
        <>
          <style>{bhCss}</style>
          <BehaviorTimeline behavior={behavior} locale={locale} />
        </>
      )}
    </div>
  );
}

const bhCss = `
.bh-timeline { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 10px 16px 4px; padding: 8px 12px; border: 1px solid var(--border); border-radius: 8px; background: var(--bg-raised); }
.bh-btn { min-width: 40px; min-height: 40px; padding: 0 10px; border: 1px solid var(--border-strong); border-radius: 6px; background: var(--bg); color: var(--text); font-size: 14px; cursor: pointer; }
.bh-btn:hover { border-color: var(--accent); }
.bh-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.bh-scrub { flex: 1 1 160px; min-height: 40px; accent-color: var(--accent); }
.bh-t { font-size: 12px; color: var(--text-mute); font-variant-numeric: tabular-nums; min-width: 56px; }
.bh-state { flex: 1 1 100%; margin: 0; font-size: 12px; color: var(--text); }
.visually-hidden-bh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`;
