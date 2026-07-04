# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是 **vue-pure-admin 精简版**（非国际化版本），基于 Vue 3 的现代化后台管理系统模板。项目从完整版中提炼出核心架子，打包体积低于 2.3MB（含 Element Plus 全局引入），开启 brotli + CDN 后低于 350KB。

- 仓库：https://github.com/pure-admin/pure-admin-thin
- 文档：https://pure-admin.cn/
- 预览：https://pure-admin-thin.netlify.app/#/login

## 语言规范

- 所有对话和文档使用中文
- 代码注释使用中文
- 错误提示使用中文
- 文档统一使用中文 Markdown 格式

## 技术栈

- **框架**: Vue 3.5 + TypeScript 5.9 + Vite 7
- **状态管理**: Pinia 3
- **UI 库**: Element Plus 2 + Tailwind CSS 4
- **图表**: ECharts 6
- **HTTP**: Axios（通过自封装 `PureHttp` 类）
- **包管理**: pnpm（强制，`preinstall` 钩子仅允许 pnpm）
- **Node 要求**: `^20.19.0 || >=22.13.0`

## 常用命令

```bash
# 开发
pnpm dev                    # 启动开发服务器（默认端口 8848）

# 构建
pnpm build                  # 生产构建
pnpm build:staging          # staging 环境构建
pnpm report                 # 构建并生成打包分析报告（report.html）

# 预览
pnpm preview                # 预览构建产物

# 代码质量
pnpm lint                   # 执行全部 lint（ESLint + Prettier + Stylelint）
pnpm lint:eslint            # ESLint 检查和自动修复
pnpm lint:prettier          # Prettier 格式化
pnpm lint:stylelint         # Stylelint 检查和修复
pnpm typecheck              # TypeScript 类型检查（vue-tsc + tsc）

# 清理
pnpm clean:cache            # 清理 pnpm 缓存并重建依赖
```

## 目录架构

```
src/
├── api/             # API 接口定义（user, routes, system）
├── assets/          # 静态资源（iconfont, svg, 图片）
├── components/      # 全局可复用组件（Re* 系列）
│   ├── ReAuth/      # 按钮权限组件 <Auth>
│   ├── RePerms/     # 按钮权限组件 <Perms>
│   ├── ReDialog/    # 全局对话框
│   ├── ReIcon/      # 图标组件（支持在线/离线 iconify）
│   ├── RePureTableBar/  # 表格工具栏
│   ├── ReSegmented/     # 分段控制器
│   ├── ReText/      # 文本省略提示
│   └── ReCol/       # 响应式列布局
├── config/          # 全局配置（从 public/platform-config.json 动态加载）
├── directives/      # 自定义指令：v-auth, v-perms, v-copy, v-longpress, v-ripple, v-optimize
├── layout/          # 布局系统
│   ├── index.vue    # 主布局入口（垂直/水平/混合模式）
│   ├── hooks/       # 布局相关 hooks
│   └── components/  # 布局子组件（sidebar, navbar, tag, content, setting, search, notice, panel, footer, frame）
├── plugins/         # 插件注册（echarts, elementPlus）
│   ├── echarts.ts   # ECharts 按需引入配置（BarChart/PieChart/LineChart + 常用组件）
│   └── elementPlus.ts # Element Plus 注册
├── router/          # 路由
│   ├── modules/     # 静态路由模块（自动导入，remaining.ts 除外）
│   ├── utils.ts     # 路由处理工具（动态路由生成、权限过滤、层级拍平）
│   └── index.ts     # 路由实例 + 导航守卫（权限验证、标签页管理、token 检查）
├── store/           # Pinia 状态管理
│   └── modules/     # app, user, permission, multiTags, settings, epTheme
├── style/           # 全局样式（reset, tailwind, scss）
├── utils/           # 工具函数
│   ├── auth.ts      # 认证（JWT token 管理、无感刷新、按钮权限判断）
│   ├── http/        # HTTP 封装（PureHttp 类，含请求/响应拦截、自动 token 刷新）
│   ├── progress/    # NProgress 进度条
│   └── localforage/ # IndexedDB 封装
└── views/           # 页面：login, welcome（首页仪表盘）, error(403/404/500), permission, system/user
build/               # Vite 构建配置（plugins, cdn, compress, optimize, utils）
mock/                # Mock 数据（vite-plugin-fake-server，支持生产环境）
types/               # 全局 TypeScript 类型声明
```

## 核心架构概念

### 路由系统

- **自动导入**：`src/router/modules/` 下所有 `.ts` 文件（除 `remaining.ts`）通过 `import.meta.glob` 自动注册为静态路由
- **路由拍平**：三级及以上路由自动拍平为二级结构，`constantRoutes` 始终是二级路由
- **动态路由**：后端返回的路由通过 `getAsyncRoutes()` 获取，与静态路由合并后生成完整菜单
- **权限过滤**：路由 meta 中的 `roles` 字段控制页面级权限，菜单通过 `filterNoPermissionTree` 过滤
- **remaining 路由**：登录、403、404、500、redirect 等基础路由，不参与菜单渲染

### 认证流程

- **JWT 双 token 机制**：`accessToken`（短期）存在 cookie `authorized-token` 中，`refreshToken`（长期）同时存于 cookie 和 localStorage
- **无感刷新**：HTTP 拦截器检测 token 过期后，自动调用 `/refresh-token` 刷新，暂存并发请求，刷新完成后统一重放
- **多标签登录**：通过 `multiple-tabs` cookie 判断，浏览器完全关闭后自动清除，下次需重新登录
- **权限**：`permissions` 字段控制按钮级权限，`roles` 控制页面级权限；`*:*:*` 为超级管理员通配符

### 布局系统

- 支持 **vertical / horizontal / mix** 三种布局模式，通过 `platform-config.json` 的 `Layout` 字段控制
- **响应式行为**：≤760px 隐藏侧边栏 → 移动端模式；760–990px 折叠侧边栏；>990px 展开
- 布局配置通过 `responsive-storage` 持久化到 localStorage，带命名空间前缀

### HTTP 封装

- `PureHttp` 类（`src/utils/http/index.ts`）封装 Axios，支持：
  - 请求/响应拦截器（可全局配置或单次请求配置）
  - 自动注入 `Authorization: Bearer <token>` 头部
  - 白名单（`/login`、`/refresh-token`）跳过 token 注入
  - 取消请求检测（`isCancelRequest` 标记）

### ECharts 使用

- **注意**：ECharts 插件（`src/plugins/echarts.ts`）在 `main.ts` 中**已注释未注册**，不能使用全局 `$echarts`
- **正确用法**：`import echarts from "@/plugins/echarts"`（默认导出），该文件已按需注册 BarChart、PieChart、LineChart 及 TooltipComponent、LegendComponent、GridComponent 等
- 通过 `echarts.init(domRef)` 初始化，`onUnmounted` 中调用 `dispose()`
- **主题切换**：使用 `useDark`（来自 `@pureadmin/utils`）+ `watch` 监听，切换时重新 `setOption` 使 CSS 变量生效
- **容器缩放**：使用 `ResizeObserver` 监听图表容器（侧边栏折叠不会触发 `window.resize`）
- 参考实现：`src/views/welcome/index.vue`

### 全局配置

- 应用启动时从 `public/platform-config.json` 加载配置（`getPlatformConfig`），挂载到 `app.config.globalProperties.$config`
- 包含：标题、布局模式、主题色、侧边栏、标签页、页脚等配置
- `responsive-storage` 支持响应式本地存储，配置变更实时生效

### 全局 Vite 环境变量

| 变量                  | 说明                              | 默认值 |
| --------------------- | --------------------------------- | ------ |
| `VITE_PORT`           | 开发服务器端口                    | 8848   |
| `VITE_PUBLIC_PATH`    | 部署路径                          | `/`    |
| `VITE_ROUTER_HISTORY` | 路由历史模式（hash/h5）           | hash   |
| `VITE_CDN`            | 是否启用 CDN 替换本地依赖         | false  |
| `VITE_COMPRESSION`    | 压缩方式（none/gzip/brotli/both） | none   |
| `VITE_HIDE_HOME`      | 是否隐藏首页路由                  | false  |

### 路径别名

- `@/` → `src/`
- `@build/` → `build/`
