// 行为族方言的机器面声明(单一来源):XState / Motion 的行为词汇在各自 npm 包的类型声明里叫什么、在哪一行。
// 每条声明 = { id, vendor, name, package, version, file(包内路径), pattern(正则) }。
// 由 scripts/vocabulary/extract-behavior-dialects.mjs 对着冻结语料逐条核对后落证据
// (out/design-study/v20/vocab-evidence/behavior-dialects.json);核对不过的条目不得进词表。
// 语料来源:registry.npmjs.org(V19 起沿用的一手分发渠道,见 .research-cache/vocab/MANIFEST.json),
// 三个包的 tarball 摘要与 registry 记录的 dist.integrity 一致,解到隔离目录只读不执行。
export const BEHAVIOR_CORPORA = [
  { vendor: "XState", package: "xstate", version: "5.33.5", root: "x/package", integrity: "sha512-i6lL5nZqAUo98TfvOsRETUJS9tlXfcmDuNuyZyNCIR8jIdVorqoMcce5pGyWwA6g2aagtWobCrMsNbd93xgjhg==", sha256: "0c6e39a3255ecf6772dfeeff2a2424d18794203e63515ae4f7de88601f4cfa75" },
  { vendor: "Motion", package: "framer-motion", version: "15.0.3", root: "fm/package", integrity: "sha512-JTZdDOaGU8bSoBSuZfgd6ChDjS69q3ikNblzl0BCzYAT54thl14AO3/l8vzJDZljazP1/Kf7AviquG89TkpJVA==", sha256: "4a10a01d676e14606a0ff77855dcbf16938fb59f8fa199b4d341f8412c3f2110" },
  { vendor: "Motion", package: "motion", version: "15.0.3", root: "m/package", integrity: "sha512-TNEN/ALprlMM/uhPSZyTnf3volbuE383YZ2U54Vs46KMahPt6nUu6uE5/d/S3IkGgkFiF4Eo/x4bbgjP/8JBgQ==", sha256: "581a7da677177045aa43ca29e7751ea16995beb57055759e4a1ced0fd0cf832e" },
];

/** 声明清单:id 即词表里的方言键 */
export const DIALECT_CLAIMS = [
  // ── XState:状态图建模面 ──
  { id: "xstate-createMachine", vendor: "XState", name: "createMachine()", package: "xstate", file: "dist/declarations/src/createMachine.d.ts", pattern: /createMachine\b/ },
  { id: "xstate-config", vendor: "XState", name: "machine config { initial, states, on }", package: "xstate", file: "dist/declarations/src/createMachine.d.ts", pattern: /initial:\s*'green'[\s\S]{0,80}states:\s*\{/ },
  { id: "xstate-transition-target", vendor: "XState", name: "transition { on: EVENT → target }", package: "xstate", file: "dist/declarations/src/createMachine.d.ts", pattern: /TIMER:\s*\{\s*target:\s*'yellow'/ },
  { id: "xstate-after", vendor: "XState", name: "after(延迟转移 delayed transitions)", package: "xstate", file: "dist/declarations/src/types.d.ts", pattern: /after\?:\s*DelayedTransitions/ },
  { id: "xstate-always", vendor: "XState", name: "always(无事件转移 eventless transition)", package: "xstate", file: "dist/declarations/src/StateNode.d.ts", pattern: /always\?:\s*Array<TransitionDefinition/ },
  { id: "xstate-invoke-done", vendor: "XState", name: "invoke + onDone / onError", package: "xstate", file: "dist/declarations/src/types.d.ts", pattern: /onDone\?:\s*string \| SingleOrArray<TransitionConfig/ },
  { id: "xstate-invoke-error", vendor: "XState", name: "onError", package: "xstate", file: "dist/declarations/src/types.d.ts", pattern: /onError\?:\s*string \| SingleOrArray<TransitionConfig/ },
  { id: "xstate-entry", vendor: "XState", name: "entry(进入动作)", package: "xstate", file: "dist/declarations/src/StateNode.d.ts", pattern: /entry:\s*UnknownAction\[\]/ },
  { id: "xstate-exit", vendor: "XState", name: "exit(离开动作)", package: "xstate", file: "dist/declarations/src/StateNode.d.ts", pattern: /exit:\s*UnknownAction\[\]/ },
  { id: "xstate-cancel-delayed", vendor: "XState", name: "cancel(撤销尚未到期的延迟动作)", package: "xstate", file: "dist/declarations/src/actions/cancel.d.ts", pattern: /Cancels a delayed `sendTo/ },
  { id: "xstate-stop", vendor: "XState", name: "stop / stopChild(停掉子 actor)", package: "xstate", file: "dist/declarations/src/actions/stopChild.d.ts", pattern: /export declare function stopChild/ },
  { id: "xstate-final", vendor: "XState", name: "type: 'final'(终态节点)", package: "xstate", file: "dist/declarations/src/types.d.ts", pattern: /'final' \| 'history'/ },
  { id: "xstate-raise", vendor: "XState", name: "raise(内部事件)", package: "xstate", file: "dist/declarations/src/actions/raise.d.ts", pattern: /export declare function raise/ },
  { id: "xstate-start", vendor: "XState", name: "actor.start()", package: "xstate", file: "dist/declarations/src/createActor.d.ts", pattern: /Starts the Actor from the initial state/ },
  // ── Motion(Framer Motion 的类型声明):在场 / 共享元素 / 偏好 / 播放控制 ──
  { id: "motion-presence-mode", vendor: "Motion", name: "AnimatePresence mode: \"sync\" | \"wait\" | \"popLayout\"", package: "framer-motion", file: "dist/remix.d.ts", pattern: /mode\?:\s*"sync" \| "wait" \| "popLayout"/ },
  { id: "motion-use-reduced-motion", vendor: "Motion", name: "useReducedMotion()", package: "framer-motion", file: "dist/index.d.ts", pattern: /useReducedMotion\(\)/ },
  { id: "motion-config-reduced", vendor: "Motion", name: "MotionConfig reducedMotion: \"always\" | \"never\" | \"user\"", package: "framer-motion", file: "dist/index.d.ts", pattern: /type ReducedMotionConfig = "always" \| "never" \| "user"/ },
  { id: "motion-layout-id", vendor: "Motion", name: "layoutId(共享元素)", package: "framer-motion", file: "dist/index.d.ts", pattern: /`layoutId`/ },
  { id: "motion-layout", vendor: "Motion", name: "layout", package: "framer-motion", file: "dist/index.d.ts", pattern: /layout\?:\s*HydratedFeatureDefinition/ },
  { id: "motion-spring", vendor: "Motion", name: "transition { type: \"spring\" }", package: "framer-motion", file: "dist/index.d.ts", pattern: /type:\s*"spring"/ },
  { id: "motion-ispresent", vendor: "Motion", name: "isPresent / usePresence", package: "framer-motion", file: "dist/index.d.ts", pattern: /isPresent:\s*boolean/ },
  { id: "motion-playback-controls", vendor: "Motion", name: "AnimationPlaybackControls { pause, stop, complete, cancel }", package: "framer-motion", file: "dist/dom.d.ts", pattern: /cancel\(\):\s*void;\s*complete\(\):\s*void/ },
  { id: "motion-finished", vendor: "Motion", name: "finished: Promise", package: "framer-motion", file: "dist/dom.d.ts", pattern: /finished:\s*Promise<any>/ },
  { id: "motion-usescroll", vendor: "Motion", name: "useScroll", package: "framer-motion", file: "dist/index.d.ts", pattern: /declare function useElementScroll/ },
  { id: "motion-keyframes", vendor: "Motion", name: "keyframes", package: "framer-motion", file: "dist/dom.d.ts", pattern: /keyframes:\s*DOMKeyframesDefinition/ },
];
