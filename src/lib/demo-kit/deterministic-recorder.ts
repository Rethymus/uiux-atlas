export interface RecorderLoop {
  step: number;
  durationSteps: number;
  seed: number;
}

export interface RecorderTrace extends RecorderLoop {
  [key: string]: unknown;
}

export interface RecorderApi {
  __READY: boolean;
  __LOOP: RecorderLoop;
  __TRACE: RecorderTrace;
  __render: (step: number) => Promise<void>;
}

interface RecorderWindow extends Window {
  __READY?: boolean;
  __LOOP?: RecorderLoop;
  __TRACE?: RecorderTrace;
  __render?: (step: number) => Promise<void>;
}

interface InstallRecorderOptions {
  durationSteps: number;
  seed: number;
  render: (step: number) => Promise<Record<string, unknown>>;
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

/** Install the shared deterministic recorder surface used by V14 demos. */
export function installRecorder({ durationSteps, seed, render }: InstallRecorderOptions): () => void {
  const params = new URLSearchParams(window.location.search);
  if (!params.has("rec")) return () => {};
  const win = window as RecorderWindow;
  const loop: RecorderLoop = { step: 0, durationSteps, seed };
  const api: RecorderApi = {
    __READY: false,
    __LOOP: loop,
    __TRACE: { ...loop },
    __render: async (rawStep: number) => {
      const step = Math.max(0, Math.min(durationSteps, Math.floor(Number.isFinite(rawStep) ? rawStep : 0)));
      loop.step = step;
      const trace = await render(step);
      api.__TRACE = { ...loop, ...trace };
      win.__TRACE = api.__TRACE;
    },
  };
  win.__READY = api.__READY;
  win.__LOOP = api.__LOOP;
  win.__TRACE = api.__TRACE;
  win.__render = api.__render;
  document.documentElement.dataset.rec = "true";
  let disposed = false;
  void document.fonts?.ready.then(async () => {
    await nextFrame();
    await nextFrame();
    if (disposed) return;
    api.__READY = true;
    win.__READY = true;
  });
  return () => {
    disposed = true;
    if (win.__LOOP === api.__LOOP) {
      delete win.__READY;
      delete win.__LOOP;
      delete win.__TRACE;
      delete win.__render;
      delete document.documentElement.dataset.rec;
    }
  };
}
