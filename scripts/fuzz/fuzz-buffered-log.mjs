// 类别 13/22:缓冲日志假空。
// 分类记载:仓库内无直接落档(检索『假空/缓冲』无命中;会话经验类)。
// 防线锚点(惯例):完整日志落盘 + sha256 存证(out/*.log 产物惯例)、轮报告声明
// 「退出码为去管道后的真实退出码」(out/round15-report.md:3)。
// 性质(存活性分类器,防「没输出=已死」误读):
//   A(fuzz,红/绿):日志空 + 进程存活 → 判「running-buffered」,绝不判死;
//     日志空 + 进程已死 + 无退出 marker → 判「inconclusive」,绝不判成功;
//     仅 marker 到齐才判 success/failure。
//   B(fuzz,存证惯例):sha256 存证校验器 —— 日志文件与登记 sha256 逐字节一致必过;
//     内容漂移必被抓(存证链完整性)。
import { createHash } from "node:crypto";
import * as fc from "fast-check";
import { runSuite, assertTrue, assertEq } from "./lib/harness.mjs";

/** 后台进程存活分类器(惯例镜像):verdict 严禁从「空日志」推断死亡或成功 */
export function classifyLogLiveness({ logBytes, processAlive, marker }) {
  if (marker !== null) return marker === 0 ? "done-success" : "done-failure";
  if (!processAlive) return "inconclusive"; // 进程没了但没拿到退出码:不许记成功,也不许记「日志假空=死」以外的臆断
  return logBytes === 0 ? "running-buffered" : "running";
}

const scenarioArb = fc.record({
  logBytes: fc.nat(5000),
  processAlive: fc.boolean(),
  marker: fc.option(fc.nat(1), { nil: null, freq: 3 }),
});

export async function run(baseSeed) {
  return runSuite("buffered-log", baseSeed, [
    {
      name: "⑬存活性分类器:空日志+存活必判 running-buffered;空日志+死+无 marker 必判 inconclusive",
      property: fc.property(scenarioArb, fc.boolean(), (s, forceEmpty) => {
        const scenario = forceEmpty ? { ...s, logBytes: 0, marker: null } : s;
        const verdict = classifyLogLiveness(scenario);
        assertTrue(verdict !== "dead", "分类器输出含『dead』态(假空误读面)");
        if (scenario.logBytes === 0 && scenario.processAlive && scenario.marker === null) {
          assertEq(verdict, "running-buffered", "空日志+存活必须判 running-buffered(不许误判没在跑)");
        }
        if (scenario.logBytes === 0 && !scenario.processAlive && scenario.marker === null) {
          assertEq(verdict, "inconclusive", "空日志+死+无 marker 必须判 inconclusive(不许判成功)");
        }
        if (scenario.marker !== null) {
          assertEq(verdict, scenario.marker === 0 ? "done-success" : "done-failure", "marker 到齐才许下成败结论");
        }
      }),
      numRuns: 200,
      anchors: ["分类 gap:无机器门禁,新会话 tail 空日志误读假空", "out/round15-report.md:3(退出码声明惯例)"],
    },
    {
      name: "⑬sha256 存证校验器:内容与登记一致必过;任一字节漂移必被抓",
      property: fc.property(
        fc.array(fc.constantFrom("ok: 1/1", "check done", "PASS", "exit 0"), { minLength: 1, maxLength: 20 }),
        fc.nat(10),
        (lines, tamperIdx) => {
          const content = lines.join("\n");
          const digest = createHash("sha256").update(content, "utf8").digest("hex");
          const verify = (text, recorded) => createHash("sha256").update(text, "utf8").digest("hex") === recorded;
          assertTrue(verify(content, digest), "未漂移内容被存证校验误抓");
          const chars = [...content];
          const at = tamperIdx % chars.length;
          const original = chars[at];
          chars[at] = original === "x" ? "y" : "x";
          const tampered = chars.join("");
          if (tampered !== content) {
            assertTrue(!verify(tampered, digest), `字节漂移未被存证抓到(idx=${at})`);
          }
        },
      ),
      numRuns: 150,
      anchors: ["out/*.log + sha256 存证惯例(out/theme-fx-rounds 各轮 log+sha256,065a3a26)"],
    },
  ]);
}
