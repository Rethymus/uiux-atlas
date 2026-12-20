// 触发序列(时钟垫片驱动:setTimeout 全部由台架按 __vnow 泵发,零真实时钟)——与 demo 的录制台本、
// schema.behavior.timeline 是同一张表:
// 300ms 取消(手动态→idle)→ 600ms 重载(忙档 2s)→ 2600ms 自然完成 → 2900ms 重载 → 3200ms 取消(打断忙档)
const btn = (text) => [...document.querySelectorAll(".bl-stage button")].find((b) => (b.textContent ?? "").trim() === text);
const at = (ms, text) => setTimeout(() => btn(text)?.click(), ms);
at(300, "取消等待");
at(600, "重新加载");
at(2900, "重新加载");
at(3200, "取消等待");
