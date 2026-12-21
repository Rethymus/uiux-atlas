// 感知实验分析(V20 阶段 4):按 out/design-study/v20/phase0-感知实验设计.md 的预注册方法读原始数据、算指标、按判定线下结论。
// 实验 1–3 的数据须由真人被试在采集台(scripts/perception/lab/index.html)实际做完试次后导出为 exp{1,2,3}-data.json,
// 放进 out/design-study/v20/perception/;没有数据文件就报「未采集」,不以任何机器代理顶替。实验 4 的数据由
// scripts/perception/exp4-run.mjs 产生。
// 统计与诚实条款(预注册原文):二项结局用 Fisher 精确;评分用 Mann-Whitney;N<12 的结论一律标「试点,不进结论」;
// 任何「未检出」「与预期相反」的结果原样入库。
// 用法:node scripts/perception/analyze.mjs → out/design-study/v20/perception/report.md
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { JUDGE_REVISIONS } from "./exp4-checklists.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIR = join(root, "out", "design-study", "v20", "perception");
const readJSON = (name) => (existsSync(join(DIR, name)) ? JSON.parse(readFileSync(join(DIR, name), "utf8")) : null);

/* ───────── 统计工具(精确检验为主;样本小,不用渐近近似兜底的地方就不用) ───────── */

const lnComb = (n, k) => {
  let s = 0;
  for (let i = 1; i <= k; i++) s += Math.log(n - k + i) - Math.log(i);
  return s;
};
/** 二项 pmf(对数域累加,避免大数溢出) */
const binomPmf = (k, n, p) => Math.exp(lnComb(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
/** 二项精确检验(双侧):观测 k 成功 / n 次,零假设成功率 p;双侧 p = 所有 pmf 不大于观测 pmf 的结果之和 */
export function binomTest(k, n, p = 0.5) {
  if (n === 0) return { p: NaN, estimate: NaN };
  const observed = binomPmf(k, n, p);
  let two = 0;
  for (let i = 0; i <= n; i++) {
    const pmf = binomPmf(i, n, p);
    if (pmf <= observed * (1 + 1e-7)) two += pmf;
  }
  return { p: Math.min(1, two), estimate: k / n };
}
/** Fisher 精确检验(2×2,双侧):表 [[a, b], [c, d]];双侧 p = 所有 pmf 不大于观测 pmf 的表之和 */
export function fisherExact(a, b, c, d) {
  const r1 = a + b;
  const r2 = c + d;
  const c1 = a + c;
  const n = r1 + r2;
  if (n === 0 || r1 === 0 || r2 === 0 || c1 === 0 || b + d === 0) return { p: NaN, cramersV: NaN };
  const pmf = (x) => Math.exp(lnComb(r1, x) + lnComb(r2, c1 - x) - lnComb(n, c1));
  const observed = pmf(a);
  let two = 0;
  for (let x = Math.max(0, c1 - r2); x <= Math.min(r1, c1); x++) {
    const q = pmf(x);
    if (q <= observed * (1 + 1e-7)) two += q;
  }
  const v = Math.abs(a * d - b * c) / Math.sqrt(r1 * r2 * c1 * (b + d)); // 2×2 的 Cramér's V = φ
  return { p: Math.min(1, two), cramersV: v };
}
const erf = (x) => {
  const s = Math.sign(x);
  x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
};
const normCdf = (x) => 0.5 * (1 + erf(x / Math.SQRT2));
/** Mann-Whitney U(双侧,正态近似 + 连续性校正,并列取平均秩);返回 U、z、p、秩双列相关(效应量) */
export function mannWhitney(x, y) {
  if (!x.length || !y.length) return { u: NaN, z: NaN, p: NaN, rankBiserial: NaN, n1: x.length, n2: y.length };
  const all = [...x.map((v) => ({ v, g: 0 })), ...y.map((v) => ({ v, g: 1 }))].sort((a, b) => a.v - b.v);
  const n = all.length;
  let i = 0;
  let tieTerm = 0;
  while (i < n) {
    let j = i;
    while (j + 1 < n && all[j + 1].v === all[i].v) j++;
    const rank = (i + j) / 2 + 1;
    const t = j - i + 1;
    if (t > 1) tieTerm += t ** 3 - t;
    for (let k = i; k <= j; k++) all[k].rank = rank;
    i = j + 1;
  }
  const r1 = all.filter((o) => o.g === 0).reduce((s, o) => s + o.rank, 0);
  const n1 = x.length;
  const n2 = y.length;
  const u1 = r1 - (n1 * (n1 + 1)) / 2;
  const u = Math.min(u1, n1 * n2 - u1);
  const mu = (n1 * n2) / 2;
  const sigma = Math.sqrt((n1 * n2 / 12) * (n + 1 - tieTerm / (n * (n - 1))));
  const z = sigma > 0 ? (Math.abs(u - mu) - 0.5) / sigma : 0;
  const p = Math.min(1, 2 * (1 - normCdf(z)));
  return { u, z, p, rankBiserial: (2 * u1) / (n1 * n2) - 1, n1, n2 };
}
const pct = (x, digits = 0) => (Number.isNaN(x) ? "—" : `${(x * 100).toFixed(digits)}%`);
const fp = (p) => (Number.isNaN(p) ? "—" : p < 0.001 ? "<0.001" : p.toFixed(3));
const mean = (xs) => xs.reduce((s, v) => s + v, 0) / Math.max(1, xs.length);
const tier = (data) => (data?.participants ?? 1) >= 12 ? "正式" : "试点(N<12,不进结论)";

/* ───────── 实验 1|因果读感(Michotte 式强迫选择) ───────── */
function analyzeExp1(data) {
  if (!data?.trials?.length) return { status: "未采集", lines: ["真人被试在采集台做完 20 试次并导出 exp1-data.json 后才有数据;不以机器代理顶替。"] };
  const cell = (cond, yes) => data.trials.filter((t) => t.cond === cond && (t.answer === "yes") === yes).length;
  const aYes = cell("A", true);
  const aNo = cell("A", false);
  const bYes = cell("B", true);
  const bNo = cell("B", false);
  const pA = aYes / Math.max(1, aYes + aNo);
  const pB = bYes / Math.max(1, bYes + bNo);
  const fisher = fisherExact(aYes, aNo, bYes, bNo);
  const diff = pA - pB;
  const hit = diff >= 0.3 && fisher.p < 0.05;
  return {
    status: tier(data),
    lines: [
      `答「是」比例:A(接触启动)= ${aYes}/${aYes + aNo} = ${pct(pA)};B(无接触并行)= ${bYes}/${bYes + bNo} = ${pct(pB)};差 ${pct(diff)} 个百分点(判定线 ≥30)`,
      `Fisher 精确(双侧):p = ${fp(fisher.p)},Cramér's V = ${fisher.cramersV.toFixed(2)}(判定线 p<0.05)`,
      `判定:${hit ? "因果结构有效 → 编入编排不变量" : "未检出(差值或显著性未过判定线,原样入库)"}`,
      `被试 N = ${data.participants ?? 1}`,
    ],
  };
}

/* ───────── 实验 2|时长判别阈(JND,2AFC) ───────── */
const EXP2_PAIRS = [[150, 200], [200, 250], [200, 300], [300, 400], [400, 500], [400, 600]];
function analyzeExp2(data) {
  if (!data?.trials?.length) return { status: "未采集", lines: ["真人被试在采集台做完 72 试次并导出 exp2-data.json 后才有数据;不以机器代理顶替。"] };
  const lines = [];
  for (const [std, cmp] of EXP2_PAIRS) {
    const trials = data.trials.filter((t) => t.pair[0] === std && t.pair[1] === cmp);
    const k = trials.filter((t) => t.correct).length;
    const res = binomTest(k, trials.length);
    const gap = cmp - std;
    const verdict = trials.length === 0 ? "无试次" : res.p < 0.05 ? `${gap}ms 差可辨` : `${gap}ms 差不显著(低于 JND)`;
    lines.push(`${std}/${cmp}ms(差 ${gap}):${k}/${trials.length} = ${pct(res.estimate)} 正确,二项精确 p = ${fp(res.p)} → ${verdict}`);
  }
  return { status: tier(data), lines: [...lines, "判定线:<100ms 差不显著 → 档位可合并(报数据推荐);≥100ms 差可辨 → 档位保留。75% 正确点为 JND 近似。"] };
}

/* ───────── 实验 3|可打断偏好 ───────── */
function analyzeExp3(data) {
  if (!data?.trials?.length) return { status: "未采集", lines: ["真人被试在采集台体验两版并评分、选择后导出 exp3-data.json 后才有数据;不以机器代理顶替。"] };
  const a = data.trials.filter((t) => t.variant === "A").map((t) => t.rating);
  const b = data.trials.filter((t) => t.variant === "B").map((t) => t.rating);
  const mw = mannWhitney(a, b);
  const diff = mean(b) - mean(a);
  const share = data.choice ? (data.choice === "B" ? 1 : 0) : NaN;
  const hit = diff >= 1 && share >= 0.7;
  return {
    status: tier(data),
    lines: [
      `评分均值:A(锁定 2s)= ${mean(a).toFixed(2)},B(可点击快进)= ${mean(b).toFixed(2)};B − A = ${diff.toFixed(2)} 级(判定线 ≥1)`,
      `Mann-Whitney(双侧):U = ${mw.u},z = ${mw.z.toFixed(2)},p = ${fp(mw.p)},秩双列相关 = ${mw.rankBiserial.toFixed(2)}`,
      `「只能留一种」选 B 的占比 = ${pct(share)}(判定线 ≥70%)`,
      `判定:${hit ? "快进语义编入打断矩阵默认 restart-policy" : "未过判定线(原样入库)"}`,
    ],
  };
}

/* ───────── 实验 4|盲复刻前后测 ───────── */
/** 名称无关判定器能驱动的共同事件(两版简报共有的接口);矩阵里此外的行 = 只有词表才判得了 */
const COMMON_EVENTS = {
  "components/blocking-loading": ["cancel", "reload", "focus-escape", "rm-toggle", "complete"],
  "components/ai-streaming-response": ["replay", "rm-toggle", "complete"],
  "motion/view-transitions": ["open", "back", "rm-toggle", "complete"],
};
const matrixSplit = (id) => {
  const schema = JSON.parse(readFileSync(join(root, "src", "content", "entries", ...id.split("/"), "schema.json"), "utf8"));
  const rows = schema.behavior?.interruptions?.rows ?? [];
  const common = rows.filter((r) => (COMMON_EVENTS[id] ?? []).includes(r.on)).length;
  return { total: rows.length, common, vocabOnly: rows.length - common };
};
/** 一份实验数据 → 每条目的清单通过率、帧匹配率、未过条目 */
const summarizeExp4 = (data) =>
  Object.fromEntries(
    Object.entries(data.entries).map(([id, entry]) => {
      const items = (cond) => entry.conditions[cond]?.runs?.[0]?.items ?? [];
      const rate = (cond) => items(cond).filter((i) => i.pass).length / Math.max(1, items(cond).length);
      const failed = (cond) => items(cond).filter((i) => !i.pass);
      return [
        id,
        {
          n: items("before").length,
          original: rate("original"),
          before: { checklist: rate("before"), frame: entry.conditions.before?.timeline?.rate ?? NaN, failed: failed("before") },
          after: { checklist: rate("after"), frame: entry.conditions.after?.timeline?.rate ?? NaN, failed: failed("after") },
          timeline: { before: entry.conditions.before?.timeline, after: entry.conditions.after?.timeline },
        },
      ];
    }),
  );
const exp4Protocol = [
  "复核协议:两个条件各经一轮「名称无关判定清单」复核并修正,复核前的首轮数据另表列出、不作结论依据。",
  "前测复刻件修正 3 处(列表块的首个记号识别、两条 RM 覆盖规则的选择器优先级);后测复刻件修正 1 处(滚动容器限高——不限高则正文不溢出,锁底 / 上滚 / 回底不可观察,盲复刻门禁的「粘底」断言恒真)。",
  "后测复刻件在实验之前已经盲复刻门禁调试通过(简报携带行为验收接口,可自检);前测简报没有自检接口。",
];
/** 读法:数字说明了什么、没说明什么(随数据逐条核,不写死结论) */
function exp4Reading(data) {
  const S = summarizeExp4(data);
  const rows = Object.values(S);
  const vocabOnly = Object.keys(S).reduce((n, id) => n + matrixSplit(id).vocabOnly, 0);
  const total = Object.keys(S).reduce((n, id) => n + matrixSplit(id).total, 0);
  const parity = rows.every((r) => r.before.checklist === r.after.checklist);
  const lag = Object.keys(S).filter((id) => S[id].before.frame < S[id].after.frame);
  return [
    `读法一:名称无关清单上两条件${parity ? "持平——三颗种子的前测简报(散文体交互契约)已经写全了这些行为规则,词表在「两版简报共有的行为」上没有增量" : "有差——前测简报的散文没有覆盖全部名称无关行为规则"}`,
    `读法二:帧匹配率的差只来自 ${lag.length} 条目(${lag.join("、") || "无"}):时间线多长、第几拍落什么态,前测简报没有写、词表的 timeline 写了`,
    `读法三:三颗种子的打断矩阵共 ${total} 行,其中 ${vocabOnly} 行(参数中途变更 / 停止继续 / 卸载)只有词表给出的验收接口能驱动、能判——这部分价值不进上面的差值,因为判定器只测两版简报共有的行为`,
    "读法四:偏差方向——同一代理写两个条件(它见过原件),前测会偏好、增量被低估;判定器与词表无关,量不到词表独有的可判维度。两项都压低差值,所以「未显效」只对「名称无关指标」成立,不能读成「词表无用」",
  ];
}
function analyzeExp4(reviewed, first) {
  if (!reviewed?.entries) return { status: "未运行", lines: ["node scripts/perception/exp4-run.mjs 产生 exp4/data.json 后才有数据。"] };
  const S = summarizeExp4(reviewed);
  const ids = Object.keys(S);
  const meanOf = (f) => mean(ids.map((id) => f(S[id])));
  const frameBefore = meanOf((r) => r.before.frame);
  const frameAfter = meanOf((r) => r.after.frame);
  const checkBefore = meanOf((r) => r.before.checklist);
  const checkAfter = meanOf((r) => r.after.checklist);
  const diff = frameAfter - frameBefore;
  const hit = diff >= 0.15;
  const failedText = (list) => (list.length ? list.map((i) => `${i.id}(${(i.violations ?? []).join(";") || i.harnessError})`).join(" / ") : "无");
  const table = [
    "| 条目 | 判定条数 | 原件(清单) | 前测 清单 | 前测 帧 | 后测 清单 | 后测 帧 | 矩阵行(共同可驱动 / 仅词表可判) |",
    "|---|---|---|---|---|---|---|---|",
    ...ids.map((id) => {
      const r = S[id];
      const m = matrixSplit(id);
      return `| ${id} | ${r.n} | ${pct(r.original)} | ${pct(r.before.checklist)} | ${pct(r.before.frame, 1)} | ${pct(r.after.checklist)} | ${pct(r.after.frame, 1)} | ${m.common} / ${m.vocabOnly}(共 ${m.total}) |`;
    }),
  ];
  const detail = [];
  for (const id of ids) {
    const r = S[id];
    detail.push(`#### ${id}`, "");
    for (const cond of ["before", "after"]) {
      const t = r.timeline[cond] ?? {};
      detail.push(`- ${cond === "before" ? "前测(无词表简报)" : "后测(带词表简报)"}:判定清单 ${r.n - r[cond].failed.length}/${r.n};帧匹配率 ${pct(t.rate, 1)}(${t.matches}/${t.samples} 采样)`);
      if (r[cond].failed.length) detail.push(`  - 未过:${failedText(r[cond].failed)}`);
      if (t.segments) detail.push(`  - 在场量时间线:${t.segments}`);
    }
    detail.push(`- 原件时间线:${r.timeline.after?.originalSegments ?? ""}`, "");
  }
  const F = first?.entries ? summarizeExp4(first) : null;
  const firstTable = [
    "| 条目 | 原件(清单) | 前测 清单 | 前测 帧 | 后测 清单 | 后测 帧 | 前测未过 | 后测未过 |",
    "|---|---|---|---|---|---|---|---|",
    ...(F ? ids.filter((id) => F[id]).map((id) => `| ${id} | ${pct(F[id].original)} | ${pct(F[id].before.checklist)} | ${pct(F[id].before.frame, 1)} | ${pct(F[id].after.checklist)} | ${pct(F[id].after.frame, 1)} | ${F[id].before.failed.map((i) => i.id).join(" ") || "无"} | ${F[id].after.failed.map((i) => i.id).join(" ") || "无"} |`) : []),
  ];
  return {
    status: "试点(执行方 N=1、条目 N=3,不进结论)",
    table,
    detail,
    firstTable: F ? firstTable : ["(无首轮数据文件 exp4/data-firstpass.json)"],
    lines: [
      `帧匹配率(三条目均值):前测 ${pct(frameBefore, 1)} → 后测 ${pct(frameAfter, 1)},差 ${(diff * 100).toFixed(1)} 个百分点(判定线 ≥15)`,
      `名称无关判定清单通过率(三条目均值):前测 ${pct(checkBefore, 1)} → 后测 ${pct(checkAfter, 1)},差 ${((checkAfter - checkBefore) * 100).toFixed(1)} 个百分点`,
      `判定:${hit ? "词表有效(帧匹配率差值过判定线)" : "词表在动态层未显效(帧匹配率差值未过判定线)——原样入库"}`,
      ...exp4Protocol,
      ...exp4Reading(reviewed),
      `口径:${reviewed.scope};判定器:${reviewed.judge}`,
      "统计力:执行方 N=1、条目 N=3,时间线采样自相关,不做推断检验——如实报「统计力不足」",
    ],
  };
}

/* ───────── 报告 ───────── */
const exp1 = analyzeExp1(readJSON("exp1-data.json"));
const exp2 = analyzeExp2(readJSON("exp2-data.json"));
const exp3 = analyzeExp3(readJSON("exp3-data.json"));
const exp4 = analyzeExp4(readJSON("exp4/data.json"), readJSON("exp4/data-firstpass.json"));
const out = [
  "# V20 阶段 4|感知实验报告",
  "",
  `生成:node scripts/perception/analyze.mjs(方法见 phase0-感知实验设计.md,预注册后未改)`,
  "",
  "| 实验 | 状态 |",
  "|---|---|",
  `| 1 因果读感(Michotte 式强迫选择) | ${exp1.status} |`,
  `| 2 时长判别阈(JND,2AFC) | ${exp2.status} |`,
  `| 3 可打断偏好 | ${exp3.status} |`,
  `| 4 盲复刻前后测(词表价值) | ${exp4.status} |`,
  "",
  "## 实验 1|因果读感",
  "",
  ...exp1.lines.map((l) => `- ${l}`),
  "",
  "## 实验 2|时长判别阈",
  "",
  ...exp2.lines.map((l) => `- ${l}`),
  "",
  "## 实验 3|可打断偏好",
  "",
  ...exp3.lines.map((l) => `- ${l}`),
  "",
  "## 实验 4|盲复刻前后测",
  "",
  ...exp4.lines.map((l) => `- ${l}`),
  "",
  ...(exp4.table ?? []),
  "",
  "清单 = 名称无关判定清单通过率;帧 = 在场量时间线与原件逐采样一致率;共同可驱动 = 两版简报共有的接口能驱动、名称无关判定器能判的矩阵行;仅词表可判 = 参数中途变更 / 停止继续 / 卸载这类行。",
  "",
  "### 逐条目(复核后)",
  "",
  ...(exp4.detail ?? []),
  "### 复核前(首轮,不作结论依据)",
  "",
  ...(exp4.firstTable ?? []),
  "",
  "### 判定器修订记录(首版运行、见到数据之后改过什么)",
  "",
  ...JUDGE_REVISIONS.map((r) => `${r.n}. **${r.what}** —— ${r.why}`),
  "",
  "## 诚实条款",
  "",
  "- 实验 1–3 需真人被试:未采集前只报「未采集」,不以任何机器代理顶替。",
  "- 实验 4 是「同代理复刻」:两个条件的复刻件出自同一代理,它见过原件;盲的是信息面(只凭各自简报),不是人。执行方 N=1、条目 N=3,不进结论。",
  "- 判定器在见到首版数据后修订过(见上),修订只消除判定器自身的偶然性,不改假设、指标与判定线。",
  "",
];
writeFileSync(join(DIR, "report.md"), out.join("\n"));
console.log(out.join("\n"));
