import { db } from "@/db";
import {
  // user,
  role,
  permission,
  userRole,
  rolePermission,
  userPermission,
  menuItem,
  menuPermission,
  menuRole,
} from "@/db/schema";
import { eq, and, inArray } from "drizzle-orm";

// ==================== Permission Checking ====================

/**
 * Check if user has a specific permission
 * Priority: Direct user permissions > Role permissions
 */
export async function hasPermission(
  userId: string,
  permissionName: string
): Promise<boolean> {
  // Check direct user permission first (can grant or revoke)
  const directPermission = await db
    .select()
    .from(userPermission)
    .innerJoin(permission, eq(userPermission.permissionId, permission.id))
    .where(
      and(
        eq(userPermission.userId, userId),
        eq(permission.name, permissionName)
      )
    )
    .limit(1);

  // If direct permission exists, return its granted status
  if (directPermission.length > 0) {
    return directPermission[0].user_permission.granted;
  }

  // Check role-based permissions
  const rolePermissions = await db
    .select()
    .from(userRole)
    .innerJoin(rolePermission, eq(userRole.roleId, rolePermission.roleId))
    .innerJoin(permission, eq(rolePermission.permissionId, permission.id))
    .where(
      and(eq(userRole.userId, userId), eq(permission.name, permissionName))
    )
    .limit(1);

  return rolePermissions.length > 0;
}

/**
 * Check if user has multiple permissions (AND logic)
 */
export async function hasAllPermissions(
  userId: string,
  permissionNames: string[]
): Promise<boolean> {
  const results = await Promise.all(
    permissionNames.map((name) => hasPermission(userId, name))
  );
  return results.every((result) => result === true);
}

/**
 * Check if user has any of the permissions (OR logic)
 */
export async function hasAnyPermission(
  userId: string,
  permissionNames: string[]
): Promise<boolean> {
  const results = await Promise.all(
    permissionNames.map((name) => hasPermission(userId, name))
  );
  return results.some((result) => result === true);
}

/**
 * Get all permissions for a user
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
  // Get role permissions
  const rolePerms = await db
    .select({ name: permission.name })
    .from(userRole)
    .innerJoin(rolePermission, eq(userRole.roleId, rolePermission.roleId))
    .innerJoin(permission, eq(rolePermission.permissionId, permission.id))
    .where(eq(userRole.userId, userId));

  // Get direct user permissions
  const directPerms = await db
    .select({
      name: permission.name,
      granted: userPermission.granted,
    })
    .from(userPermission)
    .innerJoin(permission, eq(userPermission.permissionId, permission.id))
    .where(eq(userPermission.userId, userId));

  // Build permission set from roles
  const permissionSet = new Set(rolePerms.map((p) => p.name));

  // Apply direct permissions (grant or revoke)
  for (const perm of directPerms) {
    if (perm.granted) {
      permissionSet.add(perm.name);
    } else {
      permissionSet.delete(perm.name);
    }
  }

  return Array.from(permissionSet);
}

// ==================== Role Checking ====================

/**
 * Check if user has a specific role
 */
export async function hasRole(
  userId: string,
  roleName: string
): Promise<boolean> {
  const userRoles = await db
    .select()
    .from(userRole)
    .innerJoin(role, eq(userRole.roleId, role.id))
    .where(and(eq(userRole.userId, userId), eq(role.name, roleName)))
    .limit(1);

  return userRoles.length > 0;
}

/**
 * Check if user has any of the roles
 */
export async function hasAnyRole(
  userId: string,
  roleNames: string[]
): Promise<boolean> {
  const userRoles = await db
    .select()
    .from(userRole)
    .innerJoin(role, eq(userRole.roleId, role.id))
    .where(and(eq(userRole.userId, userId), inArray(role.name, roleNames)))
    .limit(1);

  return userRoles.length > 0;
}

/**
 * Get all roles for a user
 */
export async function getUserRoles(userId: string) {
  const roles = await db
    .select({
      id: role.id,
      name: role.name,
      displayName: role.displayName,
      description: role.description,
    })
    .from(userRole)
    .innerJoin(role, eq(userRole.roleId, role.id))
    .where(eq(userRole.userId, userId));

  return roles;
}

// ==================== Menu Access ====================

/**
 * Get accessible menus for a user based on roles and permissions
 */
export async function getUserMenus(userId: string) {
  // Get user's roles
  const roles = await getUserRoles(userId);
  const roleIds = roles.map((r) => r.id);

  if (roleIds.length === 0) {
    return [];
  }

  // Get menus accessible by user's roles
  const roleMenus = await db
    .select({
      id: menuItem.id,
      name: menuItem.name,
      displayName: menuItem.displayName,
      description: menuItem.description,
      path: menuItem.path,
      icon: menuItem.icon,
      order: menuItem.order,
      parentId: menuItem.parentId,
      isActive: menuItem.isActive,
      isExternal: menuItem.isExternal,
      metadata: menuItem.metadata,
    })
    .from(menuRole)
    .innerJoin(menuItem, eq(menuRole.menuId, menuItem.id))
    .where(and(inArray(menuRole.roleId, roleIds), eq(menuItem.isActive, true)));

  // Get menus accessible by user's permissions
  const userPermissions = await getUserPermissions(userId);

  if (userPermissions.length === 0) {
    return roleMenus;
  }

  const permIds = await db
    .select({ id: permission.id })
    .from(permission)
    .where(inArray(permission.name, userPermissions));

  const permissionMenus = await db
    .select({
      id: menuItem.id,
      name: menuItem.name,
      displayName: menuItem.displayName,
      description: menuItem.description,
      path: menuItem.path,
      icon: menuItem.icon,
      order: menuItem.order,
      parentId: menuItem.parentId,
      isActive: menuItem.isActive,
      isExternal: menuItem.isExternal,
      metadata: menuItem.metadata,
    })
    .from(menuPermission)
    .innerJoin(menuItem, eq(menuPermission.menuId, menuItem.id))
    .where(
      and(
        inArray(
          menuPermission.permissionId,
          permIds.map((p) => p.id)
        ),
        eq(menuItem.isActive, true)
      )
    );

  // Combine and deduplicate menus
  const menuMap = new Map();
  [...roleMenus, ...permissionMenus].forEach((menu) => {
    menuMap.set(menu.id, menu);
  });

  return Array.from(menuMap.values()).sort((a, b) => a.order - b.order);
}

/**
 * Check if user can access a specific menu
 */
export async function canAccessMenu(
  userId: string,
  menuId: string
): Promise<boolean> {
  const menus = await getUserMenus(userId);
  return menus.some((menu) => menu.id === menuId);
}

/**
 * Build hierarchical menu structure
 */
export function buildMenuTree(menus: any[]) {
  const menuMap = new Map();
  const rootMenus: any[] = [];

  // Create menu map
  menus.forEach((menu) => {
    menuMap.set(menu.id, { ...menu, children: [] });
  });

  // Build tree
  menus.forEach((menu) => {
    if (menu.parentId) {
      const parent = menuMap.get(menu.parentId);
      if (parent) {
        parent.children.push(menuMap.get(menu.id));
      }
    } else {
      rootMenus.push(menuMap.get(menu.id));
    }
  });

  return rootMenus;
}

// ==================== Role & Permission Management ====================

/**
 * Assign role to user
 */
export async function assignRole(userId: string, roleId: string) {
  await db
    .insert(userRole)
    .values({
      userId,
      roleId,
    })
    .onConflictDoNothing();
}

/**
 * Remove role from user
 */
export async function removeRole(userId: string, roleId: string) {
  await db
    .delete(userRole)
    .where(and(eq(userRole.userId, userId), eq(userRole.roleId, roleId)));
}

/**
 * Grant permission directly to user
 */
export async function grantPermission(userId: string, permissionId: string) {
  await db
    .insert(userPermission)
    .values({
      userId,
      permissionId,
      granted: true,
    })
    .onConflictDoUpdate({
      target: [userPermission.userId, userPermission.permissionId],
      set: { granted: true },
    });
}

/**
 * Revoke permission from user (override role permission)
 */
export async function revokePermission(userId: string, permissionId: string) {
  await db
    .insert(userPermission)
    .values({
      userId,
      permissionId,
      granted: false,
    })
    .onConflictDoUpdate({
      target: [userPermission.userId, userPermission.permissionId],
      set: { granted: false },
    });
}

/**
 * Remove direct permission (let role permissions take effect)
 */
export async function removePermission(userId: string, permissionId: string) {
  await db
    .delete(userPermission)
    .where(
      and(
        eq(userPermission.userId, userId),
        eq(userPermission.permissionId, permissionId)
      )
    );
}

/**
 * Assign permission to role
 */
export async function assignPermissionToRole(
  roleId: string,
  permissionId: string
) {
  await db
    .insert(rolePermission)
    .values({
      roleId,
      permissionId,
    })
    .onConflictDoNothing();
}

/**
 * Remove permission from role
 */
export async function removePermissionFromRole(
  roleId: string,
  permissionId: string
) {
  await db
    .delete(rolePermission)
    .where(
      and(
        eq(rolePermission.roleId, roleId),
        eq(rolePermission.permissionId, permissionId)
      )
    );
}
