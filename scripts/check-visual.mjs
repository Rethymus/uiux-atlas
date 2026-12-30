// dist/ 视觉回归门禁(依赖仅 devDependencies:puppeteer-core + pngjs;浏览器用系统已装
// Microsoft Edge 的 headless 模式,不下载任何浏览器二进制)。
// 对二十张样页做确定性截图,与 docs/visual-baseline/ 基线逐像素对比:
//   · 变化像素占比 ≤ 0.1% 通过(--threshold <百分比> 可覆盖,如 --threshold 0.05);
//   · Edge 探测/启动失败:默认 exit 1 并给出安装指引;ATLAS_ALLOW_NO_BROWSER=1 时
//     打印 SKIP 并 exit 0(即浏览器不可用的环境可放行其余门禁,视觉门禁自身跳过);
//   · --update 重建基线(覆盖 docs/visual-baseline/ 二十张 PNG);
//   · --out <目录> 额外把本次截图落盘(确定性证明 / 排查用)。
//
// --readme 模式(README 九张真实运行截图门禁):对 docs/screenshots/ 根目录的九张
// README.md / README.en.md 截图表引用 PNG 做同配方重拍与对比——
//   · node scripts/check-visual.mjs --readme           # 对当前 dist 重拍九张,与
//     docs/screenshots/ 已入库文件逐像素对比(阈值同常规 0.1%),PASS 即「README 九张 = 当前构建」;
//   · node scripts/check-visual.mjs --readme --update  # 重拍并覆盖入库九张
//     (--update 前先打印新旧逐像素 diff,便于记录重拍变化);
//   · 文件名与 README 截图表逐字一致;桌面 1440×900,`-360` 后缀用移动端 360×740;
//     rel 与主题对照 README 表与现有文件内容反推(已用 ls 对 dist/ 与 docs/screenshots/ 核对)。
//
// 用法:
//   node scripts/check-visual.mjs                    # 对比基线(基线缺失按 FAIL 处理)
//   node scripts/check-visual.mjs --update           # 重建基线
//   node scripts/check-visual.mjs --threshold 0.05   # 临时放宽阈值(百分比)
//   node scripts/check-visual.mjs --out <目录>       # 截图另存(证明/排查)
//   node scripts/check-visual.mjs --readme           # README 九张:重拍对比 docs/screenshots/
//   node scripts/check-visual.mjs --readme --update  # README 九张:重拍覆盖入库
//
// 确定性配方(六项)与 Edge 启动/静态伺服/等字体就绪/沉降的实现统一在共享模块
// scripts/lib/shot.mjs(shoot-audit.mjs 同源引用,不复制粘贴);本文件只保留
// 页面清单、阈值判定与基线/README 九张的落盘语义。
//
// 稳定性纪律:基线只允许在「同构建连跑两次、第二次与第一次截图逐字节 diff = 0」的
// 证明成立后落盘(用 --out 两目录 + 哈希对比验证);证明不成立时先排查
// (字体未就绪 → 加大 settle;动效未冻结 → 检查 RM 规则覆盖;滚动条差异 → 确认
// --hide-scrollbars 生效),修复后重证,再 --update。
//
// 基线刷新记录(非回归原因,含证据):
//   2026-12-30(V33 参考图重锚的连带吸收):主 20 张 2/20 未过——motion-dark(65,361px = 5.0433%)、
//   recipes-glass-card-pro-dark(2,945px = 0.2272%)。归因:列表 / 配方页条目卡参考缩略图(EntryCard 首子元素,
//   421×280 thumb 档)派生自参考图库,44 张参考图在视觉基线上次重锚(b14bd54e)之后又重锚过一次(ab1acaa1,
//   87 个 public 文件,含 motion/damping-craft.thumb.webp 与 motion/press-feedback.thumb.webp),当前 dist 渲染出新图。
//   逐像素归因(与 comparePng 同口径,任一 RGBA 字节不等即差异):两页差异 100% 落在缩略图矩形——motion-dark
//   全部 65,361px 在唯一一块 398×279(可视区 damping-craft 卡顶缩略图,行 317-595 / 列 937-1334,带内无稀疏行列);
//   recipes-glass-card-pro-dark 全部 2,945px 在视口最底 26 行(行 874-899 / 列 142-396)= 折叠线下 press-feedback 卡
//   缩略图顶缘切片。通道差 ≤7 级占 97.2% / 99.0%(motion:1-7 级 63,502 · 8-23 级 1,847 · ≥24 级 12,maxDelta 38;
//   glass:1-7 级 2,917 · 8-23 级 28,maxDelta 22)——webp 重编码 AA 级,无结构变化。双跑稳定性证明:同构建连拍两次,
//   主 20 张与 README 九张 sha256 逐字节一致(29/29)。只重建超阈的 2 张(与第一次落盘图 sha256 逐字节同源:
//   9020b40a… / f43c4d1d…);--update 连带重写的 4 张亚阈值漂移按纪律 git 还原不吸收(home-dark 875px = 0.0675%、
//   home-dark-1280 486px = 0.0475%、resources-dark 154px = 0.0119%、en-home-dark 825px = 0.0637%,与 12-29 记录同值)。
//   README 九张 9/9 通过未动。同笔订正 :3/:7 的「十六张」旧文案为二十张(V14 时代遗留,PAGES = 20 实况)。
//   2026-12-29(V33 演示文案跟随页面语言 + 条目卡缩略图):主 20 张 6/20 未过、README 九张 1/9 未过,归因分两拨。
//   ① 条目卡开始渲染 V22 入库的 421×280 参考缩略图(EntryCard 首子元素,16:9 出血铺卡顶):四张列表类样页整版
//   变化——motion-dark(42.66%)、components-dark(39.40%)、recipes-glass-card-pro-dark(40.20%)、
//   recipes-selection-lab-dark(41.21%),差异即每张卡顶多出的缩略图带;意向内容变更。② 首页浅色两张超阈
//   (home-light 3.99%、en-home-light 4.17%):差异像素里 98.4% 只有 ±1 级(50,812 px 的通道差 ≤1),散布在
//   浅色主题的整幅渐变底上;超过 2 级的只有 841 px,全是首页计数文字(247→274 等旧基线的文字差)。同一构建
//   连拍两次 20 张与 9 张逐字节一致;V32 构建(uiux-atlas-v32 的 dist)在同机同一 Edge 上仍以 871px(0.067%)
//   通过——所以是构建变了带来的整幅渐变抖动相位差(推断:V33 新增的卡片规则改变了页面的合成 / 分块路径),
//   不是环境漂移,肉眼不可辨。双跑稳定性证明:同构建连拍两次 20 张与 9 张逐字节一致。只重建超阈的 6 张
//   (由第一次落盘图覆盖,与 --update 产物同源),其余亚阈值漂移按纪律 git 还原不吸收(home-dark 0.0675%、
//   en-home-dark 0.0637%、home-dark-1280 0.0475%、resources-dark 0.0119%)。README 九张同纪律:只重建
//   home-light-1440(同②),其余 3 张亚阈值(home-dark-1440 0.0675%、resources-light-1440 0.0130%、
//   dataviz-colorblind-dark-1440 0.0062%)还原。
//   2026-12-26(V28 地基层;另有两张来自 V27 窄屏档舞台):主 20 张 5/20 未过、
//   README 九张 1/9 未过,归因分两拨。① V28 两条新条目上站(layout/spacing-scale、layout/breakpoints):
//   首页计数文案 272→274 在 768 / 390 / 360 视口占比放大越线(round31/33/34/35/36 同因先例),graph +2
//   新节点力导向重排——home-dark-768(799px = 0.1016%)、home-dark-390(411px = 0.1249%)、
//   home-dark-360(312px = 0.1171%)、graph-dark(5,456px = 0.4210%)。② V27「窄屏档的演示舞台」
//   (global.css:窄屏单栏档 ≤900px 整档隐藏舞台铭牌):login-form-mascot-dark-390(5,280px = 1.6041%)与 README
//   entry-glassmorphism-dark-360(3,226px = 1.2110%)的差异即铭牌带消失、舞台内容上移;这两条条目 V28 未动。
//   皆意向内容变更。双跑稳定性证明:同构建连拍两次 20 张与 9 张哈希逐字节一致。V28 入库的只有①的 4 张
//   (由第一次落盘图覆盖,与 --update 产物同源);②的两张在工作树里先行重拍,好让全站链在合并树上跑绿,
//   但不随 V28 提交——它们是 V27 的像素改动,由 V27 自己的分支带进来。其余保留(首页各视口 0.047–0.068%、
//   components-dark 0.071%、en-home 双主题 0.063%、recipes-glass-card-pro 0.004%,以及 README 首页
//   dark / light 1440 两张 0.067% 的亚阈值漂移不吸收)。
//   2026-12-24(V26 舞台可读性与版面):1/20 未过——pointer-guide-expression-dark(12,336px = 0.952%)。
//   归因:该条演示的标题「Pointer Guide / 指针向导」原先压在铭牌下(V26 普查点名的版面缺陷),舞台顶部
//   抬出 48px 安全区后标题落到铭牌下方,差异全部落在舞台左上角;意向内容变更。双跑稳定性证明:同构建
//   连拍两次 20 张哈希逐字节一致。仅重建这 1 张(由第一次落盘图覆盖,与 --update 产物同源),其余 19 张
//   保留(首页各视口 0.047–0.094%、components-dark 0.071%、en-home 0.064% 的亚阈值漂移与 V25 记录同值,不吸收)。
//   README 九张 9/9 通过,未动。
//   2026-12-22(V25 axe 实机):首轮 7/20 未过——motion-dark(6.16%)、graph-dark(2.06%)、
//   en-home-light(0.32%)三张的根因不是本波改了像素,而是 astro.config.mjs 改动(自带 Shiki 主题)
//   让 Astro 清空内容数据仓,「策展序」(此前并无定义,实为数据仓 Map 插入序)整站重排
//   (272 条里只有 2 条还在原位);把旧序钉死为 src/data/curation-order.mjs 并重建后三张归零
//   (motion / graph 0.000%,en-home-light 回到 0.064% 亚阈值)。余下 4 张超阈归因:
//   styles-glassmorphism-dark(4,226px = 0.326%)、login-form-mascot-dark(6,234px = 0.481%)、
//   login-form-mascot-dark-390(4,389px = 1.333%)、pointer-guide-expression-dark(6,240px = 0.481%)
//   ——`.stage-plate` 由半透明改不透明(V25 对比度修复:铭牌压在浅色演示内容上时 --text-dim
//   对比度不足,99 处违规),差异全部落在铭牌带;条目页 1440 档的两张同时吸收了 V22「参考图 ↗」
//   入口当时按纪律未吸收的 982px(链接 + 「官方默认」左移)。皆意向内容变更。
//   双跑稳定性证明:同构建连拍两次 20 张哈希逐字节一致。仅重建上述 4 张(由第一次落盘图覆盖,
//   与 --update 产物同源),其余 16 张保留(首页各视口 0.047–0.094%、components-dark 0.071%、
//   en-home-dark 0.064% 的亚阈值漂移不吸收)。README 九张同纪律:双跑一致,5/9 超阈同为铭牌不透明
//   (entry-glassmorphism dark / light 1440 与 dark-360、nav-menu-dark-1440、dataviz-colorblind-dark-1440,
//   0.24%–1.11%),条目页 1440 档四张同时吸收 V22 未吸收的 982px 链接漂移;仅重建这 5 张,其余 4 张保留。
//   2026-12-21(V22 条目参考图):login-form-mascot-dark-390(874px = 0.2655%)超阈。归因:条目页演示
//   面板头新增「参考图 ↗」入口(V22),390px 视口下该链接像素占比放大越线;意向内容变更。
//   双跑稳定性证明:同构建连拍两次 20 张哈希逐字节一致。仅重建上述 1 张,其余 19 张保留
//   (--update 重写的 12 张亚阈值漂移基线按纪律 git 还原:条目页 1440 档的新增链接像素
//   982px = 0.0758% 低于阈值不吸收;首页 / 分类页漂移与本批无关)。README 九张同纪律:
//   双跑一致,仅重建 entry-glassmorphism-dark-360(866px = 0.3251%),其余 8 张还原。
//   2026-12-13(round36 第七波):首页 dark 360px(314px = 0.1179%)/
//   graph dark(49,399px = 3.8117%)超阈。归因:empty 原位升格(F1空态×F2非阻断格新版
//   演示)+ 四新条目(search-field/editable/segment-display/ticker)上站——首页计数文案
//   268→272(360px 视口占比放大越线,round31/33/34/35 同因先例),graph +4 新节点力导向
//   重排;皆意向内容变更。双跑稳定性证明:同构建连拍两次 20 张哈希逐字节一致。
//   仅重建上述 2 张,其余 18 张保留(--update 重写的 6 张亚阈值漂移基线按纪律 git 还原:
//   en-home 双语 0.0636%/0.0641%、home-390/768/1280 计数文案漂移、components-dark 漂移,
//   全部低于阈值不吸收,r32 同因先例)。本轮吸收与条目上站同轮完成(round32 教训)。
//   2026-12-13(round35 第六波,勘误:本轮实上站 2 条):home-dark-390(379px = 0.115%)超阈。
//   归因:二新条目(blocking-loading/tags-input)上站——首页计数文案 266→268,390px
//   视口占比放大越线(round31/33/34 同因先例);皆意向内容变更。双跑稳定性证明:同构建
//   连拍两次 20 张哈希逐字节一致。仅重建 1 张,其余 19 张保留。本轮吸收与条目上站同轮完成。

//   2026-12-13(round34 第五波):graph-dark(88,163px = 6.803%)/
//   home-dark-768(797px = 0.101%)/home-dark-360(314px = 0.118%)超阈。归因:四新条目
//   (spinner/validation-message/sparkline/stat)上站——graph +4 新节点力导向重排;
//   首页计数文案 262→266(768/360 视口占比放大越线,round31/33 同因先例);皆意向内容
//   变更。双跑稳定性证明:同构建连拍两次 20 张哈希逐字节一致。仅重建上述 3 张,其余
//   17 张保留(其余视口亚阈值漂移按纪律不吸收)。本轮吸收与条目上站同轮完成(r32 教训)。

//   2026-12-12(round33 第四波):graph-dark(47,554px = 3.669%)/
//   home-dark-360(270px = 0.1014%,险超)超阈。归因:四新条目(pin-input/minimap/
//   tree-view/result-page)上站——graph +4 新节点力导向重排;首页计数文案 258→262
//   在 360px 视口占比放大越线(round31 同因先例);皆意向内容变更。双跑稳定性证明:
//   同构建连拍两次 20 张哈希逐字节一致。仅重建上述 2 张,其余 18 张保留(首页其余
//   视口 186px 级亚阈值漂移按纪律不吸收)。本轮吸收与条目上站同轮完成(round32 教训)。
//   2026-12-12(round32 第三波遗漏吸收):components-dark(2,918px = 0.225%)/
//   graph-dark(5,101px = 0.394%)超阈。归因:round32 三新条目(popconfirm/menubar/
//   interstitial)上站未随轮刷新基线——components 分类计数文案 60→63(★★★ 44→47、
//   组件库 33→34、社区流派 8→9),graph +3 新节点力导向重排;皆意向内容变更。
//   双跑稳定性证明:同构建连拍两次 20 张哈希逐字节一致。仅重建上述 2 张;
//   首页 728/721px 级亚阈值计数漂移(255→258)按纪律不吸收。吸收后 20/20 全绿,
//   同时证工作树 ParamPanel L3 重构像素零影响(含面板岛的 entry 样页在 L3 在树
//   下逐字节一致 PASS)。
//   2026-12-11(round31 第二波):home-dark-390(0.114%)/home-dark-360(0.103%)/
//   motion-dark(5.51%)/components-dark(1.41%)/graph-dark(2.36%)超阈。
//   归因:首页计数文案 252→255;components 分类 +3 新条目;motion 分类 +round30
//   sheet/popover/PiP 嵌入的 curated 面板变化 + round31 关系接线;graph +3 新节点;
//   皆意向内容变更。双跑哈希一致。仅重建上述 5 张,其余 15 张保留。
//   2026-12-10(round30 试点):home-dark-360(294px = 0.110%,险超阈值)与
//   graph-dark(66,493px = 5.13%)超阈。归因:首页分类条目计数文案变化
//   (components 54→57、全站 249→252,dist 源文本实测);graph 页 +3 新节点
//   (sheet/popover/picture-in-picture)+ 9 条新关系力导向重排——皆意向内容变更。
//   双跑稳定性证明:同构建连拍两次 20 张哈希逐字节一致。仅重建上述两张,
//   其余 18 张旧基线原样保留(≤0.03% 漂移不吸收)。
//   2026-12-09(24 号刷新批次 1):styles-glassmorphism-dark(9,109px = 0.703%)、
//   graph-dark(6,161px = 0.475%)超 0.1% 阈值;README 侧 entry-glassmorphism-
//   dark-1440(0.703%)/ entry-glassmorphism-light-1440(0.712%,9,230px)同因超阈。
//   归因:① glassmorphism 本批(24 号前沿刷新批次 1)嵌套圆角教学形态(form/pad
//   参数 + 嵌套对照构图)与 gm-fade 入场动画修复、arcGap 几何更正——意向内容变更
//   (dark 9,109px / light 9,230px,README 双跑哈希 82ad17af/5bb6cc84 两轮全同);
//   ② graph 页图谱新增 layout/css-random 与 principles/reduced-motion-final-state
//   两节点及 5 条新关系(4 条互链反向供货 + grain-gradient 供货),力导向布局整体
//   重排——意向内容变更。双跑稳定性证明:同构建连拍两次,主 20 张与 README 9 张
//   截图哈希均逐字节一致。仅重建上述 2+2 张受影响样页,其余 18+7 张旧基线原样
//   保留(其间 ≤0.03% 的微小漂移未超阈值,不吸收进基线)。
//   2026-12-09(H2 收口期浅色漂移):home-light / en-home-light(及 README 侧 home-light-1440、
//   entry-glassmorphism-light-1440、resources-light-1440)三/五张浅色样页与旧基线
//   出现「页头+文档顶部渐变带」±1/255 逐像素漂移(3,758 / 2,943 / 3,345 / 2,513 px,
//   逐通道差恰为 ±1,无结构差异,全部 dark 样页 0 差)。逐项排查:
//   ① 浏览器版本——排除:msedge.exe ProductVersion=158.0.4370.61(2026-12-05 20:22
//     由 158.0.4370.45 自动更新),但用仍保留的 158.0.4370.45 旧版可执行文件对同一
//     dist 重拍,home-light/en-home-light 与今日 .61 产物逐字节一致(0a95942d /
//     be30f42a),两版本渲染相同 → 非浏览器更新所致;
//   ② 根因——意向内容变更的副作用:V18 页脚新增「交互契约工作台」入口(li)与 H1
//     条目页瘦身使 body 总高变化,而浅色主题的环境光晕 --bg-wash 三盏灯以 body
//     高度百分比定位(如 at 12% -8%),body 高每变一截灯位随之漂移数 px,渐变斜坡
//     区 ±1 取整翻转;实证:从 dist 去掉该页脚 li 重拍,home-light/en-home-light 与
//     旧基线逐字节一致(ad15c1ee/4cefe7a9),resources-light-1440 同样逐字节归位,
//     entry-glassmorphism-light-1440 残余 598px ±1 同带(另有 H1 瘦身改变条目页
//     body 高,同类机制);今日(12-09)同构建四轮重拍逐字节一致。
//   判定:非回归(无结构差异、浏览器无关、由已入库的意向功能/瘦身内容所致),
//   按既有 --update 模式仅重建上述受影响样页;该脆弱性已在 notes 记为 P3
//   (--bg-wash 以 body 高度百分比定位,任何改变页高的内容都会移动浅色顶部光晕)。
//
// 默认不写任何文件(与 check-perf/check-layout 同口径);仅 --update 写基线
// (--readme 时为 docs/screenshots/ 九张)、--out 写截图、FAIL 时写排查产物到
// out/visual-fail/。检查顺序:check:all 末尾(最后一步;check:readme-shots 紧随其后;
// 浏览器不可用环境的放行语义不影响前置门禁)。
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  NO_BROWSER_GUIDANCE,
  capturePage,
  closeEdge,
  comparePng,
  findEdgeExecutable,
  launchEdge,
  readConfigBase,
  sha256,
  startStaticServer,
} from "./lib/shot.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const dist = join(root, "dist");
const BASELINE_DIR = join(root, "docs", "visual-baseline");
const README_SHOTS_DIR = join(root, "docs", "screenshots");
const FAIL_DIR = join(root, "out", "visual-fail");

const BASE = readConfigBase(root);

// ── 二十张样页:原十一张 + V14 角色/指针/Selection Lab + V17 首页响应式与英文深色。──
const PAGES = [
  { name: "home-dark", rel: "index.html", theme: "dark", label: "首页 dark" },
  { name: "home-light", rel: "index.html", theme: "light", label: "首页 light" },
  { name: "home-dark-1280", rel: "index.html", theme: "dark", width: 1280, height: 800, label: "首页 dark 1280px" },
  { name: "home-dark-768", rel: "index.html", theme: "dark", width: 768, height: 1024, label: "首页 dark 768px" },
  { name: "home-dark-390", rel: "index.html", theme: "dark", width: 390, height: 844, label: "首页 dark 390px" },
  { name: "home-dark-360", rel: "index.html", theme: "dark", width: 360, height: 740, label: "首页 dark 360px" },
  { name: "styles-glassmorphism-dark", rel: "styles/glassmorphism/index.html", theme: "dark", label: "styles/glassmorphism dark" },
  { name: "motion-dark", rel: "motion/index.html", theme: "dark", label: "motion 分类 dark" },
  { name: "resources-dark", rel: "resources/index.html", theme: "dark", label: "resources dark" },
  { name: "trends-dark", rel: "trends/index.html", theme: "dark", label: "trends dark" },
  { name: "recipes-glass-card-pro-dark", rel: "recipes/glass-card-pro/index.html", theme: "dark", label: "recipes/glass-card-pro dark" },
  { name: "paths-path-zero-to-glass-dark", rel: "paths/path-zero-to-glass/index.html", theme: "dark", label: "paths/path-zero-to-glass dark" },
  { name: "components-dark", rel: "components/index.html", theme: "dark", label: "components 分类 dark" },
  { name: "login-form-mascot-dark", rel: "components/login-form-mascot/index.html", theme: "dark", label: "登录角色 dark" },
  { name: "login-form-mascot-dark-390", rel: "components/login-form-mascot/index.html", theme: "dark", width: 390, height: 844, label: "登录角色 dark 390px" },
  { name: "pointer-guide-expression-dark", rel: "motion/pointer-guide-expression/index.html", theme: "dark", label: "指针向导 dark" },
  { name: "recipes-selection-lab-dark", rel: "recipes/selection-lab/index.html", theme: "dark", label: "Selection Lab 配方 dark" },
  { name: "graph-dark", rel: "graph/index.html", theme: "dark", label: "graph dark" },
  { name: "en-home-light", rel: "en/index.html", theme: "light", label: "en 首页 light" },
  { name: "en-home-dark", rel: "en/index.html", theme: "dark", label: "en 首页 dark" },
];

// ── README 九张(docs/screenshots/ 根目录;文件名与 README.md / README.en.md
//    截图表逐字一致,已用 ls 核对九个文件与 dist/ 对应页面均存在):桌面 1440×900,
//    `-360` 后缀为移动端 360×740;rel 与主题按 README 截图表与现有文件内容反推 ──
const README_SHOTS = [
  { name: "home-dark-1440", rel: "index.html", theme: "dark", width: 1440, height: 900, label: "README 首页 dark" },
  { name: "home-light-1440", rel: "index.html", theme: "light", width: 1440, height: 900, label: "README 首页 light" },
  { name: "entry-glassmorphism-dark-1440", rel: "styles/glassmorphism/index.html", theme: "dark", width: 1440, height: 900, label: "README 条目 styles/glassmorphism dark" },
  { name: "entry-glassmorphism-light-1440", rel: "styles/glassmorphism/index.html", theme: "light", width: 1440, height: 900, label: "README 条目 styles/glassmorphism light" },
  // readme-3(视觉精修 R5 二轮):该图曾以 scrollY=0 取景,折叠线(y=740)恰好把
  // demo 底部的背景切换 tab 行(雪山/星空/渐变,pill 顶缘 y≈708)从纵向正中切平
  // ——pills 下半消失,读作「截坏了」。固定滚动位 +36px(scrollY 由 scripts/lib/
  // shot.mjs capturePage 支持):tab 行完整上移,折叠裁切线落进其下仍在延续的
  // demo 背景图内部,不再压任何交互控件
  { name: "entry-glassmorphism-dark-360", rel: "styles/glassmorphism/index.html", theme: "dark", width: 360, height: 740, scrollY: 36, label: "README 条目 styles/glassmorphism dark 360px" },
  { name: "nav-menu-dark-1440", rel: "components/nav-menu/index.html", theme: "dark", width: 1440, height: 900, label: "README 条目 components/nav-menu dark" },
  { name: "resources-light-1440", rel: "resources/index.html", theme: "light", width: 1440, height: 900, label: "README 资源页 light" },
  { name: "trends-dark-1440", rel: "trends/index.html", theme: "dark", width: 1440, height: 900, label: "README 趋势页 dark" },
  { name: "dataviz-colorblind-dark-1440", rel: "dataviz/dataviz-colorblind-safe/index.html", theme: "dark", width: 1440, height: 900, label: "README 条目 dataviz/dataviz-colorblind-safe dark" },
];

const DEFAULT_THRESHOLD_PCT = 0.1; // 变化像素占比 ≤ 0.1% 通过(ask 阈值)

// ── 参数解析 ──
function parseArgs(argv) {
  const args = { update: false, thresholdPct: DEFAULT_THRESHOLD_PCT, out: null, readme: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--update") args.update = true;
    else if (a === "--readme") args.readme = true;
    else if (a === "--threshold") {
      const v = Number(argv[++i]);
      if (!Number.isFinite(v) || v < 0 || v > 100) {
        console.error(`check-visual:--threshold 需为 0~100 的百分比数值,收到:${argv[i]}`);
        process.exit(2);
      }
      args.thresholdPct = v;
    } else if (a.startsWith("--threshold=")) {
      const v = Number(a.slice("--threshold=".length));
      if (!Number.isFinite(v) || v < 0 || v > 100) {
        console.error(`check-visual:--threshold 需为 0~100 的百分比数值,收到:${a}`);
        process.exit(2);
      }
      args.thresholdPct = v;
    } else if (a === "--out") args.out = argv[++i] ?? "";
    else if (a.startsWith("--out=")) args.out = a.slice("--out=".length);
    else {
      console.error(`未知参数:${a}(支持 --update / --readme / --threshold <pct> / --out <目录>)`);
      process.exit(2);
    }
  }
  return args;
}

// ── 主流程 ──
const args = parseArgs(process.argv.slice(2));
const threshold = args.thresholdPct / 100;
const TAG = args.readme ? "check-visual(--readme)" : "check-visual";

if (!existsSync(dist)) {
  console.error(`${TAG}:dist missing: ${dist} — run "pnpm -C uiux-atlas run build" first`);
  process.exit(1);
}

const PAGES_ACTIVE = args.readme ? README_SHOTS : PAGES;
const REF_DIR = args.readme ? README_SHOTS_DIR : BASELINE_DIR;

const edge = findEdgeExecutable();
if (!edge) {
  if (process.env.ATLAS_ALLOW_NO_BROWSER === "1") {
    console.log(`${TAG}:SKIP — 未探测到 Microsoft Edge(ATLAS_ALLOW_NO_BROWSER=1,按约定放行)`);
    process.exit(0);
  }
  console.error(`${TAG}:FAIL — 未探测到 Microsoft Edge\n` + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

let serverHandle;
try {
  serverHandle = await startStaticServer(dist, BASE);
} catch (err) {
  console.error(`${TAG}:FAIL — 本地静态服务器启动失败:${err?.message ?? err}`);
  process.exit(1);
}
const { server, port } = serverHandle;
const origin = `http://127.0.0.1:${port}`;

let browser;
let profileDir;
let debugPort;
let browserWSEndpoint;
try {
  ({ browser, profileDir, browserWSEndpoint } = await launchEdge(edge));
  debugPort = new URL(browserWSEndpoint).port;
} catch (err) {
  server.close();
  if (process.env.ATLAS_ALLOW_NO_BROWSER === "1") {
    console.log(`${TAG}:SKIP — Edge 启动失败(ATLAS_ALLOW_NO_BROWSER=1,按约定放行):${err?.message ?? err}`);
    process.exit(0);
  }
  console.error(`${TAG}:FAIL — Edge 启动失败:${err?.message ?? err}\n` + NO_BROWSER_GUIDANCE);
  process.exit(1);
}

console.log(`${TAG}:Edge = ${edge}`);
console.log(
  `${TAG}:dist 静态伺服 ${origin}${BASE}(模式:${args.readme ? "README 九张 docs/screenshots" : "基线 docs/visual-baseline"};阈值 ${args.thresholdPct.toFixed(4)}%)`,
);

const outDir = args.out ? resolve(args.out) : null;
if (outDir) mkdirSync(outDir, { recursive: true });

const captured = [];
try {
  for (const pageDef of PAGES_ACTIVE) {
    const { png, url, ms } = await capturePage(browser, origin, BASE, pageDef);
    captured.push({ pageDef, png, url, ms });
    if (outDir) {
      const p = join(outDir, `${pageDef.name}.png`);
      writeFileSync(p, png);
      console.log(`  [shot] ${pageDef.name} → ${p} (${png.length}B, ${ms}ms, ${sha256(png).slice(0, 8)})`);
    } else {
      console.log(`  [shot] ${pageDef.name} (${png.length}B, ${ms}ms, ${sha256(png).slice(0, 8)})`);
    }
  }
  } catch (err) {
    await closeEdge(browser, profileDir, debugPort);
    server.close();
    console.error(`${TAG}:FAIL — 截图阶段失败:${err?.message ?? err}`);
    process.exit(1);
  }
await closeEdge(browser, profileDir, debugPort);
server.close();

// ── 落盘(--update)或对比 ──
if (args.update) {
  mkdirSync(REF_DIR, { recursive: true });
  let changed = 0;
  for (const { pageDef, png } of captured) {
    const p = join(REF_DIR, `${pageDef.name}.png`);
    // 覆盖前如实报告新旧差异(逐像素;仅供记录,不改变 --update 的退出语义)
    if (existsSync(p)) {
      const r = comparePng(readFileSync(p), png);
      if (r.dimensionMismatch) {
        console.log(
          `  [update] ${pageDef.name} · 尺寸变化 基线 ${r.widthB}×${r.heightB} → 本次 ${r.widthA}×${r.heightA}`,
        );
        changed += 1;
      } else if (r.diffPixels > 0) {
        console.log(
          `  [update] ${pageDef.name} · 与旧文件差异 ${r.diffPixels}/${r.totalPixels} = ${(r.ratio * 100).toFixed(6)}%`,
        );
        changed += 1;
      } else {
        console.log(`  [update] ${pageDef.name} · 与旧文件逐字节一致`);
      }
    } else {
      console.log(`  [update] ${pageDef.name} · 旧文件缺失,首次落盘`);
      changed += 1;
    }
    writeFileSync(p, png);
  }
  console.log(`${TAG}:UPDATE — 参考已重建:${REF_DIR}(${captured.length} 张,其中 ${changed} 张与旧文件有差异/新增)`);
  console.log(`${TAG}:PASS — --update 模式不执行对比(重建即视为新参考)`);
  process.exit(0);
}

let failures = 0;
for (const { pageDef, png } of captured) {
  const baselinePath = join(REF_DIR, `${pageDef.name}.png`);
  if (!existsSync(baselinePath)) {
    failures += 1;
    console.log(`  [FAIL] ${pageDef.label} · 基线缺失(${baselinePath})—— 首次建立请运行 --update(须先通过双跑稳定性证明)`);
    continue;
  }
  const baselineBuf = readFileSync(baselinePath);
  const r = comparePng(baselineBuf, png);
  if (r.dimensionMismatch) {
    failures += 1;
    console.log(
      `  [FAIL] ${pageDef.label} · 尺寸不一致 基线 ${r.widthB}×${r.heightB} vs 本次 ${r.widthA}×${r.heightA} —— 视口/滚动条/缩放配置漂移,排查后 --update`,
    );
    mkdirSync(FAIL_DIR, { recursive: true });
    writeFileSync(join(FAIL_DIR, `${pageDef.name}.png`), png);
    continue;
  }
  const pct = r.ratio * 100;
  const ok = r.ratio <= threshold;
  console.log(
    `  [${ok ? "PASS" : "FAIL"}] ${pageDef.label} · 变化像素 ${r.diffPixels}/${r.totalPixels} = ${pct.toFixed(6)}%(阈值 ${(threshold * 100).toFixed(4)}%)`,
  );
  if (!ok) {
    failures += 1;
    mkdirSync(FAIL_DIR, { recursive: true });
    writeFileSync(join(FAIL_DIR, `${pageDef.name}.png`), png);
  }
}

if (failures > 0) {
  console.error(`${TAG}:FAIL — ${failures}/${captured.length} 页未过${args.readme ? " README 截图" : "基线"}对比(排查产物:out/visual-fail/)`);
  process.exit(1);
}
console.log(`${TAG}:PASS — ${captured.length} 页全部通过${args.readme ? " README 截图" : "视觉基线"}对比`);
process.exit(0);
