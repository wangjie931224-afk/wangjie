<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, type Component } from "vue";
import { useDark } from "@pureadmin/utils";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import { useRouter } from "vue-router";

defineOptions({
  name: "Welcome"
});

const router = useRouter();

// ---------- ECharts ----------
import echarts from "@/plugins/echarts";
import type { ECharts } from "echarts/core";

// ---------- 柱状图 ----------
const barChartRef = ref<HTMLDivElement>();
let barChart: ECharts | null = null;

function getBarChartOption() {
  return {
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
  };
}

function initBarChart() {
  if (!barChartRef.value) return;
  barChart = echarts.init(barChartRef.value);
  barChart.setOption(getBarChartOption());
}

// ---------- 环形图 ----------
const pieChartRef = ref<HTMLDivElement>();
let pieChart: ECharts | null = null;

function getPieChartOption() {
  return {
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
  };
}

function initPieChart() {
  if (!pieChartRef.value) return;
  pieChart = echarts.init(pieChartRef.value);
  pieChart.setOption(getPieChartOption());
}

const { isDark } = useDark();

let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  initBarChart();
  initPieChart();

  resizeObserver = new ResizeObserver(() => {
    barChart?.resize();
    pieChart?.resize();
  });

  if (barChartRef.value) {
    resizeObserver.observe(barChartRef.value);
  }
  if (pieChartRef.value) {
    resizeObserver.observe(pieChartRef.value);
  }
});

onUnmounted(() => {
  resizeObserver?.disconnect();
  barChart?.dispose();
  pieChart?.dispose();
});

watch(isDark, () => {
  barChart?.setOption(getBarChartOption(), { notMerge: true });
  pieChart?.setOption(getPieChartOption(), { notMerge: true });
});

// ---------- 图标 ----------
import UserFilled from "~icons/ep/user-filled";
import TrendCharts from "~icons/ep/trend-charts";
import Bell from "~icons/ep/bell";
import List from "~icons/ep/list";
import Lock from "~icons/ep/lock";
import Document from "~icons/ep/document";
import Setting from "~icons/ep/setting";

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

// ---------- 快捷入口 ----------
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
    icon: UserFilled as Component,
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
</script>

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
            :class="
              card.colorClass.replace('text-', 'bg-').replace('-500', '-50')
            "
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
            {{ card.growth >= 0 ? "↑" : "↓" }} {{ Math.abs(card.growth) }}%
          </span>
          <span class="text-gray-400 ml-1">较上月</span>
        </div>
      </div>
    </div>
    <!-- 图表区域 -->
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <!-- 柱状图 -->
      <div class="chart-card">
        <h3 class="text-base font-semibold mb-4">月度访问趋势</h3>
        <div ref="barChartRef" class="h-[300px]" />
      </div>
      <!-- 环形图 -->
      <div class="chart-card">
        <h3 class="text-base font-semibold mb-4">用户来源分布</h3>
        <div ref="pieChartRef" class="h-[300px]" />
      </div>
    </div>
    <!-- 快捷入口 -->
    <div>
      <h3 class="text-base font-semibold mb-4">快捷入口</h3>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div
          v-for="entry in quickEntries"
          :key="entry.title"
          class="entry-card"
          tabindex="0"
          role="button"
          @click="goToPage(entry.path)"
          @keydown.enter="goToPage(entry.path)"
          @keydown.space.prevent="goToPage(entry.path)"
        >
          <div
            class="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
            :class="
              entry.colorClass.replace('text-', 'bg-').replace('-500', '-50')
            "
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
  </div>
</template>

<style scoped>
.stat-card {
  padding: 20px;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  transition: box-shadow 0.3s;
}

.stat-card:hover {
  box-shadow: 0 2px 12px rgb(0 0 0 / 8%);
}

.chart-card {
  padding: 20px;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.entry-card {
  padding: 20px;
  cursor: pointer;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  transition: all 0.3s;
}

.entry-card:hover {
  box-shadow: 0 4px 16px rgb(0 0 0 / 10%);
  transform: translateY(-2px);
}
</style>
