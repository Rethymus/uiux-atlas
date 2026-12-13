// 类别 9/22:ts1117 重复键 —— 重点性质④(解析鲁棒性族)。
// 分类记载:仓库内无落档(会话经验类)。对象字面量重复键触发 TS1117,astro check 报错
// (check:all 链第一道,package.json check:all);JSON 数据侧重复键则 JSON.parse 静默后者覆盖。
// 性质:
//   A(fuzz,红/绿):TS 对象字面量重复键检测器(用仓库 devDependency typescript 的
//     AST 镜像 TS1117 语义)对任意「键集 + 注入重复」输入必命中;键唯一时零误报。
//   B(fuzz,文档化缺口陷阱):含重复键的 JSON,JSON.parse 静默取后者(首值丢失=
//     「未覆盖字段静默丢失」缺口逐例锁定);同输入的前置 token 扫描检测器必命中。
//   C(确定,红):TS1117 形态逐字复现({name:"a",name:"b"});JSON {"a":1,"a":2} parse 取 2。
import * as ts from "typescript";
import * as fc from "fast-check";
import { runSuite, assertTrue, assertEq } from "./lib/harness.mjs";

/** TS 对象字面量重复属性检测(AST;镜像 tsc TS1117 判定面) */
function tsDuplicateKeys(source) {
  const sf = ts.createSourceFile("fuzz.ts", source, ts.ScriptTarget.Latest, true);
  const found = [];
  const visit = (node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const seen = new Set();
      for (const prop of node.properties) {
        const nameNode = prop.name;
        const key = nameNode && (ts.isIdentifier(nameNode) || ts.isStringLiteral(nameNode) || ts.isNumericLiteral(nameNode)) ? nameNode.text : null;
        if (key !== null) {
          if (seen.has(key)) found.push(key);
          seen.add(key);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}

/** JSON 重复键前置检测(token 扫描;JSON.parse 自身不报) */
function jsonDuplicateKeys(raw) {
  const found = [];
  const stack = [{ keys: new Set() }]; // 每层对象一个键集
  const readString = (idx) => {
    let j = idx + 1;
    let s = "";
    let esc = false;
    while (j < raw.length) {
      const ch = raw[j];
      if (esc) { s += ch; esc = false; }
      else if (ch === "\\") esc = true;
      else if (ch === '"') return { value: s, next: j + 1 };
      else s += ch;
      j += 1;
    }
    return { value: s, next: j };
  };
  let i = 0;
  while (i < raw.length) {
    const ch = raw[i];
    if (ch === '"') {
      const { value, next } = readString(i);
      let k = next;
      while (k < raw.length && /\s/.test(raw[k])) k += 1;
      if (raw[k] === ":") {
        // 后跟冒号 → 该字符串是当前层对象的键(值字符串后跟 , 或 },不会误判)
        const top = stack[stack.length - 1];
        if (top.keys.has(value)) found.push({ key: value, depth: stack.length });
        top.keys.add(value);
      }
      i = next;
      continue;
    }
    if (ch === "{") stack.push({ keys: new Set() });
    if (ch === "}") stack.pop();
    i += 1;
  }
  return found;
}

const KEY_ARBS = fc.constantFrom("name", "value", "unit", "min", "max", "default", "cssVar", "system");
/** 生成对象字面量源码(键集唯一)+ 可选注入一处重复 */
const tsSourceArb = fc
  .tuple(fc.array(KEY_ARBS, { minLength: 1, maxLength: 5 }), fc.option(fc.nat(4), { nil: -1, freq: 2 }), fc.nat(2))
  .map(([keys, dupAt, dupOffset]) => {
    const uniq = [...new Set(keys)];
    const props = uniq.map((k) => `${k}: ${JSON.stringify("v-" + k)}`);
    if (dupAt !== -1 && uniq.length > 0) {
      const at = dupAt % uniq.length;
      const key = uniq[at];
      props.splice(Math.min(uniq.length, at + 1 + (dupOffset % 2)), 0, `${key}: ${JSON.stringify("dup-" + key)}`);
    }
    return `const params = {\n  ${props.join(",\n  ")},\n};\n`;
  });
const jsonRawArb = fc
  .tuple(fc.array(KEY_ARBS, { minLength: 1, maxLength: 5 }), fc.option(fc.nat(4), { nil: -1, freq: 2 }))
  .map(([keys, dupAt]) => {
    const uniq = [...new Set(keys)];
    const pairs = uniq.map((k) => `"${k}": 1`);
    if (dupAt !== -1 && uniq.length > 0) {
      const at = dupAt % uniq.length;
      pairs.splice(at + 1, 0, `"${uniq[at]}": 2`);
    }
    return `{ ${pairs.join(", ")} }`;
  });

export async function run(baseSeed) {
  return runSuite("duplicate-keys", baseSeed, [
    {
      name: "⑨TS 重复键检测器咬合:注入重复必命中,键唯一必零误报(TS1117 镜像)",
      property: fc.property(tsSourceArb, (source) => {
        const found = tsDuplicateKeys(source);
        const injected = /"dup-/.test(source);
        assertEq(found.length > 0, injected, `TS 重复键判定与注入不一致:${JSON.stringify(source)} → ${JSON.stringify(found)}`);
        if (injected) assertTrue(found.every((k) => source.includes(`"dup-${k}"`)), "命中的不是注入的那个键");
      }),
      numRuns: 150,
      anchors: ["分类:ts1117(astro check 为 check:all 第 1 道)", "package.json check:all"],
    },
    {
      name: "⑨缺口陷阱:JSON.parse 对重复键静默取后者(首值丢失);token 扫描检测器必命中",
      property: fc.property(jsonRawArb, (raw) => {
        const parsed = JSON.parse(raw);
        const firstKey = raw.match(/"([a-zA-Z]+)":/)[1];
        const hasDup = jsonDuplicateKeys(raw).length > 0;
        const injected = /: 2/.test(raw);
        assertEq(hasDup, injected, `JSON 重复键检测与注入不一致:${raw}`);
        if (injected && raw.includes(`"${firstKey}": 1`) && raw.includes(`"${firstKey}": 2`)) {
          assertEq(parsed[firstKey], 2, "JSON.parse 未静默取后者(缺口行为变化,需复核分类)");
        }
      }),
      numRuns: 150,
      anchors: ["分类 gap:schema.json 等 JSON 数据的重复键解析器不报错"],
    },
    {
      name: "④尾逗号:含尾逗号的 JSON 必被 JSON.parse 拒(不静默损坏);无尾逗号必过",
      property: fc.property(jsonRawArb, fc.boolean(), (raw, addTrail) => {
        const candidate = addTrail ? raw.replace(/\}\s*$/, ", }") : raw;
        let threw = false;
        let value = null;
        try {
          value = JSON.parse(candidate);
        } catch {
          threw = true;
        }
        assertEq(threw, addTrail, `尾逗号处置错(${JSON.stringify(candidate)}):threw=${threw}`);
        if (!addTrail) assertTrue(value !== null, "合法 JSON 竟未解析");
      }),
      numRuns: 100,
      anchors: ["重点④:裸 <数字、尾逗号、重复键、CRLF"],
    },
    {
      name: "⑨历史形态复现:{name:'a',name:'b'} TS1117 命中;JSON 双 a 取 2",
      kind: "deterministic",
      anchors: ["分类:ts1117(会话经验类,仓库无落档)"],
      check: async () => {
        assertEq(JSON.stringify(tsDuplicateKeys(`const o = { name: "a", name: "b" };`)), JSON.stringify(["name"]), "TS1117 形态未命中");
        assertEq(tsDuplicateKeys(`const o = { name: "a", value: 1 };`).length, 0, "键唯一被误报");
        const parsed = JSON.parse(`{"a":1,"a":2}`);
        assertEq(parsed.a, 2, "JSON.parse 重复键语义应静默覆盖");
        assertEq(jsonDuplicateKeys(`{"a":1,"a":2}`).length, 1, "JSON 重复键检测未命中");
      },
    },
  ]);
}
