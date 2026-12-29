import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import type { EntrySchema } from "@/lib/types";
import type { DemoLocale, DemoProps } from "@/lib/demo-locale";

type DemoComponent = ComponentType<DemoProps>;

/** entryId → demo 模块懒加载表(Vite 按此表把各 Demo.tsx 切成异步 chunk) */
const demoModules = import.meta.glob<{ default: DemoComponent }>(
  "/src/content/entries/*/*/demo/Demo.tsx",
);

interface DemoHostProps {
  entryId: string;
  schema: EntrySchema;
  /** 页面语言(V33 演示文案跟随页面语言);缺省时客户端按 <html lang> 推断 */
  locale?: DemoLocale;
}

/** 宿主没传 locale 时的兜底:<html lang> 的 en* → en,其余 zh。
    只在 effect 里调用——本模块会被 SSR 构建求值,顶层没有 document */
const inferLocale = (): DemoLocale =>
  document.documentElement.lang.startsWith("en") ? "en" : "zh";

/**
 * Demo 挂载器:Astro 的 client: 指令要求组件来自静态 import(编译期生成
 * 岛屿元数据 component-url / component-export),直接用在运行时解析的变量
 * 组件上会报 NoMatchingImport。因此由这个静态岛屿 client:load 承载挂载,
 * 再按 entryId 从 import.meta.glob 表里动态 import 对应 Demo.tsx,
 * 并透传 entryId / schema / locale(schema 为纯 JSON,可直传)。
 */
export default function DemoHost({ entryId, schema, locale }: DemoHostProps) {
  const [Comp, setComp] = useState<DemoComponent | null>(null);
  /** 解析后的演示语言:宿主显式传入优先,否则水合后在客户端按 <html lang> 推断 */
  const [demoLocale, setDemoLocale] = useState<DemoLocale | null>(null);

  useEffect(() => {
    let alive = true;
    setComp(null);
    setDemoLocale(locale ?? inferLocale());
    const loader = demoModules[`/src/content/entries/${entryId}/demo/Demo.tsx`];
    if (loader) {
      loader().then((mod) => {
        if (alive) setComp(() => mod.default);
      });
    }
    return () => {
      alive = false;
    };
  }, [entryId, locale]);

  if (!Comp) return null;
  // Comp 只在 effect 之后才非空,而 effect 已同步写好 demoLocale——此处不会落到 undefined
  return <Comp entryId={entryId} schema={schema} locale={demoLocale ?? undefined} />;
}
