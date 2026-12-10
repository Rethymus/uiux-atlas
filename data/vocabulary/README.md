# data/vocabulary — V19 设计词汇受控词表(首版入库)

V19「设计词汇与细节全补全」轨 P1 阶段的已复核产物。宪章与轴定义见工作区研究档案(仓库外):

- 章程:`F:/ZCodeData/UIUX/out/design-study/25-vocab-charter.md`
- 轴草案:`F:/ZCodeData/UIUX/out/design-study/25a-vocab-axes.md`(浮层/表盘两示范家族的逐格全文在此,本目录五族为其机械提取延展)
- P1 工作目录:`F:/ZCodeData/UIUX/out/design-study/26-vocab-p1/`(提取语料、复核报告、SKOS 简报)
- 语料缓存:`F:/ZCodeData/UIUX/.research-cache/vocab/`(MANIFEST 含全部工件的来源 URL/SHA-256)

## 文件

| 文件 | 内容 |
|---|---|
| `concepts.json` | SKOS core 简表首版:126 概念 / 385 altLabel(方言)/ broader·related·relatedMatch 边 / 11 条争议注记(**已按裁决台账 OD-3 全部落格**,resolution 字段可机器审计)/ 26 条待核对方言(零入表) |
| `families/display.json` | 家族三:显示——54 格(S1 内容拓扑 × S2 密度 × S3 媒体形态) |
| `families/input.json` | 家族四:输入——30 格(I1 值域 × I2 操纵模态 × I3 校验时机) |
| `families/feedback.json` | 家族五:反馈——10 格(F1 阶段 × F2 阻断性) |
| `families/navigation.json` | 家族六:导航——20 格(N1 层级范围 × N2 形态) |
| `families/window-panel.json` | 家族七:窗口面板——25 格(W1 停靠拓扑 × W2 窗构角色;PiP 格已按裁决台账 OD-3/DP-05 落 stacked 收录) |
| `families/overlay.json` | 家族一:浮层——36 格(O1 模态性 × O2 锚定 × O3 持久性;25a 散文示范的机器化,88 条方言断言独立复核 0 FAIL) |
| `families/dial.json` | 家族二:表盘——**480 格**(OD-1 布尔修饰轴口径:G1 读数意图 × G2 刻度几何4值 × G3 指示件拓扑 × G4 更新语义 × G5 区带修饰;71 收录/363 有据不适用/38 待提取/1 让渡/7 争议;8 项独立复核全过) |

## 格(states)语义

- `收录`:术语格,必带 `term` + 双语 `definition` + `dialects[]`(方言断言全部可回溯到冻结语料,回溯校验见 `scripts/check-vocabulary.mjs` 同目录工作区版 `26-vocab-p1/review/verify-matrix.mjs`)
- `有据不适用`:给出依据(标准/平台习惯法/几何逻辑)
- `待提取`:语料里应有据可查、本批未取得,不编造
- `cross-ref`:该格由其他家族覆盖,`crossRef` 字段给指针
- `争议`:轴映射存在定义分歧,`note` 说明,SKOS 阶段裁决

同一 `id` 允许多行(同格第二词/合并行,25a 口径);`stats` 按**格**(每 id 首行主判定)计数,`total` = 唯一格数 = 轴值笛卡尔积。

## 再生纪律

本目录数据由仓库外工作区 `26-vocab-p1/` 的提取与填格流程产出,复核(fresh-eyes 独立校验,FAIL=0)后手工晋升入库;**不要在本目录直接手改术语/方言**——改工作区、复核、再晋升。门禁 `pnpm run check:vocabulary` 校验:模式形状、笛卡尔积覆盖、stats 自洽、三态纪律、SKOS 引用完整性与双语齐全。

上游待办(工作区侧):Grafana `fieldConfig` schema 抓取(14 格升降系于此)、表盘 31 待提取格的 ISA-101/SCADA 补充语料、浮层/表盘两示范家族 JSON 化(P2 试点前置)。
