# uiux-atlas Round 28 交付报告(V19 P2 第一波:浮层家族机器化 + OD-3 裁决落格 + fieldConfig 补抓,晋升入仓)

- 日期:2026-12-10
- 仓库:`F:/ZCodeData/UIUX/uiux-atlas`(分支 main;V19 词汇轨 P2)
- 交付性质:数据层晋升(六族矩阵 + OD 裁决后 SKOS),不改页面,dist 无变化,跳过 deploy
- 本轮由所有者四项下放授权驱动(「这种事情不要烦我,自行决定」),裁决台账:`F:/ZCodeData/UIUX/out/design-study/26-vocab-p1/decisions-owner-delegated.md`(OD-1~5)

---

## 一、三路产出(运行时崩溃/限额触顶两次中断后全部续跑完成)

| 路 | 产出 | 要点 |
|---|---|---|
| 浮层 JSON 化 | `matrix/overlay.json`:36 格全填(53 行含合并行) | 25a 散文示范照录转写;方言断言独立重跑 88 条全量(24 条降级待核对全部证实语料外,含 Bootstrap=Dialog→机器面 Modal 这类与 fresh-eyes 同型的发现);stats 机械重算 16/18/0/2,取代 25a 散文估算 26/8/2 |
| fieldConfig 补抓 | `domains-grafana-fieldconfig.json` + `gauge-backfill-2.md` | v13.4.0 registry+docs 10 文件入档(MANIFEST 233);30 格重判升 3(log-scale multi-series / log-scale bar chart / 100% stacked bar,docs 逐字档名);**两原理性发现**:gauge/bargauge/stat 面板无 FieldConfig 接口(表盘族无轴组)、error bar 核心面确认不存在 |
| OD-3 落格 | SKOS 12 概念改 + window-panel PiP 格落位 | DP-01~11 全部落格(resolution 字段可机器审计);PiP 按 CompactOverlay 机器面落 stacked 收录(争议-1、收录+1);DP-06 机械补边 node-graph related += timeseries/heatmap |

## 二、独立复核(fresh-eyes,八项清单)

**8/8 PASS、0 FAIL、判决「可晋升」**:overlay 照录忠实性(36 格双向对照)/ 方言回溯重跑(88 条,0 该降未降/0 乱降)/ stats 机械重算 / OD 落格抽查(裁决内容零改写)/ SKOS 引用完整性(127+272 零悬空)/ fieldconfig 字段逐字(registry 存档 35 项命中)/ window-panel 全表一致性 / 定义质量抽读。

复核观察 4 项(非阻塞)全部采纳修正:W-1 字段计数 11→12;O-1 overlay ②-②-③ 的 PiP 指针改为已裁决口径;O-2 stats_note 两处→三处;O-3 SKOS overlay 家族头补机械复核计数注记。修正后 JSON 合法、401 边断链 0。

## 三、晋升入仓

- `data/vocabulary/families/overlay.json`(新,六族齐)与 `window-panel.json`(PiP 落位版)、`concepts.json`(OD 落格版)晋升;
- `data/vocabulary/README.md` 更新(六族表 + OD 裁决可机器审计说明);
- `scripts/check-vocabulary.mjs` 扩六族:**44 项断言全过**(单跑);链内验证见 §四。

## 四、终验

第 1 轮全链(含六族门禁)一次全绿:`CHECK_ALL_EXIT=0`、零 `[FAIL]`;`check-vocabulary` 链内 PASS(6 家族 + SKOS / 44 项断言);build 563 页;demo 门禁相对基线零新增失败;dist 与 round27 同构,跳过 deploy 空发布;main 提交后按 OD-4 自动推送 origin 备份。

## 五、下一步(P2 继续)

1. **浮层家族试点接入图集条目**(P2 主目标):从 overlay.json 选 3-5 个高价值格(如 sheet 半模态、command palette 输入捕获、transient banner)转成图集条目——复用 P1 链路的契约/接线纪律;
2. **E1-E3 三因果实验协议设计**(E1 兼拍板粒度上限):有词表 vs 无词表的复刻命中率对照;
3. 表盘家族 JSON 化(按 OD-1 布尔修饰轴 480 格口径);
4. origin 备份随本轮提交自动推送(OD-4)。
