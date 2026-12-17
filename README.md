# Oulai · 济州偶来小路 & 汉拿山手绘徒步地图

> Interactive 5-language watercolor map & privacy-first GPS walking journal for **Jeju Olle Trail (27 courses, ~437 km)** and **Hallasan National Park (7 trails, H1–H7)**.

**在线体验 / Live Demo:** https://oulai.com

---

## 核心特性 · Features

- **五语手绘水彩地图**：内置济州偶来小路 27 条正式路线（含牛岛、加波岛、楸子岛及第 3、15 号线 A/B 分支，共 29 段）与汉拿山 7 条步道（H1–H7）两张交互手绘底图，支持双指缩放、拖拽与高倍放大超分清晰化。
- **5 种语言与智能分流**：完整支持 简体中文 / English / 한국어 / 日本語 / Bahasa Melayu；首次访问根路径 `/` 时按 Cookie > 浏览器语言 > 边缘地区自动分流（搜索引擎爬虫自动豁免）。
- **单次按需 GPS 打卡（隐私优先）**：
  - 点击「定位打卡」时单次调用 `getCurrentPosition`，核验写入后立即停止，**不持续后台追踪、不上传或保存原始经纬度与移动轨迹**；
  - 有效半径：起点与终点 **1000 m**、途中参考地标 **1500 m**，定位误差须 **≤ 500 m**（室内高精度超时自动降级网络定位）；
  - **完成度规则**：未打卡 **0%**；起点 / 终点 / 途中任一点打卡 **50%**；起点和终点均打卡 **100%**（顺走、反走均可）；
  - **交汇冲突处理与范围外引导**：起终点重合交汇处弹出选择卡片，优先标注「推荐（50% → 100%）」，支持单点直打或连走两段多选批量写入；跨图层自动识别偶来 ↔ 汉拿山；范围外按济州岛内（最近打卡点 + 导航）与岛外分级引导。
- **进度&指南（线路完成度与指南）**：一屏总览已完成（100%）/ 进行中（50%）/ 未开始（0%）统计，每条路线卡片直接展示完成百分比与起/中/终打卡状态。
- **离线 PWA & 安装到桌面**：Service Worker 自动预缓存核心地图与资源，支持添加到手机/电脑桌面，离岛或林间断网照常浏览与本地打卡；构建时同步生成单文件离线版 `preview/Oulai.html`。
- **双部署架构**：既支持 **Cloudflare Workers + Static Assets + D1** 零运维全球边缘上线，也兼容 **Node.js 24 + SQLite** 本地自托管。
- **静态 SEO 与多语内容系统**：一次 `npm run build` 自动生成 5 语交互首页、攻略页、单路线页、公告与文章页（共 220+ 静态页）以及 `sitemap.xml`、`robots.txt`、`llms.txt`。

---

## 快速开始 · Local Development

环境要求：**Node.js 24+**

```bash
# 安装依赖
npm ci

# 启动前端热更新开发服务器 (http://localhost:5179/)
npm run dev

# 构建生产包（生成 dist/ 静态与 SEO 页 + preview/Oulai.html 单文件离线版）
npm run build

# 启动本地 Node + SQLite 完整账号版服务 (http://localhost:4179/)
npm start
```

> 本地账号版默认使用当前系统用户目录下的 `.oulai` 存 SQLite 数据，可通过环境变量 `OULAI_DATA`、`HOST`、`PORT`、`OULAI_HTTPS=1` 自定义。

---

## 部署到 Cloudflare Workers + D1 · Deploy to Cloudflare

项目内置官方 [`cf` CLI](https://developers.cloudflare.com/) 预构建脚本与 D1 SQL 迁移：

```bash
# 1. 安装并登录 Cloudflare CLI
npm install --global cf
cf auth login

# 2. 创建亚太区 D1 数据库并记录返回的 UUID
cf d1 create --name oulai-db --primary-location-hint apac

# 3. 复制环境配置模板并填入你的 D1 UUID 与域名（.env.local 已被 .gitignore 忽略）
cp .env.example .env.local
# 编辑 .env.local 填入 OULAI_D1_ID 与 OULAI_DOMAIN

# 4. 初始化 D1 数据表（将 <UUID> 替换为第 2 步返回的 ID）
cf d1 migrations apply <UUID>

# 5. 一键打包并部署到 Cloudflare Workers + Static Assets
npm run cf:deploy
```

---

## 发布新公告与文章 · Publishing Notices & Articles

文章单一数据源位于 [`articles.js`](articles.js)（支持五语，正文中以 `## ` 开头的段落自动渲染为章节小标题）。  
在 `articles` 数组顶部新增一条五语对象后执行 `npm run cf:deploy`（或 `npm run build`），即可自动更新站内「关于偶来」弹窗、五语 `/news/` 列表、五语独立文章页、`sitemap.xml` 与 `llms.txt`。

---

## 测试与验证 · Testing

```bash
# 单元测试（路线数据、5 语完整性、0%/50%/100% 规则、交汇与半径校验）
npm test

# 启动本地服务后可运行各项 Playwright 端到端测试（需本机 Chrome）
node browser-test.mjs      # 多视口地图、搜索、语言与单次打卡
node explore-test.mjs      # 偶来与汉拿山双图层 5 语巡检
node halla-test.mjs        # 汉拿山打卡与共享终点选择
node watercolor-test.mjs   # 桌面/移动端与离线单文件版水彩超分对齐
node guest-test.mjs        # 游客模式与精度偏好
node privacy-test.mjs      # 隐私迁移与五语法律条款
node offline-test.mjs      # Service Worker 断网重载与单文件版校验
node account-test.mjs      # 注册、登录、云同步、多设备清空与注销防泄露
```

---

## 数据来源与开源许可 · Data, Attribution & License

- **项目源代码**：采用 [MIT License](LICENSE)。
- **地理与路线参考数据**：
  - 路线概况依据公开资料整理（[济州偶来基金会](https://www.jejuolle.org/)、[汉拿山国立公园探访系统](https://visithalla.jeju.go.kr/main/main.do)）；
  - [`landmarks.json`](landmarks.json) 与 [`public/mountain-stops.json`](public/mountain-stops.json) 含来自 [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 的参考坐标，按 **[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)** 协议共享；
  - 字体与 Lucide 图标许可文件位于 [`public/licenses/`](public/licenses/)。
- **免责声明**：Oulai 为独立公益项目，与济州偶来基金会、济州观光公社及汉拿山管理机构无隶属关系。手绘地图与打卡记录仅作个人留念，不能替代官方护照盖章或实地导航；攀登汉拿山 H1 城板岳与 H2 观音寺请提前至官方系统预约。
- **联系与反馈**：`macy@dotmail.com`
