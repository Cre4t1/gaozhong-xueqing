# 高中错题学情（Android）

一个面向**家长**的高中生学情追踪与错题管理 Android App。孩子平时正常在纸面做作业、考试，不占用手机时间；家长用手机拍下错题，系统自动定位考点、追踪薄弱知识点，并在周末或考前一键生成干净的 A4 重做卷打印出来给孩子纸面检验。

> **全九科内置（江苏 2026 新高考教材）**：内置数学、物理、化学、生物、语文、英语、历史、地理、思想政治全部 **9 科 · 49 册 · 457 个精细考点 · 915 套结构化解法**，按高一 / 高二 / 高三视野分级隔离，各学科错题/学情/待批改卷完全独立，同时保留自定义 JSON 知识包扩展能力。

---

## 核心特性

- **日光琉璃单主题 UI**：Android Material 3 Expressive × 液态玻璃风格，定制矢量 `∑` 启动图标与启动页，独立 GPU 合成背景层 + 分层轻量毛玻璃，支持 90Hz / 120Hz 高刷新率顺滑滚动。
- **全九科双视图离线知识图谱与结构化解法**：数学（苏教版 4 册 90 考点 / 179 解法）、物理（人教版 6 册 52 考点 / 104 解法）、化学（人教版 5 册 48 考点 / 96 解法）、生物（人教版 5 册 46 考点 / 92 解法）、语文（统编版 5 册 41 考点 / 82 解法）、英语（译林版 7 册 43 考点 / 86 解法）、历史（统编版 5 册 46 考点 / 92 解法）、地理（人教版 5 册 44 考点 / 90 解法）、思想政治（统编版 7 册 47 考点 / 94 解法）。每科均支持**逻辑脉络视图**与**教材章节视图**，每个考点配有“审题信号 + 分步招式”结构化解法，全部公式与方程式由本地打包的 **KaTeX** 离线渲染。
- **单次多模态大模型 API 拍错题**：全 App 仅依赖一个自填 Key 的 OpenAI 兼容多模态接口（设置页内置 **DeepSeek 视觉**、通义千问 `qwen-vl-plus`、Gemini、OpenAI 一键快捷预设），一次请求自动忽略黑笔/红蓝笔手写提取 LaTeX/纯文本题干、判定题型、严格映射本地知识点 ID 并生成核对用参考答案。
- **纯离线配图处理与兜底**：内置单题框选裁剪、离线自适应亮度**扫描漂白**（去阴影变纯白底）与**白色橡皮擦画笔**（遮盖黑笔草稿）；支持断网暂存草稿重试、标准答案手动覆盖及连拍下一题。
- **周练 / 月考 / 期中/期末智能穿插组卷**：无需家长懂数学，自动分散考点防扎堆、避开近期已打印题，按 `一、选择题 → 二、填空题 → 三、判断题 → 四、解答与计算题` 正式试卷顺序排版，并通过 Android 原生 `PrintManager` 导出高清矢量 PDF（默认附带最后一页**家长核对单**，标清 `AI参考` / `标准答案`）。
- **4 池活水错题柜 & 2 秒勾错批改**：抛弃按月/按周目录与关键词搜索，按流转进度分为 `待批卷 / 新拍 / 老大难 / 已消`。待批卷默认全对，拿着附页只需点出依然做错的题即可销账或送入老大难（14 天未批自动退回）。
- **完整 ZIP 备份 & 全九科扩展**：本地 IndexedDB 持久化，支持导出/导入含全部原图与漂白配图的 ZIP 备份包（并通过 Android 系统分享直发微信），以及导入其他学科 JSON 知识包。

---

## 安装与使用

1. 前往本仓库右侧 **[Releases](https://github.com/Cre4t1/gaozhong-xueqing/releases)** 下载最新版 `gaozhong-xueqing-debug.apk` 安装到 Android 手机（需允许「安装未知应用」）。
2. 首次打开可在「拍错题 → 模拟识别体验」快速走通全流程。
3. 真机拍题前，点击右上角 **设置**，填入你的 OpenAI 兼容多模态大模型 `Base URL`、`Model Name` 与 `API Key`（仅保存在本机），点击「测试连通性」即可使用。

---

## 本地开发与打包 APK

### 环境要求
- Node.js 20+（Windows PowerShell 若禁用 `.ps1`，请使用 `npm.cmd` / `npx.cmd`）
- Android Studio / Android SDK（`platform 37`、`build-tools 36.0.0`）
- JDK 21+（本机已使用 Android Studio 自带 JBR OpenJDK 25 构建，字节码目标锁定 JVM 21）

### 构建步骤

```bash
# 1. 安装依赖
npm install

# 2. 类型检查与构建前端静态资源（离线 KaTeX 全量打包进 dist/）
npm run typecheck
npm run build

# 3. 同步到 Android 工程
npx cap sync android

# 4. 配置 android/local.properties 后编译 Debug APK
#    sdk.dir=你的Android SDK路径
cd android
./gradlew assembleDebug
# 产物位置：android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 文档与原型

- [DEV_HANDOFF.md](./DEV_HANDOFF.md)：完整产品边界、反需求清单、SQLite/IndexedDB 结构、多模态 API 协议与开发路线说明。
- [prototype/math_tracker_prototype.html](./prototype/math_tracker_prototype.html)：早期可交互 HTML 高保真原型。
