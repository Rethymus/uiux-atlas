/**
 * DemoControlBar:统一演示控制条(demo-kit 消费面,R2-1 验收③)。
 * 控件:播放/暂停、速度 0.5×/1×/2×、scrub、seed 输入、录制导出 webm;
 * 另带 step 读数与回到起点。零依赖(react),样式走站内 token(--surface/
 * --border/--text-dim/--accent),类名前缀 dkc- 防撞。
 *
 * 与数据层的分工(单一事实源):
 * - 播放状态(play/step/scrub)= 时钟的瞬态状态,由 useDemoClock 拥有,不入参 store;
 * - seed/speed = 演示参数,由条目参数 store 拥有(与参数面板、#s= 分享链接、
 *   prompt 快照同源),控制条经 props 回调读写——本组件不直接 import store,
 *   保持对任何数据源可用。
 *
 * 降级纪律:
 * - 环境不支持 MediaRecorder/captureStream → 录制按钮整个不渲染
 *   (canvasRecordingSupport 探测;验收②:不支持时导出按钮降级隐藏);
 * - reduced-motion 由调用方决定 autoPlay,本条不隐藏播放控件(手动播放是
 *   用户显式意图,RM 全停指不自动动)。
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { UseDemoClockApi } from "./useDemoClock";
import { canvasRecordingSupport, downloadBlob, recordCanvasToWebm, type WebmSupport } from "./recorder";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

export interface DemoControlBarProps {
  /** useDemoClock 的返回值(播放/暂停/scrub/速度档外的瞬态引擎状态)。 */
  clock: UseDemoClockApi;
  /** seed(整数;与条目参数 store 同源,经回调读写)。缺省时隐藏 seed 输入。 */
  seed?: {
    value: number;
    min?: number;
    max?: number;
    onChange: (v: number) => void;
  };
  /** 速度(与条目参数 store 同源)。缺省时隐藏速度组。 */
  speed?: {
    value: number;
    onChange: (v: number) => void;
  };
  /** 录制目标 canvas(缺省时隐藏录制按钮)。 */
  getCanvas?: () => HTMLCanvasElement | null;
  /** 录制时长秒数(默认 4;= 一个 240 步 @1× 循环的 4 秒子段)。 */
  recordSeconds?: number;
  /** 录制文件名主体(默认 "demo-kit";产出 <主体>-seed<seed>.webm)。 */
  recordName?: string;
  /** 界面语言(V33:aria-label / title 等文案经 demoT 二选一;缺省 zh,渲染与既往逐字节相同)。 */
  locale?: DemoLocale;
}

/** 速度档位(控制条唯一暴露的三档;引擎不限档,这里限 UI 档)。 */
const SPEED_STEPS = [0.5, 1, 2] as const;
const SPEED_LABEL: Record<number, string> = { 0.5: "0.5×", 1: "1×", 2: "2×" };

export default function DemoControlBar(props: DemoControlBarProps) {
  const { clock, seed, speed, getCanvas, recordSeconds = 4, recordName = "demo-kit", locale } = props;
  const t = demoT(locale);

  const [support, setSupport] = useState<WebmSupport | null>(null);
  const [recording, setRecording] = useState(false); // 0 = 空闲;否则 0–100(%)
  const [progress, setProgress] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  // 客户端挂载后探测录制能力(SSR 渲染期返回 null,水合后收敛)→ 按钮降级隐藏
  useEffect(() => {
    setSupport(canvasRecordingSupport());
    return () => abortRef.current?.abort();
  }, []);

  const onSeedInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!seed) return;
      const v = Math.floor(Number(e.target.value));
      if (!Number.isFinite(v)) return;
      const min = seed.min ?? 1;
      const max = seed.max ?? 9999;
      seed.onChange(Math.min(max, Math.max(min, v)));
    },
    [seed],
  );

  const startRecording = useCallback(async () => {
    const canvas = getCanvas?.();
    if (!canvas || recording) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setRecording(true);
    setProgress(0);
    clock.scrubTo(0); // 从 0 起录:导出片段 = step 0 起的完整子段,语义干净
    clock.play();
    try {
      const result = await recordCanvasToWebm(canvas, {
        seconds: recordSeconds,
        fps: 60,
        signal: controller.signal,
        onProgress: setProgress,
      });
      if (result && result.bytes > 0) {
        const seedPart = seed ? `-seed${seed.value}` : "";
        downloadBlob(result.blob, `${recordName}${seedPart}.webm`);
      }
    } catch (err) {
      console.info("[demo-kit] 录制失败:", err);
    } finally {
      abortRef.current = null;
      setRecording(false);
      setProgress(0);
    }
  }, [getCanvas, clock, recordSeconds, recordName, seed, recording]);

  const seedMin = seed?.min ?? 1;
  const seedMax = seed?.max ?? 9999;

  return (
    <div className="dkc-bar" role="group" aria-label={t("演示控制 Demo playback controls", "Demo playback controls")}>
      {/* 播放/暂停(aria-pressed = 播放中;RM 下默认暂停,点按属显式意图) */}
      <button
        type="button"
        className="dkc-btn"
        data-dkc="play"
        aria-pressed={clock.playing}
        aria-label={clock.playing ? t("暂停 Pause", "Pause") : t("播放 Play", "Play")}
        title={clock.playing ? t("暂停 Pause", "Pause") : t("播放 Play", "Play")}
        onClick={() => clock.toggle()}
      >
        {clock.playing ? "❚❚" : "▶"}
      </button>

      {/* 回到起点(不改播放状态) */}
      <button
        type="button"
        className="dkc-btn"
        data-dkc="rewind"
        aria-label={t("回到起点 Restart from step 0", "Restart from step 0")}
        title={t("回到起点 Restart", "Restart")}
        onClick={() => clock.restart()}
      >
        ⟲
      </button>

      {/* 速度三档(radio 语义:单选;档位写条目 store,面板/快照同源) */}
      {speed && (
        <div className="dkc-speeds" role="group" aria-label={t("速度 Speed", "Speed")}>
          {SPEED_STEPS.map((s) => (
            <button
              key={s}
              type="button"
              className="dkc-speed"
              data-dkc="speed"
              data-speed={s}
              aria-pressed={speed.value === s}
              aria-label={t(`速度 ${SPEED_LABEL[s]}`, `Speed ${SPEED_LABEL[s]}`)}
              onClick={() => speed.onChange(s)}
            >
              {SPEED_LABEL[s]}
            </button>
          ))}
        </div>
      )}

      {/* scrub(原生 range:键盘 ←/→ 步进 1 步、PgUp/PgDn 跳 10%;拖动实时落点) */}
      <input
        type="range"
        className="dkc-scrub"
        data-dkc="scrub"
        min={0}
        max={clock.durationSteps}
        step={1}
        value={clock.step}
        aria-label={t(`进度 scrub(step ${clock.step}/${clock.durationSteps})`, `Scrub (step ${clock.step}/${clock.durationSteps})`)}
        aria-valuetext={`step ${clock.step} of ${clock.durationSteps}`}
        onChange={(e) => clock.scrubTo(Number(e.target.value))}
      />

      {/* step 读数(tabular-nums;aria-hidden:range 的 aria-valuetext 已播报) */}
      <span className="dkc-step" data-dkc="step" aria-hidden="true">
        {String(clock.step).padStart(3, "0")}/{clock.durationSteps}
      </span>

      {/* seed(写条目 store;与面板/分享链接/prompt 快照同源) */}
      {seed && (
        <label className="dkc-seed">
          <span className="dkc-seed-tag" aria-hidden="true">
            seed
          </span>
          <input
            type="number"
            className="dkc-seed-input"
            data-dkc="seed"
            min={seedMin}
            max={seedMax}
            step={1}
            value={seed.value}
            aria-label={t(`随机种子 seed(${seedMin}–${seedMax})`, `Random seed (${seedMin}–${seedMax})`)}
            onChange={onSeedInput}
          />
        </label>
      )}

      {/* 录制导出:不支持的环境整个不渲染(R2-1 验收②的降级路径) */}
      {support?.supported && getCanvas && (
        <button
          type="button"
          className="dkc-rec"
          data-dkc="record"
          aria-label={
            recording
              ? t(`REC ${Math.round(progress * 100)}% — 录制中 recording`, `REC ${Math.round(progress * 100)}% — recording`)
              : t(`REC — 录制 ${recordSeconds} 秒导出 webm Record ${recordSeconds}s to webm`, `REC — Record ${recordSeconds}s to webm`)
          }
          title={support.reason === "ok" ? t(`录制导出 webm(${recordSeconds}s)`, `Record to webm (${recordSeconds}s)`) : support.reason}
          disabled={recording}
          onClick={() => void startRecording()}
        >
          {recording ? `● ${Math.round(progress * 100)}%` : "● REC"}
        </button>
      )}

      <style>{barCss}</style>
    </div>
  );
}

/**
 * 控制条样式(类名前缀 dkc-)。触控热区(dark-6 · 视觉精修 R5):按钮高 30px,按
 * spec §7 用 ::after 伪元素扩出 44px 命中区,视觉尺寸不动;::after 是透明命中层,
 * 不遮挡 focus-visible 环(outline 画在元素自身)。遗留收口 = elementFromPoint
 * 逐像素命中实测后的四处修正(说明写在这里而不是样式串内,不随 <style> 下发):
 * ① 纵向 -8px(原 -7px):绝对定位的 ::after 以 padding box 为包含块,-7px 被
 *    1px 边框吃掉,可见盒外只扩出 6px(实测仅 42px 高,并非 44);-8px 才是可见
 *    盒外各 7px、30+7+7=44px。
 * ② 横向扩边由 7px 收为「相邻间距的一半」——速度钮间距仅 4px,四向各扩时后一个
 *    钮的透明层盖住前一个钮可见右缘 3px(命中图显示 0.5× 右缘 3px 落到 1×);各取
 *    一半时相邻热区不重叠、不侵入邻居可见盒(播放/回到起点 40px、速度钮 42px 宽,
 *    受既有 8px/4px 间距所限;不加宽间距去凑 44)。
 * ③ 行距 8 → 16px——换行档(360/390px)里下一行控件的透明层曾盖住上一行热区
 *    下缘 6px(实测播放钮有效高度仅 38px、scrub 最矮 35px);行距 = 可见盒外上下
 *    扩边之和(7+7)再加 1px 时相邻两行热区不重叠(引擎命中区上缘实测比几何值
 *    多让约 1px,行距取 14 时下一行仍吃掉上一行下缘 1px)。列距仍 8px:换行
 *    位置与条宽不变。
 * ④ seed 输入框补热区——替换元素不渲染伪元素,由外层 label 承担扩边(label 无
 *    边框,-7px 即 44px;点扩边 = 点 label = 聚焦输入框);输入框自身 z-index 提到
 *    透明层之上,原生步进箭头仍可直接命中。
 * .dkc-scrub 是替换元素(input),伪元素不渲染——44px 命中区由全站
 * input[type="range"] 规则提供(global.css §3 滑杆解剖:height 44px + margin -6px 0,
 * 布局占位 32px);该规则特异性 (0,1,1) 高于本类,原先写在样式串里的
 * margin-block:-7px 从未生效,已删,不另写覆盖。
 */
const barCss = `
.dkc-bar {
  display: flex; align-items: center; flex-wrap: wrap;
  column-gap: 8px; row-gap: 16px; /* 行距 = 可见盒外上下扩边之和 + 1px(见上方说明 ③) */
  width: 100%; margin-top: 10px; padding: 8px 10px;
  border: 1px solid var(--border); border-radius: 10px;
  background: var(--surface); color: var(--text-dim);
}
.dkc-bar:focus-within { border-color: var(--accent); }
.dkc-btn, .dkc-speed, .dkc-rec {
  appearance: none; border: 1px solid var(--border); border-radius: 8px;
  background: var(--surface-2); color: var(--text-dim);
  min-width: 34px; height: 30px; padding: 0 10px;
  font: inherit; font-size: 13px; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
  position: relative;
}
.dkc-btn::after { content: ""; position: absolute; inset: -8px -4px; } /* play↔rewind 间距 8px:各取一半 */
.dkc-speed::after { content: ""; position: absolute; inset: -8px -2px; } /* 速度钮间距 4px:各取一半 */
.dkc-rec::after { content: ""; position: absolute; inset: -8px -2px; } /* 2px 横向只为盖住圆角四角 */
.dkc-btn { font-size: 11px; letter-spacing: 0.05em; }
.dkc-btn:hover, .dkc-speed:hover, .dkc-rec:hover { color: var(--text); border-color: var(--accent); }
.dkc-btn:focus-visible, .dkc-speed:focus-visible, .dkc-rec:focus-visible, .dkc-scrub:focus-visible, .dkc-seed-input:focus-visible {
  outline: 2px solid var(--accent); outline-offset: 2px;
}
.dkc-btn[aria-pressed="true"], .dkc-speed[aria-pressed="true"] {
  background: var(--accent-dim); border-color: var(--accent); color: var(--text);
}
.dkc-speeds { display: inline-flex; gap: 4px; }
.dkc-speed { min-width: 40px; font-variant-numeric: tabular-nums; }
.dkc-scrub { flex: 1 1 140px; min-width: 120px; accent-color: var(--accent); height: 44px; }
.dkc-step {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px; font-variant-numeric: tabular-nums;
  color: var(--text-faint); min-width: 66px; text-align: center;
}
.dkc-seed { display: inline-flex; align-items: center; gap: 6px; position: relative; }
.dkc-seed::after { content: ""; position: absolute; inset: -7px 0; }
.dkc-seed-tag {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-faint);
}
.dkc-seed-input {
  position: relative; z-index: 1; /* 盖在 .dkc-seed::after 之上:输入框本体与步进箭头直接可点 */
  width: 76px; height: 30px; padding: 0 8px;
  border: 1px solid var(--border); border-radius: 8px;
  background: var(--surface-2); color: var(--text);
  font: inherit; font-size: 13px; font-variant-numeric: tabular-nums;
}
.dkc-rec[disabled] { opacity: 0.6; cursor: progress; }
.dkc-rec { color: var(--text); font-variant-numeric: tabular-nums; }
`;
