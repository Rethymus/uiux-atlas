// probe-INV-56.mjs — MCP JSON-RPC 行为(invariants.json INV-56,source:
// scripts/test-mcp-server.mjs:100-455)红绿探针。
//
// RED(违反输入 → 检测器报错):在 .scratch-report/inv56/ 镜像 test-mcp-server.mjs
// + mcp/server.mjs(硬链接不碰真树),注入两个历史坑到 server 镜像:
//   ① graph.json 缺失时静默降级为空数据(「graph.json 缺失不静默降级(提示『请先 pnpm build』)」被破坏)
//      → 检测器 断言 11 / 11b 应失败;
//   ② 未知 id 的 toolError 由 isError:true 改为 isError:false(「未知 id 一律 isError」被破坏)
//      → 检测器 断言 16a/16b/16c 应失败。
// 跑镜像测试脚本,断言 exit 1 且上述断言行出现在输出里。
// GREEN(当前真实树):跑 scripts/test-mcp-server.mjs,断言 exit 0 且 PASS。
import { join } from "node:path";
import {
  copyFileInto, mirrorTree, patchFile, phase, runNode, scratchDir, verdict, ATLAS_ROOT,
} from "./lib-probe.mjs";

const GATE = join(ATLAS_ROOT, "scripts", "test-mcp-server.mjs");

// ── RED:镜像树 + 注入 ──
const root = scratchDir("inv56");
copyFileInto(root, GATE, "scripts/test-mcp-server.mjs");
copyFileInto(root, join(ATLAS_ROOT, "scripts", "lib", "shot.mjs"), "scripts/lib/shot.mjs");
copyFileInto(root, join(ATLAS_ROOT, "mcp", "server.mjs"), "mcp/server.mjs");
copyFileInto(root, join(ATLAS_ROOT, "src", "lib", "prompt-v2.mjs"), "src/lib/prompt-v2.mjs");
copyFileInto(root, join(ATLAS_ROOT, "package.json"), "package.json");
copyFileInto(root, join(ATLAS_ROOT, "astro.config.mjs"), "astro.config.mjs");
mirrorTree(join(ATLAS_ROOT, "src", "content", "entries"), join(root, "src", "content", "entries"));
copyFileInto(root, join(ATLAS_ROOT, "dist", "registry", "graph.json"), "dist/registry/graph.json");

patchFile(root, "mcp/server.mjs", (t) =>
  t.replace(
    "  if (!existsSync(GRAPH_PATH)) {",
    "  if (!existsSync(GRAPH_PATH)) { graphCache = { data: { entryCount: 0, nodes: [], edges: [], recommendations: {}, recipes: [], paths: [] } }; return graphCache; } // 注入:graph.json 缺失静默降级为空数据(历史坑)\n  if (false) {",
  ),
);
patchFile(root, "mcp/server.mjs", (t) =>
  t.replace(
    'return { isError: true, content: [{ type: "text", text: message }] };',
    'return { isError: false, content: [{ type: "text", text: message }] }; // 注入:未知 id 的错误被吞成正常响应(历史坑)',
  ),
);
const patched = join(root, "mcp", "server.mjs");

const red = await runNode(join(root, "scripts", "test-mcp-server.mjs"), [], { cwd: root, timeoutMs: 120_000 });
const r1 = phase("RED: 违例注入后的 MCP 检测器报错(exit 1)", red.code === 1, `exit=${red.code}`);
const r2 = phase("RED: 断言 16(未知 id 一律 isError)被咬", /断言 16[abc] .*返回 isError/.test(red.stderr + red.stdout) && (red.stderr + red.stdout).includes("FAIL"), "");
const r3 = phase("RED: 断言 11b(graph.json 缺失不静默降级)被咬", (red.stderr + red.stdout).includes("断言 11b"), "");
const patchedServerText = await import("node:fs").then((fs) => fs.readFileSync(patched, "utf8"));
const r4 = phase("RED: 两个注入补丁均已落进 server 镜像", patchedServerText.includes("// 注入:graph.json 缺失静默降级为空数据(历史坑)") && patchedServerText.includes("// 注入:未知 id 的错误被吞成正常响应(历史坑)"), "");
const r5 = phase("RED: 失败断言计数 ≥4(16a/16b/16c/11b)", /FAIL — [4-9] assertion/.test(red.stderr + red.stdout), (red.stderr + red.stdout).match(/FAIL — \d+ assertion[^\n]*/)?.[0] ?? "");

// ── GREEN:当前真实树 ──
const green = await runNode(GATE, [], { timeoutMs: 120_000 });
const g1 = phase("GREEN: 真实树 test-mcp-server 全过(exit 0)", green.code === 0, `exit=${green.code}`);
const g2 = phase("GREEN: 汇总行 PASS", (green.stdout + green.stderr).includes("test-mcp-server: PASS"), (green.stdout + green.stderr).match(/test-mcp-server: PASS[^\n]*/)?.[0] ?? "");

verdict("INV-56", r1 && r2 && r3 && r4 && r5, g1 && g2, { red: { code: red.code }, green: { code: green.code } });
