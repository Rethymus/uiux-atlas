import type { CuratedRelation } from "../relations";

/** V14 前沿交互条目关系:登录角色、指针向导与既有输入/动效/键盘条目互链。 */
export const partV14: Record<string, CuratedRelation[]> = {
  "components/login-form-mascot": [
    {
      slug: "components/input",
      kind: "requires",
      why: {
        zh: "登录角色的前提是原生输入语义:label、textbox、错误描述与焦点顺序必须先成立,角色只是读取这些状态的装饰层。",
        en: "A login character presupposes native input semantics: labels, textbox roles, error descriptions and focus order must work before the character can read those states as decoration.",
      },
      evidence: "原生元素已经内置了 APG textbox 模式",
    },
    {
      slug: "motion/shake-decay",
      kind: "pairs-with",
      why: {
        zh: "错误反馈需要文字与非动效承载,抖动只能强化;登录角色的摇头与 shake-decay 是同一条纪律的不同宿主。",
        en: "Error feedback needs text and a non-motion carrier; shake only reinforces it. The character's head shake and shake-decay apply the same rule in different hosts.",
      },
      evidence: "错误必须同时有",
    },
  ],
  "motion/pointer-guide-expression": [
    {
      slug: "motion/magnetic-hover",
      kind: "contrasts",
      why: {
        zh: "磁吸让按钮本体向指针位移,指针向导让独立装饰层跟随指针;两者都需 rAF settle 后停帧,但只有前者会改变命中元素的位置。",
        en: "Magnetic hover moves the button toward the pointer; the pointer guide moves an independent decorative layer. Both stop rAF after settle, but only the former moves a hit target.",
      },
      evidence: "逐帧直写 translate,循环在归位后自动停",
    },
    {
      slug: "motion/demo-clock",
      kind: "pairs-with",
      why: {
        zh: "指针向导的点击表情需要确定性时间轴,才能重复录制与逐帧比对;demo-clock 的 f(seed, step) 纪律可直接复用。",
        en: "Pointer-guide expressions need a deterministic timeline for repeatable recording and frame comparison; demo-clock's f(seed, step) discipline applies directly.",
      },
      evidence: "场景状态是 f(seed, step) 的纯函数",
    },
  ],
  "principles/keyboard-navigation": [
    {
      slug: "components/login-form-mascot",
      kind: "pairs-with",
      why: {
        zh: "键盘导航是登录角色的验收底座:角色不得进入 Tab 顺序,也不得替代焦点环、表单标签或状态文字。",
        en: "Keyboard navigation is the acceptance base for a login character: it must stay out of the Tab order and never replace focus rings, labels or status text.",
      },
      evidence: "键盘 Tab 顺序",
    },
    {
      slug: "motion/pointer-guide-expression",
      kind: "contrasts",
      why: {
        zh: "指针向导只服务精细指针,键盘用户必须完全不依赖它;对照阅读能验证向导没有成为唯一反馈通道。",
        en: "The pointer guide serves fine pointers only; keyboard users must never depend on it. Reading them together verifies the guide is not the sole feedback channel.",
      },
      evidence: "键盘用户完全不依赖向导",
    },
  ],
};
