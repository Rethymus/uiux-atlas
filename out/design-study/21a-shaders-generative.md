# 21a · 着色器与生成式视觉(调研报告)

- 调研日期:2026-11-28
- 服务对象:「着色器与生成式视觉」家族扩编(候选 16 条,§2–§17;生成式姊妹配方 §19;签名巧思 §20;未证实清单 §21)
- 核验方式:本报告所有外部来源均在本次会话中实际打开核验(fox_fetch 直取、curl+Node 文本抽取、GitHub REST API、Wikimedia REST API)。WebGL/GLSL 代码分两类标注:**[S] 原文可溯源数值**(Book of Shaders 仓库源码、IQ 文章代码、组件集源码)、**[R] 本站工程配方**(基于已核验语法综合调配,数值为建议初值)。查不到的一律标「未证实」。
- 会话环境限制(如实声明):①内置 WebSearch 配额耗尽、web-reader MCP 周配额耗尽,改用 fox-maid 免费搜索(仅 bing 引擎可用)与直取;②Wikipedia 主站触发 429,改走 Wikimedia REST API(成功);③Tyler Hobbs《Flow Fields》一文原站域名已易主(https://www.tylerhobbs.com/ 现重定向至无关电商站,Wayback API 亦无快照),该文**未能核验,不作为来源**;④Codrops 站内搜索后半段开始 403,个别候选文章只做到标题级核验(如实标注);⑤Shadertoy 未直接打开,其 uniform 约定经由 Book of Shaders ch03 转引。

---

## §1 站内「已有 / 缺失」对照

### 1.1 现状盘点(命令与输出)
- 清单来源:`uiux-atlas/scripts/verify-entries.mjs`(354 行,全条目权威清单,本会话只读)。
- 实际目录计数(本会话执行 `ls` 逐分类统计):styles 20 / materials 28 / motion 33 / color 20 / type 17 / layout 16 / components 37 / icons 12 / dataviz 12 / principles 19,**共 214 条**。
- 着色器/生成式检索:EXPECTED 清单(`verify-entries.mjs:66-150`)与实际目录中**无任何** shader / WebGL / WebGPU / generative 条目——范围确认「命中为 0」。

### 1.2 相邻条目(已逐个读 schema.json)
| 站内条目 | 路线 | 与本批的关系 |
|---|---|---|
| `styles/holographic-chrome` | CSS/JS:conic 采样光谱 + 镜面高光倍率 + 衍射条纹;两族 holo/chrome | 是「风格」层;本批虹彩/液态金属是「GPU 材质」层,必须写明区别(§8) |
| `materials/iridescent-glass` | CSS:同一 conic 双实例(锐利环+模糊光)+ @property 角度旋转 + 渗光;自述「面板材质,非背景渐变」 | CSS 版靠 conic 近似;本批 GLSL 版按薄膜干涉物理算色(§8) |
| `materials/grain-gradient` | SVG feTurbulence baseFrequency 0.65 / numOctaves 3 / contrast 170% / 层 opacity 0.16 | 是静态噪点贴图;本批 fbm 是逐像素连续噪声场(§3) |
| `materials/aurora-gradient` | CSS 多光斑 radial + blur 42px + saturate 1.15 + 慢漂 | 是「模糊光斑」近似;本批域扭曲/噪声渐变是真正的连续场(§4) |
| 其他相邻 | `chromatic-edge`、`blend-modes`、`filter-functions`、`cyberpunk`、`spatial-ui`、`watermark`、`kinetic-typography` | 提供 fallback/可访问性语法的站内先例 |

### 1.3 缺失清单(本批候选覆盖)
全屏四边形 shader 底座(含降级规范)、fbm 噪波、域扭曲、置换位移、液态金属、物理虹彩、有序抖动、半调、ASCII 渲染、点阵/LED、光束、粒子球池、丝带、星空、超速隧道、流场、Truchet、噪声网格、Canvas 2D 粒子——**全部缺失**;Canvas 2D 一侧站内亦无通用粒子系统条目。

---

## §2 技术底座:零依赖 WebGL fragment shader(候选 #1 的完整配方)

### 2.1 概念
着色器是「对屏幕上每个像素同时执行的函数」:输入像素位置,输出颜色,由 GPU 并行执行——Book of Shaders ch01 的定义,并给出动机数字(2880×1800 retina@60fps ≈ 3.11 亿次/秒计算,CPU 串行不可行,GPU 并行可行)。UI 用法是「全屏四边形 + fragment shader」:一个铺满画布的两个三角形,顶点着色器直接透传位置,所有视觉都在 fragment 里算。

### 2.2 关键语法与约定 [S]
- **uniform 传参**(BoS ch03,全文核验):`uniform vec2 u_resolution; uniform vec2 u_mouse; uniform float u_time;`,命名约定 u_ 前缀;「uniforms 是 CPU 与 GPU 之间的小桥,对全部线程同值只读」。Shadertoy 同义名 `iResolution / iMouse / iTime`(ch03 转引)。gl_FragCoord 是 varying(逐像素不同),`st = gl_FragCoord.xy/u_resolution.xy` 归一化到 0–1。
- **全屏四边形**(BoS ch04 three.js 示例原文):`new THREE.PlaneBufferGeometry(2, 2)` + 顶点着色器 `gl_Position = vec4(position, 1.0)`。零依赖写法等价 [R]:两个三角形的 6 个顶点 `[-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]`,`drawArrays(gl.TRIANGLES, 0, 6)`。
- **颜色 varying 插值**(MDN「Using shaders to apply color in WebGL」,全文核验):attribute 进 vertex、varying 出 fragment,fragment 内自动插值。
- **内置函数**(BoS ch03 原文清单):`sin cos tan pow exp log sqrt abs sign floor ceil fract mod min max clamp`——GPU 硬件加速。

### 2.3 零依赖样板 [R](语法全部已核验)
```glsl
// vertex(GLSL ES)
attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
// fragment:u_time/u_resolution/u_mouse 命名沿用 BoS ch03
#ifdef GL_ES
precision mediump float;   // BoS 全书惯例
#endif
uniform vec2 u_resolution; uniform float u_time; uniform vec2 u_mouse;
void main(){ vec2 st = gl_FragCoord.xy/u_resolution.xy;
  gl_FragColor = vec4(st.x, st.y, 0.5 + 0.5*sin(u_time), 1.0); }
```
```js
const gl = canvas.getContext('webgl');            // null 检查:MDN 教程原文
if (!gl) { /* Canvas 2D 回退,见 §2.5 */ }
```

### 2.4 性能与降级 [S]
- MDN《WebGL best practices》(全文核验):①避免生产代码中的阻塞调用——`getError/getParameter/getShader*` 都会触发 flush+GPU 进程往返;②**缩小 backbuffer**:`canvas.width/height` 调小而 `style.width/height` 不变,是最简单的质量-速度权衡;③draw call 批处理(1000 个精灵合成一次 `drawArrays`);④始终把 vertex attrib 0 开成数组(桌面 GL 兼容);⑤用 `texStorage` 而非 `texImage*` 建 WebGL2 纹理。
- **context lost**(MDN best practices + MDN `webglcontextlost_event` 页,Baseline 2015-07):监听 `webglcontextlost` / `webglcontextrestored`,GPU 内存不足等都会触发;MDN 示范用 `WEBGL_lose_context` 扩展模拟。降级策略 [R]:丢失时静帧展示最后一帧 + 尝试重建,两次失败换 Canvas 2D 路径。
- **OffscreenCanvas**(web.dev《OffscreenCanvas—speed up your canvas operations with a web worker》,全文核验):`transferControlToOffscreen()` 把主画布搬到 worker,Canvas API 不依赖 DOM——Canvas 2D 粒子系统的重负载路径可用。
- **reduced-motion 静帧**(MDN `prefers-reduced-motion`,Baseline Widely available、2020-01 起跨浏览器):"scaling or panning large objects can be vestibular motion triggers"。着色器侧 [R]:`matchMedia('(prefers-reduced-motion: reduce)')` 命中时用固定 `u_time`(如 0.35 相位)渲染一帧后停 RAF,与站内 `iridescent-glass` 的「reduce 静止 90deg」同构。
- **WebGPU 对照**(Chrome《WebGPU overview》en 版 .md.txt 全文核验):首发 Chrome 113(2023-07);Firefox 141(Windows)与 Safari 26 跟进;官方称相同图形的 JS 工作量显著减少、ML 推理提速 3 倍以上。《From WebGL to WebGPU》核验要点:WebGPU 无全局状态(pipeline 封装)、异步错误模型、**compute shader 仅 WebGPU 有**(WGSL)、错误消息带调用栈;**WebGL 每页 canvas 上限 Chrome/Safari 16 个、Firefox 200,WebGPU 无此限**——一条站内可引用的硬数字。MDN WebGPU API 页标注「Limited availability / 非 Baseline」+ 仅安全上下文。toji.dev best practices 索引核验(error handling / compute w/ vertex data / render bundles / device loss 各篇)。结论:底座用 WebGL 1/2(全基线),WebGPU 作为 compute 变体的渐进增强。

### 2.5 降级金字塔 [R](全候选通用)
```
WebGL2 → WebGL1(删 #version/整数纹理语法)→ Canvas 2D(参数同名的 JS 实现)
→ prefers-reduced-motion / 无 JS:静态渐变帧(把 t=0.35 的一帧烘成 CSS 渐变或 PNG)
```
Canvas 2D 回退必须消费同一套 CSS 变量参数(如 `--fx-speed`),保证参数快照在两条管线里语义一致(站内 schema.params 的 cssVar 约定)。

---

## §3 候选 #2:渐变噪波 fbm(shader 版 grain/aurora)

**概念**:用连续值噪声叠加(fbm)代替 CSS 的「模糊光斑近似」,得到任意分辨率无损、可动画、可控频谱的有机渐变场。站内 `grain-gradient` 是离线噪点贴图,`aurora-gradient` 是模糊光斑;本条是两者的 GPU 化母体。

**核心公式 [S]**(BoS ch13 / 仓库 `13/2d-fbm.frag`,全文打印核验):
- 值噪声:`random(st)=fract(sin(dot(st.xy, vec2(12.9898,78.233)))*43758.5453123)`(该 hash 同时出自 Morgan McGuire `shadertoy.com/view/4dS3Wd`,源码注释原文);四角随机值按 `u=f*f*(3.0-2.0*f)` 混合;
- fbm:`for(i<OCTAVES){ value += amplitude*noise(st); st *= 2.0; amplitude *= 0.5; }`,OCTAVES 6(2d-fbm.frag)或 5(clouds.frag)。

**IQ 权威扩展 [S]**(iquilezles.org/articles/fbm/,全文核验):严谨版是 Hurst 指数——`G=exp2(-H)` 即增益,`f *= 2.0` 为倍频;H∈(0,1),H=1/2 是普通布朗运动(G≈0.707),大多数人硬编码的 G=0.5 对应 H=1;倍频可微失调(2.01/1.99)避免波峰重叠产生假周期。变体:turbulence(`value += amplitude*abs(snoise)` 生锐谷)、ridge(谷翻成脊再平方锐化)——BoS ch13 原文与 iq morenoise 文章核验。

**实现配方 [R]**:5 octave G=0.5、旋转矩阵去轴偏(clouds.frag 原文:`mat2 rot = mat2(cos(0.5),sin(0.5),-sin(0.5),cos(0.5)); st = rot*st*2.0 + shift;`)→ 输出 `f` 映射到双色 oklch 渐变(oklch 站内已有条目支撑)。**数值域**:octaves 2–6(>6 移动端掉帧)、频率 2.0–4.0、振幅 0.5;上色用 IQ cosine palette(§19.4)或站内 oklch。

**真实用例(已核验)**:BoS ch13 是教学经典(repo 7,089★,2015-03 创建,GitHub API);组件集真实在用:React Bits `FaultyTerminal`(WebGL2,fbm×6 处)、`Silk`(noise 系)、`MoltenMetal`(noise 系)——以上源码 import/常数均已逐一读取核验。Codrops Efecto 文章作者自述「The Book of Shaders taught me the fundamentals」(原文)。

**可参数化建议**:octaves(number 1–6)、speed(dimension s)、scale(number 1–8)、hue-a/hue-b(color)、grain(与站内 grain-gradient 联动的后处理开关)。**零依赖可玩性:高**(纯 fragment,~60 行,交互改 uniform 即可玩)。

---

## §4 候选 #3:域扭曲 Domain Warping

**概念**:把「空间坐标」本身拿去被噪声扭曲后再采样的技法——IQ 原话:「warping 就是把 f(p) 换成 f(g(p)),g(p)=p+h(p)」;BoS ch13:「用 fbm 去扭曲 fbm 的空间,像《盗梦空间》的梦中梦」。视觉上是流动的「大理石纹/云/丝绸液体」,是 2025–26 创意前端最高频的氛围底纹。

**核心公式 [S]**(iquilezles.org/articles/warp/,全文核验):
```glsl
vec2 q = vec2( fbm(p + vec2(0.0,0.0)), fbm(p + vec2(5.2,1.3)) );
vec2 r = vec2( fbm(p + 4.0*q + vec2(1.7,9.2)), fbm(p + 4.0*q + vec2(8.3,2.8)) );
float f = fbm( p + 4.0*r );
```
(偏移量 (5.2,1.3)/(1.7,9.2)/(8.3,2.8) 与倍率 4.0 为 IQ 原文数值;单层 warp 即 `fbm(p+4.0*q)`。)

**上色配方 [S]**(BoS 仓库 `13/clouds.frag` 全文):`q.x=fbm(st+0.00*u_time); r.x=fbm(st+1.0*q+vec2(1.7,9.2)+0.15*u_time); f=fbm(st+r);` 后按 `clamp((f*f)*4.0,0.,1.)` 等三段 mix 上色——**时间项只加在 r 层(0.15/0.126 倍率),q 层静止**,这是云「缓慢翻涌而不乱飘」的关键数值。

**真实用例(已核验)**:IQ 文章给出 Shadertoy 源码链接 `4s23zzM`(2012,作者原引);BoS ch13 指出该技法「fiendishly difficult to master」并引 Perlin & Neyret《flow noise》。前端落地:Codrops 2026-09-08《Building an Infinite Liquid Glass Grid with Three.js, WebGPU, and TSL》(标题级核验,正文未读)自述「custom shaders + video refraction」。

**可参数化建议**:warpDepth(单层/双层,number 0–2)、warpStrength(替代 4.0,number 1–8)、speed(替代 0.15)、palette(IQ cosine 四参数,§19.4)。**零依赖可玩性:高**(在 fbm 之上 +8 行)。

---

## §5 候选 #4:置换位移 Displacement Map

**概念**:用一张「位移贴图」的颜色通道决定像素偏移量,让图片/文字/玻璃发生折射式扭曲——图像 hover 失真与「液态玻璃」的公共母题。Codrops 定义原文:"A displacement map is an image whose color information is used to distort the content of another element"。

**三条已核验的实现路线**:
1. **SVG 滤镜(零依赖,最 UI 友好)**:Codrops《SVG Filter Effects: Conforming Text to Surface Texture with feDisplacementMap》(2019-02-12,全文核验)——`feTurbulence` 造图 + `feDisplacementMap` 位移,作用在**真实可选中、可访问的文本**上;与站内 `filter-functions`/`grain-gradient` 的 SVG 路线同族。
2. **着色器位移 [R]**:WebGL 里 `uv + (texture2D(uMap,uv).xy-0.5)*strength`。参数域参考(来自本站调研 17§1.2 当时的一手核验;本会话仅复核仓库元数据):rdev/liquid-glass-react(**6,811★**,MIT,created 2025-06-10,GitHub API 本会话核验)props `displacementScale` 默认 70、`aberrationIntensity` 2;README 原文声明 Safari/Firefox 位移不可见——CSS/SVG 路线兼容性短板的官方自述。
3. **网格位移(组件级)**:React Bits `GridDistortion.jsx`(16.1KB,raw 源码核验:WebGL2 `#version 300 es` + 23 个 uniform)——图片按网格位移的 hover 效果,零依赖。

**可参数化建议**:strength(number 0–120)、map(enum:噪声/径向/图片)、aberration(number 0–10)。**零依赖可玩性:高**(SVG 路线纯声明式;GLSL 路线中等)。

---

## §6 候选 #5:液态金属 Liquid Metal(SDF + smin)

**概念**:银白硬反射 + 无常形边界的「水银/铬浆」质感。GPU 路线的正确姿势不是渐变,而是**签名距离场**:若干圆/胶囊的 SDF 用 smooth-minimum 融成有机体,再按法线做高光。

**核心公式 [S]**(iquilezles.org/articles/smin/,全文核验):quadratic smin
```glsl
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.0)/k;
  return min(a,b) - h*h*k*(1.0/4.0); }   // k 先乘 4 归一化(IQ 原文)
```
IQ 给出 8 种变体(exponential/root/sigmoid/quad/cubic/quartic/circular/circular-geometrical)并强调「k 归一化让各变体的融合区尺寸一致」。形状公式取 iq《2D distance functions》(全文核验):`sdCircle(p,r)=length(p)-r`;`sdRoundedBox`、`sdSegment`、`sdHexagon`、`sdStar`、`sdPie`、`sdArc`、`sdVesica`、`sdMoon` 均给出精确实现,公开 Shadertoy playlist `MXdSRf`。法线:iq morenoise / BoS ch17 路线的有限差分 `normalize(vec2(f(x+e)-f(x-e), f(y+e)-f(y-e)))` [R]。

**着色 [R]**:法线点光方向 → 高光 `pow(max(dot(n,l),0.),32.)`;反射率用站内 `holographic-chrome` chrome 族参数(50% 深色地平线)作 CPU 侧对照。

**真实用例(已核验)**:React Bits `MoltenMetal.jsx`(19.9KB,WebGL2 + noise,**零依赖**)与 `Ferrofluid.jsx`(31.3KB,WebGL2 + noise + uCell/uCellSize/uDamping/uDt 网格物理)——源码 import 级核验,证明「液态金属在 52.8k★ 组件集里就是零依赖 WebGL2 做的」。

**可参数化建议**:blobCount(1–8)、blend k(0.05–0.6)、metalness(0–1)、hueShift。**零依赖可玩性:高**(拖拽控制其中一个 SDF 圆心即成玩具)。

---

## §7 候选 #6:虹彩薄膜 Shader 版(与站内 CSS 版的区别声明)

**概念**:薄膜干涉——半透明薄膜的前后表面反射互相干涉,特定波长增强/抵消,颜色随视角与厚度变化。**与站内条目的区别**:`styles/holographic-chrome` 是「风格层」的 CSS conic 光谱近似(站内原文:两族 holo/chrome);`materials/iridescent-glass` 是「CSS conic 双实例 + @property 旋转」的**几何近似**;本条是按物理参数算色的 **GPU 材质层**——厚度/折射率直接进入色相,这是 CSS 版做不到的。

**核心公式与数值 [S]**(glTF 扩展 `KHR_materials_iridescence` README,GitHub raw 全文核验):"A thin-film of a semi-transparent layer results in inter-reflections and due to thin-film interference, certain wavelengths get absorbed or amplified. Iridescence can be seen on soap bubbles, oil films, or on the wings of many insects." 参数:`iridescenceIor` 默认 **1.3**;`iridescenceThicknessMinimum/Maximum` 默认 **100.0 / 400.0 纳米**;厚度合成式原文 `thickness = mix(iridescenceThicknessMinimum, iridescenceThicknessMaximum, iridescenceThicknessTexture.g)`;「thickness 定义色相变化,由波长构造性/破坏性干涉造成」。

**实现配方 [R]**:fragment 里 `thickness = mix(100.,400.,fbm(uv*2.));`,相位 `d = 4π·n·thickness·cosθ / λ`,对 RGB 三波长分别取 `0.5+0.5*cos(d)` 得到虹彩色(与 IQ cosine palette 同构,IQ palettes 文章核验);再乘 Fresnel(视角)权重。预览入口:three.js/Babylon 均已官方支持该扩展(Chrome WebGPU overview 列库支持,本会话核验)。

**真实用例(已核验)**:glTF 样例值 `"iridescenceIor": 1.3, "iridescenceThicknessMaximum": 400.0`(README 原文)。

**可参数化建议**:ior(1.0–1.5,默认 1.3)、thicknessMin/Max(50–600nm)、thicknessNoise(fbm 频率)、fresnel 强度。**零依赖可玩性:中高**(公式固定,交互改厚度滑杆即可玩)。

---

## §8 候选 #7:有序抖动 + 半调网点(一族两法)

**概念**:低色深时代的视觉复兴。半调(halftone):报纸用「变径圆点」欺骗眼睛看到连续灰阶(Codrops Efecto 原文:"Their solution was halftones: tiny dots of varying sizes",1869 年报纸起源);有序抖动:用平铺阈值图决定像素取色,Wikipedia 定义原文:"uses a pre-set threshold map tiled across an image"。

**核心公式 [S]**:
- **Bayer 矩阵**(Wikipedia《Ordered dithering》全文,Wikimedia REST API 核验):递归定义(Kronecker 积),2×2 = ¼·[0 2; 3 1] → 归一化 [0.0 0.5; 0.75 0.25];位运算变体 `M(i,j)=bit_reverse(bit_interleave(xor(i,j),i))/n²`(引 Joel Yliluoma);算法原文:「对每像素加上对应位置的阈值偏移,超阈值即量化变色」;出处论文:Bryce Bayer,"An optimum method for two-level rendition of continuous-tone pictures",IEEE ICC 1973-06-11。
- **误差扩散(对照族)**(Codrops《Efecto》全文核验):Floyd–Steinberg 1976 权重 **7/16、3/16、5/16、1/16**;Atkinson(1984,初代 Mac)只分发 **6/8**(75%)误差产生高对比「crunchy」质感;Jarvis-Judice-Ninke 12 邻域 3 行。
- **亮度感知**:luminance = `0.299r + 0.587g + 0.114b`(Efecto 原文,人眼对绿>红>蓝)。
- **半调网点 [R]**:格点距 `d`,`dotRadius = d*0.7*(1-lum)`,`sdCircle` 阈值上色——公式由已核验的 iq `sdCircle` 与 luminance 组合。

**GPU 化 [R]**:阈值矩阵用 `mod(gl_FragCoord.xy, n)` 索引 const 数组(4×4 直接硬编码 16 个数),免贴图;误差扩散本质串行、GPU 不友好(有序抖动才是 GPU 原生路线——React Bits 的选择印证)。

**真实用例(已核验)**:React Bits `Dither.jsx`(23.3KB,源码 `bayer` ×10 处命中,零依赖 WebGL2);React Bits 背景组件清单另有 `Balatro`(像素扑克风,列表级);Codrops 2026-01-04《Efecto: Building Real-Time ASCII and Dithering Effects with WebGL Shaders》全文核验(31 调色板、Game Boy 1989 四色、像素块 1–10、bloom 模拟 CRT)。

**可参数化建议**:mode(enum: bayer2/bayer4/bayer8/halftone)、pixelSize(1–10,Efecto 同款)、palette(enum: mono/gb4/synthwave…)、gain(number 0.5–2)。**零依赖可玩性:高**(上传图片 + 拖滑杆的经典玩具)。

---

## §9 候选 #8:ASCII 渲染

**概念**:屏幕切成字符网格,每格按亮度选一个字符——「GPU 上没有字体,一切都是数学」(Efecto 原文)。2026 年 Codrops 连出两篇(下方用例),是当前创意前端最热的复古-未来混血质感。

**核心配方 [S]**(Codrops Efecto,全文核验):
- 程序化 5×7 字形:`if (grid.x==2.0 && (grid.y==2.0||grid.y==4.0)) return 1.0;`(冒号);星号用 center/vert/horiz/diag 布尔组合;
- 每格流程:采样格心颜色 → `brightness=dot(cellColor.rgb, vec3(0.299,0.587,0.114))` → 按亮度查字符表(暗→密:@,#,8;亮→疏:.,:,space);
- 8 种风格:standard / dense / minimal / blocks / braille / technical / matrix / hatching;
- CRT 后处理(同篇原文):扫描线;屏幕弯曲 `vec2 c=uv*2.-1.; float dist=dot(c,c); c*=1.0+curvature*dist; uv=c*0.5+0.5;`;色差;暗角;bloom。

**字形图集路线 [S]**(组件源码级核验):React Bits `ASCIIText.jsx`(20KB,`getContext('2d')`×3 + charset 数组——Canvas 2D 预渲染字形再上 GPU)与 `GradientASCII.jsx`(31KB,WebGL2 + getContext('2d'));Codrops《Beyond the Luminance Ramp: A Shape-Aware ASCII Renderer in Three.js》(2026-09-04,作者 Edoardo Lunardi;目录页原文:「The Codrops mark…printed in ASCII on the GPU, where every character cell searches 95 glyphs for its own」——**95 个可打印 ASCII 字符**这个数字即出自此处)。

**可参数化建议**:cellSize(6–24px)、charset(enum 8 风格)、glyphAtlas(纹理 vs 程序化)、inversion(bool)。**零依赖可玩性:高**;a11y 提示:纯装饰层 aria-hidden,正文可读性不受影响(站内先例同规则)。

---

## §10 候选 #9:点阵 / LED 矩阵

**概念**:把内容(点阵字、图片亮度、噪声)离散到圆点网格上,做出「LED 大屏 / 点阵钟 / 机械指示灯」质感。与半调的区别:半调点径随亮度连续变化,LED 点是**离散网格上的等径点 + 亮度调制 + 点间黑栅**。

**实现配方 [S→R]**:React Bits `DotField.jsx`(WebGL2,uCell/uRadius/uPixel/uFocus/uniform 组——源码核验)与 `DotGrid.jsx`(22KB,WebGL2,34 uniform,鼠标交互点亮)证明组件集的标准做法:网格 `cell=floor(uv*N)`、格内点距 `length(fract(uv*N)-0.5)`,与 `sdCircle` 同构;亮度驱动 `radius*clamp(lum,0,1)`。MagicUI `dot-pattern.tsx`(4.5KB,SVG 实现)与 `flickering-grid.tsx`(5.5KB)提供轻量 SVG 路线(文件清单级核验)。

**真实用例(已核验)**:上述组件集;MagicUI registry 另有 `glyph-matrix.tsx`(4.5KB,字符点阵)与 `dotted-map.tsx`。

**可参数化建议**:cell(格数 20–120)、dotRatio(点占格比 0.4–0.95)、gapStyle(圆/方/LED 圆角)、glow(number 0–1)、interactive(鼠标增亮)。**零依赖可玩性:高**。

---

## §11 候选 #10:光束 / 聚光(Beams)

**概念**:斜向流动的光线束扫过深色 hero——三种已核验的成熟路线:
1. **SVG 线束**(零依赖):Aceternity `BackgroundBeams`(页面全文打开核验):React.memo + motion/react,源码为**硬编码 40 条三次贝塞尔 SVG path**(原文首条:`"M-380 -189C-380 -189 -312 216 152 343C616 470 684 875 684 875"`,每条递增 7px)叠加渐变 stroke 动画;分发方式 `npx shadcn@latest add @aceternity/background-beams`(页面原文)。
2. **CSS 光柱**(零依赖):MagicUI `light-rays.tsx`(全文核验):motion div,`rotate: -28 + Math.random()*56` 度、`width: 160+Math.random()*160`、swing 0.8–2.6、blur 参数化——纯 CSS 光束。
3. **GPU 光束** [R]:React Bits Backgrounds 清单含 `Beams`、`GradientBlinds`、`SideRays`(清单级核验;其中 Hyperspeed 已确认依赖 three.js,本族组件建议按清单定位、实现细节引用已读组件)。

**可参数化建议**:count(4–40)、angle(±30°)、speed(0.2–2)、hue、width(80–320px)。**零依赖可玩性:高**(SVG/CSS 路线无需任何 GPU 知识;GLSL 路线中等)。

---

## §12 候选 #11:粒子球池(Ballpit)

**概念**:一池带简单刚体物理的球在容器里翻滚,可抓取、抛掷、点击爆开——「可玩」属性最强的候选,也是零依赖 WebGL2 的最佳教学样板(物理在 JS,渲染在 GPU)。

**实现配方 [S]**(React Bits `Ballpit.jsx` 42.8KB 全文级核验,零依赖):
- 渲染:`canvas.getContext('webgl2')`(#version 300 es);顶点布局 `layout(location=0..3) in vec2 aCorner / vec4 aSphere / vec4 aColor / vec4 aShade`,球体用**公告板 + flat varying 传中心/半径/颜色**;单次 `drawArrays`;
- 物理(JS 侧):count `clamp(1,4000)`、gravity 0.5、friction 0.9975、wallBounce 0.95、bounce 0.85、depth 2;状态平铺 Float32Array(px/py/pz/vx/vy/vz/rad…),STRIDE 12;
- 材质:MATERIALS 五档 satin/matte/gloss/frosted/metal(roughness/metalness/coat/coatRoughness/scatter/frost);
- 交互:followCursor、grab 抓取、clickEffect 'burst'、光 flash。

**Canvas 2D 对照 [S]**:MagicUI `Particles.tsx`(全文核验)是零依赖 Canvas 2D 粒子范本:`getContext("2d")`,quantity 100、staticity 50、ease 50、size 0.4,Circle 状态对象(x/y/translateX/translateY/size/alpha/targetAlpha/dx/dy/**magnetism**),hexToRgb、dpr 处理、resize 防抖——鼠标「磁吸/排斥」模式可直接移植到球池 2D 回退。

**真实用例(已核验)**:react-bits 52,834★(GitHub API)是目前最大开源动效组件库(仓库自述"largest open-source library of animated…components")。

**可参数化建议**:count(50–2000)、gravity(0–1)、bounce(0.5–1)、size(min–max)、grab(bool)、burst 强度。**零依赖可玩性:高**(本身就是玩具;reduced-motion 下改为静态摆放一帧)。

---

## §13 候选 #12:丝绸 / 丝带(Silk)

**概念**:垂坠绸缎的光泽流动——fbm 域扭曲 + 各向异性高光的组合,因「布料折痕」而区别于普通波浪。

**实现配方 [S]**(React Bits `Silk.jsx` 19.9KB,源码核验,零依赖 WebGL):uniform 全组 `uTime / uColor / uSheen / uSheenColor / uSpeed / uWave / uFold / uFoldColor / uGlow / uNoiseIntensity / uRipple / uDrag / uShift / uView / uStep / uBloom / uLightMode / uPresence / uDepth / uRotation / uScale / uFade`——这套参数名本身就是一份「丝绸质感参数化清单」:fold 管折痕、sheen 管缎面高光、noiseIntensity 管纤维噪声。

**核心公式 [R]**:fbm(§3)沿 y 方向拉伸采样(各向异性:`noise(vec2(p.x*2.0, p.y*0.5))`)+ 正弦褶皱 `p.y += 0.1*sin(p.x*4.0 + t)` + 高光按褶皱梯度——构件全部为已核验语法(BoS noise + iq warp)。

**真实用例(已核验)**:React Bits Backgrounds 清单另有 `Threads`、`GradientWaves`、`SlicedWaves`(同族,清单级)。Vue 侧:vue-bits(4,677★,2025-07 创建,GitHub API)提供同款移植(仓库级核验)。

**可参数化建议**:speed、wave(0.5–2)、fold(0–1)、sheen(0–1)、noiseIntensity、hue。**零依赖可玩性:高**。

---

## §14 候选 #13:星空 / 星系(Starfield)

**概念**:景深星点 + 流星/闪烁,是 hero 与空态的经典暗场。GPU 正解是「点 sprites + 深度分层」,不是贴图平铺。

**实现配方 [S→R]**:React Bits `Galaxy.jsx`(20.6KB,WebGL2,uniform 组 `uDensity / uDepth / uFlareGain / uGloss / uHueShift / uAutoCenterRepulsion / uMode`——源码核验):星点密度、景深、闪耀增益、色相偏移都是独立旋钮。零依赖配方 [R]:JS 生成 N=2000 星点(位置+大小+亮度+闪烁相位)写入单个 buffer,`gl.POINTS` 一次 drawArrays;闪烁 `alpha = a*(0.6+0.4*sin(t*speed+phase))`;流星 = 少量长尾粒子按帧拖尾;站点可用 `prefers-reduced-motion` 静帧在 phase=0。

**真实用例(已核验)**:React Bits 清单另有 `AeroShards`(86KB,canvas 2d + noise,碎片星屑路线)与 `PixelSnow`;Aceternity 组件目录含 `Glowing Stars` / `Shooting Stars` / `Meteors`(页面清单级核验);MagicUI `meteors.tsx`(CSS 动画路线,文件级核验)。

**可参数化建议**:density(500–5000)、depth(1–5 层)、twinkleSpeed、flare、meteorInterval。**零依赖可玩性:高**。

---

## §15 候选 #14:超速隧道(Hyperspeed)

**概念**:「曲速/霓虹隧道」——极坐标下的透视网格与光条向观察者飞驰,工业感与速度感的极致。组件集的事实标准实现依赖 three.js,这恰好是「零依赖移植」的最佳示范位。

**实现配方**:
- **组件级事实 [S]**:React Bits `Hyperspeed.jsx`(38KB,`import * as THREE from 'three'`——源码核验,**非零依赖**)。这直接支撑候选定位:站内条目应给出零依赖版本。
- **零依赖配方 [R]**(构件全部已核验):极坐标 `vec2 pol = vec2(length(uv-0.5), atan(uv.y,uv.x))`;径向速度线 `float rays = fract(pol.y*8.0/6.283185 - t*speed);`,亮度 `pow(1.0-rays, 3.0)`;透视网格 `fract(pol.x*k - t*speed)` 做「环 × 辐条」;星点拖尾 = §14 星星 + 沿径向拉伸(`uv -= normalize(uv-0.5)*speed`);色相按半径用 cosine palette(§19.4)。动画只动 uniform t,合成器零成本——全部语法有 BoS(матrices/patterns 章节)与 iq(atan/length 属内置函数清单)背书。

**真实用例(已核验)**:React Bits 清单另有 `CRTWarp`(CRT 弯曲变体,与 Efecto 的 curvature 公式同族);Codrops 2026-07-15《The Architecture Behind Trionn: Coordinating GSAP, Three.js, Lenis and Web Audio》(搜索结果级核验)——高质感站点把 Three.js 与滚动编排组合的行业现状。

**可参数化建议**:speed(0.5–3)、ringDensity(4–24)、spokeDensity、hueShift、warp(0–1 加中心的推拉)。**零依赖可玩性:高**;前庭安全:属大位移动效,reduced-motion 必须静帧。

---

## §16 候选 #15:流场 Flow Field(+ Canvas 2D 粒子系统)

**概念**:数千粒子沿一个连续向量场(角度 = 噪声×2π)漂移,画出有机长尾——生成式艺术的「第一课」形态,也是 Canvas 2D 粒子系统的旗舰用例。

**核心公式 [R]**(构件已核验):`angle = noise(p*scale) * 2π`(BoS ch11「旋转空间」技法的直接推广——原文:`pos = rotate2d(noise(pos))*pos`,wood 纹理示例);粒子步进 `p += 0.5*vec2(cos(angle),sin(angle))`,拖尾用「不清屏、低 alpha 盖层」实现。Tyler Hobbs《Flow Fields》一文**未能核验**(原站域名易主,Wayback 无快照),其思想仅作背景,不入来源。
- **Canvas 2D 配方 [S]**:以 MagicUI `Particles.tsx` 为状态管理范本(§12 已详);重负载路径用 web.dev《OffscreenCanvas》:`transferControlToOffscreen()` + worker,原文明确「OffscreenCanvas 不依赖 DOM,可在 worker 用 Canvas API」。
- **GPU 对照 [S]**:Codrops《Particles, Progress and Perseverance: A Journey into WebGPU Fluids》(2025-01-29,全文核验)记录了 SPH 流体在 WebGPU compute 上的完整路径(作者 Hector Arellano;原文点名 Atomics / Indirect Dispatch / Storage Buffers / Compute Shaders / 3D Textures 为 WebGL 时代做不到、WebGPU 补齐的能力)——流场的 GPU 进阶版用 compute shader,降级回 WebGL 贴图 pingpong(BoS simulation 章节有 pingpong/conway/reaction diffusion 目录,已核验)。

**真实用例(已核验)**:MagicUI Particles(23,621★ 组件库的粒子组件);Chrome GPU Compute 官方教程(`developer.chrome.com/docs/capabilities/web-apis/gpu-compute`,GPUBufferUsage MAP_WRITE/MAP_READ 等 API 细节全文核验)。

**可参数化建议**:particleCount(500–8000)、fieldScale(1–8)、driftSpeed、trailAlpha(0.02–0.2)、palette、pointerDeflect(鼠标扰动场)。**零依赖可玩性:高**(Canvas 2D 版 80 行内;WebGL 版中)。

---

## §17 候选 #16:Truchet 铺贴 + 噪声网格

**概念**:非旋转对称的方块按随机朝向铺满平面,四分之一圆弧在方块间连成迷宫般的曲线网络——「信息可视化与图形设计中的 Truchet tiles」(Wikipedia 定义原文)。

**核心公式 [S]**(Wikipedia《Truchet tiling》全文,Wikimedia REST API 核验):1704 年 Sébastien Truchet《Mémoire sur les combinaisons》首次描述;1987 年 Cyril Stanley Smith 在 Leonardo 期刊推广(DOI 10.2307/1578535);**对角三角变体 4 朝向、四分之一圆变体 2 朝向**;Browne 2008《Truchet curves and surfaces》(Computers & Graphics,DOI 10.1016/j.cag.2007.10.001)。BoS 目录**无** Truchet 专章(已核验目录)——教材空白位,站内条目有独特价值。
- **Shader 配方 [R]**:`id = floor(uv*N); f = fract(uv*N);` 翻转条件 `if(hash(id)>0.5) f.x = 1.0-f.x;`(水平镜像即两种朝向);弧线 = 距角点 sdCircle 阈值线:`abs(length(f)-0.5)<w`;hash 用 BoS random(12.9898,78.233)。**噪声网格联动**:`hash(id)` 换成 `fbm(id*scale)`(§3)即得「噪声驱动的 Truchet / 波浪网格」——React Bits `GridMotion`(rAF DOM 网格)与 MagicUI `animated-grid-pattern.tsx`(SVG+motion)是 DOM/SVG 侧的对照实现(源码/文件级核验)。
- 动画化 [R]:翻转相位 `step(fract(t*0.2+hash(id)),0.5)` 做周期重掷,即社区流行的「Truchet flow」;此形态的具体 Shadertoy 实例本次未核验,标「未证实」。

**真实用例(已核验)**:Wikipedia 两条学术出处(1704 memoir;Smith 1987);React Bits/MagicUI 网格组件(对照)。

**可参数化建议**:cell(4–40)、tileVariant(triangle4/quartercircle2)、lineWidth(0.02–0.15)、noiseDrive(fbm 频率 0–3)、animate(重掷周期 s)。**零依赖可玩性:高**(纯 fragment 或纯 Canvas 2D)。

---

## §18 站内归置与批产顺序建议(综合)

1. **先落 #1 底座**(components,subgroup `other`):它是其余条目 Demo 的公共设施,且天然承载「性能与降级」规范(backbuffer 缩小 / context lost / reduced-motion / Canvas 2D 回退)——避免每个 shader 条目重复写 fallback。
2. **材质轴**:#2 fbm → #3 域扭曲 → #5 液态金属 → #6 虹彩 → #7 抖动+半调 → #9 点阵(全部归 materials,与 aurora/grain/chromatic-edge 形成完整谱系)。
3. **动效轴**:#10 光束 → #11 球池 → #12 丝绸 → #13 星空 → #14 隧道(全部归 motion)。
4. **风格轴**:#8 ASCII(与 cyberpunk/CRT 语境互链)、#4 置换位移(materials,同时给 SVG 零依赖路线)。
5. **生成式轴**:#15 流场(motion)、#16 Truchet(materials)。每条 schema 的 origin 都有 [S] 锚点(BoS 仓库行号级源码 / IQ 文章 / Wikipedia API / 组件源码),符合 verify-entries.mjs 的 sources ≥1 与双语校验要求(本会话只读核验该脚本的检查逻辑:`verify-entries.mjs:270-275`)。

---

## §19 生成式姊妹配方(附:可直接进 demo 的四件套)

### 19.1 IQ cosine palette(所有候选的上色旋钮)[S]
`color(t) = a + b*cos(2π(c*t+d))`(iquilezles.org/articles/palettes 全文核验;「GPU 上算 cos 远快于任何近似」原文)。IQ 给出的 6 组示例参数(原文表):(0.5,0.5,0.5)/(0.5,0.5,0.5)/(1,1,1)/(0.00,0.33,0.67) 等;「要精确周期闭合就让 c 取半整数,要 C1 连续就让 c 取整数」。

### 19.2 Worley/Voronoi 细胞(候选 #2/#16 的姊妹)[S]
BoS ch12 全文核验:距离场 min(`m_dist=min(m_dist,distance(st,point))`)→ 3×3 邻域平铺(「每像素只需检查 9 个位置」);IQ 精度技巧转引(在 cell 空间而非 domain 空间生成随机点,「可给整个星球做 voronoi」);Gustavson 2011 的 2×2 优化与 2012 IQ 精确边界、2014 voro-noise。配方:`for(y=-1;y<=1;y++) for(x=-1;x<=1;x++){ vec2 point=random2(i_st+neighbor); dist=length(neighbor+point-f_st); }`。

### 19.3 Conway / 反应扩散 [S]
BoS 目录 simulation 章(pingpong / Conway / ripples / water color / reaction diffusion)已核验存在——是流场之外的生成式扩编备选,本批不展开。

### 19.4 简易连通检查 [R]
本报告所有 GLSL 片段使用的函数(sin/fract/mod/clamp/mix/length/atan)均在 BoS ch03 的内置函数清单内;hash 常数 12.9898/78.233/43758.5453123 与 2D fbm 循环体逐字符对照过 `13/2d-fbm.frag`。

---

## §20 十个签名巧思(扩编条目的「眼前一亮」位)

1. **参数同源降级**:WebGL / Canvas 2D / 静态渐变三条管线消费同一组 CSS 变量(`--fx-*`),参数快照一键三态切换——把站内 fallback 惯例升级成「跨管线同语义」。
2. **静帧即海报**:reduced-motion 时不是黑屏,而是固定相位(如 t=0.35)烘出的那一帧——域扭曲静帧本身就像一幅色块画(与 iridescent-glass 的 90deg 静止同构,但帧内容更丰富)。
3. **Bayer 矩阵免贴图**:4×4 阈值硬编码 16 个 const 数,`mod(gl_FragCoord.xy,4.)` 索引,零纹理开销(公式出处 §8 的位运算变体可现场演示「2 行生成 8×8」)。
4. **字符搜索 95 格**:ASCII 渲染把「95 个可打印字符 × 5×7 字形」预烧进 Canvas 2D 亮度图集一次上传(Codrops 95-glyph 表述 + React Bits ASCIIText 的 2d 预渲染实测),换字符集 = 换一张小纹理。
5. **球池的单 drawArrays 排序**:物理在 JS 的 Float32Array(STRIDE 12)平铺完成,渲染零实例化扩展——React Bits Ballpit 已证明 4000 球可行(count 上限 4000 原文),demo 里给「物理步数」滑杆。
6. **双层 warp 的时间差**:q 层静止、r 层加 0.15·t(clouds.frag 原文数值)——云「翻涌而不乱飘」的秘方,demo 让用户拆开两层看区别。
7. **cosine palette 四旋钮**:a/b/c/d 四个滑杆实时改全部色感(IQ 原文保证周期闭合的 c 取值规则),一条滑杆链打通 fbm/隧道/丝带三个条目。
8. **薄膜厚度 = 噪声场**:虹彩条目把 glTF 的 thickness(mix 100–400nm)接到 fbm 上,「擦一块会流动的肥皂膜」——参数域有官方规范背书(§7)。
9. **WebGL canvas 上限演示页**:底座条目内嵌一个「一次开 17 块 WebGL canvas vs 17 块 WebGPU」对照开关(Chrome 官方数字:Chrome/Safari 16 上限、Firefox 200、WebGPU 无限),把兼容性知识点变成可玩装置。
10. **零依赖 Hyperspeed 移植对照**:隧道条目给出「React Bits three.js 版 ↔ 本站 60 行零依赖版」并排切换,直观展示「去掉库要付出什么、得到什么」——呼应站长「不依赖三方库」的站纲。

---

## §21 未证实与未能核验清单(如实)

| 项 | 状态 |
|---|---|
| Tyler Hobbs《Flow Fields》 | 未证实:原站域名已易主(重定向至 ATV 商店),Wayback API 无快照;仅作思想背景,不入 sources |
| Shadertoy 单页 | 未直接打开;uniform 约定(iResolution/iMouse/iTime)经 BoS ch03 转引;「Truchet flow」Shadertoy 实例未核验 |
| Codrops《Beyond the Luminance Ramp》正文 | 标题/日期/作者/「95 glyphs」表述经目录页核验;正文未读(站内搜索 403 前仅开到目录) |
| React Bits `Beams` / `GradientBlinds` / `Threads` 等 | 清单级核验(目录在 GitHub contents API 返回中),实现未读 |
| Aceternity Shooting Stars / Vortex / Cloud Shader 等 | 组件名清单级核验(组件页目录),实现未读;BackgroundBeams 源码段已读 |
| Osmo 付费 vault 单个组件 | 未核验(仅首页定位) |
| react-bits 许可证 | GitHub API 返回 `NOASSERTION`,非标准 OSI 许可,站内引用时建议注明出处并核对仓库 LICENSE |
| Codrops「Infinite WebGL Gallery」demo 链接 | 搜索结果出现 codrops.com/Tutorials/... 域名变体,未核验其与 tympanus 站的关系 |
| 获奖站点:仅 Lusion(Awwwards SOTY 2023,profile 页核验:Site Of The Year (01)、SOTD (14)、Developer Award (14))与 bruno-simon.com(Three.js 自述)达到打开级;Awwwards 2024/2025 SOTY 完整名单页未成功解析(页面为 JS 壳 + 提名列表) |

---

## 附:本会话核验来源清单(去重)

**书与文章**:thebookofshaders.com /01 /03 /04 /11 /12 /13 与首页目录;raw.githubusercontent.com/patriciogonzalezvivo/thebookofshaders/master/13/2d-fbm.frag、13/clouds.frag、11/2d-vnoise.frag、11/2d-snoise.frag、13/notes.md;iquilezles.org/articles/{warp,fbm,smin,distfunctions2d,palettes,morenoise};developer.mozilla.org(WebGL 入门 / WebGL best practices / Using shaders to apply color / prefers-reduced-motion / webglcontextlost / WebGPU API);developer.chrome.com WebGPU overview(en + zh)与 from-webgl-to-webgpu(.md.txt)、gpu-compute;toji.dev/webgpu-best-practices;web.dev/articles/offscreen-canvas;registry 原路径 404 后改经 raw.githubusercontent.com/KhronosGroup/glTF/main/extensions/2.0/Khronos/KHR_materials_iridescence/README.md;Wikimedia REST API(Ordered_dithering、Truchet_tiling 全文);tympanus.net/codrops(tutorials 目录、Efecto 全文、WebGPU fluids 全文、feDisplacementMap 全文)。
**组件集(GitHub API + raw 源码)**:DavidHDev/react-bits(52,834★;Ballpit/Dither/Silk/Hyperspeed/ASCIIText/MoltenMetal/Ferrofluid/Galaxy/DotField/DotGrid/GridDistortion/FaultyTerminal/Particles/GradientASCII/AeroShards/GridMotion 源码读取)、magicuidesign/magicui(23,621★,MIT;particles/light-rays/animated-grid-pattern/meteors 源码读取 + registry 80 组件清单)、DavidHDev/vue-bits(4,677★)、ui.aceternity.com(background-beams 页 + 源码段)、osmo.supply(首页)。
**获奖/站点**:awwwards.com/lusion(SOTY 2023)、bruno-simon.com;awwwards.com/websites/sites-of-the-year-2024(仅提名列表)。
