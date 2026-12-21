// V22|条目参考图:每个条目一张演示舞台的确定性截图(默认参数 / 深色主题 / 减动效定格),
// 随站点静态发布,供多模态 agent 与人直接「看目标」。纯 .mjs 零依赖,一份路径事实源
// 三处共用:站点(index.md 端点 / 条目页 og:image / Studio 调色板缩略图)、MCP(get_entry)、
// 门禁(scripts/shoot-references.mjs 采集与校核、verify-dist / verify-agent-surface 产物断言)。
//
// 口径(如实):这是站内演示舞台的自摄定格,不是任何官方产品的截图;动效本身不在图里——
// 时序与打断行为由条目的 schema.behavior 契约与一键复刻 Prompt 承载。
// 文件由 scripts/shoot-references.mjs 生成,不手改;入库在 public/references/,构建原样进 dist。
//
// 数据形状:
//   full  = references/<category>/<slug>.webp        842×560(条目页演示舞台桌面档原尺寸)
//   thumb = references/<category>/<slug>.thumb.webp  421×280(调色板等列表位;懒加载)

/** 舞台原尺寸 = 条目页 .demo-stage 桌面档(1440×900 实测;与 src/lib/board.mjs 的节点舞台同值) */
export const REFERENCE_SIZE = Object.freeze({ width: 842, height: 560 });
export const REFERENCE_THUMB_SCALE = 0.5;
export const REFERENCE_FORMAT = "webp";
export const REFERENCE_QUALITY = 80;
export const REFERENCE_THUMB_QUALITY = 62;

/** 入库文件路径(public/ 下)与站点路径(不带部署子路径)同形;entryId 形如 "styles/glassmorphism" */
export const referenceFile = (entryId, variant = "full") =>
  `references/${entryId}${variant === "thumb" ? ".thumb" : ""}.webp`;
