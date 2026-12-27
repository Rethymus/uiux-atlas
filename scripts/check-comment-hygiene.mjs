// 注释卫生门禁(r37 推广批;零依赖:仅 node 内建模块 + gate-kit 引擎;纯读,不写产物)。
// 用法:node scripts/check-comment-hygiene.mjs(或 pnpm run check:hygiene;已接入 check:all 链)。
//
// 为什么存在(2026-12 清理批考古结论):
//   本仓检查器 = astro check(tsc)+ 自建行为门禁;ESLint 从未进过 package.json
//   (git -S "eslint" -- package.json 零命中),因此任何「压制标记」压的都是空气——
//   出现即失效标记,直接 FAIL。41 条历史压制已清理(25 裸删 + 34 剥 token 留理由)。
//
// 断言口径(零白名单,任一命中即 FAIL):
//   ① 压制标记:eslint-disable / @ts-ignore / @ts-expect-error / @ts-nocheck /
//      biome-ignore / prettier-ignore / stylelint-disable / noqa
//   ② 类型逃逸:as unknown as / as any / : any
//      (平台能力探测一律走 src/lib/platform-capabilities.ts——全仓唯一允许
//      单跳结构断言的豁免点,双跳逃逸永久禁止)
//   ③ 死刑 token:FIXME / HACK / XXX / TODO(词边界)
//      (待办走 HANDOVER/路线图文档;已修事故改普通注释叙事,如 filter-functions
//      的水合崩塌教训)
//   ④ 注释掉的代码字面形式:行首 // const|let|function|return|import|export
//      (jsdoc ` * ` 行不受影响;gate-kit 文档块的缩进示例不命中)
//   ⑤ 调试日志:console.log( / console.debug( —— 只禁 src/(站点与演示源码);
//      scripts/ 的门禁脚本靠它打印结果。运行期诊断用 warn / error / info 并带可读信息
//      (如 DemoControlBar 的录制失败)。来由(2026-12-27,V31):menubar 演示里 3 行
//      console.log("[L2b-…"]) 自 V26 起随库发布——274 条演示里仅有的调试日志,
//      当时没有任何一道门禁看它
//
// 豁免口径(不断言):决策编号注(SJ-/VD-/复核)、基线刷新记录、调研出处注、
// 「兜底/回退」渐进增强叙事——词汇不是信号,模式才是。
// 逐项打印明细,任一断言失败 exit 1;无证明文件落盘(纯静态,成本毫秒级)。
// 生命周期(check 累积/exit code)由 lib/gate-kit.mjs 引擎承担;本文件只保留「断言什么」。
import { readdirSync, statSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

const EXT = new Set([".ts", ".tsx", ".mjs", ".astro"]);
const SKIP_DIRS = new Set([".mimosa", "node_modules", "dist", ".astro"]);
// 自举豁免:本文件的定义性正则与文档必然包含禁用模式字面量,
// 对自己扫描等于永远自 FAIL —— 唯一豁免文件,路径精确匹配。
const SELF = join("scripts", "check-comment-hygiene.mjs");
const BANS = [
  [/eslint-disable|@ts-ignore|@ts-expect-error|@ts-nocheck|biome-ignore|prettier-ignore|stylelint-disable|noqa/, "压制标记(本仓无 linter,压的是空气)"],
  [/as unknown as|as any|: any\b/, "类型逃逸(平台能力探测走 platform-capabilities 单源)"],
  [/\b(?:FIXME|HACK|XXX|TODO)\b/, "死刑 token(待办入文档,已修事故改叙事)"],
  [/^\s*\/\/ (?:const|let|function|return|import|export)\b/, "注释掉的代码"],
];
// ⑤ 只禁 src/——按文件所在根目录挂到 BANS 后面(见 SRC_BANS 的使用处)
const SRC_BANS = [[/\bconsole\.(?:log|debug)\(/, "调试日志(运行期诊断用 console.warn / error / info 并带可读信息)"]];

const gate = defineGate({
  name: "check-comment-hygiene",
  url: import.meta.url,
  needs: {}, // 纯读 src/scripts/mcp 源码,无 dist / 伺服 / 浏览器
  async run(ctx) {
    const { check } = ctx;
    const files = [];
    const walk = (dir) => {
      let entries;
      try {
        entries = readdirSync(dir, { withFileTypes: true });
      } catch {
        return; // mcp/ 等目录可能不存在,静默跳过
      }
      for (const e of entries) {
        if (SKIP_DIRS.has(e.name)) continue;
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (EXT.has(e.name.slice(e.name.lastIndexOf(".")))) files.push(p);
      }
    };
    for (const root of ["src", "scripts", "mcp"]) walk(join(ctx.root, root));

    check("hygiene-scan-scope", files.length > 200, `${files.length} 个源文件纳入扫描`);
    let hits = 0;
    for (const f of files) {
      const rel = f.slice(ctx.root.length + 1);
      if (rel === SELF) continue; // 自举豁免(见 SELF 注)
      const bans = rel.split(/[\\/]/)[0] === "src" ? [...BANS, ...SRC_BANS] : BANS;
      const lines = readFileSync(f, "utf8").split("\n");
      for (let i = 0; i < lines.length; i++) {
        for (const [re, why] of bans) {
          if (re.test(lines[i])) {
            hits++;
            check(`${rel}:${i + 1}`, false, `${why} — ${lines[i].trim().slice(0, 100)}`);
          }
        }
      }
    }
    check("comment-hygiene", hits === 0, `${files.length} 文件扫描,命中 ${hits} 条(口径:压制标记/类型逃逸/死刑 token/注释掉代码/调试日志(仅 src),零白名单)`);
  },
});

process.exit(await runGates([gate]));
