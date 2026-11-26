# Round 14 报告:V5 上线巡检(check-live)与键盘前后条导航

> 撰写时点:2026-11-24。**本会话实读**:`uiux-atlas/scripts/check-live.mjs` 前 40 行(任务书指定;为解释输出口径另读全文 384 行)、`src/components/EntryDetail.astro:140-280`、`src/styles/global.css:488-497`、`src/pages/sitemap.xml.ts`、`src/pages/[category]/[slug]/index.astro:42-43`(en 同构)、`src/i18n/ui.ts:55/167`、package.json/README diff、`out/mapping/b26-critique.json`、工作流定义 `.zcode/workflow-drafts/UIUX图集V5上线巡检与键盘导航.dwf.ts:75-95/151-162`;`git -C uiux-atlas log --oneline -2` = `b34d0b5`(V4 布局优化与公式域)/`baeb34e`(18 张视觉评审截图),本轮改动尚未提交(`git diff --stat HEAD`:19 files,+423/−101,另有未跟踪 `scripts/check-live.mjs`、`scripts/check-layout.mjs`、`docs/screenshots/audit-r2/`)。**§三全部命令与本会话实跑,计数均取实跑输出。**

## 一、check-live 巡检设计与结果

**设计**(`scripts/check-live.mjs`,384 行,零依赖仅 node 内建;头注释 1-16 行 + 常量 21-29 行):

- **sitemap 驱动**:GET `<base>sitemap.xml`(默认 `https://rethymus.github.io/uiux-atlas/`,第 21 行)解析全部 `<loc>`;解析前置 DOCTYPE/ENTITY 拒绝(XXE 防护,118-119 行),纯文本正则取 loc + 实体解码(108-125 行);loc 去除尾斜杠差异去重(143-144 行)。
- **安全约束**(52-105 行):仅 https、无凭据段、仅默认端口 443、逐条拒绝 localhost/环回/私有/保留地址(含 IPv4 私有段、IPv6 ULA/链路本地/组播/文档段)。
- **抓取口径**:并发 12(23 行)、单条超时 10s(24 行)、失败重试 2 次共 3 尝试(25 行,172-216 行);跨域重定向也计失败重试(182-187 行)。
- **断言**:页面类 HTTP 200 且 HTML 非空;资源类 `.jpg/.md/.txt` 只断言 200(26 行);zh 条目页(路径两级)逐字含「复制复刻 Prompt」、en 条目页(en/ 三级)含「Copy replication prompt」(27-28、161-167、346-358 行;条目页按路径深度判定,新分类自动纳入)。
- **容错归类**:重试后转 200 的间歇 404 记「传播延迟」、其余重试恢复项记「重试后恢复」,均不判失败(336-344 行);任一真失败 exit 1(371-376 行);另有 `--dist <目录>` 干跑模式映射本地文件同套断言(296-325 行)。

**结果(本会话实跑)**:

- 线上 `node scripts/check-live.mjs`:sitemap `HTTP 200 188402B 873ms → 414 条 loc`;汇总 **共 414 · 通过 414 · 失败 0 · 传播延迟 0 · 重试后恢复 0 · 耗时 16.1s**,JSON `{"total":414,"passed":414,"failed":0,"propagationDelays":0,"recoveredOnRetry":0,"durationMs":16057}`,exit 0,PASS。**总地址数 414、失败数 0**;抽印明细均 200(如 `en/type/modular-scale-math/ [页面·en条目·文案✓] 73617B`)。
- 脚本自检 `node scripts/check-live.mjs --dist dist`:414 条 loc 全过、0 失败、0.2s,PASS(不联网干跑)。
- 口径说明(如实):build 为 415 页,sitemap 414 条——404 页按设计不入 sitemap(`sitemap.xml.ts:7-8` 仅双语全页清单),故 414 是「线上可达地址」而非「产物页数」的口径。

## 二、键盘前后条导航落点

**跳转链路**(`EntryDetail.astro:242-280` 页内脚本):目标 href 直接读同页分页器 `.entry-pager` 两格 `<a>`(256-257 行),与点击分页器**同一链接、同一顺序**(顺序 = `getStaticPaths` 分类列表同序,`src/pages/[category]/[slug]/index.astro:42-43`;缺一侧渲染空占位 175/192 行,两侧皆缺整个分页器不渲染,158 行)。

**落点(本节结论)**:按 ←/→ 且通过门禁后,脚本先 `preventDefault`(275 行)、向 sr-only `role="status"` 活跃区(205 行)写入目标链接的 aria-label「上一条/下一条:{条目名}」播报(276 行),再 `window.location.assign(link.href)`(277 行)**原生 MPA 跳转**——落点即同分类相邻条目页本身;焦点随原生导航落在**目标页文档起点**(无 hash、无自定义 focus 调用:全站 src 检索 `.focus(`/autofocus 仅命中 demo 组件与命令面板,条目页壳无焦点管理);无自定义过渡动画(253 行注释),`@view-transition` 仅存在于 `prefers-reduced-motion: no-preference` 门内(`global.css:492-497`),RM 下为直切。

**门禁让位(不触发分支,260-274 行)**:组件已 preventDefault 的按键;修饰键按住;焦点在 input/textarea/select/contenteditable;焦点在 `[role="tablist"]`(四节 Tabs roving 方向键已占用);命令面板 `[role="dialog"]` 打开。

**机器证据(本会话实查)**:`dist/motion/slot-spring/index.html` 实测含 `entry-pager` ×2、`data-entry-nav-status`、`pager-kbd-chip`、「方向键切换」、`ArrowLeft`、`aria-label="上一条:Toast 弹簧入场"`;全集 **388 个条目页(zh 194 + en 194)逐页含 `pager-kbd-chip` 标记**(`grep -rl` 实数);提示 Chip 文案 `pagerKbd` zh「方向键切换」/ en "Arrow keys"(`src/i18n/ui.ts:55/167`)。

## 三、门禁实测(本会话实跑,计数以实跑为准)

前置 `pnpm run build` → **415 页 37.95s,exit 0**,「font-preload: injected 159B … into 415/415 HTML」。

| # | 门禁 | 命令 | 实测结果 |
|---|---|---|---|
| ① | 类型检查 | `pnpm exec astro check` | 258 files,**0 errors / 0 warnings / 5 hints**,exit 0;hint 明细实查:execCommand 弃用 ×2(`PromptExport.tsx:76`、`Base.astro:672`)、未用局部 ×2(icon-button `Demo.tsx:163` 'pressed'、parallax `Demo.tsx:157` 'scrollable')、**本轮新增 `scripts/check-live.mjs:32` 'repoRoot' 未用** |
| ② | 条目完整性 | `node scripts/verify-entries.mjs` | `{"expected":194,"found":194,"problems":0}` PASS(components 31/31、icons 12/12、dataviz 12/12、principles 19/19),exit 0 |
| ③ | 产物核验 | `node scripts/verify-dist.mjs` | `{"checked":414,"missing":0,"contentFails":0}`;站内地址 16,246 处带 `/uiux-atlas/` 前缀、0 种取值漏网,PASS exit 0 |
| ④ | 双主题对比度 | `node scripts/check-theme-contrast.mjs` | **12/12 配对达标**,0 解析错误,exit 0 |
| ⑤ | 性能静态门禁 | `node scripts/check-perf.mjs` | 6 关键页 **36 项断言 / 0 失败**,PASS exit 0 |
| ⑥ | 布局结构门禁(**本轮新增**) | `node scripts/check-layout.mjs` | **49/49 项布局结构不变量达标**,exit 0(vd01/vd02、dd-01/03/04/07/08/09/10/11/12/13/14、VR-05/09/10 等;口径:读 dist 断言节点/类名/CSS 规则,头注释自标「非 CDP 像素量测」) |
| ⑦ | 无障碍静态门禁 | `node scripts/check-a11y-static.mjs` | 415 页:img alt 2/2、图标钮具名 **1040/1040**、恰一 h1 415/415、lang 415/415,**0 违规** PASS exit 0 |
| ⑧ | Prompt 复刻实弹 | `node scripts/verify-prompt-test.mjs` | **7/7 命中**(≥5 阈值),exit 0 |
| ⑨ | MCP 冒烟 | `node scripts/test-mcp-server.mjs` | **12/12 断言通过**,exit 0 |
| ⑩ | Registry 门禁 | `node scripts/verify-registry.mjs` | `{"expected":31,"items":31,"problems":0}`,exit 0 |
| ⑪ | 线上巡检 | `node scripts/check-live.mjs` | **414/414 通过、0 失败**(§一实跑),exit 0 |

**⑪ 项全绿**;`check:all` 本轮已接入 `check:layout` 与(发布后)`check:live`(package.json diff 实查)。本轮批判清单已按 RG-10 落盘 `out/mapping/b26-critique.json`(本会话实数:**37 项 = dd 14 + VR 11 + RG 12**,含 priority/critic 字段),可机器复核。

## 四、无法机器验证项(如实)

1. **←/→ 实机按键行为未验证**:五类门禁让位分支(tablist/dialog/输入框等)与「按键触发跳转」均为运行时行为,本轮只有静态产物证据(脚本与标记落盘、388 页覆盖);未在真实浏览器发键验证。
2. **role="status" 的读屏播报效果**:aria-label 文案落盘已验,但读屏实际播报不可机器验证。
3. **「传播延迟 / 重试后恢复」路径本轮未触发实况**:两项计数均为 0,该归类逻辑(check-live.mjs:336-344)仅代码可读,无法由本轮实跑检验其运行时正确性。
4. **视觉精修 R3 的目视复核未做**:37 项批判(dd/VR/RG)的实施以 check-layout 49 项结构不变量佐证,「是否真的变好看」(像素/观感)不可机测,本会话亦未做截图重拍对照。
5. **round13 已声明的实机留白延续**:Lighthouse/axe 实机扫描、360px 真机横滚实测、主题切换 FOUC 录屏本轮均未执行。

## 五、后续建议(≤3)

1. **键盘导航补浏览器实机探针**:对一张条目页发真实 ArrowLeft/ArrowRight(如 CDP/Playwright),验证跳转落点、status 播报与五类让位分支,把本轮唯一纯静态的功能项升级为可回归门禁。
2. **清理 `scripts/check-live.mjs:32` 未用的 `repoRoot`**(astro check 新增的第 5 条 hint),并把 check:live 接入发布流程(deploy 后自动跑),传播延迟计数设基线防 CDN 抖动被误读。
3. **audit-r2 视觉修复做重拍对照**:对 dd/VR 视觉项用 `capture-audit-shots.mjs` 重拍同位截图逐项目视复核,补上结构门禁证明不了的观感验收。
