# 澄净事务所 · 沉浸式清洁达人

一个面向个人解压游玩的沉浸式清洁护理微信小程序游戏，不包含好友、排行、联机或付费。作品采用原创品牌「澄净事务所 / PORE ATELIER」，以暖米白诊室、真实皮肤微距和编辑式排版，提供热敷、净肤、修护三阶段按摩式反馈。

## 在线试玩

- GitHub Pages：<https://raitoku.github.io/cleanjie-atelier/>
- 源码仓库：<https://github.com/RaiToKU/cleanjie-atelier>

> 本项目是虚构的解压护理玩法，不构成真实医疗或护肤建议。请勿将游戏中的清洁方式模仿到真实皮肤上。

## 已实现内容

- 三阶段护理：热敷软化 → 净肤清理 → 爽肤与修护
- 4 类微距场景：鼻翼、脸颊、额头、肩背
- 10 份递进预约、4 个自由护理场景、每日限定微距
- 7 种清洁工具：热毛巾、挤压器、微针、镊子、导出膜、爽肤棉、修护乳
- 多种角栓：黑头、白头、深层双层角栓、米粒粒、星屑角栓
- 导出膜片区揉开揭除、角栓图鉴、连击、评分与护理凭证
- 12 枚原创图鉴、8 个成就、4 类工具升级（每类 3 级）
- 3 套氛围主题、签到奖励、等级成长、完整本地存档
- 独立合成音效、细分触感反馈、新手引导、玩法说明和暂停重开
- 桌面端试玩外壳与微信小程序工程共用同一套 Canvas 2D 游戏引擎

## 本地试玩

```bash
npm install
npm run dev
```

打开终端显示的本地地址（默认 `http://localhost:5173`）。首页会展示桌面编辑式布局；窄屏自动切换为全屏 Canvas。调试时可加 `?fresh` 清空存档，或加 `?manual=1` 冻结自然帧推进。

## 微信小程序

1. 执行 `npm run sync:mp`，把共享引擎和微距素材同步到 `miniprogram/`。
2. 打开微信开发者工具，导入 `miniprogram` 目录。
3. 演示工程使用 `touristappid`；正式上传前替换成自己的小程序 AppID。
4. 基础库建议不低于 `2.9.0`（Canvas 2D）；项目默认设置为 `3.6.5`。

小程序端已接入：

- `canvas type="2d"` 与 DPR 物理分辨率适配
- Canvas 图片加载与本地 `/assets/` 素材
- `wx.getStorageSync / setStorageSync` 离线存档
- `touchstart / touchmove / touchend / touchcancel` 触点映射
- `wx.vibrateShort` 触感反馈
- `wx.createWebAudioContext` 合成音效；低版本不可用时自动静默降级
- 安全区、小屏重排、隐藏暂停与恢复渲染

## 验证命令

```bash
npm run build
npm run test:mp
npm run test:e2e
```

- `test:mp` 同步小程序资源，并在 Node 中用微信运行时桩和 Canvas 2D 桩验证入口、触摸、存档、首局教学、热敷、隐藏恢复和卸载。
- `test:e2e` 使用 Playwright 实际打开 Vite 页面，覆盖桌面端首局三阶段、每日微距、自由护理中的镊子/导出膜/深层角栓、护肤间、图鉴、手账设置、重置确认，以及 390×844 移动端完整首局与 375×667 小屏重排。
- 测试截图与 JSON 报告生成在 `output/e2e/`。

## 目录结构

```text
assets/                   原始微距素材
public/assets/            网页构建素材
shared/                   网页与小程序共用的数据和 Canvas 引擎
src/                      桌面试玩外壳
miniprogram/              可直接导入微信开发者工具的小程序工程
scripts/                  同步与冒烟/E2E 验证脚本
output/e2e/               验证截图与报告
```

## 备注

当前版本以离线单机和个人本地存档为目标。正式上线可按需补充真实登录、云存档与隐私协议；这些功能不属于当前个人解压版范围。
