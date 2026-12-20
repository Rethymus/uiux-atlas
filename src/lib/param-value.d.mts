import type { Param, ParamValue } from "./types";

/** 参数值 → CSS 可直接消费的字符串(与站点面板 / 复刻 Prompt 的展示串同源) */
export function serializeParamValue(p: Param, v?: ParamValue): string;
/** 外部值 → 合法 ParamValue;非法返回 null(数值按 min/max 收敛,颜色仅收 hex / oklch) */
export function coerceParamValue(p: Param, v: unknown): ParamValue | null;
