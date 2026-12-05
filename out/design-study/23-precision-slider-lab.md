# 23 · Precision Slider Lab：原生滑杆的精度策略与前沿交互研究

- 日期：2026-12-04
- 范围：Apple HIG、Tencent TDesign、Ant Design、ByteDance Semi、Material 3 Expressive、W3C APG/WCAG/Pointer Events、Radix/Base UI/React Aria/Ark/Motion/use-gesture/react-spring，以及 uberdesigner.ai 的 Prompt 方法。
- 结论：V16 不新增路由或岛屿，把首页 Selection Lab 原位升级为 **Precision Slider Lab**。原生 `<input type="range">` 是唯一语义控件，Direct / Detent / Spring 是同一 canonical value 的三种策略；弹簧只驱动装饰预览。

## 1. 官方设计系统对照

| 系统 | 可采纳证据 | V16 用法 |
|---|---|---|
| Apple HIG | 拖动时 live feedback；定制外观必须有价值；motion 可取消且可关闭；44pt 触控目标 | 原生 range 即时更新；弹簧可停；触控命中 ≥44px |
| TDesign | step、marks、tooltip、同步 number、onChange/onChangeEnd | range/number 同步；commit 才播报 |
| Ant Design | `step={null}` + marks 的 marks-only 模型；dots 限制刻度；keyboard 默认开启 | Detent 使用稀疏 stops；Direct 提供逃逸路径 |
| Semi | role=slider、aria-valuenow/min/max、orientation、aria-valuetext； arrows/Page/Home/End | 保留原生语义；人类可读 valuetext |
| Material 3 Expressive | immediate value、nearest-stop snapping、focus on handle、stop contrast、spatial/effects spring 分离 | canonical value 立即；visual spring 与 value 分离 |

## 2. 标准与算法

- APG slider：Arrow ±step、Home/End、可选 PageUp/PageDown；focus 落在 thumb。
- Pointer Events：primary pointer、pointer capture、cancel/lost capture/blur 终态化。V16 不重写输入栈，交给原生 range，门禁只验证平台行为。
- 线性映射：`u = clamp((x - railStart - inset) / (railWidth - 2*inset), 0, 1)`；`value = min + u*(max-min)`。
- 磁性 detent 滞后：进入半径 6px、退出半径 10px、释放吸附 12px；spacing 不足时 `rEnter <= spacing/3`。
- 弹簧：`q'' = k(target-q) - c q'`；`ωn=√k`、`ζ=c/(2√k)`。V16 使用 `k=800, c=50, h=1/120s`，每 60Hz 场景步两次半隐式 Euler。
- 终止：`|q-target| <= 0.1` 且 `|v| <= 1 range/s`；边界外向速度归零；reduced-motion 直接 `q=target, v=0, substeps=0`。

## 3. 开源实现裁决

| 项目 | Borrow | Reject |
|---|---|---|
| Radix Slider | root state / orientation / thumb 分离；最近 thumb | compound context；Home/End 固定首尾 thumb |
| Base UI Slider | geometry、grab offset、collision policy、native range adapter | 重型 Field/Composite 依赖 |
| React Aria | 每 thumb ARIA、native input、page size | 全局 pointer listener 与兼容分支 |
| Ark/Zag | 显式 idle/focus/dragging 状态机 | machine 框架过度设计 |
| Motion | 只作 visual interpolation | 不用作 slider state/a11y |
| use-gesture | pointer ID、capture fallback、cleanup | 不提供 slider 语义 |
| react-spring | fixed/substep integration、rest threshold | 不把 SpringValue 当 canonical store |

## 4. 参考站 Prompt 方法适配

只借用结构与验收方法，不复制 proprietary prompt 或资产：

1. premise 与精确时长；
2. stage / material / atmosphere；
3. 内容清单与视觉层级；
4. state-by-state choreography；
5. implementation mechanism 与 constraints；
6. stack / fonts / icons / scale-to-fit；
7. deterministic capture API；
8. accessibility / fallback / performance / provenance。

V16 的 acceptance evidence 因此不是“看起来会动”，而是：model oracle、真实 UI 行为、ARIA/键盘、reduced/forced-colors、三跑像素哈希与全量门禁。

## 5. V16 交互契约

- Direct：`value = quantize(raw, 1)`，无吸附。
- Detent：6/10/12px 滞后；lock 时输出 stop；release 优先 active stop，否则最近 stop。
- Spring：range/ARIA/output 立即到 target；仅 preview `q/v` 追随。
- 12.0s / 60fps / 720 帧；默认暂停在 step 216；`?rec`、`?t=`、`__READY`、`__LOOP`、`__TRACE`、`__renderAt`、`__render` 保持兼容。
- 无 JS：三个说明面板可读，增强控件禁用。
- reduced-motion：禁用播放与弹簧，保留即时参数反馈。
- forced-colors：track/thumb/focus/stop 不只依赖颜色。

## 6. 自动化验收

- `check:precision-model`：clamp/quantize、detent hysteresis、spring frame-rate independence、异常 delta、reduced zero-substep、deterministic trace。
- `check-selection-lab`：loop/render parity、Tabs、range/number、detent、spring canonical/visual 分离、44px、overflow、reduced/forced-colors/no-JS、source scan、三时间点三次哈希。
- 全站：typecheck/build/perf/layout/a11y/visual/README shots/demo gate。

## 来源

- https://developer.apple.com/design/human-interface-guidelines/sliders
- https://developer.apple.com/design/human-interface-guidelines/motion
- https://tdesign.tencent.com/vue/components/slider
- https://ant.design/components/slider/
- https://semi.design/zh-CN/input/slider
- https://m3.material.io/components/sliders/guidelines
- https://m3.material.io/styles/motion/overview
- https://www.w3.org/WAI/ARIA/apg/patterns/slider/
- https://www.w3.org/TR/pointerevents3/
- https://www.w3.org/TR/WCAG22/
- https://github.com/radix-ui/primitives/blob/main/packages/react/slider/src/slider.tsx
- https://github.com/mui/base-ui/blob/master/packages/react/src/slider/root/SliderRoot.tsx
- https://github.com/adobe/react-spectrum/blob/main/packages/react-aria/src/slider/useSlider.ts
- https://github.com/chakra-ui/zag/blob/main/packages/machines/slider/src/slider.machine.ts
- https://github.com/pmndrs/use-gesture
- https://github.com/pmndrs/react-spring
- https://gafferongames.com/post/spring_physics/
