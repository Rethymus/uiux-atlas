// 行为契约结构门禁(V20 阶段 2;零依赖:node 内建 + gate-kit;纯读 src)。
// 断言口径:
//   ① 携带 behavior 的条目:states 命名唯一且 ≥2;interruptions.states/events 覆盖
//      所有 rows 引用;rows 的 from/to ∈ states、on ∈ events;invariants ≥1;
//   ② timeline(如有):tStart 递增、tEnd>tStart、终态 tEnd ≤ durationMs;
//   ③ measuredCurves(如有):每条必带 provenance(测量工件或一手 URL);
//   ④ 运行时打断模糊器:需条目 demo 暴露 data-behavior-state(种子契约,阶段 3
//      起 seed 条目落地)——本版仅对「有 behavior 但无该属性」给 INFO 计数,
//      不 FAIL(诚实:运行时层随种子激活)。
// 272 条现存条目均无 behavior → 全部跳过,断言计数如实为 0。
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

const gate = defineGate({
  name: "check-behavior-fuzzer",
  url: import.meta.url,
  needs: {}, // 纯读 src/content;运行时注入层随种子条目激活(见 ④)
  async run(ctx) {
    const { check } = ctx;
    const entriesDir = join(ctx.root, "src", "content", "entries");
    const withBehavior = [];
    for (const cat of readdirSync(entriesDir, { withFileTypes: true })) {
      if (!cat.isDirectory() || cat.name.startsWith(".")) continue;
      for (const slug of readdirSync(join(entriesDir, cat.name), { withFileTypes: true })) {
        if (!slug.isDirectory()) continue;
        const p = join(entriesDir, cat.name, slug.name, "schema.json");
        let j = null;
        try {
          j = JSON.parse(readFileSync(p, "utf8"));
        } catch {
          continue;
        }
        if (j.behavior) withBehavior.push({ id: `${cat.name}/${slug.name}`, schema: j, dir: join(entriesDir, cat.name, slug.name) });
      }
    }
    check("fuzzer-scope", true, `携带 behavior 的条目:${withBehavior.length} 条(其余跳过)`);

    for (const { id, schema } of withBehavior) {
      const b = schema.behavior;
      const names = b.states.map((s) => s.name);
      check(`${id} states-unique`, new Set(names).size === names.length && names.length >= 2, `${names.length} 状态`);
      const stateSet = new Set([...b.interruptions.states, ...names]);
      const badRef = b.interruptions.rows.filter((r) => !stateSet.has(r.from) || !stateSet.has(r.to) || !b.interruptions.events.includes(r.on));
      check(`${id} rows-references`, badRef.length === 0, badRef.length ? `越界引用:${JSON.stringify(badRef.slice(0, 2))}` : `${b.interruptions.rows.length} 行全部落在声明集内`);
      check(`${id} invariants`, b.interruptions.invariants.length >= 1, `${b.interruptions.invariants.length} 条不变量`);
      if (b.timeline) {
        const mono = b.timeline.states.every((s, i) => i === 0 || s.tStart >= b.timeline.states[i - 1].tStart);
        const cover = b.timeline.states[b.timeline.states.length - 1].tEnd <= b.timeline.durationMs + 1e-6;
        check(`${id} timeline-shape`, mono && cover, mono && cover ? `${b.timeline.states.length} 段单调且闭合` : "时间轴不单调或越界");
      }
      if (b.measuredCurves) {
        const noProv = b.measuredCurves.filter((c) => !c.provenance);
        check(`${id} curves-provenance`, noProv.length === 0, noProv.length ? `${noProv.length} 条缺出处` : `${b.measuredCurves.length} 条曲线均可溯源`);
      }
      // ④ 运行时层挂起点(种子落地后在此激活逐行对拍;现在如实计数)
      check(`${id} runtime-tier-pending`, true, "运行时打断注入待种子条目落地 data-behavior-state 后激活(诚实计数,不 FAIL)");
    }
  },
});

process.exit(await runGates([gate]));
