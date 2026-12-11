# uiux-atlas Round 30 交付报告(V19 P2 试点:词表血缘条目首次上站——sheet / popover / picture-in-picture)

- 日期:2026-12-10
- 仓库:`F:/ZCodeData/UIUX/uiux-atlas`(分支 main;V19 词汇轨 P2 试点)
- 交付性质:**站点条目**(全站 249 → **252 条**;components 54 → 57)——V19 词表数据第一次变成真正的图集页面,每条带词表血缘段

---

## 一、三条新条目(三路作者并行)

| 条目 | 词表血缘 | 教学核心 |
|---|---|---|
| `components/sheet` | overlay ③-③-②(与 drawer/action sheet 同格三行)+ SKOS sheet 方言直通 aliases | 同一内容 DOM 在 sheet/drawer/dialog 三形态对照(锚定几何/遮罩浓淡/关闭通道三轴差);dismissMode=modal/dismissible 真变遮罩行为;Esc 与把手 Enter 是下滑手势键盘等价 |
| `components/popover` | overlay ②-①-① 同格五词(tooltip/popover/dropdown menu/listbox/combobox「触发器×内容构」分词)+ SKOS popover | trigger 三轴差(hover 意图延时 100ms/归途宽限 160ms、click 切换、manual 仅 API);12 方位 + 翻转防溢出引擎(主轴换侧→侧轴换对齐→钳制);lightDismiss 双机制分档(禁档即现场拼出 popconfirm/teaching-popover 形态);tooltip 划界对照面板 |
| `components/picture-in-picture` | overlay ②-②-③ cross-ref → 窗口面板 ⑤×④ stacked(OD-3/DP-05 裁决叙事全文在列) | Document PiP API 真实路径(能力检测+三态徽标)+ 模拟路径(拖拽吸附四角、键盘等价、elementFromPoint 遮挡实测、alwaysOnTop force/auto 的 z 序对照);macOS 无机器面如实待 P2 |

三条 zh/en.mdx 各含**词汇血缘段**(矩阵格 id + SKOS 概念 + 方言表三层)——词表→条目的可追溯血缘是本试点的方法论验证。

## 二、接线(Wave B,编排方)

- 关系 9 条:evidence 全部目标条目 zh.mdx 逐字引文 ≤60 字符;**非镜像入向纪律**(round26 教训)执行:新条目各 2 出向 + 各 1-2 条来自非出向目标的入向(sheet↔popover 互为对照、command-palette→sheet、sheet→PiP);自查抓到并修复两处自伤(关系误落数组形成 popover 自指被构建断言拦下、漏写 sheet→pip 导致稀疏哨兵命中);
- 计数钉:verify-entries/verify-dist EXPECTED 清单、check-contracts(roster 252/census 250/ledger ×5/rows ×3/filter 57)、test-palette-search 252、test-mcp-server 断言 14(252/components 57/motion 49);
- 契约:`migrate --force-derived` 重派,2 签审 + **250 派生待审** = 252;账本 `debt:v18` 重生成 entries=252;
- 门禁工艺项:三条 promptTemplate.scene 字数超带(186/212/161)全部收紧入 50–130、补交互动词(点/切/拖)、scene 数值与 demo 实测对齐(popover offset 8px/箭头 10×10,原写 12px/6px 为作者笔误)。

## 三、fresh-eyes 三路复核(12 FAIL 全部修复)

| 判决 | 抓到的硬伤(全部修复) |
|---|---|
| A(sheet)15/18 | `.sht-stage` 自声明 CSS 变量整级覆盖 store 注入→cornerRadius/backdropBlur 调参零视觉(删除自声明+使用点 fallback);来源双死链(m3 sheets 页已撤下/Apple 旧域名)→实测换 200 链(bottom-sheets/overview、human-interface-guidelines/sheets) |
| B(popover)13/19 | 「~100ms 意图延时」五处声称未实现→真实现(setTimeout 100/160);RM 下开态挪锚浮层脱锚读数陈旧(global 0.01ms 过渡,双 rAF 重测兜底);dark 主题浮层近不可读(`--text-1` 全站不存在→实名 `--text`,**PiP 同型一并修**);checkbox 行 38px→min-height 44px;scene 数值与 demo 对齐 + 「换方位即时换边」措辞限定(场地容不下才贴角翻边) |
| C(PiP)12/15 | 遮挡假裁决:默认视口重叠中心 y=916 在视口外,elementFromPoint null 被当「被盖住」,force 档读出与 z 序相反的 ✗ → 采样点钳进「重叠区∩视口」、null 改判「无法判定」、scroll/resize 重采样;size 死参数(TIER_WIDTH 未接线)→ 选档写回 store;Firefox 支持主张过时→MDN BCD 151+ 已支持,四处改写(Safari 不支持/Baseline: Limited 维持) |

词表双源对齐(数据 owner 裁决):Evergreen=Side Sheet 机器面在册(Evergreen 词表实测),SKOS altLabel 保留,overlay.json 矩阵注记改为指向 SKOS(工作区+仓库双份同步)。

修复后定向复验:六处修复行为 Edge 实测(结果见 §四)。

## 四、终验

- **定向复验 9/9 全过、0 FAIL**(探针 `.scratch-report/r30-reverify.mjs`,可复跑):sheet cornerRadius 16px→0px / backdropBlur blur(8px)→blur(0px) 真实驱动;popover 意图延时 50ms 未弹/300ms 已弹、checkbox 44px(pop 开态)、dark 对比 ≈≥4.5:1(--text 实名后浅白 rgb(233,237,243) 对深底)、RM 开态挪锚浮层跟随(310,419→158,488);pip size 400→480 接线生效;遮挡裁决 force 稳定「小窗在上 ✓」无假 ✗;三页全程零 console error。
- 全链:第 1 轮止于 registry 门禁 54→57 钉(后半链未跑,当轮修复);第 2 轮暴露 check-visual 两张超阈(home-dark-360 0.110% = 首页计数文案 54→57/249→252;graph-dark 5.13% = +3 节点力导向重排)→ 双跑稳定性证明(20 张哈希逐字节一致)→ 选择性重锚 2 张+刷新记录载档;第 3 轮暴露 demo 门禁三条新条目全败(stage-no-change/tab-never-reached-panel——round25 分类教科书案例:默认态隐藏参数效果)→ 默认态可见化修复(popover 默认展开+读数常显 offset/钳制吸收;pip 默认模拟浮出;sheet 默认 dismissible+困焦按 modal 门控)→ 第 4 轮 **CHECK_ALL_EXIT=0、零 FAIL,check:demos 全站 252/252 通过、失败 0**。

## 五、下一步

1. E1 试点 12 run(协议已预注册,试点门不过不放量);
2. 表盘族术语速查表批量 SKOS 扩表(P-21);
3. round31 方向按试点复盘定:词表血缘段的读者价值评估(E2 检索集可加「条目血缘段」作为召回面)。
