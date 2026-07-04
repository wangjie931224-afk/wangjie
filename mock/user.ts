import { defineFakeRoute } from "vite-plugin-fake-server/client";

/** 模拟用户数据 */
const userList = [
  {
    id: 1,
    username: "admin",
    nickname: "超级管理员",
    email: "admin@example.com",
    avatar: "https://avatars.githubusercontent.com/u/44761321",
    role: "admin",
    status: true,
    createTime: "2024-01-15 10:30:00"
  },
  {
    id: 2,
    username: "zhangsan",
    nickname: "张三",
    email: "zhangsan@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan",
    role: "editor",
    status: true,
    createTime: "2024-02-20 14:22:00"
  },
  {
    id: 3,
    username: "lisi",
    nickname: "李四",
    email: "lisi@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=lisi",
    role: "editor",
    status: true,
    createTime: "2024-03-10 09:15:00"
  },
  {
    id: 4,
    username: "wangwu",
    nickname: "王五",
    email: "wangwu@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=wangwu",
    role: "user",
    status: false,
    createTime: "2024-03-18 16:45:00"
  },
  {
    id: 5,
    username: "zhaoliu",
    nickname: "赵六",
    email: "zhaoliu@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=zhaoliu",
    role: "user",
    status: true,
    createTime: "2024-04-05 11:00:00"
  },
  {
    id: 6,
    username: "sunqi",
    nickname: "孙七",
    email: "sunqi@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sunqi",
    role: "editor",
    status: false,
    createTime: "2024-04-22 08:30:00"
  },
  {
    id: 7,
    username: "zhouba",
    nickname: "周八",
    email: "zhouba@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=zhouba",
    role: "user",
    status: true,
    createTime: "2024-05-08 13:20:00"
  },
  {
    id: 8,
    username: "wujiu",
    nickname: "吴九",
    email: "wujiu@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=wujiu",
    role: "editor",
    status: true,
    createTime: "2024-05-25 17:10:00"
  },
  {
    id: 9,
    username: "zhengshi",
    nickname: "郑十",
    email: "zhengshi@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=zhengshi",
    role: "user",
    status: false,
    createTime: "2024-06-12 10:55:00"
  },
  {
    id: 10,
    username: "liuyi",
    nickname: "刘一",
    email: "liuyi@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=liuyi",
    role: "user",
    status: true,
    createTime: "2024-06-30 15:40:00"
  },
  {
    id: 11,
    username: "chener",
    nickname: "陈二",
    email: "chener@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=chener",
    role: "editor",
    status: true,
    createTime: "2024-07-14 09:25:00"
  },
  {
    id: 12,
    username: "huangsan",
    nickname: "黄三",
    email: "huangsan@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=huangsan",
    role: "user",
    status: false,
    createTime: "2024-07-28 14:50:00"
  },
  {
    id: 13,
    username: "linsi",
    nickname: "林四",
    email: "linsi@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=linsi",
    role: "editor",
    status: true,
    createTime: "2024-08-16 11:35:00"
  },
  {
    id: 14,
    username: "hewu",
    nickname: "何五",
    email: "hewu@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=hewu",
    role: "user",
    status: true,
    createTime: "2024-09-01 08:20:00"
  },
  {
    id: 15,
    username: "gaoliu",
    nickname: "高六",
    email: "gaoliu@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=gaoliu",
    role: "editor",
    status: false,
    createTime: "2024-09-20 16:05:00"
  },
  {
    id: 16,
    username: "tangqi",
    nickname: "唐七",
    email: "tangqi@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=tangqi",
    role: "user",
    status: true,
    createTime: "2024-10-08 10:10:00"
  },
  {
    id: 17,
    username: "weiba",
    nickname: "魏八",
    email: "weiba@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=weiba",
    role: "user",
    status: false,
    createTime: "2024-10-25 13:45:00"
  },
  {
    id: 18,
    username: "fengjiu",
    nickname: "冯九",
    email: "fengjiu@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=fengjiu",
    role: "editor",
    status: true,
    createTime: "2024-11-12 09:30:00"
  },
  {
    id: 19,
    username: "jiangshi",
    nickname: "姜十",
    email: "jiangshi@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=jiangshi",
    role: "user",
    status: true,
    createTime: "2024-12-05 11:20:00"
  },
  {
    id: 20,
    username: "root",
    nickname: "系统管理员",
    email: "root@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=root",
    role: "admin",
    status: true,
    createTime: "2025-01-01 00:00:00"
  }
];

let nextId = 21;

export default defineFakeRoute([
  {
    url: "/system/user/list",
    method: "get",
    response: ({ query }) => {
      const { username, role, page = 1, pageSize = 10 } = query;
      let filtered = [...userList];

      // 模糊搜索用户名
      if (username) {
        filtered = filtered.filter(
          u => u.username.includes(username) || u.nickname.includes(username)
        );
      }

      // 精确筛选角色
      if (role) {
        filtered = filtered.filter(u => u.role === role);
      }

      const total = filtered.length;
      const start = (Number(page) - 1) * Number(pageSize);
      const end = start + Number(pageSize);
      const list = filtered.slice(start, end);

      return {
        success: true,
        data: { list, total }
      };
    }
  },
  {
    url: "/system/user",
    method: "post",
    response: ({ body }) => {
      const newUser = {
        id: nextId++,
        ...body,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${body.username}`,
        createTime: new Date().toISOString().replace("T", " ").slice(0, 19)
      };
      userList.unshift(newUser);
      return {
        success: true,
        data: newUser
      };
    }
  },
  {
    url: "/system/user",
    method: "put",
    response: ({ body }) => {
      const index = userList.findIndex(u => u.id === body.id);
      if (index !== -1) {
        userList[index] = { ...userList[index], ...body };
        return {
          success: true,
          data: userList[index]
        };
      }
      return { success: false, data: null };
    }
  },
  {
    url: "/system/user/delete",
    method: "post",
    response: ({ body }) => {
      const { ids } = body;
      for (const id of ids) {
        const index = userList.findIndex(u => u.id === id);
        if (index !== -1) userList.splice(index, 1);
      }
      return { success: true };
    }
  },
  {
    url: "/system/user/status",
    method: "patch",
    response: ({ body }) => {
      const { id, status } = body;
      const user = userList.find(u => u.id === id);
      if (user) {
        user.status = status;
        return { success: true, data: user };
      }
      return { success: false, data: null };
    }
  }
]);
