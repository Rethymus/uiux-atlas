// 参数值序列化与校验(单一源;V21 白板批抽出)。
// 此前站点侧 store.ts 与 Node 侧 mcp/server.mjs 各持一份逐字同义的 serializeParamValue;
// 白板编译器要同时跑在 React 岛屿、MCP 与门禁三处,第三份拷贝出现前收口到这里,
// 两处旧实现改为转引。序列化语义与原实现逐字一致:
//   dimension 带单位 / number 可带单位 / color·enum 原样 / cubic-bezier(x1, y1, x2, y2) /
//   shadow 多层 "xpx ypx blurpx spreadpx color" 以 ", " 拼接。

import { coerceColor } from "./color-guard.mjs";

export function serializeParamValue(p, v = p.default) {
  switch (p.type) {
    case "dimension":
      return `${v}${p.unit}`;
    case "number":
      return p.unit ? `${v}${p.unit}` : String(v);
    case "color":
    case "enum":
      return String(v);
    case "cubicBezier": {
      const [x1, y1, x2, y2] = v;
      return `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`;
    }
    case "shadow":
      return v.map((l) => `${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${l.color}`).join(", ");
    default:
      return String(v);
  }
}

/**
 * 外部值(白板 JSON / 分享链接 / MCP 参数)→ 合法 ParamValue;非法返回 null。
 * 数值型按 schema min/max 收敛(与 shareLink.decodeParamValue 同法);不做步进取整
 * (步进是面板滑杆的交互约束,数据侧不替用户改值)。
 * 颜色另过 color-guard:板文件与分享链接是不可信输入,而颜色值会经
 * store.set → style.setProperty 落进 CSS 变量,只收 hex 与 oklch() 两种字面量。
 */
export function coerceParamValue(p, v) {
  switch (p.type) {
    case "dimension":
    case "number": {
      if (typeof v !== "number" || !Number.isFinite(v)) return null;
      return Math.min(p.max, Math.max(p.min, v));
    }
    case "color":
      return coerceColor(v);
    case "enum":
      return typeof v === "string" && p.options.some((o) => o.value === v) ? v : null;
    case "cubicBezier": {
      if (!Array.isArray(v) || v.length !== 4) return null;
      const [x1, y1, x2, y2] = v.map(Number);
      if ([x1, y1, x2, y2].some((n) => !Number.isFinite(n))) return null;
      if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) return null;
      return [x1, y1, x2, y2];
    }
    case "shadow": {
      if (!Array.isArray(v) || v.length === 0) return null;
      const layers = [];
      for (const l of v) {
        if (!l || typeof l !== "object") return null;
        const color = coerceColor(l.color);
        const nums = [l.x, l.y, l.blur].map(Number);
        const spread = Number.isFinite(Number(l.spread)) ? Number(l.spread) : 0;
        if (color === null || nums.some((n) => !Number.isFinite(n)) || !Number.isFinite(spread)) return null;
        layers.push({ x: nums[0], y: nums[1], blur: nums[2], spread, color });
      }
      return layers;
    }
    default:
      return null;
  }
}
