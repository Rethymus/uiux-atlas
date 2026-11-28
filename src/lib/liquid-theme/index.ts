/**
 * Liquid Theme Reveal(液体主题切换)· 可复用模块出口
 *
 * - createLiquidReveal:框架无关核心(视图过渡真揭示 + 单一 rAF 逐帧联合轮廓);
 * - createLiquidSound:Web Audio 本地合成音效引擎(设置持久化、适配接口);
 * - useLiquidTheme:React 绑定(受控主题状态、变更回调、时长配置、作用域)。
 * 动画与音效共用实际进度(阶段事件),职责分离:可只用动画、可接自己的音效。
 */
export * from "./types";
export { createLiquidReveal } from "./reveal";
export { createLiquidSound, LIQUID_SOUND_STORAGE_KEY } from "./sound";
export { useLiquidTheme, isLiquidPhase } from "./useLiquidTheme";
export type {
  UseLiquidThemeOptions,
  UseLiquidThemeResult,
  UseLiquidThemeSoundConfig,
} from "./useLiquidTheme";
