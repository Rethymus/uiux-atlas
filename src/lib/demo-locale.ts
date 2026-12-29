/**
 * 演示文案跟随页面语言(V33)。
 *
 * 条目页的 DemoHost 按 Astro 的 `locale` 把这个值传给每条演示;白板 / 配方页等宿主自己传。
 * 没传就是 zh——与 V33 之前的行为逐字节相同(中文页的参考图不变)。
 *
 * 用法(演示组件体内):
 *   const t = demoT(locale);
 *   <button>{t("开始", "Start")}</button>
 *
 * 为什么是一对一的字面量而不是词条表:registry 发布件把 Demo.tsx 全文内联,消费端拿不到站内词条;
 * 一对一字面量让每条演示自洽,接入方要换成自己的 i18n 时只需替换 `demoT` 这一处。
 */
export type DemoLocale = "zh" | "en";

/** 演示组件的 props:与 DemoHost 传入的一致(`locale` 可缺省) */
export interface DemoProps {
  entryId: string;
  schema: import("@/lib/types").EntrySchema;
  locale?: DemoLocale;
}

export type DemoT = (zh: string, en: string) => string;

/** 取一个按语言二选一的函数;每次渲染调用一次即可(没有 hook,不受调用顺序约束) */
export const demoT = (locale: DemoLocale = "zh"): DemoT =>
  locale === "en" ? (_zh, en) => en : (zh, _en) => zh;
