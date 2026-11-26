import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import type { Locale } from "@/lib/types";

/* 命令操作面 demo 的官方默认值(= 各组合条目 schema.json params 默认,
   与「复制复刻 Prompt」导出的参数快照同源):
   command-palette matchMode=subsequence · maxResults=8 · hotkeyDisplay=ctrl-k
   (实际监听同时收 Ctrl+K 与 Cmd+K,徽标按默认档展示 Ctrl K);
   overlay-entrance initialScale=0.95(shadcn zoom-in-95)· shiftY=8px(slide-in-from-bottom-2)
   · inDuration=200ms · outDuration=150ms(退场必须短于入场)· curve=standard
   cubic-bezier(0.4,0,0.2,1);
   keyboard-navigation dialog 场景 = Tab 困焦 + Esc 释放 + 焦点归还触发按钮 */
const css = `
.cs-scene { position: absolute; inset: 0; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 16px; }
/* 触发器:全应用一个可发现的入口(Apple Searching) */
.cs-trigger {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  padding: 10px 16px;
  font-size: 14px;
  color: var(--text-dim);
  background: var(--surface);
  cursor: pointer;
  min-width: min(260px, 100%);
}
.cs-trigger::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: transparent; pointer-events: none; }
.cs-trigger:hover::after { background: color-mix(in srgb, var(--text) 8%, transparent); }
.cs-trigger:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.cs-trigger kbd {
  margin-left: auto;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--text-dim);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 2px 7px;
  background: var(--bg-elev);
}
.cs-status { margin: 0; font-size: 12.5px; color: var(--text-dim); min-height: 1.4em; }
.cs-status b { color: var(--text); font-weight: 550; }
/* ── 浮层(motion/overlay-entrance 官方默认;CSS 变量与条目 cssVar 同名)── */
.cs-overlay {
  --overlay-scale: 0.95;  /* initialScale = shadcn zoom-in-95 */
  --overlay-shift: 8px;   /* shiftY = slide-in-from-bottom-2 */
  --overlay-in-ms: 200ms; /* inDuration;Ant motionDurationMid 档 */
  --overlay-out-ms: 150ms;/* outDuration:退场必须短于入场 */
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 48px 16px 16px;
}
.cs-backdrop { position: absolute; inset: 0; background: color-mix(in srgb, var(--bg) 55%, transparent); }
.cs-overlay[data-state="open"] .cs-backdrop { animation: cs-fade-in var(--overlay-in-ms) cubic-bezier(0.4, 0, 0.2, 1) both; }
.cs-overlay[data-state="closing"] .cs-backdrop { animation: cs-fade-out var(--overlay-out-ms) ease-in both; }
.cs-panel {
  position: relative;
  width: min(480px, 100%);
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: 0 6px 16px -8px rgba(0, 0, 0, 0.08), 0 9px 28px 0 rgba(0, 0, 0, 0.05), 0 12px 48px 16px rgba(0, 0, 0, 0.03); /* Ant @shadow-3 对话框档 */
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.cs-overlay[data-state="open"] .cs-panel {
  animation: cs-panel-in var(--overlay-in-ms) cubic-bezier(0.4, 0, 0.2, 1) both; /* curve = standard */
}
.cs-overlay[data-state="closing"] .cs-panel {
  animation: cs-panel-out var(--overlay-out-ms) ease-in both; /* 出场更快且不排队 */
}
@keyframes cs-panel-in {
  from { opacity: 0; transform: translateY(var(--overlay-shift)) scale(var(--overlay-scale)); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes cs-panel-out {
  from { opacity: 1; transform: translateY(0) scale(1); }
  to { opacity: 0; transform: translateY(var(--overlay-shift)) scale(var(--overlay-scale)); }
}
@keyframes cs-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes cs-fade-out { from { opacity: 1; } to { opacity: 0; } }
/* reduced-motion:取消位移/缩放,保留纯 fade(条目 fallback 口径) */
.cs-overlay[data-reduced="true"] .cs-panel { animation-name: cs-fade-in !important; transform: none !important; }
.cs-overlay[data-reduced="true"][data-state="closing"] .cs-panel { animation-name: cs-fade-out !important; }
/* ── 面板内(command-palette 官方默认 maxResults=8/subsequence)── */
.cs-input {
  width: 100%;
  border: 0;
  border-bottom: 1px solid var(--border);
  background: transparent;
  padding: 13px 16px;
  font-size: 14.5px;
  color: var(--text);
  font-family: inherit;
}
.cs-input:focus-visible { outline: none; border-bottom-color: var(--accent); } /* 输入框永久聚焦;底边线代 outline */
.cs-list { margin: 0; padding: 6px; list-style: none; overflow-y: auto; max-height: 296px; scrollbar-width: thin; }
.cs-opt {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 9px;
  font-size: 13.5px;
  color: var(--text);
  cursor: pointer;
}
.cs-opt::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: transparent; pointer-events: none; }
/* M3 focus 状态层 +10%(内容色)叠在选中项上;方向键选中即叠层 */
.cs-opt[data-active="true"]::after { background: color-mix(in srgb, var(--text) 10%, transparent); }
.cs-opt:hover::after { background: color-mix(in srgb, var(--text) 8%, transparent); }
.cs-opt kbd {
  margin-left: auto;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  color: var(--text-faint);
  border: 1px solid var(--border);
  border-radius: 5px;
  padding: 1px 6px;
  white-space: nowrap;
}
.cs-empty { margin: 0; padding: 18px 16px; font-size: 13px; color: var(--text-dim); text-align: center; }
.cs-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  padding: 8px 14px;
  border-top: 1px solid var(--border);
  font-size: 11px;
  color: var(--text-faint);
  font-family: var(--font-mono, ui-monospace, monospace);
}
.cs-foot kbd { font-family: inherit; border: 1px solid var(--border); border-radius: 4px; padding: 0 5px; }
/* ── 四层铭牌(mono 元数据纪律)── */
.cs-layers {
  position: absolute;
  left: 12px;
  bottom: 12px;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--bg) 78%, transparent);
  border: 1px solid var(--border);
  color: var(--text-dim);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  line-height: 1.45;
  pointer-events: none;
  z-index: 4;
}
.cs-layers b { font-weight: 600; color: var(--text); }
@media (max-width: 720px) {
  .cs-layers { display: none; }
}
`;

/** 命令清单(kw 供子序列匹配;12 条 > maxResults 8,同屏上限裁剪可见) */
const COMMANDS: { id: string; zh: string; en: string; kw: string; kbd?: string }[] = [
  { id: "dashboard", zh: "打开仪表盘", en: "Open dashboard", kw: "dashboard overview metrics 仪表盘", kbd: "G D" },
  { id: "new-project", zh: "新建项目", en: "New project", kw: "create new project 新建", kbd: "N" },
  { id: "search", zh: "搜索设计条目", en: "Search entries", kw: "search find 搜索", kbd: "/" },
  { id: "theme", zh: "切换深浅主题", en: "Toggle theme", kw: "theme dark light 主题", kbd: "T" },
  { id: "recipes", zh: "跳转设计配方", en: "Go to recipes", kw: "recipes composition 配方", kbd: "G R" },
  { id: "prompt", zh: "复制复刻 Prompt", en: "Copy replication prompt", kw: "copy prompt 复刻" },
  { id: "registry", zh: "查看参数注册表", en: "View parameter registry", kw: "registry params 注册表" },
  { id: "shortcuts", zh: "键盘快捷键", en: "Keyboard shortcuts", kw: "shortcuts keys 快捷键", kbd: "?" },
  { id: "export", zh: "导出当前页 PDF", en: "Export page as PDF", kw: "export pdf print 导出" },
  { id: "help", zh: "帮助文档", en: "Help docs", kw: "help docs guide 帮助" },
  { id: "share", zh: "分享当前页", en: "Share this page", kw: "share link 分享" },
  { id: "signout", zh: "退出登录", en: "Sign out", kw: "logout signout 退出" },
];

/** 子序列匹配 + 打分骨架(条目 effect 口径:词首命中加权、连击加权、残余更短微加权) */
function scoreCommand(query: string, target: string): number | null {
  if (!query) return 0;
  const q = query.toLowerCase();
  const t = target.toLowerCase();
  let ti = 0;
  let score = 0;
  let lastIdx = -2;
  let streak = 0;
  let firstIdx = -1;
  for (let i = 0; i < t.length && ti < q.length; i++) {
    if (t[i] === q[ti]) {
      if (firstIdx < 0) firstIdx = i;
      streak = lastIdx === i - 1 ? streak + 1 : 1;
      score += streak * 2; // 连击加权
      lastIdx = i;
      ti++;
    }
  }
  if (ti < q.length) return null; // 非子序列 → 不命中
  if (firstIdx === 0) score += 12; // 词首命中加权
  const residue = t.length - (lastIdx + 1);
  score += Math.max(12 - residue, 0) * 0.5; // 残余更短微加权
  return score;
}

type OverlayState = "closed" | "open" | "closing";
/** outDuration 官方默认 150ms:closing → closed 的卸载等待 */
const OUT_MS = 150;
/** 同屏结果上限 = command-palette 条目官方默认 */
const MAX_RESULTS = 8;

export default function CommandSurface({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [state, setState] = useState<OverlayState>("closed");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [lastRun, setLastRun] = useState("");

  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /* 结果:子序列匹配 + 打分排序 + maxResults=8 裁剪 */
  const hits = useMemo(() => {
    const q = query.trim();
    const scored = COMMANDS.map((cmd) => {
      const targets = zh ? [cmd.zh, cmd.en, cmd.kw] : [cmd.en, cmd.zh, cmd.kw];
      const scores = targets.map((t) => scoreCommand(q, t)).filter((s): s is number => s !== null);
      return { cmd, score: scores.length ? Math.max(...scores) : -1 };
    }).filter((h) => h.score >= 0);
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, MAX_RESULTS);
  }, [query, zh]);

  /* 全局热键:Ctrl+K / Cmd+K 开合(徽标按 ctrl-k 档展示,监听两者都收) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setState((s) => (s === "closed" ? "open" : "closing"));
        return;
      }
      if (e.key === "Escape" && state === "open") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  /* 打开:输入框自动聚焦(输入框永久聚焦);关闭:150ms 出场后卸载并归还焦点 */
  useEffect(() => {
    if (state === "open") {
      setQuery("");
      setActive(0);
      const t = window.setTimeout(() => inputRef.current?.focus(), 0);
      return () => window.clearTimeout(t);
    }
    if (state === "closing") {
      const t = window.setTimeout(() => {
        setState("closed");
        triggerRef.current?.focus();
      }, OUT_MS);
      return () => window.clearTimeout(t);
    }
  }, [state]);

  const close = () => {
    if (state === "open") setState("closing");
  };

  const run = (id: string) => {
    const cmd = COMMANDS.find((c) => c.id === id);
    if (!cmd) return;
    setLastRun(zh ? cmd.zh : cmd.en);
    setState("closing");
  };

  const onInputKey = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const dir = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (hits.length ? (a + dir + hits.length) % hits.length : 0));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const hit = hits[active];
      if (hit) run(hit.cmd.id);
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      close(); // Esc 释放困焦并归还焦点(键盘导航红线⑥)
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault(); // Tab 困焦:面板内唯一可聚焦元素 = 输入框(Ant Modal focusable{trap} 语义)
    }
  };

  const stateOpen = state === "open";

  return (
    <div className="demo-stage">
      <span className="stage-plate" aria-hidden="true">
        <span className="stage-plate-dot" />
        Command Surface
      </span>
      <div className="cs-scene">
        {/* 单一可发现入口(Apple Searching);徽标 = ctrl-k 展示档,监听收 Ctrl+K/Cmd+K */}
        <button type="button" className="cs-trigger" ref={triggerRef} onClick={() => setState("open")}>
          {zh ? "键入一条命令…" : "Type a command…"}
          <kbd>Ctrl K</kbd>
        </button>
        <p className="cs-status" role="status">
          {lastRun
            ? zh
              ? "已执行:"
              : "Ran: "
            : ""}
          {lastRun && <b>{lastRun}</b>}
          {!lastRun && (zh ? "按 Ctrl K 或点击上方入口唤出面板" : "Press Ctrl K or click the entry above")}
        </p>

        {/* 浮层:scale 0.95 + y8 + 200ms standard 入场;150ms 出场更快不排队 */}
        {state !== "closed" && (
          <div className="cs-overlay" data-state={state} data-reduced={reduced}>
            <div className="cs-backdrop" onClick={close} aria-hidden="true" />
            <div
              className="cs-panel"
              role="dialog"
              aria-modal="true"
              aria-label={zh ? "命令面板" : "Command palette"}
              onKeyDown={(e) => {
                if (e.key === "Tab") e.preventDefault(); // 困焦兜底:Tab 循环留在面板内
              }}
            >
              <input
                ref={inputRef}
                className="cs-input"
                role="combobox"
                aria-expanded="true"
                aria-controls="cs-list"
                aria-activedescendant={stateOpen && hits[active] ? `cs-opt-${hits[active].cmd.id}` : undefined}
                aria-label={zh ? "搜索命令" : "Search commands"}
                placeholder={zh ? "输入以筛选(支持子序列:试输入 gsm)" : "Filter commands (subsequence: try gsm)"}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKey}
              />
              {hits.length > 0 ? (
                <ul className="cs-list" id="cs-list" role="listbox" aria-label={zh ? "命令结果" : "Commands"}>
                  {hits.map((h, i) => (
                    <li
                      key={h.cmd.id}
                      id={`cs-opt-${h.cmd.id}`}
                      className="cs-opt"
                      role="option"
                      aria-selected={i === active}
                      data-active={i === active}
                      onMouseDown={(e) => {
                        e.preventDefault(); // 保住输入框焦点
                        run(h.cmd.id);
                      }}
                      onMouseEnter={() => setActive(i)}
                    >
                      <span>{zh ? h.cmd.zh : h.cmd.en}</span>
                      {h.cmd.kbd && <kbd>{h.cmd.kbd}</kbd>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="cs-empty">{zh ? `没有匹配「${query}」的命令` : `No command matches "${query}"`}</p>
              )}
              <p className="cs-foot">
                <span>
                  <kbd>↑</kbd>
                  <kbd>↓</kbd> {zh ? "选择" : "select"}
                </span>
                <span>
                  <kbd>↵</kbd> {zh ? "执行" : "run"}
                </span>
                <span>
                  <kbd>Esc</kbd> {zh ? "关闭并归还焦点" : "close & restore focus"}
                </span>
                <span>in 200ms · out 150ms · scale 0.95 + y8 · max {MAX_RESULTS} · subsequence</span>
              </p>
            </div>
          </div>
        )}

        <p className="cs-layers" aria-hidden="true">
          <span>
            <b>1</b> palette: subsequence · max 8 · Ctrl/Cmd K
          </span>
          <span>
            <b>2</b> overlay: in 200ms · out 150ms · scale .95 + y8
          </span>
          <span>
            <b>3</b> focus: trap · Esc→trigger · ↑↓ / ↵
          </span>
          <span>
            <b>4</b> exit: faster, never queued
          </span>
        </p>
      </div>
      <style>{css}</style>
    </div>
  );
}
