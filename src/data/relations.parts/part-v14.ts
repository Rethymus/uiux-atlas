import { expandCurated, type CuratedRelation } from "../relations-compact";

/** V14 前沿交互条目关系:登录角色、指针向导与既有输入/动效/键盘条目互链。 */
/* 元组字段序:target\tkind\twhyZh\twhyEn\tevidence(无 evidence 的段留空;展开与形态见 ../relations-compact.ts) */
export const P_COMPONENTS_LOGIN_FORM_MASCOT_1 = "components/input\trequires\t登录角色的前提是原生输入语义:label、textbox、错误描述与焦点顺序必须先成立,角色只是读取这些状态的装饰层。\tA login character presupposes native input semantics: labels, textbox roles, error descriptions and focus order must work before the character can read those states as decoration.\t原生元素已经内置了 APG textbox 模式";
export const P_COMPONENTS_LOGIN_FORM_MASCOT_2 = "motion/shake-decay\tpairs-with\t错误反馈需要文字与非动效承载,抖动只能强化;登录角色的摇头与 shake-decay 是同一条纪律的不同宿主。\tError feedback needs text and a non-motion carrier; shake only reinforces it. The character's head shake and shake-decay apply the same rule in different hosts.\t错误必须同时有";
export const P_MOTION_POINTER_GUIDE_EXPRESSION_1 = "motion/magnetic-hover\tcontrasts\t磁吸让按钮本体向指针位移,指针向导让独立装饰层跟随指针;两者都需 rAF settle 后停帧,但只有前者会改变命中元素的位置。\tMagnetic hover moves the button toward the pointer; the pointer guide moves an independent decorative layer. Both stop rAF after settle, but only the former moves a hit target.\t逐帧直写 translate,循环在归位后自动停";
export const P_MOTION_POINTER_GUIDE_EXPRESSION_2 = "motion/demo-clock\tpairs-with\t指针向导的点击表情需要确定性时间轴,才能重复录制与逐帧比对;demo-clock 的 f(seed, step) 纪律可直接复用。\tPointer-guide expressions need a deterministic timeline for repeatable recording and frame comparison; demo-clock's f(seed, step) discipline applies directly.\t场景状态是 f(seed, step) 的纯函数";
export const P_PRINCIPLES_KEYBOARD_NAVIGATION_1 = "components/login-form-mascot\tpairs-with\t键盘导航是登录角色的验收底座:角色不得进入 Tab 顺序,也不得替代焦点环、表单标签或状态文字。\tKeyboard navigation is the acceptance base for a login character: it must stay out of the Tab order and never replace focus rings, labels or status text.\t键盘 Tab 顺序";
export const P_PRINCIPLES_KEYBOARD_NAVIGATION_2 = "motion/pointer-guide-expression\tcontrasts\t指针向导只服务精细指针,键盘用户必须完全不依赖它;对照阅读能验证向导没有成为唯一反馈通道。\tThe pointer guide serves fine pointers only; keyboard users must never depend on it. Reading them together verifies the guide is not the sole feedback channel.\t键盘用户完全不依赖向导";
export const partV14: Record<string, CuratedRelation[]> = expandCurated({
  "components/login-form-mascot": [P_COMPONENTS_LOGIN_FORM_MASCOT_1, P_COMPONENTS_LOGIN_FORM_MASCOT_2],
  "motion/pointer-guide-expression": [P_MOTION_POINTER_GUIDE_EXPRESSION_1, P_MOTION_POINTER_GUIDE_EXPRESSION_2],
  "principles/keyboard-navigation": [P_PRINCIPLES_KEYBOARD_NAVIGATION_1, P_PRINCIPLES_KEYBOARD_NAVIGATION_2],
});
