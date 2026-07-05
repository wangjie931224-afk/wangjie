<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch } from "vue";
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
import ArrowRight from "~icons/ep/right";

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
  const appEl = document.getElementById("app");
  if (appEl) {
    particleNetwork = new ParticleNetwork(appEl, dataTheme.value);
    particleNetwork.start();
  }
});

// 监听主题切换，同步更新粒子引擎
watch(dataTheme, darkMode => {
  particleNetwork?.setTheme(darkMode);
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
            <div class="login-logo">
              <span>🏙️</span>
            </div>
          </Motion>
          <Motion :delay="60">
            <h2>智慧城市数字孪生平台</h2>
          </Motion>
          <Motion :delay="100">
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
              <span v-else class="btn-text">
                登 录
                <component :is="useRenderIcon(ArrowRight)" class="btn-arrow" />
              </span>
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
