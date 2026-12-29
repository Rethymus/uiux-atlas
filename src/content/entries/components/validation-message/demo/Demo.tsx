import { useEffect, useRef, useState } from "react";
import { demoT, type DemoLocale, type DemoT } from "@/lib/demo-locale";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

type DetailTier = "detailed" | "concise";
type IconMode = "on" | "off";
type HelpMode = "on" | "off";
type Strategy = "submit" | "instant";
type Verdict = "invalid" | "valid";

interface LogEntry {
  id: number;
  text: string;
  kind: "path" | "event";
}

/** 邮箱正则(教学级:非空、含 @、@ 后含域名点) */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const makeCopy = (t: DemoT) => ({
  invalid: {
    detailed: t("地址需包含 @ 与域名,例如 name@example.com", "Must include @ and a domain, e.g. name@example.com"),
    concise: t("邮箱格式不正确", "Invalid email"),
  },
  valid: {
    detailed: t("邮箱格式正确——可用于登录与找回", "Valid email — usable for sign-in and recovery"),
    concise: t("邮箱格式正确", "Valid email"),
  },
});

const HELP_TEXT = "邮箱用于登录与找回,不会公开";

const css = `
.vm-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.vm-field {
  position: relative;
  flex: 1 1 320px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  overflow: hidden;
}
.vm-card {
  width: min(360px, 88%);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 20px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
}
.vm-label {
  margin: 0;
  font-size: 13px;
  color: var(--text);
}
.vm-input {
  height: 44px;
  padding: 0 12px;
  border: 1.5px solid var(--border-strong);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text);
  font-size: 14px;
}
.vm-input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 28%, transparent);
}
.vm-input[aria-invalid="true"] {
  border-color: #d64545;
}
.vm-message {
  margin: 0;
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 12.5px;
  line-height: 1.5;
}
.vm-message[data-verdict="invalid"] {
  color: var(--danger); /* 提示落在随主题的舞台上:站内 danger token 两套主题都 ≥ 4.8:1(V25) */
}
.vm-message[data-verdict="valid"] {
  color: #3fae6a;
}
.vm-message .vm-icon {
  flex: none;
  font-weight: 700;
}
.vm-help {
  margin: 0;
  font-size: 12px;
  color: var(--text-mute);
}
.vm-btn {
  min-height: 44px;
  padding: 0 18px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--bg-raised);
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
  align-self: flex-start;
}
.vm-btn:hover { border-color: var(--accent); }
.vm-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.vm-panel {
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
.vm-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.vm-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.vm-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.vm-status {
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
  .vm-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .vm-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .vm-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .vm-stage { padding-inline: 8px; }
  .vm-field { flex-grow: 999; }
  .vm-panel { flex-grow: 1; min-height: 240px; }
}
`;

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    detail: store.get("detail") as DetailTier,
    icon: store.get("icon") as IconMode,
    helpText: store.get("helpText") as HelpMode,
    strategy: store.get("strategy") as Strategy,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { detail, icon, helpText, strategy } = params;

  // 默认态 = 「已提交出错过」的呈现态:预填非法值 + 判定为非法 + 消息内联可见
  const [value, setValue] = useState("user@");
  const [verdict, setVerdict] = useState<Verdict>("invalid");
  const [lastAction, setLastAction] = useState(t("默认态:预填非法值 · 错误消息内联可见", "Default: invalid prefill · error visible inline"));
  const [log, setLog] = useState<LogEntry[]>([]);
  const logIdRef = useRef(0);
  const logListRef = useRef<HTMLUListElement>(null);

  const addLog = (text: string, kind: "path" | "event" = "path") => {
    logIdRef.current += 1;
    setLog((prev) => [...prev.slice(-23), { id: logIdRef.current, text, kind }]);
  };

  useEffect(() => {
    logListRef.current?.scrollTo({ top: logListRef.current.scrollHeight });
  }, [log]);

  const judge = (raw: string, via: string): Verdict => {
    const v: Verdict = EMAIL_RE.test(raw) ? "valid" : "invalid";
    const word = v === "valid" ? t("合法", "valid") : t("非法", "invalid");
    const mark = v === "valid" ? t("合法 ✓", "valid ✓") : t("非法 ✗", "invalid ✗");
    setVerdict(v);
    setLastAction(t(`判定:${word}(${via})`, `${word} (${via})`));
    addLog(t(`判定:${mark} · 触发=${via}`, `Verdict: ${mark} · trigger=${via}`), "event");
    return v;
  };

  const handleChange = (raw: string) => {
    setValue(raw);
    // strategy = 输入家族 I3 轴双挂:instant 档逐键即判,submit 档只改值不判
    if (strategy === "instant") judge(raw, t("即时 keystroke", "instant keystroke"));
  };

  const revalidate = () => {
    judge(value, t("重新校验按钮", "Revalidate button"));
  };

  const copy = makeCopy(t)[verdict][detail];
  const msgId = "vm-message-text";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="vm-stage">
        <div className="vm-field">
          <div className="vm-card">
            <label className="vm-label" htmlFor="vm-email">
              {t("邮箱 Email", "Email")}
            </label>
            <input
              id="vm-email"
              className="vm-input"
              type="text"
              value={value}
              aria-invalid={verdict === "invalid" ? "true" : "false"}
              aria-describedby={msgId}
              onChange={(e) => handleChange(e.target.value)}
            />
            <p
              id={msgId}
              className="vm-message"
              data-verdict={verdict}
              data-icon={icon}
            >
              {icon === "on" && (
                <span className="vm-icon" aria-hidden="true">
                  {verdict === "invalid" ? "!" : "✓"}
                </span>
              )}
              <span>{copy}</span>
            </p>
            {helpText === "on" && <p className="vm-help">{t(HELP_TEXT, "For sign-in and recovery; not public")}</p>}
            <button type="button" className="vm-btn" onClick={revalidate}>
              {t("重新校验", "Revalidate")}
            </button>
          </div>
        </div>
        <div className="vm-panel" role="group" aria-label={t("读数条 Readouts", "Readouts")}>
          <p className="vm-panel-title">{t("读数条 Readouts", "Readouts")}</p>
          <ul className="vm-log" ref={logListRef}>
            {log.map((l) => (
              <li key={l.id} data-kind={l.kind}>
                {l.text}
              </li>
            ))}
          </ul>
          <p className="vm-status" role="status">
            {lastAction}
          </p>
        </div>
      </div>
    </DemoStage>
  );
}
