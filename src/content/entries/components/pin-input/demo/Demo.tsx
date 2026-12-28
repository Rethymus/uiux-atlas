import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent as ReactClipboardEvent } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type DigitCount = "4" | "6" | "8";
type MaskMode = "plain" | "asterisk";

interface LogEntry {
  id: number;
  text: string;
  kind: "path" | "event";
}

/** 单字符提取:取首个 ASCII 数字(IME/全文输入一律拒收,序列格只认数字;match 而非 exec) */
const firstDigit = (raw: string): string | null => {
  const m = raw.match(/\d/);
  return m ? (m.at(0) ?? null) : null;
};

const css = `
.pin-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.pin-field {
  position: relative;
  flex: 1 1 300px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  overflow: hidden;
}
.pin-caption {
  margin: 0;
  font-size: 12px;
  color: var(--text-mute);
}
.pin-group {
  display: flex;
  align-items: center;
  gap: var(--pin-gap, 8px);
}
.pin-slot {
  width: var(--pin-size, 44px);
  height: var(--pin-size, 44px);
  border: 1.5px solid var(--border-strong);
  border-radius: var(--pin-radius, 10px);
  background: var(--bg);
  color: var(--text);
  font: 600 calc(var(--pin-size, 44px) * 0.42) / 1 var(--font-mono, ui-monospace, monospace);
  text-align: center;
  caret-color: var(--accent);
  padding: 0;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.pin-slot:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 32%, transparent);
}
/* 无限呼吸动画已移除(2026-12-12):常驻动画让舞台静置不下来(demo 门禁 stage-unstable),
   焦点指示由静态聚焦环承担——可见反馈不依赖动画,RM/非 RM 同形 */
.pin-slot[data-filled="true"] {
  border-color: color-mix(in srgb, var(--accent) 55%, var(--border-strong));
}
.pin-actions {
  display: flex;
  gap: 10px;
}
.pin-btn {
  min-width: 88px;
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--bg-raised);
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
}
.pin-btn:hover { border-color: var(--accent); }
.pin-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.pin-verified {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border: 1px solid color-mix(in srgb, var(--ok, #3fae6a) 55%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--ok, #3fae6a) 12%, transparent);
  color: var(--text);
  font-size: 13px;
}
.pin-verified .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ok, #3fae6a);
}
.pin-panel {
  flex: 0 0 300px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  padding: 12px 14px;
  overflow: hidden;
}
.pin-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.pin-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.pin-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.pin-log li[data-kind="event"] {
  color: var(--accent);
}
.pin-status {
  margin: 0;
  font-size: 12px;
  color: var(--text);
  border-top: 1px solid var(--border);
  padding-top: 8px;
}
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .pin-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .pin-panel { max-width: 100%; height: 240px; min-height: 0; }
  /* V31 窄屏:PIN 组允许换行(放不下才折)——修「6 格首尾被卡缘切半」;选 wrap 而非 min()
     收缩:槽格保留参数尺寸,digits=8 时同样成立 */
  .pin-group { flex-wrap: wrap; justify-content: center; max-width: 100%; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .pin-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .pin-stage { padding-inline: 8px; }
  .pin-field { flex-grow: 999; }
  .pin-panel { flex-grow: 1; min-height: 240px; }
}
`;

export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    digits: store.get("digits") as DigitCount,
    mask: store.get("mask") as MaskMode,
    size: store.get("size") as number,
    gap: store.get("gap") as number,
    radius: store.get("radius") as number,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { digits, mask, size, gap, radius } = params;
  const n = Number(digits);

  // 序列状态:值数组(定长)+ 读数日志;值与显示分离(mask 只动显示层)
  const [values, setValues] = useState<string[]>(() => Array.from({ length: n }, () => ""));
  const [verified, setVerified] = useState(false);
  const [lastAction, setLastAction] = useState("默认态:六格验证码组待输入 default idle");
  const [log, setLog] = useState<LogEntry[]>([]);
  const logIdRef = useRef(0);
  const slotRefs = useRef(new Map<number, HTMLInputElement>());
  const logListRef = useRef<HTMLUListElement>(null);

  const addLog = (text: string, kind: "path" | "event" = "path") => {
    logIdRef.current += 1;
    setLog((prev) => [...prev.slice(-23), { id: logIdRef.current, text, kind }]);
  };

  /** 聚焦第 i 格(out-of-range 安全;ref 经 Map 存取) */
  const focusSlot = (i: number) => {
    requestAnimationFrame(() => {
      slotRefs.current.get(i)?.focus();
    });
  };

  // 长度重排:保留已填前缀,焦点落首个空位(Chakra length 面的教学语义)。
  // 挂载首跑不聚焦不留痕(2026-12-13):自动聚焦的常驻 caret 闪烁会让舞台静置
  // 不下来(门禁 stage-unstable),聚焦只在「用户已交互后的位数变更」时发生。
  const mountedRef = useRef(false);
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    setValues((prev) => {
      const kept = prev.slice(0, n).map((v) => (/\d/.test(v) ? v : ""));
      const keptCount = kept.filter(Boolean).length;
      while (kept.length < n) kept.push("");
      addLog(`digits 重排为 ${n} 位 · 已填前缀保留 ${keptCount} 位 · 焦点落首个空位`);
      const firstEmpty = kept.findIndex((v) => !v);
      focusSlot(firstEmpty === -1 ? n - 1 : firstEmpty);
      return kept;
    });
    setVerified(false);
    // digits 变化时重排(挂载首跑不聚焦不留痕:常驻 caret 闪烁会让舞台静置不下来,
    // 门禁 stage-unstable——聚焦只在「用户已交互后的位数变更」时发生)
  }, [n]);

  // 读数滚动到底
  useEffect(() => {
    logListRef.current?.scrollTo({ top: logListRef.current.scrollHeight });
  }, [log]);

  const complete = (via: string) => {
    setVerified(true);
    setLastAction(`onFinish: 序列已填满 (${via})`);
    addLog(`onFinish: 序列已填满 · 触发路径=${via}`, "event");
  };

  const writeDigit = (idx: number, digit: string, via: string) => {
    setValues((prev) => {
      const overwrote = Boolean(prev.at(idx));
      const next = prev.map((v, k) => (k === idx ? digit : v));
      const nextIdx = idx + 1;
      const allFilled = next.every((v) => v !== "");
      focusSlot(nextIdx < n ? nextIdx : n - 1);
      addLog(
        overwrote
          ? `第 ${idx + 1} 位覆盖为 ${digit} · 焦点跳下一格 (${via})`
          : `第 ${idx + 1} 位回填 ${digit} · 焦点自动跳格 (${via})`,
      );
      if (nextIdx >= n && allFilled) complete(via);
      return next;
    });
  };

  const handleChange = (idx: number, raw: string) => {
    // 输入法/长文本全部折算为「首个数字覆盖当前位」;清空走退格路径
    const digit = firstDigit(raw);
    if (!digit) return;
    writeDigit(idx, digit, "键入 typed");
  };

  const handleKeyDown = (idx: number, e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowLeft" && idx > 0) {
      e.preventDefault();
      focusSlot(idx - 1);
      addLog(`方向键 ← 移至第 ${idx} 位`);
      return;
    }
    if (e.key === "ArrowRight" && idx < n - 1) {
      e.preventDefault();
      focusSlot(idx + 1);
      addLog(`方向键 → 移至第 ${idx + 2} 位`);
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      focusSlot(0);
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      focusSlot(n - 1);
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      setValues((prev) => {
        const cur = prev.at(idx) ?? "";
        if (cur) {
          // 非空位:清当前位、焦点留原地(再按一次走回跳路径)
          setVerified(false);
          addLog(`退格 · 第 ${idx + 1} 位清位 · 焦点留原地`);
          return prev.map((v, k) => (k === idx ? "" : v));
        }
        if (idx > 0) {
          // 空位:回跳上一格并清位(Chakra PinInput 方言)
          setVerified(false);
          addLog(`退格 · 空位回跳至第 ${idx} 位并清位`);
          focusSlot(idx - 1);
          return prev.map((v, k) => (k === idx - 1 ? "" : v));
        }
        return prev;
      });
    }
  };

  const handlePaste = (idx: number, e: ReactClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    const digitsArr = (text.match(/\d/g) ?? []).slice(0, n - idx);
    if (digitsArr.length === 0) return;
    e.preventDefault();
    setValues((prev) => {
      const lastIdx = idx + digitsArr.length - 1;
      const next = prev.map((v, k) =>
        k >= idx && k <= lastIdx ? (digitsArr.at(k - idx) ?? v) : v,
      );
      focusSlot(lastIdx);
      addLog(
        `粘贴 ${digitsArr.length} 位 · 按位分发至第 ${idx + 1}–${lastIdx + 1} 位 · 焦点落最后填充位`,
        "event",
      );
      if (next.every((v) => v !== "")) complete("粘贴 paste");
      return next;
    });
  };

  const resetAll = () => {
    setValues(Array.from({ length: n }, () => ""));
    setVerified(false);
    setLastAction("已清空重填 reset");
    addLog("清空全部 · 焦点回首位");
    focusSlot(0);
  };

  const filledCount = values.filter(Boolean).length;
  // cssVar 型参数(size/gap/radius)由 DemoStage 的 store.setRoot 机制落到舞台根,
  // 组件不再手动注入 style(SJ-04:官方默认值内联 + 订阅即时生效)

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="pin-stage">
        <div className="pin-field">
          <p className="pin-caption">
            输入矩阵 序列×①×即时 · {n} 位定长 · 已填 {filledCount}/{n}
          </p>
          <div className="pin-group" role="group" aria-label={`验证码,${n} 位数字`}>
            {values.map((v, i) => (
              <input
                key={i}
                ref={(el) => {
                  if (el) slotRefs.current.set(i, el);
                  else slotRefs.current.delete(i);
                }}
                className="pin-slot"
                type="text"
                inputMode="numeric"
                maxLength={1}
                autoComplete={i === 0 ? "one-time-code" : "off"}
                value={mask === "asterisk" && v ? "*" : v}
                data-filled={v ? "true" : "false"}
                aria-label={`第 ${i + 1} 位,共 ${n} 位${v ? `,已填${mask === "asterisk" ? "(已掩码)" : ""}` : ""}`}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={(e) => handlePaste(i, e)}
                onFocus={(e) => {
                  // 点选已填位进入覆盖态:全选便于直接键入覆盖(pointerTouch 契约)
                  if (e.target.value) e.target.select();
                }}
              />
            ))}
          </div>
          <div className="pin-actions">
            <button type="button" className="pin-btn" onClick={resetAll}>
              清空重填
            </button>
          </div>
          {verified && (
            <div className="pin-verified" data-verified="true">
              <span className="dot" aria-hidden="true" />
              验证通过(占位) · onFinish 已触发
            </div>
          )}
        </div>
        <div className="pin-panel" role="group" aria-label="读数条 Readouts">
          <p className="pin-panel-title">读数条 Readouts</p>
          <ul className="pin-log" ref={logListRef}>
            {log.map((l) => (
              <li key={l.id} data-kind={l.kind}>
                {l.text}
              </li>
            ))}
          </ul>
          <p className="pin-status" role="status">
            上次动作:{lastAction}
          </p>
        </div>
      </div>
    </DemoStage>
  );
}
