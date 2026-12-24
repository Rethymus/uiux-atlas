// Per-entry interaction recipes for check-demos.
// A recipe only prepares a legitimate UI state and drives the same controls a user would;
// it never exposes test hooks or bypasses the six generic assertions.
import { sleep } from "./shot.mjs";

async function clickParamButton(page, group, text) {
  const ok = await page.evaluate(({ group, text }) => {
    const panel = document.querySelector(".param-panel");
    if (!panel) return false;
    const root = Array.from(panel.querySelectorAll('[role="group"]')).find((el) => el.getAttribute("aria-label") === group);
    const button = root ? Array.from(root.querySelectorAll("button")).find((el) => (el.textContent ?? "").trim().includes(text)) : null;
    if (!button || button.disabled) return false;
    button.click();
    return true;
  }, { group, text });
  if (!ok) throw new Error(`param button not found: ${group} / ${text}`);
  await sleep(40);
}

async function setRange(page, label, target) {
  const result = await page.evaluate(({ label, target }) => {
    const panel = document.querySelector(".param-panel");
    const input = panel ? Array.from(panel.querySelectorAll('input[type="range"], input[type="number"]')).find((el) => el.getAttribute("aria-label") === label) : null;
    if (!input) return { ok: false, reason: "recipe-control-missing", detail: `range not found: ${label}` };
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    const value = target === "min" ? input.min : target === "max" ? input.max : String(target);
    const before = input.value;
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, before, target: value, tS: Math.round(performance.timeOrigin + performance.now()) };
  }, { label, target });
  if (!result.ok) throw new Error(result.detail);
  await sleep(40);
  return result;
}

async function waitForFunction(page, fn, arg, timeout = 5000) {
  await page.waitForFunction(fn, arg, { timeout });
}

async function clickStage(page, selector) {
  const handle = await page.$(selector);
  if (!handle) throw new Error(`stage selector not found: ${selector}`);
  await handle.click();
}

const simpleSlider = (label, verify) => ({ stimulusSpec: { kind: "slider", label }, verify });
const simpleButton = (group, text, verify) => ({ stimulusSpec: { kind: "option-button", group, text }, verify });

const DEMO_RECIPES = {
  "components/cascader": {
    stimulus: { kind: "recipe", label: "hover-drill" },
    async prepare(page) {
      await clickStage(page, ".cs-trigger");
      await page.waitForSelector(".cs-popup");
    },
    async apply(page) {
      await clickParamButton(page, "expandTrigger", "悬停 hover");
      return page.evaluate(() => {
        const option = document.querySelector(".cs-col:first-child .cs-opt");
        if (!option) return { ok: false, reason: "recipe-target-missing", detail: "cascader first option missing" };
        const tS = Math.round(performance.timeOrigin + performance.now());
        option.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
        return { ok: true, before: 1, target: 2, tS, key: "hover-drill" };
      });
    },
    async verify(page, _rec, add) {
      const columns = await page.$$eval(".cs-col", (els) => els.length);
      checkRecipe(add, columns >= 2, `cascader hover produced ${columns} columns`);
    },
  },
  "components/collapse-panel": {
    stimulus: { kind: "recipe", label: "accordion-switch" },
    async prepare(page) {
      await clickStage(page, "#cp-btn-address");
      await waitForFunction(page, () => document.querySelector("#cp-btn-address")?.getAttribute("aria-expanded") === "true");
    },
    async apply(page) {
      await clickParamButton(page, "accordion", "单开 on");
      return page.evaluate(() => {
        const button = document.querySelector("#cp-btn-invoice");
        if (!button) return { ok: false, reason: "recipe-target-missing", detail: "invoice panel missing" };
        const tS = Math.round(performance.timeOrigin + performance.now());
        button.click();
        return { ok: true, before: "multi", target: "single", tS, key: "accordion-switch" };
      });
    },
    async verify(page, _rec, add) {
      const state = await page.evaluate(() => ({
        basic: document.querySelector("#cp-btn-basic")?.getAttribute("aria-expanded"),
        address: document.querySelector("#cp-btn-address")?.getAttribute("aria-expanded"),
        invoice: document.querySelector("#cp-btn-invoice")?.getAttribute("aria-expanded"),
      }));
      checkRecipe(add, state.basic === "false" && state.address === "false" && state.invoice === "true", JSON.stringify(state));
    },
  },
  "components/dropdown": {
    stimulus: { kind: "recipe", label: "placement-open" },
    async prepare(page) {
      await clickParamButton(page, "trigger", "点击(click)");
      await clickStage(page, ".dd-btn");
      await page.waitForSelector('.dd-menu[data-open]');
    },
    async apply(page) {
      return page.evaluate(() => {
        const panel = document.querySelector(".param-panel");
        const root = panel ? Array.from(panel.querySelectorAll('[role="group"]')).find((el) => el.getAttribute("aria-label") === "placement") : null;
        const button = root ? Array.from(root.querySelectorAll("button")).find((el) => (el.textContent ?? "").includes("下右")) : null;
        if (!button) return { ok: false, reason: "recipe-control-missing", detail: "placement button missing" };
        const tS = Math.round(performance.timeOrigin + performance.now());
        button.click();
        return { ok: true, before: "bottomLeft", target: "bottomRight", tS, key: "placement-open" };
      });
    },
    async verify(page, _rec, add) {
      const state = await page.evaluate(() => ({ placement: document.querySelector(".dd-anchor")?.getAttribute("data-placement"), open: document.querySelector(".dd-menu")?.hasAttribute("data-open") }));
      checkRecipe(add, state.placement === "bottomRight" && state.open, JSON.stringify(state));
    },
  },
  "components/modal": {
    stimulus: { kind: "recipe", label: "width-open" },
    async prepare(page) {
      await clickStage(page, ".mdl-trigger");
      await page.waitForSelector('[role="dialog"]');
    },
    async apply(page) {
      const applied = await setRange(page, "宽度 width", "max");
      return { ok: true, before: applied.before, target: applied.target, tS: applied.tS, key: "width-open" };
    },
    async verify(page, _rec, add) {
      const width = await page.$eval('[role="dialog"]', (el) => el.getBoundingClientRect().width);
      checkRecipe(add, Math.abs(width - 720) <= 1, `dialog width=${width}`);
    },
    async cleanup(page) {
      await page.keyboard.press("Escape");
      await page.waitForSelector('[role="dialog"]', { hidden: true });
    },
  },
  "components/toast": {
    stimulus: { kind: "recipe", label: "placement-toast" },
    async prepare(page) {
      await setRange(page, "时长 duration", "max");
      await clickStage(page, ".tst-btn");
      await page.waitForSelector('[role="alert"]');
    },
    async apply(page) {
      return page.evaluate(() => {
        const panel = document.querySelector(".param-panel");
        const root = panel ? Array.from(panel.querySelectorAll('[role="group"]')).find((el) => el.getAttribute("aria-label") === "placement") : null;
        const button = root ? Array.from(root.querySelectorAll("button")).find((el) => (el.textContent ?? "").trim() === "上右") : null;
        if (!button) return { ok: false, reason: "recipe-control-missing", detail: "toast placement button missing" };
        const tS = Math.round(performance.timeOrigin + performance.now());
        button.click();
        return { ok: true, before: "top-center", target: "top-right", tS, key: "placement-toast" };
      });
    },
    async verify(page, _rec, add) {
      const state = await page.evaluate(() => ({ placement: document.querySelector(".tst-stack")?.getAttribute("data-placement"), alerts: document.querySelectorAll('[role="alert"]').length }));
      checkRecipe(add, state.placement === "top-right" && state.alerts > 0, JSON.stringify(state));
    },
  },
  "components/tooltip": {
    stimulus: { kind: "recipe", label: "placement-tooltip" },
    async prepare(page) {
      await page.focus(".ttp-btn");
      await page.waitForSelector(".ttp-pop.is-shown");
    },
    async apply(page) {
      return page.evaluate(() => {
        const panel = document.querySelector(".param-panel");
        const root = panel ? Array.from(panel.querySelectorAll('[role="group"]')).find((el) => el.getAttribute("aria-label") === "placement") : null;
        const button = root ? Array.from(root.querySelectorAll("button")).find((el) => (el.textContent ?? "").trim() === "右") : null;
        if (!button) return { ok: false, reason: "recipe-control-missing", detail: "tooltip placement button missing" };
        const tS = Math.round(performance.timeOrigin + performance.now());
        button.click();
        return { ok: true, before: "top", target: "right", tS, key: "placement-tooltip" };
      });
    },
    async verify(page, _rec, add) {
      const state = await page.$eval(".ttp-pop.is-shown", (el) => ({ placement: el.getAttribute("data-placement"), shown: el.classList.contains("is-shown") }));
      checkRecipe(add, state.placement === "right" && state.shown, JSON.stringify(state));
    },
  },
  "principles/keyboard-navigation": simpleButton("scene", "标签页", async (page, _rec, add) => {
    const tabs = await page.$$('.kn-field [role="tablist"]');
    checkRecipe(add, tabs.length === 1, `demo tablists=${tabs.length}`);
  }),
  "principles/millers-law": {
    stimulus: { kind: "recipe", label: "digits-start" },
    async apply(page) {
      await setRange(page, "小数位 digits", 4);
      return page.evaluate(() => {
        const button = Array.from(document.querySelectorAll(".ml-btn")).find((el) => (el.textContent ?? "").includes("开始一轮"));
        if (!button) return { ok: false, reason: "recipe-target-missing", detail: "start button missing" };
        const tS = Math.round(performance.timeOrigin + performance.now());
        button.click();
        return { ok: true, before: 10, target: 4, tS, key: "digits-start" };
      });
    },
    async verify(page, _rec, add) {
      const digits = await page.$$eval(".ml-digit", (els) => els.length);
      checkRecipe(add, digits === 4, `digit cards=${digits}`);
    },
  },
  "principles/prefers-contrast": simpleButton("mode", "增强 more", async (page, _rec, add) => {
    const mode = await page.$eval(".pc-field", (el) => el.getAttribute("data-mode"));
    checkRecipe(add, mode === "more", `mode=${mode}`);
  }),
  "materials/breathing-glow": simpleSlider("amplitude", async (page, _rec, add) => {
    const shadow = await page.$eval(".brg-dot", (el) => getComputedStyle(el).boxShadow);
    checkRecipe(add, shadow !== "none", shadow);
  }),
  "materials/gel-material": simpleSlider("highlight", async (page, _rec, add) => {
    const value = await page.$eval(".gm-card", (el) => getComputedStyle(el).getPropertyValue("--gm-hy").trim());
    checkRecipe(add, value === "45%", `highlight=${value}`);
  }),
  "materials/iridescent-glass": simpleSlider("色相 hue", async (page, _rec, add) => {
    const value = await page.$eval(".ig-card", (el) => getComputedStyle(el).getPropertyValue("--ig-hue").trim());
    checkRecipe(add, value === "360", `hue=${value}`);
  }),
  "motion/inertia-gesture": {
    stimulus: { kind: "recipe", label: "power-flick" },
    async prepare(page) {
      await setRange(page, "惯性放大系数 power", "min");
      await clickStage(page, ".ig-btn");
      await sleep(80);
    },
    async capture(page) {
      return page.$eval(".ig-ball", (el) => el.style.transform);
    },
    async apply(page) {
      await setRange(page, "惯性放大系数 power", "max");
      return page.evaluate(() => {
        const button = document.querySelector(".ig-btn");
        if (!button) return { ok: false, reason: "recipe-target-missing", detail: "flick button missing" };
        const tS = Math.round(performance.timeOrigin + performance.now());
        button.click();
        return { ok: true, before: 0.1, target: 2, tS, key: "power-flick" };
      });
    },
    async verify(page, rec, add) {
      const state = await page.evaluate(() => ({ transform: document.querySelector(".ig-ball")?.style.transform, marker: document.querySelector(".ig-marker")?.style.transform }));
      checkRecipe(add, !!state.transform && state.transform !== rec.m.recipeBefore, JSON.stringify(state));
    },
  },
  "materials/m3-state-layers": {
    stimulusSpec: { kind: "slider", label: "悬停 hover" },
    async prepare(page) {
      await clickStage(page, ".m3-chip");
      await waitForFunction(page, () => document.querySelector(".m3-btn")?.getAttribute("data-hover") === "on");
    },
    async verify(page, _rec, add) {
      const state = await page.evaluate(() => ({ hover: document.querySelector(".m3-btn")?.getAttribute("data-hover"), opacity: getComputedStyle(document.querySelector('.m3-layer[data-state="hover"]')).opacity }));
      checkRecipe(add, state.hover === "on" && Number(state.opacity) > 0, JSON.stringify(state));
    },
  },
  "color/light-dark": {
    stimulusSpec: { kind: "color-input", label: "darkValue" },
    async prepare(page) {
      await clickParamButton(page, "scheme", "深色");
      await waitForFunction(page, () => document.querySelector(".ld-scene")?.getAttribute("data-scheme") === "dark");
    },
    async capture(page) {
      return page.$eval(".ld-chip", (el) => getComputedStyle(el).backgroundColor);
    },
    async verify(page, rec, add) {
      const state = await page.$eval(".ld-chip", (el) => getComputedStyle(el).backgroundColor);
      checkRecipe(add, state !== rec.m.recipeBefore, `${rec.m.recipeBefore} -> ${state}`);
    },
  },
  "components/upload-states": {
    stimulus: { kind: "recipe", label: "max-count-replace" },
    async prepare(page) {
      await setRange(page, "最大数量 maxCount", 1);
      await uploadTextFile(page, "atlas-a.txt", "a");
      await page.waitForFunction(() => document.querySelector(".up-name")?.textContent === "atlas-a.txt");
      await page.waitForFunction(() => document.querySelector('.up-row[data-status="done"]'));
    },
    async apply(page) {
      return page.evaluate(() => {
        const input = document.querySelector(".up-input");
        if (!input) return { ok: false, reason: "recipe-target-missing", detail: "upload input missing" };
        const dt = new DataTransfer();
        dt.items.add(new File(["b"], "atlas-b.txt", { type: "text/plain" }));
        input.files = dt.files;
        const tS = Math.round(performance.timeOrigin + performance.now());
        input.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, before: "atlas-a.txt", target: "atlas-b.txt", tS, key: "max-count-replace" };
      });
    },
    async verify(page, _rec, add) {
      const names = await page.$$eval(".up-name", (els) => els.map((el) => el.textContent));
      checkRecipe(add, names.length === 1 && names[0] === "atlas-b.txt", JSON.stringify(names));
    },
  },
  "components/ai-streaming-response": {
    motion: "normal",
    stimulus: { kind: "recipe", label: "token-entrance-duration" },
    async prepare(page) {
      await clickStage(page, ".srd-tools button");
      await page.waitForSelector(".srd-t");
    },
    async apply(page) {
      return setRange(page, "animDurationMs", "max");
    },
    async verify(page, _rec, add) {
      const duration = await page.$eval(".srd-t", (el) => getComputedStyle(el).animationDuration);
      checkRecipe(add, duration === "0.3s", `token entrance duration=${duration}`);
    },
  },
  "components/ai-streaming-table": {
    motion: "normal",
    stimulus: { kind: "recipe", label: "skeleton-row-count" },
    async apply(page) {
      await setRange(page, "skeletonRows", "max");
      await clickStage(page, ".stm-tools button");
      return page.evaluate(() => ({ ok: true, before: 3, target: 8, tS: Math.round(performance.timeOrigin + performance.now()), key: "skeleton-row-count" }));
    },
    async verify(page, _rec, add) {
      const state = await page.evaluate(() => ({ skeletons: document.querySelectorAll(".stm-skel").length, busy: document.querySelector(".stm-scroll")?.getAttribute("aria-busy") }));
      checkRecipe(add, state.skeletons === 8 && state.busy === "true", JSON.stringify(state));
    },
  },
  "components/ai-thinking-indicator": {
    motion: "normal",
    stimulus: { kind: "recipe", label: "shimmer-duration" },
    async prepare(page) {
      await clickStage(page, ".sti-tools button");
      await page.waitForSelector(".sti-shimmer", { timeout: 5000 });
    },
    async apply(page) {
      return setRange(page, "shimmerDurationMs", "max");
    },
    async verify(page, _rec, add) {
      const state = await page.evaluate(() => ({ duration: getComputedStyle(document.querySelector(".sti-shimmer")).animationDuration, busy: document.querySelector(".sti-card")?.getAttribute("aria-busy") }));
      checkRecipe(add, state.duration === "6s" && state.busy === "true", JSON.stringify(state));
    },
  },
  "motion/count-up": {
    motion: "normal",
    stimulus: { kind: "recipe", label: "count-duration" },
    async apply(page) {
      await setRange(page, "时长 duration", "max");
      await clickStage(page, ".cu-replay");
      return page.evaluate(() => ({ ok: true, before: 1200, target: 4000, tS: Math.round(performance.timeOrigin + performance.now()), key: "count-duration" }));
    },
    async verify(page, _rec, add) {
      await sleep(450);
      const first = await page.$eval(".cu-value", (el) => Number(el.textContent.replace(/,/g, "")));
      await sleep(900);
      const state = await page.evaluate(() => ({ value: Number(document.querySelector(".cu-value").textContent.replace(/,/g, "")), end: Number(document.querySelector(".sr-only").textContent.replace(/,/g, "")), bar: getComputedStyle(document.querySelector(".cu-bar-inner")).transform }));
      checkRecipe(add, state.value > first && state.value < state.end && state.bar !== "none", JSON.stringify({ first, ...state }));
    },
  },
  "motion/flip-technique": {
    motion: "normal",
    stimulus: { kind: "recipe", label: "flip-duration" },
    async apply(page) {
      await setRange(page, "时长 duration", "max");
      return page.evaluate(() => {
        const tile = document.querySelector('.ft-tile:not([data-hero="true"])');
        if (!tile) return { ok: false, reason: "recipe-target-missing", detail: "flip tile missing" };
        const tS = Math.round(performance.timeOrigin + performance.now());
        tile.click();
        return { ok: true, before: 350, target: 800, tS, key: "flip-duration" };
      });
    },
    async verify(page, _rec, add) {
      await page.waitForFunction(() => document.querySelector(".ft-chip-accent")?.textContent.includes("Play"), { timeout: 1000 });
      const state = await page.evaluate(() => ({ duration: getComputedStyle(document.querySelector('.ft-tile[data-hero="true"]')).transitionDuration, phase: document.querySelector(".ft-chip-accent")?.textContent }));
      checkRecipe(add, state.duration === "0.8s", JSON.stringify(state));
    },
  },
  "motion/motion-spring": {
    motion: "normal",
    stimulus: { kind: "recipe", label: "stiffness-response" },
    async prepare(page) {
      await setRange(page, "刚度 stiffness", "min");
      await page.evaluate(() => {
        const track = document.querySelector(".ms-track");
        const rect = track.getBoundingClientRect();
        track.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: rect.right - 24, clientY: rect.top + rect.height / 2 }));
      });
      await sleep(180);
    },
    async capture(page) {
      return page.$eval(".ms-readout", (el) => Number(el.textContent.match(/(\d+) px\/s/)?.[1] ?? 0));
    },
    async apply(page) {
      await setRange(page, "刚度 stiffness", "max");
      return page.evaluate(() => {
        const track = document.querySelector(".ms-track");
        const rect = track.getBoundingClientRect();
        const tS = Math.round(performance.timeOrigin + performance.now());
        track.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: rect.left + 24, clientY: rect.top + rect.height / 2 }));
        return { ok: true, before: 1, target: 800, tS, key: "stiffness-response" };
      });
    },
    async verify(page, rec, add) {
      await sleep(180);
      const velocity = await page.$eval(".ms-readout", (el) => Number(el.textContent.match(/(\d+) px\/s/)?.[1] ?? 0));
      checkRecipe(add, velocity > rec.m.recipeBefore + 20, `${rec.m.recipeBefore} -> ${velocity} px/s`);
    },
  },
  "motion/press-feedback": {
    motion: "normal",
    stimulus: { kind: "recipe", label: "press-scale" },
    async apply(page) {
      await setRange(page, "按压缩放 pressScale", "min");
      const box = await page.$eval(".pf-btn", (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      await page.mouse.move(box.x, box.y);
      await page.mouse.down();
      return page.evaluate(() => ({ ok: true, before: 0.97, target: 0.9, tS: Math.round(performance.timeOrigin + performance.now()), key: "press-scale" }));
    },
    async verify(page, _rec, add) {
      const scale = await page.$eval(".pf-btn", (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).a);
      await page.mouse.up();
      checkRecipe(add, Math.abs(scale - 0.9) <= 0.01, `pressed scale=${scale}`);
    },
  },
  "motion/skeleton-loading": {
    motion: "normal",
    stimulus: { kind: "recipe", label: "skeleton-pulse" },
    async apply(page) {
      await setRange(page, "脉冲 pulse", "max");
      await clickStage(page, ".sk-reload");
      return page.evaluate(() => ({ ok: true, before: 1200, target: 3000, tS: Math.round(performance.timeOrigin + performance.now()), key: "skeleton-pulse" }));
    },
    async verify(page, _rec, add) {
      await page.waitForSelector(".sk-block");
      const duration = await page.$eval(".sk-block", (el) => getComputedStyle(el, "::after").animationDuration);
      checkRecipe(add, duration === "3s", `skeleton pulse=${duration}`);
    },
  },
  "motion/overlay-entrance": {
    // 纯动态条目:五个参数只进出 / 入场动画——关闭态的面板不可见,打开后的静止帧也与参数无关,
    // 减动效下更只剩纯 fade,通用「改参数看舞台像素」在它身上无解(此前能过,是因为关闭态被减动效
    // 分支填成不透明;V25 修掉后露出)。normal-motion:把进入时长拉满、初始缩放拉到最小,点开面板,
    // 读入场动画的首 / 末帧关键帧与时长——必须等于刚设的参数值(读关键帧,与取样时刻无关)
    motion: "normal",
    stimulus: { kind: "recipe", label: "entrance-start-frame" },
    async apply(page) {
      await setRange(page, "进入时长 inDuration", "max");
      await setRange(page, "初始缩放 initialScale", "min");
      return page.evaluate(() => {
        const trigger = document.querySelector(".ov-trigger");
        if (!trigger) return { ok: false, reason: "recipe-target-missing", detail: "overlay trigger missing" };
        const tS = Math.round(performance.timeOrigin + performance.now());
        trigger.click();
        return { ok: true, before: "scale 0.95 / 200ms", target: "scale 0.8 / 600ms", tS, key: "entrance-start-frame" };
      });
    },
    async verify(page, _rec, add) {
      // 关闭态的 ov-out 带 fill 保留,getAnimations() 在面板打开之前就不为空——要等的是入场动画已经换上
      await page.waitForFunction(() => document.querySelector(".ov-panel")?.getAnimations()[0]?.animationName === "ov-in", { timeout: 1500 });
      const state = await page.$eval(".ov-panel", (el) => {
        const anim = el.getAnimations()[0];
        const frames = anim.effect.getKeyframes();
        const scale = (transform) => (transform && transform !== "none" ? new DOMMatrixReadOnly(transform).a : 1);
        return { open: el.dataset.open, name: anim.animationName, firstScale: scale(frames[0].transform), lastScale: scale(frames.at(-1).transform), duration: anim.effect.getComputedTiming().duration };
      });
      checkRecipe(add, state.open === "true" && state.name === "ov-in" && Math.abs(state.firstScale - 0.8) < 0.001 && Math.abs(state.lastScale - 1) < 0.001 && state.duration === 600, JSON.stringify(state));
    },
  },
  "motion/theme-liquid-reveal": {
    motion: "normal",
    stimulus: { kind: "recipe", label: "liquid-duration" },
    async apply(page) {
      await setRange(page, "时长 duration", "min");
      return page.evaluate(() => {
        const beforeTheme = document.querySelector(".lqr-stage")?.getAttribute("data-fx-theme");
        const button = document.querySelector("[data-fx-toggle]");
        if (!button) return { ok: false, reason: "recipe-target-missing", detail: "liquid toggle missing" };
        const tS = Math.round(performance.timeOrigin + performance.now());
        button.click();
        return { ok: true, beforeTheme, target: 600, tS, key: "liquid-duration" };
      });
    },
    async verify(page, rec, add) {
      await page.waitForFunction(() => window.__liquidFx?.events?.some((event) => event.phase === "finish"), { timeout: 5000 });
      const state = await page.evaluate(() => ({ duration: document.querySelector(".lqr-stage")?.getAttribute("data-fx-duration"), theme: document.querySelector(".lqr-stage")?.getAttribute("data-fx-theme"), end: window.__liquidFx?.end?.at(-1), phases: window.__liquidFx?.events?.map((e) => e.phase) ?? [] }));
      checkRecipe(add, state.duration === "600" && state.theme !== rec.m.applied.beforeTheme && state.end?.reason === "completed" && ["pour", "splash", "rise", "finish"].every((phase) => state.phases.includes(phase)), JSON.stringify(state));
    },
  },
};

function checkRecipe(add, ok, detail) {
  if (!ok) add("recipe-assertion-failed", detail);
}

async function uploadTextFile(page, name, content) {
  await page.evaluate(({ name, content }) => {
    const input = document.querySelector(".up-input");
    if (!input) throw new Error("upload input missing");
    const dt = new DataTransfer();
    dt.items.add(new File([content], name, { type: "text/plain" }));
    input.files = dt.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, { name, content });
}

export function getDemoRecipe(id) {
  return DEMO_RECIPES[id] ?? null;
}
