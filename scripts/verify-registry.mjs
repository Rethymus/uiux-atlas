// shadcn registry 发布件门禁:校验 public/registry/ 下的 75 个 item JSON 与 registry index,
// 并核对发布件「新鲜」——与生成器当前的结果逐字节相同(V29 起入链)。
// 任一 problem 即 exit 1(先 generate:registry 再跑本门禁)。
// 用法:pnpm -C uiux-atlas run verify:registry
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const entriesRoot = join(root, "src", "content", "entries", "components");
const regDir = join(root, "public", "registry");

// 期望条数 = components 分类当前的全部部件条目(2026-12-26 为 75;清单随分类增长,
// 增删条目时与 generate-registry.mjs 里写死的条数、verify-entries.mjs 的 COMPONENT_SLUGS 同步修订)
// (清单 mcp-registry-stale:条目谓词三口径同步——生成器 / 本门禁 / MCP 的条目加载同一口径)
const EXPECTED_COUNT = 75;

const problems = [];
const items = {}; // slug -> item(供 index 对账)

// 期望 slug 清单直接从条目目录取,与生成器同口径:
// 统一条目谓词 = schema.json + demo/Demo.tsx + zh.mdx 三件齐全(清单 mcp-registry-stale:
// 只看 schema.json 会把在制骨架收进期望,与 MCP/站点口径互斥;三处一致后骨架自动出局)
const slugs = readdirSync(entriesRoot)
  .filter(
    (s) =>
      existsSync(join(entriesRoot, s, "schema.json")) &&
      existsSync(join(entriesRoot, s, "demo", "Demo.tsx")) &&
      existsSync(join(entriesRoot, s, "zh.mdx")),
  )
  .sort();
if (slugs.length !== EXPECTED_COUNT) {
  problems.push(`条目目录部件数为 ${slugs.length},期望 ${EXPECTED_COUNT}(部件清单增删需同步门禁)`);
}

if (!existsSync(regDir)) {
  problems.push("public/registry/ 不存在,先运行 pnpm -C uiux-atlas run generate:registry");
} else {
  const files = readdirSync(regDir).sort();

  // ── 逐 item 校验 ──
  for (const slug of slugs) {
    const file = join(regDir, `${slug}.json`);
    if (!existsSync(file)) {
      problems.push(`${slug}.json 缺失`);
      continue;
    }
    let item;
    try {
      item = JSON.parse(readFileSync(file, "utf8"));
    } catch (e) {
      problems.push(`${slug}.json 解析失败(${e.message})`);
      continue;
    }
    // 必填字段:name / type / files[].path / content 非空
    if (typeof item.name !== "string" || item.name === "") problems.push(`${slug}.json:name 非空字符串`);
    else if (item.name !== slug) problems.push(`${slug}.json:name=${item.name} 与文件名不一致`);
    if (item.type !== "registry:component") problems.push(`${slug}.json:type=${item.type},期望 "registry:component"`);
    if (!Array.isArray(item.files) || item.files.length === 0) {
      problems.push(`${slug}.json:files 需为非空数组`);
    } else {
      item.files.forEach((f, i) => {
        if (typeof f?.path !== "string" || f.path === "") {
          problems.push(`${slug}.json:files[${i}].path 非空字符串`);
        } else if (!f.path.includes(`/components/${slug}/demo/Demo.tsx`)) {
          problems.push(`${slug}.json:files[${i}].path=${f.path} 未指向该条目的 demo/Demo.tsx`);
        }
        if (typeof f?.content !== "string" || f.content.trim() === "") {
          problems.push(`${slug}.json:files[${i}].content 非空`);
        } else if (f.content.split("\n").some((l) => /^\s*import\b[^;\n]*from\s+"@\//.test(l))) {
          problems.push(`${slug}.json:content 残留未改写的 @/ import(须为 [registry 改写] 注释形式)`);
        }
      });
    }
    // meta:nameZh / star / subgroup
    if (item.meta?.nameZh === undefined || item.meta?.nameZh === "") problems.push(`${slug}.json:meta.nameZh 缺失`);
    if (typeof item.meta?.star !== "number") problems.push(`${slug}.json:meta.star 缺失或非数字`);
    if (item.meta?.subgroup === undefined || item.meta?.subgroup === "") problems.push(`${slug}.json:meta.subgroup 缺失`);
    // dependencies 按约定留空(react 由消费端声明)
    if (Array.isArray(item.dependencies) && item.dependencies.length > 0) {
      problems.push(`${slug}.json:dependencies=${JSON.stringify(item.dependencies)},按约定应为 []`);
    }
    if (item.name === slug) items[slug] = item;
  }

  // ── 目录卫生:除 index.json 外不得有其它杂项文件 ──
  // 隐藏条目(以 . 开头,如安全扫描插件写入的 .mimosa 状态目录)不属 registry 产物,忽略不计;
  // 可见的杂项文件一律报错,防止陈旧/无关产物混入发布件。
  const expected = new Set([...slugs.map((s) => `${s}.json`), "index.json"]);
  for (const f of files) {
    if (f.startsWith(".")) continue;
    if (!expected.has(f)) problems.push(`public/registry/${f} 不在期望清单(index.json + ${EXPECTED_COUNT} item)内`);
  }

  // ── registry index:JSON 数组,数量与 item 一致,名字集合一致 ──
  const indexFile = join(regDir, "index.json");
  let index = null;
  if (!existsSync(indexFile)) {
    problems.push("index.json 缺失");
  } else {
    try {
      index = JSON.parse(readFileSync(indexFile, "utf8"));
    } catch (e) {
      problems.push(`index.json 解析失败(${e.message})`);
    }
    if (Array.isArray(index)) {
      const indexNames = index.map((e) => e?.name);
      if (index.length !== Object.keys(items).length) {
        problems.push(`index 条数=${index.length} 与 item 数=${Object.keys(items).length} 不一致`);
      }
      const missing = slugs.filter((s) => !indexNames.includes(s));
      if (missing.length > 0) problems.push(`index 缺少条目:${missing.join(", ")}`);
      const unknown = indexNames.filter((n) => typeof n !== "string" || !slugs.includes(n));
      if (unknown.length > 0) problems.push(`index 含未知条目:${unknown.join(", ")}`);
    } else if (index !== null) {
      problems.push("index.json 顶层需为 JSON 数组");
    }
  }
}

// ── 新鲜度(V29):入库的发布件必须与生成器当前的结果逐字节相同 ──
// 来由:本门禁此前只查结构与数量,demo 改了而没人重跑生成器时它照样绿
// (实测:public/registry 最后一次重新生成是 2026-12-14,之后 V27 改过的 33 个部件 demo 都没进发布件,
// 而生成器自 2026-12-14 起因未登记的内部模块一直跑不通)。生成器的 --check 只比对不落盘,
// 比对前归一换行(scripts/lib/eol.mjs)。结构有问题时先报结构,不叠加新鲜度的噪声。
let fresh = null;
if (problems.length === 0) {
  try {
    execFileSync(process.execPath, [join(root, "scripts", "generate-registry.mjs"), "--check"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    fresh = true;
  } catch (e) {
    fresh = false;
    problems.push(`发布件陈旧或生成器跑不通(先跑 pnpm run generate:registry):${String(e?.stderr ?? e?.message ?? e).trim().slice(0, 600)}`);
  }
}

const summary = { expected: EXPECTED_COUNT, items: Object.keys(items).length, problems: problems.length, fresh };
if (problems.length > 0) {
  console.error(JSON.stringify({ ...summary, problems }, null, 2));
  process.exit(1);
}
console.log(JSON.stringify(summary));
