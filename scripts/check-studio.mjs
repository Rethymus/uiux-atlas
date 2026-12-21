// 白板门禁(V21;两个子门禁:静态 + 运行时;零依赖:node 内建模块 + gate-kit)。
// 用法:先 pnpm run build,再 node scripts/check-studio.mjs(已接入 check:all 链)。
//
// 静态(无浏览器,任何环境都跑):
//   模板合法(零 errors / 零 warnings / 归一后逐字节一致)、模板不用固定 id 条目做重复实例、
//   颜色守门不误伤任何 schema 颜色值且拦得住注入串、分享 / 文件编解码往返、
//   恶意分享链接的处置、节点高按舞台比例归一、双编译逐字节一致、参数命中率 100%、
//   完整模式板 Prompt 逐字包含每个节点的条目 Prompt(站点 buildPrompt 原函数)、
//   精简模式只裁验收段、布局行聚类不变量、示意图形状、条目备注与 demo 源码同步(生成物逐项比对)、
//   模板内部零互扰、命名空间与样式作用域(demo 不得用白板前缀 wb-,不得含裸元素选择器)、dist 两页与页脚入口。
// 运行时(Edge;缺失时按引擎约定 SKIP):
//   节点基准 STAGE = 条目页演示舞台实测、272 条目库、默认模板四节点全部挂载且几何 = 模板、
//   放宽容器(整板 1440×900 下 70% 可见)、默认态 6.7s 静止且无闲置导览改值、同条目两实例参数隔离、
//   键盘移动、导出 Prompt 内容、分享链接往返、自动保存持久、360 宽无横向溢出、英文页、连切模板(同 id 换条目不崩)、样式互扰提示。
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { defineGate, runGates } from "./lib/gate-kit.mjs";
import { scanBareSelectors, scanConflicts, scanDemoCss, scanFixedIds, scanGlobalFx } from "./lib/demo-css-scan.mjs";
import {
  STAGE,
  buildBoardPrompt,
  buildShareUrl,
  decodeBoardShare,
  effectiveSnapshot,
  encodeBoard,
  fromBoardFile,
  layoutTree,
  serializeBoard,
  stageNodeHeight,
  tidyBoard,
  toBoardFile,
  validateBoard,
  wireframe,
} from "../src/lib/board.mjs";
import { coerceColor } from "../src/lib/color-guard.mjs";
import { STUDIO_TEMPLATES } from "../src/data/studio-templates.mjs";
import { STUDIO_ENTRY_NOTES } from "../src/data/studio-entry-notes.mjs";

const ORIGIN = "https://atlas.example";
const entryUrlOf = (id, locale) => `${ORIGIN}/${locale === "en" ? "en/" : ""}${id}/`;

function loadSchemas(root) {
  const map = new Map();
  const entriesRoot = join(root, "src", "content", "entries");
  for (const cat of readdirSync(entriesRoot)) {
    const catDir = join(entriesRoot, cat);
    if (!statSync(catDir).isDirectory()) continue;
    for (const slug of readdirSync(catDir)) {
      const file = join(catDir, slug, "schema.json");
      if (existsSync(file)) map.set(`${cat}/${slug}`, JSON.parse(readFileSync(file, "utf8")));
    }
  }
  return map;
}

const staticGate = defineGate({
  name: "check-studio-static",
  url: import.meta.url,
  needs: {},
  async run(ctx) {
    const { check } = ctx;
    const schemas = loadSchemas(ctx.root);
    const resolve = (id) => schemas.get(id) ?? null;

    // ── 模板 ──
    const tplBad = [];
    for (const t of STUDIO_TEMPLATES) {
      const v = validateBoard(t.board, resolve);
      const same = v.board !== null && serializeBoard(v.board) === serializeBoard(t.board);
      if (v.errors.length || v.warnings.length || !same) {
        tplBad.push(`${t.id}: ${[...v.errors, ...v.warnings, same ? "" : "归一后与模板原文不一致(疑似含等于官方默认的覆盖项)"].filter(Boolean).join("; ")}`);
      }
    }
    check(
      "studio-templates-valid",
      tplBad.length === 0 && STUDIO_TEMPLATES.length >= 3,
      `${STUDIO_TEMPLATES.length} 个模板,零 errors / 零 warnings / 归一后逐字节一致${tplBad.length ? ` — ${tplBad.join(" | ")}` : ""}`,
    );
    const dupFixed = [];
    for (const t of STUDIO_TEMPLATES) {
      const count = new Map();
      for (const n of t.board.nodes) count.set(n.entry, (count.get(n.entry) ?? 0) + 1);
      for (const [entry, c] of count) if (c > 1 && entry in STUDIO_ENTRY_NOTES.sharedIds) dupFixed.push(`${t.id}:${entry}×${c}`);
    }
    check("studio-templates-no-fixed-id-dupes", dupFixed.length === 0, `模板里重复实例的条目都不在固定 id 名单${dupFixed.length ? ` — ${dupFixed.join(", ")}` : ""}`);

    // ── 颜色守门 ──
    let colorValues = 0;
    const colorRejected = [];
    for (const [id, s] of schemas) {
      for (const p of s.params) {
        if (p.type !== "color") continue;
        for (const v of [p.default, ...(p.presets ?? [])]) {
          colorValues += 1;
          if (coerceColor(v) === null) colorRejected.push(`${id}.${p.name}=${v}`);
        }
      }
      for (const preset of s.presets ?? []) {
        for (const [name, value] of Object.entries(preset.values ?? {})) {
          if (s.params.find((p) => p.name === name)?.type === "color") {
            colorValues += 1;
            if (coerceColor(value) === null) colorRejected.push(`${id}.${name}=${value}`);
          }
        }
      }
    }
    check("studio-color-guard-covers-schema", colorValues >= 100 && colorRejected.length === 0, `${colorValues} 个 schema 颜色值全部通过守门${colorRejected.length ? ` — 被误伤: ${colorRejected.join(", ")}` : ""}`);
    const hostile = ["url(https://evil.example/x)", "red; background:url(//evil)", "expression(alert(1))", "#zzzzzz", "oklch(1 1 1);color:red", "var(--x)", "", 42];
    const leaked = hostile.filter((v) => coerceColor(v) !== null);
    check("studio-color-guard-rejects-injection", leaked.length === 0, `注入 / 非法串全部返回 null${leaked.length ? ` — 漏放: ${leaked.map(String).join(", ")}` : ""}`);

    // ── 编解码 ──
    const codecBad = [];
    for (const t of STUDIO_TEMPLATES) {
      const share = buildShareUrl(`${ORIGIN}/studio/`, t.board);
      const back = decodeBoardShare(share, resolve);
      if (!back.board || serializeBoard(back.board) !== serializeBoard(t.board)) codecBad.push(`${t.id}: share`);
      const file = fromBoardFile(toBoardFile(t.board), resolve);
      if (!file.board || serializeBoard(file.board) !== serializeBoard(t.board)) codecBad.push(`${t.id}: file`);
    }
    // payload 长度 mod 3 ∈ {0,1,2} 各来一次(实测教训:末组缺位曾被当成非法字符,
    // 长度恰为 4 的倍数的板才解码成功)
    const base = { ...STUDIO_TEMPLATES[0].board, frame: { id: "phone", w: 390, h: 844 }, nodes: [{ id: "n1", entry: "components/switch", x: 24, y: 24, w: 200, h: 80 }] };
    const modSeen = new Set();
    for (let pad = 0; pad < 6; pad++) {
      const b = { ...base, name: "x".repeat(pad) };
      modSeen.add(encodeBoard(b).length % 4);
      const back = decodeBoardShare(encodeBoard(b), resolve);
      if (!back.board || back.board.nodes[0].x !== 24) codecBad.push(`pad${pad}`);
    }
    check(
      "studio-codec-roundtrip",
      codecBad.length === 0 && modSeen.size === 3,
      `模板 share / file 往返逐字节一致;payload mod 4 取到 {${[...modSeen].sort().join(",")}}${codecBad.length ? ` — 失败: ${codecBad.join(", ")}` : ""}`,
    );
    const hostileShare = decodeBoardShare(
      `https://x/#b=${encodeBoard({ v: 1, name: "h", frame: { id: "phone", w: 390, h: 844 }, bg: "url(https://evil)", nodes: [
        { id: "n1", entry: "components/switch", x: 9999, y: -5, w: 20, h: 10, params: { bogus: 1, size: "xxl", checked: "on" } },
        { id: "n1", entry: "components/nope", x: 0, y: 0, w: 100, h: 40 },
      ] })}`,
      resolve,
    );
    check(
      "studio-hostile-share-contained",
      hostileShare.board === null && hostileShare.errors.length === 1 && hostileShare.warnings.length === 4,
      `重复 id(先于条目检查触发,故 1 条 errors)→ 整板拒收;背景注入 / 越界 / 两个非法参数 → ${hostileShare.warnings.length} 条警告;合法覆盖项(checked on)保留在判读过程里`,
    );
    const fixable = decodeBoardShare(
      `https://x/#b=${encodeBoard({ v: 1, name: "f", frame: { id: "phone", w: 390, h: 844 }, bg: "url(https://evil)", nodes: [{ id: "n1", entry: "components/switch", x: 9999, y: -5, w: 20, h: 10, params: { bogus: 1, checked: "on" } }] })}`,
      resolve,
    );
    check(
      "studio-hostile-share-sanitized",
      fixable.board !== null && fixable.board.bg === "transparent" && fixable.board.nodes[0].x === 342 && fixable.board.nodes[0].w === 48 && fixable.board.nodes[0].params?.checked === "on" && !("bogus" in (fixable.board.nodes[0].params ?? {})),
      `可修复项照常出板:bg 回退 transparent、几何钳入画布(342, 48)、非法参数丢弃、合法覆盖保留;警告 ${fixable.warnings.length} 条`,
    );
    for (const junk of ["", "https://x/#b=", "https://x/#b=!!!!", "https://x/#b=" + "A".repeat(100001)]) {
      const v = decodeBoardShare(junk, resolve);
      if (v.board !== null || v.errors.length === 0) check(`studio-junk-share(${junk.length}字)`, false, "垃圾输入应返回 board=null 且带 errors");
    }
    check("studio-junk-share", true, "空 / 非 base64 / 超长 payload 一律 board=null 并带 errors(不抛错)");

    // ── 节点高按舞台比例归一:hAuto 节点的高由宽决定(外部给的 h 不采纳),hAuto:false 才按给定值 ──
    const norm = validateBoard(
      {
        v: 1,
        name: "",
        frame: { id: "free", w: 960, h: 716 },
        bg: "transparent",
        nodes: [
          { id: "n1", entry: "components/switch", x: 32, y: 650, w: 432, h: 472 },
          { id: "n2", entry: "components/switch", x: 32, y: 32, w: 432, h: 120, hAuto: false },
        ],
      },
      resolve,
    );
    const [n1, n2] = norm.board?.nodes ?? [];
    const again = norm.board ? validateBoard(norm.board, resolve) : null;
    check(
      "studio-geometry-normalized",
      !!norm.board && n1.h === stageNodeHeight({ w: 432 }) && n1.h === 318 && n1.y === 716 - 318 && n1.hAuto === true && n2.h === 120 && n2.hAuto === false && again.warnings.length === 0 && serializeBoard(again.board) === serializeBoard(norm.board),
      `hAuto 节点 432×472@y650 → 432×${n1?.h}@y${n1?.y}(= 顶条 32 + 舞台 560×430/842,贴底不越界);hAuto:false 节点保持 432×120;再校验零警告且逐字节幂等`,
    );

    // ── Prompt 编译 ──
    let buildPrompt = null;
    let importError = "";
    try {
      ({ buildPrompt } = await import(pathToFileURL(join(ctx.root, "src", "lib", "prompt.ts")).href));
    } catch (e) {
      importError = e.message;
    }
    check("studio-prompt-import", typeof buildPrompt === "function", importError ? `站点 buildPrompt( TS )需 Node 原生类型剥离: ${importError.slice(0, 120)}` : "站点 buildPrompt 已载入(逐字包含断言用原函数)");
    const promptBad = [];
    const compactBad = [];
    const nondet = [];
    for (const t of STUDIO_TEMPLATES) {
      for (const locale of ["zh", "en"]) {
        for (const mode of ["full", "compact"]) {
          const promptCtx = { locale, mode, resolveEntry: resolve, entryUrl: entryUrlOf, renderNode: buildPrompt ?? undefined, sourceUrl: `${ORIGIN}/studio/` };
          const a = buildBoardPrompt(t.board, promptCtx);
          const b = buildBoardPrompt(t.board, { ...promptCtx });
          if (a !== b) nondet.push(`${t.id}/${locale}/${mode}`);
          for (const n of t.board.nodes) {
            const schema = resolve(n.entry);
            for (const o of schema ? schema.params.filter((p) => n.params && p.name in n.params && serializeOf(p, n.params[p.name]) !== serializeOf(p, p.default)) : []) {
              const v = serializeOf(o, n.params[o.name]);
              if (!a.includes(`"${o.name}"`) || !a.includes(`"${v}"`)) promptBad.push(`${t.id}/${locale}/${mode}/${n.id}.${o.name}=${v}`);
            }
            if (!a.includes(`${n.id} · `) || !a.includes(`x ${n.x} · y ${n.y} · `)) promptBad.push(`${t.id}/${locale}/${mode}/${n.id} 位置或标题缺失`);
          }
          if (!a.includes(`${t.board.frame.w} × ${t.board.frame.h} px`)) promptBad.push(`${t.id}/${locale}/${mode} 画布尺寸缺失`);
          if (mode === "full" && buildPrompt) {
            for (const n of t.board.nodes) {
              const schema = resolve(n.entry);
              const nodePrompt = buildPrompt(schema, effectiveSnapshot(n, schema), locale, entryUrlOf(n.entry, locale));
              if (!a.includes(nodePrompt)) promptBad.push(`${t.id}/${locale}/${n.id} 条目 Prompt 未被逐字包含`);
            }
          }
          if (mode === "compact") {
            const full = buildBoardPrompt(t.board, { ...promptCtx, mode: "full" });
            if (buildPrompt && !(a.length < full.length)) compactBad.push(`${t.id}/${locale} 未变短`);
            for (const n of t.board.nodes) {
              const schema = resolve(n.entry);
              const goal = schema.promptTemplate.goal[locale];
              if (!a.includes(goal.slice(0, 30))) compactBad.push(`${t.id}/${locale}/${n.id} 目标句丢失`);
            }
            if (/^## (验收要点|Acceptance Criteria)$/m.test(a)) compactBad.push(`${t.id}/${locale} 节点验收段未裁掉`);
          }
        }
      }
    }
    check("studio-prompt-deterministic", nondet.length === 0, `模板 × zh/en × full/compact 双编译逐字节一致${nondet.length ? ` — ${nondet.join(", ")}` : ""}`);
    check("studio-prompt-param-hit", promptBad.length === 0, `每个覆盖参数的名称与序列化值、每个节点标题与位置、画布尺寸全部出现在 Prompt 里${promptBad.length ? ` — ${promptBad.slice(0, 6).join(" | ")}` : ""}`);
    check("studio-prompt-compact", compactBad.length === 0, `精简模式:比完整模式短、目标句保留、节点验收段裁掉${compactBad.length ? ` — ${compactBad.slice(0, 6).join(" | ")}` : ""}`);

    // ── 布局与示意图 ──
    const layoutBad = [];
    const frameBad = [];
    for (const t of STUDIO_TEMPLATES) {
      const { frame, rows } = layoutTree(t.board);
      const members = rows.flatMap((r) => r.members.map((n) => n.id));
      if (members.length !== t.board.nodes.length || new Set(members).size !== members.length) layoutBad.push(`${t.id}: 行聚类不是节点集的划分`);
      for (let i = 1; i < rows.length; i++) if (rows[i].y < rows[i - 1].y) layoutBad.push(`${t.id}: 行未按 y 排序`);
      for (const r of rows) if (r.kind === "row" && r.gaps.some((g) => g < 0)) layoutBad.push(`${t.id}: 横排行内出现负间距`);
      if (frame.w !== t.board.frame.w || frame.h !== t.board.frame.h) frameBad.push(`${t.id}: 画布尺寸不一致`);
      const art = wireframe(t.board);
      if (art.length < 6 || art.length > 42 || art.some((l) => l.length !== art[0].length) || art[0] !== art[art.length - 1]) frameBad.push(`${t.id}: 示意图形状异常(${art.length} 行)`);
      if (!art.some((l) => l.includes("n1"))) frameBad.push(`${t.id}: 示意图缺节点标签`);
    }
    check("studio-layout-invariants", layoutBad.length === 0, `行聚类 = 节点集划分、按 y 排序、横排行无负间距${layoutBad.length ? ` — ${layoutBad.join("; ")}` : ""}`);
    check("studio-wireframe-shape", frameBad.length === 0, `示意图等宽、首尾边框相同、6–42 行、带节点标签${frameBad.length ? ` — ${frameBad.join("; ")}` : ""}`);

    // ── 纵向整理:行距收回 16,x / 宽 / z 序不动,幂等 ──
    const tidyBad = [];
    for (const t of STUDIO_TEMPLATES) {
      const messy = { ...t.board, nodes: t.board.nodes.map((n, i) => ({ ...n, y: n.y + i * 37 })) };
      const tidied = tidyBoard(messy);
      if (tidied.nodes.some((n, i) => n.id !== messy.nodes[i].id || n.x !== messy.nodes[i].x || n.w !== messy.nodes[i].w)) tidyBad.push(`${t.id}: 改动了 x / 宽 / z 序`);
      const rows = layoutTree(tidied).rows;
      const realGaps = rows.slice(1).map((r, i) => r.y - (rows[i].y + rows[i].h));
      if (realGaps.some((g) => g !== 16)) tidyBad.push(`${t.id}: 整理后行距 ${realGaps.join("/")}`);
      if (serializeBoard(tidyBoard(tidied)) !== serializeBoard(tidied)) tidyBad.push(`${t.id}: 不幂等`);
    }
    check("studio-tidy-spacing", tidyBad.length === 0, `各行等距 16、x / 宽 / z 序不动、幂等${tidyBad.length ? ` — ${tidyBad.join("; ")}` : ""}`);

    // ── 条目备注与 demo 源码同步(口径单一源 = scripts/lib/demo-css-scan.mjs)──
    //   备注文件是生成物(node scripts/gen-studio-entry-notes.mjs):改了 demo 没重新生成 → 这里红。
    const entriesRoot = join(ctx.root, "src", "content", "entries");
    const scan = { globalFx: [], sharedIds: {} };
    const demos = new Map();
    const demoSources = [];
    for (const [id] of schemas) {
      const dir = join(entriesRoot, id, "demo");
      if (!existsSync(dir)) continue;
      const main = join(dir, "Demo.tsx");
      if (existsSync(main)) {
        const src = readFileSync(main, "utf8");
        if (scanGlobalFx(src)) scan.globalFx.push(id);
        const n = scanFixedIds(src);
        if (n) scan.sharedIds[id] = n;
        demos.set(id, scanDemoCss(src));
      }
      for (const f of readdirSync(dir)) if (/\.(tsx?|css)$/.test(f)) demoSources.push([`${id}/demo/${f}`, readFileSync(join(dir, f), "utf8")]);
    }
    scan.globalFx.sort();
    scan.conflicts = scanConflicts(demos);
    const sortNotes = (n) => ({
      globalFx: [...n.globalFx].sort(),
      sharedIds: Object.fromEntries(Object.entries(n.sharedIds).sort(([a], [b]) => a.localeCompare(b))),
      conflicts: [...n.conflicts].sort(),
    });
    const notesSorted = sortNotes(STUDIO_ENTRY_NOTES);
    const scanSorted = sortNotes(scan);
    const inSync = JSON.stringify(notesSorted) === JSON.stringify(scanSorted);
    const conflictPairs = new Set(scan.conflicts.map((c) => c.split("|").slice(0, 2).join("|")));
    check(
      "studio-entry-notes-sync",
      inSync,
      `固定 id ${Object.keys(scan.sharedIds).length} 条 / 改全局 ${scan.globalFx.length} 条 / 两两互扰 ${scan.conflicts.length} 条(${conflictPairs.size} 对条目)与 demo 源码扫描一致${inSync ? "" : " — 改了 demo 请跑 node scripts/gen-studio-entry-notes.mjs"}`,
    );

    // ── 模板内部零互扰:出厂起点不踩任何一对 ──
    const tplDirty = [];
    for (const t of STUDIO_TEMPLATES) {
      const on = new Set(t.board.nodes.map((n) => n.entry));
      for (const c of STUDIO_ENTRY_NOTES.conflicts) {
        const [a, b, what] = c.split("|");
        if (on.has(a) && on.has(b)) tplDirty.push(`${t.id}: ${a} ⇄ ${b}(${what})`);
      }
    }
    check("studio-templates-no-conflicts", tplDirty.length === 0, `模板里的条目两两不在互扰名单上${tplDirty.length ? ` — ${tplDirty.slice(0, 4).join(" | ")}` : ""}`);

    // ── 命名空间与样式作用域(多个 demo 同屏的前提)──
    //   实测教训:白板首版前缀 st- 与 6 个 demo 自己的 st- 类名撞车(semantic-token-layers /
    //   status-color-system / stepper / stat / position-sticky / stagger-orchestration)。demo 的 <style>
    //   是全局的:dataviz/stat 的 .st-field{min-height:360px;flex-direction:column} 把白板右栏的
    //   .st-field 压成高块——只有把它拖上板才复现。白板前缀改为 wb-;这里钉两条:
    //   ① 任何 demo 源码不得出现 wb- 类名 / data-wb- 属性;② demo 样式不得含裸元素选择器
    //   (label{…} / input{…} / *{…}),必须挂自己的类名或 html[data-…] 这类属性限定。
    const nsHits = demoSources.filter(([, src]) => /\bwb-|data-wb-/.test(src)).map(([tag]) => tag);
    const bareHits = [];
    for (const [tag, src] of demoSources) for (const sel of scanBareSelectors(src)) bareHits.push(`${tag}: ${sel.slice(0, 40)}`);
    check("studio-namespace-clean", nsHits.length === 0, `${demoSources.length} 个 demo 源文件里没有任何 wb- 类名 / data-wb- 属性${nsHits.length ? ` — 撞车: ${nsHits.slice(0, 6).join(", ")}` : ""}`);
    check("studio-demo-style-scope", bareHits.length === 0, `demo 样式不含裸元素选择器(label{} / input{} / *{} 一律挂类名)${bareHits.length ? ` — ${bareHits.slice(0, 6).join(" | ")}` : ""}`);

    // ── dist(存在才查;构建后由运行时子门禁兜底)──
    const dist = join(ctx.root, "dist");
    if (existsSync(join(dist, "studio", "index.html"))) {
      const zh = readFileSync(join(dist, "studio", "index.html"), "utf8");
      const en = readFileSync(join(dist, "en", "studio", "index.html"), "utf8");
      const home = readFileSync(join(dist, "index.html"), "utf8");
      const base = zh.match(/href="(\/uiux-atlas\/|\/)studio\/"/)?.[1] ?? "/uiux-atlas/";
      check(
        "studio-dist-pages",
        zh.includes("<h1") && en.includes("<h1") && /astro-island[^>]*client="only"/.test(zh) && /astro-island[^>]*client="only"/.test(en),
        "/studio/ 与 /en/studio/ 产出,含 h1 与 client:only 岛屿",
      );
      check("studio-footer-link", home.includes(`data-nav-studio`) && home.includes(`href="${base}studio/"`), `首页页脚含白板入口(href="${base}studio/")`);
    }
  },
});

function serializeOf(p, v) {
  switch (p.type) {
    case "dimension":
      return `${v}${p.unit}`;
    case "number":
      return p.unit ? `${v}${p.unit}` : String(v);
    case "cubicBezier":
      return `cubic-bezier(${v.join(", ")})`;
    case "shadow":
      return v.map((l) => `${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${l.color}`).join(", ");
    default:
      return String(v);
  }
}

const runtimeGate = defineGate({
  name: "check-studio-runtime",
  url: import.meta.url,
  needs: { dist: true, server: true, edge: true },
  skipWithoutBrowser: true,
  async run(ctx) {
    const { check, origin, base, sleep } = ctx;
    const schemas = loadSchemas(ctx.root);
    const page = await ctx.browser.newPage();
    const errors = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 160));
    });
    page.on("pageerror", (e) => errors.push(`PAGEERROR ${String(e).slice(0, 160)}`));
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

    const ready = () => page.waitForSelector('.wb-app[data-wb-ready="true"]', { timeout: 30000 });
    const nodes = () =>
      page.evaluate(() =>
        [...document.querySelectorAll(".wb-node")].map((n) => ({
          id: n.dataset.nodeId,
          entry: n.querySelector(".wb-node-bar .wb-node-name")?.textContent ?? "",
          x: Number(n.dataset.x),
          y: Number(n.dataset.y),
          w: Number(n.dataset.w),
          h: Number(n.dataset.h),
          stage: !!n.querySelector(".demo-stage"),
        })),
      );
    const stageVars = (cssVar) =>
      page.evaluate(
        (v) =>
          [...document.querySelectorAll(".wb-node")].map((n) => ({
            id: n.dataset.nodeId,
            v: n.querySelector(".demo-stage")?.style.getPropertyValue(v) ?? null,
          })),
        cssVar,
      );
    const addEntry = async (entryId) => {
      await page.evaluate((id) => {
        const input = document.getElementById("wb-palette-search");
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        setter.call(input, id);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }, entryId);
      await page.waitForSelector(`.wb-palette-item[data-entry="${entryId}"]`, { timeout: 8000 });
      await page.click(`.wb-palette-item[data-entry="${entryId}"]`);
    };

    // ── ⓪ 节点基准 = 条目页演示舞台实测(节点是它的等比缩略;条目页舞台一改,这里先红)──
    await page.goto(`${origin}${base}components/switch/`, { waitUntil: "load", timeout: 60000 });
    await page.waitForSelector(".demo-stage-wrap .demo-stage", { timeout: 30000 });
    const stage = await page.evaluate(() => {
      const r = document.querySelector(".demo-stage-wrap .demo-stage").getBoundingClientRect();
      return [Math.round(r.width), Math.round(r.height)];
    });
    const wideOnEntry = await page.evaluate(() => document.documentElement.classList.contains("shell-wide"));
    check(
      "studio-stage-matches-entry-page",
      stage[0] === STAGE.w && stage[1] === STAGE.h && !wideOnEntry,
      `条目页演示舞台实测 ${stage[0]}×${stage[1]}(1440×900 视口)= 节点基准 STAGE ${STAGE.w}×${STAGE.h};放宽容器只给白板页(条目页 shell-wide = ${wideOnEntry})`,
    );

    // ── ① 首屏:默认模板 ──
    await page.goto(`${origin}${base}studio/`, { waitUntil: "load", timeout: 60000 });
    await ready();
    await page.waitForSelector(".wb-palette-item", { timeout: 30000 });
    await sleep(1500);
    const first = await nodes();
    const tplNodes = STUDIO_TEMPLATES[0].board.nodes;
    const sameGeometry = first.length === tplNodes.length && first.every((n, i) => n.id === tplNodes[i].id && n.x === tplNodes[i].x && n.y === tplNodes[i].y && n.w === tplNodes[i].w && n.h === tplNodes[i].h);
    check(
      "studio-default-template",
      sameGeometry && first.every((n) => n.stage),
      `默认板 = 首个模板 ${tplNodes.length} 节点,全部挂载 demo 舞台,几何逐项 = 模板(432×318,不靠实测回填)${sameGeometry ? "" : ` — 实际 ${first.map((n) => `${n.id}@${n.x},${n.y} ${n.w}×${n.h}`).join(" ")}`}`,
    );
    // 放宽容器的收益落在画布缩放上:1280 封顶时中栏 ~620px → 整板 60%;1760 → 1440×900 下 70%
    const fit = await page.evaluate(() => ({ wide: document.documentElement.classList.contains("shell-wide"), zoom: document.querySelector("[data-wb-zoom]")?.textContent ?? "" }));
    check("studio-wide-shell", fit.wide && fit.zoom === "70%", `白板页 html.shell-wide,1440×900 下「适应画布」= ${fit.zoom}(整板可见;1280 封顶时只有 60%)`);
    const paletteCount = await page.evaluate(() => document.querySelectorAll(".wb-palette-item").length);
    check("studio-palette-count", paletteCount === schemas.size, `条目库空查询直出 ${paletteCount} 条(= 条目总数 ${schemas.size})`);
    // V22 条目库缩略图:每行一张条目参考图的缩略版(懒加载、装饰性 alt 空);首行在近视口内,须已加载出像素
    const thumbs = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll(".wb-palette-item .wb-thumb")];
      const head = imgs[0];
      return {
        count: imgs.length,
        lazy: imgs.every((i) => i.loading === "lazy" && i.alt === "" && i.getAttribute("aria-hidden") === "true"),
        srcOk: imgs.every((i) => /\/references\/[a-z]+\/[a-z0-9-]+\.thumb\.webp$/.test(i.getAttribute("src") ?? "")),
        headLoaded: head ? head.complete && head.naturalWidth > 0 : false,
        headBox: head ? `${head.naturalWidth}x${head.naturalHeight}` : "",
      };
    });
    check(
      "studio-palette-thumbs",
      thumbs.count === schemas.size && thumbs.lazy && thumbs.srcOk && thumbs.headLoaded,
      `${thumbs.count} 行各带一张参考图缩略图(懒加载 · alt 空 · aria-hidden);首行已加载 ${thumbs.headBox}`,
    );

    // ── ② 默认态静止 + 闲置导览不改值(6.7s 窗口;TOUR_IDLE_MS = 4s)──
    const canvas = await page.$(".wb-canvas-viewport");
    const shotA = await canvas.screenshot({ optimizeForSpeed: true });
    await sleep(5200);
    const shotB = await canvas.screenshot({ optimizeForSpeed: true });
    const later = await nodes();
    const tourActive = await page.evaluate(() => document.querySelectorAll('[data-tour-active="true"]').length);
    check(
      "studio-default-still",
      shotA.equals(shotB) && JSON.stringify(later) === JSON.stringify(first) && tourActive === 0,
      `默认态 6.7s 两帧逐字节一致(${shotA.length} B);节点几何不变;闲置导览未启动(data-tour-active 元素 ${tourActive} 个)` +
        (shotA.equals(shotB) && JSON.stringify(later) === JSON.stringify(first) && tourActive === 0
          ? ""
          : ` — 帧一致 ${shotA.equals(shotB)}(B ${shotB.length} B);几何一致 ${JSON.stringify(later) === JSON.stringify(first)}${JSON.stringify(later) === JSON.stringify(first) ? "" : `:${first.map((n) => `${n.id}:${n.x},${n.y} ${n.w}×${n.h}${n.stage ? "" : " 无舞台"}`).join(" ")} → ${later.map((n) => `${n.id}:${n.x},${n.y} ${n.w}×${n.h}${n.stage ? "" : " 无舞台"}`).join(" ")}`};导览 ${tourActive}`),
    );

    // ── ③ 同条目两实例参数隔离 ──
    const probe = "components/slider-fill";
    const probeSchema = schemas.get(probe);
    const trackParam = probeSchema.params.find((p) => p.cssVar === "--sf-track");
    await addEntry(probe);
    await addEntry(probe);
    await page.waitForFunction(
      (n) => document.querySelectorAll(".wb-node .demo-stage").length === n,
      { timeout: 20000 },
      tplNodes.length + 2,
    );
    await sleep(400);
    const before = await stageVars("--sf-track");
    const probeNodes = before.filter((n) => n.v !== null).slice(-2);
    const [a, b] = probeNodes;
    // 用焦点选中而不是点击:两个新节点可能上下相邻甚至重叠,点击会落到上层那个
    await page.focus(`.wb-node[data-node-id="${a.id}"] .wb-node-bar`);
    await page.waitForFunction(
      (id) => document.querySelector(`.wb-node[data-node-id="${id}"] .wb-node-bar`)?.getAttribute("aria-current") === "true",
      { timeout: 8000 },
      a.id,
    );
    await page.waitForSelector(".wb-inspector input[type=range]", { timeout: 8000 });
    const expectedValue = Math.min(trackParam.max, trackParam.default + 2 * trackParam.step);
    await page.evaluate(
      ({ value }) => {
        const el = document.querySelectorAll(".wb-inspector input[type=range]")[0];
        el.focus();
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(value));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      },
      { value: expectedValue },
    );
    await sleep(250);
    const after = await stageVars("--sf-track");
    const aAfter = after.find((n) => n.id === a.id)?.v;
    const bAfter = after.find((n) => n.id === b.id)?.v;
    check(
      "studio-instance-isolation",
      aAfter === `${expectedValue}${trackParam.unit}` && bAfter === b.v && b.v === `${trackParam.default}${trackParam.unit}`,
      `节点 ${a.id} 的 ${trackParam.name} 调到 ${expectedValue}${trackParam.unit}(舞台变量 ${aAfter});节点 ${b.id} 仍是 ${bAfter}`,
    );

    // ── ④ 键盘移动(新节点从级联落点起步,离顶边 ≥ 10px,向上移得动)──
    const preMove = (await nodes()).find((n) => n.id === a.id);
    await page.focus(`.wb-node[data-node-id="${a.id}"] .wb-node-bar`);
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
    await page.keyboard.down("Shift");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.up("Shift");
    await sleep(120);
    const postMove = (await nodes()).find((n) => n.id === a.id);
    check(
      "studio-keyboard-move",
      postMove.x === preMove.x + 3 && postMove.y === preMove.y - 10,
      `方向键 → ×3:x ${preMove.x}→${postMove.x};Shift+↑:y ${preMove.y}→${postMove.y}`,
    );

    // ── ⑤ 导出 Prompt ──
    await page.click('[data-act="export"]');
    await page.waitForSelector(".wb-export-pre", { timeout: 20000 });
    await sleep(300);
    const pre = await page.evaluate(() => document.querySelector(".wb-export-pre")?.textContent ?? "");
    const all = await nodes();
    check(
      "studio-export-prompt",
      all.every((n) => pre.includes(`${n.id} · `)) && pre.includes("画布 Canvas: free · 960 × 716 px") && pre.includes("同一组件在本板出现 2 次") && pre.includes(`"name": "${trackParam.name}"`) && pre.includes(`"value": "${expectedValue}${trackParam.unit}"`),
      `导出含全部 ${all.length} 个节点小节、画布行、多实例提示与调过的参数值(${trackParam.name} = ${expectedValue}${trackParam.unit});长 ${pre.length} 字符`,
    );

    // ── ⑥ 分享链接往返 ──
    await page.click('[data-act="share"]');
    await page.waitForSelector("[data-wb-share]", { timeout: 8000 });
    await sleep(200);
    const shareUrl = await page.evaluate(() => document.querySelector("[data-wb-share]")?.value ?? "");
    await page.goto(shareUrl, { waitUntil: "load" });
    await page.reload({ waitUntil: "load" });
    await ready();
    await sleep(900);
    const viaShare = await nodes();
    const hashAfter = await page.evaluate(() => location.hash);
    check(
      "studio-share-roundtrip",
      shareUrl.includes("#b=") && viaShare.length === all.length && viaShare.every((n, i) => n.id === all[i].id && n.entry === all[i].entry && n.stage) && hashAfter === "",
      `分享链接 ${shareUrl.length} 字符;打开后 ${viaShare.length} 个节点与原板逐个一致(id / 条目 / 舞台),加载后 hash 已清`,
    );

    // ── ⑦ 自动保存持久 ──
    await page.reload({ waitUntil: "load" });
    await ready();
    await sleep(900);
    const persisted = await nodes();
    check("studio-autosave-persist", persisted.length === all.length && persisted.every((n, i) => n.id === all[i].id), `刷新后仍是 ${persisted.length} 个节点(本浏览器自动保存)`);

    // ── ⑧ 360 宽无横向溢出 ──
    await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 1 });
    await sleep(600);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check("studio-no-overflow-360", overflow <= 1, `360 宽文档宽 − 视口宽 = ${overflow}px`);

    // ── ⑨ 英文页 ──
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(`${origin}${base}en/studio/`, { waitUntil: "load", timeout: 60000 });
    await ready();
    await sleep(900);
    const en = await page.evaluate(() => ({
      h1: document.querySelector("h1")?.textContent?.trim() ?? "",
      exportLabel: document.querySelector('[data-act="export"]')?.textContent?.trim() ?? "",
      lang: document.documentElement.lang,
    }));
    check("studio-en-page", en.lang === "en" && en.h1 === "Studio" && en.exportLabel === "Replication prompt", `en 页 lang=${en.lang},h1=${en.h1},导出钮=${en.exportLabel}`);

    // ── ⑩ 同 id 换条目(套模板复用 n1…n4):岛屿不崩,每个节点挂的是新条目 ──
    //    实测教训:节点的 schema 加载态落后一帧,把上一个条目的 schema 递给新 demo,
    //    参数表按错的 schema 建表 → Unknown param → 整个岛屿卸载成白页。首版门禁没覆盖这条路径。
    const switchBad = [];
    for (const id of ["metric-grid", "ai-answer", "glass-login"]) {
      const want = STUDIO_TEMPLATES.find((x) => x.id === id).board.nodes;
      const wantNames = want.map((n) => schemas.get(n.entry)?.name);
      await page.select('[data-act="template"]', id);
      await page
        .waitForFunction(
          (names) => {
            const got = [...document.querySelectorAll(".wb-node")].map((n) => [n.querySelector(".wb-node-name")?.textContent ?? "", !!n.querySelector(".demo-stage")]);
            return got.length === names.length && got.every((g, i) => g[0] === names[i] && g[1]);
          },
          { timeout: 20000 },
          wantNames,
        )
        .catch(() => {});
      const now = await nodes();
      const alive = await page.evaluate(() => !!document.querySelector(".wb-app"));
      if (!alive) switchBad.push(`${id}: 岛屿已卸载`);
      else if (now.length !== want.length || now.some((n, i) => n.id !== want[i].id || n.entry !== wantNames[i] || !n.stage)) {
        switchBad.push(`${id}: ${now.map((n) => `${n.id}=${n.entry}${n.stage ? "" : "(无舞台)"}`).join(",")}`);
      }
      // 指标网格含 dataviz/stat:它的 demo 自带 .st-field 等类名。白板前缀曾同为 st-,右栏字段被
      // demo 的 .st-field{min-height:360px;flex-direction:column} 压成高块——这里盯住右栏字段没被改写
      const field = await page.evaluate(() => {
        const el = document.querySelector(".wb-inspector .wb-field");
        return el ? [getComputedStyle(el).flexDirection, Math.round(el.getBoundingClientRect().height)] : null;
      });
      if (!field || field[0] !== "row" || field[1] > 44) switchBad.push(`${id}: 右栏字段被改写(${field ? field.join(" / ") : "缺失"})`);
    }
    check(
      "studio-template-switch",
      switchBad.length === 0 && errors.length === 0,
      `连切三个模板(节点 id 复用、条目全换):岛屿存活,每个节点挂的都是新条目,右栏字段未被 demo 样式改写${switchBad.length ? ` — ${switchBad.join(" | ")}` : ""}${errors.length ? ` — 控制台 ${errors.slice(0, 2).join(" | ")}` : ""}`,
    );

    // ── ⑪ 样式互扰提示:上一步停在默认板(含 styles/glassmorphism),再加 materials/gel-material——
    //    两者都定义了 .gm-card / .gm-scene 且规则体不同(生成文件里恰 2 条)。名单只在板上真出现时提示 ──
    const noteBefore = await page.evaluate(() => document.querySelectorAll("[data-wb-conflicts]").length);
    await addEntry("materials/gel-material");
    await page.waitForFunction(() => document.querySelectorAll(".wb-node .demo-stage").length === 5, { timeout: 20000 });
    await sleep(300);
    const note = await page.evaluate(() => {
      const el = document.querySelector("[data-wb-conflicts]");
      return el ? [Number(el.dataset.wbConflicts), el.textContent ?? ""] : null;
    });
    check(
      "studio-conflict-notice",
      noteBefore === 0 && !!note && note[0] === 2 && /gm-card/.test(note[1]) && /gm-scene/.test(note[1]) && /prompt/i.test(note[1]),
      `默认板无提示;加入 gel-material 后出现 ${note ? note[0] : 0} 处互扰提示(.gm-card / .gm-scene)并说明导出的 Prompt 不受影响`,
    );

    check("studio-console-clean", errors.length === 0, `全程控制台错误 ${errors.length} 条${errors.length ? ` — ${errors.slice(0, 4).join(" | ")}` : ""}`);
    await page.close().catch(() => {});
    return { ok: ctx.failures.length === 0 };
  },
});

process.exit(await runGates([staticGate, runtimeGate]));
