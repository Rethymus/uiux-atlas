import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as m}from"./color.wuk2HjYX.js";import{D as b}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const p=[{en:"Accordion",zh:"手风琴",group:"containers"},{en:"Alert",zh:"警告",group:"composite"},{en:"Alert Dialog",zh:"警告对话框",group:"containers"},{en:"Breadcrumb",zh:"面包屑",group:"navigation"},{en:"Button",zh:"按钮",group:"forms",keys:"Enter / Space 激活"},{en:"Carousel",zh:"轮播",group:"containers"},{en:"Checkbox",zh:"复选框",group:"forms",keys:"Space 切换"},{en:"Combobox",zh:"组合框",group:"forms"},{en:"Dialog",zh:"对话框",group:"containers",keys:"Esc 关闭 · 模态困焦 · 关闭后焦点回触发者"},{en:"Disclosure",zh:"披露",group:"containers"},{en:"Feed",zh:"信息流",group:"containers"},{en:"Grid",zh:"网格",group:"composite"},{en:"Landmarks",zh:"地标",group:"navigation"},{en:"Link",zh:"链接",group:"navigation"},{en:"Listbox",zh:"列表框",group:"forms"},{en:"Menu / Menubar",zh:"菜单与菜单栏",group:"navigation"},{en:"Menu Button",zh:"菜单按钮",group:"navigation"},{en:"Meter",zh:"计量条",group:"composite"},{en:"Radio Group",zh:"单选组",group:"forms",keys:"方向键组内移动"},{en:"Slider",zh:"滑块",group:"forms",keys:"方向键 + Home/End"},{en:"Slider (Multi-Thumb)",zh:"多滑块",group:"forms"},{en:"Spinbutton",zh:"数值步进",group:"forms"},{en:"Switch",zh:"开关",group:"forms"},{en:"Table",zh:"表格",group:"composite"},{en:"Tabs",zh:"标签页",group:"navigation",keys:"Tab 进出 · 方向键选择"},{en:"Toolbar",zh:"工具栏",group:"composite"},{en:"Tooltip",zh:"工具提示",group:"containers"},{en:"Tree View",zh:"树视图",group:"composite"},{en:"Treegrid",zh:"树形网格",group:"composite"},{en:"Window Splitter",zh:"窗口分割条",group:"containers"}],f=`
.apg-field { position: absolute; inset: 0; }
.apg-chips {
  position: absolute;
  left: 12px;
  top: 48px;
  width: min(330px, 52%);
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-content: flex-start;
}
/* 未选中 chip 的底色是固定的近白色,文字色必须同样写死——原先继承站点主题色,深色主题下是浅字落在浅 chip 上(axe color-contrast,V25) */
.apg-chip {
  color: oklch(0.38 0.03 250);
  border: 1px solid oklch(0.55 0 0 / 0.4);
  border-radius: 999px;
  padding: 3px 10px;
  background: oklch(0.97 0.005 250);
  font-size: 11.5px;
  cursor: pointer;
}
.apg-chip[data-selected="true"] {
  background: oklch(0.55 0.13 250);
  border-color: oklch(0.45 0.12 250);
  color: #fff;
}
/* 卡片是普通预览面板:面随主题(surface/border),文字用 token——原先半透明白底继承了主题浅色字,深色主题下洗白 */
.apg-card {
  position: absolute;
  right: 12px;
  top: 48px;
  width: min(240px, 40%);
  max-height: calc(100% - 84px);
  overflow: auto;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  font-size: 12px;
  line-height: 1.6;
}
.apg-card h4 { margin: 0 0 2px; font-size: 14px; }
.apg-card .apg-zh { color: var(--text-dim); font-size: 11.5px; margin: 0 0 8px; }
.apg-sec { margin-top: 8px; }
.apg-sec b { font-size: 11px; color: var(--text-dim); display: block; }
.apg-sec p { margin: 2px 0 0; }
.apg-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 46%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
@media (max-width: 480px) {
  .apg-chips { width: calc(100% - 24px); }
  .apg-card { position: static; margin: 10px 12px; width: auto; }
}
`;function w({entryId:n,schema:c}){const o=m(n,c),[l,h]=s.useState(()=>o.get("group")),[g,d]=s.useState(()=>o.get("keyhint")),[i,u]=s.useState(4);s.useEffect(()=>o.subscribe(()=>{h(o.get("group")),d(o.get("keyhint"))}),[o]);const x=p.map((r,t)=>({p:r,i:t})).filter(({p:r})=>l==="all"||r.group===l),a=p[i];return e.jsx(b,{entryId:n,schema:c,children:e.jsxs("div",{className:"apg-field",children:[e.jsx("div",{className:"apg-chips",role:"group","aria-label":"APG 模式列表 Pattern list",children:x.map(({p:r,i:t})=>e.jsx("button",{type:"button",className:"apg-chip","data-selected":i===t,"aria-pressed":i===t,onClick:()=>u(t),children:r.en},r.en))}),e.jsxs("aside",{className:"apg-card","aria-live":"polite","aria-label":"所选组件演示 Selected pattern preview",children:[e.jsx("h4",{children:a.en}),e.jsxs("p",{className:"apg-zh",children:[a.zh," · ",p.length," 模式之一"]}),e.jsxs("div",{className:"apg-sec",children:[e.jsx("b",{children:"键盘交互 Keyboard"}),e.jsx("p",{children:g==="on"?a.keys??"详见 APG 模式页 See the APG pattern page":"(已隐藏 hidden)"})]}),e.jsxs("div",{className:"apg-sec",children:[e.jsx("b",{children:"roles"}),e.jsx("p",{children:"模式页规定的角色结构 · 见 APG"})]}),e.jsxs("div",{className:"apg-sec",children:[e.jsx("b",{children:"states & properties"}),e.jsx("p",{children:"模式页规定的状态与属性 · 见 APG"})]})]}),e.jsx("p",{className:"apg-hint",children:"三段规范(键盘交互 / roles / states & properties)是每个 APG 模式的固定结构(调研 07§34);键位提示仅收录已证实条目。 The three-section spec is every APG pattern's fixed structure (research 07 §34); key hints carry verified entries only."}),e.jsx("style",{children:f})]})})}export{w as default};
