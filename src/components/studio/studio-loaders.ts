import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import type { EntrySchema } from "@/lib/types";
import type { DemoProps } from "@/lib/demo-locale";

// V33:演示 props 带 locale(文案跟随白板页面语言),与条目页 DemoHost 同一形状
type DemoComponent = ComponentType<DemoProps>;

/** entryId → schema.json 懒加载表(Vite 按此表把各 schema 切成异步 chunk) */
const schemaModules = import.meta.glob<{ default: EntrySchema }>("/src/content/entries/*/*/schema.json");
/** entryId → demo 模块懒加载表(与 DemoHost 同一张表,解析到同一批 chunk,不重复打包) */
const demoModules = import.meta.glob<{ default: DemoComponent }>("/src/content/entries/*/*/demo/Demo.tsx");

const schemaCache = new Map<string, Promise<EntrySchema | null>>();
/** 已载入的 schema(同步读):同条目的第二个节点首帧就有 schema,不必再闪一次加载态 */
const loadedSchemas = new Map<string, EntrySchema | null>();

/** 读条目 schema(带缓存;条目不存在 → null) */
export function loadSchema(entryId: string): Promise<EntrySchema | null> {
  let pending = schemaCache.get(entryId);
  if (!pending) {
    const loader = schemaModules[`/src/content/entries/${entryId}/schema.json`];
    pending = loader ? loader().then((mod) => mod.default) : Promise.resolve(null);
    schemaCache.set(entryId, pending);
    pending.then((s) => loadedSchemas.set(entryId, s));
  }
  return pending;
}

/** 取条目 demo 的加载器(条目没有 demo → null) */
export function demoLoader(entryId: string): (() => Promise<{ default: DemoComponent }>) | null {
  return demoModules[`/src/content/entries/${entryId}/demo/Demo.tsx`] ?? null;
}

/** 节点用:schema 的加载态。undefined = 载入中,null = 条目不存在 */
export function useEntrySchema(entryId: string): EntrySchema | null | undefined {
  // 状态记着「属于哪个条目」:套模板 / 导入会复用节点 id(n1 换成另一个条目),只认与当前
  // 条目配对的状态——否则换条目的首帧会把上一个条目的 schema 递给新 demo,参数表按错的
  // schema 建表,demo 一读参数就抛 Unknown param,整个岛屿崩掉(实测:切到「指标网格」必崩)
  const [state, setState] = useState<{ entryId: string; schema: EntrySchema | null } | null>(null);
  useEffect(() => {
    let alive = true;
    loadSchema(entryId).then((s) => {
      if (alive) setState({ entryId, schema: s });
    });
    return () => {
      alive = false;
    };
  }, [entryId]);
  if (state?.entryId === entryId) return state.schema;
  return loadedSchemas.has(entryId) ? loadedSchemas.get(entryId) : undefined;
}
