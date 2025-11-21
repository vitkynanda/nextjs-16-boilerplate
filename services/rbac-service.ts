import { apiClient } from "@/lib/http-client";

export interface Role {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  isSystem: boolean;
}

export interface Permission {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  resource: string;
  action: string;
}

export interface MenuItem {
  id: string;
  name: string;
  displayName: string;
  path?: string;
  icon?: string;
  order: number;
  parentId?: string;
  isActive: boolean;
  isExternal: boolean;
  metadata?: Record<string, any>;
  children?: MenuItem[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  roles: { role: Role }[];
}

export const rbacService = {
  getRoles: async () => {
    const response = await apiClient.get<Role[]>("/rbac/roles");
    return response.data;
  },
  createRole: async (data: Partial<Role>) => {
    const response = await apiClient.post<Role>("/rbac/roles", data);
    return response.data;
  },
  getPermissions: async () => {
    const response = await apiClient.get<Permission[]>("/rbac/permissions");
    return response.data;
  },
  createPermission: async (data: Partial<Permission>) => {
    const response = await apiClient.post<Permission>(
      "/rbac/permissions",
      data
    );
    return response.data;
  },
  getMenus: async () => {
    const response = await apiClient.get<MenuItem[]>("/rbac/menus");
    return response.data;
  },
  createMenu: async (data: Partial<MenuItem>) => {
    const response = await apiClient.post<MenuItem>("/rbac/menus", data);
    return response.data;
  },
  getUsers: async () => {
    const response = await apiClient.get<User[]>("/rbac/users");
    return response.data;
  },
};
