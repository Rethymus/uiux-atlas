// V14 deterministic recorder gate: declared hooks, pure step scripts and pixel repeatability.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { closeEdge, findEdgeExecutable, launchEdge, readConfigBase, startStaticServer } from "./lib/shot.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const outDir = join(root, "out", "v14-recorder-proof");
mkdirSync(outDir, { recursive: true });
const edge = findEdgeExecutable();
if (!edge) throw new Error("Edge executable not found");
const { server, port } = await startStaticServer(join(root, "dist"), readConfigBase(root));
const origin = `http://127.0.0.1:${port}`;
const base = readConfigBase(root);
const failures = [];
const evidence = {};
let checks = 0;
const check = (id, ok, detail = "") => {
  checks += 1;
  console.log(`  [${ok ? "PASS" : "FAIL"}] ${id}${detail ? " — " + detail : ""}`);
  if (!ok) failures.push(`${id} ${detail}`);
};
const sleep = (ms) => new Promise((resolveSleep) => setTimeout(resolveSleep, ms));

async function stageShot(page, selector) {
  await page.$eval(selector, (element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  await sleep(120);
  const clip = await page.$eval(selector, (element) => {
    const rect = element.getBoundingClientRect();
    return {
      x: Math.round(rect.left + window.scrollX),
      y: Math.round(rect.top + window.scrollY),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      scale: 1,
    };
  });
  return page.screenshot({ clip, captureBeyondViewport: true });
}

try {
  const session = await launchEdge(edge);
  const page = await session.browser.newPage();
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);

  await page.goto(`${origin}${base}components/login-form-mascot/?rec&seed=17&fps=60`, { waitUntil: "networkidle2" });
  await page.waitForFunction(() => window.__READY === true);
  const loginLoop = await page.evaluate(() => window.__LOOP);
  check("login-loop-contract", loginLoop?.durationSteps === 480 && loginLoop?.seed === 17, JSON.stringify(loginLoop));
  const loginFrames = [];
  for (const [step, expected] of [[0, "idle"], [50, "email-focus"], [90, "password-focus"], [120, "submitting"], [180, "error"], [270, "success"], [479, "idle"]]) {
    const trace = await page.evaluate(async (nextStep) => { await window.__render(nextStep); return window.__TRACE; }, step);
    loginFrames.push({ step, expected, trace });
    check(`login-frame-${step}`, trace?.step === step && trace?.state === expected, JSON.stringify(trace));
  }
  await page.evaluate(async () => { await window.__render(180); });
  await stageShot(page, "[data-scene='character-login']");
  const loginA = await stageShot(page, "[data-scene='character-login']");
  await page.evaluate(async () => { await window.__render(180); });
  const loginB = await stageShot(page, "[data-scene='character-login']");
  await page.evaluate(async () => { await window.__render(180); });
  const loginC = await stageShot(page, "[data-scene='character-login']");
  check("login-pixel-determinism", loginA.equals(loginB) && loginB.equals(loginC), `${loginA.length}B/${loginB.length}B/${loginC.length}B`);
  writeFileSync(join(outDir, "login-step180-a.png"), loginA);
  writeFileSync(join(outDir, "login-step180-b.png"), loginB);
  writeFileSync(join(outDir, "login-step180.png"), loginC);
  evidence.login = { loop: loginLoop, frames: loginFrames, pixelBytes: [loginA.length, loginB.length, loginC.length] };

  await page.goto(`${origin}${base}motion/pointer-guide-expression/?guide=1&rec&seed=17&fps=60`, { waitUntil: "networkidle2" });
  await page.waitForFunction(() => window.__READY === true);
  const pointerLoop = await page.evaluate(() => window.__LOOP);
  check("pointer-loop-contract", pointerLoop?.durationSteps === 120 && pointerLoop?.seed === 17, JSON.stringify(pointerLoop));
  const pointerFrames = [];
  for (const [step, token] of [[0, "pick"], [35, "pick"], [65, "tune"], [95, "pour"], [119, "pour"]]) {
    const trace = await page.evaluate(async (nextStep) => { await window.__render(nextStep); return window.__atlasPointerFx.getDiagnostics(); }, step);
    pointerFrames.push({ step, token, trace });
    check(`pointer-frame-${step}`, trace?.step === step && trace?.token === token && trace?.recorder === true, JSON.stringify(trace));
  }
  await page.evaluate(async () => { await window.__render(65); });
  await stageShot(page, "[data-scene='pointer-guide']");
  const pointerA = await stageShot(page, "[data-scene='pointer-guide']");
  await page.evaluate(async () => { await window.__render(65); });
  const pointerB = await stageShot(page, "[data-scene='pointer-guide']");
  await page.evaluate(async () => { await window.__render(65); });
  const pointerC = await stageShot(page, "[data-scene='pointer-guide']");
  check("pointer-pixel-determinism", pointerA.equals(pointerB) && pointerB.equals(pointerC), `${pointerA.length}B/${pointerB.length}B/${pointerC.length}B`);
  writeFileSync(join(outDir, "pointer-step65.png"), pointerC);
  evidence.pointer = { loop: pointerLoop, frames: pointerFrames, pixelBytes: [pointerA.length, pointerB.length, pointerC.length] };

  check("recorder-runtime-errors", errors.length === 0, errors.join(" | "));
  writeFileSync(join(outDir, "summary.json"), JSON.stringify({ checks, failures, evidence, errors }, null, 2));
  await closeEdge(session.browser, session.profileDir, new URL(session.browserWSEndpoint).port);
} finally {
  await new Promise((resolveClose) => server.close(resolveClose));
}
console.log(`\ncheck-v14-recorders: ${checks} checks, ${failures.length} failures`);
if (failures.length) process.exit(1);
