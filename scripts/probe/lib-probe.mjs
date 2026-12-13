// 红绿探针共享小工具(只被 scripts/probe/*.mjs 引用;不改任何门禁脚本本体)。
import { spawn } from "node:child_process";
import { copyFileSync, cpSync, existsSync, linkSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ATLAS_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const SCRATCH = join(ATLAS_ROOT, ".scratch-report");

export function scratchDir(name, { fresh = true } = {}) {
  const dir = join(SCRATCH, name);
  if (fresh && existsSync(dir)) rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  return dir;
}

/** 把 srcRoot 树复制到 destRoot:优先硬链接(同卷 NTFS,零拷贝),失败退普通复制。
 *  之后的「注入」用 patchFile(destRoot, rel, fn) —— 先删硬链接再写新文件,绝不碰原件。 */
export function mirrorTree(srcRoot, destRoot) {
  mkdirSync(destRoot, { recursive: true });
  const walk = (src, dest) => {
    mkdirSync(dest, { recursive: true });
    for (const ent of readdirSync(src, { withFileTypes: true })) {
      const s = join(src, ent.name);
      const d = join(dest, ent.name);
      if (ent.isDirectory()) walk(s, d);
      else if (ent.isFile()) {
        try {
          linkSync(s, d);
        } catch {
          copyFileSync(s, d);
        }
      }
    }
  };
  walk(srcRoot, destRoot);
}

/** 对镜像树里的一个文件做文本注入:先解除硬链接,再写回补丁文本(原树不受影响) */
export function patchFile(destRoot, relPath, patchFn) {
  const target = join(destRoot, relPath);
  const text = readFileSync(target, "utf8");
  const patched = patchFn(text);
  if (patched === text) throw new Error(`patch no-op:${relPath}`);
  rmSync(target, { force: true });
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, patched);
  return relPath;
}

export function patchJson(destRoot, relPath, patchFn) {
  return patchFile(destRoot, relPath, (text) => JSON.stringify(patchFn(JSON.parse(text)), null, 2) + "\n");
}

export function fileText(destRoot, relPath) {
  return readFileSync(join(destRoot, relPath), "utf8");
}

export function copyFileInto(destRoot, srcAbs, relPath) {
  const target = join(destRoot, relPath);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(srcAbs, target);
}

/** 跑一个 node 脚本,收集 { code, stdout, stderr } */
export function runNode(scriptAbs, args, { env = {}, timeoutMs = 600_000, cwd } = {}) {
  return new Promise((resolveRun) => {
    const child = spawn(process.execPath, [scriptAbs, ...args], {
      cwd: cwd ?? ATLAS_ROOT,
      env: { ...process.env, ...env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      try { child.kill(); } catch { /* already gone */ }
    }, timeoutMs);
    child.stdout.on("data", (d) => { out += d; });
    child.stderr.on("data", (d) => { err += d; });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolveRun({ code: code ?? -1, stdout: out, stderr: err });
    });
    child.on("error", (e) => {
      clearTimeout(timer);
      resolveRun({ code: -1, stdout: out, stderr: `${err}\nspawn-error: ${e.message}` });
    });
  });
}

const RED = "\u001b[31m";
const GREEN = "\u001b[32m";
const OFF = "\u001b[0m";

/** 每个判定点的单行结论:ok = 该点符合预期(RED 点 = 门禁咬住违例;GREEN 点 = 真实树通过) */
export function phase(name, ok, detail) {
  console.log(`  [${ok ? `${GREEN}PASS${OFF}` : `${RED}FAIL${OFF}`}] ${name}${detail ? ` — ${detail}` : ""}`);
  return ok;
}

export function verdict(id, redOk, greenOk, extra = {}) {
  const ok = redOk && greenOk;
  console.log(`probe-${id}: ${ok ? "RED+GREEN 均咬合 — 防线成立" : "防线未咬合 — 见上方 FAIL 行"}`);
  console.log(JSON.stringify({ id, red: redOk, green: greenOk, ...extra }, null, 2));
  process.exit(ok ? 0 : 1);
}

export { existsSync, readFileSync, join, resolve };
