// 临时探针:slot-spring 点击后虚拟时间下弹簧是否推进
import { startStaticServer, launchEdge, findEdgeExecutable } from "../lib/shot.mjs";
import { resolve } from "node:path";
import puppeteer from "puppeteer-core";

const edgePath = findEdgeExecutable();
const { server, port } = await startStaticServer(resolve(process.cwd(), "dist"), "/uiux-atlas/");
const url = "http://127.0.0.1:" + port + "/uiux-atlas/motion/slot-spring/";
console.log("URL:", url, "| dist:", resolve(process.cwd(), "dist"));
const { browser } = await launchEdge(edgePath);
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "load", timeout: 60000 });
const cdp = await page.createCDPSession();
const read = () => page.evaluate(() => ({
  checked: [...document.querySelectorAll(".sl-seg")].map((b) => b.getAttribute("aria-checked")),
  x: document.querySelector(".sl-pill")?.getBoundingClientRect().x,
  n: document.querySelectorAll(".sl-seg").length,
}));
console.log("before:", JSON.stringify(await read()));
await page.waitForSelector(".sl-seg", { timeout: 30000 });
console.log("hydrated:", JSON.stringify(await read()));
await cdp.send("Emulation.setVirtualTimePolicy", { policy: "pause" });
await page.evaluate(() => document.querySelectorAll(".sl-seg")[3]?.click());
console.log("after-click(pause):", JSON.stringify(await read()));
for (let i = 0; i < 5; i++) {
  await cdp.send("Emulation.setVirtualTimePolicy", { policy: "advance", budget: 40 });
  await new Promise((r) => cdp.once("Emulation.virtualTimeBudgetExpired", r));
  console.log("step", i, JSON.stringify(await read()));
}
// 释放虚拟时间回真实时间,观察弹簧是否恢复推进
await cdp.send("Emulation.setVirtualTimePolicy", { policy: "advance" });
await new Promise((r) => setTimeout(r, 400));
console.log("real-time+400ms:", JSON.stringify(await read()));
await new Promise((r) => setTimeout(r, 600));
console.log("real-time+1000ms:", JSON.stringify(await read()));
await browser.close().catch(() => {});
server.close();
process.exit(0);
