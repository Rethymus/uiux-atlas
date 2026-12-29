// shadcn registry 生成器:components 分类的全部「前端部件」条目(2026-12-26 为 75 条;清单以条目目录实存为准——
// 条目谓词 = schema.json + demo/Demo.tsx + zh.mdx 三件齐全,与 verify-registry.mjs、mcp/server.mjs 的条目加载
// 同一口径,即清单 mcp-registry-stale;分类增删条目时三处自动同步,只有下方写死的期望条数要跟着改)的 demo 发布为
// shadcn registry item JSON + registry index(JSON 数组),输出到 public/registry/
// (Astro 约定 public/ 原样拷贝进 dist/,build 时随 dist 发布,静态托管即可拉取)。
//
// item 形态(字段以 ui.shadcn.com 官方 registry schema 文档为准):
//   name            = 条目 slug(如 "button")
//   type            = "registry:component"
//   title           = nameZh + name(中文展示名 + 英文组件名)
//   description     = schema.tagline.zh
//   files[0].path   = src/content/entries/components/{slug}/demo/Demo.tsx(保留源站路径作溯源;
//                     消费端安装时即按此路径落盘)
//   files[0].content= 该 Demo.tsx 全文内联(换行归一为 LF,V29);其中 @/ 内部模块 import 已原位改写为
//                     「[registry 改写]」说明注释(见 rewriteAtImports 的诚实标注;改写表见 AT_MODULE_HINTS)
//   dependencies    = [](留空;demo 仅依赖 react,由消费端按自身版本声明)
//   meta            = { nameZh, star, subgroup }(与 schema.json 同步透传)
//
// 幂等可重跑:每次清空输出目录后全量重生成。
// 用法:pnpm -C uiux-atlas run generate:registry(随后 verify:registry 作发布门禁)
//      node scripts/generate-registry.mjs --check   只比对不落盘:入库的 public/registry 与当前生成结果
//      逐字节不同即 exit 1(verify:registry 的「发布件新鲜」断言调用它;V29 起入链)。
//      来由:2026-12-14 之后 demo 改了、发布件没跟着重新生成,而 verify:registry 当时只查结构与数量,
//      全链一直绿着(见 out/design-study/v29-registry-freshness/)。
import { readdirSync, readFileSync, existsSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readTextLf } from "./lib/eol.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const entriesRoot = join(root, "src", "content", "entries", "components");
const outDir = join(root, "public", "registry");
const CHECK = process.argv.includes("--check");

// ── @/ 别名改写表:本站内部模块在 registry 消费端不可用,逐个给出替代方式 ──
// (教学演示件,非生产组件——注释必须如实写明,不得暗示可直接安装即用)
const AT_MODULE_HINTS = {
  "@/lib/store":
    "本站内部参数 store(getEntryStore,演示页参数面板 → 舞台的实时数据源)," +
    "registry 消费端不可用;接入时请改为本地受控 state(useState + props)," +
    "文件体内的 getEntryStore / store.get / store.subscribe 调用需同步替换。",
  "@/lib/types":
    "本站条目 schema 的 TS 类型(EntrySchema),registry 消费端不可用;" +
    "接入时请以你自己的参数定义类型内联替代,文件体内的 EntrySchema 注解需同步替换。",
  "@/components/DemoStage":
    "本站演示舞台组件(.demo-stage:cssVar 注入点 + 舞台铭牌 + #s= 分享参数恢复)," +
    "registry 消费端不可用;接入时请以自有舞台容器(如一个 <div>)替代," +
    "文件体内的 <DemoStage> 标签需同步替换。",
  "@/lib/demo-kit/deterministic-recorder":
    "本站 V14 确定性 recorder 表面(window.__READY/__LOOP/__render/__TRACE)," +
    "registry 消费端不可用;接入时请移除录制分支或改写为宿主自己的逐帧渲染 API。",
  "@/components/CommandPalette":
    "本站全站命令面板组件(PalettePanel 面板本体 + PaletteItem 条目类型," +
    "站点 Ctrl/Cmd+K 检索即它),registry 消费端不可用;接入时请以你自己的" +
    "检索面板实现替代,文件体内的 <PalettePanel> 标签与 PaletteItem 类型注解需同步替换。",
  "@/lib/platform-capabilities":
    "本站平台能力探测器(单源;demo 里用到的是取构造器 / 取文档面的小函数 getViewTransitionDocument、" +
    "getWordSegmenterCtor、getAudioContextCtor、getDocumentPictureInPicture,以及把页面级副作用落到白板标本容器的 specimenHost)," +
    "registry 消费端不可用;接入时请内联为对等的一小段探测代码(如 Intl.Segmenter / AudioContext 的存在性检查、" +
    "document.startViewTransition 的类型化取值),specimenHost 以 null 替代(副作用落回 document.body)," +
    "文件体内的同名调用需同步替换。",
  "@/lib/window-mirror":
    "本站证据镜像通道(windowSlot / setWindowSlot:把运行时遥测写到 window 的定名键,供站内行为门禁读取;" +
    "demo 只在 ?rec 录制模式下写它),registry 消费端不可用;接入时请删去这段录制钩子或改写为宿主自己的调试钩子," +
    "文件体内的 windowSlot / setWindowSlot 调用需同步替换。",
  "@/lib/demo-locale":
    "本站演示文案跟随页面语言的小工具(demoT(locale) 返回 t(zh, en),DemoLocale / DemoProps / DemoT 类型;V33)," +
    "registry 消费端不可用;接入时请内联为 const t = (zh: string, en: string) => locale === \"en\" ? en : zh," +
    "locale 换成你自己的页面语言(props 传入,或读 document.documentElement.lang)," +
    "文件体内的 demoT 调用与 DemoLocale / DemoProps 类型注解需同步替换。",
};

const problems = [];

// 原位改写一条 import 行:`import X from "@/…";` → 「[registry 改写]」说明注释。
// 仅匹配双引号形式的 @/ 模块 import;遇到未登记的 @/ 模块记入 problems(主流程收齐后一并报错),
// 不静默放过(诚实标注优先于生成成功)。
function rewriteAtImports(src, slug) {
  return src.split("\n").map((line) => {
    const m = line.match(/^import\s+(.+?)\s+from\s+"(@\/[^"]+)";\s*$/);
    if (!m) return line;
    const mod = m[2];
    const hint = AT_MODULE_HINTS[mod];
    if (!hint) {
      problems.push(`${slug}:demo 引用了未登记的内部模块 ${mod},无法给出替代说明`);
      return line;
    }
    return `// [registry 改写] 原:import ${m[1]} from "${mod}"; —— ${hint}`;
  }).join("\n");
}

function buildHeader(schema, slug) {
  return [
    "/**",
    " * ───────────────────────────────────────────────────────────────────────────────",
    ` * [shadcn registry item · 教学演示件] ${schema.nameZh} ${schema.name}`,
    " *",
    ` * 来源:uiux-atlas src/content/entries/components/${slug}/demo/Demo.tsx`,
    " *       (由 scripts/generate-registry.mjs 内联生成;源文件保持不动,重跑生成器即刷新)",
    " *",
    " * 诚实标注:这是教学演示件,不是生产组件。原 demo 依赖的 @/ 内部模块",
    " * (参数 store、类型、演示舞台、确定性 recorder、命令面板、平台能力探测器、证据镜像通道;逐条见各行注释)",
    " * 在 registry 消费端不可用,已原位改写为「[registry 改写]」注释;文件体内对应的",
    " * getEntryStore / EntrySchema / DemoStage 等引用需按各注释提示替换后,本文件才可编译运行。",
    " * 它记录的是「本站条目页如何实时驱动参数」,供阅读与改写,不可直接安装即用。",
    " *",
    " * 依赖:仅 react(+宿主的 react-dom 渲染);registry item 的 dependencies 留空,",
    " * 由消费端项目按自身版本声明 react。",
    " * ───────────────────────────────────────────────────────────────────────────────",
    " */",
    "",
  ].join("\n");
}

function buildItem(schema, slug) {
  const demoPath = `src/content/entries/components/${slug}/demo/Demo.tsx`;
  // 换行归一(V29):工作区里的 Demo.tsx 可能是 CRLF(属性文件落地之前检出的旧文件),发布件一律内联 LF
  const raw = readTextLf(join(entriesRoot, slug, "demo", "Demo.tsx"));
  const content = buildHeader(schema, slug) + rewriteAtImports(raw, slug);
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: slug,
    type: "registry:component",
    title: `${schema.nameZh} ${schema.name}`,
    description: schema.tagline.zh,
    files: [{ path: demoPath, type: "registry:component", content }],
    dependencies: [],
    registryDependencies: [],
    meta: { nameZh: schema.nameZh, star: schema.star, subgroup: schema.subgroup },
  };
}

// ── 主流程 ──
// 统一条目谓词 = schema.json + demo/Demo.tsx + zh.mdx 三件齐全(清单 mcp-registry-stale:
// 与 verify-registry.mjs / mcp/server.mjs loadEntries 同一口径,schema-only 在制骨架不入册)
const slugs = readdirSync(entriesRoot)
  .filter(
    (s) =>
      existsSync(join(entriesRoot, s, "schema.json")) &&
      existsSync(join(entriesRoot, s, "demo", "Demo.tsx")) &&
      existsSync(join(entriesRoot, s, "zh.mdx")),
  )
  .sort(); // 字典序稳定排序,输出确定性可 diff

const items = [];
for (const slug of slugs) {
  let schema;
  try {
    schema = JSON.parse(readFileSync(join(entriesRoot, slug, "schema.json"), "utf8"));
  } catch (e) {
    problems.push(`${slug}:schema.json 解析失败(${e.message})`);
    continue;
  }
  for (const [field, kind] of [
    ["name", "非空字符串"],
    ["nameZh", "非空字符串"],
    ["tagline.zh", "非空字符串"],
    ["subgroup", "非空字符串"],
  ]) {
    const v = field.split(".").reduce((o, k) => (o == null ? o : o[k]), schema);
    if (typeof v !== "string" || v === "") problems.push(`${slug}:schema.${field} 缺失或非${kind}`);
  }
  if (typeof schema.star !== "number") problems.push(`${slug}:schema.star 缺失或非数字`);
  if (problems.some((p) => p.startsWith(`${slug}:`))) continue;
  items.push(buildItem(schema, slug));
}

if (problems.length > 0 || items.length !== 75) {
  problems.push(`期望 75 个部件条目,实际取到 ${items.length} 个(与 verify-entries.mjs 的 COMPONENT_SLUGS 口径应一致)`);
  console.error(JSON.stringify({ problems }, null, 2));
  process.exit(1);
}

// registry index:JSON 数组(轻量条目:name/type/title/description/files 路径/meta,不带 content)
const index = items.map(({ files, ...rest }) => ({
  ...rest,
  files: files.map((f) => ({ path: f.path, type: f.type })),
}));

const outputs = [
  ...items.map((item) => [join(outDir, `${item.name}.json`), `${JSON.stringify(item, null, 2)}\n`]),
  [join(outDir, "index.json"), `${JSON.stringify(index, null, 2)}\n`],
];

// --check:只比对不落盘——入库的发布件与当前生成结果逐字节相同才过(比对前归一换行,lib/eol.mjs)
const same = (p, text) => {
  try {
    return readTextLf(p) === text;
  } catch {
    return false;
  }
};
if (CHECK) {
  const stale = outputs.filter(([p, text]) => !same(p, text));
  if (stale.length) {
    console.error(
      JSON.stringify(
        {
          check: "FAIL",
          stale: stale.map(([p]) => relative(root, p).split("\\").join("/")).sort(),
          hint: "demo 或 schema 改过、发布件没跟着重新生成:先跑 pnpm run generate:registry",
        },
        null,
        2,
      ),
    );
    process.exit(1);
  }
  console.log(JSON.stringify({ check: "OK", files: outputs.length }));
  process.exit(0);
}

// 清空既有 JSON 产物后全量重写(幂等可重跑;只删 *.json,不动目录本身——
// 目录被进程占用(如终端 cwd 停在其中)时也能重跑;杂项文件由 verify:registry 的目录卫生检查兜底)
mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) {
  if (f.endsWith(".json")) rmSync(join(outDir, f), { force: true });
}

for (const [p, text] of outputs) writeFileSync(p, text, "utf8");

console.log(
  JSON.stringify({
    items: items.length,
    index: index.length,
    outDir: "public/registry",
    next: "pnpm -C uiux-atlas run verify:registry",
  }),
);
