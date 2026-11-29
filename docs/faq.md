# FAQ · 列表搜索/排序与复刻 Prompt(22 号报告 §7 R2-5 · 机制批)

本批为机制基建:FilterBar 关键词搜索 + 排序下拉、PromptExport 折叠 FAQ。
`docs/liquid-theme.md` 只覆盖液体主题切换模块,与本批无关,故新增本文件。
每条目的 techniques / presets 数据填充明确延后下一批;本文件只描述机制口径。

## 一、FilterBar 关键词搜索(src/components/FilterBar.tsx)

- 匹配字段(全部子串匹配、大小写不敏感,needle 先 trim + lowercase):
  1. 条目 id(`EntryMeta.slug`,如 `styles/glassmorphism`);
  2. 双语名:英文名 `name` + 中文名 `nameZh`;
  3. 别名 `aliases`(schema.json `aliases` 字段,经 `src/lib/metas.ts` 同源透传);
  4. 一句话简介 `tagline`(中英双语均参与)。
- 命中层级(relevance 排序与搜索共用):名称/id = 3 > 别名 = 2 > 简介 = 1;0 = 不命中。
- 与既有分类(来源体系)/体系/星级(参数化程度)/按技法过滤 AND 组合;
  结果计数(`.filter-count`)与空态文案按 AND 后的结果集如实更新。
- 状态持久化双层(与既有三维过滤同法):URL query `?q=…&sort=…`
  (`history.replaceState`,不入历史栈)+ sessionStorage 按页面路径回退
  (`atlas-filter:<pathname>`);SSR/水合前恒空关键词 + 相关度。

## 二、FilterBar 排序下拉

| 选项 | 语义 |
| --- | --- |
| 相关度(默认) | 无关键词 = 站内策展序(`listEntryMetas` 序);有关键词 = 命中层级降序,同层保持策展序 |
| 名称 | 本站语言展示名字典序(zh 站按 `nameZh ?? name` 的 zh collation;en 站按 `name`),同值回退策展序 |
| 星级 | 参数化程度降序 3→1,同星级回退策展序 |

- DOM 重排逐 `.entry-grid` 容器进行:components 分组页排序发生在各 subgroup
  网格内部,分组结构不动;被过滤隐藏的卡同步参与排序(恢复显隐时位置一致)。
  默认态(相关度 + 空关键词)零 DOM 操作。
- 排序键经白名单校验(`relevance | name | star`),非法值回退相关度。

## 三、PromptExport 折叠 FAQ(src/components/PromptExport.tsx)

原生 `<details>/<summary>`,四问,双语来自 `src/i18n/ui.ts`(`entry.faq*`)。
措辞契约(改文案须同步更新此处):

1. **为什么用 Prompt 复刻** —— Prompt 是结构化规格(参数快照 + 目标 + 验收要点),
   可迁移到任何 agent / 技术栈;站点示例代码只是其中一种 React 实现。
2. **复刻不像怎么办** —— 逐条对照参数快照与验收要点排查(数值最易被 agent 改写),
   验收要点当核对清单;可用「分享参数链接」回站对照;微调参数而非重写描述。
3. **参数与 Prompt 的关系** —— Prompt 由当前参数快照实时生成,复制到的永远是
   当前调节结果;预设篇为确定性快照(同预设恒同文);正确顺序 = 先调参再复制。
4. **徽章「未验证」意味着什么(如实)** —— 「未验证」= 该条目复刻 Prompt 还没跑过
   机检复刻夹具(`scripts/verify-prompt-test.mjs`,逐条对照 n/n),仅此而已,
   **不代表效果差或不能用**;「已验证 n/n」= 机检逐条命中,方法链在徽章悬停提示里
   可复跑。与列表卡/条目页三态徽章同一口径,不虚报。

主按钮文案「复制复刻 Prompt」/「Copy replication prompt」为产物校验标记
(`scripts/verify-dist.mjs` 逐字依赖),FAQ 改版不得触碰。

## 四、边界与延后项

- 条目 `techniques` / `presets` 数据填充延后下一批:此前「按技法」维自然空转
  (下拉只剩「全部」),预设行不渲染;搜索/排序不依赖这两项数据,本批即生效。
- sessionStorage 不可用(file://、隐私模式)时仅 URL 层持久化,与既有过滤一致。
