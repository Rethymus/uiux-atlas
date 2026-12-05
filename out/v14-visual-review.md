# V14 犀利视觉评审与取舍台账

- 日期：2026-12-04
- 评审对象：首页桌面/移动、Selection Lab、登录角色、指针向导、Selection Lab 配方、components 列表与知识图谱。
- 方法：先看 1440×900 与 390×844 实拍，再对照 Selection Lab 的 720 帧确定性状态、导航/指针行为门禁与 91 项浏览器无障碍检查；不只以“能构建”作为通过标准。
- 评分：1–10 分；<8 必须修复；P0/P1 未闭环不得交付。

## 1. 实拍评分

| 对象 | 层级 | 排版 | 间距 | 材质具体性 | 动效因果 | 移动构图 | 结论 |
|---|---:|---:|---:|---:|---:|---:|---|
| 首页桌面 | 9 | 9 | 9 | 8 | 9 | 8 | 通过 |
| 首页移动 | 8 | 8 | 8 | 8 | 8 | 9 | 通过 |
| Selection Lab | 9 | 9 | 9 | 8 | 9 | 8 | 通过 |
| 登录角色 | 9 | 8 | 9 | 9 | 9 | 8 | 通过 |
| 指针向导 | 8 | 8 | 8 | 8 | 9 | 8 | 通过 |
| Selection Lab 配方 | 9 | 9 | 9 | 8 | 8 | 9 | 通过 |
| components 列表 | 8 | 8 | 8 | 8 | 8 | 8 | 通过 |
| 知识图谱 | 8 | 8 | 7 | 7 | 8 | 7 | 通过（信息密度固有，筛选用户路径补偿） |

## 2. 批判与修复

### P0/P1

- 无。

### P2 及已闭环

1. **移动端 hero 静态预览曾读作空渐变盒**：原预览只有渐变与标签，缺少“玻璃卡”本体，视觉承诺与内容不一致。已加入半透明微卡、标题、两行正文与 Action 按钮，保持 `aria-hidden`，不新增交互。
2. **Selection Lab 配方误用 Tabs 语义**：三个模式按钮原先声明 `role=tablist/tab` 却没有对应 tabpanel，读屏语义不完整。已改为 `role=group` + `aria-pressed`，模式选择是互斥动作而非面板切换；首页 Selection Lab 仍保留完整 APG Tabs。
3. **移动端主 CTA 触控高度不足**：实测 `.hero-open` 约 42.8px，低于 44px 红线。已补 `min-height:44px`，浏览器门禁复测通过。
4. **指针舞台留白偏多**：桌面指针向导舞台有大面积网格负空间。裁决为保留：该条目教学核心是“指针位移与命中不变”，需要可观察空间；不添加无意义装饰填充。
5. **图谱信息密度高**：247 节点在单屏内偏密，但标题/id 筛选、键盘焦点高亮与文本关系清单提供补偿；布局门禁确认资源外节点带不越 viewBox。

## 3. Adopt / Adapt / Reject

| 来源 | 决策 | 本项目落点 |
|---|---|---|
| uberdesigner.ai 的 prompt 分层与 theme-pour 叙事 | Adapt | 只借“目标→场景→规格→验收→录制”结构，不复制原文、角色或画面。 |
| Apple HIG 动效目的、可中断、reduced-motion | Adopt | 主题 pour、指针 guide、Selection Lab 均要求因果、停止与静态降级。 |
| TDesign / Arco / Semi 的 token 与状态层纪律 | Adapt | 复用既有语义 token，不新增平行配色或组件状态。 |
| Material 3 Expressive 的导航与形状表达 | Adapt | V13c 导航/标签条目承担，不在全站堆叠夸张形变。 |
| json-render 的受约束生成思路 | Adopt（接口层） | 由 schema、DTCG、Prompt v2 与 registry 提供可消费契约。 |
| stock mascot、通用玻璃卡、无意义弹簧 | Reject | 登录角色为原创 Moth Courier；禁止角色替代表单语义。 |

## 4. 自动化证据

- `check:visual`：16 页，双跑 16/16 sha256 一致，基线对比 0 变化像素。
- `check:readme-shots`：9 页，双跑 9/9 sha256 一致，基线对比 0 变化像素。
- `check:selection-lab`：21/21。
- `check:nav-fx`：15/15。
- `check:v14-recorders`：17/17。
- `check:v14-a11y`：91/91。
- `check:a11y-static`：557/557 页，0 违规。
- `check:contrast`：12/12。
- `check:perf`：46/46。
- `check:layout`：65/65。
- `check:graph`：37/37。
- `check:demos --all`：247 条，216 通过 / 31 既有 `stage-no-change` / 0 新增失败 / 0 harnessErrors；`components/drawer`、`motion/smooth-craft`、`type/tabular-numbers` 三条既有缺陷已消除。
- `check:all`：2026-12-04 全链完成，最终 `check:demos` 返回 PASS；完整日志归档为 `out/v14-check-all.log`。
