/**
 * 白板样式(白板岛屿自带的 <style>,不进 global.css):
 * 全站 609 页共用一份 global.css,白板专属的三十来条规则只在这一个岛屿里出现,
 * 其余页面一个字节都不多载。类名统一 .wb- 前缀;颜色只用站点 token,
 * 浅色 / 深色主题与 check-theme-contrast 的对比度口径自动跟随。
 */
export const STUDIO_CSS = `
.wb-app {
  --wb-bar: 30px;
  display: grid;
  grid-template-columns: 236px minmax(0, 1fr) 336px;
  grid-template-rows: auto minmax(0, 1fr);
  gap: var(--space-3);
  height: calc(100dvh - 250px);
  min-height: 560px;
  margin: 0 0 var(--space-4);
}
.wb-app[data-wb-ready="false"] { min-height: 320px; height: auto; }
@media (min-width: 1100px) {
  /* 桌面档占位态与就绪态同高(页面侧 .studio-slot 预留的就是这个高度):水合就绪不再改变页高,
     读数行在保留的框里居中(V25;Lighthouse 实测此前 Studio 页 CLS 0.207,全是页脚下移) */
  .wb-app[data-wb-ready="false"] { height: calc(100dvh - 250px); min-height: 560px; align-content: center; justify-items: center; }
}
@media (max-width: 1099px) {
  .wb-app { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto auto auto; height: auto; }
  .wb-canvas-viewport { height: min(62vh, 620px); }
  /* 单栏档:条目库自身限高滚动,不让 272 行把页面撑长 */
  .wb-palette { max-height: 420px; }
}

/* ── 工具栏 ── */
.wb-toolbar {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border);
  border-radius: var(--radius-l);
  background: var(--bg-elev);
}
.wb-name {
  flex: 1 1 180px;
  min-width: 0;
  min-height: 36px;
  padding: 4px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-m);
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-weight: 600;
}
.wb-name:focus-visible { outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: 2px; }
.wb-btn {
  min-height: 36px;
  padding: 4px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-m);
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-size: var(--step-0);
  cursor: pointer;
  white-space: nowrap;
}
.wb-btn:hover { border-color: var(--accent); color: var(--accent); }
.wb-btn:focus-visible { outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: 2px; }
.wb-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.wb-btn[aria-pressed="true"] { border-color: var(--accent); color: var(--accent); }
.wb-btn-primary {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--bg);
  font-weight: 600;
}
.wb-btn-primary:hover { filter: brightness(1.08); color: var(--bg); }
.wb-select, .wb-num {
  min-height: 36px;
  padding: 4px 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius-m);
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-size: var(--step-0);
}
.wb-select:focus-visible, .wb-num:focus-visible { outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: 2px; }
.wb-num { width: 68px; font-variant-numeric: tabular-nums; }
.wb-group { display: inline-flex; align-items: center; gap: 4px; }
.wb-status { flex-basis: 100%; margin: 0; font-size: var(--step--1); color: var(--text-dim); }
.wb-status[data-level="warn"] { color: var(--warn); }
.wb-status[data-level="error"] { color: var(--danger); }
.wb-warn { color: var(--warn); }
.wb-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* ── 条目库(左栏) ── */
.wb-pane {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-height: 0;
  padding: var(--space-3);
  border: 1px solid var(--border);
  border-radius: var(--radius-l);
  background: var(--bg-elev);
}
.wb-pane-title { margin: 0; font-size: var(--step-0); font-weight: 600; color: var(--text); }
.wb-search {
  min-height: 36px;
  padding: 4px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-m);
  background: var(--bg);
  color: var(--text);
  font: inherit;
}
.wb-search:focus-visible { outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: 2px; }
.wb-cats { display: flex; flex-wrap: wrap; gap: 4px; }
.wb-cat {
  min-height: 32px;
  padding: 2px 9px;
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  background: var(--bg);
  color: var(--text-dim);
  font: inherit;
  font-size: var(--step--1);
  cursor: pointer;
}
.wb-cat[aria-pressed="true"] { border-color: var(--accent); color: var(--accent); }
.wb-cat:focus-visible { outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: 2px; }
.wb-list { flex: 1 1 auto; min-height: 120px; overflow: auto; display: flex; flex-direction: column; gap: 2px; scrollbar-width: thin; }
.wb-item {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-2);
  min-height: 40px;
  padding: 4px 8px;
  border: 1px solid transparent;
  border-radius: var(--radius-m);
  background: transparent;
  color: var(--text);
  font: inherit;
  text-align: left;
  cursor: grab;
}
.wb-item:hover { border-color: var(--border); background: var(--bg); }
.wb-item:focus-visible { outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: 1px; }
.wb-dot { width: 8px; height: 8px; border-radius: var(--radius-pill); background: var(--cat); }
/* V22 条目库行加参考图缩略图(条目参考图的 421×280 缩略版,懒加载):行高不变(40px),多一列 48×32 */
.wb-palette-item { grid-template-columns: 8px 48px minmax(0, 1fr) auto; }
.wb-thumb { display: block; width: 48px; height: 32px; border: 1px solid var(--border); border-radius: 4px; object-fit: cover; background: var(--bg); }
.wb-item-main { min-width: 0; }
.wb-item-name { display: block; font-size: var(--step-0); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wb-item-sub { display: block; font-size: var(--step--1); color: var(--text-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wb-fx { font-size: var(--step--1); color: var(--warn); }
.wb-more, .wb-empty { margin: 0; padding: var(--space-2); font-size: var(--step--1); color: var(--text-dim); text-align: center; }

/* ── 画布(中栏) ── */
.wb-canvas-viewport {
  position: relative;
  min-width: 0;
  overflow: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-l);
  background: var(--bg);
  background-image: radial-gradient(color-mix(in srgb, var(--border) 80%, transparent) 1px, transparent 1px);
  background-size: 16px 16px;
  scrollbar-width: thin;
}
.wb-canvas-pad { position: relative; min-width: 100%; min-height: 100%; display: grid; place-items: center; padding: var(--space-6); box-sizing: border-box; }
.wb-frame-scale { position: relative; flex: none; }
.wb-frame {
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
  background: var(--surface);
  box-shadow: var(--shadow-2);
  overflow: hidden;
}
.wb-frame[data-drop="true"] { outline: 2px dashed var(--accent); outline-offset: -2px; }
.wb-guide { position: absolute; pointer-events: none; z-index: 90; background: var(--accent); }
.wb-guide-x { top: 0; bottom: 0; width: 1px; }
.wb-guide-y { left: 0; right: 0; height: 1px; }
.wb-empty-note {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(280px, 80%);
  margin: 0;
  padding: var(--space-4);
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-l);
  background: var(--bg-elev);
  color: var(--text-dim);
  font-size: var(--step-0);
  text-align: center;
  pointer-events: none;
}
.wb-empty-note strong { display: block; margin-bottom: 4px; color: var(--text); }
.wb-zoombar { display: flex; flex-direction: column; gap: 4px; position: sticky; left: 0; bottom: 0; width: max-content; margin: 0 0 0 var(--space-2); z-index: 5; }

/* ── 节点 ── */
.wb-node { position: absolute; display: flex; flex-direction: column; border: 1px solid var(--border-strong); border-radius: var(--radius-m); background: var(--surface); box-shadow: var(--shadow-1); }
.wb-node[data-selected="true"] { border-color: var(--accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 45%, transparent), var(--shadow-1); }
.wb-node-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  height: var(--wb-bar);
  padding: 0 8px;
  border: 0;
  border-bottom: 1px solid var(--border);
  border-radius: var(--radius-m) var(--radius-m) 0 0;
  background: var(--bg-elev);
  color: var(--text-dim);
  font: inherit;
  font-size: var(--step--1);
  text-align: left;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.wb-node-bar:focus-visible { outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: -2px; }
.wb-node-id { flex: none; padding: 0 6px; border-radius: var(--radius-pill); background: color-mix(in srgb, var(--accent) 16%, transparent); color: light-dark(var(--accent-strong), var(--accent)); font-family: var(--font-mono); } /* 浅色主题 accent 对浅蓝底只有 3.7:1,浅色改取加深的 accent-strong(白底上约 6.3:1;V25) */
.wb-node-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wb-node-geo { flex: none; font-family: var(--font-mono); color: var(--text-faint); font-variant-numeric: tabular-nums; }
.wb-node-body { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; border-radius: 0 0 var(--radius-m) var(--radius-m); }
/* 节点内舞台:恒按条目页舞台的原尺寸(842×560,src/lib/board.mjs STAGE)渲染,再等比缩放到
   节点宽——demo 永远看到它设计时的那个舞台,不因节点大小而截断或重排 */
.wb-scale { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
.wb-node-loading { display: grid; place-items: center; min-height: 48px; padding: var(--space-3); color: var(--text-faint); font-size: var(--step--1); }
.wb-node-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  background: linear-gradient(135deg, transparent 50%, var(--accent) 50%, var(--accent) 62%, transparent 62%, transparent 72%, var(--accent) 72%, var(--accent) 84%, transparent 84%);
  cursor: nwse-resize;
  touch-action: none;
  z-index: 3;
}
.wb-node-resize:focus-visible { outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: -2px; }
/* 舞台外壳由节点条与边框承担:去圆角与描边;网格纸背景、内边距、铭牌照条目页原样 */
.wb-node .demo-stage {
  width: 100%;
  height: 100%;
  min-height: 0;
  border: 0;
  border-radius: 0;
  box-shadow: none;
}
.wb-node .stage-plate { display: none; }

/* ── 检查器(右栏) ── */
.wb-inspector { overflow: auto; scrollbar-width: thin; }
.wb-inspector .param-panel { position: static; max-height: none; box-shadow: none; background: transparent; border: 0; padding: var(--space-2) 0 0; }
.wb-sec { display: flex; flex-direction: column; gap: var(--space-2); }
.wb-sec + .wb-sec { padding-top: var(--space-3); border-top: 1px solid var(--border); }
.wb-sec-title { margin: 0; font-size: var(--step--1); font-weight: 600; letter-spacing: 0.04em; color: var(--text-dim); }
.wb-head-name { margin: 0; font-size: var(--step-3); line-height: 1.25; overflow-wrap: anywhere; }
.wb-sub { margin: 0; font-size: var(--step--1); color: var(--text-dim); }
.wb-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); }
.wb-field { display: flex; align-items: center; gap: 6px; font-size: var(--step--1); color: var(--text-dim); }
.wb-field .wb-num { flex: 1 1 auto; min-width: 0; }
.wb-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.wb-actions .wb-btn { min-height: 32px; padding: 2px 10px; font-size: var(--step--1); }
.wb-danger { color: var(--danger); }
.wb-link { color: var(--accent); font-size: var(--step-0); }
.wb-node-list { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0; list-style: none; }
.wb-node-list button {
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
  min-height: 36px;
  padding: 4px 8px;
  border: 1px solid transparent;
  border-radius: var(--radius-m);
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: var(--step--1);
  text-align: left;
  cursor: pointer;
}
.wb-node-list button:hover { border-color: var(--border); background: var(--bg); }
.wb-node-list button[aria-current="true"] { border-color: var(--accent); color: var(--accent); }
.wb-node-list button:focus-visible { outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: 1px; }
.wb-node-list li { display: flex; align-items: center; gap: 4px; }
.wb-node-list li > button:first-child { flex: 1 1 auto; min-width: 0; }
.wb-node-list li > button:first-child > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wb-how { margin: 0; padding-left: 18px; font-size: var(--step--1); line-height: 1.6; color: var(--text-dim); display: flex; flex-direction: column; gap: 4px; }

/* ── 导出视图 ── */
.wb-mode { display: flex; gap: 4px; }
.wb-share-row { display: flex; flex-direction: column; gap: 4px; }
.wb-share { width: 100%; min-height: 36px; padding: 4px 8px; border: 1px solid var(--border); border-radius: var(--radius-m); background: var(--bg); color: var(--text); font-family: var(--font-mono); font-size: var(--step--1); text-overflow: ellipsis; }
.wb-pre {
  margin: 0;
  padding: var(--space-3);
  border: 1px solid var(--border);
  border-radius: var(--radius-m);
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-mono);
  font-size: var(--step--1);
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 360px;
  overflow: auto;
}
.wb-code { font-family: var(--font-mono); font-size: var(--step--1); padding: 1px 5px; border-radius: var(--radius-s); background: var(--fill-1); color: var(--text); }
`;
