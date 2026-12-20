/** 颜色字面量守门:合法返回去空白的原值(hex 或 oklch),否则 null */
export function coerceColor(v: unknown): string | null;
/** 画布背景:transparent / none / 空串 → "transparent",其余同颜色口径 */
export function coerceBackground(v: unknown): string | null;
