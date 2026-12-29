// demo 源码扫描(白板条目备注生成器与白板门禁共用的一份口径;零依赖,裸 Node 可跑)。
//
// 回答三个问题:哪些 demo 会改文档级状态、哪些 demo 写死了 DOM id、哪些 demo 两两同屏时
// 样式会互相覆盖。前两个是既有备注(sharedIds / globalFx);第三个来自 V21 实测:
// 272 个 demo 共 3021 个类名,131 个被 ≥2 个 demo 共用,其中规则体不同的落到 165 条类名互扰,
// 外加 7 个被不同内容重复定义的 @keyframes 名——合计 172 条,涉及 107 对条目(全对 36,856 的 0.29%)、
// 117 个 demo。
//
// 样式载体只认一类:JSX <style>{…}</style> 注入本文档的模板串。实测 272 个 demo 里 271 个可读
// (270 个是 <style>{css}</style>;另 3 个内联模板串或拼两个变量);theme-turbulence-edge 用函数返回
// CSS,读不到,不计入也不猜。这层是启发式:能抓住「复制粘贴的前缀类名」与「dot / is-on
// 这类通用名」,不保证等价于浏览器级联。

/** 改文档级状态的模式(documentElement / body / View Transition) */
export const FX_PATTERNS = [/documentElement\.(style|setAttribute|classList|dataset|toggleAttribute)/, /document\.body\./, /startViewTransition\(/, /view-transition-name/];

/** 写死 DOM id 的模式(id="…") */
const ID_PATTERN = /\bid="[a-zA-Z][a-zA-Z0-9_-]*"/g;

/** 赋值给变量的模板串:变量名 → 内容(锚在「= `」上,注释里的孤立反引号不参与配对) */
const ASSIGN = /(?:const|let|var)\s+([$\w]+)\s*=\s*`((?:[^`\\]|\\.)*)`/g;
/** V33 起的另一类载体:文案跟随页面语言后,CSS 里的伪元素 content 要经 t() 拼进去,模板串挪进了工厂函数
 *  `const makeCss = (t: DemoT) => \`…\``;组件里 `const css = makeCss(t)` 再注入 <style>。两步都能读到才算 */
const FUNC_ASSIGN = /(?:const|let|var)\s+([$\w]+)\s*=\s*(?:\([^)]*\)|[$a-z_]\w*)\s*=>\s*`((?:[^`\\]|\\.)*)`/g;
const ALIAS_CALL = /(?:const|let|var)\s+([$\w]+)\s*=\s*([$\w]+)\s*\(/g;
/** JSX 里的 <style>{表达式}</style>:实测 270/272 个 demo 是 <style>{css}</style>,另有 3 个是内联模板串或拼两个变量 */
const STYLE_TAG = /<style[^>]*>\s*\{([\s\S]*?)\}\s*<\/style>/g;

/**
 * 真的注入本文档的样式块。只认 <style>{…}</style> 引用到的东西——赋了模板串却写进别的文档的
 * (picture-in-picture 的 REAL_CSS 写进真正画中画窗口)不算,否则 body{} / button{} 会被误判成泄漏,
 * 它的类名也会制造假互扰。读不到的(theme-turbulence-edge 用函数返回 CSS)不计入,不猜。
 */
function injectedStyleChunks(src) {
  const assigns = new Map();
  for (const m of src.matchAll(ASSIGN)) assigns.set(m[1], m[2]);
  const funcTemplates = new Map();
  for (const m of src.matchAll(FUNC_ASSIGN)) funcTemplates.set(m[1], m[2]);
  const aliases = new Map();
  for (const m of src.matchAll(ALIAS_CALL)) if (funcTemplates.has(m[2])) aliases.set(m[1], m[2]);
  const out = [];
  for (const tag of src.matchAll(STYLE_TAG)) {
    for (const name of tag[1].match(/[$a-z_][\w$]*/gi) ?? []) {
      if (assigns.has(name)) out.push(assigns.get(name));
      else if (aliases.has(name)) out.push(funcTemplates.get(aliases.get(name)));
    }
    for (const t of tag[1].matchAll(/`((?:[^`\\]|\\.)*)`/g)) out.push(t[1]);
  }
  return out.map((c) => c.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\$\{[^}]*\}/g, ""));
}

/** 声明块:至少一条「属性: 值」 */
const DECL_BLOCK = /:\s*[^:{}]*;?$/;
/** 裸元素 / 全局选择器:label、input、*、html、body、:root(没有类名或属性限定) */
const BARE = /^(\*|html|body|:root|[a-z][a-z0-9-]*)$/;

const norm = (s) => s.replace(/\s+/g, " ").trim();

/** demo 是否有改文档级的副作用 */
export function scanGlobalFx(src) {
  return FX_PATTERNS.some((re) => re.test(src));
}

/** demo 源码里写死的 DOM id 个数 */
export function scanFixedIds(src) {
  return (src.match(ID_PATTERN) ?? []).length;
}

/**
 * 解析 demo 的样式:顶层规则与 @media 内层规则 → rules(媒体条件不参与比较);
 * @keyframes → keyframes(名字 + 归一化后的整段内容)。
 */
export function scanDemoCss(src) {
  const rules = [];
  const keyframes = [];
  const chunks = injectedStyleChunks(src);
  for (const css of chunks) {
    const stack = [];
    let buf = "";
    for (const ch of css) {
      if (ch === "{") {
        stack.push({ sel: norm(buf), body: "" });
        buf = "";
      } else if (ch === "}") {
        const top = stack.pop();
        buf = "";
        if (!top) continue;
        const parent = stack[stack.length - 1];
        // 内层块连同内容并回外层:@keyframes 的 from/to、@media 里的规则,都进外层的 body
        if (parent) parent.body += `${top.sel} { ${norm(top.body)} }`;
        if (stack.length === 0 && top.sel.startsWith("@keyframes")) {
          keyframes.push([top.sel.replace(/^@keyframes\s+/, "").split(/\s+/)[0], norm(top.body)]);
        } else if (!top.sel.startsWith("@") && (stack.length === 0 || (parent && parent.sel.startsWith("@media"))) && DECL_BLOCK.test(norm(top.body))) {
          rules.push([top.sel, norm(top.body)]);
        }
      } else if (stack.length) stack[stack.length - 1].body += ch;
      else buf += ch;
    }
  }
  return { rules, keyframes };
}

/** 样式里没挂类名 / 属性限定的选择器(label{…} / input{…} / *{…}):同屏时会改到别的 demo 与白板 UI */
export function scanBareSelectors(src) {
  const bare = [];
  for (const [sel] of scanDemoCss(src).rules) {
    for (const one of sel.split(",")) {
      const first = (one.trim().split(/[\s>+~]+/)[0] ?? "").split(/::?[a-z-]+/)[0];
      if (BARE.test(first) && !one.includes("[")) bare.push(one.trim());
    }
  }
  return bare;
}

/**
 * 两两同屏会互相覆盖的点。demos:Map<entryId, { rules, keyframes }>。
 * 返回 "a|b|what" 列表(a、b 字典序且 a < b;what = 类名,或 "@" + @keyframes 名),已排序去重。
 * 同名类只在「规则体不同」时才算:规则逐字相同的共用名(复制粘贴的同族 demo)互扰不了。
 */
export function scanConflicts(demos) {
  const out = new Set();
  const byName = new Map();
  for (const [id, { rules, keyframes }] of demos) {
    const classes = new Set();
    for (const [sel] of rules) for (const m of sel.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) classes.add(m[1]);
    for (const c of classes) {
      if (!byName.has(c)) byName.set(c, new Map());
      const re = new RegExp(`\\.${c}(?![\\w-])`);
      byName.get(c).set(id, rules.filter(([sel]) => re.test(sel)).map(([s, b]) => `${s}{${b}}`).sort().join("||"));
    }
    for (const [name, body] of keyframes) {
      if (!byName.has(`@${name}`)) byName.set(`@${name}`, new Map());
      byName.get(`@${name}`).set(id, body);
    }
  }
  for (const [name, sig] of byName) {
    if (sig.size < 2 || name === "demo-stage") continue;
    const ids = [...sig.keys()].sort();
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) if (sig.get(ids[i]) !== sig.get(ids[j])) out.add(`${ids[i]}|${ids[j]}|${name}`);
    }
  }
  return [...out].sort();
}
