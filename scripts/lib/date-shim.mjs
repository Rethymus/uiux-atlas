// 日期垫片(V25):条目参考图采集专用——把页面里的 Date 钉在一个固定的墙钟瞬间上,并随时钟垫片的 __vnow 推进。
// 为什么:clock-shim 只接管定时器与 performance.now,不接管 Date。凡在挂载时读真实日期的演示,参考图就随采集日
// 变化——实测 components/date-picker 的「今天」环:2026-12-23 对 12-22 入库图的差异 0.094%,贴着 0.1% 的容差线;
// 跨月时默认视图整月翻页,门禁会直接判过期(定时炸弹)。钉住后参考图逐日可复现。
// 只装在 scripts/shoot-references.mjs(参考图的确定性要求);V20 捕获轨与打断门禁共用的 CLOCK_SHIM_SOURCE 不动。
// 时区一并钉在 Asia/Shanghai:站点面向中文读者,入库图在 UTC+8 机器上采,换时区的机器也能逐字节复现。
// 页面侧:无参 new Date() / Date() / Date.now() = 固定瞬间 + __vnow;带参构造、Date.parse / Date.UTC 走原生。
// 实例仍是原生 Date 对象(原型相同),instanceof Date 与第三方库的判断不受影响。

/** 固定瞬间:2026-12-22 12:00(UTC+8)——现有 274 张入库参考图的采集日 */
export const DATE_EPOCH_MS = Date.UTC(2026, 11, 22, 4, 0, 0);
export const DATE_TIMEZONE = "Asia/Shanghai";

export const DATE_SHIM_SOURCE = `
      (() => {
        const RealDate = window.Date;
        const EPOCH = ${DATE_EPOCH_MS};
        const pinned = () => EPOCH + (window.__vnow || 0);
        function AtlasDate(...args) {
          if (!new.target) return new RealDate(pinned()).toString();
          return args.length ? new RealDate(...args) : new RealDate(pinned());
        }
        AtlasDate.prototype = RealDate.prototype;
        Object.setPrototypeOf(AtlasDate, RealDate);
        AtlasDate.now = () => pinned();
        window.Date = AtlasDate;
      })();
    `;

export async function installDateShim(cdp) {
  await cdp.send("Emulation.setTimezoneOverride", { timezoneId: DATE_TIMEZONE });
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: DATE_SHIM_SOURCE });
}
