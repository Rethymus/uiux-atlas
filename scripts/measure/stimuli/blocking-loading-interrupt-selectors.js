// 触发序列与 blocking-loading-interrupt 相同(= schema.behavior.timeline 那张表),但只用录制契约里的
// selectors 驱动——盲复刻门禁测复刻件用:复刻件只按简报里的 selectors 搭,不认原件的可见文案。
const at = (ms, sel) => setTimeout(() => document.querySelector(sel)?.click(), ms);
at(300, ".bl-overlay button"); // 取消(手动态)
at(600, ".bl-content .bl-btn"); // 重载 → 忙档 2s
at(2900, ".bl-content .bl-btn"); // 重载 → 忙档
at(3200, ".bl-overlay button"); // 忙档中取消
