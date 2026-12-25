import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type StackPosition = "top" | "bottom";
type PersistMode = "auto" | "manual";
type EntryMotion = "slide" | "scale";
type CardKind = "info" | "success" | "error";

interface CardData {
  id: number;
  kind: CardKind;
  title: string;
  body: string;
  /** 本卡计时总长(ms);0 = manual 档不计时 */
  durationMs: number;
  /** 剩余毫秒(100ms 步进递减;不用 Date.now,与 captureManifest 禁项一致) */
  remainingMs: number;
}

/** 卡片内容按 kind 各两条轮换(确定性,不用随机数) */
const CONTENT: Record<CardKind, Array<{ title: string; body: string }>> = {
  info: [
    {
      title: "构建完成 Build finished",
      body: "main 分支 #482 构建通过 / build #482 passed on main",
    },
    {
      title: "新版本可用 Update available",
      body: "v2.4 已发布,查看变更 / v2.4 released — see the changelog",
    },
  ],
  success: [
    {
      title: "备份完成 Backup done",
      body: "今日增量备份已上传 / today's incremental backup uploaded",
    },
    {
      title: "评论已审核 Comment approved",
      body: "待审队列清空 / review queue cleared",
    },
  ],
  error: [
    {
      title: "同步失败,需处理 Sync failed",
      body: "3 个文件未同步:重试后再清除 / 3 files pending: retry before clearing",
    },
    {
      title: "审批被退回 Approval returned",
      body: "缺发票编号,需补填 / invoice number missing",
    },
  ],
};

/** 演示计时步长(ms):递减粒度,也是时限条/倒计时读数的更新频率 */
const TICK_MS = 100;

const css = `
.ntf-stage {
  position: absolute;
  inset: 0;
  display: flex; /* V26:左列(读数 + 控件)走文档流,不再与铭牌 / 按钮互相叠印 */
  /* 注意:此处不得自声明 --ntf-width——store 把参数注入 .demo-stage,
     在子元素上重声明会整级覆盖,使 width 滑杆失去视觉效果(sheet 条目复核 A 同款教训);
     回退值写在使用点的 var() 第二参。 */
}
.ntf-page { position: absolute; inset: 0; padding: 14px 16px; opacity: 0.4; }
.ntf-page .sln {
  height: 9px; border-radius: 5px; margin-bottom: 10px;
  background: color-mix(in srgb, currentColor 14%, transparent);
}
.ntf-page .sln:nth-child(3n) { width: 70%; }
.ntf-page .sln:nth-child(3n+1) { width: 88%; }
.ntf-page .sln:nth-child(3n+2) { width: 62%; }
/* 左列:顶部 48px 让开铭牌;读数在上(超高内部滚动),控件网格钉在列底 */
.ntf-left {
  position: relative; flex: none;
  width: min(320px, 44%);
  display: flex; flex-direction: column; gap: 6px;
  padding: 48px 0 14px 16px;
  min-height: 0; box-sizing: border-box;
}
.ntf-readout {
  flex: 0 1 auto; min-height: 0;
  display: flex; flex-direction: column; gap: 5px;
  font-size: 12px; overflow: auto;
}
.ntf-badge {
  align-self: flex-start; max-width: 100%; padding: 1px 7px;
  border-radius: 999px; font-size: 10.5px; line-height: 1.4;
  border: 1px solid color-mix(in srgb, currentColor 26%, transparent);
  overflow-wrap: anywhere;
}
.ntf-badge[data-matrix="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); font-weight: 600; }
.ntf-badge[data-live="true"] { border-style: dashed; }
.ntf-rm { margin: 0; font-size: 10.5px; line-height: 1.45; color: var(--accent, #6750a4); }
.ntf-log {
  font-family: ui-monospace, "JetBrains Mono", Consolas, monospace;
  font-size: 10px; line-height: 1.5; padding: 6px 8px; border-radius: 8px;
  background: color-mix(in srgb, currentColor 7%, transparent);
  white-space: pre-wrap; overflow-wrap: anywhere;
}
.ntf-controls {
  position: static; flex: none; margin-top: auto;
  display: grid; grid-template-columns: 1fr 1fr; gap: 6px; width: 100%;
}
.ntf-controls button {
  min-height: 44px; /* 触屏目标 ≥44px */
  padding: 4px 10px; border-radius: 10px;
  border: 1px solid var(--border, #ccc);
  background: var(--bg-elev, #fff); color: var(--text, #111); /* 站内主文本 token 是 --text;--text-1 不存在,深色下退回 #111(V25)*/
  font: inherit; font-size: 12px; cursor: pointer;
}
.ntf-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.ntf-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.ntf-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 16%, transparent);
  border-color: var(--accent, #6750a4); color: var(--accent-strong, #4b74d8); font-weight: 600; /* 浅色淡底上用加深档(V26) */
}
/* 通知栈:视口贴边锚(O2③),最新卡贴边、旧卡被推离(DOM 顺序由 stackPosition 决定) */
.ntf-stack {
  position: absolute; right: 14px; z-index: 20;
  width: var(--ntf-width, 320px);
  max-width: 58%;
  display: flex; flex-direction: column; gap: 10px;
}
.ntf-stack[data-position="top"] { top: 14px; --ntf-enter: -14px; }
.ntf-stack[data-position="bottom"] { bottom: 14px; --ntf-enter: 14px; }
.ntf-card {
  background: var(--bg-elev, #fff); color: var(--text, #111);
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  padding: 10px 12px 9px;
  font-size: 12px;
}
.ntf-card[data-kind="info"] { --ntf-accent: #1677ff; }
.ntf-card[data-kind="success"] { --ntf-accent: #52c41a; }
.ntf-card[data-kind="error"] { --ntf-accent: #d64545; }
/* 入场双通道:slide=自锚定边方向(随 stackPosition),scale=原位缩放;RM 直达终态 */
@keyframes ntf-in-slide {
  from { opacity: 0; transform: translateY(var(--ntf-enter, -14px)); }
  to { opacity: 1; transform: none; }
}
@keyframes ntf-in-scale {
  from { opacity: 0; transform: scale(0.94); }
  to { opacity: 1; transform: none; }
}
.ntf-card[data-motion="slide"] { animation: ntf-in-slide 0.26s cubic-bezier(0.2, 0, 0, 1); }
.ntf-card[data-motion="scale"] { animation: ntf-in-scale 0.26s cubic-bezier(0.2, 0, 0, 1); }
.ntf-head { display: flex; align-items: center; gap: 8px; }
.ntf-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--ntf-accent); flex: none; }
.ntf-title { margin: 0; flex: 1; font-size: 12.5px; font-weight: 600; line-height: 1.4; }
.ntf-x {
  width: 44px; height: 44px; /* 触屏目标 ≥44px */
  margin: -14px -14px -14px 0;
  border: 0; background: transparent; border-radius: 10px;
  font-size: 16px; cursor: pointer; color: inherit; opacity: 0.6;
}
.ntf-x:hover { opacity: 1; color: var(--ntf-accent); }
.ntf-x:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.ntf-body { margin: 4px 0 0; line-height: 1.6; }
/* 时限条:auto 档剩余比例的可见化(纯装饰副本,aria-hidden;剩余时长以读数文本承载) */
.ntf-bar {
  height: 3px; border-radius: 2px; margin-top: 8px; overflow: hidden;
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.ntf-bar-fill {
  height: 100%; border-radius: 2px; background: var(--ntf-accent);
  transition: width 0.12s linear;
}
/* 减动效:入场直达终态(绝不停在首帧);时限条改步进更新 */
@media (prefers-reduced-motion: reduce) {
  .ntf-card { animation: none; }
  .ntf-bar-fill { transition: none; }
}
`;

/**
 * 通知卡演示(栈实现于 DemoStage 内,absolute + z-index):
 * 挂载即两张示例卡在台(默认态可见可验);推入/挤出(maxStack 溢出裁最旧)/
 * 计时(auto 档 100ms 步进真实递减,读数条倒计时 + 卡内时限条)/ 清除(manual 档唯一出口)
 * 全部真实工作;persistMode = 持久性轴格差开关(auto=O3① 现场拼出 ②-③-① toast 格语义,
 * manual=O3② 本格);卡片内容确定性轮换,不用 Date.now / Math.random。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    stackPosition: store.get("stackPosition") as StackPosition,
    maxStack: store.get("maxStack") as number,
    persistMode: store.get("persistMode") as PersistMode,
    autoDismissMs: store.get("autoDismissMs") as number,
    entryMotion: store.get("entryMotion") as EntryMotion,
    width: store.get("width") as number,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { stackPosition, maxStack, persistMode, autoDismissMs, entryMotion, width } = params;

  const [rm, setRm] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setRm(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const nextIdRef = useRef(3);
  const kindSeqRef = useRef<Record<CardKind, number>>({ info: 0, success: 1, error: 0 });

  const makeCard = (id: number, kind: CardKind, durationMs: number): CardData => {
    const n = kindSeqRef.current[kind]++;
    const c = CONTENT[kind][n % CONTENT[kind].length];
    return { id, kind, title: c.title, body: c.body, durationMs, remainingMs: durationMs };
  };

  // 默认态:两张示例卡在台(auto 档按 schema 默认 autoDismissMs 计时)
  const [cards, setCards] = useState<CardData[]>(() => {
    const d = store.get("autoDismissMs") as number;
    return [makeCard(1, "info", d), makeCard(2, "success", d)];
  });
  const [log, setLog] = useState<string[]>([
    "演示就绪 · 两张示例卡在台(顶部贴边 · 在台 2/上限 3 · auto 计时中)",
    "Ready · two seeded cards on stage (top edge · 2/3 on stage · auto timers running)",
  ]);

  const cardsRef = useRef(cards);
  cardsRef.current = cards;
  const autoMsRef = useRef(autoDismissMs);
  autoMsRef.current = autoDismissMs;

  const pushLog = (msg: string) => setLog((prev) => [msg, ...prev].slice(0, 3));

  // ── auto 档真实计时:100ms 步进递减,到点整块移除并播报(manual 档不挂时钟) ──
  useEffect(() => {
    if (persistMode !== "auto") return;
    const iv = window.setInterval(() => {
      const timing = cardsRef.current.filter((c) => c.durationMs > 0);
      if (timing.length === 0) return;
      const expired = timing.filter((c) => c.remainingMs - TICK_MS <= 0);
      if (expired.length === 0) {
        setCards((prev) =>
          prev.map((c) =>
            c.durationMs > 0
              ? { ...c, remainingMs: Math.max(0, c.remainingMs - TICK_MS) }
              : c,
          ),
        );
        return;
      }
      const ids = expired.map((c) => c.id);
      setCards((prev) => prev.filter((c) => !ids.includes(c.id)));
      pushLog(
        `计时到 ${autoMsRef.current}ms → 自动消失 ×${ids.length}(O3① 暂驻)/ timer expired → auto-dismissed (O3①)`,
      );
    }, TICK_MS);
    return () => window.clearInterval(iv);
  }, [persistMode]);

  // ── persistMode / autoDismissMs 变化:对在台卡片立即生效(首挂载跳过) ──
  const firstPersist = useRef(true);
  useEffect(() => {
    if (firstPersist.current) {
      firstPersist.current = false;
      return;
    }
    if (persistMode === "manual") {
      pushLog(
        "persistMode=manual → 计时停用,唯一出口=卡片显式清除钮(O3② 本格)/ manual: timers stopped, explicit clear is the only exit (O3②)",
      );
      return;
    }
    setCards((prev) =>
      prev.map((c) => ({ ...c, durationMs: autoMsRef.current, remainingMs: autoMsRef.current })),
    );
    pushLog(
      `persistMode=auto · autoDismissMs=${autoMsRef.current}ms → 在台卡片重新计时(O3① 暂驻)/ on-stage cards re-timed (O3①)`,
    );
  }, [persistMode, autoDismissMs]);

  // ── maxStack 变化:收紧即裁掉在台超额卡(挤出最旧) ──
  const firstCap = useRef(true);
  useEffect(() => {
    if (firstCap.current) {
      firstCap.current = false;
      return;
    }
    setCards((prev) => (prev.length > maxStack ? prev.slice(prev.length - maxStack) : prev));
    pushLog(`maxStack → ${maxStack} · 超限挤出最旧 / overflow evicts the oldest`);
  }, [maxStack]);

  const pushCard = (kind: CardKind) => {
    const willEvict = cardsRef.current.length >= maxStack ? cardsRef.current[0] : null;
    const id = nextIdRef.current++;
    const dur = persistMode === "auto" ? autoDismissMs : 0;
    setCards((prev) => {
      const list = [...prev, makeCard(id, kind, dur)];
      return list.length > maxStack ? list.slice(list.length - maxStack) : list;
    });
    pushLog(
      willEvict
        ? `推入 #${id} ${kind} · 栈满 maxStack=${maxStack} → 挤出最旧 #${willEvict.id} / stack full → oldest evicted`
        : `推入 #${id} ${kind} · 在台 ${Math.min(cardsRef.current.length + 1, maxStack)}/${maxStack} / pushed, on stage`,
    );
  };

  const clearCard = (c: CardData) => {
    setCards((prev) => prev.filter((x) => x.id !== c.id));
    pushLog(
      `#${c.id} 显式清除 → 移除(manual 档唯一出口)/ #${c.id} manually cleared → removed`,
    );
  };

  const clearAll = () => {
    setCards([]);
    pushLog("清空全部 → 显式动作 / cleared all → explicit action");
  };

  // 渲染顺序:「最新卡贴视口边」——top 锚最新卡在 DOM 首位,bottom 锚在末位
  const ordered = stackPosition === "top" ? [...cards].reverse() : cards;

  const timerCard = [...cards].reverse().find((c) => c.durationMs > 0);
  const axesText = `O1② 非模态 · O2③ 视口贴边锚 · ${
    persistMode === "manual" ? "O3② 需手动清除(本格)" : "O3① 暂驻计时(auto)"
  }`;
  const matrixText =
    persistMode === "manual"
      ? "矩阵 overlay ②-③-②(notification 本格)"
      : "矩阵 overlay ②-③-② 同格 · auto → 现场拼出 ②-③-① toast 格语义";
  const timerText = timerCard
    ? `最新计时卡 #${timerCard.id} 剩余 ${(timerCard.remainingMs / 1000).toFixed(1)}s / autoDismissMs=${autoDismissMs}ms(演示值)`
    : persistMode === "manual"
      ? "计时停用(manual)· 唯一出口=显式清除 / timers stopped (manual)"
      : "在台无计时卡 / no timed card on stage";
  const stackText = cards.some((c) => c.durationMs === 0)
    ? `在台 ${cards.length} / 上限 ${maxStack} · 溢出策略:挤出最旧 · 含 manual 卡(不计时)`
    : `在台 ${cards.length} / 上限 ${maxStack} · 溢出策略:挤出最旧`;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="ntf-stage">
        <div className="ntf-page" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <div key={i} className="sln" />
          ))}
        </div>
        <div className="ntf-left">
        <div className="ntf-readout" role="group" tabIndex={0} aria-label="读数条 Readouts">
          <span className="ntf-badge" data-matrix="true">
            {matrixText}
          </span>
          <span className="ntf-badge">{axesText}</span>
          <span className="ntf-badge">{stackText}</span>
          <span className="ntf-badge" data-live={timerCard ? "true" : undefined}>
            {timerText}
          </span>
          <span className="ntf-badge">
            width={width}px(--ntf-width)· 入场={entryMotion} · 锚={stackPosition}
          </span>
          {rm && (
            <p className="ntf-rm">
              减动效生效:入场直达终态,时限条步进更新,剩余时长以本读数播报 / reduced-motion:
              instant final states; the time bar updates stepwise and remaining time is reported
              here.
            </p>
          )}
          <div className="ntf-log" role="status" aria-live="polite">
            {log.map((line, i) => (
              <span key={`${i}-${line.slice(0, 10)}`} style={{ display: "block" }}>
                {line}
              </span>
            ))}
          </div>
        </div>
        <div className="ntf-controls" role="group" aria-label="演示控制 Demo controls">
          <button type="button" onClick={() => pushCard("info")}>
            推入 info Push
          </button>
          <button type="button" onClick={() => pushCard("success")}>
            推入 success Push
          </button>
          <button type="button" onClick={() => pushCard("error")}>
            推入 error Push
          </button>
          <button
            type="button"
            aria-pressed={persistMode === "manual"}
            onClick={() =>
              store.set("persistMode", persistMode === "auto" ? "manual" : "auto")
            }
          >
            {persistMode === "auto" ? "切手动清除 manual" : "切自动消失 auto"}
          </button>
          <button
            type="button"
            aria-pressed={stackPosition === "bottom"}
            onClick={() =>
              store.set("stackPosition", stackPosition === "top" ? "bottom" : "top")
            }
          >
            {stackPosition === "top" ? "切底部锚 bottom" : "切顶部锚 top"}
          </button>
          <button type="button" onClick={clearAll}>
            清空全部 Clear all
          </button>
        </div>
        </div>
        <div
          className="ntf-stack"
          data-position={stackPosition}
          aria-label="通知栈 Notification stack"
        >
          {ordered.map((c) => (
            <section
              key={c.id}
              className="ntf-card"
              data-kind={c.kind}
              data-motion={entryMotion}
              role={c.kind === "error" ? "alert" : "status"}
              aria-label={`${c.kind}:${c.title}`}
            >
              <div className="ntf-head">
                <span className="ntf-dot" aria-hidden="true" />
                <h3 className="ntf-title">{c.title}</h3>
                <button
                  type="button"
                  className="ntf-x"
                  aria-label={`清除这条通知:${c.title} / Clear this notification: ${c.title}`}
                  onClick={() => clearCard(c)}
                >
                  ×
                </button>
              </div>
              <p className="ntf-body">{c.body}</p>
              {c.durationMs > 0 && (
                <span className="ntf-bar" aria-hidden="true">
                  <span
                    className="ntf-bar-fill"
                    style={{ width: `${(c.remainingMs / c.durationMs) * 100}%` } as CSSProperties}
                  />
                </span>
              )}
            </section>
          ))}
        </div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
