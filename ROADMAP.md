# 跃迁车队工作台 · 技术演进路线图

> 编制：2026-12-17 · 服务对象：甲醇组一号车（三年夺冠计划）· 原则：每个阶段都要直接回答"这能帮我们多拿几分、少犯哪些错"，不做与比赛无关的花活。

## 一、现状盘点（v2.2）

已上线：整车台账（12 子系统六阶段）、程序化 3D 车模（爆炸视图/双着色）、虚拟模拟（FSC_SIM 内核，与 Python 模型逐位一致，官方公式计分）、任务/问题/决策/日历/测试记录、导出合并、移动端适配、可访问性达标。
本轮新增：**线束与管线可视化**（电气/制动/燃油/冷却走线在 3D 模型上清晰可见）、**尺寸标注**、**OBJ 导出**（程序化模型可进 Blender/CAD）、**试驾模式**（参数联动的实时物理试跑雏形）。

## 二、借鉴地图（别人已经验证过的路）

### 1. 圈速/整车动力学（成熟度最高，直接可抄作业）

| 项目 | 语言 | 借什么 |
|---|---|---|
| [TUMFTM/laptime-simulation](https://github.com/TUMFTM/laptime-simulation) | Python | 准稳态圈速求解框架；TU Fast 车队实战校准方法论 |
| [TUMFTM/Open-Car-Dynamics](https://github.com/TUMFTM/Open-Car-Dynamics) | C++ | 多体动力学 + 轮胎模型（MF、pacejka）——V4 换专业轮胎模型的参考实现 |
| [juanmanzanero/fastest-lap](https://github.com/juanmanzanero/fastest-lap)（[文档](https://fastest-lap.readthedocs.io)） | C++/Python | 3/6 自由度模型切换思路；其博客的"极限工况动力学"讲解 |
| [diegolin156/Open-source-FSAE-Vehicle-Dynamics-Simulator](https://github.com/diegolin156/Open-source-FSAE-Vehicle-Dynamics-Simulator) | — | FSAE 专用整车动力学模拟器参考 |
| [PurdueElectricRacing/LapSim](https://github.com/PurdueElectricRacing/LapSim) | MATLAB | 电机/牵引力限制动力系建模（电动方向同学看） |
| [caltech-fsae/OpenLap](https://github.com/caltech-fsae/OpenLap) | Python | 模块化 OpenVEHICLE/OpenTRACK 分层（我们 lapsim 的升级路线已在 [lapsim README](https://github.com/seno0824/fsc-teamhub) 标注） |
| [FSAE 社区工具清单讨论](https://www.reddit.com/r/FSAE/comments/1kh2mmi/vehicle_dynamics_simulation_tools)、[自制准稳态圈速仿真博文](https://www.nived-sanjay.com/formula-sae/quasi-static-lap-simulation) | — | 选型与自学材料 |

**关键事实**：截至 2026-12，圈内成熟圈速仿真全部是桌面/脚本形态（fastest-lap 经核验无网页版）——浏览器内可交互的 FSC 物理内核（我们的 FSC_SIM + 试驾模式）是稀缺形态，值得继续深耕成队的差异化工具。

### 2. 浏览器 3D 物理引擎（V3.5 试跑场的选型依据）

| 引擎 | 形态 | 结论（社区 2025 共识） |
|---|---|---|
| [Rapier](https://dimforge.github.io/rapier.js)（@dimforge/rapier.js） | Rust→WASM | **新项目首选**：快、维护活跃、确定性、内置车辆射线悬浮支持 |
| [JoltPhysics.js](https://jrouwe.github.io/JoltPhysics.js)（含 Wheeled Vehicle 演示） | C++→WASM | 后起之秀，轮式车辆控制器演示可直接参考 |
| [cannon-es](https://github.com/pmndrs/cannon-es) | 纯 JS | 轻量无 WASM；[icurtis1/raycast-vehicle](https://github.com/icurtis1/raycast-vehicle) 是 three.js+RaycastVehicle 完整开源样例（含移动端操控） |
| ammo.js（Bullet） | WASM | 车辆手感最成熟，但已无人维护、体积大——**不建议新项目采用** |

辅助参考：[DrivePhysicsLab](https://discourse.threejs.org/t/drivephysicslab-open-source-vehicle-physics-sdk-for-three-js/98900)（three.js 车辆动力学 SDK）、[RV-Engine](https://discourse.threejs.org/t/rv-engine-upload-drive-your-favorite-car-model-on-the-web-and-generate-physics-code/73549)（传 GLTF 车模→生成物理代码）。

**选型结论**：V3.5 试跑场 = Three.js 渲染 + **Rapier**（或 Jolt）动态；先用 cannon-es 的 raycast-vehicle 样例快速打通，再迁移。

### 3. 真 CAD → 网页管线（V3 换真模型的那条路）

- [Onshape 原生支持 glTF/GLB 导出](https://cad.onshape.com/help/Content/File/exporting-files.htm)（含[官方 app-gltf-viewer 网页查看器样例](https://github.com/onshape-public/app-gltf-viewer)）；社区经验：大模型走 STEP → Blender → glTF 更稳（[Onshape 论坛](https://forum.onshape.com/discussion/10417/will-gltf-and-glb-format-be-supported)、[advantagescope 转换文档](https://docs.advantagescope.org/more-features/custom-assets/gltf-convert)）
- Fusion 360：[SimLab](https://www.simlab-soft.com/3d-plugins/Fusion360/GLTF_Exporter_For_Fusion-main.html)/[ProtoTech](https://prototechsolutions.com/blog/why-is-the-gltf-exporter-essential-for-enhancing-3d-workflow-in-fusion-360) glTF 导出插件，或 STL→Blender→glTF
- 加载端：three.js [GLTFLoader](https://threejsresources.com/guides/gltf-loader) + [DRACOLoader](https://threejs.org/docs/pages/DRACOLoader.html)（[Draco 压缩常省 90%+ 体积](https://codelabs.developers.google.com/codelabs/draco-3d)，再配 [Meshopt/KTX2](https://optimizeglb.com/blog/optimize-glb-for-three-js)）
- **结论**：真车 CAD（学校用 Fusion/Onshape 建模后）→ Draco 压缩 glTF → 网页加载，这条路全免费、全开源，V3 主线。

### 4. 电气与线束（"线路清晰可见"的专业来源）

- [KiCad](https://www.kicad.org)：开源 EDA 事实标准，原理图/PCB/3D 查看一体（FSAE 电气组标配，[社区推荐](https://www.vansairforce.net/threads/wire-harness-design-software.201505)）
- [diagrams.net (DrawIO)](https://www.diagrams.net)：轻量接线图（[HP Academy 的赛车线束画图工具横评](https://www.hpacademy.com/technical-articles/8-options-for-drawing-wiring-schematicsharnesses-in-motorsport-applications)中开源代表）
- 行业参照（商业，学思想不采购）：[RapidHarness](https://rapidharness.com)（自动出 BOM/裁线表/1:1 钉板图，已被 FSAE 车队采用）、[HarnessHive](https://harnesshive.com/blog/best-wiring-harness-design-software-startups)
- **结论**：原理图进 KiCad，台账里每个子系统"接口说明"字段与 3D 线束视图一一对应；当前 3D 走线是示意级，V3 接 KiCad 导出的连接表自动布线。

### 5. 遥测与数据闭环（V4 的方向）

- [Western-Formula-Racing/data-acquisition](https://github.com/Western-Formula-Racing/data-acquisition)：CAN 总线→实时监控全栈
- [rdimaio/formula-telemetry](https://github.com/rdimaio/formula-telemetry)：基站+数据库+可视化的完整架构参考
- [GKPr0/Formula-Student-Telemetry](https://github.com/GKPr0/Formula-Student-Telemetry)：CAN→WiFi 传输（[文档](https://gkpr0.github.io/Formula-Student-Telemetry/about.html)）
- 更多：[GitHub motorsport-data 主题](https://github.com/topics/motorsport-data)、[r/FSAE 开源遥测分析讨论](https://www.reddit.com/r/FSAE/comments/17v0sbl/open_source_data_analysis_software_for_telemetry)

## 三、分阶段路线（每阶段一次部署、一次回归测试）

### V2.2（已完成）→ V2.3 建模强化（本轮，已完成）
- 线束/管线可视化（电气·制动·燃油·冷却走线，"线路清晰可见"）、尺寸标注、OBJ 导出、试驾模式（参数联动实时物理）
- **V2.3 建模强化**：气动套件补齐（前翼双元素+端板、后翼+襟翼+端板、扩散器、链罩、踏板——对照真 FSC 车差距清单）；渲染升级（1m 工程地面网格、四轮接地阴影、深度雾分层、暗角聚焦）；一键导出 PNG（设计评审/报告直接用图）
- 几何 2613 面 / 12 子系统，单帧 7.7ms（2x dpr 桌面宽），渲染余量充足
- 意义：模型从"结构示意"走向"可评审的工程图"；V3 真 CAD 线型到位前，评审、招新宣传、报告插图全部够用

### V3 —— 真 CAD 模型上线（2027 赛季设计冻结前）
- 目标：程序化示意车模 → 队内真实 CAD 轻量化模型
- 路径：Fusion/Onshape 建 → STEP→Blender→glTF（Draco 压缩）→ three.js GLTFLoader 替换软渲染器
- 工作量：3~4 周（大头顶在模型轻量化，不在代码）
- 顺带：子系统台账卡片 ↔ glTF 节点树联动（点真零件开台账）
- 风险：真模型面数失控 → 预算：Draco 后 <2MB；超了就减面

### V3.5 —— 3D 物理试跑场（V3 后 4~6 周）
- 目标：整车 3D 姿态级试跑——悬架行程、俯仰侧倾、碰撞
- 选型：three.js + **Rapier**（raycast vehicle；Jolt 备选），先抄 [icurtis1/raycast-vehicle](https://github.com/icurtis1/raycast-vehicle) 骨架
- 输入：键盘/手柄/触屏虚拟摇杆；赛道：75m 直道/8字/避障锥筒图
- 数据：试跑圈速自动写入"测试记录"，与仿真预测并排对比
- 约束：届时单文件已撑不住，转 Vite 构建 + 分文件（见架构决策）

### V4 —— 数据闭环与云端协作（车队扩张后）
- 遥测：车端 CAN 日志（CSV/MF4）上传 → 曲线回放 vs 仿真对比（借鉴 [formula-telemetry](https://github.com/rdimaio/formula-telemetry) 架构，但降级为静态站 + 浏览器解析）
- 协作后端：CloudBase（登录鉴权 + 实时同步），替换"导出 JSON 发群里"
- 台账自动派生：BOM 汇总导出 Excel、质量预算红黄灯
- 轮胎模型：μ-κ 曲线替换常数附着（参考 [Open-Car-Dynamics](https://github.com/TUMFTM/Open-Car-Dynamics) 实现）

## 四、架构决策记录（为什么这么做）

| 决策 | 选择 | 理由与放弃项 |
|---|---|---|
| 部署形态 | GitHub Pages 静态 | 零成本、永久在线、git 即版本管理；放弃：云服务器（六人团队无运维精力） |
| 文件形态 | V3 起改 Vite 多文件构建 | 单文件 108KB 已近逻辑极限（试驾模式后逼近上限）；构建产物仍可静态托管 |
| 渲染 | V2 自研软渲染器 → V3 three.js | 软渲染器零依赖教学价值高，但真模型+物理必须上 three.js 生态 |
| 物理 | 自研 2D 内核（现在）→ Rapier 3D（V3.5） | 2D 内核与计分公式逐位对齐是核心资产；3D 引擎等真模型到位再上，避免空转 |
| 数据 | localStorage + JSON 合并（现在）→ CloudBase（V4） | 现在零后端零成本；六人以内合并流程够用 |
| 电气 | KiCad 为唯一真源 | 不自研电气工具；3D 线束从 KiCad 数据自动生成 |

## 五、与夺冠计划的挂钩

- 每年 12 月～次年 3 月（设计季）：3D 台账 + 尺寸/OBJ 导出支撑设计评审
- 4~6 月（制造季）：线束视图 + 接口字段 = 总装对线图；试驾模式调标定直觉
- 7~8 月（比赛季）：仿真预测 vs 实测圈速对比 = 明年设计依据（V4 数据闭环后自动化）
- 红线：任何阶段物理内核改动必须过 Python 基线 10/10 回归——公式来自 2026 规则原文（D5.8.2/D6.8.3/D7.8.1/D8.19.2/D8.21），这是全工具链的可信度地基
