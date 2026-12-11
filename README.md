# AutoLink · 汽车电控产品中心

> 一个面向「全栈开发工程师」求职的实战项目：**响应式企业官网 + 产品管理后台 + 数据看板 + CAN 总线监控**。
> 项目按真实汽车零部件企业（电动拖车钩 / 汽车线束 / 电控产品）的业务场景设计，技术栈与岗位 JD 高度对齐：Vue 3 + TypeScript + Vite + Serverless API + 免费存储。

**在线预览**：<https://autolink-auto-portal.vercel.app>　|　**源码**：<https://github.com/auulb/autolink-auto-portal>

> 后台入口：`/admin`（数据看板、产品管理、资讯管理、CAN 总线监控）

---

## 一、项目与岗位匹配度

本项目逐条命中 JD 要求，可直接写进简历并在面试中展开：

| JD 要求 | 本项目对应实现 |
| --- | --- |
| 企业官网、H5 页面，PC 与移动端适配 | 官网首页 / 产品中心 / 产品详情 / 资讯中心，全部响应式适配（`SiteLayout.vue`） |
| 独立开发产品管理后台 | `ProductManage.vue`、`NewsManage.vue`：完整 CRUD、分类筛选、上下架 |
| 数据看板、产品展示、资讯内容 | `Dashboard.vue`（ECharts 折线/饼图/柱状图 + KPI）、产品与资讯模块 |
| 前后端接口开发、联调 | `/api/products`、`/api/news`、`/api/stats`、`/api/can` 四个 Serverless 接口 + 前端 `src/api/index.ts` 调用层，含失败降级 |
| 数据库搭建、Linux 服务器部署 | 默认 localStorage 零成本持久化；README 提供 Supabase 免费层方案；Vercel 全球部署 |
| 页面加载性能、多浏览器/微信端兼容 | 路由懒加载、按需图表、语义化响应式布局、无外链图片依赖 |
| 规范代码管理、输出开发文档 | TypeScript 严格类型、模块化目录、本 README |
| 加分：CAN 总线数据采集 / 报文解析 | `CanMonitor.vue` + `/api/can`：报文列表、DBC 信号因子解析、实时曲线、DTC 故障码监测 |

**部署地址**：<https://autolink-auto-portal.vercel.app>　**源码**：<https://github.com/auulb/autolink-auto-portal>

---

## 二、技术栈

- **前端**：Vue 3（Composition API / `<script setup>`）+ TypeScript + Vite 6
- **路由 / 状态**：Vue Router 4（懒加载、嵌套路由）+ Pinia
- **UI / 图表**：Element Plus + ECharts 5
- **后端**：Vercel Serverless Functions（`api/*.ts`，Node.js 无服务器接口）
- **存储**：浏览器 localStorage（默认，零成本）+ 可选 Supabase 免费层（PostgreSQL）
- **部署**：GitHub 托管源码 + Vercel 持续部署

**零付费依赖**：全部使用免费额度和本地存储，不需要信用卡。

---

## 三、快速开始

```bash
# 1. 进入项目目录
cd autolink-auto-portal

# 2. 安装依赖
npm install

# 3. 启动开发服务器（默认 http://localhost:3000）
npm run dev
```

打开 `http://localhost:3000` 访问官网，`http://localhost:3000/admin` 进入后台。

> 本地开发时 `/api/*` 不可达，前端会自动降级到内置种子数据 + localStorage，**所有功能（含 CAN 监控）都可完整演示**，无需数据库、无需后端。
> 构建检查：`npm run build`（含 TypeScript 类型检查）。

---

## 四、部署到 GitHub + Vercel

### 1. 推送到 GitHub

```bash
git init
git add .
git commit -m "feat: AutoLink 全栈汽车电控产品中心"
git branch -M main
git remote add origin https://github.com/auulb/autolink-auto-portal.git
git push -u origin main
```

### 2. Vercel 部署

1. 打开 [vercel.com](https://vercel.com) → **Add New… → Project**
2. 导入刚才的 GitHub 仓库
3. Framework Preset 选择 **Vite**，Build Command `npm run build`，Output Directory `dist`（通常自动识别）
4. 点击 **Deploy**，约 1 分钟即可得到线上地址（本项目已部署：`https://autolink-auto-portal.vercel.app`）
5. 之后每次 `git push`，Vercel 自动重新部署（这就是简历里可写的「CI/CD 持续部署」）

部署后 `/api/*` Serverless 接口自动生效，前端状态栏会显示「API 服务已连接」，实现真·前后端联调。

---

## 五、免费数据库 / 存储方案

### 方案 A（默认）：localStorage — 零配置、零成本

- 数据保存在浏览器本地，刷新不丢失；
- 后台「重置演示数据」可恢复种子数据；
- 适合演示与单机使用。

### 方案 B（推荐写进简历）：Supabase 免费层

Supabase 提供免费 PostgreSQL 数据库 + REST API，无需信用卡：

1. 注册 [supabase.com](https://supabase.com) → New Project（选择 Free 套餐）
2. 在 SQL Editor 执行：

```sql
create table products (
  id text primary key,
  name text not null,
  model text not null,
  category text not null,
  data jsonb not null,
  created_at timestamptz default now()
);

create table news (
  id text primary key,
  title text not null,
  category text not null,
  data jsonb not null,
  created_at timestamptz default now()
);

alter table products enable row level security;
alter table news enable row level security;
create policy "public read" on products for select using (true);
create policy "public read" on news for select using (true);
```

3. 在项目根目录创建 `.env.local`：

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. 在 `src/api/index.ts` 的 `apiFetch` 中把 `fetch('/api...')` 替换为 Supabase REST 调用即可；Vercel 控制台的 Environment Variables 里同样填入这两项。

> 生产环境还需为写操作增加鉴权（Supabase Auth 免费层即可），演示项目默认开放读权限。

---

## 六、目录结构

```
autolink-auto-portal/
├── api/                      # Vercel Serverless Functions（后端接口）
│   ├── _data.ts              # 共享数据模型与种子数据
│   ├── products.ts           # 产品 CRUD
│   ├── news.ts               # 资讯 CRUD
│   ├── stats.ts              # 看板聚合统计
│   └── can.ts                # CAN 报文采集/解析模拟
├── src/
│   ├── api/index.ts          # 前端请求层 + localStorage 降级 + 本地 CAN 模拟
│   ├── components/           # ProductCard / EChart
│   ├── layouts/              # 官网布局 / 后台布局
│   ├── router/               # 路由与标题、锚点滚动
│   ├── stores/index.ts       # Pinia 全局状态
│   ├── types/index.ts        # TypeScript 类型与常量
│   ├── views/                # 官网页面：首页/产品/详情/资讯
│   └── views/admin/          # 后台：看板/产品管理/资讯管理/CAN 监控
├── vercel.json               # Vercel 路由与 CORS 配置
├── .env.example
└── README.md
```

**接口一览**：`GET /api/products`、`POST /api/products`、`PUT /api/products`、`DELETE /api/products`、`GET /api/news`（同 CRUD）、`GET /api/stats`、`GET /api/can?count=24`。

---

## 七、岗位匹配度（面试可讲的点）

| 简历要求 | 项目对应实现 |
| --- | --- |
| Vue / HTML / CSS / JS 前端技术 | Vue 3 + TypeScript + Vite + Vue Router + Pinia |
| 企业官网、H5、PC 与移动端适配 | 响应式官网首页、产品中心、资讯中心，一套代码适配 PC/移动 |
| 产品管理后台、数据看板 | 后台产品/资讯 CRUD + ECharts 多维数据看板 |
| 前后端接口开发与联调 | Vercel Serverless Functions 提供 REST API，前端 fetch + 降级策略 |
| 数据库搭建 / Linux 部署 / 版本管理 | localStorage 零成本存储 + Supabase 免费层方案；Vercel 自动部署；GitHub 版本管理 |
| 页面性能优化、多浏览器兼容 | 路由懒加载、骨架 loading、语义化 CSS、首屏本地数据直出 |
| CAN 总线数据采集与报文解析 | CAN 监控模块：报文帧、DLC、数据域、DBC 因子解析、DTC 故障码、实时曲线 |
| 汽车电控、线束产品认知 | 产品数据覆盖电动拖车钩、新能源高压线束、车身域控制器 |

**简历项目描述示例（可直接复制修改）**：

> **AutoLink 汽车电控产品中心**（全栈 / 求职项目）　2026.09 – 2026.12
> - 基于 Vue 3 + TypeScript + Vite + Pinia 搭建响应式企业官网与产品管理后台，实现产品、资讯的增删改查与前后台数据同步，适配 PC 与移动端；
> - 使用 Vercel Serverless Functions 设计并实现 4 组 REST API，完成前后端分离联调；数据层采用 localStorage + Supabase 免费方案，实现零成本持久化；
> - 基于 ECharts 实现运营数据看板（访问趋势、分类占比、热门排行），并完成 CAN 总线报文采集/DBC 信号解析/DTC 故障监测模块，模拟 500 kbps 实时数据流；
> - 通过 GitHub + Vercel 实现持续集成与自动部署，项目已上线：https://autolink-auto-portal.vercel.app

**面试可能被问到、建议提前准备的知识点**：Vue 3 响应式原理（Proxy/ref/reactive）、Pinia 与 Vuex 区别、RESTful API 设计、localStorage 容量与局限、Serverless 冷启动与无状态特性、ECharts 性能、CAN 帧结构（ID/DLC/数据域）、DBC 信号编码（字节序/因子/偏移）、UDS 诊断服务（0x19/0x22）。

---

## 八、本地运行

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # 类型检查 + 生产构建
npm run preview   # 预览构建产物
```

> 本地运行时没有 Vercel Serverless 环境，前端会自动降级到 localStorage + 内置 CAN 模拟数据，所有页面功能均可正常演示。

---

*本项目数据均为演示用途，非真实商业信息。*
