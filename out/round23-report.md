# uiux-atlas Round 23 交付报告

- 日期:2026-11-29
- 仓库:F:/ZCodeData/UIUX/uiux-atlas
- HEAD(git 实跑):`91d0a63 feat: R1 全量 — 剩余条目 promptTemplate.scene 全量铺开(四层复刻 Prompt 全站覆盖);五条终修(措辞向 Demo 实况对齐);README 校准`;上一位 `ca3810e docs: R1 交付报告归档(round21)`
- 素材来源:`node scripts/verify-entries.mjs` 本会话实跑、`git -C F:/ZCodeData/UIUX/uiux-atlas log --oneline -2` / `git show` 本会话实跑、复核阶段备注转录(凡转录均显式标注)

---

## 一、六路撰写与复核结论

**规模口径(git 实测)。** 终修提交 91d0a63 触及 `src/content/entries/**/schema.json` 共 204 个(`git show --name-only --pretty=format: 91d0a63 | grep -c "schema.json"` = 204);其中 `motion/demo-clock` 为整条新增(`git show --name-status` 中 schema.json / zh.mdx / en.mdx / demo/Demo.tsx 均为 A 状态),故 **既有条目 scene 铺开 = 204 − 1 = 203 条**,即六路撰写的口径;同提交另有 103 个 schema 新增 `"interface"` 行、6 个 mdx(demo-clock 与 theme-toggle-morph、theme-turbulence-edge 各 zh/en)、README 双语校准。

**复核结论(阶段备注转录 + 本会话抽查)。** 第一轮复核 5/5 verdicts ok;**第二轮:未进入(第一轮已全部通过)**。复核过程中修订写入落在复核中段——5 个 schema.json 的 mtime 为 2026-11-29 12:30:00(doherty)至 12:31:07(bento-grid),本会话 `ls -l --time-style=full-iso` 实测一致;复核者首轮 scene dump 曾捕到修订前文本,遂重读终稿并以双次 md5sum(哈希一致、距最后一次写入 >3 分钟)确认稳定后,verdict 全部基于修订版给出。5 条的 zh.mdx / en.mdx / Demo.tsx 自 2026-11-21~24 后未再改动(本会话 mtime 实测:icon 11-21、bento 11-21、doherty 11-22、empty 11-21~23、grid-math 11-24),读取结论仍然有效。

**终修 5 条逐条结论(scene 现文本会话重读,与 Demo 源码核对):**

| 条目 | 终修要点 | 本会话核对 |
|---|---|---|
| components/empty | 「清空数据」改为真实「示例数据」按钮;12px 间距改 10px、卡身无圆角 | scene zh 118 字/en 99 词,现文「点击『示例数据』……间距 10px,卡身无圆角」 |
| components/icon | 「图标与文字一并变红」改为标签保持灰字,currentColor 联动注明见正文 | 现文「标签文字保持灰字不变——currentColor 联动写法见正文」 |
| styles/bento-grid | 悬停上抬 2px 如实标注 demo 未演示,归属正文生产建议 | 现文「上抬 2px 加深阴影属正文生产建议,demo 未演示」 |
| layout/grid-math | 列宽读数改 44.67px@1440 / 38px@1280;杜撰告警移除;「塌陷 ≤ 0」「槽过宽」为源码逐字 | `demo/Demo.tsx:107-108` 原文即「塌陷 ≤ 0」「(槽过宽:/ gutter too wide)」 |
| principles/doherty-threshold | 陈旧阈值刷新语义与 Demo 订阅行为对齐 | `demo/Demo.tsx:128-134` subscribe 仅回写 feedback,`:138` 渲染期读一次 delay,`:195` 阈值判断——「拖动只改数值,达标行要等下次点击批准或切策略才刷新」与实况一致 |

## 二、scene 全覆盖口径与验证方式

**口径。** 判定对象为 5 条终修的 promptTemplate.scene zh/en 修订终稿(路径:`src/content/entries/<条目>/schema.json` 之 `promptTemplate.scene`);比对源为 15 个文件——5 条各自的 zh.mdx、en.mdx、demo/Demo.tsx——加上 schema 参数范围(滑杆区间、断点、色值等)。

**四项检查(阶段备注转录):**
1. **scene-vs-source 一致性**:15 个源文件全量比对 + 参数范围核对;首轮抓到的全部不一致均在终修中修复(见上表)。
2. **字数 50–130**:en 按空白分词 96–117 词、zh 按 CJK 字符 106–122 字;分词器 jieba 不可用,因两项指标均在区间内,分词歧义不影响判定。
3. **数值 + 交互动词齐备**:10 个文本(zh/en × 5)全部含数值与交互动词。
4. **连续 12 词原创性**:对每条 en scene 做 12 词滑窗,比对 412 个 uberdesigner 缓存文件(blog/templates/tools JSON + 补充 txt)归一化后的 228,173 个 12-gram,5 条全部 0 命中;zh 侧与该缓存比对无意义——缓存含 0 个 CJK 字符(已验证),该侧视为未验证(见第四节)。

**本会话复跑(非转录):**
- 字数:上述 5 条 zh CJK=118/111/106/110/122,en words=99/96/114/106/117,区间 zh 106–122、en 96–117,全部在 50–130 内,与阶段备注数字一致。
- 逐字核对:`grep -n "38\|44.67" layout/grid-math/*.mdx`、Read `grid-math/demo/Demo.tsx:100-119`、Read `doherty-threshold/demo/Demo.tsx:122-165`,结果见第一节表格。
- mtime:`ls -l --time-style=full-iso` 实测 5 个 schema.json 与 15 个源文件,支持"修订写入落在复核中段、源文件未动"的时序判断。md5 双测为复核会话记录,本会话不复现其时间间隔条件。

## 三、门禁实测(计数以实跑为准)

命令与输出(F:/ZCodeData/UIUX/uiux-atlas 下实跑,共执行两次,结果一致):

```
$ node scripts/verify-entries.mjs
  ok: entry inventory matches expected 225 entries
  ok: techniques vocabulary: 196 ids parsed from src/data/techniques.ts (closed 100–200, uniqueness enforced)
  ok: components: 37/37 entries present (missing-check enforced)
  ok: icons: 12/12, dataviz: 12/12 entries present (missing-check enforced)
  ok: principles: 19/19 entries present (missing-check enforced)
{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}
verify-entries: PASS
```

- **problems: 0,PASS**。notices 102 条均为 informational(试点期口径,非失败):101 条「promptTemplate.scene present but promptTemplate.interface missing」+ 1 条 `materials/soft-glow-glass.promptTemplate.scene.zh: word count 138 outside 50–130`。
- 101 条 interface 缺口经独立清点脚本交叉核对(`node` 遍历 225 个 schema 统计 scene 有/interface 无),与门禁清单集合逐一相同(diff 仅分隔符/排序差异)。
- 现状:225 条 scene 全覆盖;scene+interface 124 条(试点 20 条 motion + 本提交新增 103 条 + 新增条目 demo-clock),缺口 101 条。

## 四、无法机器验证项

1. **zh 侧原创性未验证**:比对语料 412 个缓存文件含 0 个 CJK 字符,zh scene 与其比对是空集上的操作,只能记为"未验证",不得记为"通过"。
2. **zh 字数的分词级校验未做**:jieba 不可用,现按 CJK 字符计数;因两口径均在区间内,判定不受影响,但分词级精度缺失属实。
3. **渲染观感与交互手感**:悬停、动效流畅度、体感延迟等运行时表现不在本轮机器检查范围;本 ask 内亦未实跑任何 Demo(demo-clock 等新增条目仅有门禁静态断言)。
4. **md5 稳定性双测**为复核会话记录(双测间隔 >3 分钟),本会话无法复现同一时序条件,仅能确认当前读取到的文本即终稿。
5. **12-gram 原创性检查本身**未在本会话重跑,数字(412 文件 / 228,173 12-gram / 0 命中)系阶段备注转录。

## 五、后续建议

1. **修正 grid-math mdx 陈旧读数**:`layout/grid-math/zh.mdx:60、:76` 与 `en.mdx:60、:76` 仍写 38px@1440/24(演示台实测 (1440−368)/24≈44.67px),且 mdx 全文无 44.67;与 scene 不一致,建议随下一提交对齐。
2. **收敛 grid-math scene 的 auto-fit 措辞**:「与渲染对拍」略强于 `demo/Demo.tsx:111-112` 实际的"预估列数 → 实宽 realized 读数"展示,建议改为「与实宽读数对拍」级别的表述。
3. **收口门禁 notice**:补齐 `materials/soft-glow-glass` zh scene 字数(现 138,超 50–130);101 条 interface 层缺口按试点四层结构排期,并将字数校验从 notice 转为正式 problem 项的时机一并评估。
