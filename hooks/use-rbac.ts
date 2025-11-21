"use client";

import { useSession } from "./use-session";
import { useQuery } from "@tanstack/react-query";

// ==================== Types ====================

export interface Role {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
}

export interface MenuItem {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  path: string | null;
  icon: string | null;
  order: number;
  parentId: string | null;
  isActive: boolean;
  isExternal: boolean;
  metadata: any;
  children?: MenuItem[];
}

// ==================== API Calls ====================

async function fetchUserRoles(userId: string): Promise<Role[]> {
  const response = await fetch(`/api/rbac/users/${userId}/roles`);
  if (!response.ok) throw new Error("Failed to fetch user roles");
  return response.json();
}

async function fetchUserPermissions(userId: string): Promise<string[]> {
  const response = await fetch(`/api/rbac/users/${userId}/permissions`);
  if (!response.ok) throw new Error("Failed to fetch user permissions");
  return response.json();
}

async function fetchUserMenus(userId: string): Promise<MenuItem[]> {
  const response = await fetch(`/api/rbac/users/${userId}/menus`);
  if (!response.ok) throw new Error("Failed to fetch user menus");
  return response.json();
}

// ==================== Hooks ====================

/**
 * Hook to get user's roles
 */
export function useRoles() {
  const { data: session, isPending: isSessionPending } = useSession();

  const { data: roles, isLoading: isRolesLoading, error } = useQuery({
    queryKey: ["user-roles", session?.user?.id],
    queryFn: () => fetchUserRoles(session!.user.id),
    enabled: !!session?.user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    roles: roles || [],
    isLoading: isSessionPending || isRolesLoading,
    error,
  };
}

/**
 * Hook to get user's permissions
 */
export function usePermissions() {
  const { data: session, isPending: isSessionPending } = useSession();

  const { data: permissions, isLoading: isPermissionsLoading, error } = useQuery({
    queryKey: ["user-permissions", session?.user?.id],
    queryFn: () => fetchUserPermissions(session!.user.id),
    enabled: !!session?.user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    permissions: permissions || [],
    isLoading: isSessionPending || isPermissionsLoading,
    error,
  };
}

/**
 * Hook to get user's accessible menus
 */
export function useMenus() {
  const { data: session, isPending: isSessionPending } = useSession();

  const { data: menus, isLoading: isMenusLoading, error } = useQuery({
    queryKey: ["user-menus", session?.user?.id],
    queryFn: () => fetchUserMenus(session!.user.id),
    enabled: !!session?.user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    menus: menus || [],
    isLoading: isSessionPending || isMenusLoading,
    error,
  };
}

/**
 * Hook to check if user has a specific role
 */
export function useHasRole(roleName: string) {
  const { roles, isLoading } = useRoles();

  return {
    hasRole: roles.some(role => role.name === roleName),
    isLoading,
  };
}

/**
 * Hook to check if user has any of the specified roles
 */
export function useHasAnyRole(roleNames: string[]) {
  const { roles, isLoading } = useRoles();

  return {
    hasAnyRole: roles.some(role => roleNames.includes(role.name)),
    isLoading,
  };
}

/**
 * Hook to check if user has all of the specified roles
 */
export function useHasAllRoles(roleNames: string[]) {
  const { roles, isLoading } = useRoles();

  return {
    hasAllRoles: roleNames.every(roleName =>
      roles.some(role => role.name === roleName)
    ),
    isLoading,
  };
}

/**
 * Hook to check if user has a specific permission
 */
export function useHasPermission(permissionName: string) {
  const { permissions, isLoading } = usePermissions();

  return {
    hasPermission: permissions.includes(permissionName),
    isLoading,
  };
}

/**
 * Hook to check if user has any of the specified permissions
 */
export function useHasAnyPermission(permissionNames: string[]) {
  const { permissions, isLoading } = usePermissions();

  return {
    hasAnyPermission: permissionNames.some(name => permissions.includes(name)),
    isLoading,
  };
}

/**
 * Hook to check if user has all of the specified permissions
 */
export function useHasAllPermissions(permissionNames: string[]) {
  const { permissions, isLoading } = usePermissions();

  return {
    hasAllPermissions: permissionNames.every(name => permissions.includes(name)),
    isLoading,
  };
}

/**
 * Hook to check if user can access a specific menu
 */
export function useCanAccessMenu(menuName: string) {
  const { menus, isLoading } = useMenus();

  const canAccess = (items: MenuItem[], name: string): boolean => {
    for (const item of items) {
      if (item.name === name) return true;
      if (item.children && canAccess(item.children, name)) return true;
    }
    return false;
  };

  return {
    canAccess: canAccess(menus, menuName),
    isLoading,
  };
}

/**
 * Hook for complete RBAC data
 */
export function useRBAC() {
  const { roles, isLoading: isRolesLoading } = useRoles();
  const { permissions, isLoading: isPermissionsLoading } = usePermissions();
  const { menus, isLoading: isMenusLoading } = useMenus();

  return {
    roles,
    permissions,
    menus,
    isLoading: isRolesLoading || isPermissionsLoading || isMenusLoading,
    hasRole: (roleName: string) => roles.some(role => role.name === roleName),
    hasAnyRole: (roleNames: string[]) => roles.some(role => roleNames.includes(role.name)),
    hasAllRoles: (roleNames: string[]) => roleNames.every(roleName =>
      roles.some(role => role.name === roleName)
    ),
    hasPermission: (permissionName: string) => permissions.includes(permissionName),
    hasAnyPermission: (permissionNames: string[]) => permissionNames.some(name => permissions.includes(name)),
    hasAllPermissions: (permissionNames: string[]) => permissionNames.every(name => permissions.includes(name)),
  };
}
