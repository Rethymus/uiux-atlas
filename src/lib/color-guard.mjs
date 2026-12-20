// 颜色字面量守门(不可信输入专用;V21 白板批)。
// 白板 JSON、分享链接与 MCP 参数都是用户带来的外部数据,其中的颜色值最终会经
// store.set → style.setProperty 落进 CSS 变量,再被 demo 配方的 background 等属性
// 消费——放行任意字符串等于允许一张分享板让页面发起任意外链请求。
// 这里只收两种字面量:hex(#rgb/#rgba/#rrggbb/#rrggbbaa)与 oklch(L C H [/ A])。
// 口径依据:全仓 45 个 color 参数的默认值与预设共 108 个值,实测只出现 hex 与
// oklch 两种形态(scripts/check-studio.mjs 对全部 schema 逐值断言本守门不误伤)。

const HEX_RE = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const OKLCH_RE = /^oklch\(\s*-?[\d.]+%?\s+[\d.]+\s+-?[\d.]+\s*(?:\/\s*-?[\d.]+%?\s*)?\)$/i;

/** 合法则返回去首尾空白的原值,否则 null */
export function coerceColor(v) {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (s.length > 64) return null;
  if (HEX_RE.test(s)) return s;
  if (OKLCH_RE.test(s)) return s;
  return null;
}

/** 画布背景:透明 / none 也合法(回落站点底色),其余同颜色口径 */
export function coerceBackground(v) {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (s === "" || s === "transparent" || s === "none") return "transparent";
  return coerceColor(s);
}
