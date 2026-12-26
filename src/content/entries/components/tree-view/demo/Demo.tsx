import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type GuideStyle = "line" | "none";
type IconSet = "chevron" | "folder";
type ExpandAnim = "on" | "off";

interface TreeNode {
  id: string;
  label: string;
  children?: TreeNode[];
}

/** 约 18 节点文件树(src 之下三层嵌套;确定性数据) */
const TREE: TreeNode[] = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "components",
        label: "components",
        children: [
          { id: "param-panel", label: "ParamPanel.tsx" },
          { id: "demo-stage", label: "DemoStage.tsx" },
          { id: "prompt-export", label: "PromptExport.tsx" },
        ],
      },
      {
        id: "lib",
        label: "lib",
        children: [
          { id: "store", label: "store.ts" },
          { id: "param-vocab", label: "param-vocab.ts" },
          { id: "color", label: "color.ts" },
        ],
      },
      {
        id: "styles",
        label: "styles",
        children: [{ id: "global-css", label: "global.css" }],
      },
      { id: "pages", label: "pages", children: [{ id: "entry-page", label: "entry.astro" }] },
    ],
  },
  {
    id: "docs",
    label: "docs",
    children: [
      { id: "handover", label: "HANDOVER.md" },
      { id: "visual-baseline", label: "visual-baseline" },
    ],
  },
  { id: "astro-config", label: "astro.config.mjs" },
  { id: "package-json", label: "package.json" },
];

const FLAT_ALL = (() => {
  const out: { node: TreeNode; depth: number; parent: string | null }[] = [];
  const walk = (nodes: TreeNode[], depth: number, parent: string | null) => {
    for (const n of nodes) {
      out.push({ node: n, depth, parent });
      if (n.children) walk(n.children, depth + 1, n.id);
    }
  };
  walk(TREE, 0, null);
  return out;
})();

const PARENT_OF = new Map(FLAT_ALL.map((f) => [f.node.id, f.parent]));
const NODE_OF = new Map(FLAT_ALL.map((f) => [f.node.id, f.node]));

const css = `
.tv-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 44px 16px 8px; /* 顶部安全区:树首行避开左上铭牌 */
}
.tv-field {
  position: relative;
  flex: 1 1 320px;
  min-height: 380px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  overflow: hidden;
}
.tv-tree {
  height: 100%;
  overflow-y: auto;
  padding: 2px 0; /* 收紧纵向内衬:18 行整树落进舞台,不裁行 */
  outline: none;
}
.tv-tree:focus-visible {
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--accent) 45%, transparent);
}
.tv-row {
  display: flex;
  align-items: center;
  gap: 8px;
  height: var(--tv-row, 28px);
  margin: 0 10px 0 0;
  border-radius: 7px;
  cursor: pointer;
  position: relative;
  user-select: none;
}
.tv-row[data-selected="true"] {
  background: color-mix(in srgb, var(--accent) 16%, transparent);
}
.tv-row:focus {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}
.tv-indent {
  align-self: stretch;
  position: relative;
  flex: none;
  display: flex;
}
.tv-guide-cell {
  display: inline-block;
  align-self: stretch;
  flex: none;
}
.tv-guide-cell[data-guide="line"] {
  border-left: 1px solid color-mix(in srgb, var(--border-strong) 70%, transparent);
}
.tv-guide-cell[data-guide="none"] {
  border-left: 1px solid transparent;
}
.tv-indicator {
  flex: none;
  width: 18px;
  height: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
}
.tv-indicator[data-kind="chevron"]::before {
  content: "";
  display: block;
  border-left: 5px solid var(--text-mute);
  border-top: 4px solid transparent;
  border-bottom: 4px solid transparent;
  transition: transform 140ms ease;
}
.tv-indicator[data-kind="chevron"][data-open="true"]::before {
  transform: rotate(90deg);
}
.tv-indicator[data-kind="folder"]::before {
  content: "";
  display: block;
  width: 13px;
  height: 10px;
  border: 1.5px solid var(--text-mute);
  border-bottom-left-radius: 2px;
  border-bottom-right-radius: 2px;
}
.tv-indicator[data-kind="folder"][data-open="true"]::before {
  border-top-color: var(--accent);
}
.tv-indicator:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
.tv-label {
  font-size: 13px;
  color: var(--text);
  white-space: nowrap;
}
.tv-label[data-dir="true"] {
  font-weight: 600;
}
.tv-group {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 160ms ease;
}
.tv-group[data-open="true"] {
  grid-template-rows: 1fr;
}
.tv-group > .tv-group-inner {
  overflow: hidden;
  min-height: 0;
}
@media (prefers-reduced-motion: reduce) {
  .tv-group {
    transition: none; /* RM:展开/折叠立即显隐——树形变化仍是可见反馈,不做 stage-no-change */
  }
}
.tv-stage[data-anim="off"] .tv-group {
  transition: none; /* expandAnim=off 教学档:立即显隐 */
}
.tv-panel {
  flex: 0 0 300px;
  min-height: 380px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  padding: 12px 14px;
  overflow: hidden;
}
.tv-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.tv-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.tv-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.tv-status {
  margin: 0;
  font-size: 12px;
  color: var(--text);
  border-top: 1px solid var(--border);
  padding-top: 8px;
}
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 380px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .tv-stage { position: static; width: 100%; padding: 14px 16px; /* 铭牌已隐藏,顶部不再留安全区 */ }
}
@media (max-width: 640px) {
  .tv-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .tv-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .tv-stage { padding-inline: 8px; }
  .tv-field { flex-grow: 999; }
  .tv-panel { flex-grow: 1; min-height: 240px; }
}
`;

export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    indent: store.get("indent") as number,
    rowHeight: store.get("rowHeight") as number,
    guideStyle: store.get("guideStyle") as GuideStyle,
    iconSet: store.get("iconSet") as IconSet,
    expandAnim: store.get("expandAnim") as ExpandAnim,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { indent, rowHeight, guideStyle, iconSet, expandAnim } = params;

  // 默认展开两层(src 与其全部子目录)
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(["src", "components", "lib", "styles", "pages", "docs"]),
  );
  const [selected, setSelected] = useState<string | null>("components");
  const [lastAction, setLastAction] = useState("默认态:展开两层 · 选中 components");
  const [log, setLog] = useState<{ id: number; text: string }[]>([]);
  const logIdRef = useRef(0);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const logListRef = useRef<HTMLUListElement>(null);

  const addLog = (text: string) => {
    logIdRef.current += 1;
    setLog((prev) => [...prev.slice(-23), { id: logIdRef.current, text }]);
  };

  useEffect(() => {
    logListRef.current?.scrollTo({ top: logListRef.current.scrollHeight });
  }, [log]);

  /** 可见节点序列(DFS,折叠子树不出现)——↑↓ 键盘移动的真源 */
  const visible = FLAT_ALL.filter((f) => {
    const chain: string[] = [];
    let p = PARENT_OF.get(f.node.id) ?? null;
    while (p) {
      chain.push(p);
      p = PARENT_OF.get(p) ?? null;
    }
    return chain.every((id) => expanded.has(id));
  });
  const visibleIds = visible.map((f) => f.node.id);

  const isExpandable = (id: string) => Boolean(NODE_OF.get(id)?.children);

  const countVisibleDesc = (id: string | null, expandState: Set<string>) => {
    const walk = (pid: string | null): number => {
      let c = 0;
      for (const f of FLAT_ALL) {
        if (f.parent === pid) {
          c += 1;
          if (expandState.has(f.node.id)) c += walk(f.node.id);
        }
      }
      return c;
    };
    return walk(id);
  };

  const toggle = (id: string, via: string) => {
    const label = NODE_OF.get(id)?.label ?? id;
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        addLog(`折叠 ${label} (${via})`);
        setLastAction(`折叠 ${label} (${via})`);
      } else {
        next.add(id);
        const fresh = countVisibleDesc(null, next);
        addLog(`展开 ${label} → 可见 ${fresh} 节点 (${via})`);
        setLastAction(`展开 ${label} → 可见 ${fresh} 节点 (${via})`);
      }
      return next;
    });
  };

  const select = (id: string, via: string) => {
    const label = NODE_OF.get(id)?.label ?? id;
    setSelected(id);
    setLastAction(`选中 ${label} (${via})`);
    addLog(`选中 ${label} (${via})`);
  };

  /** APG 键盘:↑↓ 移动、→ 展开(已展开进首子)、← 折叠或回父、Home/End、Enter 选中 */
  const onTreeKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const cur = selected ?? visibleIds.at(0) ?? "";
    const idx = visibleIds.indexOf(cur);
    const focusRow = (id: string) => {
      requestAnimationFrame(() => rowRefs.current.get(id)?.focus());
    };
    if (e.key === "ArrowDown" && idx < visibleIds.length - 1) {
      e.preventDefault();
      const nid = visibleIds.at(idx + 1) ?? cur;
      focusRow(nid);
      addLog(`键盘 ↓ → ${NODE_OF.get(nid)?.label ?? nid}`);
      return;
    }
    if (e.key === "ArrowUp" && idx > 0) {
      e.preventDefault();
      const nid = visibleIds.at(idx - 1) ?? cur;
      focusRow(nid);
      addLog(`键盘 ↑ → ${NODE_OF.get(nid)?.label ?? nid}`);
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      if (isExpandable(cur) && !expanded.has(cur)) {
        toggle(cur, "键盘 →");
      } else {
        const firstChild = FLAT_ALL.find((f) => f.parent === cur);
        if (firstChild) {
          focusRow(firstChild.node.id);
          addLog(`键盘 → 进首子节点 ${firstChild.node.label}`);
        }
      }
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (isExpandable(cur) && expanded.has(cur)) {
        toggle(cur, "键盘 ←");
      } else {
        const parent = PARENT_OF.get(cur);
        if (parent) {
          focusRow(parent);
          addLog(`键盘 ← 回父节点 ${NODE_OF.get(parent)?.label ?? parent}`);
        }
      }
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      focusRow(visibleIds.at(0) ?? "");
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      focusRow(visibleIds.at(-1) ?? "");
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      select(cur, "键盘 Enter");
    }
  };

  // cssVar 型参数(indent/rowHeight)由 DemoStage 的 store.setRoot 机制落到舞台根(SJ-04)

  const rows = visible.map(({ node, depth }) => {
    const expandable = isExpandable(node.id);
    const open = expanded.has(node.id);
    return (
      <div
        key={node.id}
        ref={(el) => {
          if (el) rowRefs.current.set(node.id, el);
          else rowRefs.current.delete(node.id);
        }}
        role="treeitem"
        tabIndex={-1}
        aria-expanded={expandable ? open : undefined}
        aria-selected={selected === node.id}
        className="tv-row"
        data-selected={selected === node.id ? "true" : "false"}
        onClick={() => select(node.id, "点击")}
      >
        <span className="tv-indent" aria-hidden="true" style={{ width: depth * indent }}>
          {Array.from({ length: depth }).map((_, i) => (
            <i key={i} className="tv-guide-cell" data-guide={guideStyle} style={{ width: indent }} />
          ))}
        </span>
        {expandable ? (
          <button
            type="button"
            className="tv-indicator"
            data-kind={iconSet}
            data-open={open ? "true" : "false"}
            aria-label={`${open ? "折叠" : "展开"} ${node.label}`}
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              toggle(node.id, iconSet === "folder" ? "点击文件夹图标" : "点击箭头");
            }}
          />
        ) : (
          <span className="tv-indicator" style={{ visibility: "hidden" }} aria-hidden="true" />
        )}
        <span className="tv-label" data-dir={expandable ? "true" : "false"}>
          {node.label}
        </span>
      </div>
    );
  });

  // 层级嵌套渲染(展开动画以 grid 0fr→1fr 折叠实现)
  const renderTree = (nodes: TreeNode[]): ReactNode =>
    nodes.map((node) => {
      const expandable = Boolean(node.children);
      const open = expanded.has(node.id);
      const row = rows.find((r) => r.key === node.id);
      return (
        <div key={node.id}>
          {row}
          {expandable && (
            <div role="group" className="tv-group" data-open={open ? "true" : "false"}>
              <div className="tv-group-inner">{renderTree(node.children ?? [])}</div>
            </div>
          )}
        </div>
      );
    });

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="tv-stage" data-anim={expandAnim === "off" ? "off" : undefined}>
        <div className="tv-field">
          <div
            className="tv-tree"
            role="tree"
            aria-label="项目文件树"
            tabIndex={0}
            onKeyDown={onTreeKeyDown}
          >
            {renderTree(TREE)}
          </div>
        </div>
        <div className="tv-panel" role="group" aria-label="读数条 Readouts">
          <p className="tv-panel-title">读数条 Readouts</p>
          <ul className="tv-log" ref={logListRef}>
            {log.map((l) => (
              <li key={l.id}>{l.text}</li>
            ))}
          </ul>
          <p className="tv-status" role="status">
            {lastAction}
          </p>
        </div>
      </div>
    </DemoStage>
  );
}
