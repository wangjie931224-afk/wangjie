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
</style>
