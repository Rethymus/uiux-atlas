/** 条目备注(生成文件):改全局 / 固定 DOM id 的条目,以及两两同屏会样式互扰的条目对。口径见 scripts/lib/demo-css-scan.mjs */
export const STUDIO_ENTRY_NOTES: {
  globalFx: string[];
  sharedIds: Record<string, number>;
  /** "a|b|what":a、b 字典序;what = 类名,或 "@" + @keyframes 名 */
  conflicts: string[];
};
