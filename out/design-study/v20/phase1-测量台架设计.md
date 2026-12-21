# V20 阶段 1|测量台架设计(预实现文档)

> 状态:设计稿——实现待 hygiene 批入库后开工。标「⟲实验定夺」的参数由台架试运行数据裁决,不纸面拍板。

## 一、红线改判(如实记录)

目标原文候选:Linear 命令面板、iOS 弹簧面板、Material container transform、Vercel toast。
红线「白名单外不抓取」裁决:Linear(登录墙)与 iOS(原生设备)属封闭语料,不进测量集;**替代 = 开放的典范实现**:material-web 官方组件 demo(M3 container transform 的官方实现)、motion.dev playground(弹簧官方实现)、Radix 官方示例(primitive 动效)、Vercel 公开演示页(可达则留)。第一方 demo(站内 272)作为全确定性对照集。改判理由与替代清单随测量工件一并入库。

## 二、双轨捕获(几何轨 + 像素轨)

**几何轨(拟合用)**:虚拟时间步进(Emulation.setVirtualTimePolicy)+ 每 step 后 Runtime.evaluate 提取受测元素的几何面(getBoundingClientRect + getComputedStyle 的 opacity/transform/filter)→ 每帧一条几何记录。确定性:虚拟时间使 rAF 步进可控,双跑几何时间线必须逐条目一致。
**像素轨(判定用)**:同一虚拟时间步点上 Page.captureScreenshot → 帧序列 PNG;双跑逐帧哈希一致 = 帧序列判定基线(时间维的「双构建一致」)。
⟲实验定夺:虚拟时间步长(候选 8/12/16ms)、截图压缩率、几何字段集。

## 三、拟合模型(双模型对跑,残差小者胜)

- cubic-bezier:4 参(x1,y1,x2,y2;x∈[0,1] 约束),粗网格 + 坐标下降细化
- spring:4 参(stiffness/damping/mass/初速),闭包解析解或数值积分
- 每条刺激双模型各拟合,报告 RMSE 与最大偏差;⟲实验定夺:残差验收阈(候选:RMSE < 1px 或 <2% 位移幅值)
- 产出 measuredCurves 条目字段:`{model, params, rmse, maxDev, stimulus, captureArtifact}`——每个数值可溯源到捕获工件

## 四、刺激集(首跑 6 条)

1. material-web container transform 官方 demo(开放)
2. motion.dev spring playground(开放)
3. Radix dialog 进出场(开放,含 presence 语义)
4. 站内 blocking-loading 忙/解除周期(第一方全确定)
5. 站内 ai-streaming-response 落字周期(第一方)
6. 站内 theme-liquid-reveal 主题过渡(第一方,theme-fx 门禁已有窗口镜像)
⟲实验定夺:每刺激捕获窗口时长与触发配方(脚本化触发,禁止人手)。

## 五、可测性得分(种子终裁规则)

每候选三维各 0-5 分:可提取度(几何时间线干净度:数值是否平滑可拟合)× 可打断度(中途注入是否可脚本化且落合法态)× 可判度(帧判定基线是否可行)。
三个种子候选(可打断加载/共享元素搬家/流式落字)各跑一次试运行,总分排序取前三进阶段 3;得分与原始记录入库,排序不终裁只按数据。

## 六、交付工件清单(阶段 1 完成定义)

- `scripts/measure/` 台架实现(虚拟时间+双轨捕获+拟合器)
- `out/design-study/v20/measurements/` 每刺激:capture-session.json + frames/*.png + fitted.json
- 双跑一致性证明:每刺激两轮,几何时间线与帧哈希逐条目一致
- 拟合 vs 厂商声称值对照表(M3 五曲线逐一对拍,分歧如实标注)
- 可测性得分表(种子终裁依据)
- 字段设计定稿:实测曲线库 schema 字段由实测数据形态反推(不做纸面设计)
