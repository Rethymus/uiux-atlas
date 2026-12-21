import type { Locale } from "./types";
import { referenceFile } from "./references.mjs";

/**
 * 部署子路径:站点作为 GitHub Pages 项目页发布在 /uiux-atlas/ 下
 * (astro.config.mjs 的 base)。所有站内地址——页面链接、静态端点、public 资源——
 * 必须经 withBase() 生成;根路径写法("/styles/…")在项目页下会 404。
 * BASE_URL 是否带尾斜杠随 trailingSlash 配置而变,这里统一归一成带尾斜杠。
 */
const RAW_BASE = import.meta.env.BASE_URL ?? "/";
export const BASE_PATH = RAW_BASE.endsWith("/") ? RAW_BASE : `${RAW_BASE}/`;

/** 给去掉首斜杠的站内路径加上部署子路径,如 withBase("styles/glassmorphism/") */
export const withBase = (path: string): string => `${BASE_PATH}${path.replace(/^\/+/, "")}`;

/**
 * 双语路由 URL 助手:与 astro.config.mjs 的 i18n 配置一致
 * (defaultLocale zh 无前缀,en 在 /en/ 下)。路径统一带尾斜杠。
 */
export const homeUrl = (locale: Locale): string => withBase(locale === "en" ? "en/" : "");

export const categoryUrl = (locale: Locale, category: string): string =>
  withBase(locale === "en" ? `en/${category}/` : `${category}/`);

/** entryId 形如 "styles/glassmorphism" */
export const entryUrl = (locale: Locale, entryId: string): string =>
  withBase(locale === "en" ? `en/${entryId}/` : `${entryId}/`);

/**
 * 条目参考图(V22):路径事实源 src/lib/references.mjs(站点 / MCP / 门禁三处共用)。
 * variant 缺省 = 原尺寸 842×560;"thumb" = 421×280 列表缩略图。
 */
export const referenceUrl = (entryId: string, variant: "full" | "thumb" = "full"): string =>
  withBase(referenceFile(entryId, variant));

/** 「授人以渔」资源页 */
export const resourcesUrl = (locale: Locale): string =>
  withBase(locale === "en" ? "en/resources/" : "resources/");

/** 「趋势追踪」页(时点快照;不入导航,从首页与资源页入口进入) */
export const trendsUrl = (locale: Locale): string => withBase(locale === "en" ? "en/trends/" : "trends/");

/** 「设计配方」列表页(组合既有条目的配方层;导航与页脚入口) */
export const recipesUrl = (locale: Locale): string => withBase(locale === "en" ? "en/recipes/" : "recipes/");

/** 配方详情页:recipeId 形如 "glass-card-pro" */
export const recipeUrl = (locale: Locale, recipeId: string): string =>
  withBase(locale === "en" ? `en/recipes/${recipeId}/` : `recipes/${recipeId}/`);

/** 「学习路径」列表页(把条目与配方编排成有序路线的路径层;导航与页脚入口) */
export const pathsUrl = (locale: Locale): string => withBase(locale === "en" ? "en/paths/" : "paths/");

/** 路径详情页:pathId 形如 "path-zero-to-glass" */
export const pathUrl = (locale: Locale, pathId: string): string =>
  withBase(locale === "en" ? `en/paths/${pathId}/` : `paths/${pathId}/`);

/** 「交互契约」工作台(V18;目录与页脚入口,不新增顶栏导航项) */
export const contractsUrl = (locale: Locale): string => withBase(locale === "en" ? "en/contracts/" : "contracts/");

/** 「知识图谱」页(站内条目关系网络;/graph/ 与 /en/graph/;页脚与首页入口) */
export const graphUrl = (locale: Locale): string => withBase(locale === "en" ? "en/graph/" : "graph/");

/** 「白板」页(V21;把既有条目拖上画布、调参、导出复刻 Prompt;/studio/ 与 /en/studio/) */
export const studioUrl = (locale: Locale): string => withBase(locale === "en" ? "en/studio/" : "studio/");

/**
 * 资源卡 mono URL 行的展示缩短(dd-14:词中间硬截「human-inter…」破碎;
 * 卡片标题本身即链接、URL 行只是元数据)——保 host + 首段路径,在目录边界截断
 * (如 developer.apple.com/design/…);解析失败原样返回。
 * 完整 URL 仍由链接 href 与 .res-url 的 title 悬停承载(VD-08 回归不破)。
 */
export const displayUrl = (url: string): string => {
  try {
    const u = new URL(url);
    const seg = u.pathname.split("/").filter(Boolean)[0];
    return seg ? `${u.host}/${seg}/…` : u.host;
  } catch {
    return url;
  }
};
