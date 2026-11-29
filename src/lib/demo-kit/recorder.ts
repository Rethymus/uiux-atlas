/**
 * canvas 录制导出:captureStream(60) + MediaRecorder → webm(零依赖浏览器 API)。
 * 调研 22§7 R2-1 验收②:canvas 条目可导出 webm;不支持的环境(老 Safari、
 * 无 MediaRecorder 的 WebView)由 canvasRecordingSupport() 报告,消费方把
 * 录制按钮降级隐藏——绝不渲染一个点了必炸的按钮。
 *
 * mime 候选从优到劣:vp9 → vp8 → 裸 webm(容器默认编码);全部探测
 * MediaRecorder.isTypeSupported,避免「选了不支持的 mime → 录出 0 字节」。
 *
 * 确定性说明:录制的是实时时钟画面,产物必然随真实时序抖动(帧间距不完全
 * 一致)——录制导出不承诺逐字节可复现,确定性承诺只覆盖渲染路径
 * (同 seed + 同 step 逐帧一致);这条边界如实写进条目正文。
 */

export interface WebmSupport {
  /** 当前环境能否走 captureStream + MediaRecorder 出 webm。 */
  supported: boolean;
  /** 不支持时的人类可读原因(进 console.info 与 aria 描述)。 */
  reason: string;
  /** 实际选中的 mime(仅 supported 时非空)。 */
  mimeType?: string;
}

const MIME_CANDIDATES = [
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm",
] as const;

/** MediaRecorder.isTypeSupported 的容错封装(老实现可能抛异常/缺失)。 */
function isTypeSupported(mime: string): boolean {
  try {
    return typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mime);
  } catch {
    return false;
  }
}

/** SSR 安全:无 window/无 MediaRecorder/无 captureStream 一律 supported: false。 */
export function canvasRecordingSupport(): WebmSupport {
  if (typeof window === "undefined") {
    return { supported: false, reason: "非浏览器环境(SSR)" };
  }
  if (typeof MediaRecorder === "undefined") {
    return { supported: false, reason: "MediaRecorder 不可用(浏览器不支持)" };
  }
  if (
    typeof HTMLCanvasElement === "undefined" ||
    typeof HTMLCanvasElement.prototype.captureStream !== "function"
  ) {
    return { supported: false, reason: "canvas.captureStream 不可用(浏览器不支持)" };
  }
  const mimeType = MIME_CANDIDATES.find((m) => isTypeSupported(m));
  if (!mimeType) {
    return { supported: false, reason: "无受支持的 webm 编码档(isTypeSupported 全 false)" };
  }
  return { supported: true, reason: "ok", mimeType };
}

export interface RecordCanvasOptions {
  /** 录制时长(秒;1–60 越界 clamp 到 1,防呆)。 */
  seconds: number;
  /** 采样帧率(默认 60,即 captureStream(60))。 */
  fps?: number;
  /** 进度回调(0–1;录制期间至少触发一次;取消时触发 fraction=1 后 resolve null)。 */
  onProgress?: (fraction: number) => void;
  /** 取消信号:abort() 后在下一进度拍点停表并落盘已录内容。 */
  signal?: AbortSignal;
}

export interface RecordedWebm {
  blob: Blob;
  mimeType: string;
  bytes: number;
  seconds: number;
}

/**
 * 录制 canvas 到 webm Blob。
 * 前置:canvas 必须持续重绘(captureStream 按 paint 采样;暂停的时钟录出的是静帧,
 * 消费方应在录制前 play(),demo-clock 条目的控制条就是这么做的)。
 * 失败路径(MediaRecorder 异常、stream 中断)抛出原错误,由调用方告知用户。
 */
export async function recordCanvasToWebm(
  canvas: HTMLCanvasElement,
  options: RecordCanvasOptions,
): Promise<RecordedWebm | null> {
  const seconds = Math.min(60, Math.max(1, options.seconds));
  const fps = Math.min(120, Math.max(1, Math.floor(options.fps ?? 60)));
  const support = canvasRecordingSupport();
  if (!support.supported || !support.mimeType) {
    throw new Error(`recordCanvasToWebm: 环境不支持(${support.reason})`);
  }
  const mimeType = support.mimeType;

  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, {
    mimeType,
    // 演示件 720p 级画面 8Mbps 足够清晰,避免默认码率在低噪画面上过度压缩
    videoBitsPerSecond: 8_000_000,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopped = new Promise<void>((resolve, reject) => {
    recorder.onstop = () => resolve();
    recorder.onerror = () => reject(new Error("MediaRecorder 录制失败(onerror)"));
  });

  recorder.start(250); // 250ms 分片:进度/取消粒度,不毕其功于一 chunk
  const t0 = Date.now();
  const deadline = t0 + seconds * 1000;

  let aborted = false;
  const onAbort = () => {
    aborted = true;
  };
  options.signal?.addEventListener("abort", onAbort);

  try {
    while (Date.now() < deadline) {
      if (aborted) break;
      await new Promise((r) => setTimeout(r, Math.min(200, Math.max(1, deadline - Date.now()))));
      options.onProgress?.(Math.min(1, (Date.now() - t0) / (seconds * 1000)));
      if (aborted) break;
    }
  } finally {
    options.signal?.removeEventListener("abort", onAbort);
    options.onProgress?.(1);
    if (recorder.state !== "inactive") recorder.stop();
    stream.getTracks().forEach((t) => t.stop());
  }
  await stopped;

  if (chunks.length === 0) return null;
  const blob = new Blob(chunks, { type: mimeType });
  return { blob, mimeType, bytes: blob.size, seconds };
}

/** 触发浏览器下载(a[download];调用方负责命名,如 demo-clock-seed2026.webm)。 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // 释放对象 URL:留给下一帧,防 Safari 上立即 revoke 掉下载
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
