// WCAG 2.x 对比度公式(单一事实来源):check-theme-contrast.mjs(CSS token 门禁)与
// check-selection-lab.mjs(渲染页计算样式门禁)同源引用,不再各抄一份。
// 通道值一律为 sRGB gamma 编码(0..1;rgb() 8-bit 字节除以 255 即得;带 alpha 的
// 前景色先用 compositeOver 对底色合成,再进 contrastRatio)。

/**
 * sRGB 通道 → 线性值。WCAG 2.1 定义:阈值 WCAG 文本写 0.03928,IEC sRGB 标准写
 * 0.04045;两者在 8-bit 量化粒度内对所有可取值结果完全一致,取 WCAG 原文值。
 */
export function channelLum(c) {
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** L = 0.2126·R + 0.7152·G + 0.0722·B(WCAG 2.1 定义) */
export function relativeLuminance({ r, g, b }) {
  return 0.2126 * channelLum(r) + 0.7152 * channelLum(g) + 0.0722 * channelLum(b);
}

/** WCAG 对比度 = (较亮 + 0.05) / (较暗 + 0.05)(方向无关) */
export function contrastRatio(c1, c2) {
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/** alpha < 1 的前景先对底色做 sRGB gamma 空间合成(浏览器普通颜色合成方式) */
export function compositeOver(fg, bg) {
  if (fg.a >= 1) return fg;
  return {
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  };
}

/**
 * 便捷入口:[r, g, b] 三元组(0..255 字节;getComputedStyle 的 rgb()/rgba() 串用
 * 正则直取数字即得,alpha 忽略,与 selection-lab 原内联 parse 口径一致)→ WCAG 对比度。
 */
export function contrastRatioBytes(a, b) {
  return contrastRatio(
    { r: a[0] / 255, g: a[1] / 255, b: a[2] / 255 },
    { r: b[0] / 255, g: b[1] / 255, b: b[2] / 255 },
  );
}
