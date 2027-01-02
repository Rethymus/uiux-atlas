# Pin Input / 定长序列输入

- 页面 / Page: /uiux-atlas/components/pin-input/
- English page: /uiux-atlas/en/components/pin-input/
- 本页 / This file: /uiux-atlas/components/pin-input/index.md
- DTCG tokens: /uiux-atlas/components/pin-input/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/pin-input.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 验证码输入 · OTP 输入 · 口令输入 · 短信验证码 · 逐格输入 · input-otp · PinInput · VerificationCode · Input.OTP
- 简介 / Tagline: 定长逐格输入:验证码/口令的序列直接操纵——逐位即时回填、满格自动跳格、粘贴四码分发(输入矩阵 序列×①×即时格),与 text-field 的变长自由文本一格之差。
- Tagline (EN): Fixed-length per-digit entry: direct manipulation for codes and passcodes — instant per-digit fill, auto-advance on complete digits, paste distributed across slots (input matrix, sequence × immediate cell), one axis away from text-field's variable-length free text.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| digits | enum: 4 · 6 · 8 | 6 |
| mask | enum: plain · asterisk | plain |
| size | dimension · px | 44px |
| gap | dimension · px | 8px |
| radius | dimension · px | 10px |

## 适用场景 / When to use

- 短信/邮箱验证码:登录与绑定的第二步,4 或 6 位,逐位键入自动跳格,填满即验——序列格的本命场景 / SMS/email verification codes: the second step of login and binding, 4 or 6 digits, per-digit typing auto-advances, verification fires on the last slot — the sequence cell's home scenario
- 双因素第二步(2FA):认证器 App 的 6 位动态码,时效窗口内完成键入,掩码档防肩窥 / The second factor (2FA): a 6-digit rotating code from an authenticator app, typed within the expiry window, mask tier against shoulder surfing
- 设备配对码/恢复码:8 位长码跨设备键入,粘贴分发把「跨屏抄码」从痛苦变一键 / Device pairing / recovery codes: an 8-digit long code typed across devices, paste distribution turning 'copy across screens' from pain into one paste

## 何时不用 / When not to use

- 主密码输入框:password 语义(整框掩码、显示切换钮、粘贴校验)与逐格序列不同构——硬套逐格会把密码切碎且暴露长度 / The primary password field: password semantics (whole-box masking, a show/hide toggle, paste validation) are not isomorphic with per-digit sequences — forcing slots onto a password shreds it and exposes its length
- 变长字段(手机号、卡号带空格分组):变长有序分组是格式化输入(masked field)的领地,不是定长序列格——长度不定时「满格即完成」的契约崩塌 / Variable-length fields (phone numbers, card numbers with space grouping): variable-length ordered grouping belongs to masked/formatting inputs, not the fixed-length sequence cell — with an open-ended length the 'full = done' contract collapses
- 需要逐步校验的复杂录入:逐位即时回填不承担业务校验——分段校验(如身份证分段)请走格式化输入 + 显式校验,不要借 OTP 的跳格语义 / Complex entry needing staged validation: instant per-digit fill carries no business validation — staged checks (like segmented ID numbers) belong to formatted inputs with explicit validation, not OTP's advance semantics

## 来源 / Sources

- https://ant.design/components/input-cn/
- https://chakra-ui.com/docs/components/pin-input
- https://ui.shadcn.com/docs/components/base/input-otp
