# MCP server 接入指南(Claude Desktop / Cursor)

`mcp/server.mjs` 是 uiux-atlas 图集的 MCP server:**零依赖 stdio JSON-RPC**(协议依据 MCP spec 2025-03-26:initialize 握手含版本协商、tools/list / tools/call、JSON-RPC batch),只读各条目的 `src/content/entries/<分类>/<slug>/schema.json` 与构建产出的 `dist/registry/graph.json`——不联网、不写文件、不读任何凭据。从克隆仓库到八个工具可用,约五分钟:四个条目工具(`search_entries` / `get_entry` / `build_prompt` / `list_categories`)与白板工具 `build_board_prompt` 开箱即用;三个关系工具(`get_recommendations` / `get_recipe` / `get_path`)读 `dist/registry/graph.json`,首次使用前需在仓库根执行一次 `pnpm build`(graph.json 由构建期静态端点 `src/pages/registry/graph.json.ts` 产出,与站内「下一步学什么」面板 / 配方页 / 路径页同一份数据;文件缺失时工具返回 `isError` 并提示「请先 pnpm build」,不静默降级)。

条目 id 形如 `"styles/glassmorphism"`(分类/slug);全集条数以 `list_categories` 实时计数为准。

## 前置

- **Node ≥ 18.17**(server 只用 node 内建模块,`node -v` 确认即可);
- 本仓库的一份本地克隆。下文以 `<repo>` 指代克隆后 `uiux-atlas/` 仓库根的**绝对路径**,三平台示例:
  - macOS:`/Users/you/code/uiux-atlas`
  - Linux:`/home/you/code/uiux-atlas`
  - Windows(用户 `you`):`C:\Users\you\code\uiux-atlas`(JSON 内写成正斜杠 `C:/Users/you/code/uiux-atlas` 或转义反斜杠 `C:\\Users\\you\\code\\uiux-atlas`,Node 在 Windows 两者都认)。

无需 `pnpm install`:server 不 import 任何第三方包。

## 一、Claude Desktop

配置文件位置(也可在 Claude Desktop `Settings → Developer → Edit Config` 打开):

- macOS:`~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows:`%APPDATA%\Claude\claude_desktop_config.json`(即 `C:\Users\<你>\AppData\Roaming\Claude\`)

在 `mcpServers` 中加入(已有其他 server 时并列为一个新键),把 `args` 换成你机器上 `<repo>/mcp/server.mjs` 的绝对路径:

```json
{
  "mcpServers": {
    "uiux-atlas": {
      "command": "node",
      "args": ["<repo>/mcp/server.mjs"]
    }
  }
}
```

三平台 `args` 写法(替换 `<repo>` 后):

| 平台 | `args` 示例 |
|---|---|
| Windows | `"C:\\Users\\you\\code\\uiux-atlas\\mcp\\server.mjs"`(或正斜杠 `"C:/Users/you/code/uiux-atlas/mcp/server.mjs"`) |
| macOS | `"/Users/you/code/uiux-atlas/mcp/server.mjs"` |
| Linux | `"/home/you/code/uiux-atlas/mcp/server.mjs"` |

不需要 `env`(可选的 `ATLAS_SITE_ORIGIN` 与 `ATLAS_GRAPH_JSON` 见下文「条目 URL」节)、不需要端口。

保存后**完全退出** Claude Desktop(托盘/任务栏右键退出,不是关窗口)再启动,工具才会注册。

## 二、Cursor

配置文件位置:

- 全局:`~/.cursor/mcp.json`(Windows:`%USERPROFILE%\.cursor\mcp.json`);
- 项目级:`<项目根>/.cursor/mcp.json`(可随仓库提交,团队共享同一份接入配置)。

UI 入口:`Settings → MCP & Tools → Add new global MCP server`(会自动创建/打开全局 `mcp.json`)。stdio server 的配置形状与 Claude Desktop 一致(`args` 同样按上文三平台表替换 `<repo>`):

```json
{
  "mcpServers": {
    "uiux-atlas": {
      "command": "node",
      "args": ["<repo>/mcp/server.mjs"]
    }
  }
}
```

保存后在 MCP 面板把 `uiux-atlas` 置为 enabled;改动配置后点面板的 Refresh(或重启 Cursor 窗口)生效。

## 三、八工具一览

| 工具 | 入参 | 返回 | 典型问法 |
|---|---|---|---|
| `list_categories` | 无 | 十分类(id / 中文名 / 英文名 / 条目计数)+ 总数 | 「uiux-atlas 里有哪些分类?各多少条?」 |
| `search_entries` | `query?` / `category?` / `system?` / `star?`(1–3,参数化星级) | 精简清单(id / name / nameZh / tagline / star / system / url)+ `count`;`query` 大小写不敏感子串匹配,覆盖 id、英文名、中文名、aliases、双语 tagline | 「找 3 星参数化的玻璃系条目」「在 materials 分类里搜模糊」 |
| `get_entry` | `id`(必填;全 id `"styles/glassmorphism"` 或唯一 slug 短名 `"glassmorphism"`) | schema.json 全文 + zh/en 双语参数表 + sources + DTCG `tokens.json` 地址 + 参考图地址(演示舞台的确定性截图:默认参数 / 深色主题 / 减动效定格,多模态模型可直接打开看目标) | 「glassmorphism 的完整参数契约、来源和令牌导出」 |
| `build_prompt` | `id`(必填)、`params?`(部分覆盖,仅已知参数名,逐型校验)、`locale?`(`zh`/`en`,默认 `zh`) | 一比一复刻 prompt;旧条目为四层结构,V14 条目额外包含创意方向、参考层级、反默认、动效编排、角色表演、验收证据与 recorder。站内与 MCP 共用 `src/lib/prompt-v2.mjs`,输出精确同源 | 「给 login-form-mascot 出一份中文 V2 复刻 prompt」 |
| `get_recommendations` | `id`(必填;全 id 或唯一 slug 短名)、`locale?`(`zh`/`en`,默认 `zh`)、`include?`(`next`/`all`,默认 `next`) | `next` = 与条目页「下一步学什么」面板同源同序的 ≤3 条(类型 type / id / 标题 title / 关系类型 relation / 理由 reason / 地址 url;relation 取值 `curated` / `path-next` / `reverse` / `path` / `recipe`,与面板 `data-next-source` 同值);`all` = 全部关系:出向精选 `curatedOutgoing`、入向反向 `incomingReverse`、路径下一站与归属 `paths`(含步骤序号 / whyNow / 下一站)、配方归属 `recipes` | 「学完 glassmorphism 下一步学什么?」「glassmorphism 出现在哪些配方和路径里?」 |
| `get_recipe` | `id`(必填,如 `"glass-card-pro"`)、`locale?`(默认 `zh`) | 配方名(双语)、tagline、组合条目 combines(每条带条目 id 与站内地址)、rationale 组合理由、复刻 Prompt 全文(与配方页「复制复刻 Prompt」产物同源,按 locale 输出) | 「玻璃卡片完整版配方怎么组?给我整份复刻 prompt」 |
| `get_path` | `id`(必填,如 `"path-zero-to-glass"`)、`locale?`(默认 `zh`) | 路径名(双语)、受众 audience、学完能做什么 outcome、有序步骤 steps(每步:序号 / 类型 entry·recipe / id / 标题 / whyNow / 站内地址)、自测清单 checklist | 「从零到一块玻璃卡的路径怎么走?每一步为什么是现在学?」 |
| `build_board_prompt` | 三选一且只给一个:`path`(本地板文件 `.atlas-board.json`,建议绝对路径)/ `url`(白板分享链接,板数据在 `#b=` 之后,本地解码不联网)/ `board`(板 JSON 对象);另有 `locale?`(默认 `zh`)、`mode?`(`full` 默认 / `compact`) | 板规格 JSON(画布 / 内边距 / 行布局 / 逐节点覆盖参数与条目地址)+ 导入时被自动修正的警告 + 整板复刻 Prompt 全文(在末尾)。`full` 模式每个节点逐字内嵌其条目复刻 Prompt(与 `build_prompt` 产物相同);`compact` 只留目标 / 场景 / 规格段 | 「用户在白板上拼了个登录页,板文件在 D:/work/login.atlas-board.json,按它出一份复刻 prompt」「这是白板分享链接,照着实现」 |

三个关系工具的数据源 = `dist/registry/graph.json`(astro build 静态端点 `src/pages/registry/graph.json.ts` 产出;环境变量 `ATLAS_GRAPH_JSON` 可覆盖路径)。**graph.json 缺失或不可解析时,这三个工具返回 `isError: true` 并提示「请先 pnpm build」——不静默降级、不返回空结果冒充成功**;四个条目工具与白板工具不受影响,仍开箱即用。返回的 id 可直接续调:`get_recommendations(include="all")` 里 `recipes[].id` 可传给 `get_recipe`、`paths[].id` 可传给 `get_path`,推荐/步骤里的条目 id 可传回 `get_entry` / `build_prompt`。

**白板(V21)怎么接:** 用户在站点 `/studio/` 把条目拖上画布、摆位、逐节点调参,然后任选其一交给你——「下载板文件」得到的 `*.atlas-board.json`,或「分享链接」(形如 `…/studio/#b=…`)。你调用 `build_board_prompt({ "path": "<绝对路径>" })` 或 `({ "url": "<链接>" })`,拿到板规格 + Prompt 后照着实现:先按各节点内嵌的条目 Prompt 造组件本体,再按「画布与布局」一节的位置、行归属与间距摆到同一页面。板里的数值是用户锁定的,不要自行调整;同一条目出现多次时各实例参数相互独立。

`category` 只收十分类枚举 id:`styles`(风格流派)/ `materials`(材质与光影)/ `motion`(动效与微交互)/ `color`(色彩与主题)/ `type`(排版)/ `layout`(布局与响应式)/ `components`(前端部件)/ `icons`(图标体系)/ `dataviz`(数据可视化)/ `principles`(交互法则);`system` 只收六来源体系 id:`apple`(Apple HIG)/ `m3`(Material 3)/ `fluent`(Fluent)/ `web-std`(Web 标准)/ `component-lib`(组件库)/ `community`(社区流派)。拿不准就先 `list_categories`,再 `search_entries` 发现 id。

## 四、条目 URL:部署子路径与可选 `ATLAS_SITE_ORIGIN`

**条目 URL 一律带部署子路径 `/uiux-atlas/`。** 站点作为 GitHub Pages 项目页发布在 `https://rethymus.github.io/uiux-atlas/` 下,server 直接读取仓库内 `astro.config.mjs` 文本里的 `base`(`mcp/server.mjs` 的 `SITE_BASE`;零依赖文本读取,不 import astro)——`get_entry` / `search_entries` 返回的条目 URL 因此形如 `/uiux-atlas/styles/glassmorphism/`(zh 页)与 `/uiux-atlas/en/styles/glassmorphism/`(en 页),拿去拼任意 origin 打开都不会 404。该行为由门禁锁定:`test:mcp` 的断言 3b 校验 `get_entry` 条目 URL 必须带部署子路径。

**可选环境变量 `ATLAS_SITE_ORIGIN`**:设置后 server 把条目 URL 输出为**绝对地址**(agent 可直接打开),未设置则输出带子路径的站内路径。值只接受 `http(s)://<host>` 形态,其余一律忽略(正则校验,`mcp/server.mjs` 的 `SITE_ORIGIN`)。本地站点可用 `http://localhost:4321`,线上站点即 `https://rethymus.github.io`。在客户端配置里加 `env` 即可:

```json
{
  "mcpServers": {
    "uiux-atlas": {
      "command": "node",
      "args": ["<repo>/mcp/server.mjs"],
      "env": { "ATLAS_SITE_ORIGIN": "https://rethymus.github.io" }
    }
  }
}
```

换部署域名/子路径只需改 `astro.config.mjs` 的 `site` / `base` 两处,server 与各校验脚本自动跟随。

**配方页与路径页的在线地址(与条目页同口径):** 三个关系工具返回的 `url` 同样带部署子路径——配方详情页形如 `/uiux-atlas/recipes/<配方id>/`(en 页在 `/en/` 下,如 `/uiux-atlas/en/recipes/glass-card-pro/`),路径详情页形如 `/uiux-atlas/paths/<路径id>/`(如 `/uiux-atlas/paths/path-zero-to-glass/`);地址直接取自 graph.json 节点的 `hrefZh` / `hrefEn`(与站内同一份 `src/lib/urls.ts` 口径),设置 `ATLAS_SITE_ORIGIN` 后同样输出为可直接打开的绝对地址。graph.json 的产出路径可用环境变量 **`ATLAS_GRAPH_JSON`** 覆盖(如指向另一份构建产物或自定义导出;缺省即 `<repo>/dist/registry/graph.json`,传相对路径时相对 server 进程工作目录,建议写绝对路径)。

## 五、三分钟验证

**第 1 分钟 —— 先验 server 本身(不依赖任何客户端):**

```bash
# 在仓库根(uiux-atlas/)内执行
pnpm run test:mcp        # 等价:node scripts/test-mcp-server.mjs
```

预期输出 `test-mcp-server: PASS (50/50 assertions)`——50 断言:initialize 响应含 capabilities 与 serverInfo 且协商版本 `2025-03-26`、tools/list 含八个工具、`get_entry(glassmorphism)` 未报错且含「毛玻璃」、条目 URL、DTCG 地址与参考图地址带部署子路径 `/uiux-atlas/`、`build_prompt(blur=30)` 未报错且含 `blur 30px`;关系工具:`get_recommendations(glassmorphism)` 含 `materials/backdrop-filter` 且关系类型为 `curated`、`locale=en` 切英文、`include=all` 入向反向非空且命中配方归属(`glass-card-pro`)与路径归属(`path-zero-to-glass` 第 1 步)、`get_recipe(glass-card-pro)` 的 prompt 含关键参数(`blur` `20px`)且配方页地址带部署子路径、`get_path(path-zero-to-glass)` 步骤数为 6(每步 whyNow,末步指向配方)、三个工具的未知 id 均返回 `isError`、以及 graph.json 缺失(用 `ATLAS_GRAPH_JSON` 指向不存在文件的独立探针进程)返回 `isError` 且说明含「请先 pnpm build」;白板工具:`build_board_prompt` 的 `path` / `url` / `board` 三种入参、同条目多实例提示、节点内嵌的条目 Prompt 与 `build_prompt` 产物逐字相同、精简模式裁掉节点验收段、越界几何 / 非法背景 / 未知参数逐条列入警告、缺文件 / 多入参 / 版本不符返回 `isError`。任何失败都会打印明细并 `exit 1`。三个关系工具的断言要求 `dist/registry/graph.json` 存在——克隆后未构建时先跑 `pnpm build` 再跑本测试。

**第 2 分钟 —— 客户端注册确认:** 按上文配置并完全重启客户端;Claude Desktop 在输入框工具区、Cursor 在 MCP 面板应能看到 `uiux-atlas` 与八个工具。

**第 3 分钟 —— 实弹一问:** 问客户端「用 uiux-atlas 列出全部分类」——预期返回十分类清单与计数;再问「用 uiux-atlas 搜索 glassmorphism 并给出复刻 prompt 的验收要点」,能返回条目卡与 `build_prompt` 产物即接线成功;若已 `pnpm build`,再问「glassmorphism 下一步学什么、出现在哪些配方和路径里」,能返回推荐清单与 `glass-card-pro` / `path-zero-to-glass` 即关系层也接线成功。

## 六、Agent Skill 与 DTCG

- Agent Skill:`skills/uiux-atlas/SKILL.md`,静态发布地址 `/skills/uiux-atlas/SKILL.md`。它定义检索、阅读契约、组合、导出令牌、生成 Prompt、原生语义实现与验证的完整工作流。
- DTCG:每条目 `/{category}/{slug}/tokens.json`,采用 DTCG 2025.10 风格 `$type` / `$value`;`get_entry` 与条目 `.md` 均给出地址。
- 参考图(V22):每条目 `/references/{category}/{slug}.webp`(842×560 WebP;`.thumb.webp` 为 421×280 缩略图),是站内演示舞台在默认参数 / 深色主题 / 减动效下的确定性截图;`get_entry` 与条目 `.md` 均给出地址,条目页演示面板头有入口,同一张图也是该页的 `og:image`。口径:站内自摄、不是官方产品截图,图里没有动效——时序与打断行为以 `behavior` 契约与 `build_prompt` 为准。文件由 `pnpm run references:update` 重拍(`pnpm run check:references` 逐条校核是否过期)。
- Prompt v2 校验:`node scripts/verify-prompt-v2.mjs`——仅交互契约与捕获清单双双 authored + approved 的条目走 v2(双语段落 + 站内/MCP 精确 parity + 相对修复前字节稳定);其余条目全量断言站点与 MCP 输出均与旧版渲染逐字节一致(旧版基准固定为提交 f9f7338 的站点渲染器与数据、1390c3f 的 MCP 内联渲染器,不随 HEAD 漂移)。

## 七、常见问题(FAQ)

**Q1:要不要先 `pnpm install`?**
不需要。server 零依赖、只用 node 内建模块,接入本身不依赖仓库的任何包;装了依赖也不影响。

**Q2:stdio 是什么?要不要手动「运行服务」或开端口?**
stdio 传输 = 客户端把 server 作为**子进程**拉起,通过标准输入/输出按行收发 JSON-RPC 消息:没有 HTTP 端口、没有 URL、也没有「先手动启动 server」这一步(配置里写了绝对路径,客户端自己负责 spawn)。若你的客户端只支持 HTTP/SSE 远程 MCP,需要自行加桥接层,本仓库不含。手动调试可喂一行 initialize 看回包:

```bash
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"manual","version":"0.0.0"}}}' | node mcp/server.mjs
```

预期 stdout 恰好一行 initialize 响应(server 日志一律走 stderr,stdout 只允许合法 MCP 消息——自行改代码时勿往 stdout 打印别的东西)。

**Q3:路径相关报错(`spawn ENOENT` / server 连不上)?**
- `args` 必须写**绝对路径**——相对路径的解析起点随客户端工作目录而变,这是最常见翻车点;
- Windows 下 JSON 反斜杠必须转义(`C:\\Users\\...`),或直接写正斜杠(`C:/Users/...`);
- 路径含空格无需额外加引号/转义——JSON 数组的每个元素本身就是完整的一个参数;
- 改完配置必须**完全退出**客户端再启动(子进程才会以新配置拉起;Claude Desktop 要从托盘退出,Cursor 重载窗口);
- 确认 `node` 对客户端可见:部分 GUI 客户端继承的 PATH 不含 nvm/volta 安装的 node,此时把 `command` 也写成绝对路径(如 `"/usr/local/bin/node"` 或 `"C:\\Program Files\\nodejs\\node.exe"`,`args` 不变);
- 仍失败看客户端日志:Claude Desktop `Settings → Developer`(含 MCP logs 文件);Cursor `View → Output → MCP`。

**Q4:权限与安全?**
- server 只读仓库内 `src/content/entries/<分类>/<slug>/schema.json` 与构建产出的 `dist/registry/graph.json`(或 `ATLAS_GRAPH_JSON` 指向的文件):无网络访问、无文件写入、不读任何凭据;把它指向你信任的本地克隆即可,无需额外授权开关;
- Claude Desktop 对本地 stdio MCP 首次调用会弹一次允许确认,之后按会话记住;Cursor 需在 MCP 面板手动 enabled;
- 工具层错误(条目/配方/路径不存在、过滤值非法、未知参数名、graph.json 缺失)以 `isError: true` 的工具结果返回,属正常业务回执;协议层错误(-32601/-32602/-32700)才说明请求形状不对。

**Q5:报 `unknown category/system` 或「entry not found」?**
`category` / `system` 只收上文枚举 id(传中文或别名会报错,合法 id 列表在错误信息里);`get_entry` / `get_recommendations` 支持唯一 slug 短名,slug 撞名时必须给全 id(`分类/slug`)——先用 `search_entries` 拿精确 id;`get_recipe` / `get_path` 只收配方 / 路径 id(错误信息会列出全部可用 id)。关系工具报「关系图数据缺失」时,先在仓库根执行 `pnpm build` 产出 `dist/registry/graph.json`(或用 `ATLAS_GRAPH_JSON` 指向已有的 graph.json)。
