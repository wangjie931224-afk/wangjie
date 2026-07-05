# 智慧城市数字孪生平台 — 登录页改造实施计划

> **给实施者的提示：** 请使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 按任务逐步实施。步骤使用 checkbox（`- [ ]`）语法跟踪进度。

**目标：** 将登录页从双栏插画布局改造为智慧城市数字孪生平台风格（Canvas 粒子网络 + 玻璃面板 + 霓虹光效）。

**架构：** 新增独立的粒子引擎类 `ParticleNetwork`（`src/views/login/utils/particles.ts`），登录页组件直接实例化并挂载到背景 DOM。零额外依赖，纯 Canvas 2D + CSS 实现。

**技术栈：** TypeScript + Canvas 2D API + CSS 3D/backdrop-filter + @vueuse/motion

## 全局约束

- 零额外依赖，不安装新 npm 包
- 登录功能（账号密码输入、登录流程、路由跳转）保持不变
- 保留右上角主题切换按钮
- TypeScript 类型检查必须通过
- Canvas 粒子 ≥ 60fps，内存无泄漏
- 代码注释使用中文

---

### Task 1：创建 Canvas 粒子引擎

**文件：**

- 新增：`src/views/login/utils/particles.ts`

**接口：**

- 产出：`ParticleNetwork` 类，导出为命名导出
  - 构造函数：`new ParticleNetwork(container: HTMLElement)`
  - 方法：`start()` — 启动动画循环
  - 方法：`stop()` — 停止动画循环
  - 方法：`destroy()` — 销毁实例并移除 Canvas

- [ ] **步骤 1：创建文件并实现粒子引擎完整代码**

```typescript
// 粒子网络引擎 — 智慧城市数字孪生平台登录页背景
// 零依赖，纯 Canvas 2D 实现

/** 单个粒子 */
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

/** 光晕脉冲点 */
interface PulsePoint {
  x: number;
  y: number;
  baseRadius: number;
  phase: number; // 正弦波相位偏移
}

/** 粒子网络配置 */
interface ParticleConfig {
  /** 粒子数量 */
  particleCount: number;
  /** 粒子颜色 */
  particleColor: string;
  /** 连线颜色 */
  lineColor: string;
  /** 连线最大距离 */
  maxDistance: number;
  /** GIS 网格颜色 */
  gridColor: string;
  /** 背景色 */
  bgColor: string;
  /** 光晕脉冲颜色 */
  pulseColor: string;
  /** 光晕脉冲点数量 */
  pulseCount: number;
}

const DEFAULT_CONFIG: ParticleConfig = {
  particleCount: 180,
  particleColor: "rgba(0, 180, 255, 0.6)",
  lineColor: "rgba(0, 150, 255, 0.1)",
  maxDistance: 150,
  gridColor: "rgba(0, 150, 255, 0.05)",
  bgColor: "#0a0f1e",
  pulseColor: "rgba(0, 200, 255, 0.4)",
  pulseCount: 6
};

export class ParticleNetwork {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private pulsePoints: PulsePoint[] = [];
  private config: ParticleConfig;
  private animationId: number | null = null;
  private container: HTMLElement;
  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, config?: Partial<ParticleConfig>) {
    this.container = container;
    this.config = { ...DEFAULT_CONFIG, ...config };

    // 创建 Canvas
    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText =
      "position:fixed;top:0;left:0;width:100%;height:100%;z-index:-1;";
    container.appendChild(this.canvas);

    const ctx = this.canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D 上下文获取失败");
    this.ctx = ctx;

    // 初始化尺寸
    this.resize();
    // 监听容器尺寸变化
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);

    // 初始化粒子和光点
    this.initParticles();
    this.initPulsePoints();
  }

  /** 更新 Canvas 尺寸并重新分布粒子 */
  private resize(): void {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // 重新分布超出边界的粒子
    this.particles.forEach(p => {
      if (p.x > w) p.x = Math.random() * w;
      if (p.y > h) p.y = Math.random() * h;
    });
    this.pulsePoints.forEach(pt => {
      pt.x = Math.random() * w;
      pt.y = Math.random() * h;
    });
  }

  /** 初始化粒子数组 */
  private initParticles(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.particles = Array.from({ length: this.config.particleCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      radius: 1.5 + Math.random() * 1.0
    }));
  }

  /** 初始化光晕脉冲点 */
  private initPulsePoints(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.pulsePoints = Array.from({ length: this.config.pulseCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      baseRadius: 2 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2
    }));
  }

  /** 绘制 GIS 风格透视网格 */
  private drawGrid(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ctx = this.ctx;

    ctx.strokeStyle = this.config.gridColor;
    ctx.lineWidth = 0.5;

    // 水平线 — 模拟透视（近宽远窄）
    const horizonY = h * 0.45;
    const lineCount = 30;
    for (let i = 0; i < lineCount; i++) {
      const t = i / lineCount;
      // 透视公式：线间距从底部向上逐渐变密
      const y = h - Math.pow(t, 2.2) * h * 0.9;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 垂直线 — 从消失点发散
    const vanishX = w / 2;
    const vanishY = horizonY;
    const vLineCount = 20;
    for (let i = 0; i <= vLineCount; i++) {
      const t = i / vLineCount;
      const baseX = t * w;
      ctx.beginPath();
      ctx.moveTo(vanishX, vanishY);
      ctx.lineTo(baseX, h);
      ctx.stroke();
    }
  }

  /** 更新粒子位置（边界反弹） */
  private updateParticles(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x <= 0 || p.x >= w) p.vx *= -1;
      if (p.y <= 0 || p.y >= h) p.vy *= -1;
      // 边界钳制
      p.x = Math.max(0, Math.min(w, p.x));
      p.y = Math.max(0, Math.min(h, p.y));
    });
  }

  /** 绘制粒子之间的连线 */
  private drawLines(): void {
    const ctx = this.ctx;
    const maxDist = this.config.maxDistance;
    const particles = this.particles;

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const opacity = (1 - dist / maxDist) * 0.12;
          ctx.strokeStyle = `rgba(0, 150, 255, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  /** 绘制粒子点 */
  private drawParticles(): void {
    const ctx = this.ctx;
    ctx.fillStyle = this.config.particleColor;
    this.particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /** 绘制光晕脉冲点 */
  private drawPulsePoints(timestamp: number): void {
    const ctx = this.ctx;
    const t = timestamp * 0.001; // 秒
    const freq = 0.8; // 呼吸频率

    this.pulsePoints.forEach(pt => {
      // 呼吸效果：正弦波
      const pulse = Math.sin(t * freq + pt.phase) * 0.5 + 0.5;
      const glowRadius = pt.baseRadius + pulse * 18;

      // 外圈光晕
      const gradient = ctx.createRadialGradient(
        pt.x,
        pt.y,
        pt.baseRadius,
        pt.x,
        pt.y,
        glowRadius
      );
      gradient.addColorStop(0, this.config.pulseColor);
      gradient.addColorStop(1, "transparent");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // 中心亮点
      ctx.fillStyle = "rgba(0, 220, 255, 0.8)";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.baseRadius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /** 渲染一帧 */
  private render = (timestamp: number): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ctx = this.ctx;

    // 清屏
    ctx.fillStyle = this.config.bgColor;
    ctx.fillRect(0, 0, w, h);

    // 绘制层级：网格 → 粒子连线 → 粒子点 → 光晕脉冲
    this.drawGrid();
    this.updateParticles();
    this.drawLines();
    this.drawParticles();
    this.drawPulsePoints(timestamp);

    this.animationId = requestAnimationFrame(this.render);
  };

  /** 启动动画循环 */
  start(): void {
    if (this.animationId !== null) return;
    this.animationId = requestAnimationFrame(this.render);
  }

  /** 停止动画循环 */
  stop(): void {
    if (this.animationId === null) return;
    cancelAnimationFrame(this.animationId);
    this.animationId = null;
  }

  /** 销毁实例 */
  destroy(): void {
    this.stop();
    this.resizeObserver.disconnect();
    if (this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}
```

- [ ] **步骤 2：验证 TypeScript 编译**

```bash
pnpm typecheck
```

确认 `particles.ts` 无类型错误。

- [ ] **步骤 3：提交**

```bash
git add src/views/login/utils/particles.ts
git commit -m "feat: 新增 Canvas 粒子网络引擎（GIS网格+粒子连线+光晕脉冲）"
```

---

### Task 2：改造登录页模板与样式

**文件：**

- 修改：`src/views/login/index.vue`
- 替换：`src/style/login.css`

**接口：**

- 使用：`ParticleNetwork`（来自 `@/views/login/utils/particles`，Task 1 产出）
- 保留：所有登录逻辑（`onLogin`、`ruleForm`、`ruleFormRef`、`loading` 等）、主题切换开关、Enter 键监听

- [ ] **步骤 1：替换 `src/style/login.css`**

```css
/* 智慧城市数字孪生平台 — 登录页样式 */

/* 重置根元素 */
#app {
  width: 100%;
  height: 100%;
}

/* 登录面板容器 — 全屏居中 */
.login-wrapper {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1;
  pointer-events: none;
}

/* 玻璃面板 */
.login-panel {
  pointer-events: auto;
  width: 400px;
  padding: 40px;
  background: rgba(10, 20, 40, 0.75);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(0, 150, 255, 0.25);
  border-radius: 4px;
  position: relative;
}

/* 标题区域 */
.login-title {
  text-align: center;
  margin-bottom: 32px;
}

.login-title h2 {
  font-size: 24px;
  font-weight: 700;
  color: #0088ff;
  margin: 0 0 6px 0;
  text-shadow: 0 0 20px rgba(0, 150, 255, 0.6);
  letter-spacing: 2px;
}

.login-title p {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 4px;
}

/* 自定义输入框覆盖 Element Plus 默认样式 */
.login-panel :deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  box-shadow: none;
  transition:
    border-color 0.3s,
    box-shadow 0.3s;
}

.login-panel :deep(.el-input__wrapper:hover) {
  border-color: rgba(0, 150, 255, 0.4);
}

.login-panel :deep(.el-input__wrapper.is-focus) {
  border-color: rgba(0, 150, 255, 0.6);
  box-shadow: 0 0 12px rgba(0, 150, 255, 0.3);
}

.login-panel :deep(.el-input__inner) {
  color: #e0e6f0;
}

.login-panel :deep(.el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.3);
}

.login-panel :deep(.el-input__prefix-inner .el-icon) {
  color: rgba(0, 180, 255, 0.5);
}

/* 登录按钮 */
.login-btn {
  width: 100%;
  margin-top: 16px;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 4px;
  border: none;
  border-radius: 2px;
  background: linear-gradient(135deg, #0066cc, #0088ff);
  color: #fff;
  cursor: pointer;
  transition:
    box-shadow 0.3s,
    transform 0.2s;
}

.login-btn:hover {
  box-shadow: 0 0 25px rgba(0, 136, 255, 0.5);
  transform: translateY(-1px);
}

.login-btn:active {
  transform: translateY(0);
}

/* 底部版权 */
.login-footer {
  position: fixed;
  bottom: 24px;
  left: 0;
  right: 0;
  text-align: center;
  color: rgba(255, 255, 255, 0.3);
  font-size: 12px;
  z-index: 1;
}

/* 主题切换按钮 — 右上角 */
.theme-switch {
  position: fixed;
  right: 20px;
  top: 12px;
  z-index: 2;
}

/* 响应式 */
@media screen and (max-width: 480px) {
  .login-panel {
    width: calc(100vw - 40px);
    padding: 28px 24px;
  }

  .login-title h2 {
    font-size: 20px;
  }
}
```

- [ ] **步骤 2：重写登录页模板和脚本**

修改 `src/views/login/index.vue`：

```vue
<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from "vue";
import Motion from "./utils/motion";
import { useRouter } from "vue-router";
import { message } from "@/utils/message";
import { loginRules } from "./utils/rule";
import { debounce } from "@pureadmin/utils";
import { useNav } from "@/layout/hooks/useNav";
import { useEventListener } from "@vueuse/core";
import type { FormInstance } from "element-plus";
import { useLayout } from "@/layout/hooks/useLayout";
import { useUserStoreHook } from "@/store/modules/user";
import { initRouter, getTopMenu } from "@/router/utils";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import { useDataThemeChange } from "@/layout/hooks/useDataThemeChange";
import { ParticleNetwork } from "./utils/particles";

import dayIcon from "@/assets/svg/day.svg?component";
import darkIcon from "@/assets/svg/dark.svg?component";
import Lock from "~icons/ri/lock-fill";
import User from "~icons/ri/user-3-fill";

defineOptions({
  name: "Login"
});

const router = useRouter();
const loading = ref(false);
const disabled = ref(false);
const ruleFormRef = ref<FormInstance>();

const { initStorage } = useLayout();
initStorage();

const { dataTheme, overallStyle, dataThemeChange } = useDataThemeChange();
dataThemeChange(overallStyle.value);
const { title } = useNav();

const ruleForm = reactive({
  username: "admin",
  password: "admin123"
});

// ---------- 粒子引擎 ----------
let particleNetwork: ParticleNetwork | null = null;

onMounted(() => {
  // 粒子引擎挂载到 #app 元素
  const appEl = document.getElementById("app");
  if (appEl) {
    particleNetwork = new ParticleNetwork(appEl);
    particleNetwork.start();
  }
});

onUnmounted(() => {
  particleNetwork?.destroy();
});

// ---------- 登录逻辑 ----------
const onLogin = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  await formEl.validate(valid => {
    if (valid) {
      loading.value = true;
      useUserStoreHook()
        .loginByUsername({
          username: ruleForm.username,
          password: ruleForm.password
        })
        .then(res => {
          if (res.success) {
            return initRouter().then(() => {
              disabled.value = true;
              router
                .push(getTopMenu(true).path)
                .then(() => {
                  message("登录成功", { type: "success" });
                })
                .finally(() => (disabled.value = false));
            });
          } else {
            message("登录失败", { type: "error" });
          }
        })
        .finally(() => (loading.value = false));
    }
  });
};

const immediateDebounce: any = debounce(
  formRef => onLogin(formRef),
  1000,
  true
);

useEventListener(document, "keydown", ({ code }) => {
  if (
    ["Enter", "NumpadEnter"].includes(code) &&
    !disabled.value &&
    !loading.value
  )
    immediateDebounce(ruleFormRef.value);
});
</script>

<template>
  <div class="select-none">
    <!-- 主题切换 -->
    <div class="theme-switch">
      <el-switch
        v-model="dataTheme"
        inline-prompt
        :active-icon="dayIcon"
        :inactive-icon="darkIcon"
        @change="dataThemeChange"
      />
    </div>

    <!-- 登录面板 -->
    <div class="login-wrapper">
      <div class="login-panel">
        <!-- 标题 -->
        <div class="login-title">
          <Motion>
            <h2>智慧城市数字孪生平台</h2>
          </Motion>
          <Motion :delay="80">
            <p>Smart City Digital Twin Platform</p>
          </Motion>
        </div>

        <!-- 表单 -->
        <el-form
          ref="ruleFormRef"
          :model="ruleForm"
          :rules="loginRules"
          size="large"
        >
          <Motion :delay="120">
            <el-form-item
              :rules="[
                {
                  required: true,
                  message: '请输入账号',
                  trigger: 'blur'
                }
              ]"
              prop="username"
            >
              <el-input
                v-model="ruleForm.username"
                clearable
                placeholder="账号"
                :prefix-icon="useRenderIcon(User)"
              />
            </el-form-item>
          </Motion>

          <Motion :delay="160">
            <el-form-item prop="password">
              <el-input
                v-model="ruleForm.password"
                clearable
                show-password
                placeholder="密码"
                :prefix-icon="useRenderIcon(Lock)"
              />
            </el-form-item>
          </Motion>

          <Motion :delay="220">
            <button
              class="login-btn"
              :disabled="disabled"
              @click="onLogin(ruleFormRef)"
            >
              <span v-if="loading">登 录 中...</span>
              <span v-else>登 录</span>
            </button>
          </Motion>
        </el-form>
      </div>

      <!-- 底部版权 -->
      <div class="login-footer">© 2026 智慧城市数字孪生平台</div>
    </div>
  </div>
</template>

<style scoped>
@import url("@/style/login.css");
</style>
```

- [ ] **步骤 3：验证 TypeScript 编译**

```bash
pnpm typecheck
```

确认 `index.vue` 无新增类型错误。

- [ ] **步骤 4：提交**

```bash
git add src/views/login/index.vue src/style/login.css
git commit -m "feat: 登录页改造为智慧城市数字孪生平台风格（玻璃面板+霓虹光效）"
```

---

### Task 3：清理旧资源

**文件：**

- 修改：`src/views/login/utils/static.ts`

**接口：**

- 使用：Task 2 已移除对 `static.ts` 的导入，此任务清理该文件本身

- [ ] **步骤 1：更新 static.ts**

```typescript
// 旧登录页静态资源（bg/avatar/illustration）已废弃
// 保留文件以便存量引用不报错，导出统一置空
export const bg = "";
export const avatar = "";
export const illustration = "";
```

- [ ] **步骤 2：验证 TypeScript 编译**

```bash
pnpm typecheck
```

- [ ] **步骤 3：提交**

```bash
git add src/views/login/utils/static.ts
git commit -m "chore: 清理旧登录页静态资源引用"
```

---
