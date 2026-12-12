// V14 browser accessibility gate: semantics, names, touch targets, overflow and motion/color fallbacks.
// (L2 推广:dist 预检/Edge 探测与 SKIP/伺服/启动/收尾/exit code 已迁 lib/gate-kit.mjs;
// 断言与输出形态逐字不动——本门禁 check 为静默累积器(不逐条打印,失败清单收尾经
// stderr 输出),故保留本地 check,不换用会逐条打印的引擎 ctx.check。导航用
// networkidle2,继续直用 page.goto;SKIP 约定随引擎统一(ATLAS_ALLOW_NO_BROWSER=1
// → SKIP,exit 0)。)
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

const pages = [
  { name: "home-zh", rel: "index.html", lang: "zh-CN" },
  { name: "home-en", rel: "en/index.html", lang: "en" },
  { name: "login-zh", rel: "components/login-form-mascot/index.html", lang: "zh-CN" },
  { name: "login-en", rel: "en/components/login-form-mascot/index.html", lang: "en" },
  { name: "pointer-zh", rel: "motion/pointer-guide-expression/index.html", lang: "zh-CN" },
  { name: "pointer-en", rel: "en/motion/pointer-guide-expression/index.html", lang: "en" },
  { name: "recipe-zh", rel: "recipes/selection-lab/index.html", lang: "zh-CN" },
  { name: "recipe-en", rel: "en/recipes/selection-lab/index.html", lang: "en" },
];

const gate = defineGate({
  name: "check-v14-a11y",
  url: import.meta.url,
  needs: { dist: true, server: true, edge: true },
  skipWithoutBrowser: true,
  async run(ctx) {
    const { origin, base, sleep } = ctx;
    const outDir = join(ctx.root, "out", "v14-a11y-proof");
    const failures = [];
    const evidence = [];
    let checks = 0;
    const check = (id, ok, detail = "") => {
      checks += 1;
      if (!ok) failures.push(`${id}${detail ? ` — ${detail}` : ""}`);
    };
    const page = await ctx.browser.newPage();
    const runtimeErrors = [];
    page.on("pageerror", (error) => runtimeErrors.push(String(error)));
    page.on("console", (message) => { if (message.type() === "error") runtimeErrors.push(message.text()); });
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    for (const item of pages) {
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }, { name: "forced-colors", value: "none" }]);
      await page.goto(`${origin}${base}${item.rel}`, { waitUntil: "networkidle2" });
      await page.evaluate(() => document.fonts.ready);
      const audit = await page.evaluate(() => {
        const visible = (element) => {
          const style = getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) !== 0 && rect.width > 0 && rect.height > 0;
        };
        const nameOf = (element) => {
          const aria = element.getAttribute("aria-label")?.trim();
          if (aria) return aria;
          const labelledby = element.getAttribute("aria-labelledby");
          if (labelledby) {
            const text = labelledby.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim();
            if (text) return text;
          }
          if (element.id) {
            const label = document.querySelector(`label[for="${CSS.escape(element.id)}"]`);
            if (label?.textContent?.trim()) return label.textContent.trim();
          }
          const closest = element.closest("label");
          if (closest?.textContent?.trim()) return closest.textContent.trim();
          return element.textContent?.trim() || element.getAttribute("title")?.trim() || "";
        };
        const buttons = [...document.querySelectorAll("button")].filter(visible);
        const inputs = [...document.querySelectorAll("input, select, textarea")].filter(visible);
        const unnamedButtons = buttons.filter((element) => !nameOf(element)).map((element) => element.outerHTML.slice(0, 160));
        const unnamedInputs = inputs.filter((element) => !nameOf(element)).map((element) => element.outerHTML.slice(0, 160));
        const guide = document.querySelector("[data-pointer-guide]");
        const tabs = [...document.querySelectorAll('[role="tab"]')];
        const tabPanels = [...document.querySelectorAll('[role="tabpanel"]')];
        const range = document.querySelector('.selection-lab input[type="range"], .sl-recipe input[type="range"]');
        const number = document.querySelector('.selection-lab input[type="number"], .sl-recipe input[type="number"]');
        const modeButtons = [...document.querySelectorAll('.sl-recipe .sl-tabs button')];
        const loginLabels = [...document.querySelectorAll(".lfm-field label")];
        const loginInputs = [...document.querySelectorAll(".lfm-field input")];
        const status = document.querySelector('[data-role="status"]');
        return {
          lang: document.documentElement.lang,
          h1: document.querySelectorAll("h1").length,
          unnamedButtons,
          unnamedInputs,
          guide: guide ? { ariaHidden: guide.getAttribute("aria-hidden"), pointerEvents: getComputedStyle(guide).pointerEvents, display: getComputedStyle(guide).display } : null,
          tabs: { count: tabs.length, selected: tabs.filter((tab) => tab.getAttribute("aria-selected") === "true").length, panels: tabPanels.length },
          modeButtons: { count: modeButtons.length, pressed: modeButtons.filter((button) => button.getAttribute("aria-pressed") === "true").length },
          range: range ? { label: nameOf(range), min: range.min, max: range.max } : null,
          number: number ? { label: nameOf(number), min: number.min, max: number.max } : null,
          login: loginInputs.length ? { labels: loginLabels.length, inputs: loginInputs.length, statusRole: status?.getAttribute("role") } : null,
        };
      });
      check(`${item.name} lang`, audit.lang === item.lang, audit.lang);
      check(`${item.name} one-h1`, audit.h1 === 1, String(audit.h1));
      check(`${item.name} named-buttons`, audit.unnamedButtons.length === 0, JSON.stringify(audit.unnamedButtons));
      check(`${item.name} named-inputs`, audit.unnamedInputs.length === 0, JSON.stringify(audit.unnamedInputs));
      if (audit.guide) check(`${item.name} guide-decoration`, audit.guide.ariaHidden === "true" && audit.guide.pointerEvents === "none" && audit.guide.display === "none", JSON.stringify(audit.guide));
      if (item.name.startsWith("home")) {
        check(`${item.name} tabs-semantics`, audit.tabs.count === 3 && audit.tabs.selected === 1 && audit.tabs.panels === 3, JSON.stringify(audit.tabs));
      }
      if (item.name.startsWith("recipe")) {
        check(`${item.name} mode-group-semantics`, audit.modeButtons.count === 3 && audit.modeButtons.pressed === 1, JSON.stringify(audit.modeButtons));
      }
      if (item.name.startsWith("home") || item.name.startsWith("recipe")) {
        check(`${item.name} range-number-labels`, Boolean(audit.range?.label && audit.number?.label), JSON.stringify({ range: audit.range, number: audit.number }));
      }
      if (item.name.startsWith("login")) check(`${item.name} form-semantics`, audit.login?.labels === 2 && audit.login?.inputs === 2 && audit.login?.statusRole === "status", JSON.stringify(audit.login));

      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await sleep(100);
      const mobile = await page.evaluate(() => {
        const selectors = [".hero-open", ".selection-lab button", ".selection-lab input", ".lfm-submit", ".lfm-field input", ".pge-target"];
        const targets = [...document.querySelectorAll(selectors.join(","))].filter((element) => {
          const style = getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
        });
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          small: targets.filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width < 44 || rect.height < 44;
          }).map((element) => ({ tag: element.tagName, cls: element.className, w: element.getBoundingClientRect().width, h: element.getBoundingClientRect().height })),
        };
      });
      check(`${item.name} mobile-overflow`, mobile.overflow <= 1, String(mobile.overflow));
      check(`${item.name} touch-targets`, mobile.small.length === 0, JSON.stringify(mobile.small));

      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }, { name: "forced-colors", value: "none" }]);
      await page.reload({ waitUntil: "networkidle2" });
      const reduced = await page.evaluate(() => {
        const guide = document.querySelector("[data-pointer-guide]");
        const animated = [...document.querySelectorAll(".selection-stage, .selection-stage-target, .selection-stage-response, .lfm-moth, .lfm-wing, .lfm-head, .pge-ring")];
        return {
          guideDisplay: guide ? getComputedStyle(guide).display : null,
          longMotion: animated.filter((element) => {
            const style = getComputedStyle(element);
            return [style.transitionDuration, style.animationDuration].some((value) => value.split(",").some((part) => parseFloat(part) > 0.02));
          }).map((element) => element.className),
        };
      });
      check(`${item.name} reduced-guide`, !reduced.guideDisplay || reduced.guideDisplay === "none", String(reduced.guideDisplay));
      check(`${item.name} reduced-motion`, reduced.longMotion.length === 0, JSON.stringify(reduced.longMotion));

      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }, { name: "forced-colors", value: "active" }]);
      await page.reload({ waitUntil: "networkidle2" });
      const forced = await page.evaluate(() => {
        const guide = document.querySelector("[data-pointer-guide]");
        return guide ? getComputedStyle(guide).display : null;
      });
      check(`${item.name} forced-colors-guide`, !forced || forced === "none", String(forced));
      evidence.push({ page: item.name, audit, mobile, reduced, forced });
    }
    check("v14-runtime-errors", runtimeErrors.length === 0, runtimeErrors.join(" | "));
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, "summary.json"), JSON.stringify({ checks, failures, evidence, runtimeErrors }, null, 2));
    console.log(`check-v14-a11y: ${checks} checks, ${failures.length} failures`);
    if (failures.length) {
      for (const failure of failures) console.error(` - ${failure}`);
    }
    return { ok: failures.length === 0 };
  },
});

process.exit(await runGates([gate]));
