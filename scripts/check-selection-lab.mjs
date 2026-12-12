// Precision Slider Lab 行为、确定性与响应式门禁。用法:先 build,再 node scripts/check-selection-lab.mjs
// (L2 推广:dist 预检/Edge 探测与 SKIP/伺服/首个会话启动/收尾/exit code 已迁
// lib/gate-kit.mjs,断言体逐字不动。确定性三连拍仍在本门禁内自行 launchEdge/closeEdge
// ——「多会话进程级重启」是断言语义的一部分,引擎只单源化首个 Edge 会话。导航用
// networkidle2,继续直用 page.goto;SKIP 约定随引擎统一(ATLAS_ALLOW_NO_BROWSER=1
// → SKIP,exit 0);failures 数组分隔符随引擎 check 统一为「 — 」(原为空格,仅
// 失败态 summary.json 文案差异,绿跑逐字节不变)。)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { contrastRatioBytes } from "./lib/color.mjs";
import { COMPACT_VIEWPORTS, closeEdge, launchEdge, sha256 } from "./lib/shot.mjs";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

// getComputedStyle 的 rgb()/rgba() 串 → [r, g, b] 0..255 字节三元组(alpha 忽略,与
// lib/color.mjs contrastRatioBytes 约定一致);对比度实算单源在 Node 侧,页内不再内联公式
const parseBytes = (value) => (value.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);

const gate = defineGate({
  name: "check-selection-lab",
  url: import.meta.url,
  needs: { dist: true, server: true, edge: true },
  skipWithoutBrowser: true,
  async run(ctx) {
    const { check, failures, origin, base, sleep } = ctx;
    const outDir = join(ctx.root, "out", "selection-lab-proof");
    mkdirSync(outDir, { recursive: true });

    const page = await ctx.browser.newPage();
    const errors = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(`${origin}${base}?rec&seed=17&fps=60`, { waitUntil: "networkidle2" });
    await page.waitForFunction(() => window.__READY === true, { timeout: 15000 });

    const contract = await page.evaluate(() => {
      const initial = window.__atlasSelectionLab.getDiagnostics();
      window.__renderAt(2000);
      const a = window.__TRACE.at(-1);
      window.__render(120);
      const b = window.__TRACE.at(-1);
      window.__render(720);
      const clamped = window.__TRACE.at(-1)?.step;
      for (let i = 0; i < 725; i += 1) window.__render(i);
      return { loop: window.__LOOP, equal: JSON.stringify(a) === JSON.stringify(b), a, b, clamped, trace: window.__TRACE.length, initial };
    });
    check("loop-arithmetic", contract.loop.durationMs === 12000 && contract.loop.steps === 720 && contract.loop.maxStep === 719 && Math.abs(contract.loop.stepMs * 720 - 12000) < 1e-9, JSON.stringify(contract.loop));
    check("render-parity", contract.equal && contract.a?.step === 120 && contract.b?.step === 120);
    check("frame-clamp", contract.clamped === 719, `step=${contract.clamped}`);
    check("trace-cap", contract.trace === 720, `trace=${contract.trace}`);
    check("default-paused", contract.initial.playing === false && contract.initial.step === 216 && contract.initial.mode === "direct" && contract.initial.value === 56, JSON.stringify(contract.initial));

    await page.focus("[data-selection-tab='direct']");
    await page.keyboard.press("ArrowRight");
    const tabs = await page.evaluate(() => ({
      mode: document.querySelector("[data-selection-lab]").dataset.mode,
      selected: document.querySelector("[data-selection-tab='detent']").getAttribute("aria-selected"),
      panel: !document.querySelector("#selection-panel-detent").hidden,
    }));
    check("tabs-keyboard", tabs.mode === "detent" && tabs.selected === "true" && tabs.panel, JSON.stringify(tabs));

    await page.evaluate(() => document.querySelector("[data-selection-tab='direct']").click());
    await page.focus("[data-selection-range]");
    await page.keyboard.press("Home");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("PageUp");
    const range = await page.evaluate(() => ({ value: Number(document.querySelector("[data-selection-range]").value), force: window.__atlasSelectionLab.getDiagnostics().force }));
    check("range-keyboard", range.value === 11 && range.force === 11, JSON.stringify(range));

    await page.focus("[data-selection-number]");
    for (let i = 0; i < 3; i += 1) await page.keyboard.press("Backspace");
    await page.keyboard.type("91");
    await page.keyboard.press("Enter");
    const number = await page.evaluate(() => ({ value: Number(document.querySelector("[data-selection-number]").value), force: window.__atlasSelectionLab.getDiagnostics().force }));
    check("number-commit", number.value === 91 && number.force === 91, JSON.stringify(number));

    await page.evaluate(() => document.querySelector("[data-selection-tab='detent']").click());
    const detent = await page.evaluate(() => {
      const range = document.querySelector("[data-selection-range]");
      range.value = "19";
      range.dispatchEvent(new Event("input", { bubbles: true }));
      const locked = window.__atlasSelectionLab.getDiagnostics();
      const lockedStop = document.querySelector('[data-stop="20"]')?.getAttribute("data-active");
      const lockedBand = document.querySelector("[data-selection-stage-band]");
      const lockedEvidence = {
        stop: lockedStop,
        bandHidden: lockedBand.hidden,
        bandWidth: lockedBand.style.width,
        target: document.querySelector("[data-selection-stage-target-value]").textContent,
        response: document.querySelector("[data-selection-stage-response-value]").textContent,
      };
      range.value = "25";
      range.dispatchEvent(new Event("input", { bubbles: true }));
      const released = window.__atlasSelectionLab.getDiagnostics();
      range.value = "22";
      range.dispatchEvent(new Event("input", { bubbles: true }));
      range.dispatchEvent(new Event("change", { bubbles: true }));
      const snapped = window.__atlasSelectionLab.getDiagnostics();
      return { locked, lockedEvidence, released, snapped };
    });
    const detentMarkers = await page.evaluate(() => ({
      target: document.querySelector("[data-selection-stage-target]").style.left,
      response: document.querySelector("[data-selection-stage-response]").style.left,
      activeStop: document.querySelector('[data-stop="20"]')?.getAttribute("data-active"),
    }));
    check("detent-hysteresis", detent.locked.value === 20 && detent.locked.activeDetent === 20 && detent.lockedEvidence.stop === "true" && !detent.lockedEvidence.bandHidden && detent.lockedEvidence.target === "19" && detent.lockedEvidence.response === "20" && detent.released.value === 25 && detent.released.activeDetent === null, JSON.stringify(detent));
    check("detent-release-snap", detent.snapped.value === 20 && detent.snapped.activeDetent === null, JSON.stringify(detent.snapped));
    check("detent-markers", detentMarkers.target === "20%" && detentMarkers.response === "20%", JSON.stringify(detentMarkers));

    await page.evaluate(() => document.querySelector("[data-selection-tab='spring']").click());
    const springImmediate = await page.evaluate(() => {
      const range = document.querySelector("[data-selection-range]");
      range.value = "90";
      range.dispatchEvent(new Event("input", { bubbles: true }));
      return {
        ...window.__atlasSelectionLab.getDiagnostics(),
        target: document.querySelector("[data-selection-stage-target]").style.left,
        response: document.querySelector("[data-selection-stage-response]").style.left,
      };
    });
    await sleep(650);
    const springSettled = await page.evaluate(() => ({
      ...window.__atlasSelectionLab.getDiagnostics(),
      target: document.querySelector("[data-selection-stage-target]").style.left,
      response: document.querySelector("[data-selection-stage-response]").style.left,
    }));
    check("spring-canonical-immediate", springImmediate.value === 90 && springImmediate.raw === 90 && springImmediate.phase === "settling" && springImmediate.target === "90%" && springImmediate.response !== "90%", JSON.stringify(springImmediate));
    check("spring-visual-only", springSettled.value === 90 && Math.abs(springSettled.visual - 90) <= 0.1 && springSettled.phase === "idle" && springSettled.target === "90%" && Math.abs(parseFloat(springSettled.response) - 90) <= 0.1, JSON.stringify(springSettled));

    const targets = await page.evaluate(() => [...document.querySelectorAll("[data-selection-tab], [data-selection-range], [data-selection-number], [data-selection-toggle], [data-selection-reset], [data-selection-pour]")].map((el) => ({ tag: el.tagName, w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height })));
    check("touch-targets", targets.every((t) => t.w >= 44 && t.h >= 44), JSON.stringify(targets));

    await page.focus("[data-selection-range]");
    const focus = await page.evaluate(() => {
      const style = getComputedStyle(document.querySelector("[data-selection-range]"));
      return { visible: document.activeElement.matches(":focus-visible"), width: parseFloat(style.outlineWidth), style: style.outlineStyle, color: style.outlineColor };
    });
    check("focus-visible", focus.visible && focus.width >= 2 && focus.style !== "none", JSON.stringify(focus));
    const semantics = await page.evaluate(() => ({
      h1: document.querySelectorAll("h1").length,
      labHeading: document.querySelector("[data-selection-lab] h2")?.tagName,
      stageHidden: document.querySelector(".selection-stage")?.getAttribute("aria-hidden"),
      description: document.querySelector("[data-selection-stage-description]")?.textContent,
      describedby: document.querySelector("[data-selection-range]")?.getAttribute("aria-describedby"),
      anchorOffset: parseFloat(getComputedStyle(document.querySelector("[data-selection-lab]")).scrollMarginTop),
      headerHeight: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")),
    }));
    check("semantic-hierarchy", semantics.h1 === 1 && semantics.labHeading === "H2" && semantics.stageHidden === "true", JSON.stringify(semantics));
    check("stage-text-equivalent", semantics.describedby === "selection-force-description" && semantics.description.includes("目标") && semantics.description.includes("响应"), JSON.stringify(semantics));
    check("anchor-offset", semantics.anchorOffset >= semantics.headerHeight, JSON.stringify(semantics));
    // 页内只取计算样式串;字节解析与对比度实算在 Node 侧走 lib/color.mjs 单源(阈值取
    // WCAG 原文 0.03928,与原内联 0.04045 在 8-bit 量化粒度内对所有可取值结果完全一致)
    const nonTextColors = await page.evaluate(() => {
      const stage = getComputedStyle(document.querySelector(".selection-stage"));
      const rail = getComputedStyle(document.querySelector(".selection-stage-rail"), "::before");
      const number = getComputedStyle(document.querySelector("[data-selection-number]"));
      return { stage: stage.backgroundColor, rail: rail.backgroundColor, numberBorder: number.borderTopColor, numberBg: number.backgroundColor };
    });
    const nonTextContrast = {
      rail: contrastRatioBytes(parseBytes(nonTextColors.rail), parseBytes(nonTextColors.stage)),
      numberBorder: contrastRatioBytes(parseBytes(nonTextColors.numberBorder), parseBytes(nonTextColors.numberBg)),
    };
    check("non-text-contrast", nonTextContrast.rail >= 3 && nonTextContrast.numberBorder >= 3, JSON.stringify(nonTextContrast));

    await page.click("[data-selection-toggle]");
    await sleep(120);
    const playing = await page.evaluate(() => window.__atlasSelectionLab.getDiagnostics().playing);
    await page.click("[data-selection-toggle]");
    check("play-pause", playing === true);

    for (const viewport of COMPACT_VIEWPORTS) {
      await page.setViewport(viewport);
      await sleep(80);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      check(`overflow-${viewport.width}`, overflow <= 0, `${overflow}px`);
    }

    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.reload({ waitUntil: "networkidle2" });
    await page.waitForFunction(() => window.__READY === true);
    const reduced = await page.evaluate(() => {
      document.querySelector("[data-selection-tab='spring']").click();
      const range = document.querySelector("[data-selection-range]");
      range.value = "77";
      range.dispatchEvent(new Event("input", { bubbles: true }));
      return { diag: window.__atlasSelectionLab.getDiagnostics(), disabled: document.querySelector("[data-selection-toggle]").disabled, guide: window.__atlasPointerFx.getDiagnostics() };
    });
    check("reduced-motion", reduced.diag.reduced && reduced.diag.playing === false && reduced.diag.value === 77 && reduced.diag.visual === 77 && reduced.diag.phase === "idle" && reduced.disabled && !reduced.guide.enabled, JSON.stringify(reduced));

    await page.evaluate(() => localStorage.setItem("atlas-theme", "light"));
    await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
    await page.reload({ waitUntil: "networkidle2" });
    await page.waitForFunction(() => window.__READY === true);
    // 同上:计算样式串页内直取,对比度走 lib/color.mjs 单源(detail JSON 形状不变)
    const noteColors = await page.evaluate(() => ({
      fg: getComputedStyle(document.querySelector("[data-selection-reduced]")).color,
      bg: getComputedStyle(document.body).backgroundColor,
    }));
    const contrast = {
      fg: noteColors.fg,
      bg: noteColors.bg,
      ratio: contrastRatioBytes(parseBytes(noteColors.fg), parseBytes(noteColors.bg)),
    };
    check("reduced-note-contrast", contrast.ratio >= 4.5, JSON.stringify(contrast));

    await page.emulateMediaFeatures([{ name: "forced-colors", value: "active" }]);
    const forced = await page.evaluate(() => {
      const rail = getComputedStyle(document.querySelector(".selection-stage-rail"), "::before");
      const target = getComputedStyle(document.querySelector(".selection-stage-target"));
      const response = getComputedStyle(document.querySelector(".selection-stage-response"));
      return { railBorder: rail.borderTopWidth, targetBorder: target.borderTopWidth, responseBorder: response.borderTopWidth, responseBg: response.backgroundColor };
    });
    check("forced-colors", forced.railBorder !== "0px" && forced.targetBorder !== "0px" && forced.responseBorder !== "0px", JSON.stringify(forced));

    const noJs = await ctx.browser.newPage();
    await noJs.setJavaScriptEnabled(false);
    await noJs.goto(`${origin}${base}`, { waitUntil: "networkidle2" });
    const fallback = await noJs.evaluate(() => ({ panels: [...document.querySelectorAll("[data-selection-panel]")].filter((p) => !p.hidden).length, disabled: document.querySelector("[data-selection-toggle]").disabled, note: document.querySelector(".selection-lab-noscript")?.textContent?.length ?? 0 }));
    check("no-js-fallback", fallback.panels === 3 && fallback.disabled && fallback.note > 0, JSON.stringify(fallback));
    await noJs.close();

    const enPage = await ctx.browser.newPage();
    await enPage.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await enPage.goto(`${origin}${base}en/`, { waitUntil: "networkidle2" });
    await enPage.waitForFunction(() => window.__READY === true);
    const english = await enPage.evaluate(() => ({
      lang: document.documentElement.lang,
      title: document.querySelector("[data-selection-lab] h2")?.textContent,
      overflow: document.documentElement.scrollWidth - innerWidth,
      small: [...document.querySelectorAll("[data-selection-tab], [data-selection-range], [data-selection-number], [data-selection-toggle], [data-selection-reset], [data-selection-pour]")].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width < 44 || r.height < 44;
      }).length,
      description: document.querySelector("[data-selection-stage-description]")?.textContent,
    }));
    check("english-mobile", english.lang === "en" && english.title.includes("Three Precisions") && english.overflow <= 0 && english.small === 0 && english.description.includes("Target") && !english.description.includes("目标"), JSON.stringify(english));
    await enPage.close();

    const source = readFileSync(join(ctx.root, "src/lib/selection-lab/scene.ts"), "utf8") + readFileSync(join(ctx.root, "src/lib/selection-lab/runtime.ts"), "utf8") + readFileSync(join(ctx.root, "src/lib/selection-lab/model.mjs"), "utf8");
    check("pure-render-scan", !/Math\.random|Date\.now|performance\.now|fetch\s*\(|XMLHttpRequest|WebSocket/.test(source));
    check("runtime-errors", errors.length === 0, errors.join(" | "));

    const hashes = [];
    for (let run = 0; run < 3; run += 1) {
      const session = await launchEdge(ctx.edgePath);
      const p = await session.browser.newPage();
      await p.evaluateOnNewDocument(() => localStorage.setItem("atlas-theme", "dark"));
      await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
      const row = {};
      for (const step of [72, 216, 360, 520, 600, 719]) {
        await p.goto(`${origin}${base}?t=${step}&seed=17`, { waitUntil: "networkidle2" });
        await p.waitForFunction(() => window.__READY === true, { timeout: 15000 });
        await p.evaluate(async (s) => {
          await document.fonts.ready;
          const freeze = document.createElement("style");
          freeze.textContent = "*,*::before,*::after{animation:none!important;transition:none!important}";
          document.head.appendChild(freeze);
          window.__render(s);
        }, step);
        await p.evaluate(() => {
          const lab = document.querySelector("[data-selection-lab]");
          window.scrollTo(0, Math.max(0, lab.offsetTop - 20));
          document.documentElement.style.scrollBehavior = "auto";
        });
        await sleep(250);
        const rect = await p.evaluate(() => {
          const r = document.querySelector("[data-selection-lab]").getBoundingClientRect();
          return { x: Math.round(r.x + scrollX), y: Math.round(r.y + scrollY), width: Math.round(r.width), height: Math.round(r.height) };
        });
        const buf = await p.screenshot({ type: "png", clip: rect, captureBeyondViewport: true });
        writeFileSync(join(outDir, `determinism-${step}-${run}.png`), buf);
        row[step] = sha256(buf);
      }
      hashes.push(row);
      await closeEdge(session.browser, session.profileDir, new URL(session.browserWSEndpoint).port);
    }
    for (const step of [72, 216, 360, 520, 600, 719]) {
      const same = hashes.every((h) => h[step] === hashes[0][step]);
      check(`determinism-${step}`, same, hashes.map((h) => h[step].slice(0, 12)).join(" / "));
    }

    writeFileSync(join(outDir, "summary.json"), JSON.stringify({ generatedAt: new Date().toISOString(), checks: ctx.checks, failures, contract, tabs, range, number, detent, springImmediate, springSettled, targets, reduced, forced, fallback, hashes }, null, 2));
    console.log(`\ncheck-selection-lab: ${ctx.checks} checks, ${failures.length} failures`);
    return { ok: failures.length === 0 };
  },
});

process.exit(await runGates([gate]));
