# 首页展示改造 — 实施计划

> **给实施者的提示：** 请使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 按任务逐步实施。步骤使用 checkbox（`- [ ]`）语法跟踪进度。

**目标：** 将 `src/views/welcome/index.vue` 从简单标题改造为混合型仪表盘页面（统计卡片 + 柱状图/环形图 + 快捷入口）。

**架构：** 单文件改造，不拆分子组件。所有逻辑（统计数据、图表初始化、路由跳转）内联在 `index.vue` 的 `<script setup>` 中。ECharts 直接从 `@/plugins/echarts` 导入（已按需注册 BarChart、PieChart 及所需组件），通过模板 ref 绑定 DOM 元素初始化。

**技术栈：** Vue 3 + TypeScript + Element Plus + Tailwind CSS + ECharts 6（按需引入）

## 全局约束

- 所有数据为静态示例数据，不发起 HTTP 请求
- 图标统一使用 `~icons/ep/*` + `useRenderIcon` 方式
- Tailwind CSS 优先，复杂样式用 `<style scoped>` 补充
- 支持亮色/暗黑模式（使用 Element Plus CSS 变量）
- TypeScript 类型检查必须通过

---

### Task 1：改造统计卡片区域

**文件：**

- 修改：`src/views/welcome/index.vue`

**前置条件：** 无（从头改造现有文件）

- [ ] **步骤 1：定义统计数据常量**

在 `<script setup>` 中定义卡片数据：

```typescript
<script setup lang="ts">
import { ref, onMounted, onUnmounted, type Component } from "vue";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";

defineOptions({
  name: "Welcome"
});

// ---------- 图标 ----------
import UserFilled from "~icons/ep/user-filled";
import TrendCharts from "~icons/ep/trend-charts";
import Bell from "~icons/ep/bell";
import List from "~icons/ep/list";

// ---------- 统计卡片数据 ----------
interface StatCard {
  title: string;
  value: string;
  growth: number;
  icon: Component;
  colorClass: string;
}

const statCards: StatCard[] = [
  {
    title: "总用户数",
    value: "12,856",
    growth: 12.5,
    icon: UserFilled as Component,
    colorClass: "text-blue-500"
  },
  {
    title: "今日访问",
    value: "3,421",
    growth: 8.2,
    icon: TrendCharts as Component,
    colorClass: "text-green-500"
  },
  {
    title: "未读消息",
    value: "86",
    growth: -3.1,
    icon: Bell as Component,
    colorClass: "text-orange-500"
  },
  {
    title: "进行中任务",
    value: "28",
    growth: 15.6,
    icon: List as Component,
    colorClass: "text-purple-500"
  }
];
</script>
```

- [ ] **步骤 2：编写统计卡片模板**

替换原有 `<template>` 内容为统计卡片行：

```html
<template>
  <div class="p-4 space-y-4">
    <!-- 统计卡片行 -->
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      <div v-for="card in statCards" :key="card.title" class="stat-card">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 dark:text-gray-400">
              {{ card.title }}
            </p>
            <p class="text-2xl font-bold mt-1">{{ card.value }}</p>
          </div>
          <div
            class="w-12 h-12 rounded-lg flex items-center justify-center"
            :class="card.colorClass.replace('text-', 'bg-').replace('-500', '-50')"
          >
            <component
              :is="useRenderIcon(card.icon)"
              class="text-2xl"
              :class="card.colorClass"
            />
          </div>
        </div>
        <div class="flex items-center mt-3 text-xs">
          <span :class="card.growth >= 0 ? 'text-green-500' : 'text-red-500'">
            {{ card.growth >= 0 ? '↑' : '↓' }} {{ Math.abs(card.growth) }}%
          </span>
          <span class="text-gray-400 ml-1">较上月</span>
        </div>
      </div>
    </div>
  </div>
</template>
```

- [ ] **步骤 3：添加统计卡片样式**

```css
<style scoped>
.stat-card {
  padding: 20px;
  background: var(--el-bg-color);
  border-radius: 8px;
  border: 1px solid var(--el-border-color-lighter);
  transition: box-shadow 0.3s;
}

.stat-card:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}
</style>
```

- [ ] **步骤 4：验证统计卡片渲染**

运行 `pnpm dev`，访问首页，检查 4 个卡片是否正确显示，hover 阴影效果是否正常。

- [ ] **步骤 5：提交**

```bash
git add src/views/welcome/index.vue
git commit -m "feat: 首页添加统计卡片区域"
```

---

### Task 2：实现柱状图（近 12 月访问趋势）

**文件：**

- 修改：`src/views/welcome/index.vue`

**前置条件：** 任务 1 完成，模板中已有外层 `<div class="p-4 space-y-4">` 容器

- [ ] **步骤 1：在 script 中添加柱状图逻辑**

在 `defineOptions` 之后添加 ECharts 导入和柱状图相关代码：

```typescript
// ---------- ECharts ----------
import * as echarts from "@/plugins/echarts";

// ---------- 柱状图 ----------
const barChartRef = ref<HTMLDivElement>();
let barChart: echarts.ECharts | null = null;

function initBarChart() {
  if (!barChartRef.value) return;
  barChart = echarts.init(barChartRef.value);
  barChart.setOption({
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" }
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      top: "10%",
      containLabel: true
    },
    xAxis: {
      type: "category",
      data: [
        "1月",
        "2月",
        "3月",
        "4月",
        "5月",
        "6月",
        "7月",
        "8月",
        "9月",
        "10月",
        "11月",
        "12月"
      ],
      axisLine: { lineStyle: { color: "var(--el-border-color)" } },
      axisLabel: { color: "var(--el-text-color-secondary)" }
    },
    yAxis: {
      type: "value",
      splitLine: {
        lineStyle: { color: "var(--el-border-color-lighter)", type: "dashed" }
      },
      axisLabel: { color: "var(--el-text-color-secondary)" }
    },
    series: [
      {
        type: "bar",
        data: [
          820, 932, 901, 1290, 1330, 1520, 1680, 1420, 1560, 1780, 1890, 2100
        ],
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "#409EFF" },
            { offset: 1, color: "#337ECC" }
          ])
        },
        barWidth: "50%"
      }
    ]
  });
}
```

- [ ] **步骤 2：在模板中添加柱状图容器**

在统计卡片 `<div>` 之后（仍在 `space-y-4` 容器内）添加：

```html
<!-- 图表区域 -->
<div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
  <!-- 柱状图 -->
  <div class="chart-card">
    <h3 class="text-base font-semibold mb-4">月度访问趋势</h3>
    <div ref="barChartRef" class="h-[300px]" />
  </div>
</div>
```

- [ ] **步骤 3：在 onMounted / onUnmounted 中管理生命周期**

```typescript
onMounted(() => {
  initBarChart();
});

onUnmounted(() => {
  barChart?.dispose();
});
```

- [ ] **步骤 4：提交**

```bash
git add src/views/welcome/index.vue
git commit -m "feat: 首页添加月度访问趋势柱状图"
```

---

### Task 3：实现环形图（用户来源分布）

**文件：**

- 修改：`src/views/welcome/index.vue`

**前置条件：** 任务 2 完成，图表区域 `<div class="grid">` 已存在

- [ ] **步骤 1：在 script 中添加环形图逻辑**

在柱状图代码之后添加：

```typescript
// ---------- 环形图 ----------
const pieChartRef = ref<HTMLDivElement>();
let pieChart: echarts.ECharts | null = null;

function initPieChart() {
  if (!pieChartRef.value) return;
  pieChart = echarts.init(pieChartRef.value);
  pieChart.setOption({
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c} ({d}%)"
    },
    legend: {
      bottom: 0,
      textStyle: { color: "var(--el-text-color-regular)" }
    },
    series: [
      {
        type: "pie",
        radius: ["60%", "80%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 4,
          borderColor: "var(--el-bg-color)",
          borderWidth: 3
        },
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: "bold" }
        },
        data: [
          { value: 40, name: "直接访问", itemStyle: { color: "#409EFF" } },
          { value: 30, name: "搜索引擎", itemStyle: { color: "#67C23A" } },
          { value: 20, name: "外部推荐", itemStyle: { color: "#E6A23C" } },
          { value: 10, name: "其他", itemStyle: { color: "#909399" } }
        ]
      }
    ]
  });
}
```

- [ ] **步骤 2：在模板中添加环形图容器**

在柱状图 `<div class="chart-card">` 之后（同级）添加：

```html
<!-- 环形图 -->
<div class="chart-card">
  <h3 class="text-base font-semibold mb-4">用户来源分布</h3>
  <div ref="pieChartRef" class="h-[300px]" />
</div>
```

- [ ] **步骤 3：更新生命周期管理**

在 `onMounted` 中添加 `initPieChart()` 调用，在 `onUnmounted` 中添加 `pieChart?.dispose()`：

```typescript
onMounted(() => {
  initBarChart();
  initPieChart();
});

onUnmounted(() => {
  barChart?.dispose();
  pieChart?.dispose();
});
```

- [ ] **步骤 4：添加图表卡片样式**

在 `<style scoped>` 中添加：

```css
.chart-card {
  padding: 20px;
  background: var(--el-bg-color);
  border-radius: 8px;
  border: 1px solid var(--el-border-color-lighter);
}
```

- [ ] **步骤 5：提交**

```bash
git add src/views/welcome/index.vue
git commit -m "feat: 首页添加用户来源分布环形图"
```

---

### Task 4：添加快捷入口区域

**文件：**

- 修改：`src/views/welcome/index.vue`

**前置条件：** 任务 3 完成

- [ ] **步骤 1：在 script 中添加快捷入口数据和路由**

在 ECharts 导入之后添加：

```typescript
// ---------- 路由 ----------
import { useRouter } from "vue-router";

const router = useRouter();

// ---------- 快捷入口 ----------
import UserFilled2 from "~icons/ep/user-filled";
import Lock from "~icons/ep/lock";
import Document from "~icons/ep/document";
import Setting from "~icons/ep/setting";

interface QuickEntry {
  title: string;
  desc: string;
  icon: Component;
  path: string;
  colorClass: string;
}

const quickEntries: QuickEntry[] = [
  {
    title: "用户管理",
    desc: "管理系统用户",
    icon: UserFilled2 as Component,
    path: "/system/user",
    colorClass: "text-blue-500"
  },
  {
    title: "按钮权限",
    desc: "按钮级别权限控制",
    icon: Lock as Component,
    path: "/permission/button",
    colorClass: "text-green-500"
  },
  {
    title: "页面权限",
    desc: "页面级别权限控制",
    icon: Document as Component,
    path: "/permission/page",
    colorClass: "text-orange-500"
  },
  {
    title: "系统设置",
    desc: "主题与布局配置",
    icon: Setting as Component,
    path: "/redirect",
    colorClass: "text-purple-500"
  }
];

function goToPage(path: string) {
  router.push(path);
}
```

- [ ] **步骤 2：在模板中添加快捷入口**

在图表区域 `<div class="grid">` 之后添加：

```html
<!-- 快捷入口 -->
<div>
  <h3 class="text-base font-semibold mb-4">快捷入口</h3>
  <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
    <div
      v-for="entry in quickEntries"
      :key="entry.title"
      class="entry-card"
      @click="goToPage(entry.path)"
    >
      <div
        class="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
        :class="entry.colorClass.replace('text-', 'bg-').replace('-500', '-50')"
      >
        <component
          :is="useRenderIcon(entry.icon)"
          class="text-xl"
          :class="entry.colorClass"
        />
      </div>
      <p class="text-sm font-medium">{{ entry.title }}</p>
      <p class="text-xs text-gray-400 mt-1">{{ entry.desc }}</p>
    </div>
  </div>
</div>
```

- [ ] **步骤 3：添加快捷入口样式**

在 `<style scoped>` 中添加：

```css
.entry-card {
  padding: 20px;
  background: var(--el-bg-color);
  border-radius: 8px;
  border: 1px solid var(--el-border-color-lighter);
  cursor: pointer;
  transition: all 0.3s;
}

.entry-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}
```

- [ ] **步骤 4：提交**

```bash
git add src/views/welcome/index.vue
git commit -m "feat: 首页添加快捷入口区域"
```

---

### Task 5：亮色/暗黑模式适配 + 响应式微调

**文件：**

- 修改：`src/views/welcome/index.vue`

**前置条件：** 任务 4 完成

- [ ] **步骤 1：确认图表在暗黑模式下正常**

在柱状图和环形图的 `setOption` 调用之前，动态获取 `isDark` 状态，无需额外处理 — 因为图表已使用 `var(--el-*)` CSS 变量。

只需确保图表初始化时获取主题。如果全局已注册 `isDark`，不需要额外处理；否则在 option 中不做额外写死颜色。

（实际检查：柱状图 `axisLine` 和 `splitLine` 已使用 `var(--el-*)` 变量，环形图 borderColor 已使用 `var(--el-bg-color)`，暗黑模式自适应。）

- [ ] **步骤 2：验证响应式布局**

检查 Tailwind class：

- 统计卡片：`grid-cols-1 md:grid-cols-2 xl:grid-cols-4` ✓
- 图表：`grid-cols-1 xl:grid-cols-2` ✓
- 快捷入口：`grid-cols-2 md:grid-cols-4` ✓

无需额外改动。

- [ ] **步骤 3：运行完整验证**

```bash
pnpm dev
```

检查：

- 亮色模式下所有卡片、图表颜色正常
- 切换到暗黑模式后颜色自适应
- 缩放浏览器至 768px 以下布局正常折叠
- 缩放至 1200px 以上布局完全展开
- 控制台无报错

- [ ] **步骤 4：TypeScript 类型检查**

```bash
pnpm typecheck
```

- [ ] **步骤 5：提交**

```bash
git add src/views/welcome/index.vue
git commit -m "feat: 首页图表暗黑模式适配，响应式微调"
```

---
