<script setup lang="ts">
import { ref, reactive, onMounted, nextTick, type Component } from "vue";
import { type FormInstance, type FormRules } from "element-plus";
import { message } from "@/utils/message";
import { PureTableBar } from "@/components/RePureTableBar";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import {
  type SysUserInfo,
  getUserList,
  createUser,
  updateUser,
  deleteUser,
  updateUserStatus
} from "@/api/system";

defineOptions({
  name: "SystemUser"
});

// ---------- 图标 ----------
import Search from "~icons/ep/search";
import Refresh from "~icons/ep/refresh";
import Plus from "~icons/ep/plus";
import User from "~icons/ep/user";
import Edit from "~icons/ep/edit";
import Delete from "~icons/ep/delete";

// ---------- 表格列定义 ----------
const columns: TableColumnList = [
  {
    label: "头像",
    slot: "avatar",
    width: 70
  },
  {
    label: "用户名",
    prop: "username",
    minWidth: 100
  },
  {
    label: "昵称",
    prop: "nickname",
    minWidth: 100
  },
  {
    label: "邮箱",
    prop: "email",
    minWidth: 160
  },
  {
    label: "角色",
    slot: "role",
    width: 100
  },
  {
    label: "状态",
    slot: "status",
    width: 100
  },
  {
    label: "创建时间",
    prop: "createTime",
    minWidth: 170
  },
  {
    label: "操作",
    slot: "operation",
    fixed: "right",
    width: 150
  }
];

// ---------- 角色映射 ----------
const roleMap: Record<
  string,
  { label: string; type: "" | "warning" | "danger" }
> = {
  admin: { label: "管理员", type: "danger" },
  editor: { label: "编辑者", type: "warning" },
  user: { label: "普通用户", type: "" }
};

const roleOptions = [
  { label: "管理员", value: "admin" },
  { label: "编辑者", value: "editor" },
  { label: "普通用户", value: "user" }
];

const defaultForm = {
  id: null as number | null,
  username: "",
  nickname: "",
  email: "",
  password: "",
  role: "user",
  status: true
};

// ---------- 搜索 ----------
const queryForm = reactive({
  username: "",
  role: "",
  page: 1,
  pageSize: 10
});

// ---------- 表格数据 ----------
const list = ref<SysUserInfo[]>([]);
const total = ref(0);
const loading = ref(false);

async function fetchData() {
  loading.value = true;
  try {
    const res = await getUserList({
      page: queryForm.page,
      pageSize: queryForm.pageSize,
      ...(queryForm.username && { username: queryForm.username }),
      ...(queryForm.role && { role: queryForm.role })
    });
    list.value = res.data.list;
    total.value = res.data.total;
  } catch {
    message("获取用户列表失败", { type: "error" });
  } finally {
    loading.value = false;
  }
}

function onSearch() {
  queryForm.page = 1;
  fetchData();
}

function onReset() {
  queryForm.username = "";
  queryForm.role = "";
  queryForm.page = 1;
  fetchData();
}

// ---------- 新增/编辑弹窗 ----------
const dialogVisible = ref(false);
const dialogTitle = ref("新增用户");
const isEdit = ref(false);
const formRef = ref<FormInstance>();
const submitLoading = ref(false);

const form = reactive({ ...defaultForm });

const formRules: FormRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 3, max: 20, message: "用户名长度在 3 到 20 个字符", trigger: "blur" }
  ],
  nickname: [{ required: true, message: "请输入昵称", trigger: "blur" }],
  email: [
    { required: true, message: "请输入邮箱", trigger: "blur" },
    { type: "email", message: "请输入正确的邮箱格式", trigger: "blur" }
  ],
  role: [{ required: true, message: "请选择角色", trigger: "change" }]
};

function handleAdd() {
  isEdit.value = false;
  dialogTitle.value = "新增用户";
  Object.assign(form, { ...defaultForm });
  dialogVisible.value = true;
  nextTick(() => formRef.value?.clearValidate());
}

function handleEdit(row: SysUserInfo) {
  isEdit.value = true;
  dialogTitle.value = "编辑用户";
  Object.assign(form, {
    id: row.id,
    username: row.username,
    nickname: row.nickname,
    email: row.email,
    password: "",
    role: row.role,
    status: row.status
  });
  dialogVisible.value = true;
  nextTick(() => formRef.value?.clearValidate());
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;

  submitLoading.value = true;
  try {
    const payload = {
      ...(isEdit.value && { id: form.id }),
      username: form.username,
      nickname: form.nickname,
      email: form.email,
      role: form.role,
      status: form.status,
      ...(!isEdit.value && { password: form.password })
    };
    const res = isEdit.value
      ? await updateUser(payload)
      : await createUser(payload);
    if (res.success) {
      message(isEdit.value ? "编辑成功" : "新增成功", { type: "success" });
      dialogVisible.value = false;
      fetchData();
    } else {
      message("操作失败", { type: "error" });
    }
  } catch {
    message("操作失败", { type: "error" });
  } finally {
    submitLoading.value = false;
  }
}

// ---------- 删除 ----------
async function handleDelete(row: SysUserInfo) {
  try {
    const res = await deleteUser({ ids: [row.id] });
    if (res.success) {
      message("删除成功", { type: "success" });
      // 如果当前页删空，回退一页
      if (list.value.length === 1 && queryForm.page > 1) {
        queryForm.page--;
      }
      fetchData();
    } else {
      message("删除失败", { type: "error" });
    }
  } catch {
    message("删除失败", { type: "error" });
  }
}

// ---------- 状态切换 ----------
async function handleStatusChange(row: SysUserInfo) {
  const newStatus = row.status;
  try {
    const res = await updateUserStatus({ id: row.id, status: newStatus });
    if (res.success) {
      message("状态更新成功", { type: "success" });
    } else {
      row.status = !newStatus;
      message("状态更新失败", { type: "error" });
    }
  } catch {
    row.status = !newStatus;
    message("状态更新失败", { type: "error" });
  }
}

// ---------- 分页 ----------
function handlePageChange(page: number) {
  queryForm.page = page;
  fetchData();
}

function handleSizeChange(size: number) {
  queryForm.pageSize = size;
  queryForm.page = 1;
  fetchData();
}

onMounted(() => {
  fetchData();
});
</script>

<template>
  <div class="p-4">
    <!-- 搜索区域 -->
    <div class="search-area">
      <span class="search-label">用户名</span>
      <el-input
        v-model="queryForm.username"
        placeholder="请输入用户名"
        clearable
        class="!w-[160px]"
        :prefix-icon="useRenderIcon(Search as Component)"
        @keyup.enter="onSearch"
      />
      <span class="search-label">角色</span>
      <el-select
        v-model="queryForm.role"
        placeholder="请选择"
        clearable
        class="!w-[120px]"
      >
        <el-option
          v-for="r in roleOptions"
          :key="r.value"
          :label="r.label"
          :value="r.value"
        />
      </el-select>
      <el-button
        type="primary"
        :icon="useRenderIcon(Search as Component)"
        @click="onSearch"
      >
        查询
      </el-button>
      <el-button :icon="useRenderIcon(Refresh as Component)" @click="onReset">
        重置
      </el-button>
      <div class="flex-1" />
      <el-button
        type="success"
        :icon="useRenderIcon(Plus as Component)"
        @click="handleAdd"
      >
        新增用户
      </el-button>
    </div>

    <!-- 表格 -->
    <PureTableBar title="用户管理" :columns="columns" @refresh="onSearch">
      <template v-slot="{ size, dynamicColumns }">
        <pure-table
          border
          adaptive
          :data="list"
          :columns="dynamicColumns"
          :size="size"
          :loading="loading"
          row-key="id"
        >
          <!-- 头像 -->
          <template #avatar="{ row }">
            <el-avatar :src="row.avatar" :size="32" />
          </template>
          <!-- 角色 -->
          <template #role="{ row }">
            <el-tag :type="roleMap[row.role]?.type ?? ''" size="small">
              {{ roleMap[row.role]?.label ?? row.role }}
            </el-tag>
          </template>
          <!-- 状态 -->
          <template #status="{ row }">
            <el-switch
              v-model="row.status"
              inline-prompt
              active-text="启用"
              inactive-text="禁用"
              @change="handleStatusChange(row)"
            />
          </template>
          <!-- 操作 -->
          <template #operation="{ row }">
            <el-button
              link
              type="primary"
              :icon="useRenderIcon(Edit as Component)"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-popconfirm
              title="确认删除该用户？"
              confirm-button-text="确认"
              cancel-button-text="取消"
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <el-button
                  link
                  type="danger"
                  :icon="useRenderIcon(Delete as Component)"
                >
                  删除
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </pure-table>
      </template>
    </PureTableBar>

    <!-- 分页 -->
    <div class="mt-4 flex justify-end">
      <el-pagination
        v-model:current-page="queryForm.page"
        v-model:page-size="queryForm.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="520px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            :prefix-icon="useRenderIcon(User as Component)"
          />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item
          v-if="!isEdit"
          label="密码"
          prop="password"
          :rules="[
            { required: true, message: '请输入密码', trigger: 'blur' },
            { min: 6, message: '密码至少6位', trigger: 'blur' }
          ]"
        >
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="请输入密码"
          />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select
            v-model="form.role"
            placeholder="请选择角色"
            class="w-full"
          >
            <el-option
              v-for="r in roleOptions"
              :key="r.value"
              :label="r.label"
              :value="r.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch
            v-model="form.status"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="submitLoading"
          @click="handleSubmit"
        >
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.search-area {
  display: flex;
  flex-wrap: nowrap;
  gap: 10px;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 16px;
  overflow-x: auto;
  background: var(--el-fill-color-lighter);
  border-radius: 6px;
}

.search-label {
  font-size: 14px;
  color: var(--el-text-color-regular);
  white-space: nowrap;
}

:deep(.el-switch__label) {
  font-size: 12px;
}
</style>
