import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { demoT, type DemoLocale, type DemoT } from "@/lib/demo-locale";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

interface TabDef {
  key: string;
  label: string;
  heading: string;
  title: string;
  body: string;
  rows: string[];
}

/** 文案常量(V33 本地化):改为接收 t 的工厂,组件体内调用 */
const makeTabs = (t: DemoT): TabDef[] => [
  {
    key: "overview",
    label: t("组件总览", "Overview"),
    heading: t("组件总览 Overview", "Overview"),
    title: "Overview",
    body: t(
      "标签页把平级内容收进同一视图:一条标签轴 + 一块面板,切换不离开当前页面。 Tabs fold peer content into one view: a tab axis plus one panel, switching without leaving the page.",
      "Tabs fold peer content into one view: a tab axis plus one panel, switching without leaving the page.",
    ),
    rows: [
      t("同视图平级切换 Peer switching", "Peer switching"),
      t("内容预载即换显隐 Preloaded panels", "Preloaded panels"),
      t("轴上承载计数与状态 Counts on tabs", "Counts on tabs"),
    ],
  },
  {
    key: "spec",
    label: t("设计规范", "Design spec"),
    heading: t("设计规范 Design spec", "Design spec"),
    title: "Design spec",
    body: t(
      "线式以滑动指示条标记活动项;卡片式以边框卡片承载,活动卡与面板连成一体。 Line style marks the active tab with a sliding ink bar; card style uses bordered tabs that merge into the panel.",
      "Line style marks the active tab with a sliding ink bar; card style uses bordered tabs that merge into the panel.",
    ),
    rows: ["type=line → ink bar", "type=card → bordered tabs", "animated → ink slide + pane fade"],
  },
  {
    key: "code",
    label: t("键盘交互", "Keyboard"),
    heading: t("键盘交互 Keyboard", "Keyboard"),
    title: "Keyboard",
    body: t(
      "方向键在标签间漫游;内容已预载时选中随焦点(自动激活),Home/End 跳到首尾。 Arrow keys rove across tabs; with preloaded content selection follows focus (auto-activation), Home/End jump to the ends.",
      "Arrow keys rove across tabs; with preloaded content selection follows focus (auto-activation), Home/End jump to the ends.",
    ),
    rows: [
      t("← →(top)/ ↑ ↓(left) 漫游", "← →(top)/ ↑ ↓(left) rove"),
      t("Home / End 首尾", "Home / End jump to the ends"),
      t("Esc 无需处理——焦点常驻标签轴", "Esc needs no handling — focus stays on the tab axis"),
    ],
  },
];

const css = `
.tb-scene { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 20px; }
.tb-frame {
  width: min(660px, 100%);
  display: flex; flex-direction: column;
  background: #fff;
  color: rgba(0, 0, 0, 0.88); /* antd 中性文字 88%(06-antdesign.md §2.3-⑤) */
  border: 1px solid #f0f0f0; /* colorBorderSecondary */
  border-radius: 10px;
  box-shadow: 0 6px 16px 0 rgba(0,0,0,0.08), 0 3px 6px -4px rgba(0,0,0,0.12), 0 9px 28px 8px rgba(0,0,0,0.05);
  overflow: visible;
  animation: tb-frame-in 0.4s cubic-bezier(0.215, 0.61, 0.355, 1) both;
}
.tb-scene[data-position="left"] .tb-frame { flex-direction: row; align-items: stretch; }
.tb-list {
  position: relative;
  display: flex; align-items: center; gap: 4px;
  padding: 0 12px; margin: 0; flex-shrink: 0;
}
.tb-scene[data-position="left"] .tb-list { flex-direction: column; align-items: stretch; padding: 12px 0; min-width: 128px; }
.tb-list[data-type="line"] { border-bottom: 1px solid #f0f0f0; }
.tb-scene[data-position="left"] .tb-list[data-type="line"] { border-bottom: 0; border-right: 1px solid #f0f0f0; }
.tb-tab {
  border: 0; background: none; cursor: pointer;
  padding: 10px 14px; font-size: 14px; font-family: inherit;
  color: rgba(0, 0, 0, 0.65); /* colorTextSecondary 65%(§2.3-⑤) */
  border-radius: 6px 6px 0 0; white-space: nowrap;
}
.tb-tab:hover { color: #4096ff; } /* 蓝板第 5 阶(§1.2) */
.tb-tab:focus-visible { outline: 2px solid #1677ff; outline-offset: -2px; border-radius: 6px; }
.tb-tab[aria-selected="true"] { color: #1677ff; } /* colorPrimary seed */
.tb-ink {
  position: absolute; left: 0; top: 0; width: 0; height: 2px;
  background: #1677ff; pointer-events: none;
}
.tb-list[data-animated="on"] .tb-ink {
  transition: transform 0.2s cubic-bezier(0.215, 0.61, 0.355, 1), width 0.2s cubic-bezier(0.215, 0.61, 0.355, 1),
    height 0.2s cubic-bezier(0.215, 0.61, 0.355, 1); /* motionDurationMid + motionEaseOut */
}
.tb-list[data-type="card"] .tb-ink { display: none; }
.tb-list[data-type="card"] .tb-tab {
  border: 1px solid #d9d9d9; /* colorBorder */
  background: #fafafa;
}
.tb-list[data-type="card"] .tb-tab:hover { color: #1677ff; background: rgba(0, 0, 0, 0.04); }
.tb-list[data-type="card"] .tb-tab[aria-selected="true"] {
  background: #fff; border-bottom-color: #fff; color: #1677ff; position: relative; z-index: 1;
}
.tb-scene[data-position="left"] .tb-list[data-type="card"] .tb-tab { border-radius: 6px 0 0 6px; margin-bottom: -1px; }
.tb-scene[data-position="left"] .tb-list[data-type="card"] .tb-tab[aria-selected="true"] { border-right-color: #fff; }
.tb-panel {
  padding: 16px 20px 14px; min-height: 168px; background: #fff; border-radius: 0 0 10px 10px; flex: 1;
}
.tb-list[data-type="card"] + .tb-panel { border-top: 1px solid #d9d9d9; border-radius: 0; margin-top: 0; }
.tb-scene[data-position="left"] .tb-list[data-type="card"] + .tb-panel { border-top: 0; border-left: 1px solid #d9d9d9; margin-left: 0; }
.tb-scene[data-type="card"] .tb-frame[data-type="card"] { overflow: hidden; }
.tb-panel[data-anim="on"] { animation: tb-pane-in 0.2s cubic-bezier(0.215, 0.61, 0.355, 1) both; }
.tb-panel h4 { margin: 0 0 8px; font-size: 15px; font-weight: 650; }
.tb-panel > p { margin: 0 0 10px; font-size: 13px; line-height: 1.7; color: rgba(0, 0, 0, 0.65); }
.tb-row {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; padding: 7px 10px; border-radius: 6px; background: #f5f5f5; margin-bottom: 6px;
}
.tb-row::before { content: ""; width: 6px; height: 6px; border-radius: 999px; background: #1677ff; flex-shrink: 0; }
.tb-hint { font-size: 12px; color: rgba(0, 0, 0, 0.66); margin-top: 10px; } /* 白底 7:1(V25) */
@keyframes tb-frame-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@keyframes tb-pane-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) {
  .tb-frame { animation: none; }
  .tb-panel[data-anim="on"] { animation: none; }
  .tb-list[data-animated="on"] .tb-ink { transition: none; }
}
/* V27 窄屏档:场景改文档流随内容长高——单栏档舞台只有 320 高,标签框架(标签轴 + 面板三行)在 360 档约 500 高,
   居中后上下各被裁掉一截 */
@media (max-width: 900px) {
  .tb-scene { position: static; width: 100%; padding: 12px 16px 16px; }
}
/* V27 手机档:五个标签(14px、左右各 14px 内边距、不换行)约 310px 宽,比 262px 宽的标签框架还宽 → 标签轴自身横向滚动(墨条随轴走) */
@media (max-width: 640px) {
  /* V31 窄屏:标签轴仍整条横滚——墨条按 offsetLeft 单行测量,换行会把墨条甩到错误行;原先滚动条被关掉,
     360 档只露 2 个半标签且无任何提示(触屏上滚动条本就不常显)→ 补一条右缘 28px 渐隐带(同 components/menubar):
     mask 作用在滚动口上;支持 scroll() 时间线的浏览器里滚到头渐隐带移出。竖排标签轴不横滚,不挂 */
  .tb-scene:not([data-position="left"]) .tb-list {
    overflow-x: auto;
    scrollbar-width: thin;
    mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent);
    mask-size: calc(100% + 28px) 100%;
    mask-repeat: no-repeat;
    mask-position: -28px 0;
  }
  @supports (animation-timeline: scroll()) {
    .tb-scene:not([data-position="left"]) .tb-list {
      animation: tb-edge-fade linear both;
      animation-timeline: scroll(self inline);
    }
  }
  .tb-tab { flex: none; }
  /* V32:左位(position=left)在 360 档——竖排标签轴最小宽 128px,面板最小内容宽 136px,比 212px 宽的框架宽 53px,
     面板右缘被舞台裁掉 12px、正文只剩 7–8 个字一行(实测)。框架改上下堆叠:标签轴仍是纵向语义(列、竖向墨条、
     ↑ ↓ 漫游不变),只占自身内容高;面板占满框架宽。卡片式的连体边框随之从左右缘改到上下缘(同顶位的写法) */
  .tb-scene[data-position="left"] .tb-frame { flex-direction: column; }
  .tb-scene[data-position="left"] .tb-list { min-width: 0; padding: 0 12px; }
  .tb-scene[data-position="left"] .tb-list[data-type="line"] { border-right: 0; border-bottom: 1px solid #f0f0f0; }
  .tb-scene[data-position="left"] .tb-list[data-type="card"] { border-bottom: 1px solid #d9d9d9; }
  .tb-scene[data-position="left"] .tb-list[data-type="card"] .tb-tab { border-radius: 6px 6px 0 0; margin-bottom: 0; }
  .tb-scene[data-position="left"] .tb-list[data-type="card"] .tb-tab[aria-selected="true"] { border-right-color: #d9d9d9; border-bottom-color: #fff; }
  .tb-scene[data-position="left"] .tb-list[data-type="card"] + .tb-panel { border-top: 0; border-left: 0; }
  /* 墨条原先贴在标签轴右缘(侧栏式,紧挨右侧面板);堆叠后标签轴通栏,墨条要回到活动标签的左缘、标签左对齐。
     墨条的 left / right 是内联样式,要 !important 才盖得过 */
  .tb-scene[data-position="left"] .tb-ink { right: auto !important; left: 0 !important; }
  .tb-scene[data-position="left"] .tb-tab { text-align: left; }
}
@keyframes tb-edge-fade {
  to { mask-position: 0 0; }
}
`;

/**
 * 标签页演示:position 切标签轴方位,type 切线条/卡片形态,animated 开关切换动效。
 * 三个参数均为 JS 型(demo 订阅 store);标签轴实现 APG tabs 语义——roving tabindex、
 * 方向键漫游、内容已预载故采用选中随焦点的自动激活(调研 07§11)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const tabs = makeTabs(t);
  const store = getEntryStore(entryId, schema);
  const [position, setPosition] = useState(() => store.get("position") as string);
  const [type, setType] = useState(() => store.get("type") as string);
  const [animated, setAnimated] = useState(() => store.get("animated") as string);
  const [active, setActive] = useState(tabs[0].key);
  const [ink, setInk] = useState({ x: 0, size: 0 });
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const listRef = useRef<HTMLDivElement>(null);
  // V31:布局变化(字体换入 / 容器变宽)后由 ResizeObserver 拨动的重算计数
  const [tick, setTick] = useState(0);

  useEffect(
    () =>
      store.subscribe(() => {
        setPosition(store.get("position") as string);
        setType(store.get("type") as string);
        setAnimated(store.get("animated") as string);
      }),
    [store],
  );

  // 指示条对齐活动标签(线条式);卡片式不渲染指示条。tick:RO 报布局变化后补一次重算
  useEffect(() => {
    const el = tabRefs.current[active];
    if (!el || type !== "line") return;
    if (position === "top") setInk({ x: el.offsetLeft, size: el.offsetWidth });
    else setInk({ x: el.offsetTop, size: el.offsetHeight });
  }, [active, position, type, tick]);

  // V31:布局变化(字体换入 / 容器变宽)不触发 React 状态,指示条会留在旧位——
  // 盯住标签轴与各标签的盒子变化补一次重算(gooey-tabs 同款;无 RO 的环境跳过)
  useEffect(() => {
    const list = listRef.current;
    if (typeof ResizeObserver === "undefined" || !list) return;
    const ro = new ResizeObserver(() => setTick((n) => n + 1));
    ro.observe(list);
    for (const el of Object.values(tabRefs.current)) if (el) ro.observe(el);
    return () => ro.disconnect();
  }, [active, position, type]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const idx = tabs.findIndex((tab) => tab.key === active);
    let target = -1;
    const nextKey = position === "top" ? "ArrowRight" : "ArrowDown";
    const prevKey = position === "top" ? "ArrowLeft" : "ArrowUp";
    if (e.key === nextKey) target = (idx + 1) % tabs.length;
    else if (e.key === prevKey) target = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = tabs.length - 1;
    if (target >= 0) {
      e.preventDefault();
      const key = tabs[target].key;
      setActive(key); // 内容已预载 → 选中随焦点(APG 自动激活,调研 07§11)
      tabRefs.current[key]?.focus();
    }
  };

  const activeDef = tabs.find((tab) => tab.key === active)!;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="tb-scene" data-position={position} data-type={type}>
        <div className="tb-frame" data-type={type}>
          <div
            ref={listRef}
            className="tb-list"
            role="tablist"
            aria-label={t("详情分区 Detail sections", "Detail sections")}
            data-type={type}
            data-animated={animated}
            aria-orientation={position === "left" ? "vertical" : undefined}
            onKeyDown={onKeyDown}
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                ref={(el) => {
                  tabRefs.current[tab.key] = el;
                }}
                type="button"
                role="tab"
                id={`tb-tab-${tab.key}`}
                aria-selected={active === tab.key}
                aria-controls={`tb-panel-${tab.key}`}
                tabIndex={active === tab.key ? 0 : -1}
                className="tb-tab"
                title={tab.title}
                onClick={() => setActive(tab.key)}
              >
                {tab.label}
              </button>
            ))}
            {type === "line" && (
              <span
                className="tb-ink"
                aria-hidden="true"
                style={
                  position === "top"
                    ? { transform: `translateX(${ink.x}px)`, width: ink.size, top: "auto", bottom: -1 }
                    : { transform: `translateY(${ink.x}px)`, height: ink.size, left: "auto", right: -1, width: 2 }
                }
              />
            )}
          </div>
          <div
            key={activeDef.key}
            className="tb-panel"
            data-anim={animated}
            role="tabpanel"
            id={`tb-panel-${activeDef.key}`}
            aria-labelledby={`tb-tab-${activeDef.key}`}
            tabIndex={0}
          >
            <h4>{activeDef.heading}</h4>
            <p>{activeDef.body}</p>
            {activeDef.rows.map((r) => (
              <div key={r} className="tb-row">
                {r}
              </div>
            ))}
            <div className="tb-hint">{t("方向键 / Home / End 可切换 · 面板内容已预载 Arrow keys, Home, End switch · panels preloaded", "Arrow keys / Home / End switch · panels preloaded")}</div>
          </div>
        </div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
