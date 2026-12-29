// Migrate every entry to the V18 interaction/capture contract shape.
// Usage: node scripts/migrate-v18-contracts.mjs [--force-derived]
//   (no flag)        fill in only what is missing (`??=`); existing contracts are kept.
//   --force-derived  additionally re-derive every contract whose provenance.source is
//                    "derived" (interaction and captureManifest), plus the `interface`
//                    fields this script derived from them. Contracts with
//                    provenance.source "authored" are never rewritten. Default is a dry run:
//                    it only reports what would change and exits 1 while anything is pending;
//                    add --write to land it.
//   captureManifest 缺失即默认(round31 清理 C3):不带 --force-derived 时不会给缺这个字段的条目补写。
//
// —— V33 守卫 ——
// 这是一次性的 V18 契约迁移脚本(当年把全部条目迁到 interaction/captureManifest 契约形状),迁移早已完成。
// 现在直接重跑,会按「只补缺失字段」的旧语义给全部 263 份 schema.json 补写
// promptTemplate.schemaVersion / interaction / interface / acceptanceEvidence——
// round31 之后数据层已不再落这些静态字段,整跑等于把刚收口的数据层整体重写一遍。
// 因此默认拒绝执行;确需重跑(如新工作树重建契约)必须显式加 --force,之后行为与加守卫前完全一致。
if (!process.argv.includes("--force")) {
  console.error("migrate-v18-contracts:这是一次性的 V18 契约迁移脚本,迁移早已完成,默认拒绝执行。");
  console.error("现在整跑会给全部 263 份 schema.json 补写缺失的契约字段(schemaVersion / interaction / interface / acceptanceEvidence),把 round31 收口后的数据层整体重写。");
  console.error("确需重跑(如新工作树重建契约)时显式加 --force 执行原逻辑;细粒度开关 --force-derived / --write 用法不变,见文件头部注释。");
  process.exit(1);
}
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compileEntryContract } from "../src/lib/interaction-contract.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const entriesRoot = join(root, "src", "content", "entries");

const authored = {
  "components/login-form-mascot": {
    version: 1,
    trigger: {
      zh: "字段焦点、提交动作与角色点击触发状态；autoDemo 默认关闭，任意输入立即停止导览。",
      en: "Field focus, submit and character click trigger states; autoDemo is off by default and any input stops the tour immediately.",
    },
    states: [
      { zh: "idle：悬停注视表单，不循环。", en: "idle: hover toward the form without looping." },
      { zh: "email-focus：栖左肩并抬翼鼓励。", en: "email-focus: perch left and lift a wing." },
      { zh: "password-focus：转身回避，不读取密码。", en: "password-focus: turn away without reading the password." },
      { zh: "submitting / error / success：敬礼、摇头歉意、抬翼愉悦，并同步可见文字。", en: "submitting / error / success: salute, apologetic shake, raised wings, each with visible text." },
    ],
    interruption: {
      zh: "Escape、pointercancel、focusout、快速重复触发与模式切换回到 idle；提交中不被角色动画中断。",
      en: "Escape, pointercancel, focusout, rapid retrigger and mode changes return to idle; character motion never interrupts submission.",
    },
    keyboard: {
      zh: "Tab 顺序为邮箱、密码、提交；焦点环独立于角色，Enter/空格可激活原生按钮。",
      en: "Tab order is email, password, submit; the focus ring is independent of the character and Enter/Space activate native buttons.",
    },
    pointerTouch: {
      zh: "点击角色最多触发一次反应；触屏通过 focus、click 与 submit 获得等价状态，无 hover-only 路径。",
      en: "Clicking the character fires at most one reaction; touch reaches equivalent states through focus, click and submit with no hover-only path.",
    },
    focus: {
      zh: "密码聚焦时角色转身；焦点返回遵循原生表单顺序，角色不可聚焦。",
      en: "The character turns away on password focus; focus return follows native form order and the character is not focusable.",
    },
    feedback: {
      zh: "所有状态由可见文字与 role=status 承担；角色 aria-hidden，不替代 label、错误或加载状态。",
      en: "Visible text and role=status carry every state; the aria-hidden character never replaces labels, errors or loading status.",
    },
    motionProfile: "expressive",
    reducedCalm: {
      zh: "reduced-motion/Calm 下不眨眼、不挥手、不弹跳，只切换静态姿态；功能完整可用。",
      en: "Reduced motion/Calm removes blinking, waving and bouncing, leaving static poses with the full task intact.",
    },
    fallback: {
      zh: "无 JS 时显示静态角色与可用表单；不支持指针时角色保持静止。",
      en: "Without JS a static character and usable form remain; without pointer support the character stays still.",
    },
    character: {
      zh: "Moth Courier：好奇、克制、认真；身份与造型原创，不使用 stock mascot。",
      en: "Moth Courier: curious, discreet and conscientious; original identity and artwork, never a stock mascot.",
    },
    provenance: { source: "authored", review: "approved" },
  },
  "motion/pointer-guide-expression": {
    version: 1,
    trigger: {
      zh: "仅 ?guide=1 显式启用；精细指针进入页面后淡入并跟随，点击触发一次确定性表情。",
      en: "Enabled only by explicit ?guide=1; a fine pointer enters, the guide fades in and follows, and each click triggers one deterministic expression.",
    },
    states: [
      { zh: "hidden：默认与禁用环境不可见。", en: "hidden: invisible by default and in disabled environments." },
      { zh: "fade-in / follow：100ms 淡入，50ms 指数跟随。", en: "fade-in / follow: 100ms fade-in with 50ms exponential follow." },
      { zh: "expression：pick → tune → pour，单次 420ms 涟漪。", en: "expression: pick → tune → pour with one 420ms ring cycle." },
      { zh: "fade-out：离开窗口后 160ms 淡出并停止 rAF。", en: "fade-out: leave the window, fade over 160ms and stop rAF." },
    ],
    interruption: {
      zh: "pointerleave、pointercancel、主题快照、后台标签与模式切换立即冻结或隐藏；不使用 preventDefault。",
      en: "pointerleave, pointercancel, theme snapshots, hidden tabs and mode changes freeze or hide immediately; preventDefault is never used.",
    },
    keyboard: {
      zh: "向导不可聚焦，键盘用户完全不依赖它；原生焦点环与文本反馈保持可见。",
      en: "The guide is not focusable and keyboard users never depend on it; native focus rings and text feedback remain visible.",
    },
    pointerTouch: {
      zh: "仅精细指针启用；粗指针禁用；pointer-events:none，不拦截点击、滚动、选择或输入。",
      en: "Fine pointers only; coarse pointers are disabled; pointer-events:none never intercepts click, scroll, selection or input.",
    },
    focus: {
      zh: "装饰层 aria-hidden、不可聚焦；不得覆盖当前焦点控件。",
      en: "The decorative layer is aria-hidden and non-focusable and never covers the focused control.",
    },
    feedback: {
      zh: "表情仅为装饰，不承担状态或指令；没有唯一信息由向导传达。",
      en: "Expressions are decoration only and carry no state or command; no unique information is conveyed by the guide.",
    },
    motionProfile: "expressive",
    reducedCalm: {
      zh: "reduced-motion/Calm、forced-colors 与录制模式关闭向导；无 JS 时完全不渲染。",
      en: "Reduced motion/Calm, forced colors and recorder mode disable the guide; without JS it does not render.",
    },
    fallback: {
      zh: "不支持 Pointer Events 时节点不显示，原生光标与全部交互保持不变。",
      en: "Without Pointer Events the node stays hidden and the native cursor plus all interactions remain unchanged.",
    },
    character: {
      zh: "editorial arrow：克制、好奇；只有 pick/tune/pour 三枚文字 token，不张嘴、不挥手、不循环。",
      en: "Editorial arrow: restrained and curious; only pick/tune/pour text tokens, with no mouth, wave or loop.",
    },
    provenance: { source: "authored", review: "approved" },
  },
};

function firstSentence(text) {
  if (typeof text !== "string") return "";
  const hit = text.match(/^.*?[。！？!?…](?:\s|$)/)?.[0];
  return (hit ?? text).trim();
}

function deriveInterface(schema, interaction) {
  const note = schema.browserSupport?.note ?? {};
  return {
    zh: `栈与依赖：${firstSentence(note.zh)} ${schema.fallback?.zh ?? ""} ${interaction.reducedCalm.zh}`.trim(),
    en: `Stack & deps: ${firstSentence(note.en)} ${schema.fallback?.en ?? ""} ${interaction.reducedCalm.en}`.trim(),
  };
}

// `interface` carries no provenance. Derived ones all start with the fixed bilingual
// prefix "栈与依赖："/"Stack & deps: " (H1 census: the 101 base-missing set exactly
// equals the template set; none of the 146 hand-written ones uses that prefix). The
// check must stay PREFIX-ONLY: upstream edits (note/fallback) make a stale derived
// interface stop matching the current-fields prefix, and --force-derived must still
// recognize and refresh it. A hand-written interface never starts with the prefix and
// is never touched.
function isTemplateInterface(schema) {
  const it = schema.promptTemplate.interface;
  return typeof it?.zh === "string" && typeof it?.en === "string"
    && it.zh.startsWith("栈与依赖：")
    && it.en.startsWith("Stack & deps: ");
}

function deriveEvidence(schema, captureManifest, id) {
  return [{
    id: "ev-v18-contract",
    checkIds: ["contract-structure", "site-mcp-parity", "capture-manifest"],
    method: "hybrid",
    target: id,
    threshold: { contractVersion: 1, captureMode: captureManifest.mode, siteMcpByteParity: true },
    artifact: `evidence/${schema.category}-contract.json`,
    environment: "build + Chromium",
    required: true,
  }];
}

const forceDerived = process.argv.includes("--force-derived");
const write = process.argv.includes("--write");
// 不带 --force-derived 时沿用原行为(只补缺失字段,直接落盘);带了就先演练,--write 才落盘。
// 2026-12-26 实测:--force-derived 会改写 30 份派生契约(+1415 / −542 行)——编译器输出与磁盘上
// 标着 derived 的契约有漂移,此前这个开关一跑就静默落盘。
const wouldWrite = !forceDerived || write;
const pending = [];
const isDerived = (contract) => contract?.provenance?.source === "derived";
const isAuthored = (contract) => contract?.provenance?.source === "authored";
let changed = 0;
let rederived = { interaction: 0, captureManifest: 0, interface: 0 };
let authoredKept = 0;
for (const category of readdirSync(entriesRoot, { withFileTypes: true })) {
  if (!category.isDirectory() || category.name.startsWith(".")) continue;
  const categoryDir = join(entriesRoot, category.name);
  for (const slug of readdirSync(categoryDir, { withFileTypes: true })) {
    if (!slug.isDirectory() || slug.name.startsWith(".")) continue;
    const schemaPath = join(categoryDir, slug.name, "schema.json");
    if (!existsSync(schemaPath)) continue;
    const id = `${category.name}/${slug.name}`;
    const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
    const before = JSON.stringify(schema);
    const compiled = compileEntryContract(schema);
    schema.promptTemplate ??= {};
    const templateInterface = isTemplateInterface(schema);
    if (forceDerived) {
      // Only derived contracts are replaced; authored ones keep their object (and bytes).
      if (isDerived(schema.promptTemplate.interaction)) {
        schema.promptTemplate.interaction = compiled.interaction;
        rederived.interaction += 1;
        if (templateInterface) {
          schema.promptTemplate.interface = deriveInterface(schema, schema.promptTemplate.interaction);
          rederived.interface += 1;
        }
      }
      if (isDerived(schema.promptTemplate.captureManifest)) {
        schema.promptTemplate.captureManifest = compiled.captureManifest;
        rederived.captureManifest += 1;
      }
    }
    if (isAuthored(schema.promptTemplate.interaction) && isAuthored(schema.promptTemplate.captureManifest)) authoredKept += 1;
    if ((schema.promptTemplate.schemaVersion ?? 0) < 2) schema.promptTemplate.schemaVersion = 2;
    schema.promptTemplate.interaction ??= authored[id] ?? compiled.interaction;
    // round31 清理 C3 之后数据层不再落 static captureManifest:逐条重复的那份由读取方回退
    // DEFAULT_CAPTURE_MANIFEST(zod 侧 .default() 回填),只有自定义的条目保留字段。缺失即默认,
    // 这里不补写;--force-derived 也只重派生磁盘上已有的那份(上面以 isDerived(现有值) 为前提)。
    // 2026-12-26 之前这里写的是 `captureManifest ??= {…}`,全量重跑会给 263 份既有 schema.json
    // 补回被清理掉的静态清单——V28 收口时踩到,263 份全部还原后改的这里。
    const manifest = schema.promptTemplate.captureManifest ?? compiled.captureManifest;
    schema.promptTemplate.interface ??= deriveInterface(schema, schema.promptTemplate.interaction);
    schema.promptTemplate.acceptanceEvidence ??= deriveEvidence(schema, manifest, id);
    if (JSON.stringify(schema) !== before) {
      if (wouldWrite) {
        writeFileSync(schemaPath, `${JSON.stringify(schema, null, 2)}\n`);
        changed += 1;
      } else {
        pending.push(id);
      }
    }
  }
}
console.log(`migrate-v18-contracts: ${changed} schemas updated (force-derived: ${forceDerived ? `on${write ? "" : " (dry run)"}, re-derived ${rederived.interaction} interactions + ${rederived.captureManifest} capture manifests + ${rederived.interface} template interfaces` : "off"}; authored contracts kept untouched: ${authoredKept})`);
if (pending.length) {
  console.log(`migrate-v18-contracts: dry run — ${pending.length} 份会被改写,未落盘;逐份看过再加 --write:`);
  for (const id of pending) console.log(`  ${id}`);
  process.exit(1);
}
