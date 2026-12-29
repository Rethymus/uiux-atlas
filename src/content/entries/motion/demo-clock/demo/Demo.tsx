import { useCallback, useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { DemoControlBar } from "@/lib/demo-kit";
import { mulberry32, useDemoClock, usePrefersReducedMotion } from "@/lib/demo-kit";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

interface StageParams {
  seed: number;
  speed: number;
  particles: number;
  ghosts: number;
  waves: number;
}

/** 逻辑周长:240 步(1× 档 = 240 × 16.67ms = 4 秒一圈)。 */
const DURATION_STEPS = 240;
/** 画布逻辑尺寸(16:9;backing store 随 DPR 缩放,门禁 DSF=1 时恰为 720×405)。 */
const CANVAS_W = 720;
const CANVAS_H = 405;
const TAU = Math.PI * 2;

const css = `
/* demo-clock 舞台:canvas 横向铺满、内部逻辑 720×405(DPR 缩放出清晰位图);
   ≤900 单栏档顶部预留铭牌带 --plate-h,与 slot-spring 同纪律(绝对填充不压铭牌) */
.dc-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 8px; }
@media (max-width: 900px) {
  .dc-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
.dc-canvas-wrap { width: min(640px, calc(100% - 16px)); } /* V26:原 720px(高 405)时画布上沿被舞台裁掉 15px、第二段说明被下沿裁掉;收到 640px 后画布 + 控制条 + 两段说明整体落进舞台 */
.dc-stage > .dkc-bar { width: 100%; } /* 控制条与舞台内容同宽(见 JSX 里的说明) */
.dc-canvas {
  display: block; width: 100%; height: auto; aspect-ratio: 16 / 9;
  border: 1px solid var(--border); border-radius: 10px; background: var(--surface);
}
.dc-hint { max-width: 620px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
.dc-hint + .dc-hint { margin-top: 6px; }
.dc-hint-tag {
  display: inline-block; margin-right: 8px; padding: 1px 8px;
  border: 1px solid var(--border); border-radius: 999px; background: var(--surface);
  font-family: var(--font-mono); font-size: 11px; font-weight: 500;
  letter-spacing: 0.08em; text-transform: uppercase;
}
.dc-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`;

/**
 * 确定性舞台绘制:f(seed, step, params) 纯函数——随机量只来自 mulberry32 派生流,
 * 不共享可变状态;scrub 到任意 step(含倒拖)即时落位,同 seed 同 step 逐帧一致
 * (R2-1 验收①由 scripts/check-demo-kit.mjs 两次会话截图 exact=0 实证)。
 * 颜色经 getComputedStyle 读站内 token(主题切换即重绘),画布无文本(无字体时序)。
 */
function drawScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
  step: number,
  params: StageParams,
  palette: { accent: string; accentStrong: string; textFaint: string },
): void {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const minDim = Math.min(w, h);

  // ── 波形层:每层独立 mulberry32 派生流(振幅/频率/相位),解析函数直接吃 step ──
  for (let layer = 0; layer < params.waves; layer += 1) {
    const rng = mulberry32((seed ^ (0x51ed270b + layer)) >>> 0);
    const amp = h * (0.1 + 0.06 * rng());
    const freq = 2 + Math.floor(rng() * 4);
    const phase = rng() * TAU;
    const y0 = h * (0.3 + 0.16 * layer);
    ctx.globalAlpha = 0.85 - 0.22 * layer;
    ctx.strokeStyle = layer === 0 ? palette.accent : palette.accentStrong;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const u = x / w;
      const y =
        y0 +
        amp * Math.sin(u * TAU * freq + phase + step * 0.05 * (layer + 1)) +
        amp * 0.35 * Math.sin(u * TAU * (freq * 1.7) - step * 0.03);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // ── 粒子群:每枚独立派生流,椭圆轨道 + 亮度呼吸;残影按 2 步距解析重绘 ──
  for (let i = 0; i < params.particles; i += 1) {
    const rng = mulberry32((Math.imul(seed, 0x9e3779b1) ^ Math.imul(i + 1, 0x85ebca6b)) >>> 0);
    const baseAngle = rng() * TAU;
    const orbitR = minDim * (0.16 + 0.3 * rng());
    const angSpeed = (0.004 + 0.016 * rng()) * (rng() < 0.5 ? 1 : -1);
    const squash = 0.5 + 0.2 * rng();
    const tilt = rng() * TAU;
    const size = 1.2 + 2.4 * rng();
    const twinkle = rng() * TAU;
    const useStrong = rng() < 0.35;
    const color = useStrong ? palette.accentStrong : palette.accent;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    for (let g = params.ghosts; g >= 0; g -= 1) {
      const ghostStep = step - g * 2;
      const angle = baseAngle + ghostStep * angSpeed;
      const ox = Math.cos(angle) * orbitR;
      const oy = Math.sin(angle) * orbitR * squash;
      const x = cx + ox * cosT - oy * sinT;
      const y = cy + ox * sinT + oy * cosT;
      const fade = g === 0 ? 1 : (1 - g / (params.ghosts + 1)) * 0.55;
      const breathe = 0.55 + 0.4 * Math.abs(Math.sin(twinkle + ghostStep * 0.02));
      ctx.globalAlpha = Math.min(1, fade * breathe);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, g === 0 ? size : size * (1 - g / (params.ghosts + 2)), 0, TAU);
      ctx.fill();
    }
  }

  // ── 静态基准几何:中心十字与刻度圆(与 seed 无关的坐标参照,供逐帧对照)──
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = palette.textFaint;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy);
  ctx.lineTo(cx + 8, cy);
  ctx.moveTo(cx, cy - 8);
  ctx.lineTo(cx, cy + 8);
  ctx.stroke();
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(cx, cy, minDim * 0.46, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/**
 * 演示时钟(吃狗粮条目):控制条驱动 seeded 粒子/波形舞台。
 * - 参数(seed/speed/particles/ghosts/waves)全部 JS 型,订阅条目 store——
 *   与参数面板、#s= 分享链接、prompt 快照同一事实源;
 * - 播放状态(play/step/scrub)由 useDemoClock 拥有,不入 store(瞬态不分享);
 * - reduced-motion:默认暂停(RM 全停),点播放 = 用户显式意图;
 * - 录制:support 探测不支持 → DemoControlBar 整体隐藏 REC 按钮。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = (): StageParams => ({
    seed: store.get("seed") as number,
    speed: Number(store.get("speed")),
    particles: store.get("particles") as number,
    ghosts: store.get("ghosts") as number,
    waves: store.get("waves") as number,
  });
  const [params, setParams] = useState<StageParams>(readParams);
  const reduced = usePrefersReducedMotion();

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 参数面板 → demo:store 改动即时生效(与 slot-spring 同订阅纪律)
  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    [store],
  );

  // 主题色解析:每次绘制前现读(主题切换下一帧即换色;无缓存防陈旧)
  const paletteRef = useRef({ accent: "#6db2ff", accentStrong: "#9cc9ff", textFaint: "#8b96a3" });
  const readPalette = useCallback(() => {
    const el = wrapRef.current;
    if (!el || typeof getComputedStyle !== "function") return;
    const cs = getComputedStyle(el);
    const accent = cs.getPropertyValue("--accent").trim();
    const accentStrong = cs.getPropertyValue("--accent-strong").trim();
    const textFaint = cs.getPropertyValue("--text-faint").trim();
    if (accent) paletteRef.current = { accent, accentStrong, textFaint };
  }, []);

  // 绘制入口:backing store 随 DPR/尺寸就位后按逻辑坐标绘制
  const drawAt = useCallback(
    (step: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dpr = Math.min(2, Math.max(1, typeof window === "undefined" ? 1 : window.devicePixelRatio || 1));
      const cssW = canvas.clientWidth || CANVAS_W;
      const cssH = Math.round((cssW * CANVAS_H) / CANVAS_W);
      const bw = Math.round(cssW * dpr);
      const bh = Math.round(cssH * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      readPalette();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawScene(ctx, cssW, cssH, params.seed, step, params, paletteRef.current);
    },
    [params, readPalette],
  );

  const drawRef = useRef(drawAt);
  drawRef.current = drawAt;

  const clock = useDemoClock({
    durationSteps: DURATION_STEPS,
    loop: true,
    autoPlay: !reduced, // RM:默认暂停;正常环境开场即播(演示台语义)
    initialSpeed: params.speed,
    onTick: (step) => drawRef.current(step),
  });

  // 速度档(store enum "0.5"/"1"/"2")→ 引擎倍率
  useEffect(() => {
    clock.setSpeed(params.speed);
    // clock 实例稳定;speed 是唯一意图依赖
  }, [params.speed]);

  // 参数变化(seed/particles/ghosts/waves)→ 按当前 step 立即重绘(暂停中也生效)
  useEffect(() => {
    drawAt(clock.step);
    // clock.step 是读值不是依赖意图
  }, [drawAt]);

  // 尺寸/DPR 变化 → 重绘(ResizeObserver:门禁固定视口下只触发一次)
  useEffect(() => {
    const el = wrapRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas || typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(() => drawRef.current(clock.step));
    ro.observe(canvas);
    return () => ro.disconnect();
    // 挂载期一次性订阅
  }, []);

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="dc-stage">
        <div className="dc-canvas-wrap" ref={wrapRef}>
          <canvas
            ref={canvasRef}
            className="dc-canvas"
            role="img"
            aria-label={t(
              `确定性演示台:seed ${params.seed},${params.particles} 枚粒子 + ${params.waves} 层波形,固定步长 16.67ms`,
              `Deterministic demo stage: seed ${params.seed}, ${params.particles} particles + ${params.waves} wave layers, fixed 16.67ms step`,
            )}
          />
        </div>
        {/* V26:控制条移出画布包裹层、与舞台内容同宽——画布收窄到 640px 后,同宽的控制条排不进一行会折成两行 */}
        <DemoControlBar
          clock={clock}
          locale={locale}
          seed={{ value: params.seed, min: 1, max: 9999, onChange: (v) => store.set("seed", v) }}
          speed={{ value: params.speed, onChange: (v) => store.set("speed", String(v)) }}
          getCanvas={() => canvasRef.current}
          recordSeconds={4}
          recordName="demo-clock"
        />
        <p className="dc-hint">
          {t(
            "场景 = f(seed, step) 纯函数:粒子与波形全部由 mulberry32(seed) 派生流解析重绘,scrub 倒拖也逐帧精确; 时钟固定步长 16.67ms,0.5×/1×/2× 只改真实时间→步数的换算。",
            "The scene = f(seed, step) is a pure function: particles and waves redraw analytically from mulberry32(seed) derived streams; scrubbing backwards lands frame-exact. The clock step is fixed at 16.67ms — 0.5×/1×/2× only change the real-time to step-count conversion.",
          )}
        </p>
        <p className="dc-hint">
          <span className="dc-hint-tag">RM</span>
          {t(
            "reduced-motion 默认暂停,点播放为显式观看;不支持 MediaRecorder 的浏览器自动隐藏 ● REC(Safari 旧版等), 录制导出 4 秒 webm(step 0 起)。 The scene is a pure function of (seed, step): every dot and wave redraws analytically — scrubbing backwards lands exactly, same seed + same step replays frame-identical.",
            "Reduced motion starts paused — pressing play is an explicit request; browsers without MediaRecorder hide the ● REC button automatically (older Safari, etc.), recordings export a 4s webm from step 0. The scene is a pure function of (seed, step): every dot and wave redraws analytically — scrubbing backwards lands exactly, same seed + same step replays frame-identical.",
          )}
        </p>
        <p className="dc-sr">
          {t(
            `演示时钟:固定步长 ${DURATION_STEPS} 步循环画布动画,seed 控制随机布局,scrub 可拖到任意帧,录制按钮导出 webm 视频。`,
            `Demo clock: fixed-step canvas animation looping over ${DURATION_STEPS} steps; the seed controls the random layout, scrubbing moves to any frame, and the record button exports a webm video.`,
          )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
