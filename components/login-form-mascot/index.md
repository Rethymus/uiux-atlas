# Animated Character Login / 登录页角色动画

- 页面 / Page: /uiux-atlas/components/login-form-mascot/
- English page: /uiux-atlas/en/components/login-form-mascot/
- 本页 / This file: /uiux-atlas/components/login-form-mascot/index.md
- DTCG tokens: /uiux-atlas/components/login-form-mascot/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/login-form-mascot.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Web 标准 / Web Standard
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: Animated Character Login Page · Mascot Login · 登录页吉祥物 · 几何角色登录 · Character Login
- 简介 / Tagline: 登录表单旁的几何角色读取焦点、输入与提交状态，用注视、姿态和一次短反应提升品牌记忆；所有语义仍由表单与状态文字承担。
- Tagline (EN): A geometric companion beside a login form reads focus, input and submit states, using gaze, pose and one short reaction to build brand memory while the form and status text carry all meaning.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| reaction | enum: gaze · wave · bounce | gaze |
| intensity | number | 60 |
| duration | dimension · ms | 240ms |
| autoDemo | enum: off · on | off |
| palette | enum: paper · neon · mono | paper |

## 适用场景 / When to use

- 品牌官网、创作者产品与教育平台的登录/注册页 / Login or signup pages for brand sites, creator products and learning platforms
- 需要减轻表单焦虑、又不想加入无意义装饰的场景 / Moments that need lower form anxiety without meaningless decoration

## 何时不用 / When not to use

- 金融、医疗与企业后台等高风险表单:角色不得暗示安全或替代错误反馈 / High-risk finance, medical and enterprise forms: the character must never imply safety or replace error feedback
- 没有空间容纳独立角色区域的窄屏表单 / Narrow forms with no room for a separate character region
- 用户要求完全静止或 forced-colors 的环境 / Environments where the user requests stillness or forced colors

## 来源 / Sources

- https://developer.apple.com/design/human-interface-guidelines/motion
- https://developer.apple.com/design/human-interface-guidelines/text-fields
- https://developer.apple.com/design/human-interface-guidelines/accessibility
- https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html
