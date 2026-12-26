import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type StatusTier = "success" | "error" | "403" | "404";
type ActionsLayout = "row" | "stack";

interface TierCopy {
  title: string;
  subtitle: string;
  actions: { primary: string; secondary: string };
}

const TIER_COPY: Record<StatusTier, TierCopy> = {
  success: {
    title: "提交成功",
    subtitle: "您的申请已提交,预计 1 个工作日内完成审核",
    actions: { primary: "查看订单", secondary: "返回首页" },
  },
  error: {
    title: "操作失败",
    subtitle: "服务器开小差了,请稍后重试",
    actions: { primary: "重试", secondary: "联系管理员" },
  },
  "403": {
    title: "无权限访问",
    subtitle: "您没有访问此资源的权限,请联系管理员开通",
    actions: { primary: "返回首页", secondary: "联系管理员" },
  },
  "404": {
    title: "页面不存在",
    subtitle: "您访问的页面不存在或已被移除",
    actions: { primary: "返回首页", secondary: "联系管理员" },
  },
};

const TIER_TONE: Record<StatusTier, string> = {
  success: "#3fae6a",
  error: "#c93040", // 站内浅色 danger token,白字 5.3:1(V25)
  "403": "#d68a3d",
  "404": "#8b95a8",
};

/** 档位的规范错误码(仅错误码档有;教学面:数字不是语义) */
const CANONICAL_CODE: Partial<Record<StatusTier, number>> = { "403": 403, "404": 404 };

const css = `
.rp-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.rp-page {
  flex: 1 1 340px;
  min-height: 380px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  overflow: hidden;
  text-align: center;
  padding: 18px 22px;
}
.rp-blocknote {
  margin: 0;
  font-size: 11px;
  color: var(--text-mute);
  letter-spacing: 0.06em;
}
.rp-illu {
  position: relative;
  width: var(--rp-illu, 200px);
  height: var(--rp-illu, 200px);
  display: flex;
  align-items: center;
  justify-content: center;
}
/* —— 几何插画(CSS 形状;aria-hidden,语义由标题承载)—— */
.rp-shape { position: absolute; inset: 0; }
/* success:圆环 + 对勾 */
.rp-shape[data-tier="success"] .ring {
  position: absolute; inset: 18%;
  border: 10px solid var(--rp-tone);
  border-radius: 50%;
}
.rp-shape[data-tier="success"] .mark-a,
.rp-shape[data-tier="success"] .mark-b {
  position: absolute; height: 10px; background: var(--rp-tone); border-radius: 5px;
}
.rp-shape[data-tier="success"] .mark-a { width: 26%; left: 26%; top: 52%; transform: rotate(45deg); }
.rp-shape[data-tier="success"] .mark-b { width: 42%; left: 42%; top: 44%; transform: rotate(-50deg); }
/* error:圆环 + 叉 */
.rp-shape[data-tier="error"] .ring {
  position: absolute; inset: 18%;
  border: 10px solid var(--rp-tone);
  border-radius: 50%;
}
.rp-shape[data-tier="error"] .mark-a,
.rp-shape[data-tier="error"] .mark-b {
  position: absolute; width: 44%; height: 10px; left: 28%; top: 48%; background: var(--rp-tone); border-radius: 5px;
}
.rp-shape[data-tier="error"] .mark-a { transform: rotate(45deg); }
.rp-shape[data-tier="error"] .mark-b { transform: rotate(-45deg); }
/* 403:锁体 + 锁梁 */
.rp-shape[data-tier="403"] .lock-body {
  position: absolute; left: 26%; right: 26%; top: 42%; bottom: 18%;
  background: var(--rp-tone);
  border-radius: 10px;
}
.rp-shape[data-tier="403"] .lock-hole {
  position: absolute; left: 46%; top: 56%; width: 8%; height: 22%;
  background: var(--surface);
  border-radius: 4px;
}
.rp-shape[data-tier="403"] .shackle {
  position: absolute; left: 32%; right: 32%; top: 14%; bottom: 58%;
  border: 10px solid var(--rp-tone);
  border-bottom: none;
  border-radius: 40px 40px 0 0;
}
/* 404:断链(两段链环错位断开) */
.rp-shape[data-tier="404"] .link-a,
.rp-shape[data-tier="404"] .link-b {
  position: absolute; width: 34%; height: 22%;
  border: 9px solid var(--rp-tone);
  border-radius: 14px;
}
.rp-shape[data-tier="404"] .link-a { left: 12%; top: 30%; transform: rotate(-24deg); }
.rp-shape[data-tier="404"] .link-b { right: 12%; bottom: 30%; transform: rotate(-24deg); opacity: 0.85; }
.rp-shape[data-tier="404"] .spark-a,
.rp-shape[data-tier="404"] .spark-b {
  position: absolute; width: 4%; height: 12%; background: var(--rp-tone); border-radius: 2px;
}
.rp-shape[data-tier="404"] .spark-a { left: 48%; top: 36%; transform: rotate(30deg); }
.rp-shape[data-tier="404"] .spark-b { left: 52%; top: 52%; transform: rotate(30deg); }
.rp-code-badge {
  position: absolute;
  right: 6%;
  bottom: 6%;
  padding: 3px 10px;
  border: 1.5px solid var(--rp-tone);
  border-radius: 999px;
  /* 深色下把 tone 就近提亮作字色(toneColor 参数可调任意色,四档预置色均通过);
     浅色保持原 tone(对白面 5.3:1) */
  color: light-dark(var(--rp-tone), color-mix(in srgb, var(--rp-tone) 62%, white));
  font: 600 14px/1.4 var(--font-mono, ui-monospace, monospace);
  background: var(--surface);
}
.rp-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: var(--text);
}
.rp-subtitle {
  margin: 0;
  font-size: 14px;
  color: var(--text-soft);
  max-width: 40ch;
}
.rp-actions {
  display: flex;
  gap: 12px;
  margin-top: 4px;
}
.rp-actions[data-layout="stack"] {
  flex-direction: column;
  align-items: center;
}
.rp-btn {
  min-width: 120px;
  min-height: 44px;
  padding: 0 20px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}
.rp-btn[data-kind="primary"] {
  border: 1px solid var(--rp-tone);
  background: var(--rp-tone);
  color: #fff;
}
.rp-btn[data-kind="secondary"] {
  border: 1px solid var(--border-strong);
  background: var(--bg);
  color: var(--text);
}
.rp-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.rp-panel {
  flex: 0 0 300px;
  min-height: 380px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  padding: 12px 14px;
  overflow: hidden;
}
.rp-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.rp-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.rp-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.rp-status {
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
  .rp-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .rp-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .rp-page { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .rp-stage { padding-inline: 8px; }
  .rp-page { flex-grow: 999; }
  .rp-panel { flex-grow: 1; min-height: 240px; }
}
/* V27 补(版面转储):这条的场地类名是 .rp-page——上面两条写成 .rp-field 的规则一直没生效(768 档仍折行),已改名。
   手机档两枚按钮(各最小 120px + 间距 12)比卡片内容区(182px)宽,被卡片自己的 overflow 裁掉左右各 13px、圆角成了直角(门禁不报:
   中间容器的裁切按「有意为之」不判)→ 按钮允许收缩、内边距收到 8px,两枚并排仍放得下;「竖排」参数照旧生效 */
@media (max-width: 640px) {
  .rp-btn { min-width: 0; padding-inline: 8px; }
}
`;

export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    status: store.get("status") as StatusTier,
    illustrationSize: store.get("illustrationSize") as number,
    toneColor: store.get("toneColor") as string,
    actionsLayout: store.get("actionsLayout") as ActionsLayout,
    errorCode: store.get("errorCode") as number,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { status, illustrationSize, toneColor, actionsLayout, errorCode } = params;

  const copy = TIER_COPY[status];
  const canonical = CANONICAL_CODE[status];
  const mismatch = canonical !== undefined && errorCode !== canonical;

  const [lastAction, setLastAction] = useState("默认态:404 档整页替换呈现 default 404 tier");
  const [log, setLog] = useState<{ id: number; text: string }[]>([]);
  const logIdRef = useRef(0);
  const logListRef = useRef<HTMLUListElement>(null);

  const addLog = (text: string) => {
    logIdRef.current += 1;
    setLog((prev) => [...prev.slice(-23), { id: logIdRef.current, text }]);
  };

  useEffect(() => {
    logListRef.current?.scrollTo({ top: logListRef.current.scrollHeight });
  }, [log]);

  // 档位切换播报(role=status 承载;读数同步留档)
  const announcedRef = useRef<string>("");
  useEffect(() => {
    const line = mismatch
      ? `状态档 ${status}(错误码 ${errorCode}) · 档位与码不一致——数字不是语义`
      : `状态档 ${status}`;
    if (announcedRef.current && announcedRef.current !== line) {
      addLog(line);
    }
    announcedRef.current = line;
    setLastAction(line);
  }, [status, errorCode, mismatch]);

  const act = (kind: string) => {
    const label = kind === "primary" ? copy.actions.primary : copy.actions.secondary;
    setLastAction(`动作:${label}(${status} 档演示层)`);
    addLog(`点击动作「${label}」 · ${status} 档(演示层:读数留档,不真实导航)`);
  };

  // cssVar 型参数(illustrationSize/toneColor)由 DemoStage 的 store.setRoot 机制落到舞台根(SJ-04)

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="rp-stage">
        <div className="rp-page">
          <p className="rp-blocknote">整页替换 · 替换后无并行可交互面(F2=阻断)</p>
          <div className="rp-illu">
            <div className="rp-shape" data-tier={status} aria-hidden="true">
              {(status === "success" || status === "error") && (
                <>
                  <span className="ring" />
                  <span className="mark-a" />
                  <span className="mark-b" />
                </>
              )}
              {status === "403" && (
                <>
                  <span className="shackle" />
                  <span className="lock-body" />
                  <span className="lock-hole" />
                </>
              )}
              {status === "404" && (
                <>
                  <span className="link-a" />
                  <span className="link-b" />
                  <span className="spark-a" />
                  <span className="spark-b" />
                </>
              )}
            </div>
            {status === "403" || status === "404" ? (
              <span className="rp-code-badge" aria-hidden="true">
                {errorCode}
              </span>
            ) : null}
          </div>
          <h1 className="rp-title">{copy.title}</h1>
          <p className="rp-subtitle">{copy.subtitle}</p>
          <div className="rp-actions" data-layout={actionsLayout}>
            <button type="button" className="rp-btn" data-kind="primary" onClick={() => act("primary")}>
              {copy.actions.primary}
            </button>
            <button type="button" className="rp-btn" data-kind="secondary" onClick={() => act("secondary")}>
              {copy.actions.secondary}
            </button>
          </div>
        </div>
        <div className="rp-panel" role="group" aria-label="读数条 Readouts">
          <p className="rp-panel-title">读数条 Readouts</p>
          <ul className="rp-log" ref={logListRef}>
            {log.map((l) => (
              <li key={l.id}>{l.text}</li>
            ))}
          </ul>
          <p className="rp-status" role="status">
            {lastAction}
          </p>
        </div>
      </div>
    </DemoStage>
  );
}
