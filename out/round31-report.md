# uiux-atlas Round 31 交付报告(round31:第二波浮层试点上站 + C 级清理 + E1 全量生成)

- 日期:2026-12-11
- 仓库:F:/ZCodeData/UIUX/uiux-atlas(分支 main;round31-plan.md 三线并行)
- 站点条目:252 → **255 条**(components 57 → 60);dist 575 页

---

## 一、浮层试点第二波:三新条目

| 条目 | 词表血缘 | 教学核心 |
|---|---|---|
| `components/notification` | overlay ②-③-② + SKOS notification + DP-01/OD-3 归类出入照录 | 堆栈栈真实工作(maxStack 溢出挤出最旧);persistMode 切换现场改判 O3①/O3② 格语义(sheet dismissMode 同款手法);autoDismissMs 计时真实 |
| `components/lightbox` | overlay ①-④-② + 同格 full-screen dialog 划界(页面级流程 vs 媒体接管+翻页)+ SKOS lightbox(broader=overlay/related=full-screen-dialog/altLabel 空=负核验照录) | 全屏接管(V17 退役 HeroGlassDemo 的概念继承者);翻页 ←→ 键盘等价;Esc 关闭+焦点归还;fitMode contain/cover 黑边可见 |
| `components/context-menu` | overlay ②-②-①(坐标锚,浮层家族 O2=② 唯一代表格)+ 选区菜单同格注记 + 负核验照录(radix 6 包无 context-menu 包) | 右键+Shift+F10 双路径唤起同一菜单;坐标锚贴边翻转;APG roving tabindex/Home/End/Tab 即关 |

接线:关系 9 条(三新条目各 2 出向 + 非镜像入向:popover→notification/sheet→lightbox/popover→context-menu;context-menu 的 CONTEXT_MENU_2 从 popover 改指 modal 消除镜像去重吞并)。

## 二、C 级四项执行

| 项 | 删行/减行 | 关键证据 |
|---|---|---|
| C1 archive 四件退役 | -745 行 | 四件链外零依赖闭环(审计 §1 ①-④);全仓 grep 零残留;out/ 档案保留 |
| C3 captureManifest defaults | **-8,750 schema.json 数据行** | 净室 worktree 双侧:astro check 0 error + 504 页 dist HTML 逐字节恒等 + 510/510 内嵌串恒等;single-point DEFAULT_CAPTURE_MANIFEST 于 interaction-contract.mjs |
| B5 relations 紧凑化(上轮已完成) | -4,745 行 | graph.json sha256 字节恒等 |

C2 theme-fx 表驱动 / C4 ParamPanel 拆文件:待下一轮。

## 三、E1 全量实验(协议 v1.1)

- **协议修订**:experiment-protocol-v1.1.md(371 行)——任务集向前沿倾斜 5 常规件换血(PiP/sheet-detents/glassmorphism/css-random/gap decorations);探针加严 4 项(S2 焦点契约进主判据/minGap 冻结/ARIA 状态/P 表同步);试点校准记录 §R0-R6;v1.0 原文不动作预注册存档。
- **材料**:60 run 盲化完成(e1-v11/runs/R01-R60;确定性洗牌;切片机械拼装+词表 SHA 钉住;枚举外探针零碰撞)。
- **生成**:60 独立代理分 6 批并行(10/批);全部落地。

## 四、接线与门禁

- registry 三口径 60(generate/verify/EXPECTED);计数钉 255/253/60;debt ledger 255;
- 稀疏 0;推荐来源分布 curated=483/path-next=22/reverse=251/path=6/recipe=3;graph.json 708,100B;
- 独立抽验三新条目 captureManifest vs DEFAULT:如实记为自定义(非默认模板),2 条自定义(login-form-mascot/pointer-guide-expression)+ 3 条新条目共 5 条非默认,其余 250 条默认化。

## 五、终验

第 1 轮全链(含 round31 三新条目首次过全站 demo 门禁):【回填——终验落地后】

## 六、下一步

1. E1 v1.1 盲评评分 → 解盲统计 → 词表增益 Δ;
2. B5 第二波=_relations.parts 元组化推进至 15 分件全部(第一波只做了 part-refresh.ts 样板验证);
3. round32 方向待 round31 报告审阅后定。
