import { useEffect, useMemo, useRef, useState } from "react";
import { demoT, type DemoLocale, type DemoT } from "@/lib/demo-locale";
import { getEntryStore } from "@/lib/store";
import { windowSlot, setWindowSlot } from "@/lib/window-mirror";
import { getWordSegmenterCtor } from "@/lib/platform-capabilities";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

/* 演示文本:故意让 **粗体 / `行内码 / [链接 在流中先后经历「未闭合 → 闭合」,
   与 Streamdown remend 的自愈对象一一对应(调研 15§1.1)。 */
const TARGET_ZH = `## 流式渲染协议 Streaming Protocol

AI 回答按 **token 流**渐进到达,渲染层要在不完整语法下保持版面稳定。

- 未闭合粗体:这句话在流中先是 **半截粗体,随后才闭合;
- 行内代码:吐字节奏由 smoothStream 的 \`delayInMs\` 控制;
- 半截链接:流中先出现 [Streamdown 官方文档](https://streamdown.ai/docs),闭合前要可渲染不可误导。

流结束后光标移除,已完成段落保持稳定(Streamdown 块级 memo)。`;

const TARGET_EN = `## Streaming Protocol

The AI answer arrives progressively as **token streams**; the renderer must keep the layout stable under incomplete syntax.

- Unclosed bold: this sentence is **half bold mid-stream and only closes later;
- Inline code: the typing rhythm is controlled by smoothStream's \`delayInMs\`;
- Half-open link: [Streamdown docs](https://streamdown.ai/docs) appears mid-stream and must stay renderable, not misleading, before it closes.

When the stream ends the caret is removed; finished paragraphs stay stable (Streamdown block memo).`;

/** 演示文本工厂:t 只在组件体内可用 */
const makeTarget = (t: DemoT) => t(TARGET_ZH, TARGET_EN);

/** 逐词分段:优先 Intl.Segmenter(word),回退正则——CJK 逐字、拉丁逐词 */
const TOKEN_RE = /\n|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[A-Za-z0-9][A-Za-z0-9'’\-]*|\s+|[^\s]/gu;

function segmentText(text: string): string[] {
  const Seg = getWordSegmenterCtor();
  if (Seg) {
    return Array.from(new Seg("zh", { granularity: "word" }).segment(text), (s) => s.segment);
  }
  return text.match(TOKEN_RE) ?? [];
}

type TokKind = "text" | "bold" | "code" | "link" | "linkOpen";

interface Tok {
  kind: TokKind;
  text: string;
  href?: string;
}

interface Line {
  kind: "h" | "p" | "li" | "gap";
  toks: Tok[];
}

/**
 * 行级 + 行内解析:与 remend 同语义——repair 开启时,行尾仍未闭合的
 * ** / ` / [demo 按闭合态渲染(自愈);关闭时回显原始语法字符(诚实模式)。
 * 嵌套语法(粗体里的链接等)不在演示范围,逐字教学实现。
 */
function parseInline(src: string, repair: boolean): Tok[] {
  const toks: Tok[] = [];
  let buf = "";
  let bold = false;
  let code = false;
  let link: { text: string } | null = null;

  const push = (kind: TokKind, text: string, href?: string) => {
    if (text) toks.push({ kind, text, href });
  };
  const curKind = (): TokKind => (link !== null ? "text" : code ? "code" : bold ? "bold" : "text");

  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (link !== null) {
      if (c === "]" && src[i + 1] === "(") {
        const close = src.indexOf(")", i + 2);
        if (close !== -1) {
          push("link", link.text, src.slice(i + 2, close));
          link = null;
          i = close;
          continue;
        }
      }
      link.text += c;
      continue;
    }
    if (code) {
      if (c === "`") {
        push("code", buf);
        buf = "";
        code = false;
      } else buf += c;
      continue;
    }
    if (c === "`") {
      push(curKind(), buf);
      buf = "";
      code = true;
      continue;
    }
    if (c === "*" && src[i + 1] === "*") {
      push(curKind(), buf);
      buf = "";
      bold = !bold;
      i++;
      continue;
    }
    if (c === "[") {
      push(curKind(), buf);
      buf = "";
      link = { text: "" };
      continue;
    }
    buf += c;
  }

  // 行尾仍未闭合:repair=on 按闭合态渲染(自愈),off 回显原始语法
  if (link !== null) {
    if (repair) push("linkOpen", link.text + buf);
    else push("text", "[" + link.text + buf);
  } else if (code) {
    if (repair) push("code", buf);
    else push("text", "`" + buf);
  } else if (bold) {
    if (repair) push("bold", buf);
    else push("text", "**" + buf);
  } else push("text", buf);
  return toks;
}

function parseBody(src: string, repair: boolean): Line[] {
  const lines: Line[] = [];
  for (const raw of src.split("\n")) {
    const t = raw.trimEnd();
    if (!t) {
      lines.push({ kind: "gap", toks: [] });
      continue;
    }
    if (t.startsWith("## ")) lines.push({ kind: "h", toks: parseInline(t.slice(3), repair) });
    else if (t.startsWith("- ")) lines.push({ kind: "li", toks: parseInline(t.slice(2), repair) });
    else lines.push({ kind: "p", toks: parseInline(t, repair) });
  }
  return lines;
}

type RunState = "streaming" | "paused" | "done";

const css = `
.srd-wrap { width: min(560px, calc(100% - 24px)); position: relative; }
.srd-scroll {
  height: 272px;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-elev);
  padding: 14px 18px;
  scrollbar-width: thin;
}
.srd-body { font-size: 13px; line-height: 1.75; color: var(--text); }
.srd-body p { margin: 0 0 6px; }
.srd-body .srd-gap { height: 6px; }
.srd-h { font-weight: 650; font-size: 15px; margin: 2px 0 8px; }
.srd-li { padding-left: 16px; position: relative; }
.srd-li::before { content: "•"; position: absolute; left: 4px; opacity: 0.6; }
.srd-code {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px;
  padding: 1px 5px;
  border-radius: 5px;
  background: color-mix(in srgb, var(--accent) 10%, transparent);
}
.srd-link { color: var(--accent); text-decoration: underline; text-underline-offset: 2px; }
.srd-link-open {
  color: var(--accent);
  border-bottom: 1px dashed color-mix(in srgb, var(--accent) 60%, transparent);
  cursor: default;
}
/* 光标:最后一个子元素 ::after + data 属性选字符(Streamdown --streamdown-caret 同型实现) */
.srd-body[data-live="true"] > :last-child::after {
  content: var(--srd-caret-char, "▋");
  margin-left: 2px;
  color: var(--accent);
  animation: srd-blink 0.9s steps(1) infinite;
}
.srd-body[data-caret="none"][data-live="true"] > :last-child::after { content: none; }
@keyframes srd-blink { 50% { opacity: 0; } }
/* 逐段入场(fadeIn / blurIn / slideUp):fill-mode both——批量到达先隐后显不闪烁 */
.srd-body[data-anim="fadeIn"] .srd-t { animation: srd-fade var(--srd-anim-ms, 150ms) ease both; }
.srd-body[data-anim="blurIn"] .srd-t { animation: srd-blur var(--srd-anim-ms, 150ms) ease both; }
.srd-body[data-anim="slideUp"] .srd-t { animation: srd-slide var(--srd-anim-ms, 150ms) ease both; }
@keyframes srd-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes srd-blur { from { opacity: 0; filter: blur(4px); } to { opacity: 1; filter: blur(0); } }
@keyframes srd-slide { from { opacity: 0; translate: 0 6px; } to { opacity: 1; translate: 0 0; } }
.srd-tools {
  position: absolute;
  right: -4px;
  top: -38px;
  display: flex;
  gap: 6px;
}
.srd-tools button {
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg-elev);
  color: var(--text);
  font: inherit;
  font-size: 12px;
  padding: 4px 12px;
  cursor: pointer;
}
.srd-tools button:hover { border-color: var(--accent); color: var(--accent); }
.srd-tools button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.srd-jump {
  position: absolute;
  right: 10px;
  bottom: 44px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg-elev);
  color: var(--text);
  font: inherit;
  font-size: 12px;
  padding: 4px 12px;
  cursor: pointer;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
}
.srd-jump:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.srd-status { margin: 8px 2px 0; font-size: 12px; color: var(--text-faint); }
.srd-hint { position: absolute; left: 12px; bottom: 10px; margin: 0; font-size: 12px; color: var(--text-faint); }
@media (max-width: 900px) {
  /* V27 窄屏档:舞台自身是 flex 行 + 居中,行为时间线(.bh-timeline)与 .srd-wrap 同排,
     360 档把 wrap 挤到 ~143px,重播/停止钮与状态行从左缘伸出被裁——改纵向堆叠,
     wrap 占满整行、时间线移到下方;tools 的绝对定位(top: -38px)在定高不足的窄屏档
     伸出舞台顶(768/900 实测 13px),与左下说明段一并改入文档流 */
  .demo-stage { flex-direction: column; align-items: stretch; }
  .srd-wrap { width: 100%; }
  .srd-tools { position: static; margin-bottom: 6px; justify-content: flex-end; }
  .srd-hint { position: static; margin: 8px 2px 0; }
}
@media (prefers-reduced-motion: reduce) {
  .srd-body[data-anim] .srd-t { animation: none; }
  .srd-body[data-live="true"] > :last-child::after { animation: none; }
}
`;

/**
 * AI 流式响应演示:打字机逐段吐出 markdown。
 * caretType / animStyle / smoothDelayMs / unclosedRepair / lockBottom 为 JS 型参数(订阅 store);
 * animDurationMs 为 CSS 变量型参数(--srd-anim-ms,经 DemoStage 注入)。
 * 光标用最后子元素 ::after(Streamdown --streamdown-caret 同型),锁底可被上滚/wheel 立即打断。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [caretType, setCaretType] = useState(() => store.get("caretType") as string);
  const [animStyle, setAnimStyle] = useState(() => store.get("animStyle") as string);
  const [smoothDelayMs, setSmoothDelayMs] = useState(() => store.get("smoothDelayMs") as number);
  const [repair, setRepair] = useState(() => store.get("unclosedRepair") as string);
  const [lockBottom, setLockBottom] = useState(() => store.get("lockBottom") as string);

  const target = makeTarget(t);
  const units = useMemo(() => segmentText(target), [target]);
  const [count, setCount] = useState(0);
  const [run, setRun] = useState<RunState>("streaming");
  const [pinned, setPinned] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      store.subscribe(() => {
        setCaretType(store.get("caretType") as string);
        setAnimStyle(store.get("animStyle") as string);
        setSmoothDelayMs(store.get("smoothDelayMs") as number);
        setRepair(store.get("unclosedRepair") as string);
        setLockBottom(store.get("lockBottom") as string);
      }),
    [store],
  );

  // 吐字节拍:smoothDelayMs 即 smoothStream delayInMs 语义(10ms 官方默认;0 = 逐帧连吐)
  useEffect(() => {
    if (run !== "streaming") return;
    const id = window.setInterval(() => setCount((c) => Math.min(c + 1, units.length)), Math.max(1, smoothDelayMs));
    return () => window.clearInterval(id);
  }, [run, smoothDelayMs, units.length]);

  useEffect(() => {
    if (run === "streaming" && count >= units.length) setRun("done");
  }, [run, count, units.length]);

  // 锁底:内容增长时把视口钉在底部(use-stick-to-bottom 的程序滚动一侧)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || lockBottom !== "on" || !pinned) return;
    el.scrollTop = el.scrollHeight;
  }, [count, pinned, lockBottom]);

  // 用户滚动判断(无防抖):离开底部即解除粘底,回到底部自动重新粘住
  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setPinned(el.scrollTop + el.clientHeight >= el.scrollHeight - 4);
  };
  const onWheel = (e: React.WheelEvent) => {
    if (e.deltaY < 0) setPinned(false); // 上滚瞬间打断(不设防抖,避免漏事件)
  };

  const replay = () => {
    setCount(0);
    setPinned(true);
    setRun("streaming");
  };

  // 录制模式(?rec):deterministic 播放契约——render(step) 为纯函数帧渲染
  // (count = ⌈step × tokens/steps⌉,零时钟依赖),供 recorder 门禁逐帧判定。
  // 钩子挂载走 window-mirror 单源(证据镜像通道,零结构断言)。
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("rec")) return;
    const steps = 420;
    const per = units.length / steps;
    setWindowSlot("__READY", true);
    setWindowSlot("__LOOP", { step: 0, durationSteps: steps, seed: 7 });
    setWindowSlot("__TRACE", [] as Array<Record<string, unknown>>);
    setWindowSlot("__render", async (step: number) => {
      const clamped = Math.min(steps, Math.max(0, Math.round(step)));
      const n = Math.min(units.length, Math.ceil(clamped * per));
      setCount(n);
      setRun(clamped >= steps ? "done" : "streaming");
      setWindowSlot("__LOOP", { step: clamped, durationSteps: steps, seed: 7 });
      const trace = windowSlot<Array<Record<string, unknown>>>("__TRACE") ?? [];
      trace.push({ step: clamped, count: n, t: clamped * 10 });
      setWindowSlot("__TRACE", trace);
      await new Promise((r) => setTimeout(r, 0));
    });
  }, [units.length]);

  const lines = useMemo(() => parseBody(units.slice(0, count).join(""), repair === "on"), [units, count, repair]);
  const streaming = run === "streaming";
  const status = streaming
    ? t(`生成中 Generating… ${count}/${units.length} tokens`, `Generating… ${count}/${units.length} tokens`)
    : run === "paused"
      ? t("已停止 Stopped(可继续/重播)Stopped — resume or replay", "Stopped — resume or replay")
      : t(`已完成 Done · ${units.length} tokens`, `Done · ${units.length} tokens`);

  return (
    <DemoStage entryId={entryId} schema={schema}>
      {/* 种子契约(V20):data-behavior-state 供打断模糊器逐行对拍状态机 */}
      <div className="srd-wrap" data-behavior-state={run}>
        <div className="srd-tools" role="group" aria-label={t("流控制 Stream controls", "Stream controls")}>
          <button type="button" onClick={replay}>{t("重播 Replay", "Replay")}</button>
          {streaming ? (
            <button type="button" onClick={() => setRun("paused")}>{t("停止 Stop", "Stop")}</button>
          ) : (
            <button type="button" onClick={() => { setRun("streaming"); }} disabled={run === "done"}>
              {t("继续 Resume", "Resume")}
            </button>
          )}
        </div>
        {/* tabIndex={0}:流式内容变长后这里会滚动,须可聚焦(axe scrollable-region-focusable,V25;
            英文页在移动端 360px 下先撞上——是否溢出取决于取样时刻的流式进度,属时序相关) */}
        <div
          ref={scrollRef}
          className="srd-scroll"
          tabIndex={0}
          onScroll={onScroll}
          onWheel={onWheel}
        >
          <div
            className="srd-body"
            role="log"
            aria-label={t("AI 流式回答 AI streaming answer", "AI streaming answer")}
            data-live={streaming ? "true" : "false"}
            data-caret={caretType}
            data-anim={animStyle === "off" ? undefined : animStyle}
            style={{ ["--srd-caret-char" as string]: caretType === "circle" ? '"●"' : '"▋"' }}
          >
            {lines.map((line, li) =>
              line.kind === "gap" ? (
                <div className="srd-gap" key={li} aria-hidden="true" />
              ) : (
                <p key={li} className={line.kind === "h" ? "srd-h" : line.kind === "li" ? "srd-li" : ""}>
                  {line.toks.map((tok, ti) => {
                    const key = `${li}-${ti}`;
                    if (tok.kind === "bold") return <strong className="srd-t" key={key}>{tok.text}</strong>;
                    if (tok.kind === "code") return <code className="srd-code srd-t" key={key}>{tok.text}</code>;
                    if (tok.kind === "link")
                      return (
                        <span className="srd-link srd-t" key={key} title={tok.href}>
                          {tok.text}
                        </span>
                      );
                    if (tok.kind === "linkOpen")
                      return (
                        <span className="srd-link-open srd-t" key={key}>
                          {tok.text}
                        </span>
                      );
                    return <span className="srd-t" key={key}>{tok.text}</span>;
                  })}
                </p>
              ),
            )}
          </div>
        </div>
        {!pinned && (
          <button
            type="button"
            className="srd-jump"
            onClick={() => {
              const el = scrollRef.current;
              if (el) el.scrollTop = el.scrollHeight;
              setPinned(true);
            }}
          >
            {t("↓ 回到底部 Jump to bottom", "Jump to bottom")}
          </button>
        )}
        <p className="srd-status" aria-live="polite">{status}</p>
      </div>
      <style>{css}</style>
      <p className="srd-hint">{t("上滚即打断锁底 Scroll up to interrupt · 流中注意未闭合语法先按闭合态渲染 Watch unclosed syntax heal mid-stream", "Scroll up to interrupt · Watch unclosed syntax heal mid-stream")}</p>
    </DemoStage>
  );
}
