import { apiClient } from "@/lib/http-client";

export interface Role {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  isSystem: boolean;
  permissions?: { permission: Permission }[];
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
  roles?: { role: Role }[];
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
  getUserMenus: async (userId: string) => {
    const response = await apiClient.get<MenuItem[]>(
      `/rbac/users/${userId}/menus`
    );
    return response.data;
  },
  createMenu: async (data: Partial<MenuItem>) => {
    const response = await apiClient.post<MenuItem>("/rbac/menus", data);
    return response.data;
  },
  updateMenu: async (
    id: string,
    data: Partial<MenuItem> & { roles?: string[] }
  ) => {
    const response = await apiClient.put<MenuItem>(`/rbac/menus/${id}`, data);
    return response.data;
  },
  deleteMenu: async (id: string) => {
    const response = await apiClient.delete(`/rbac/menus/${id}`);
    return response.data;
  },
  getUsers: async () => {
    const response = await apiClient.get<User[]>("/rbac/users");
    return response.data;
  },
  updateUser: async (id: string, data: { roles: string[] }) => {
    const response = await apiClient.put(`/rbac/users/${id}`, data);
    return response.data;
  },
  updateRole: async (
    id: string,
    data: Partial<Role> & { permissions?: string[] }
  ) => {
    const response = await apiClient.put<Role>(`/rbac/roles/${id}`, data);
    return response.data;
  },
  deleteRole: async (id: string) => {
    const response = await apiClient.delete(`/rbac/roles/${id}`);
    return response.data;
  },
  updatePermission: async (id: string, data: Partial<Permission>) => {
    const response = await apiClient.put<Permission>(
      `/rbac/permissions/${id}`,
      data
    );
    return response.data;
  },
  deletePermission: async (id: string) => {
    const response = await apiClient.delete(`/rbac/permissions/${id}`);
    return response.data;
  },
};
