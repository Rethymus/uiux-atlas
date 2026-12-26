# Dock Magnify / Dock 放大导航

- 页面 / Page: /uiux-atlas/components/dock-magnify/
- English page: /uiux-atlas/en/components/dock-magnify/
- 本页 / This file: /uiux-atlas/components/dock-magnify/index.md
- DTCG tokens: /uiux-atlas/components/dock-magnify/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/dock-magnify.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Apple HIG / Apple HIG
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: Dock Magnification · 程序坞放大 · Dock 放大 · Magnifying Dock · Dock Nav
- 简介 / Tagline: 指针沿 Dock 横移时,图标按与指针的距离连续放大、邻位递减,并被推开让位——导航项不再是 hover 开关,而是一个随指针起伏的标量场;触屏与减动效下退回普通图标条。
- Tagline (EN): As the pointer travels along the dock, icons magnify continuously by their distance to it — nearest largest, neighbors decaying — and get pushed aside to make room; nav items become a scalar field rising under the pointer rather than hover switches, falling back to a plain icon bar on touch and under reduced motion.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| profile | enum: gaussian · cosine · triangular | gaussian |
| sigma | dimension · px | 80px |
| maxScale | number | 0.8 |
| spread | enum: push · overlap | push |
| axis | enum: bottom · side | bottom |
| settleMs | dimension · ms | 200ms |

## 适用场景 / When to use

- 应用启动器与工作台底栏:放大 + 悬停标签把「可点性」预告给指针,横向余量充足时最顺手 / App launchers and workbench docks: magnification plus hover labels announce clickability to the pointer, best when horizontal room is plentiful
- 创意工具与作品集站点的个性导航:连续的标量场是注意力有余量时「眼前一亮」的合法位置 / Signature navigation on creative tools and portfolio sites: a continuous scalar field is a legitimate wow moment when attention is to spare
- 桌面指针环境里的小尺寸图标条:图标小而目标不能小,放大让近旁目标连同命中区一起变大 / Small-icon bars in desktop pointer environments: icons stay small but targets do not — magnification grows the nearby target and its hit area together

## 何时不用 / When not to use

- 以触屏与键盘为主的环境:没有悬停就没有放大,图标条必须不靠放大也独立成立 / Touch- and keyboard-first environments: no hover means no magnification, so the icon bar must stand on its own without it
- 密集的多枚文字导航:邻位推开需要大量横向余量,文本链接放大还会破坏可读基线(23b §五对页头的裁决) / Dense many-item text navigation: pushing neighbors aside needs ample horizontal room and magnified text links break the reading baseline (23b §五 verdict on page headers)
- 把放大当作选中态:Dock 图标是动作入口,放大只是指针预告,不承载任何状态 / Treating magnification as a selected state: dock icons are action entries, magnification is only a pointer preview and carries no state
- prefers-reduced-motion 下照常放大:位移与缩放形变是前庭触发源(站内 magnetic-hover 的降级纪律) / Magnifying as usual under prefers-reduced-motion: displacement and scaling are vestibular triggers (the fallback discipline of magnetic-hover on this site)

## 来源 / Sources

- https://developer.apple.com/design/human-interface-guidelines/sliders
