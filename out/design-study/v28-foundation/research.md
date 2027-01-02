# V28 · 设计体系的地基层:间距刻度与断点

> 全文结构:§0–§5 调研底稿(一手抓取日 2026-12-25,只写抓到过的数值与原句);§6 来源新鲜度审计;§7 接线与移动端补修;§8 实跑读数;§9 范围与遗留。决策流水见同目录 `decisions.tsv`,逐条可对时。
> 原始页面文本缓存在 `F:/ZCodeData/UIUX/.research-cache/foundation-v28/raw/`(仓外,不入库);门禁日志、探针与一次性脚本在同目录的上一级 `tools/` 与 `*.log`(仓外)。
> 起因:一篇社交帖主张「把六家官方设计规范做成 Skill」,并点名间距刻度与断点。站内 `layout` 分类
> 17 条全是 CSS 技术,没有以这两样为主角的条目。

## 0. 抓取方法(如实)

- 纯服务端渲染的页面(Atlassian、Ant Design、Carbon、Android 开发者文档)用 curl 直接取 HTML 去标签。
- 纯 JS 渲染的页面(M3、Apple HIG)用项目自带的 `scripts/lib/shot.mjs` 起无头 Edge 渲染后取 `innerText`。
  Apple 的页面永远到不了 networkidle,改为 `domcontentloaded` 加固定 6 秒沉降。
- 只读文字,不读图。**官方只在图里给的数值,本文一律按「未公布」处理**,不从图里目测。

## 1. 间距刻度:四家公布,两家没有

### 1.1 IBM Carbon

来源:<https://carbondesignsystem.com/building-blocks/foundations/spacing/overview>(旧地址 `/guidelines/spacing/overview/` 重定向到它)。

| Token | rem | px |
| --- | --- | --- |
| `$spacing-01` | 0.125 | 2 |
| `$spacing-02` | 0.25 | 4 |
| `$spacing-03` | 0.5 | 8 |
| `$spacing-04` | 0.75 | 12 |
| `$spacing-05` | 1 | 16 |
| `$spacing-06` | 1.5 | 24 |
| `$spacing-07` | 2 | 32 |
| `$spacing-08` | 2.5 | 40 |
| `$spacing-09` | 3 | 48 |
| `$spacing-10` | 4 | 64 |
| `$spacing-11` | 5 | 80 |
| `$spacing-12` | 6 | 96 |
| `$spacing-13` | 10 | 160 |

原句:

- "The Carbon spacing scale complements the 2x Grid and typography scale by using multiples of two, four, and eight."
- "Are spacing tokens responsive? No, the tokens themselves do not change values based on the screen size. However, it is acceptable at page breakpoints to jump a step(s) on the spacing scale to fit spacing needs (i.e., at 1440 px `padding-right: $spacing-05` but at breakpoint 768px `padding-right: $spacing-03`)."
- "There are always exceptions to the rule, but deviating from the spacing scales should be avoided whenever possible."

### 1.2 Microsoft Fluent 2

来源:<https://fluent2.microsoft.design/layout>(`/spacing` 是 404,刻度表在 layout 页的 "Global spacing ramp")。

| Token | 值(Web React 单位为 px) |
| --- | --- |
| `sizeNone` | 0 |
| `size20` | 2 |
| `size40` | 4 |
| `size60` | 6 |
| `size80` | 8 |
| `size100` | 10 |
| `size120` | 12 |
| `size160` | 16 |
| `size200` | 20 |
| `size240` | 24 |
| `size280` | 28 |
| `size320` | 32 |
| `size360` | 36 |
| `size400` | 40 |
| `size480` | 48 |
| `size520` | 52 |
| `size560` | 56 |

原句:

- "The base unit is four pixels which allows a scale of supported sizes. A 4x system reduces confusion while being easy to implement."
- "To create consistency, the ramp includes values that fall outside of the four pixel units. The values 2, 6, and 10 account for extra padding in the Fluent icons and help to align the icons to the four pixel grid. Space is measured from an element's bounding box."
- "In iOS, values are measured in points (PT), in Android, density-independent pixels (DP), and in Web React, pixels (PX)."

Web 令牌名(另一来源,<https://raw.githubusercontent.com/microsoft/fluentui/master/packages/tokens/src/global/spacings.ts>,
每个值各有 horizontal / vertical 两个变体):`XXS` 2px、`XS` 4px、`SNudge` 6px、`S` 8px、`MNudge` 10px、`M` 12px、`L` 16px、`XL` 20px、`XXL` 24px、`XXXL` 32px。Web 令牌到 32px 为止,设计站的刻度到 56px。

### 1.3 Atlassian

来源:<https://atlassian.design/foundations/spacing/>

| Token | 基准倍数 | rem | px |
| --- | --- | --- | --- |
| `space.0` | 0× | 0 | 0 |
| `space.025` | 0.25× | 0.125 | 2 |
| `space.050` | 0.5× | 0.25 | 4 |
| `space.075` | 0.75× | 0.375 | 6 |
| `space.100` | 1× | 0.5 | 8 |
| `space.150` | 1.5× | 0.75 | 12 |
| `space.200` | 2× | 1 | 16 |
| `space.250` | 2.5× | 1.25 | 20 |
| `space.300` | 3× | 1.5 | 24 |
| `space.400` | 4× | 2 | 32 |
| `space.500` | 5× | 2.5 | 40 |
| `space.600` | 6× | 3 | 48 |
| `space.800` | 8× | 4 | 64 |
| `space.1000` | 10× | 5 | 80 |

原句:

- "Our spacing system is built around a base unit of 8 pixels."
- "Each spacing value is a multiple of the base unit and ranges from 0px to 80px"
- "For example, space.200 is 200% of the size of the base unit, therefore represents 16px."
- 负值:"negative values from space.negative.025 to space.negative.400 (-2px to -32px)"

用途分层(同页,官方给出的唯一一家按用途分档):

| 档 | 令牌范围 | 官方举例 |
| --- | --- | --- |
| Small values 0px to 8px | `space.0` 到 `space.100` | 小图标与文字之间的间隙;小组件(badge、图标按钮、表格单元)的内边距;重复元素之间的间隙(按钮组);输入组件内部的内边距;卡片内元素之间的纵向间距;触发器与浮层之间的间隙 |
| Medium values 12px to 24px | `space.150` 到 `space.300` | 较大组件(按钮)的内边距;头像或大图标与内容之间的间距;卡片内元素的纵向间距;密度较低或较大组件内条目之间的间距 |
| Large values 32px to 80px | `space.400` 到 `space.1000` | 页面内容之间的空间(页顶到页眉);较大内容块内部的对齐 |

### 1.4 Ant Design

来源:<https://ant.design/docs/react/customize-theme>(令牌表)与 <https://ant.design/components/space>(三档尺寸,文字未给像素值,故不引用数值)。

| 令牌 | 默认值 | 令牌 | 默认值 |
| --- | --- | --- | --- |
| `marginXXS` | 4 | `paddingXXS` | 4 |
| `marginXS` | 8 | `paddingXS` | 8 |
| `marginSM` | 12 | `paddingSM` | 12 |
| `margin` | 16 | `padding` | 16 |
| `marginMD` | 20 | `paddingMD` | 20 |
| `marginLG` | 24 | `paddingLG` | 24 |
| `marginXL` | 32 | `paddingXL` | 32 |
| `marginXXL` | 48 | — | — |

Ant 没有单 unique 的「间距刻度」页;上表是 margin 与 padding 两组令牌的并集:**4、8、12、16、20、24、32、48**。

### 1.5 Apple HIG:未公布刻度

来源:<https://developer.apple.com/design/human-interface-guidelines/layout>

Layout 页通篇是原则,没有任何间距数值刻度。与本条目相关的原句:

- "Align elements to make them easier to scan, and use indentation to convey hierarchy. … People assume that aligned items are related to each other, and conversely, they perceive indented items as subordinate to the item they follow."
- "Group related items to clearly express related information or functions. For example, you might use negative space, container shapes, or separator lines to show which elements are related and which are unrelated."
- "The system includes predefined layout guides that make it easy to apply standard margins around content and restrict the width of text for optimal readability."(页边距与可读宽度交给系统 layout guide,页面没给数值)

页面上唯一的间距数值属于 tvOS 安全区与网格,不是通用刻度:"Inset primary content 60 points from the top and bottom of the screen, and 80 points from the sides."

### 1.6 Google M3:未公布刻度

来源:<https://m3.material.io/foundations/layout/grids-spacing/spacing> 与 <https://m3.material.io/foundations/layout/grids-spacing/density>

- "Material's spacing system can adapt to breakpoints and density settings."
- "The default target size should be at least 48x48 CSS pixels"
- "Higher density is typically applied by decreasing the top and bottom padding or overall height by 4dp."

M3 给的是密度步长(4dp)与最小目标(48dp),不是离散的间距刻度。列数与边距只出现在图里,文字未给数值。

### 1.7 四家刻度的交集(本站计算)

取 1.1 到 1.4 的正值集合求交:**4、8、12、16、24、32、48**。这 7 个值四家都有;
6 与 10 只有 Fluent 2 与 Atlassian 有,20 只有 Fluent 2、Atlassian、Ant 有,40 及以上只有 Carbon、Fluent 2、Atlassian 有。

同名不同值的坑:Carbon 的 "md" 尺寸标签对应 `$spacing-05` = 16px,Ant 的 `marginMD` = 20px。

## 2. 断点与各档栅格

### 2.1 Google M3

来源:<https://m3.material.io/foundations/layout/breakpoints/overview>;Android 口径同值:<https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes>

"A breakpoint (previously window size class) is the window size at which a layout needs to change to match available space, device conventions, and ergonomics."

| 档 | 宽度 | 官方建议的 pane 数 |
| --- | --- | --- |
| Compact | Under 600dp | 1 |
| Medium | 600–839dp | 1 (recommended) or 2 |
| Expanded | 840–1199dp | 1 or 2 (recommended) |
| Large | 1200–1599dp | 1 or 2 (recommended) |
| Extra-large | 1600dp+ | 1 to 3 (recommended) |

- "Across all breakpoints, adjust margins and type styles to keep text between 40–60 characters per line."
- Android 页原句:"600dp ≤ width < 840dp"、"840dp ≤ width < 1200dp"、"1200dp ≤ width < 1600dp"、"width ≥ 1600dp"。
- 各档列数、槽宽、页边距:**未公布文字数值**(只在图里)。Grids 页原句:"As the size increases, column count, width, and spacing change as well."

### 2.2 IBM Carbon

来源:<https://carbondesignsystem.com/building-blocks/foundations/2x-grid/overview>

- "The basic unit of 2x Grid geometry is the 8-pixel square mini unit."
- "Margin and padding are always applied in fixed mini unit multiples."
- "Padding is always a fixed multiple of mini units: 16 pixels at all standard breakpoints."
- "The margin around each grid box matches its padding, for a total gutter of 32 pixels."

| 断点 | 值(px / rem) | 列数 | 列宽(断点处) | Padding | Margin |
| --- | --- | --- | --- | --- | --- |
| Small | 320 / 20 | 4 | 25% / 80 px | 16 px | 0 |
| Medium | 672 / 42 | 8 | 12.5% / 80 px | 16 px | 16 px |
| Large | 1056 / 66 | 16 | 6.25% / 64 px | 16 px | 16 px |
| X-Large | 1312 / 82 | 16 | 6.25% / 80 px | 16 px | 16 px |
| Max | 1584 / 99 | 16 | 6.25% / 96 px | 16 px | 24 px |

未公布:每个断点的显式上下限(页面只印单值)、最大内容宽度、Margin 是否指单侧。

### 2.3 Microsoft Fluent 2

来源:<https://fluent2.microsoft.design/layout>

| Size class | Breakpoint range |
| --- | --- |
| `small` | 320-479 |
| `medium` | 480-639 |
| `large` | 640-1023 |
| `x-large` | 1024-1365 |
| `xx-large` | 1366-1919 |
| `xxx-large` | 1920 and up |

- "A 12 column framework is common for its flexibility and easy division."
- "Gutters are the negative space between columns and their width should be a multiple of the base unit."
- 各档列数、槽宽、页边距:**未公布数值**。
- 触控目标原句:"…minimum touch targets on mobile devices, iOS & Web [44 x 44], Android [48 x 48]"

### 2.4 Atlassian

来源:<https://atlassian.design/foundations/grid/>

"Breakpoints are based on the viewport width, not the width of the main content area."

| 设备 | 断点 | 视口 | 列数 | 槽 | 边距 |
| --- | --- | --- | --- | --- | --- |
| Mobile | `xxs` | 320 - 479px | 2 | 12px | 16px |
| Tablet | `xs` | 480 - 767px | 6 | 12px | 16px |
| Tablet | `s` | 768 - 1023px | 6 | 12px | 16px |
| Desktop | `m` | 1024 - 1439px | 12 | 16px | 32px |
| Desktop | `l` | 1440 - 1767px | 12 | 16px | 32px |
| Desktop | `xl` | 1768+px | 12 | 16px | 32px |

最大宽度(含边距):"Fixed-wide has a maximum width of 1296px (including margins)"、"Fixed-narrow has a maximum width of 864px (including margins)"。

### 2.5 Ant Design

来源:<https://ant.design/components/grid>

- "The column grid system is a value of 1-24 to represent its range spans."
- "Referring to the Bootstrap responsive design, here preset seven dimensions"

| 尺寸 | 条件 |
| --- | --- |
| `xs` | screen < 576px, and also default setting |
| `sm` | screen ≥ 576px |
| `md` | screen ≥ 768px |
| `lg` | screen ≥ 992px |
| `xl` | screen ≥ 1200px |
| `xxl` | screen ≥ 1600px |
| `xxxl` | screen ≥ 1920px |

槽宽:"we recommend set it to (16 + 8n) px";响应式对象 `{ xs: 8, sm: 16, md: 24, lg: 32 }`。各档列数由使用者按 24 栅格自行分配,官方不规定。

### 2.6 Apple HIG:尺寸类,不是像素断点

来源同 1.5。

- "Each dimension — horizontal and vertical — is represented by one of two size classes: compact or regular."
- "Determine layout based on size classes, not device type or orientation."
- "The system sets size classes based on the device type, window configuration, and multitasking state"

Apple 不公布像素断点。尺寸类由系统按设备、窗口与多任务状态给出,Web 上没有对应的官方数值。

### 2.7 六家的阈值互不相同(本站计算)

把所有阈值并排:320、480、576、600、640、672、768、840、992、1024、1056、1200、1312、1366、1584、1600、1768、1920。
只有 320(四家)、768(两家)、1024(两家)、1200(两家)、1920(两家)出现超过一次。**两套体系的断点不能混用**:
在 1024px 宽时,M3 是 Expanded,Fluent 2 是 x-large,Carbon 还是 Medium,Atlassian 是 m,Ant 是 lg。

## 3. 对原帖的更正

| 原帖说法 | 一手事实 |
| --- | --- |
| "IBM Carbon:从 2px 到 64px 的标准间距体系" | 2px 到 160px,共 13 档;64px 是 `$spacing-10` |
| "小到两个按钮之间隔几个像素,大到整个页面…全都有现成的标准"(六家) | 只有四家公布离散刻度;Apple 与 M3 只给原则、密度步长或最小目标 |
| "IBM Carbon + Ant Design"(给 SaaS 与数据看板)、"Fluent 2 + Atlassian"(给协作软件) | 两两断点与刻度都不同(见 1.7、2.7),与原帖自己写的「避免不同设计体系之间出现视觉冲突」相悖 |

## 4. 未公布清单(条目里按「未公布」如实标注,不目测图片补数)

- Carbon:各断点的显式上下限、最大内容宽度、Margin 是否单侧。
- Fluent 2:各档列数、槽宽、页边距;刻度的 rem 值。
- M3:各档列数、槽宽、页边距(仅在图中)。
- Apple:通用间距刻度、像素断点、页边距数值。
- Ant:`Space` 三档尺寸的像素值(文档文字未给,源码走主题令牌)。

## 5. 附:DESIGN.md 生态核实(2026-12-26)

起因:所有者转来一段 DeepSeek 对原帖的评价,其中列出若干工具与论文。逐条核实如下,只写抓到过的。

| 说法 | 结果 | 级别 |
| --- | --- | --- |
| Google Labs 推出 DESIGN.md 格式,配 `@google/design.md` lint | 属实。npm `@google/design.md` v0.5.0,自述 "a linter and exporter for the DESIGN.md format",命令 lint / diff / export / spec;README 自称 alpha,"Expect changes" | 实测:读了仓库 README 与 npm registry |
| 令牌表含 `spacing` 段 | 属实。字段为 `spacing: <scale-level>: <Dimension \| number>`,可再嵌套分组;令牌表只有 colors、typography、rounded、spacing、motion、components 六段,**没有断点段** | 实测:README「Token Schema」 |
| `export` 能输出 DTCG | 属实:`export --format dtcg DESIGN.md > tokens.json`;另有 json-tailwind、css-tailwind | 实测:README「Export」 |
| lint 的检查对象 | README 原话 "The linter runs eleven rules against a parsed DESIGN.md":检查文档本身,不检查生成的页面 | 实测:README「Linting Rules」 |
| `awesome-design-md` 32k+ Star | 仓库存在(VoltAgent/awesome-design-md);星数只查到二手数字(约 35K),GitHub API 被限流,未拿到一手 | 搜索摘要级 |
| `dickwu/apple-design-skill` 9k+ Star | 仓库存在,是按 HIG 审查界面的 agent skill;星数只查到二手数字(约 9.4K) | 搜索摘要级 |
| ACM 论文:注册表策略合规率 95.08% | 论文存在,"Design System-Compliant User Interface Generation with LLM Agents: A Comparative Study of Context Engineering Strategies",DOI 10.1145/3772363.3798616;ACM 站点 403,正文未读到 | 搜索摘要级 |
| arXiv 论文:交付时间减少 46.7% 到 69.4% | 属实。范围是一家巴西企业的对照实验,Angular / iOS / Android 三个技术栈、两轮实验;测的是「设计系统感知的 AI 辅助」,不是「把规范文本放进仓库」 | 实测:读了 arXiv 摘要(2607.13156) |
| npm `design-md-system`「适配 60+ agent」 | 未核实 | 未核实 |

对项目的含义(三条,未实施,待所有者拍板):

1. 图集每条条目已在输出 DTCG `tokens.json`,DESIGN.md 的 `export` 也以 DTCG 为交换格式,两边只差一步;让图集输出整份 DESIGN.md 在技术上可行。风险是格式仍为 alpha。
2. 「给组件注册表比给文字规范更管用」若有实测支持,则图集最硬的杠杆是 75 件 shadcn registry 与令牌,不是 MDX 正文;地基层条目应以可直接消费的令牌块交付。
3. 规范会漂移:本轮亲见 M3 把 window size class 改名为 breakpoint、Carbon 页面改址。可以把「来源 URL 存活与内容哈希」做成一道门禁,替代 README 里的人工提醒。→ 存活部分已在 §6 落地(`check:sources`,手动跑);内容哈希没做,理由见 §6.5。

## 6. 来源新鲜度审计(2026-12-26)

工具:`scripts/check-sources-fresh.mjs`(`pnpm run check:sources`;联网、不进链、手动跑)。证据在 `out/source-freshness/`(`report.json`、`baseline.json`、`redirect-plan-2026-12-26.tsv`);逐轮日志在仓外 `.research-cache/foundation-v28/sources-fresh-run{1..5}.log`。

### 6.1 起因

§5 第 3 条。此外,全站 274 条条目的 `sources` 此前没有任何门禁看过——README 的已知局限里只有一句「使用前请以各官方文档站为准」。

### 6.2 仪器被数据改了六处

| # | 首轮读数 | 根因(都是实测) | 修法 |
| --- | --- | --- | --- |
| 1 | 维基百科 6 条记成「失效」 | 6 并发把它打成了 429(状态码就是 429) | 逐主机串行、同一主机间隔 1 秒;429 与网络错误退避后重试一次 |
| 2 | w3.org 50 条记成「失效」(连同 Cloudflare 前置的 3 个站,共 53 条 403) | 403 被当成失效 | 新增 blocked 态:401 / 403 / 429 一律算「测不成」,不算失效 |
| 3 | 跳转 110 条 | 17 条只差查询串(Google / Android 站点随手补 `?hl=xx`)、`www.` 前缀或末尾斜杠 | 这三类不算跳转 → 93 条 |
| 4 | 维基百科仍 429 | 对浏览器 UA 的脚本限流;同一地址换带说明的 UA 即 200 | 该主机改发带说明的 UA |
| 5 | w3.org 仍 403(间隔 3 秒 + 退避重试,隔 6 分钟单发仍 403) | 拦的是「脚本冒充浏览器」:完整与简写的 Chrome UA 都是 403,带说明的 UA 隔 3 秒连发是 200,与速率无关 | 同上;间隔保持 3 秒 |
| 6 | 替换后仍剩 6 条跳转 | MDN 不带语言前缀的地址跳到 `/en-US/`,是我特意保留的写法 | 只差语言前缀不算跳转 |

每改一处都全量重跑,共 5 轮,墙钟 78 秒 → 96 → 478 → 168 → 160 秒(478 秒那轮是 w3.org 每条都退避重试)。

### 6.3 读数

535 个去重来源分属 98 个主机,前五位是 developer.mozilla.org 83、github.com 63、www.w3.org 50、ant.design 47、developer.apple.com 33。

| 轮 | 仪器状态 | 去重来源 | ok | redirected | dead | blocked | unreachable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 6 并发、无退避、无 blocked 态 | 539 | 368 | 110 | 60 | — | 1 |
| 2 | 逐主机串行 + blocked 态 | 539 | 385 | 93 | 1 | 59 | 1 |
| 3 | 应用跳转计划之后 | 535 | 475 | 6 | 0 | 53 | 1 |
| 4 | w3.org 改发说明性 UA | 535 | 530 | 0 | 1 | 3 | 1 |
| 5 | 更正第二条死链之后(= 基线) | 535 | 531 | 0 | 0 | 3 | 1 |

第 1 轮的「失效 60」里真失效只有 1 条。第 4 轮露出第 2 条:w3.org 的 403 把 `components/input` 引的 APG `patterns/textbox/` 盖住了,改 UA 才看见。

### 6.4 处置

- **跳转 93 条,逐条审过**:64 条是 MDN 目录重排(`/docs/Web/CSS/x` → `/docs/Web/CSS/Reference/Properties/x`),其余 29 条是 Carbon、css-tricks、Anthropic 文档、React Aria、motion.dev 等搬家。四处看起来「换了内容」的逐个核实——CopilotKit 的跳转是站点定向映射(随便编的路径返回 404,不是兜底)、html5rocks → web.dev 是官方合并映射、React Spectrum 的 `SearchField.html` → `/v3/` 旧版文档(原引的就是它)、Evil Martians 的 favicon 文章 slug 改回 2021。
- **MDN 保留原地址的语言前缀写法**:原地址不带 `/en-US/` 的,新地址也不带——不带前缀的地址按浏览器语言跳转,中文读者会落到 `/zh-CN/` 译页(实测 `backdrop-filter` 的 zh-CN 版存在)。
- **死链 2 条**:`motion/easing-math` 把 `easing-function` 写成了 `easing_function`(404)→ 更正;`components/input` 引的 APG textbox 模式页已不存在(模式索引 0 处提及,`text-input` 等候选 404)→ 改引 ARIA 1.2 的 `textbox` 角色定义,对应正文「原生元素已经内置了 textbox 角色」。
- **应用方式**:目标地址 94 个逐条校验(200 且不再跳转)后才写入计划;`--apply-redirects` 做逐字替换,前后不能紧挨 URL 字符。共 109 个文件 168 处(108 个 `schema.json` + `src/data/resources.ts`),正文 MDX 里没有旧地址。
- **不动的**:Cloudflare 前置的三个站(codefronts / tympanus / deck.gallery)对任何 UA 都是 403,留在 blocked;`glassmorphism.com` 本机 ECONNRESET,经第三方抓取服务确认站点在线(「Glassmorphism CSS Generator」),留在 unreachable——口径是「不可达不等于已死」。
- **门禁**:`--gate` 只对「相对基线新增的失效 / 不可达 / 跳转」判败,blocked 不算。两条路径都实跑过:无基线时判败(第 4 轮,相对基线新增 2,exit 1),有基线时通过(第 5 轮,新增 0,exit 0)。

### 6.5 范围与测不到

- 只看「地址通不通、跳到哪」,不看正文内容变没变。**试过一条便宜的判法,不行(2026-12-26)**:让基线顺手记下每个来源的 ETag / Last-Modified,两次之间不同就报「页面变了」。三连测(写基线 → 同日复跑 → 变异基线)停在第 2 步:同一份基线隔 3 分钟复跑,479 条可判里 40 条「变了」而正文没变——ant.design 28 条(Last-Modified 在几个构建时间戳之间轮换)、drafts.csswg.org 8 条、developer.apple.com 2 条、alistapart.com 与 rethymus.github.io 各 1 条;隔 6 分钟再跑 98 条,其中 github.com 仓库页的弱 ETag 占 63 条(几分钟一换)、ant.design 47 条。变异基线那一步两条被改的都列了出来,但混在 96 条噪声里。结论:响应头只能作提示,曾加的 `--strict` 开关当场撤回,「页面变了」改按主机计数输出(2026-12-29);要判「正文变了」得另做归一化的正文哈希(去日期、去动态区块),现在不做。内容哈希本身没做,理由同前:官方页面带日期、动态区块与 A/B 注入,噪声大于信号。
- **本机网络抖动会被记成「来源不可达」(2026-12-29 实测)**:晚高峰一遍跑完 10 条 unreachable、`--gate` 判败,紧接着用 curl 复测其中两条都是 200。改法两处:全量跑完后隔 10 秒,把仍是网络错误的地址与 5xx 串行复测一遍,第二遍仍不通才计入(收口那一遍复测 15 条恢复 13 条);不可达一律只列出不判败——门禁只对确定的失效与跳转判败,跟着本机网络时红时绿的门禁没人信。同一晚还抓到一处分类错误:`tdesign.tencent.com/design/fonts` 被记成 dead(423),而同一分钟里 curl 得 423、node fetch 连发三次都是 200;4xx 里只有 404 / 410 算失效,其余 4xx(401 / 403 / 423 / 429…)改记 blocked(测不成)。
- 跳转目标是不是「同一篇内容」靠人审,不靠机器;计划文件的备注列是审过的痕迹。
- 同一页在浏览器里打不开、但在脚本里 200 的情况(比如站内 JS 跳转)看不到。
- 不进 `check:all`:联网、时长随网络变(本轮 160–478 秒);按季度或大改后手动跑。

## 7. 接线与移动端补修

### 7.1 接线清单

- 条目:`layout/spacing-scale`、`layout/breakpoints`(各 `schema.json` / `zh.mdx` / `en.mdx` / `demo/Demo.tsx`)。
- 关系:`src/data/relations.parts/part-foundation.ts` 12 条(逐字 evidence),`relations.ts` 登记分片。间距刻度只建了出向时 `check:relations` 报稀疏(可用推荐 2 条 < 3),补 grid-math → spacing-scale、wcag-checklist → spacing-scale 两条 pairs-with 后稀疏 0。
- 计数钉 272 → 274:`verify-entries`(EXPECTED.layout)、`verify-dist`(自有清单)、`check-contracts`、`test-mcp-server`、`test-palette-search`;`curation-order` 末尾追加两条。
- 债务台账 `out/v18-debt-ledger.json` 重新生成:274 条目 · 1,013 个参数 · 23 条带 `techniques`。
- 参考图 2 张(`public/references/layout/`):`shoot-references.mjs --update --only` 双跑逐字节一致后落盘。
- 状态类改名:两个演示的全局 `<style>` 原先用 `is-active` / `is-off` 这类通用状态类名,`check:studio` 的条目备注扫描报与源码不同步 → 改成条目内独有的 `spsc-*` / `brk-*`(Studio 同板时全局样式会互扰),MDX 结构片段同步。
- README zh/en:现状数字 272 → 274(条目、MDX、页数、关系、推荐、图谱、契约名册),功能表加 V28 一行,命令表加 `check:sources`,目录树加脚本一行;更新脚本自己写出的两行 LF 行尾已统一回 CRLF(先前误记为 V27 所留:V27 的独立工作树里 README 未改动,HEAD 的 README 本来全是 CRLF)。
- 其它写死「272」的现状注释同步:`studio-css.ts`、`board.mjs` ×2、`check-studio.mjs`、`date-shim.mjs`、`measure/studio-entries.mjs` ×2。历史记录里的 272(历次实跑行、`curation-order` 注释、`shoot-references` 的实测记录)不动。
- 上板体检:两条新条目 2/2(432×318、原生舞台 842×560、静置、0 错误),证据 `studio-entries-v28.json`;V21 的 272/272 证据文件原样未动(测量脚本只认一个输出路径,先备份后还原)。

### 7.2 移动端补修(被目检改的)

两条演示按 842×560 的舞台设计。工作树里尚未提交的 V27「窄屏档的演示舞台」把单栏档(≤900px)的舞台铭牌整档隐藏,并给横向构图的条目提供画布下限机制。在这个机制下用 360px 视口目检两条新演示:

- `spacing-scale`:舞台 294×320,`.spsc-main` 是 `minmax(300px, 46%) 1fr` 两栏,左栏自己就比舞台内宽,右栏(读数 + 样张)整列落到舞台外、被裁掉。
- `breakpoints`:底部「示意图 | 读数」伸出舞台底部 343px。

axe 的点名(含移动端深色与 768 / 900 窄屏)两页 10 次 0 违规——溢出部分被滚动口裁掉、看不见,门禁看不到「看不见」。是人在 360px 下截图才发现的。

修法与 V27 已有的四条(`holy-grail` 600、`table` 400、`dataviz-dashboard-density` 760、`pill-morph-tabs` 440)同写法:

- `.demo-stage { --stage-min-width: 560px; }`——不压扁,舞台横向可拖;
- `@media (max-width: 900px) { .demo-stage { min-height: 500px; } }`——单栏档舞台没有定高、只保底 320px,两条的纵向构图要 500px;
- `breakpoints` 的示意图画框改为 `width: min(280px, 100%)`,在 560 宽时不再撑出自己的虚线框。

复测 360 / 640 / 900 三档:两条都是 0 个盒子伸出舞台、0 控制台错误;桌面 842×560 逐字节未变(参考图校核 2/2 一致)。这组规则依赖 V27 的全局样式才生效;V27 若不入库,三条声明是死代码、页面回到「手机上右列被裁」的旧态,不会更坏。

### 7.3 本波被数据改过的地方

| 仪器 / 做法 | 首版 | 被什么改了 |
| --- | --- | --- |
| 调研子任务并发 4 | 3 个被限流打掉 | 改为自己串行抓 |
| M3 / Apple 抓取 | curl 只得 31–45 字符 | 无头 Edge 渲染后取 `innerText` |
| 契约派生 | 跑 `migrate-v18-contracts.mjs` | 它重写了 263 份既有 `schema.json`(补回 round31 删掉的 `captureManifest`)→ 全部还原,改用单文件派生 |
| 关系接线 | 单向建边 | `check:relations` 报稀疏 → 补两条入向 |
| 状态类名 | `is-active` 等通用名 | `check:studio` 备注同步 → 改条目内独有 |
| README 更新脚本 | 引号、CRLF、英文表头 | 两次 MISS → 改正则与行尾处理 |
| 来源审计仪器 | 6 并发、无 blocked 态 | §6.2 六处 |
| 移动端版面 | 按 842×560 设计 | 360px 目检 → 画布下限 + 最小高(§7.2) |

## 8. 实跑读数(2026-12-26,最终产物)

### 8.1 全量链 `check:all` 跑了三轮

| 轮 | 时间 | 结果 | 原因 |
| --- | --- | --- | --- |
| 1 | 10:36–10:47 | 主动停掉 | 来源审计露出第二条死链(`components/input`,§6.4),改 `schema.json` 须重启 |
| 2 | 10:50–10:58 | 失败于行为模糊器:`components/blocking-loading seed-1002` 台架异常 + 3 条 404 | 失败时间窗(10:56:58–10:57:05)与同时运行的另一个无头 Edge 截图作业重合(我为看 360px 效果额外起的);环境干扰,不是回归。教训:链在跑时不起第二个浏览器作业 |
| 3 | 11:08:20–12:43:29 | **退出码 0,35 道全绿** | = 最终证据。源码(`src` / `scripts` / `public` / `package.json`)自 11:08:20 起零改动(`find -newer` 复核);其后只动了 README 与 `out/` |

更早的一轮全站链(01:19–01:38)被会话重启打断:已过 10 道(唯一失败是 `check:studio`,状态类改名后未重建所致),axe 全量途中终止——不作证据。

### 8.2 第 3 轮读数

- 类型检查 541 files:0 errors、0 warnings、59 hints;构建 615 页。
- 完整性:清单 274/274(notices 5)、产物 612 页 missing 0、Agent 消费面 4,313 项、注释卫生 537 文件 0 命中。
- 行为与结构:行为模糊器 94 项、帧序列 10 项、盲复刻 70 项、白板静态 22 + 运行时 16(条目备注 172 条 / 107 对与源码一致,条目库 274)、对比度 12/12、性能 46 项 0 失败、布局 73/73、静态无障碍 615 页 0 违规。
- 交互与专题:主题动效 10 页、导航 15 项、Precision Lab 13 项、搜索 11 项、Selection Lab 37 项、标本台 42 项、V14 recorder 17 项、V14 无障碍 91 项。
- axe 实机:615 页 / 2370 次(桌面深浅 · 移动端深色 574 次 · 窄屏深色 566 次):通过 2370、未豁免违规 0、测不成 0、重测 0、演示页 2264、豁免命中 829,墙钟 1453 秒(4 实例)。
- Agent 通道:Prompt 三态 274 条 tracked / 4 verified、Prompt v2 parity 4,061 项(5 已签审 + 269 派生)、MCP 50/50、registry 75/75、词表 68 项、关系 822 条稀疏 0(graph.json 754,141 字节)、图谱 37 项。
- 图像与动效:参考图 274/274(266 条逐字节一致 + 7 条容差内 + 1 条随机样张,墙钟 309 秒)、减动效 274/274(豁免命中 2;交互档 61 条 / 764 次刺激,位移 0,墙钟 451 秒)、视觉 20/20、README 截图 9/9、全站演示 274/274(0 失败 0 harnessErrors)。
- 链外(同日,最终产物):`check:contracts` 35/35(274 = 5 已签审 + 269 派生待审)、`check:demo-tour` 通过、`check:live` 本地干跑 610/610。
- 日志里 FAIL 行数:0。逐门禁读数的摘要脚本:`.research-cache/foundation-v28/tools/digest-chain.mjs`(仓外)。

### 8.3 两条新条目的点名读数

改类名(01:25)与移动端补修(11:00)之后各复跑一遍,结果相同:axe 10 次 0 违规(含移动端深色与 768 / 900 窄屏)、减动效 2/2、demos 2/2(各六项断言)、参考图 2/2 逐字节一致(桌面 842×560 像素未动)、上板体检 2/2(§7.1)。

### 8.4 读证据时发现的事

1. **移动端溢出**(§7.2):axe 点名全过,靠人在 360px 下截图才发现。
2. **被「测不成」盖住的死链**(§6.3):w3.org 的 403 后面还有一条。
3. **README 的 Prompt v2 断言数与入库报告对不上**:README 记的是 2026-12-21 的 4,083 项,入库的 `out/prompt-test/v2-report.json` 是 2026-12-23 的 4,039 项。本次读数 4,061,相对入库报告多出的 22 项正是两条新条目各 11 项(逐项比对,没有任何检查消失)。两个旧读数之间的差后来也核对了(2026-12-26 18:08,按 git 历史逐项比对入库报告):4,083 → 4,039 少的 44 项是 11 条条目的 true-old 站点 / MCP parity(各 22 项),这 11 条的输入层都被 V25 那笔提交(9f41f9b1)改过,按脚本口径退出「四层输入自基准提交未变」的集合——设计内的收缩,README 那一行只是 V25 时没刷新。

### 8.5 提交怎么分(2026-12-26 13:00 定)

- 收口时发现 V27 已另开独立工作树 `uiux-atlas-v27`(分支 `v27`):那边有 76 条演示与比主树更新的 `Base.astro` / `global.css` / `check-axe.mjs`,证据文件正在刷新;主树里留着的是 V27 的旧快照,它的两个工作脚本已从主树移走。
- 所以 `main` 上只提交 V28,按仓库惯例分两笔:`feat(v28)`(条目、关系、计数钉、来源地址更正、审计脚本、参考图、4 张视觉基线)与 `docs(v28)`(README、档案、证据工件)。
- V27 的 81 个文件(76 条演示 + `Base.astro` + `global.css` + `check-axe.mjs` + 2 张移动端基线)不提交,留在主树的工作区,由 `v27` 分支带进来。

## 9. 范围、测不到与遗留

- 两条条目的数值是 2026-12-25 的抓取快照;官方页面改了不会自动知道(来源审计只看地址,不看正文)。
- Apple HIG 与 M3 的间距刻度、四家未公布的栅格数值按「未公布」处理,不从图里目测补数(§4)。
- 画布下限与最小高依赖 V27 的全局样式;V27 不入库时这三条声明不生效,页面回到「手机上右列被裁」的旧态(§7.2)。
- 本波与另一会话的 V27 同在一棵工作树上跑完了门禁:V27 的文件一个没改;两张归 V27 的移动端视觉基线在工作树里先行重拍(为了让全站链在合并树上跑绿),但不随 V28 提交,由 V27 自己的分支带进来(§8.5)。
- §8.2 的读数取自「V27 旧快照 + V28」的合并树。V28 两笔单独落到 `main` 之后、V27 合入之前,axe 一道是 V26 口径(约 1232 次),不是 2370 次;两条新演示的画布下限与最小高要等 V27 的全局样式进来才生效。

遗留(都没做,按影响排序):

1. `scripts/migrate-v18-contracts.mjs` 相对 round31 的清理已过期:全量重跑会重写 263 份既有 `schema.json`(把删掉的 `captureManifest` 补回去)。本波踩到后全部还原,只登记未修。
2. 图集输出整份 DESIGN.md:技术上只差一步(DTCG 已有),但格式仍是 alpha;要不要做,待所有者拍板。
3. 来源页正文的内容哈希:没做(§6.5)。只读 ETag / Last-Modified 的便宜判法试过,同日复跑假「变了」40 / 479,撤回,只留作提示。
4. axe 一道的墙钟从 V26 的 707 秒涨到 1453 秒:V27 把移动端与窄屏档纳入后的代价,归 V27。
5. Cloudflare 前置的三个来源站(codefronts / tympanus / deck.gallery)对脚本不可测,永远停在 blocked。
6. README 里 Prompt v2 的两个旧读数(4,083 / 4,039)之差——已核对,见 §8.4 第 3 条(2026-12-26 18:08)。
