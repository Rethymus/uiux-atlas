/**
 * 证据镜像通道:把运行时遥测写到 window 定名键,供 theme-fx / nav-fx / selection-lab
 * 等行为门禁读取(门禁侧经 evaluateOnNewDocument / evaluate 消费)。
 *
 * 全仓对 window 的结构化挂载/读取只允许经此二函数(Reflect 语义,零结构断言);
 * 平台能力探测(webkitAudioContext / documentPictureInPicture 等)走
 * platform-capabilities,勿混用。check-comment-hygiene 禁一切双跳 unknown
 * 断言与 any 断言——本文件与其调用点都不出现。
 */

/** 读窗上定名槽位(未写入时 undefined;返回对象按引用共享,可原地变更)。 */
export function windowSlot<T>(key: string): T | undefined {
  return Reflect.get(window, key) as T | undefined;
}

/** 写窗上定名槽位(覆盖写;闭包对象写入后保持活性,门禁读到的就是它)。 */
export function setWindowSlot<T>(key: string, value: T): void {
  Reflect.set(window, key, value);
}
