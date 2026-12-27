// axe 实机无障碍门禁(V25):对 dist 的全部页面,在 Edge headless 里注入 axe-core(开发依赖,版本钉死)跑全规则,
// 任一未豁免的违规即 FAIL。填补路线图 V2「Lighthouse / axe 性能与无障碍实机验收」的 axe 一半——
// 此前只有静态四项(img alt / 图标钮具名 / 恰一 h1 / lang)与 8 个页面的 V14 浏览器检查,没有跑过权威规则集。
//
// 用法:
//   node scripts/check-axe.mjs                 全部页面 × 桌面深色 + 桌面浅色;KEY_MOBILE 各跑一次移动端深色;
//                                             有演示舞台的页面(条目页 / 配方页)另跑移动端深色,zh 的再跑 768 / 900 两档窄屏深色(V27)
//                                             与单栏宽屏档 901×768 深色(V30)
//   可选:--mobile          全部页面再加一遍移动端深色(360×740;全量较慢,默认只跑 KEY_MOBILE 与有演示舞台的页面)
//        --only <页面...>   只查这些页面(dist 相对路径,形如 components/button/ 或 index.html);点名时各档都跑
//        --workers <n>      独立 Edge 实例数(默认 4;见 gate-kit 的 spec.pool)
//        --mutate <变异名>  自测用:往页面里注入一种违规,验证门禁逮得住(见 MUTATIONS);须与 --only 同用
//        --vp <名>=<宽>x<高>[,zh|all]
//                          普查 / 排障用(V30):临时加一档深色视口,不进默认配方;给了就只跑这一档(约 2–3 分钟),
//                          证据另落 out/axe-proof/census-<名>.json,不覆盖 summary.json。zh(缺省)= 有演示舞台的 zh 页面
//                          (与 768 / 900 两档同一范围),all = 全部页面;与 --only 同用时只跑点名的页面。写法错 exit 2
//   参数用法错误 exit 2;Edge 缺失默认 exit 1 + 安装指引,ATLAS_ALLOW_NO_BROWSER=1 → SKIP exit 0;
//   dist 缺失 exit 1;axe-core 未安装或版本与 AXE_VERSION 不符 exit 1。证据落 out/axe-proof/summary.json。
//
// 配方:主题经 localStorage 预置 + prefers-color-scheme 仿真;仿真 prefers-reduced-motion: reduce——CSS 入场 / 揭示
//   动画瞬时落终态;JS 驱动(WAAPI / motion 库)的有限动画等它跑完再取样(最长 2.5 秒;无限循环的不等),否则会把
//   淡入到一半的卡片判成对比度违规(首次不带减动效的探针把首页与配方目录页「揭示到一半」的卡片判成了违规,
//   第二次全量复测把 stagger-orchestration 淡入中的标签判成了 3.4:1)。导航到 load → 漚到演示 → 等演示就位(条目页:
//   client:load 岛屿去掉 ssr 且 .demo-stage 已挂载;配方页:client:visible 岛屿,不滚到它永远不水合;Studio 页:白板
//   data-wb-ready="true";最长 20 秒)→ 回到页顶 → fonts.ready → 沉降 350ms → 等有限动画收尾 → 注入 axe →
//   axe.run(document) 全规则,只取 violations(incomplete 另行抽样普查,见设计档案)。等水合的来由:两轮全量的豁免
//   命中数差 2(374 / 376),差的都在舞台内的标题层级——推断是某条演示的 chunk 在负载重时晚于沉降才挂载,取样时整个
//   演示不在页面里;漏的不只是豁免计数,那个演示的违规也会一起漏(2026-12-23 补)。证据每行记 demo(true = 取样时
//   演示在场,null = 页面没有演示),汇总行报「演示页」数。
// 判据:每个「页面 × 条件」一条断言,未豁免违规数 = 0 才 PASS。违规节点逐个补「是否在演示舞台内」
//   (document.querySelector(target).closest('.demo-stage'))。
// 站内补充检查(V25,规则 id 记作 aria-hidden-focusable):aria-hidden="true" 的元素自己不许可聚焦、也不许有可聚焦后代
//   (axe 的 aria-hidden-focus 只查后代;可聚焦 = 原生可聚焦或
//   tabindex ≥ 0、未 disabled、不在 inert 子树里、没被 display / visibility 藏起来、有布局盒)。axe 自带的 aria-hidden-focus
//   在 isModalOpen() 为真时直接放行——「文档里有可见的 dialog / [role=dialog]」即算 modal open,带可见 dialog 的页面上那条
//   规则是空的。实测:motion/overlay-entrance 关闭态的两个按钮一直在 Tab 序,却因为该 demo 的减动效分支把关闭态填成
//   opacity 1(像个开着的 dialog)而漏报,只有机器负载重、动画停在起点(opacity 0)的那一轮才露出来。补充检查不看 modal。
// 站内补充检查(V26,规则 id 记作 stage-text-contrast / stage-layout):舞台内文字的实际可读性与版面。axe 的
//   color-contrast 对「底色牵涉舞台」的文字一律记 incomplete(舞台底是网格渐变 + --bg-elev,axe 不做逐层合成),
//   「写死的深色字直接落在深色舞台上(深色主题下 1.0–1.1:1,等于看不见)」「浅色字落在半透明白卡片上(洗白)」
//   这类全站性缺陷从未被机检过——V26 用自写探针做过全量普查并修复,判据落成这两条(探针的归因部分不进门禁)。
//   stage-text-contrast:舞台内每个「自己带文字节点」的可见元素(不在 .stage-plate / dkc- 控制条里;被 display /
//   visibility / content-visibility、clip-path:inset(50%)、text-indent:-9999px 藏起来的除外),底色链从元素往上收集
//   「有背景的层」到首个不透明层或舞台为止、再自下而上合成,层的不透明度 = 自身 alpha × 链上累计 opacity;中间有
//   非舞台层的图片 / 渐变底、文字下压着 img / canvas / video 时算不了,跳过(axe 同样记 incomplete);底色不来自舞台
//   (演示自己的不透明面板)的不归这里——那是 axe 的范围。文字色按 alpha × 累计 opacity(< 0.12 跳过)与合成底算
//   对比度(颜色一律经 1×1 canvas 转 sRGB,宽色域裁到 sRGB 与屏幕呈现一致),大字(≥24px,或 ≥18.66px 且字重 ≥700)
//   3:1、其余 4.5:1,不足即命中;整层 opacity < 0.75 的文字照样判(刻意的弱化走豁免)。比值取两位小数再判(与
//   summary 里显示的一致):AntD 的 #1677ff 对深色舞台 raw 4.495…,显示 4.50 却判败,是舍入边界的抖动,不是缺陷。
//   stage-layout:舞台内带文字节点或交互元素(button/a/input/select/textarea/[role=button]/svg/img/canvas)的可见
//   元素,盒子与铭牌 .stage-plate 相交(压铭牌)或伸出舞台 >1px(会被 overflow:hidden 裁掉)即命中。判定盒:自己有可见
//   盒的(底色 / 描边 / 替换元素)用元素盒——面板被边缘裁掉是缺陷;只是文字容器的取自身文字节点范围的包围盒(整行
//   容器比舞台宽、文字其实在台内的不算);自带裁切的文字容器(overflow ≠ visible,如省略号截断)文字盒先被自己的
//   盒子裁一道(V27 补);再被舞台之内的滚动 / 裁切容器裁一道(滚出去的行、收起的面板本来就看
//   不见),裁空的不判;整块落在舞台外的:absolute / fixed 元素与「定位祖先自己整块在台外」的不判(关着的抽屉 /
//   待入场的 toast 有意停在台外),文档流里(static / relative / sticky)的元素整块在台外是缺陷(V27 补:被挤 / 被折行
//   顶出舞台,整块看不见;此前一律不判,components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);
//   自身没有文字节点的大盒子
//   (整块卡片 / 瓷砖,只是左上角被铭牌压到一点)不判——无文字的交互 / 图形元素只在芯片 / 按钮量级(≤120×60)才判;
//   自身或祖先 opacity:0、被 clip 裁成零面积的视觉上不存在,不判;版面只记最外层(祖先已记过的后代不重复记)。
//   祖先的 overflow 只裁「包含块落在它或它之下」的后代:absolute 元素到它的包含块为止、fixed 元素到建立其包含块的祖先
//   (有 transform / filter / contain 等)为止,中间那些 overflow 容器裁不到它;一路遇到的 absolute / fixed 祖先也一样,
//   要替它重新找包含块(实测例 layout/anchor-positioning 的 .ap-pop:position: fixed,DOM 上在 overflow:hidden 的容器里,
//   却画在它外面、伸出舞台右缘 25px——按祖先链一路裁会把它裁空而漏检,V26 目检才发现)。
//   V27 起各档都判(V26 只在桌面档判):单栏档(≤1279px,V30 起与 .workbench 的单栏断点一致)里舞台铭牌整档隐藏
//   (global.css「窄屏档的演示舞台」),铭牌不可见时「压铭牌」自然不命中;演示可按需声明窄屏画布下限(.demo-stage { --stage-min-width }),
//   舞台比滚动口宽时 .demo-stage-wrap 是横向滚动容器——判定仍以舞台盒(画布)为准,画布内的内容都拖得到,不算伸出。
// 窄屏档(V27):有演示舞台的页面(dist 产物里带 .demo-stage-wrap:条目页 zh / en、配方页 zh / en)默认都跑
//   移动端深色(360×740,舞台 294×320 起);其中 zh 页面再跑单栏档两端——平板竖屏(768×1024,舞台 686×320 起)与
//   窄屏单栏档上沿(900×1200,舞台 818×320 起)。后两档抓的是同一类挤压的另一面:舞台够宽、却仍只有 320 高(说明段 /
//   铺满场景在 320 里放不下),且各有只在自己这一档出现的命中(普查:360 失败 57 条、768 另有 8 条不在 360 名单里;
//   900 档与 en 两档没有带进新条目)。来由:V27 普查 272 条条目页在移动端档通过 157 / 失败 115(压铭牌 91 条、伸出舞台
//   56 条),此前没有任何一道门禁看窄屏档的舞台版面。768 / 900 两档只跑 zh(英文页的窄屏差异由移动端档覆盖)。
// 单栏宽屏档(V30):zh 的有演示页面再跑 901×768 深色(舞台 819×560)。V30 起条目页的工作台在 1279px 及以下都是单栏
//   (此前双栏从 901px 就开始,舞台在 901–1279 只有 463–841 宽),而演示自己的窄屏布局仍按视口 ≤900px 生效、舞台定高
//   照旧(≥901),铭牌跟着单栏隐藏——于是 901–1279 这一段 = 单栏 + 演示的桌面布局 + 舞台 819–1197 × 560。这一档取它的
//   窄端(舞台最窄的 901),裁切类问题在窄端最严、往宽只松不紧。改之前的普查(五档 × 283 页):901 失败 61、1024 失败 41、
//   1100 失败 32、1180 失败 16、1280(舞台 842,与桌面同宽)0;改之后五档 0——见 out/design-study/v30/。只跑 zh,理由同上。
//   豁免登记:与 axe 规则共用同一张 EXEMPT(rule 写这两个 id,scope = 页面前缀 × 目标选择器子串,理由写在 why;
//   新命中的条目先修、确属刻意的才登记)。
// 页面路径的归一:walk 只收 index.html,rel 去掉末尾的 index.html(首页记作 index.html,英文首页记作 en/)——
//   KEY_MOBILE 与 --only 都要写归一后的路径。首版把英文首页写成 en/index.html,永远匹配不上,默认移动端因此
//   少跑一页(2026-12-22 链内实跑 9 次而非 10 次);同日改正,同一产物链外复跑刷新证据。
// 测不成:单条 60 秒看门狗(卡在哪一步记进错误信息);瞬时性失败(开页超时 / 页面被看门狗关掉 / 导航协议错误 /
//   等演示水合超时——puppeteer 报「Waiting failed: Nms exceeded」)
//   自动重测一次,仍失败才判「测不成」;连续 12 条测不成即中止。全站首两轮实跑各出现 8 条瞬时失败(推断:实例级
//   偶发卡顿,与机器负载相关),重测后全部出结果。实例数默认 4 而不是 6:6 实例的两次全站实跑分别在第 100 条、
//   第 800 条附近进程被系统杀掉(退出码 127、无堆栈;系统日志同刻记「虚拟内存不足」事件 2004,其他应用占用
//   3 GB+),4 实例两次全量实跑都跑完(1833 次,墙钟 923 / 922 秒)。
// 豁免(EXEMPT):按「规则 × 范围 × 理由」登记,范围 = 页面前缀 × 目标选择器子串;命中只豁免该节点,不影响同页同规则
//   的其余节点;证据与汇总行里如实报「豁免命中」数。三类:①舞台内的标题层级跳级(示意界面的标题不是本页文档
//   结构)②第三方官方默认色(AntD / Radix / Apple 的主色、链接色、占位符——演示逐字复刻,条目里如实标注不达 AA)
//   ③演示的受测对象(对比度工作台的试样色样、读数条同步给出实测比值)与纯装饰文字(水印)。裁决记录见
//   out/design-study/v25/axe-实机验收与门禁.md。
// 变异自测(2026-12-22 实跑,见 MUTATIONS):img-alt / contrast / landmark / heading / button-name 5 项全部逮住;
//   对照 none(什么都不注入)不报。hidden-focusable 变异同时贴一个可见的 [role=dialog],验证站内补充检查在 axe 自己的
//   aria-hidden-focus 被放行时仍能逮住(实测:3 / 3 逮住)。hidden-focusable-self:自身带 aria-hidden 的按钮——补充检查
//   把「元素自身」也算进来之后才逮得住(axe 只查后代;2026-12-23 补)。stage 四项(2026-12-24 补,见 MUTATIONS):
//   stage-contrast / stage-plate-overlap / stage-clip 各往舞台里注入一个绝对定位元素——.demo-stage 是岛屿水合后才
//   挂上,mutate 里用 MutationObserver 等它出现再注入。components/avatar 实跑(--only,3 次任务):三项都是桌面深 /
//   浅 2 次 FAIL、exit 1;移动端档那一次 3 / 3 PASS——注入点 left:320px 超出 294px 宽的移动端舞台(整块在台外 =
//   看不见),且 stage-layout 本就只在桌面档判;对照 none 违规 0、exit 0,舞台注入机制不引入额外命中。
//   stage-clip-fixed(同日补):overflow:hidden 的定位容器里藏一个 fixed 白底面板、伸出舞台右缘——验证上面「按包含块判
//   祖先裁切」那一条(判据改进之前,同构的 layout/anchor-positioning 实页是 PASS)。实跑:桌面深 / 浅 2 次 FAIL
//   (「伸出舞台 168px」)、exit 1,移动端档 PASS;其余三项在判据改进后复跑仍 3 / 3 逮住。
// V27(2026-12-25,stage-layout 各档都判之后,components/avatar 点名、每项 5 次任务:桌面深 / 浅、360、768、900):
//   页面级 7 项(img-alt / contrast / landmark / heading / button-name / hidden-focusable / hidden-focusable-self)5 / 5 逮住;
//   stage-contrast / stage-clip 的注入点原写死 left:320px,360 档(舞台 294 宽)整块在台外、不判——改为 left:min(320px, 45%)
//   之后 5 / 5 逮住;stage-clip-fixed 5 / 5 逮住;stage-plate-overlap 桌面深 / 浅逮住,360 / 768 / 900 不命中——单栏档铭牌
//   整档隐藏(global.css「窄屏档的演示舞台」),没有铭牌可压,符合设计;对照 none 5 / 5 PASS。
//   stage-flow-out(同日补):往舞台里追加静态占位,把一段静态文字整块顶出舞台下沿——验证「文档流里的元素整块掉到台外」
//   (旧判法不判)。components/avatar 点名 5 次任务全部逮住;对照 none 不报。
//   2026-12-26 收口前在最终产物上(独立 worktree、冻结树)把 13 项全部复跑一遍,结果同上。
// V30(2026-12-27,新增单栏宽屏档 901 之后,components/avatar 点名、每项 6 次任务:桌面深 / 浅、360、768、900、901):
//   12 项变异 + 对照全部符合期望——页面级 7 项与 stage-contrast / stage-clip / stage-clip-fixed / stage-flow-out 六档 6 / 6 逮住;
//   stage-plate-overlap 只在桌面深 / 浅逮住(2 / 6):901 档也是单栏,铭牌整档隐藏,与 360 / 768 / 900 同理;对照 none 6 / 6 PASS。
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { DESKTOP_VIEWPORT, sleep } from "./lib/shot.mjs";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

const args = process.argv.slice(2);
const valueAfter = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : def;
};
const onlyIdx = args.indexOf("--only");
// --only 之后、下一个开关之前的所有参数都是页面路径
const only = [];
for (let i = onlyIdx + 1; onlyIdx >= 0 && i < args.length && !args[i].startsWith("--"); i += 1) only.push(args[i]);
const workers = Number(valueAfter("--workers", "4"));
const mobile = args.includes("--mobile");
const mutation = valueAfter("--mutate", "");
const PROOF = "axe-proof/summary.json";
/** axe-core 版本钉死:规则集随版本变,版本变了数字就不可比 */
const AXE_VERSION = "4.14.1";
/** 默认也跑移动端深色的页面:每种页面形态各取一页 */
const KEY_MOBILE = ["index.html", "en/", "styles/", "en/styles/", "components/button/", "en/components/button/", "studio/", "recipes/", "resources/", "404.html"];
const MOBILE_VIEWPORT = { width: 360, height: 740, deviceScaleFactor: 1 };
/** 平板竖屏(V27):单栏档里舞台最宽(686px 起)却仍只有 320 高的一档 */
const TABLET_VIEWPORT = { width: 768, height: 1024, deviceScaleFactor: 1 };
/** 窄屏单栏档上沿(V27):舞台最宽(818px 起)而高度仍只有 320 的一档 */
const SINGLE_VIEWPORT = { width: 900, height: 1200, deviceScaleFactor: 1 };
/** 单栏宽屏档下沿(V30):工作台单栏、演示走桌面布局、舞台最窄(819×560)的一档;见文件头「单栏宽屏档(V30)」 */
const WIDE_SINGLE_VIEWPORT = { width: 901, height: 768, deviceScaleFactor: 1 };
const VIEWPORTS = { desktop: DESKTOP_VIEWPORT, mobile: MOBILE_VIEWPORT, tablet: TABLET_VIEWPORT, single: SINGLE_VIEWPORT, widesingle: WIDE_SINGLE_VIEWPORT };
/** 普查 / 排障旋钮(V30):`--vp <名>=<宽>x<高>[,zh|all]` 临时加一档深色视口并只跑这一档——量「还没有门禁的那一段视口」时用,
 *  量完再决定要不要升成默认档(768 / 900 两档就是这样量出来的)。 */
const extraVpArg = valueAfter("--vp", "");
const extraVpMatch = extraVpArg.match(/^([a-z][a-z0-9]*)=(\d{3,4})x(\d{3,4})(?:,(zh|all))?$/);
if (extraVpArg && !extraVpMatch) {
  console.error("--vp 写法:<名>=<宽>x<高>[,zh|all],例如 --vp compact=1024x768");
  process.exit(2);
}
const extraVp = extraVpMatch ? { name: extraVpMatch[1], width: Number(extraVpMatch[2]), height: Number(extraVpMatch[3]), scope: extraVpMatch[4] ?? "zh" } : null;
if (extraVp) VIEWPORTS[extraVp.name] = { width: extraVp.width, height: extraVp.height, deviceScaleFactor: 1 };
const SETTLE_MS = 350;
/** 等有限动画收尾的上限(毫秒) */
const ANIM_WAIT_MS = 2500;
/** 等条目页演示岛屿水合的上限(毫秒):演示是懒加载的 chunk,机器负载重时挂载晚于沉降——不等就会漏测整个演示 */
const DEMO_WAIT_MS = 20_000;
/** 瞬时性失败的错误特征:命中则自动重测一次(「等演示水合」的 20 秒超时也算——负载重时演示的 chunk 挂载晚;真水合不了的两次都超时,照样判测不成) */
const TRANSIENT = /超过 60 秒|Waiting failed|Target closed|Protocol error|Navigation|timeout|timed out/i;

/**
 * 豁免名单:规则 × 范围 × 理由。范围 = [页面前缀正则, 目标选择器子串正则],两者都命中才豁免该节点。
 * node = { target, inside, html, summary };rel = dist 相对路径(带尾斜杠,首页与 404 为文件名)。
 */
const EXEMPT = [
  {
    rule: "heading-order",
    where: "演示舞台内",
    why: "舞台里的标题属于被演示的示意界面(卡片标题、面板标题),不是本页文档结构;保留真实 heading 是为了演示语义正确的部件。舞台外的标题层级跳级照常判违规",
    scopes: [[/^/, /^/]],
    onlyInside: true,
  },
  {
    rule: "color-contrast",
    where: "第三方官方默认色",
    why: "演示逐字复刻官方默认:AntD 主色 #1677ff 配白字 4.1:1、链接色在白底 4.1:1、次要文字 #8c8c8c 3.4:1、占位符 #bfbfbf 1.8:1;Radix 实色按钮 step 9 配白字 3.0:1;Apple 系统蓝 #007AFF 配白字 4.0:1。官方默认不改,条目里如实标注不达 AA",
    scopes: [
      [/^components\/button\/$|^studio\/$/, /\[data-variant="primary"\]/],
      [/^components\/badge\/$/, /\.bd-btn/],
      [/^components\/modal\/$/, /\.mdl-trigger/],
      [/^components\/card\/$/, /\.cd-extra/],
      [/^components\/tabs\/$/, /tb-tab-/],
      [/^components\/nav-menu\/$/, /a\[data-active="true"\]/],
      [/^components\/dropdown\/$/, /\.dd-file-(icon|sub)/],
      [/^components\/(cascader|date-picker|select)\/$/, /\.(is|cs)-placeholder/],
      [/^color\/radix-color-scale\/$/, /\.rx-btn/],
      [/^styles\/flat-design\/$/, /\.fd-(btn-primary|tile)/],
    ],
  },
  {
    rule: "color-contrast",
    where: "演示的受测对象",
    why: "色样本身就是被测的配色,旁边的读数同步给出实测比值与判定(或条目 a11y 字段已记录结论):oklch-workflow 的白字样张与判定徽章、brand-color-system 审校行的 Aa、multi-theme-tokens 的 on-primary 按钮(条目实测 blue 3.62 / crimson 4.74 / forest 3.70)、color-functions 派生条的 base / hover(on-brand 白字不过 AA)。把它们调到达标,演示就不再是那个结论。另含 HCT 阶梯的 tone 50:它落在任何墨色都到不了 4.5:1 的亮度区间(白 4.47 / 深墨 4.31),阶梯展示的是官方 tone 值本身;其余行的墨色已按亮度选过并达标",
    scopes: [
      [/^color\/oklch-workflow\/$/, /\.oc-(sample|badge|aa|pass)/],
      [/^color\/brand-color-system\/$/, /\.bc-rowSwatch/],
      [/^color\/multi-theme-tokens\/$/, /\.tk-btn/],
      [/^color\/color-functions\/$/, /\.cf-(base|hover)/],
      [/^color\/hct-tonal-palette\/$/, /\.ht-(tone|hex|role)/],
    ],
  },
  {
    rule: "color-contrast",
    where: "纯装饰文字",
    why: "水印瓦片是纯装饰(WCAG 1.4.3 对纯装饰文字不设对比度要求),弱对比正是水印的功能",
    scopes: [[/^components\/watermark\/$/, /\.wm-tile/]],
  },
  {
    rule: "stage-text-contrast",
    where: "演示的受测对象(水印)",
    why: "水印瓦片 .wm-tile 的弱对比正是被演示的功能本身(与上方 color-contrast 的「纯装饰文字」同一件事;V26 起站内补充检查不再经 axe,要单独登记一次),其余舞台内低对比文字照判",
    scopes: [[/^components\/watermark\/$/, /\.wm-tile/]],
  },
  {
    rule: "stage-text-contrast",
    where: "第三方官方默认色",
    why: "components/rate-score 的星形是 AntD Rate 的默认色(灰底星 #d9d9d9、金色 #faad14),演示逐字复刻、两色不随主题换——浅色舞台上实测 1.21 / 1.63:1,不达 3:1;条目正文如实标注,--rate-active 参数可调;数值与含义由 radio 的 aria-label 与下方文字给出,不靠星形颜色(与 axe color-contrast 的「第三方官方默认色」同类,V26 起舞台内文字不再经 axe,要单独登记一次)",
    scopes: [[/^components\/rate-score\/$/, /\.rate-(glyph|fill)/]],
  },
  {
    rule: "stage-layout",
    where: "标准形态的跳转链接",
    why: "principles/keyboard-navigation 的 .kn-skip(「跳到主内容」)默认钉在舞台上缘外、聚焦时滑入——WCAG 的标准做法,默认态「伸出舞台」是有意的视觉隐藏,不是被裁的内容缺陷;stage-text-contrast 对舞台外文字本就不判,这里只需登记 stage-layout",
    scopes: [[/^principles\/keyboard-navigation\/$/, /\.kn-skip/]],
  },
  {
    rule: "stage-layout",
    where: "演示的受测对象(水印)",
    why: "components/watermark 的 .wm-tile 平铺满整个场景(水印的用法就是满铺),左上角那一格被铭牌压到一角——瓦片是 aria-hidden 的装饰文字,没有任何信息落在铭牌下;与上方 stage-text-contrast 的水印豁免是同一件事的两面",
    scopes: [[/^components\/watermark\/$/, /\.wm-tile/]],
  },
];

/** 变异自测的注入项(文档创建时装上,DOMContentLoaded 后往 body 末尾贴一个固定定位的元素) */
const MUTATIONS = {
  "img-alt": "无 alt 的 <img>(image-alt)",
  contrast: "黑底 #555 小字(color-contrast)",
  landmark: "两个无标签的 <aside>(landmark-unique)",
  heading: "页面末尾的 <h5>(heading-order)",
  "button-name": "无名称的 <button>(button-name)",
  "hidden-focusable": "aria-hidden 容器里的 <button>,外加一个可见的 [role=dialog](站内补充检查;axe 自己的 aria-hidden-focus 会被那个 dialog 放行)",
  "hidden-focusable-self": "自身带 aria-hidden 的 <button>,外加一个可见的 [role=dialog](站内补充检查;axe 的 aria-hidden-focus 只查后代,自身可聚焦它不报)",
  "stage-contrast": "舞台内注入写死的深色半透明字(站内补充检查 stage-text-contrast;axe 的 color-contrast 对底色牵涉舞台的文字记 incomplete,深浅主题都必须逮住)",
  "stage-plate-overlap": "舞台内注入压在铭牌区域上的文字(站内补充检查 stage-layout)",
  "stage-clip": "舞台内注入伸出舞台下沿的文字(站内补充检查 stage-layout)",
  "stage-clip-fixed": "overflow:hidden 的定位容器里藏一个 fixed 白底面板,伸出舞台右缘(站内补充检查 stage-layout;验证祖先裁切按包含块判——按祖先链一路裁会把它裁空而漏检)",
  "stage-flow-out": "舞台里追加一个静态占位把一段静态文字整块顶出舞台下沿(站内补充检查 stage-layout;验证「文档流里的内容整块掉到台外」——旧判法「整块在台外不判」放行,components/result-page 768 / 900 档同构)",
  none: "对照:什么都不注入",
};
const MUTATE_CSS = "position:fixed;left:4px;bottom:4px;z-index:2147483647;font-size:13px;padding:4px 8px;";

/** 文档创建时注入(变异自测);null 时不装 */
function mutate(name, css) {
  document.addEventListener("DOMContentLoaded", () => {
    const add = (tag, style, html) => {
      const el = document.createElement(tag);
      el.style.cssText = css + style;
      el.innerHTML = html;
      document.body.appendChild(el);
      return el;
    };
    if (name === "img-alt") {
      const img = add("img", "width:40px;height:40px;", "");
      img.src = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
    }
    if (name === "contrast") add("div", "background:#000;color:#555;", "变异探针 low contrast probe");
    if (name === "landmark") {
      add("aside", "", "变异探针一 probe one");
      add("aside", "", "变异探针二 probe two");
    }
    if (name === "heading") add("h5", "", "变异探针 probe heading");
    if (name === "button-name") add("button", "width:40px;height:40px;", "");
    if (name === "hidden-focusable" || name === "hidden-focusable-self") {
      const dialog = add("div", "width:40px;height:40px;background:#fff;", "");
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-label", "变异探针 dialog");
      if (name === "hidden-focusable") add("div", "", '<button type="button">变异探针 probe</button>').setAttribute("aria-hidden", "true");
      else add("button", "font-size:13px;", "变异探针 probe").setAttribute("aria-hidden", "true");
    }
    if (name === "stage-contrast" || name === "stage-plate-overlap" || name === "stage-clip" || name === "stage-clip-fixed" || name === "stage-flow-out") {
      // .demo-stage 是 client:load 岛屿水合后才挂上,DOMContentLoaded 时多半还不在:MutationObserver 等它出现再注入。
      // 注入元素自己带文字节点(textContent)、14px(按普通文字 4.5:1 判),position:absolute 以舞台为包含块
      // (css 参数的 fixed 定位是给 body 徽章用的,舞台注入不用它)
      const inject = (stage) => {
        if (getComputedStyle(stage).position === "static") stage.style.position = "relative";
        const el = document.createElement("div");
        el.textContent = "变异探针 stage probe";
        el.style.cssText = "position:absolute;z-index:2147483647;font-size:14px;padding:2px 6px;";
        if (name === "stage-flow-out") {
          // 文档流里的内容被顶出舞台:.demo-stage 是行向 flex 容器,追加一个占满一行、自身只有 40px 高的静态包裹
          // (舞台高度只按它的 40px 算,单栏档内容撑高的舞台也不会跟着长),里面先放一个 120vh 高的静态占位、再放静态文字
          // ——文字整块落在舞台下沿之外。不透明白底 + 黑字:stage-text-contrast 不判它,版面只看盒子
          const wrap = document.createElement("div");
          wrap.style.cssText = "position:static;flex:0 0 100%;height:40px;";
          const spacer = document.createElement("div");
          spacer.style.cssText = "height:120vh;";
          wrap.appendChild(spacer);
          el.style.cssText = "position:static;font-size:14px;padding:2px 6px;background:#fff;color:#000;";
          wrap.appendChild(el);
          stage.appendChild(wrap);
          return;
        }
        if (name === "stage-clip-fixed") {
          // 容器(position: relative + overflow: hidden,整块在台内)裁不到 fixed 面板——fixed 的包含块在容器之上。
          // 面板定位到舞台右缘往里 20px 处、宽约 200px:右缘伸出约 180px,被舞台 overflow:hidden 裁掉
          // (实测同构例 layout/anchor-positioning 的 .ap-pop,修判据之前这一页是 PASS)
          const wrap = document.createElement("div");
          wrap.style.cssText = "position:absolute;left:320px;top:220px;width:100px;height:60px;overflow:hidden;";
          el.textContent = "变异探针 stage probe fixed";
          el.style.cssText = "position:fixed;left:0;top:0;z-index:2147483647;font-size:14px;padding:2px 6px;background:#fff;color:#000;white-space:nowrap;";
          wrap.appendChild(el);
          stage.appendChild(wrap);
          const sr = stage.getBoundingClientRect();
          const er = el.getBoundingClientRect();
          el.style.left = `${sr.right - 20 - er.left}px`;
          el.style.top = `${sr.top + 220 - er.top}px`;
          return;
        }
        if (name === "stage-contrast") {
          // 无底 + 写死的深色半透明字:深浅主题都低于 4.5:1;放在舞台中部,不碰铭牌、不出界,只打 contrast 一条
          // 横向位置按舞台宽度取:桌面档仍是 320px,360 档(舞台 294 宽)落在台内——写死 320px 时整块在台外、不判(V27 改)
          el.style.cssText += "left:min(320px,45%);top:220px;color:rgba(0,0,0,0.5);";
        } else {
          // 不透明白底 + 黑字:stage-text-contrast 不判它(底色来自元素自己的不透明面板,是 axe 的范围),版面只看盒子
          el.style.cssText += "background:#fff;color:#000;";
          if (name === "stage-plate-overlap") el.style.cssText += "left:14px;top:14px;";
          // 下缘探出舞台 9px(面板高约 21px,大半在台内):整块停在台外的关闭态不算缺陷,所以变异要「一部分看得见、被裁掉一截」
          if (name === "stage-clip") el.style.cssText += "left:min(320px,45%);bottom:-9px;";
        }
        stage.appendChild(el);
      };
      const stage = document.querySelector(".demo-stage");
      if (stage) inject(stage);
      else {
        const obs = new MutationObserver(() => {
          const s = document.querySelector(".demo-stage");
          if (s) {
            obs.disconnect();
            inject(s);
          }
        });
        obs.observe(document.documentElement, { childList: true, subtree: true });
      }
    }
  });
}

/** 页面侧:跑 axe,把每个违规节点补上「是否在演示舞台内」;再跑站内补充检查 */
const runAxe = (stageLayout) =>
  axe.run(document, { resultTypes: ["violations"] }).then((r) => {
    const violations = r.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.map((n) => {
        let inside = false;
        try {
          inside = Boolean(document.querySelector(n.target.join(" "))?.closest(".demo-stage"));
        } catch {
          /* 选择器解析不了就当舞台外,照常判 */
        }
        return {
          target: n.target.join(" "),
          inside,
          html: n.html.replace(/\s+/g, " ").slice(0, 160),
          summary: (n.failureSummary ?? "").replace(/\s+/g, " ").slice(0, 400),
        };
      }),
    }));
    /* 站内补充检查:aria-hidden="true" 的元素自己不许可聚焦,也不许有可聚焦后代(axe 的 aria-hidden-focus 只查后代)。
       axe 的 aria-hidden-focus 在 isModalOpen() 为真时直接放行(文档里有可见的 dialog 即算),带可见 dialog 的页面上那条
       规则是空的;这里不看 modal。
       可聚焦 = 原生可聚焦或 tabindex ≥ 0,未 disabled,不在 inert 子树里,display / visibility 没把它藏起来,有布局盒 */
    const FOCUSABLE = 'a[href],area[href],button,input:not([type="hidden"]),select,textarea,iframe,audio[controls],video[controls],summary,[tabindex],[contenteditable=""],[contenteditable="true"]';
    const extra = [];
    for (const hidden of document.querySelectorAll('[aria-hidden="true"]')) {
      const candidates = hidden.matches(FOCUSABLE) ? [hidden, ...hidden.querySelectorAll(FOCUSABLE)] : [...hidden.querySelectorAll(FOCUSABLE)];
      const focusable = candidates.filter((el) => {
        if (el.closest("[inert]") || el.disabled) return false;
        const tabindex = el.getAttribute("tabindex");
        if (tabindex !== null && !(Number(tabindex) >= 0)) return false;
        const style = getComputedStyle(el);
        return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
      });
      if (!focusable.length) continue;
      const first = focusable[0];
      const firstClass = String(first.className?.baseVal ?? first.className ?? "").split(/\s+/)[0];
      extra.push({
        target: `${hidden.tagName.toLowerCase()}${[...hidden.classList].map((c) => `.${c}`).join("")}[aria-hidden="true"]`,
        inside: Boolean(hidden.closest(".demo-stage")),
        html: hidden.outerHTML.replace(/\s+/g, " ").slice(0, 160),
        summary: `站内补充检查:${focusable.length} 个可聚焦元素仍在 Tab 序(第一个:${first === hidden ? "aria-hidden 元素自身 " : "可聚焦后代 "}${first.tagName.toLowerCase()}${firstClass ? `.${firstClass}` : ""})——aria-hidden 只对辅助技术隐藏,不改可聚焦性;关闭态请加 inert`,
      });
    }
    if (extra.length) {
      violations.push({
        id: "aria-hidden-focusable",
        impact: "serious",
        help: "站内补充检查:aria-hidden 元素自身不得可聚焦、不得含可聚焦后代(axe 的 aria-hidden-focus 在页面有可见 dialog 时放行,这里不放行)",
        nodes: extra,
      });
    }
    /* 站内补充检查(V26):舞台内文字的实际对比度(stage-text-contrast)与舞台版面(stage-layout)。
       axe 的 color-contrast 对「底色牵涉舞台」的文字一律记 incomplete(舞台底是网格渐变 + --bg-elev,axe 不做
       逐层合成),写死的深色字直接落在深色舞台上(深色主题 1.0–1.1:1)从没被机检过——按 V26 普查探针的判据:
       颜色经 1×1 canvas 转 sRGB;底色链自上而下收集、遇不透明层或舞台为止,再自下而上合成,层的不透明度 =
       自身 alpha × 累计 opacity;中间有非舞台层的图片 / 渐变底或文字下压着媒体元素时算不了,跳过(axe 同样
       记 incomplete);底色不来自舞台(演示自己的不透明面板)的不归这里——axe 能算 */
    const stageEl = document.querySelector(".demo-stage");
    if (stageEl) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 1;
      const cx = cv.getContext("2d", { willReadFrequently: true });
      const colors = new Map();
      const parse = (c) => {
        const key = String(c);
        if (colors.has(key)) return colors.get(key);
        cx.clearRect(0, 0, 1, 1);
        cx.fillStyle = "#010203";
        cx.fillStyle = key;
        let out = null;
        if (cx.fillStyle !== "#010203") {
          cx.fillRect(0, 0, 1, 1);
          const d = cx.getImageData(0, 0, 1, 1).data;
          out = { r: d[0], g: d[1], b: d[2], a: Number((d[3] / 255).toFixed(4)) };
        }
        colors.set(key, out);
        return out;
      };
      const lin = (v) => {
        const s = v / 255;
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
      const ratio = (a, b) => {
        const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
        return (hi + 0.05) / (lo + 0.05);
      };
      const over = (top, under) => ({ r: top.a * top.r + (1 - top.a) * under.r, g: top.a * top.g + (1 - top.a) * under.g, b: top.a * top.b + (1 - top.a) * under.b, a: 1 });
      const rgb = (c) => (c ? `rgb(${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)})` : "?");
      const tag = (el) => {
        const cls = String(el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);
        return el.tagName.toLowerCase() + (cls[0] ? `.${cls[0]}` : "");
      };
      // target 用从舞台到该元素的「tag.首个类名」短链,与 EXEMPT 的 target 子串匹配方式相容
      const chainOf = (el) => {
        const parts = [];
        for (let n = el; n && n !== stageEl; n = n.parentElement) parts.unshift(tag(n));
        return parts.join(" > ");
      };
      const stageCs = getComputedStyle(stageEl);
      const stageBg = parse(stageCs.backgroundColor);
      const sRect = stageEl.getBoundingClientRect();
      const plate = stageEl.querySelector(".stage-plate");
      const pRect = plate && plate.getClientRects().length ? plate.getBoundingClientRect() : null;
      const contrast = [];
      const layout = [];
      const hitEls = new Set(); // 版面只记最外层:祖先已记过的后代不重复记
      for (const el of stageEl.querySelectorAll("*")) {
        if (el.closest(".stage-plate") || el.closest("[class^='dkc-']")) continue;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || cs.contentVisibility === "hidden") continue;
        if (cs.opacity === "0") continue; // 自身整层透明:视觉上不存在(对比度路径本就会被 alpha < 0.12 跳过)
        if (cs.textIndent === "-9999px") continue;
        // 被裁成零面积的也跳过(视觉上不存在):clip-path 的 inset(50%…) 或旧式 clip: rect(0px, 0px, 0px, 0px)
        if (/^inset\(50%(\s+50%){0,3}\)$/.test(cs.clipPath) || cs.getPropertyValue("clip") === "rect(0px, 0px, 0px, 0px)") continue; // 旧式 clip 走 getPropertyValue 读:TS 把 .clip 标为 deprecated,属性本身浏览器照样算
        const rect = el.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").replace(/\s+/g, " ").trim();
        const interactive = el.matches("button, a, input, select, textarea, [role='button'], svg, img, canvas");
        if (!text && !interactive) continue;
        const box = `${Math.round(rect.left - sRect.left)},${Math.round(rect.top - sRect.top)} ${Math.round(rect.width)}×${Math.round(rect.height)}`;
        const html = el.outerHTML.replace(/\s+/g, " ").slice(0, 160);
        let nested = false;
        for (let n = el.parentElement; n && n !== stageEl; n = n.parentElement) {
          if (hitEls.has(n) || getComputedStyle(n).opacity === "0") {
            nested = true; // 祖先已记过(只记最外层)/ 祖先整层透明(视觉上不存在)
            break;
          }
        }
        if (!nested && stageLayout) {
          // 两个判定盒:
          // · 文字盒 = 自身文字节点范围的包围盒(带文字节点的元素才有)。「压铭牌」看它——铭牌盖住的是不是文字;整块
          //   大卡片 / 色条只是左上角被铭牌压到一点、文字并不在铭牌下的不算(实测例 motion/view-transitions 的
          //   button.vt-card,盒 3,5 412×251)。自身没有文字节点的用元素盒。
          // · 可见盒:「伸出舞台」看它——自己有可见盒的(底色 / 描边 / 替换元素)用元素盒(面板被舞台边缘裁掉是缺陷),
          //   只是文字容器的用文字盒(整行容器比舞台宽、文字其实在台内的不算)。
          // 自身没有文字节点的(button / svg / img 等)只在芯片 / 按钮量级(宽 ≤120px 且高 ≤60px)才判。两个盒都再被
          // 舞台之内的滚动 / 裁切容器裁一道(滚出去的行、收起的面板本来就看不见),裁空的、整块落在舞台外的不判
          // (关着的抽屉 / 待入场的 toast 有意停在台外)。
          const ownBg = parse(cs.backgroundColor);
          const boxed = Boolean(ownBg && ownBg.a > 0) || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0 || el.matches("img, svg, canvas, video, input, select, textarea, hr");
          let tbox = null;
          if (text) {
            const rng = document.createRange();
            let u = null;
            for (const n of el.childNodes) {
              if (n.nodeType !== 3 || !n.textContent.trim()) continue;
              rng.selectNodeContents(n);
              const tr = rng.getBoundingClientRect();
              if (!tr.width && !tr.height) continue;
              u = u ? { left: Math.min(u.left, tr.left), top: Math.min(u.top, tr.top), right: Math.max(u.right, tr.right), bottom: Math.max(u.bottom, tr.bottom) } : { left: tr.left, top: tr.top, right: tr.right, bottom: tr.bottom };
            }
            if (u) tbox = { ...rect, left: u.left, top: u.top, right: u.right, bottom: u.bottom, width: u.right - u.left, height: u.bottom - u.top };
          }
          // 祖先的 overflow 只裁「包含块落在它或它之下」的后代:absolute 元素到它的包含块(最近的定位祖先)为止、fixed 元素到
          // 建立其包含块的祖先(有 transform / filter / contain 等)为止,中间那些 overflow 容器裁不到它;一路遇到的 absolute /
          // fixed 祖先也一样,要替它重新找包含块(实测例 layout/anchor-positioning 的 .ap-pop:position: fixed,DOM 上在
          // overflow:hidden 的 .ap-stage 里,却画在它外面、伸出舞台右缘 25px——按祖先链一路裁会把它裁空而漏检)。
          // static / relative / sticky 每个祖先都裁;到了包含块(含)之后,再往上的祖先照裁。
          const makesCB = (acs) =>
            acs.transform !== "none" ||
            acs.perspective !== "none" ||
            acs.filter !== "none" ||
            acs.backdropFilter !== "none" ||
            /\b(layout|paint|strict|content)\b/.test(acs.contain) ||
            acs.containerType !== "normal" ||
            /transform|perspective|filter/.test(acs.willChange);
          const elPos = cs.position;
          // armed = 当前祖先的 overflow 裁得到 el;want = 还在等哪一种包含块
          let armed = elPos !== "absolute" && elPos !== "fixed";
          let want = elPos;
          const clipUp = (b) => {
            let r = b;
            for (let a = el.parentElement; a && a !== stageEl && r; a = a.parentElement) {
              const acs = getComputedStyle(a);
              if (!armed && (want === "fixed" ? makesCB(acs) : acs.position !== "static" || makesCB(acs))) armed = true;
              if (!armed) continue;
              const ox = acs.overflowX !== "visible";
              const oy = acs.overflowY !== "visible";
              if (ox || oy) {
                const ar = a.getBoundingClientRect();
                const nr = { left: ox ? Math.max(r.left, ar.left) : r.left, right: ox ? Math.min(r.right, ar.right) : r.right, top: oy ? Math.max(r.top, ar.top) : r.top, bottom: oy ? Math.min(r.bottom, ar.bottom) : r.bottom };
                r = nr.right - nr.left <= 0 || nr.bottom - nr.top <= 0 ? null : { ...nr, width: nr.right - nr.left, height: nr.bottom - nr.top };
              }
              if (acs.position === "absolute" || acs.position === "fixed") {
                armed = false;
                want = acs.position;
              }
            }
            return r;
          };
          // 自带裁切(overflow ≠ visible)的文字容器:文字盒先被自己的盒子裁一道——省略号截断 / 内部滚动的文字,伸出
          // 容器的部分本来就看不见。实测例 type/fluid-spacing 的 .fsp-val(text-overflow: ellipsis):文字节点范围比容器
          // 宽 43px,768 档报「伸出舞台 7px」而页面上什么都没被舞台裁掉(V27 窄屏普查)
          if (tbox && (cs.overflowX !== "visible" || cs.overflowY !== "visible")) {
            const cx = cs.overflowX !== "visible";
            const cy = cs.overflowY !== "visible";
            const nr = { left: cx ? Math.max(tbox.left, rect.left) : tbox.left, right: cx ? Math.min(tbox.right, rect.right) : tbox.right, top: cy ? Math.max(tbox.top, rect.top) : tbox.top, bottom: cy ? Math.min(tbox.bottom, rect.bottom) : tbox.bottom };
            tbox = nr.right - nr.left <= 0 || nr.bottom - nr.top <= 0 ? null : { ...tbox, left: nr.left, top: nr.top, right: nr.right, bottom: nr.bottom, width: nr.right - nr.left, height: nr.bottom - nr.top };
          }
          // 文档流里的元素是否「整块被顶出舞台」(V27):见下方「整块落在舞台外」
          const flowOutside = () => {
            if (elPos !== "static" && elPos !== "relative" && elPos !== "sticky") return false;
            let pa = stageEl;
            for (let a = el.parentElement; a && a !== stageEl; a = a.parentElement) {
              if (getComputedStyle(a).position !== "static") {
                pa = a;
                break;
              }
            }
            const pr = pa.getBoundingClientRect();
            // 与舞台的交叠有一边 ≤2px 的,算「整块在台外」:实测例 components/drawer 关着的抽屉面板(absolute,right: 0 +
            // translateX(100%)),左缘落在舞台右缘往里 1px 处,按字面是「相交」,其实是停在外面的容器
            const iw = Math.min(pr.right, sRect.right) - Math.max(pr.left, sRect.left);
            const ih = Math.min(pr.bottom, sRect.bottom) - Math.max(pr.top, sRect.top);
            return iw > 2 && ih > 2;
          };
          const tboxC = tbox ? clipUp(tbox) : null;
          const lrect = clipUp(boxed || !tbox ? rect : tbox);
          const judged = Boolean(text) || (rect.width <= 120 && rect.height <= 60);
          const under = (b) => b && pRect && b.left < pRect.right && b.right > pRect.left && b.top < pRect.bottom && b.bottom > pRect.top;
          const fmtBox = (b) => `${Math.round(b.left - sRect.left)},${Math.round(b.top - sRect.top)} ${Math.round(b.width)}×${Math.round(b.height)}`;
          const pbox = text ? tboxC : lrect;
          if (judged && under(pbox)) {
            hitEls.add(el);
            layout.push({
              target: chainOf(el),
              inside: true,
              html,
              summary: `站内补充检查:压在铭牌下(元素盒 ${fmtBox(pbox)},铭牌盒 ${Math.round(pRect.left - sRect.left)},${Math.round(pRect.top - sRect.top)} ${Math.round(pRect.width)}×${Math.round(pRect.height)})——铭牌占住左上角,内容从铭牌下缘起排`,
            });
          }
          // 伸出舞台 >1px = 会被 overflow:hidden 裁掉;整块在舞台外的不算(有意停在台外的关闭态,看不见)
          if (judged && lrect) {
            const partlyInside = lrect.bottom > sRect.top && lrect.top < sRect.bottom && lrect.right > sRect.left && lrect.left < sRect.right;
            const beyond = partlyInside ? Math.max(sRect.left - lrect.left, lrect.right - sRect.right, sRect.top - lrect.top, lrect.bottom - sRect.bottom) : 0;
            if (beyond > 1) {
              hitEls.add(el);
              layout.push({
                target: chainOf(el),
                inside: true,
                html,
                summary: `站内补充检查:伸出舞台 ${Math.round(beyond)}px(元素盒 ${fmtBox(lrect)},舞台 ${Math.round(sRect.width)}×${Math.round(sRect.height)})——舞台 overflow:hidden,超界部分会被裁掉`,
              });
            } else if (!partlyInside && flowOutside()) {
              // 整块落在舞台外(V27 补):「整块在台外不判」本来只为有意停在台外的关闭态(关着的抽屉 / 待入场的 toast)——那些是
              // absolute / fixed 定位的,或挂在一个自己整块在台外的定位容器里。文档流里(static / relative / sticky)的元素整块掉到
              // 台外,是被挤 / 被折行顶出去的,overflow:hidden 之下整块看不见,是缺陷。实测例 components/result-page 768 / 900 档:
              // 场地 min-height 380px 而舞台只有 320 高,操作按钮整行掉到台外,按旧判法是 PASS(截图目检才发现)。
              // 判法:自身 static / relative / sticky,且最近的定位祖先(到舞台为止)与舞台相交 → 命中;
              // absolute / fixed 元素、定位祖先自己整块在台外(有意停在外面的容器)→ 照旧不判。
              hitEls.add(el);
              layout.push({
                target: chainOf(el),
                inside: true,
                html,
                summary: `站内补充检查:整块落在舞台外(元素盒 ${fmtBox(lrect)},舞台 ${Math.round(sRect.width)}×${Math.round(sRect.height)})——舞台 overflow:hidden,整块看不见(文档流里的内容被挤出舞台)`,
              });
            }
          }
        }
        // 对比度:只判自己带文字节点的元素;完全在舞台外的部分看不见,不判
        if (!text) continue;
        if (rect.bottom <= sRect.top || rect.top >= sRect.bottom || rect.right <= sRect.left || rect.left >= sRect.right) continue;
        // 照片底:img / canvas / video 压在文字下(不是文字的祖先 / 后代)→ 底色算不了(axe 同样记 incomplete)
        const photo = [...stageEl.querySelectorAll("img, canvas, video")].some((m) => {
          if (m.contains(el) || el.contains(m)) return false;
          const mr = m.getBoundingClientRect();
          return mr.width > 2 && mr.height > 2 && mr.left < rect.right && mr.right > rect.left && mr.top < rect.bottom && mr.bottom > rect.top;
        });
        // 底色链:自上而下收集「有背景的层」,遇不透明层或到舞台为止;中间有非舞台层的图片 / 渐变底算不了
        let node = el;
        let fade = 1;
        let unknown = false;
        const layers = [];
        while (node) {
          const c2 = getComputedStyle(node);
          fade *= Number(c2.opacity);
          const bg = parse(c2.backgroundColor);
          const hasImage = c2.backgroundImage && c2.backgroundImage !== "none";
          if (bg && bg.a > 0) {
            if (hasImage && node !== stageEl) unknown = true;
            layers.push({ el: node, eff: { ...bg, a: Math.min(1, bg.a * fade) }, isStage: node === stageEl, css: c2.backgroundColor });
            if (bg.a >= 0.999) break;
          } else if (hasImage && node !== stageEl) {
            unknown = true;
          }
          if (node === stageEl) break;
          node = node.parentElement;
        }
        if (unknown || photo || !stageBg || !layers.length) continue;
        // 自下而上合成;收集在最后的不透明层(或舞台)处停,列表最后一层就是不透明底
        let acc = null;
        for (let i = layers.length - 1; i >= 0; i--) acc = acc ? over(layers[i].eff, acc) : { ...layers[i].eff };
        const baseLayer = layers[layers.length - 1];
        if (!baseLayer.isStage) continue; // 底色来自演示自己的不透明面板——axe 能算,不归这里
        const backdrop = baseLayer.eff.a < 0.999 ? over(acc, stageBg) : acc;
        const fg = parse(cs.color);
        const alpha = fg ? fg.a * fade : 0;
        if (alpha < 0.12) continue; // 近乎透明:骨架屏 / 有意的弱化,不在这里判
        const size = parseFloat(cs.fontSize);
        const weight = Number(cs.fontWeight);
        const large = size >= 24 || (size >= 18.66 && weight >= 700);
        const need = large ? 3 : 4.5;
        const fgC = over({ ...fg, a: alpha }, backdrop);
        // 取两位小数再判(与下面显示的一致),舍入边界的抖动不算缺陷
        const r = Math.round(ratio(fgC, backdrop) * 100) / 100;
        if (r >= need) continue;
        contrast.push({
          target: chainOf(el),
          inside: true,
          html,
          summary: `站内补充检查:对比度 ${r.toFixed(2)}:1 < ${need}:1(${Math.round(size * 10) / 10}px / 字重 ${weight}${fade < 1 ? `,整层 opacity ${Number(fade.toFixed(2))} 照判` : ""});字色 ${cs.color} ×${alpha.toFixed(2)} → ${rgb(fgC)},合成底色 ${rgb(backdrop)}(链:${layers.map((l) => `${l.isStage ? "舞台" : tag(l.el)}:${l.css}`).join(" < ")});元素盒 ${box}`,
        });
      }
      if (contrast.length) {
        violations.push({
          id: "stage-text-contrast",
          impact: "serious",
          help: "站内补充检查:舞台内文字与合成底色的对比度不足(axe 的 color-contrast 对底色牵涉舞台的文字记 incomplete,这里按逐层合成算;大字 3:1、其余 4.5:1;刻意弱化走 EXEMPT)",
          nodes: contrast,
        });
      }
      if (layout.length) {
        violations.push({
          id: "stage-layout",
          impact: "moderate",
          help: "站内补充检查:舞台内文字 / 交互元素压在铭牌下或伸出舞台边界(会被 overflow:hidden 裁掉;铭牌 .stage-plate 占住左上角,内容从铭牌下缘起排)",
          nodes: layout,
        });
      }
    }
    return { version: axe.version, demo: (() => (document.querySelector(".demo-stage-wrap") ? !document.querySelector(".demo-stage-wrap astro-island[ssr]") : null))(), violations };
  });

/** 页面侧:有限动画都收尾了(无限循环的不算) */
const finiteAnimationsDone = () =>
  document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getComputedTiming().iterations === Infinity);

/** 页面侧:页面里的演示已就位。条目页的演示是 client:load 岛屿(去掉 ssr 且 .demo-stage 已挂载,与参考图采集器 /
 *  演示门禁同一信号);配方页的演示是 client:visible 岛屿(先滚到它才水合,见 measure);Studio 页等白板就绪;
 *  没有演示的页面恒为真 */
const demoHydrated = () => {
  if (document.querySelector(".studio-slot")) return Boolean(document.querySelector('.wb-app[data-wb-ready="true"]'));
  const wrap = document.querySelector(".demo-stage-wrap");
  if (!wrap) return true;
  const island = wrap.querySelector("astro-island");
  if (!island || island.hasAttribute("ssr")) return false;
  // 条目页的 DemoHost(client:load)水合后才去拉演示的 chunk,.demo-stage 晚几十毫秒才挂上;
  // 配方页的岛屿是 client:visible,其中 SelectionLab 是 .astro 组件,没有 .demo-stage——只要求水合
  return island.getAttribute("client") === "load" ? Boolean(wrap.querySelector(".demo-stage")) : true;
};

/** dist 里全部页面(跳过 _astro;首页与 404 是文件名,其余带尾斜杠) */
function listPages(dist) {
  const pages = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "_astro") walk(path);
      } else if (entry.name === "index.html") {
        const rel = relative(dist, path).replaceAll("\\", "/").replace(/index\.html$/, "");
        pages.push(rel === "" ? "index.html" : rel);
      }
    }
  };
  walk(dist);
  if (existsSync(join(dist, "404.html"))) pages.push("404.html");
  return pages.sort();
}

/** 一次测量:开页 → 主题 / 媒体仿真 → 导航 → 等动画收尾 → 注入 axe → 跑规则 */
async function measure(pool, origin, base, job) {
  let page = null;
  let step = "开页";
  let settled = false;
  const watchdog = setTimeout(() => {
    if (settled || !page) return;
    page.close().catch(() => {});
  }, 60_000);
  const at = async (name, fn) => {
    step = name;
    return fn();
  };
  try {
    page = await Promise.race([pool.browser.newPage(), sleep(60_000).then(() => null)]);
    if (!page) throw new Error("开页超过 60 秒");
    await at("视口", () => page.setViewport(VIEWPORTS[job.vp]));
    await page.evaluateOnNewDocument((t) => localStorage.setItem("atlas-theme", t), job.theme);
    await page.emulateMediaFeatures([
      { name: "prefers-reduced-motion", value: "reduce" },
      { name: "prefers-color-scheme", value: job.theme },
    ]);
    if (mutation) await page.evaluateOnNewDocument(mutate, mutation, MUTATE_CSS);
    await at("导航", () => page.goto(`${origin}${base}${job.rel}`, { waitUntil: "load", timeout: 60_000 }));
    // 配方页的演示是 client:visible 岛屿,不滚到它永远不水合(首版在这里 492 次测不成);滚过去等水合,再回页顶取样
    await at("滚到演示", () => page.evaluate(() => document.querySelector(".demo-stage-wrap")?.scrollIntoView({ block: "center", behavior: "instant" })));
    await at("等演示水合", () => page.waitForFunction(demoHydrated, { timeout: DEMO_WAIT_MS }));
    await at("回到页顶", () => page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })));
    await at("字体就绪", () => page.evaluate(() => document.fonts.ready));
    await sleep(SETTLE_MS);
    await at("等动画收尾", () => page.waitForFunction(finiteAnimationsDone, { timeout: ANIM_WAIT_MS }).catch(() => {}));
    await at("注入 axe", () => page.addScriptTag({ content: measure.axeSource }));
    // stage-layout 各档都判(V27 起第二个参数恒为 true;V26 只在桌面档判)
    const result = await at("跑规则", () => page.evaluate(runAxe, true));
    // --vp 普查顺带量舞台盒子(布局盒 + 滚动尺寸):定案要的是「这一档舞台多宽、内容撑出多少」
    const stage = extraVp
      ? await at("量舞台", () =>
          page.evaluate(() => {
            const el = document.querySelector(".demo-stage-wrap .demo-stage");
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return { w: Math.round(r.width), h: Math.round(r.height), scrollW: el.scrollWidth, scrollH: el.scrollHeight };
          }),
        )
      : undefined;
    return { ...result, rel: job.rel, ...(stage ? { stage } : {}) };
  } catch (err) {
    throw new Error(`卡在「${step}」:${String(err?.message ?? err).slice(0, 160)}`);
  } finally {
    settled = true;
    clearTimeout(watchdog);
    if (page) await Promise.race([page.close().catch(() => {}), sleep(5_000)]);
  }
}

const gate = defineGate({
  name: "check-axe",
  url: import.meta.url,
  needs: { dist: true, server: true, edge: true },
  skipWithoutBrowser: true,
  pool: workers,
  preflight(ctx) {
    if (!Number.isInteger(workers) || workers < 1 || workers > 12) {
      console.error("usage: --workers 须为 1–12 的整数");
      ctx.exit(2);
    }
    if (onlyIdx >= 0 && !only.length) {
      console.error("usage: --only 后面要跟至少一个页面路径(首页 index.html、条目 components/button/)");
      ctx.exit(2);
    }
    if (mutation && !MUTATIONS[mutation]) {
      console.error(`usage: 未知变异名 ${mutation}(可选:${Object.keys(MUTATIONS).join(" / ")})`);
      ctx.exit(2);
    }
    if (mutation && !only.length) {
      console.error("usage: --mutate 须与 --only 同用(变异只该打在点名的页面上)");
      ctx.exit(2);
    }
    const axeDir = join(ctx.root, "node_modules", "axe-core");
    if (!existsSync(join(axeDir, "package.json")) || !existsSync(join(axeDir, "axe.min.js"))) {
      console.error(`axe-core 未安装(pnpm install;package.json devDependencies 钉 ${AXE_VERSION})`);
      ctx.exit(1);
    }
    const installed = JSON.parse(readFileSync(join(axeDir, "package.json"), "utf8")).version;
    if (installed !== AXE_VERSION) ctx.fail(`axe-core 版本 ${installed} 与门禁钉死的 ${AXE_VERSION} 不符(规则集随版本变;升级须同步改 AXE_VERSION 并重跑全站)`);
    measure.axeSource = readFileSync(join(axeDir, "axe.min.js"), "utf8");
    const all = listPages(ctx.dist);
    // 有演示舞台的页面(V27 窄屏档的范围):产物 HTML 里带 .demo-stage-wrap(条目页与配方页的舞台外壳是静态标记)
    const hasStage = (rel) => {
      const file = rel === "index.html" || rel === "404.html" ? join(ctx.dist, rel) : join(ctx.dist, rel, "index.html");
      return existsSync(file) && readFileSync(file, "utf8").includes("demo-stage-wrap");
    };
    const staged = new Set(all.filter(hasStage));
    const pages = only.length ? only : all;
    const unknown = pages.filter((p) => !all.includes(p));
    if (unknown.length) {
      console.error(`未知页面(dist 相对路径,首页写 index.html、条目写 components/button/):${unknown.join("、")}`);
      ctx.exit(2);
    }
    const jobs = [];
    for (const rel of pages) {
      // --vp(V30 普查旋钮):只跑临时加的这一档深色视口,范围 = zh 的有演示页面(all 为全部页面;--only 点名的页面照跑)
      if (extraVp) {
        if (extraVp.scope === "all" || only.length || (staged.has(rel) && !rel.startsWith("en/"))) jobs.push({ rel, theme: "dark", vp: extraVp.name });
        continue;
      }
      for (const theme of ["dark", "light"]) jobs.push({ rel, theme, vp: "desktop" });
      // V27:有演示舞台的页面都跑移动端深色;zh 的(不带 en/ 前缀)再跑单栏档两端(768 / 900)深色
      const isDemo = staged.has(rel);
      if (mobile || only.length || KEY_MOBILE.includes(rel) || isDemo) jobs.push({ rel, theme: "dark", vp: "mobile" });
      if (only.length || (isDemo && !rel.startsWith("en/"))) {
        jobs.push({ rel, theme: "dark", vp: "tablet" });
        jobs.push({ rel, theme: "dark", vp: "single" });
        // V30:单栏宽屏档下沿(901×768)——工作台单栏 + 演示桌面布局 + 舞台最窄的那一档
        jobs.push({ rel, theme: "dark", vp: "widesingle" });
      }
    }
    return { jobs, pages: pages.length, axeVersion: installed, staged: staged.size };
  },
  async run(ctx) {
    const { jobs, pages } = ctx.pre;
    const rows = [];
    let next = 0;
    let streak = 0;
    let aborted = "";
    let retried = 0;
    const t0 = Date.now();
    const work = async (pool) => {
      let stalled = 0;
      while (next < jobs.length && !aborted) {
        const i = next++;
        let row;
        try {
          const r = await measure(pool, ctx.origin, ctx.base, jobs[i]);
          row = { ...jobs[i], ...r, attempt: jobs[i].attempt ?? 0 };
          if (r.version !== AXE_VERSION) throw new Error(`页面内 axe 版本 ${r.version} ≠ ${AXE_VERSION}`);
          stalled = 0;
          streak = 0;
        } catch (err) {
          const message = String(err?.message ?? err).slice(0, 200);
          const attempt = jobs[i].attempt ?? 0;
          // 瞬时性失败:排到队尾重测一次,这一条不进结果
          if (attempt === 0 && TRANSIENT.test(message)) {
            retried += 1;
            jobs.push({ ...jobs[i], attempt: 1 });
            continue;
          }
          row = { ...jobs[i], error: message, attempt };
          stalled = message.includes("卡在「开页」") ? stalled + 1 : 0;
          streak += 1;
          if (streak >= 12 && !aborted) aborted = "连续 12 条测不成,中止";
        }
        rows.push(row);
        if (rows.length % 100 === 0 || rows.length === jobs.length) console.error(`  … ${rows.length}/${jobs.length} ${Math.round((Date.now() - t0) / 1000)}s`);
        if (stalled >= 2) return;
      }
    };
    await Promise.all(ctx.pools.map(work));
    const done = new Set(rows.map((r) => `${r.rel}|${r.theme}|${r.vp}`));
    for (const job of jobs) {
      const key = `${job.rel}|${job.theme}|${job.vp}`;
      if (!done.has(key)) rows.push({ ...job, error: aborted ? `未测(${aborted})` : "未测(实例退出)" });
    }
    rows.sort((a, b) => a.rel.localeCompare(b.rel) || a.vp.localeCompare(b.vp) || a.theme.localeCompare(b.theme));

    const ruleStats = new Map();
    const exemptHits = new Map();
    for (const r of rows) {
      if (r.error) continue;
      r.bad = [];
      // 豁免范围按 zh 路径登记;英文页去掉 en/ 前缀后同一套规则
      const rel = r.rel.replace(/^en\//, "");
      for (const v of r.violations) {
        for (const node of v.nodes) {
          let stat = ruleStats.get(v.id);
          if (!stat) ruleStats.set(v.id, (stat = { id: v.id, impact: v.impact, help: v.help, nodes: 0, exempt: 0 }));
          stat.nodes += 1;
          const ex = EXEMPT.find((e) => e.rule === v.id && (!e.onlyInside || node.inside) && e.scopes.some(([page, target]) => page.test(rel) && target.test(node.target)));
          if (ex) {
            stat.exempt += 1;
            const key = `${v.id} · ${ex.where}`;
            exemptHits.set(key, (exemptHits.get(key) ?? 0) + 1);
          } else {
            r.bad.push({ rule: v.id, impact: v.impact, ...node });
          }
        }
      }
    }
    for (const r of rows) {
      const first = r.bad?.[0];
      const detail = [
        r.error ? `测不成:${r.error}` : "",
        first ? `${first.rule}[${first.impact}] ${first.target.slice(0, 110)} — ${first.summary.slice(0, 200)}` : "",
        !r.error && r.bad.length > 1 ? `… 共 ${r.bad.length} 个节点 / ${new Set(r.bad.map((b) => b.rule)).size} 条规则` : "",
        !r.error && !r.bad.length ? `违规 0${r.violations.length ? `(其中豁免 ${r.violations.reduce((s, v) => s + v.nodes.length, 0)} 个节点)` : ""}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      r.ok = !r.error && r.bad.length === 0;
      ctx.check(`axe ${r.rel}[${r.theme}/${r.vp}]${mutation ? ` [变异 ${mutation}]` : ""}`, r.ok, detail);
    }

    const okRows = rows.filter((r) => !r.error);
    const exemptTotal = [...exemptHits.values()].reduce((a, b) => a + b, 0);
    const summary = {
      mutation: mutation || null,
      axeVersion: ctx.pre.axeVersion,
      pages,
      jobs: rows.length,
      mobileJobs: rows.filter((r) => r.vp === "mobile").length,
      tabletJobs: rows.filter((r) => r.vp === "tablet").length,
      singleJobs: rows.filter((r) => r.vp === "single").length,
      wideSingleJobs: rows.filter((r) => r.vp === "widesingle").length,
      extraJobs: extraVp ? rows.filter((r) => r.vp === extraVp.name).length : 0,
      demoPages: rows.filter((r) => r.demo === true).length,
      demoFlagged: rows.filter((r) => typeof r.demo === "boolean").length,
      retried,
      passed: rows.filter((r) => r.ok).length,
      failed: rows.filter((r) => !r.error && !r.ok).length,
      errors: rows.filter((r) => r.error).length,
      nodes: okRows.reduce((s, r) => s + r.bad.length, 0),
      rules: [...new Set(okRows.flatMap((r) => r.bad.map((b) => b.rule)))],
      exemptHits: Object.fromEntries(exemptHits),
      wallMs: Date.now() - t0,
    };
    const proof = ctx.writeProof(extraVp ? `axe-proof/census-${extraVp.name}.json` : PROOF, {
      ...summary,
      recipe: { viewport: VIEWPORTS, themes: ["dark", "light"], reducedMotion: "reduce", settleMs: SETTLE_MS, animWaitMs: ANIM_WAIT_MS, fullMobile: mobile, keyMobile: KEY_MOBILE, rules: "axe.run 默认全规则,只取 violations", retry: "瞬时性失败自动重测一次", exempt: EXEMPT.map(({ scopes, onlyInside, ...e }) => ({ ...e, scopes: scopes.map(([rel, target]) => [rel.source, target.source]), onlyInside: Boolean(onlyInside) })), workers },
      ruleStats: [...ruleStats.values()].sort((a, b) => b.nodes - a.nodes),
      rows: rows.map(({ violations, ...r }) => ({ ...r, violationNodes: violations?.reduce((s, v) => s + v.nodes.length, 0) ?? 0 })),
    });
    console.log(
      `axe 实机校核 ${pages} 页 / ${summary.jobs} 次(${extraVp ? `普查档 ${extraVp.name} ${extraVp.width}×${extraVp.height} 深色` : "桌面深色 + 浅色"}${summary.mobileJobs ? ` · 移动端深色 ${summary.mobileJobs} 次` : ""}${summary.tabletJobs ? ` · 窄屏深色 ${summary.tabletJobs + summary.singleJobs} 次(768 / 900)` : ""}${summary.wideSingleJobs ? ` · 单栏宽屏深色 ${summary.wideSingleJobs} 次(901)` : ""}):通过 ${summary.passed} · 违规 ${summary.failed}(${summary.nodes} 个节点 / ${summary.rules.length} 条规则${summary.rules.length ? `:${summary.rules.join(" ")}` : ""})· 测不成 ${summary.errors} · 重测 ${summary.retried} · 演示页 ${summary.demoPages}${summary.demoPages !== summary.demoFlagged ? "(≠ 有演示的页面数:有演示页取样时未就位)" : ""} · 豁免命中 ${exemptTotal}${exemptHits.size ? `(${[...exemptHits].map(([k, n]) => `${k} ×${n}`).join(";")})` : ""} · axe ${summary.axeVersion} · 墙钟 ${(summary.wallMs / 1000).toFixed(0)}s${mutation ? ` · 变异 ${mutation}(${MUTATIONS[mutation]})` : ""} · 证据 ${proof}`,
    );
    return { ok: ctx.failures.length === 0 };
  },
});

process.exit(await runGates([gate]));
