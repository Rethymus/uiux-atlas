# uiux-atlas Round 27 交付报告(V19 词汇轨 P1 收口:提取 1,087 组件 + 七家族矩阵 + SKOS 词表首版入仓)

- 日期:2026-12-10
- 仓库:`F:/ZCodeData/UIUX/uiux-atlas`(分支 main;长期委托宪章 HANDOVER §0.5 下的第一个大轮里程碑)
- 交付性质:**数据层入库**(data/vocabulary + 新门禁),不改页面;dist 无变化,故本轮不做 deploy(站点内容与 round26 完全一致,跳过空发布)
- 产物分两层:**工作区研究档案**(仓库外,`F:/ZCodeData/UIUX/out/design-study/26-vocab-p1/`)+ **仓库数据层**(`data/vocabulary/` + `scripts/check-vocabulary.mjs`)

---

## 一、P1 提取(subagent 三路,零编造纪律)

| 路 | 产出 | 关键点 |
|---|---|---|
| A 组件 API 面 | 12 家厂商 **1,087 组件**(847 带 props 面;npm tarball → .d.ts) | shadcn 无 props 面属设计事实如实留空;base-ui 86 part/chakra 54 Ark 包装逐项列缺口 |
| B 标准与模式 | APG 30 模式 / WHATWG 111 元素 / OpenUI 54 概念 + **251 别名映射** / 三家 tokens 分类面 | 抓出 OpenUI 官方 Toast/Alert 映射与章程示例冲突(交 SKOS 裁决) |
| C 专业域 | Grafana 28 panel(v13.4.0 tag)+ 窗口解剖 **89 术语**(四源) | ISA-101 购买页、ARINC 661 全 widget 清单按"不编造"纪律如实 pending |

抓取全程 https + host 白名单 + SHA-256,MANIFEST 追加 155 工件零重复;仓库零触碰。

## 二、矩阵首填(subagent 三路 + fresh-eyes 独立复核)

五族 **139 格**(显示 54 / 输入 30 / 反馈 10 / 导航 20 / 窗口面板 25)+ 表盘回填(31 待提取格:升格 1 = threshold-band-gauge,余 30 如实保持并定位下一最小高价值抓取点 = Grafana fieldConfig schema)。

独立复核(R,七项清单):格覆盖/stats 自洽/cross-ref 指针/三态纪律/gauge 一致性/定义质量六项 PASS;**方言断言全量重跑 483/486 揪出 3 条无本源方言**(Semi=Alert、Lion=Breadcrumb、Showcase Tabs 错挂 Lightning)→ 全部按语料修正(Semi=Banner、剔除 Lion、Auth0 Styleguide 归属),复跑 **487/487 全过、FAIL=0**。复核价值实证:D2/D3 自报全过与独立重跑不符,以独立重跑为准。

区带轴数学(供拍板项 D2):布尔修饰口径 480 格(+180,有意义叠加 180 格)显著优于独立值口径(区带块不适用率 81.7%、叠加组合 0 格)。

## 三、SKOS 词表首版(subagent E + 引用完整性重验)

**126 概念 / 385 方言 altLabel / 127 broader + 272 related + 83 relatedMatch 边 / 11 争议(含 2 个新机器面发现:Switch←Toggle 撞名、tooltip 跨层映射)/ 26 待核对零入表**。八字段简表(D1 拍板项取 SKOS core 起步,留全量升级口);双挂词按 25a 判词处理(knob/toast/menubar/tabs/command-palette 等 8 例);争议只标注不静默裁决。修复带入的 3 条坏方言后重验:**399 边断链 0,JSON 合法**。

## 四、入仓形态(本轮交付物)

- `data/vocabulary/concepts.json`(147KB)+ `families/{display,input,feedback,navigation,window-panel}.json`(共 165KB):含 README(来源/格语义/再生纪律——**工作区改、复核、再晋升**,不在仓库手改术语)
- `scripts/check-vocabulary.mjs`:38 项断言(模式形状/笛卡尔积覆盖/stats 自洽/三态纪律/SKOS 引用完整与双语齐全),证明落 `out/vocabulary-proof/summary.json`;接入 `check:all` 链(verify-registry 之后)
- 数据修复随晋升带入:window-panel 格状态拼写归一(crossRef→cross-ref,2 行)

## 五、终验

第 1 轮全链(含新门禁)一次全绿:`CHECK_ALL_EXIT=0`、零 `[FAIL]`;`check-vocabulary` 链内 38/38 PASS;build 563 页;`check:demos` 全站 249 条相对基线零新增失败;`check-visual` 主 20 张 + README 9 张全过(数据层不改页面,dist 与 round26 逐字节同构,故跳过 deploy 空发布)。

## 六、下一步(P2)

1. 浮层家族 JSON 化(25a 散文表格 → 机器格式)+ 浮层家族试点接入图集条目;
2. 三因果实验立项:E1 复刻命中率对照(词表辅助 vs 无)/ E2 中文模糊描述检索召回 / E3 消融(去轴/去 altLabel/去定义)——E1 兼拍板项粒度上限;
3. 工作区补抓:Grafana fieldConfig schema(14 格)、ISA-101/SCADA 语料;
4. 拍板项回询(带证据):D2 区带轴口径(480 格数学)、D3 窗口态第三轴与 MDI/SDI、DP-01~11 争议裁决口径。
