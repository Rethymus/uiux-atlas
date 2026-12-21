/**
 * 平台能力探测器(单源):每个未入 TS lib(或入 lib 但旧运行时缺席)的平台面,
 * 全仓只允许这一处结构断言;调用点拿类型化返回值,零 cast。
 *
 * 契约:探测器不做 SSR 保护——与调用点原来直接摸 document/window 的语义一致
 * (全部在 effect/事件处理器里调用,客户端语境);不支持时返回 undefined 或
 * 调用方以 typeof 守卫。本模块内的单跳结构断言是全仓唯二豁免点之一
 * (check-comment-hygiene 禁一切双跳 unknown 断言与 any 断言)。
 */

/* ── View Transitions(document.startViewTransition;Safari 18 / Chrome 111+)── */

export interface ViewTransitionLike {
  /** 布局锁定结束、可安全改变 DOM 的时机(theme-transition 消费) */
  ready: Promise<void>;
  /** 过渡完成或被跳过;跳过(重复名/被顶掉)会 reject,属预期,调用方 catch */
  finished: Promise<unknown>;
  /** 立即跳到终态(过渡进行中 RM 开启、或组件卸载时调用;浏览器不会自动跳) */
  skipTransition?: () => void;
}

export interface ViewTransitionDocument {
  startViewTransition?: (updateCallback?: () => void | Promise<void>) => ViewTransitionLike;
}

export function getViewTransitionDocument(): ViewTransitionDocument {
  return document as ViewTransitionDocument;
}

/* ── Intl.Segmenter(ES2022+,旧运行时缺席;调用方自带正则回退)── */

export function getWordSegmenterCtor(): typeof Intl.Segmenter | undefined {
  return typeof Intl.Segmenter === "function" ? Intl.Segmenter : undefined;
}

/* ── WebAudio(webkitAudioContext 前缀是 Safari 14.1- 的旧词形,不在 TS lib)── */

export function getAudioContextCtor(): typeof AudioContext | undefined {
  if (typeof window === "undefined") return undefined;
  return window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
}

/* ── Document Picture-in-Picture(Chrome 116+,未入 TS lib)── */

export interface DocumentPictureInPictureApi {
  requestWindow?: (opts: {
    width: number;
    height: number;
    disallowReturnToOpener?: boolean;
  }) => Promise<Window>;
}

export function getDocumentPictureInPicture(): DocumentPictureInPictureApi | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as { documentPictureInPicture?: DocumentPictureInPictureApi }).documentPictureInPicture;
}

/* ── 测量台架标志(window.__ATLAS_BENCH__;由 scripts/lib/clock-shim.mjs 于文档创建前注入,不在 TS lib)── */

export interface AtlasBenchWindow {
  /** 真 = 页面正被自动化台架驱动(时钟冻结、只注入台架自己的事件);站点级自主行为据此不启动 */
  __ATLAS_BENCH__?: boolean;
}

/** 是否运行在测量台架下;SSR 一律 false */
export function isAtlasBench(): boolean {
  return typeof window !== "undefined" && (window as AtlasBenchWindow).__ATLAS_BENCH__ === true;
}

/* ── 标本宿主(白板节点体带 data-atlas-specimen 标记;demo 只认这个平台标记,不认识白板的类名)── */

/** demo 被嵌进白板节点时返回节点滚动区(标本宿主);在条目页上返回 null。
 *  demo 的页面级副作用(滚动锁)应落在它身上,而不是宿主页的 body——白板里的节点是标本,
 *  锁了宿主页,用户在白板上就滚不动了。 */
export function specimenHost(el: Element | null): HTMLElement | null {
  return el?.closest<HTMLElement>("[data-atlas-specimen]") ?? null;
}
