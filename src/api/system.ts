import { http } from "@/utils/http";

export interface SysUserInfo {
  id: number;
  username: string;
  nickname: string;
  email: string;
  avatar: string;
  role: string;
  status: boolean;
  createTime: string;
}

export interface SysUserQuery {
  page: number;
  pageSize: number;
  username?: string;
  role?: string;
}

export interface SysUserListResult {
  list: SysUserInfo[];
  total: number;
}

/** 通用响应包装 */
interface ApiResponse<T> {
  success: boolean;
  data: T;
}

/** 获取用户列表 */
export const getUserList = (params: SysUserQuery) => {
  return http.get<ApiResponse<SysUserListResult>>("/system/user/list", {
    params
  });
};

/** 新增用户 */
export const createUser = (data: Partial<SysUserInfo>) => {
  return http.post<ApiResponse<SysUserInfo>>("/system/user", { data });
};

/** 编辑用户 */
export const updateUser = (data: Partial<SysUserInfo>) => {
  return http.request<ApiResponse<SysUserInfo>>("put", "/system/user", {
    data
  });
};

/** 删除用户 */
export const deleteUser = (data: { ids: number[] }) => {
  return http.request<ApiResponse<null>>("post", "/system/user/delete", {
    data
  });
};

/** 修改用户状态 */
export const updateUserStatus = (data: { id: number; status: boolean }) => {
  return http.request<ApiResponse<SysUserInfo>>(
    "patch",
    "/system/user/status",
    { data }
  );
};
