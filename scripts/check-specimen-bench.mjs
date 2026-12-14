// 标本台(palette + bench)全行为门禁。
// (L2 推广:dist 预检/Edge 探测与 SKIP/伺服/启动/收尾/exit code 已迁 lib/gate-kit.mjs,
// 断言体逐字不动。导航 networkidle2/domcontentloaded 按断言需要自行控时,继续直用
// page.goto;SKIP 约定随引擎统一(ATLAS_ALLOW_NO_BROWSER=1 → SKIP,exit 0);
// failures 数组分隔符随引擎 check 统一为「 — 」(原为空格,仅失败态 summary.json
// 文案差异,绿跑逐字节不变)。)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { comparePng, setNativeValue, sha256 } from "./lib/shot.mjs";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

const updateBaselines = process.argv.includes("--update");

const gate = defineGate({
  name: "check-specimen-bench",
  url: import.meta.url,
  needs: { dist: true, server: true, edge: true },
  skipWithoutBrowser: true,
  async run(ctx) {
    const { check, failures, origin, base, sleep } = ctx;
    const outDir = join(ctx.root, "out", "specimen-bench-proof");
    const baselineDir = join(ctx.root, "docs", "visual-baseline", "specimen-bench");
    mkdirSync(outDir, { recursive: true });
    const evidence = {};
    const text = (page, selector) => page.$eval(selector, (node) => node.textContent?.trim() ?? "");
    const clickButton = (page, selector, label) => page.evaluate(
      ({ selector, label }) => {
        const node = [...document.querySelectorAll(selector)].find((item) => item.textContent?.includes(label));
        if (!node) throw new Error(`button not found: ${label}`);
        node.click();
      },
      { selector, label },
    );
    // 置值走 shot.mjs setNativeValue(页面侧自包含:原型 setter + input/change,与 demo-kit 同源)
    const setRange = (page, selector, value) => page.$eval(selector, setNativeValue, String(value));
    const settle = async (page) => {
      await page.evaluate(async () => {
        await document.fonts.ready;
        const finite = document.getAnimations({ subtree: true }).filter((animation) => {
          const timing = animation.effect?.getComputedTiming();
          return timing && timing.iterations !== Infinity && Number.isFinite(timing.endTime);
        });
        await Promise.all(finite.map((animation) => animation.finished.catch(() => undefined)));
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      await sleep(120);
    };
    const shot = async (page, name, selector = ".cmdk-dialog-shell") => {
      const node = await page.$(selector);
      if (!node) throw new Error(`shot selector missing: ${selector}`);
      const box = await node.boundingBox();
      if (!box) throw new Error(`shot box missing: ${selector}`);
      const path = join(outDir, `${name}.png`);
      const viewport = page.viewport();
      const x = Math.max(0, Math.floor(box.x));
      const y = Math.max(0, Math.floor(box.y));
      const width = Math.max(1, Math.min(Math.ceil(box.width), (viewport?.width ?? 1440) - x));
      const height = Math.max(1, Math.min(Math.ceil(box.height), (viewport?.height ?? 900) - y));
      // captureBeyondViewport:false(2026-12-09 稳定性修复,非回归):clip 截图默认
      // captureBeyondViewport:true 会按 clip 尺寸临时改写捕获表面,模态顶层 dialog 的
      // 分形几何(如 849.65625px 高)随之在两个重铺相位间摆动,visual-compare-light-1440
      // 间歇取到 1.72%(14360px)甚至 38%(316802px)的相位态(42 项里其余 6 张视觉对
      // 比同受影响;palette-results-dark 曾以 0.032/0.042% 两值漂移,被 0.1% 阈值掩盖)。
      // 机制实证:对 .cmdk-dialog-shell 人为提层(will-change:transform / translateZ(0))
      // 同样复现 14360/316802 相位态;false 固定取屏上已沉降的同一光栅相位——
      // 三会话 × 12 次连拍全部与基线 0 差。捕获配方修复,阈值与基线均不动。
      const png = await page.screenshot({ clip: { x, y, width, height }, animations: "disabled", captureBeyondViewport: false });
      writeFileSync(path, png);
      if (!name.startsWith("home-")) {
        const baselinePath = join(baselineDir, `${name}.png`);
        if (updateBaselines) {
          mkdirSync(baselineDir, { recursive: true });
          writeFileSync(baselinePath, png);
        } else if (existsSync(baselinePath)) {
          const result = comparePng(readFileSync(baselinePath), png);
          check(`visual-${name}`, !result.dimensionMismatch && result.ratio <= 0.001, `${(result.ratio * 100).toFixed(6)}% changed`);
        } else {
          check(`visual-${name}`, false, "baseline missing; run with --update after visual approval");
        }
      }
      return path;
    };
    const openPalette = async (page) => {
      await page.waitForSelector("[data-palette-ready]");
      await page.click(".site-search");
      await page.waitForSelector("dialog.cmdk-dialog[open]");
      await page.waitForFunction(() => document.activeElement?.matches(".cmdk-input"));
    };
    const search = async (page, query) => {
      await page.$eval(".cmdk-input", setNativeValue, "");
      await page.type(".cmdk-input", query);
      await sleep(120);
    };

    const browser = ctx.browser;
    const errors = [];

    const page = await browser.newPage();
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("blocked for test")) } });
    });
    // 装载配方说明:本门禁刻意不用 shot.mjs gotoAndSettle(networkidle0 + 200 守卫 +
    // fonts.ready + SETTLE_MS 固定沉降)——各页用 networkidle2/domcontentloaded 按
    // 断言需要自行控时,沉降交给 settle()(fonts.ready + 动画终点 + 双 rAF + 120ms),
    // 与视觉基线像素对拍耦合;改配方会移动光栅相位,基线须重新取证后才能动。
    await page.goto(`${origin}${base}`, { waitUntil: "networkidle2" });
    await page.screenshot({ path: join(outDir, "home-dark-1440.png") });
    await openPalette(page);
    const modal = await page.evaluate(() => ({
      open: document.querySelector("dialog.cmdk-dialog")?.open,
      modal: document.querySelector("dialog.cmdk-dialog")?.matches(":modal"),
      focused: document.activeElement?.matches(".cmdk-input"),
      overflow: document.body.style.overflow,
      name: document.querySelector("dialog.cmdk-dialog")?.getAttribute("aria-labelledby"),
    }));
    check("B-01-native-modal", modal.open && modal.modal && modal.focused && modal.overflow === "hidden" && Boolean(modal.name), JSON.stringify(modal));
    await page.waitForFunction(() => document.querySelectorAll(".cmdk-opt").length > 0);
    const countLive = await page.$eval(".cmdk-count", (node) => node.getAttribute("role") === "status" && node.getAttribute("aria-live") === "polite");
    check("B-07-loading-count", (await text(page, ".cmdk-count")) !== "0 / 0" && countLive, `${await text(page, ".cmdk-count")} · live=${countLive}`);
    await search(page, "glass");
    const activeBefore = await page.$eval(".cmdk-input", (node) => node.getAttribute("aria-activedescendant"));
    await page.keyboard.press("ArrowDown");
    const activeAfter = await page.$eval(".cmdk-input", (node) => node.getAttribute("aria-activedescendant"));
    check("B-05-keyboard-active", Boolean(activeBefore) && Boolean(activeAfter) && activeBefore !== activeAfter, `${activeBefore} → ${activeAfter}`);
    const imeBefore = await page.$eval(".cmdk-input", (node) => node.getAttribute("aria-activedescendant"));
    await page.$eval(".cmdk-input", (node) => node.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true, data: "拼" })));
    await page.$eval(".cmdk-input", (node) => node.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, isComposing: true })));
    await page.$eval(".cmdk-input", (node) => node.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "拼" })));
    const imeAfter = await page.$eval(".cmdk-input", (node) => node.getAttribute("aria-activedescendant"));
    check("B-06-ime-guard", imeBefore === imeAfter, `${imeBefore} → ${imeAfter}`);
    await search(page, "backdrop");
    await page.waitForSelector("[data-specimen-id='materials/backdrop-filter']");
    const optionInteractive = await page.$eval("[data-specimen-id='materials/backdrop-filter']", (node) => node.querySelectorAll("a,button,input,select,textarea").length);
    check("B-04-option-semantics", optionInteractive === 0, `nested controls=${optionInteractive}`);
    await shot(page, "palette-results-dark-1440");
    await clickButton(page, ".cmdk-toolbar button", "预览标本");
    await page.waitForSelector("[data-bench-view='preview']");
    await page.waitForFunction(() => document.activeElement?.hasAttribute("data-bench-heading"));
    const previewFocus = await page.evaluate(() => document.activeElement?.hasAttribute("data-bench-heading"));
    check("B-11-preview-focus", previewFocus);
    await page.focus(".sp-control input[type='range']");
    for (let i = 0; i < 10; i += 1) await page.keyboard.press("ArrowRight");
    await sleep(100);
    check("B-11-preview-value", (await text(page, ".sp-control output")).includes("30px"), await text(page, ".sp-control output"));
    await sleep(350);
    await settle(page);
    await shot(page, "preview-backdrop-dark-1440");
    await clickButton(page, ".sp-actions button", "加入标本台");
    await sleep(100);
    check("B-12-first-pin", await page.$eval(".sp-actions .is-primary", (node) => node.disabled), await text(page, "[role='status']"));
    await clickButton(page, ".sp-back", "返回结果");
    // r36 勘误:泛词「overlay」在 blocking-loading(r35,别名 busy overlay)入库后命中
    // 三条且首序不再保证 overlay-entrance(activeItem 无 specimenId → 工具钮缺席)——
    // 改用唯一词形,测试意图(预览浮层入场标本)不变。
    await search(page, "overlay-entrance");
    await page.waitForSelector("[data-specimen-id='motion/overlay-entrance']");
    await clickButton(page, ".cmdk-toolbar button", "预览标本");
    await page.waitForSelector("[data-bench-view='preview']");
    await clickButton(page, ".sp-actions button", "加入标本台");
    await clickButton(page, ".sp-back", "返回结果");
    // 同因:泛词「press」双命中(pointer-guide-expression)改唯一词形。
    await search(page, "press-feedback");
    await page.waitForSelector("[data-specimen-id='motion/press-feedback']");
    await clickButton(page, ".cmdk-toolbar button", "预览标本");
    await page.waitForSelector("[data-bench-view='preview']");
    await clickButton(page, ".sp-actions button", "加入标本台");
    await clickButton(page, ".sp-actions button", "对比标本");
    await page.waitForSelector("[data-bench-view='compare']");
    check("B-13-three-cards", (await page.$$eval(".sp-card", (nodes) => nodes.length)) === 3);
    check("B-13-shared-control", (await page.$$(".sp-shared input[type='range']")).length === 1);
    await setRange(page, ".sp-shared input[type='range']", 300);
    await sleep(100);
    const sharedValues = await page.$$eval(".sp-card", (nodes) => nodes.map((node) => node.querySelector(".sp-control output")?.textContent?.trim()));
    check("B-13-shared-values", sharedValues.includes("300ms") && sharedValues.filter((value) => value === "300ms").length === 2, JSON.stringify(sharedValues));
    await sleep(450);
    await shot(page, "compare-dark-1440");
    await clickButton(page, ".sp-export button", "复制对比 Prompt");
    await page.waitForSelector(".sp-fallback textarea");
    const fallbackPrompt = await page.$eval(".sp-fallback textarea", (node) => node.value);
    check("B-14-copy-fallback", fallbackPrompt.includes("motion/overlay-entrance") && fallbackPrompt.includes("300ms") && fallbackPrompt.includes("44×44"), `${fallbackPrompt.length} chars`);
    await clickButton(page, ".sp-back", "返回结果");
    await search(page, "slider-fill");
    await page.waitForSelector("[data-specimen-id='components/slider-fill']");
    await page.hover("[data-specimen-id='components/slider-fill']");
    await sleep(80);
    await clickButton(page, ".cmdk-toolbar button", "预览标本");
    await page.waitForSelector("[data-bench-view='preview']");
    await clickButton(page, ".sp-actions button", "加入标本台");
    await sleep(100);
    check("B-12-fourth-pin-rejected", (await text(page, "dialog [role='status']")).includes("最多固定 3 个"), await text(page, "dialog [role='status']"));
    await clickButton(page, ".sp-actions button", "对比标本");
    await page.waitForSelector("[data-bench-view='compare']");
    check("B-12-cap-held", (await page.$$eval(".sp-card", (nodes) => nodes.length)) === 3);
    await page.click(".sp-card .sp-remove");
    check("B-12-remove-frees-slot", (await page.$$eval(".sp-card", (nodes) => nodes.length)) === 2);
    await clickButton(page, ".sp-export button", "清空");
    check("B-12-clear", (await page.$$eval(".sp-card", (nodes) => nodes.length)) === 0 && (await text(page, ".sp-summary")).includes("先固定"));
    await page.keyboard.press("Escape");
    await page.waitForSelector("dialog.cmdk-dialog[open] .cmdk-input");
    check("B-03-subview-escape", await page.$eval("dialog.cmdk-dialog", (node) => node.open));
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog.cmdk-dialog")?.open);
    const returnedFocus = await page.evaluate(() => document.activeElement?.classList.contains("site-search"));
    check("B-03-focus-return", returnedFocus);
    await sleep(120);
    await page.keyboard.down("Control");
    await page.keyboard.press("k");
    await page.keyboard.up("Control");
    await page.waitForSelector("dialog.cmdk-dialog[open]");
    check("B-02-shortcut-open", await page.$eval("dialog.cmdk-dialog", (node) => node.open));
    await page.keyboard.down("Control");
    await page.keyboard.press("k");
    await page.keyboard.up("Control");
    await page.waitForFunction(() => !document.querySelector("dialog.cmdk-dialog")?.open);
    check("B-02-shortcut-close", await page.evaluate(() => !document.querySelector("dialog.cmdk-dialog")?.open));
    await page.close();

    const destination = await browser.newPage();
    await destination.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    await destination.goto(`${origin}${base}`, { waitUntil: "networkidle2" });
    await openPalette(destination);
    await search(destination, "graph");
    await destination.waitForSelector("[data-slug='graph']");
    await destination.hover("[data-slug='graph']");
    await destination.focus(".cmdk-input");
    await destination.keyboard.press("Enter");
    await destination.waitForFunction(() => location.pathname.endsWith("/graph/"));
    check("B-10-destination-enter", await destination.evaluate(() => location.pathname.endsWith("/graph/")), await destination.evaluate(() => location.pathname));
    await destination.close();

    const nojs = await browser.newPage();
    await nojs.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    await nojs.setJavaScriptEnabled(false);
    await nojs.goto(`${origin}${base}`, { waitUntil: "domcontentloaded" });
    const nojsState = await nojs.evaluate(() => ({ bento: document.querySelectorAll("a.bento-cell").length, dialogOpen: document.querySelector("dialog.cmdk-dialog")?.open ?? false, search: Boolean(document.querySelector(".hero-search")) }));
    check("B-15-no-js-directory", nojsState.bento === 10 && !nojsState.dialogOpen && nojsState.search, JSON.stringify(nojsState));
    await nojs.close();

    const delayed = await browser.newPage();
    await delayed.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    let delayedOnce = false;
    await delayed.setRequestInterception(true);
    delayed.on("request", (request) => {
      if (request.url().endsWith("/registry/palette.json") && !delayedOnce) {
        delayedOnce = true;
        setTimeout(() => request.continue().catch(() => {}), 900);
      } else request.continue().catch(() => {});
    });
    await delayed.goto(`${origin}${base}`, { waitUntil: "domcontentloaded" });
    await delayed.waitForSelector("[data-palette-ready]");
    await delayed.click(".site-search");
    await delayed.waitForSelector(".cmdk-state");
    check("B-07-delayed-loading", (await text(delayed, ".cmdk-state")).includes("正在载入"), await text(delayed, ".cmdk-state"));
    await delayed.waitForFunction(() => document.querySelectorAll(".cmdk-opt").length > 0);
    await delayed.close();

    const retry = await browser.newPage();
    await retry.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    let failOnce = true;
    await retry.setRequestInterception(true);
    retry.on("request", (request) => {
      if (request.url().endsWith("/registry/palette.json") && failOnce) {
        failOnce = false;
        request.respond({ status: 500, contentType: "application/json", body: "{}" });
      } else request.continue().catch(() => {});
    });
    await retry.goto(`${origin}${base}`, { waitUntil: "domcontentloaded" });
    await retry.waitForSelector("[data-palette-ready]");
    await retry.click(".site-search");
    await retry.waitForSelector(".cmdk-state.is-error");
    await retry.type(".cmdk-input", "glass");
    check("B-08-error-state", (await text(retry, ".cmdk-state.is-error")).includes("失败"), await text(retry, ".cmdk-state.is-error"));
    await clickButton(retry, ".cmdk-state button", "重试");
    await retry.waitForFunction(() => document.querySelectorAll(".cmdk-opt").length > 0);
    check("B-08-retry-keeps-query", (await retry.$eval(".cmdk-input", (node) => node.value)) === "glass");
    await retry.close();

    const en = await browser.newPage();
    await en.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await en.goto(`${origin}${base}en/`, { waitUntil: "networkidle2" });
    await openPalette(en);
    await search(en, "backdrop");
    await en.waitForSelector("[data-specimen-id='materials/backdrop-filter']");
    await clickButton(en, ".cmdk-toolbar button", "Preview specimen");
    await en.waitForSelector("[data-bench-view='preview']");
    check("locale-en-preview", (await text(en, "[data-bench-heading]")) === "Backdrop Filter" && (await text(en, ".sp-control label")) === "Backdrop blur");
    await en.close();

    const lightPreview = await browser.newPage();
    await lightPreview.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await lightPreview.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "light"));
    await lightPreview.goto(`${origin}${base}`, { waitUntil: "networkidle2" });
    await openPalette(lightPreview);
    await search(lightPreview, "backdrop");
    await lightPreview.waitForSelector("[data-specimen-id='materials/backdrop-filter']");
    await clickButton(lightPreview, ".cmdk-toolbar button", "预览标本");
    await lightPreview.waitForSelector("[data-bench-view='preview']");
    await sleep(350);
    await settle(lightPreview);
    await shot(lightPreview, "preview-backdrop-light-1440");
    await lightPreview.close();

    const lightCompare = await browser.newPage();
    await lightCompare.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await lightCompare.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await lightCompare.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "light"));
    await lightCompare.goto(`${origin}${base}?paletteRec=1`, { waitUntil: "networkidle2" });
    await lightCompare.waitForFunction(() => window.__ATLAS_BENCH__?.__READY === true);
    await lightCompare.evaluate(() => window.__ATLAS_BENCH__.__render(100));
    await lightCompare.waitForFunction(() => window.__ATLAS_BENCH__.__TRACE.at(-1)?.step === 100);
    await settle(lightCompare);
    evidence.lightCompareState = await lightCompare.evaluate(() => ({
      reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
      overlay: (() => { const node = document.querySelector(".sp-overlay-card"); const style = getComputedStyle(node); return { animationName: style.animationName, animationDuration: style.animationDuration, transform: style.transform, opacity: style.opacity, inline: node.getAttribute("style") }; })(),
      press: (() => { const node = document.querySelector(".sp-press-button"); const style = getComputedStyle(node); return { transitionDuration: style.transitionDuration, transform: style.transform, inline: node.getAttribute("style") }; })(),
      animations: document.getAnimations({ subtree: true }).map((animation) => ({ name: animation.animationName, state: animation.playState, time: animation.currentTime })),
    }));
    await shot(lightCompare, "compare-light-1440");
    await lightCompare.close();

    const lightMobile = await browser.newPage();
    await lightMobile.setViewport({ width: 360, height: 740, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await lightMobile.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await lightMobile.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "light"));
    await lightMobile.goto(`${origin}${base}?paletteRec=1`, { waitUntil: "networkidle2" });
    await lightMobile.waitForFunction(() => window.__ATLAS_BENCH__?.__READY === true);
    await lightMobile.evaluate(() => window.__ATLAS_BENCH__.__render(100));
    await lightMobile.waitForFunction(() => window.__ATLAS_BENCH__.__TRACE.at(-1)?.step === 100);
    await settle(lightMobile);
    await shot(lightMobile, "compare-light-360");
    await lightMobile.close();

    const mobile = await browser.newPage();
    await mobile.setViewport({ width: 360, height: 740, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await mobile.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await mobile.goto(`${origin}${base}?paletteRec=1`, { waitUntil: "networkidle2" });
    await mobile.waitForFunction(() => window.__ATLAS_BENCH__?.__READY === true);
    await mobile.evaluate(() => window.__ATLAS_BENCH__.__render(100));
    await mobile.waitForFunction(() => window.__ATLAS_BENCH__.__TRACE.at(-1)?.step === 100);
    await settle(mobile);
    const mobileLayout = await mobile.evaluate(() => {
      const controls = [...document.querySelectorAll(".sp-bench button, .sp-bench a, .sp-bench input[type='range']")];
      const measured = controls.map((node) => {
        const rect = node.getBoundingClientRect();
        return { tag: node.tagName, cls: node.className, text: node.textContent?.trim().slice(0, 24), width: rect.width, height: rect.height, min: Math.min(rect.width, rect.height) };
      }).sort((a, b) => a.min - b.min);
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        minTarget: measured[0]?.min ?? 0,
        smallest: measured[0],
        cards: getComputedStyle(document.querySelector(".sp-compare-grid")).gridTemplateColumns,
      };
    });
    check("A-03-mobile-targets", mobileLayout.minTarget >= 44, JSON.stringify(mobileLayout));
    check("A-04-mobile-reflow", mobileLayout.scrollWidth <= mobileLayout.innerWidth, JSON.stringify(mobileLayout));
    await shot(mobile, "compare-dark-360");
    await mobile.setViewport({ width: 320, height: 740, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await sleep(120);
    const narrowLayout = await mobile.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }));
    check("A-04-320px-reflow", narrowLayout.scrollWidth <= narrowLayout.innerWidth, JSON.stringify(narrowLayout));
    await mobile.close();

    const reduced = await browser.newPage();
    await reduced.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    await reduced.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await reduced.goto(`${origin}${base}`, { waitUntil: "networkidle2" });
    await openPalette(reduced);
    await search(reduced, "overlay-entrance");
    await reduced.waitForSelector("[data-specimen-id='motion/overlay-entrance']");
    await clickButton(reduced, ".cmdk-toolbar button", "预览标本");
    await reduced.waitForSelector("[data-bench-view='preview']");
    const reducedMotion = await reduced.$eval(".sp-overlay-card", (node) => ({ name: getComputedStyle(node).animationName, duration: getComputedStyle(node).animationDuration }));
    check("A-05-reduced-motion", reducedMotion.name === "none" || reducedMotion.duration === "0s", JSON.stringify(reducedMotion));
    await reduced.close();

    const forced = await browser.newPage();
    await forced.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    await forced.emulateMediaFeatures([{ name: "forced-colors", value: "active" }]);
    await forced.goto(`${origin}${base}?paletteRec=1`, { waitUntil: "networkidle2" });
    await forced.waitForFunction(() => window.__ATLAS_BENCH__?.__READY === true);
    await forced.evaluate(() => window.__ATLAS_BENCH__.__render(100));
    await forced.waitForFunction(() => window.__ATLAS_BENCH__.__TRACE.at(-1)?.step === 100);
    const forcedColors = await forced.$eval(".sp-card", (node) => ({ border: getComputedStyle(node).borderTopStyle, width: getComputedStyle(node).borderTopWidth, display: getComputedStyle(node).display }));
    check("A-06-forced-colors", forcedColors.border !== "none" && forcedColors.width !== "0px" && forcedColors.display !== "none", JSON.stringify(forcedColors));
    await forced.close();

    const recorderRuns = [];
    for (let run = 0; run < 2; run += 1) {
      const recorder = await browser.newPage();
      await recorder.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
      await recorder.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await recorder.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "dark"));
      await recorder.goto(`${origin}${base}?paletteRec=1`, { waitUntil: "networkidle2" });
      await recorder.waitForFunction(() => window.__ATLAS_BENCH__?.__READY === true);
      const loop = await recorder.evaluate(() => window.__ATLAS_BENCH__.__LOOP);
      const frames = {};
      for (const step of [72, 100]) {
        await recorder.evaluate((next) => window.__ATLAS_BENCH__.__render(next), step);
        await recorder.waitForFunction((next) => window.__ATLAS_BENCH__.__TRACE.at(-1)?.step === next, {}, step);
        await settle(recorder);
        frames[step] = { trace: await recorder.evaluate(() => window.__ATLAS_BENCH__.__TRACE.at(-1)), image: sha256(await recorder.screenshot()) };
      }
      const clamped = await recorder.evaluate(() => window.__ATLAS_BENCH__.__render(999));
      recorderRuns.push({ loop, frames, clamped });
      await recorder.close();
    }
    check("V-03-recorder-loop", recorderRuns.every((run) => run.loop.durationSteps === 120 && run.loop.seed === 17 && run.clamped === 119), JSON.stringify(recorderRuns.map((run) => run.loop)));
    check("V-03-recorder-trace", JSON.stringify(recorderRuns[0].frames) === JSON.stringify(recorderRuns[1].frames), JSON.stringify(recorderRuns.map((run) => run.frames)));
    evidence.recorderRuns = recorderRuns;

    const legacyRec = await browser.newPage();
    await legacyRec.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await legacyRec.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (value) => { window.__copiedBenchPrompt = value; return Promise.resolve(); } } });
    });
    await legacyRec.goto(`${origin}${base}?rec=1`, { waitUntil: "networkidle2" });
    await legacyRec.waitForSelector("[data-palette-ready]");
    const paletteAutoOpened = await legacyRec.$eval("dialog.cmdk-dialog", (node) => node.open);
    await openPalette(legacyRec);
    await search(legacyRec, "backdrop");
    await legacyRec.waitForSelector("[data-specimen-id='materials/backdrop-filter']");
    await clickButton(legacyRec, ".cmdk-toolbar button", "预览标本");
    await legacyRec.waitForSelector("[data-bench-view='preview']");
    await clickButton(legacyRec, ".sp-actions button", "加入标本台");
    await clickButton(legacyRec, ".sp-actions button", "对比标本");
    await legacyRec.waitForSelector("[data-bench-view='compare']");
    await clickButton(legacyRec, ".sp-export button", "复制对比 Prompt");
    await sleep(100);
    const legacyCopy = await legacyRec.evaluate(() => ({
      copied: window.__copiedBenchPrompt ?? "",
      fallback: Boolean(document.querySelector(".sp-fallback textarea")),
      status: document.querySelector("dialog [role='status']")?.textContent ?? "",
    }));
    check("B-15-recorder-parameter-isolation", !paletteAutoOpened && legacyCopy.copied.includes("materials/backdrop-filter") && !legacyCopy.fallback && legacyCopy.status.includes("已复制"), JSON.stringify({ paletteAutoOpened, fallback: legacyCopy.fallback, status: legacyCopy.status, chars: legacyCopy.copied.length }));
    await legacyRec.close();

    check("V-05-runtime-errors", errors.length === 0, errors.join(" | "));

    writeFileSync(join(outDir, "summary.json"), JSON.stringify({ checks: ctx.checks, failures, evidence }, null, 2));
    console.log(`\ncheck-specimen-bench: ${ctx.checks - failures.length}/${ctx.checks} checks passed`);
    return { ok: failures.length === 0 };
  },
});

process.exit(await runGates([gate]));
