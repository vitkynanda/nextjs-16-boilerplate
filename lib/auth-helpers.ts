import { auth } from "./auth";
import { headers } from "next/headers";
import {
  hasRole,
  hasAnyRole,
  // hasPermission,
  hasAllPermissions,
  hasAnyPermission,
  getUserRoles,
  getUserPermissions,
  getUserMenus,
} from "./rbac";

export async function getSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session;
}

export async function requireAuth() {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  return session;
}

/**
 * Require user to have specific role(s)
 * @param roleNames - Single role name or array of role names
 * @param requireAll - If true, user must have all roles. If false (default), user must have at least one role
 */
export async function requireRole(
  roleNames: string | string[],
  requireAll: boolean = false
) {
  const session = await requireAuth();
  const roles = Array.isArray(roleNames) ? roleNames : [roleNames];

  if (requireAll) {
    // User must have ALL roles
    for (const roleName of roles) {
      const hasRoleResult = await hasRole(session.user.id, roleName);
      if (!hasRoleResult) {
        throw new Error(`Forbidden: Missing required role '${roleName}'`);
      }
    }
  } else {
    // User must have at least ONE role
    const hasAnyRoleResult = await hasAnyRole(session.user.id, roles);
    if (!hasAnyRoleResult) {
      throw new Error(`Forbidden: Missing required role(s)`);
    }
  }

  return session;
}

/**
 * Require user to have specific permission(s)
 * @param permissionNames - Single permission name or array of permission names
 * @param requireAll - If true, user must have all permissions. If false (default), user must have at least one permission
 */
export async function requirePermission(
  permissionNames: string | string[],
  requireAll: boolean = false
) {
  const session = await requireAuth();
  const permissions = Array.isArray(permissionNames)
    ? permissionNames
    : [permissionNames];

  if (requireAll) {
    // User must have ALL permissions
    const hasAllPerms = await hasAllPermissions(session.user.id, permissions);
    if (!hasAllPerms) {
      throw new Error("Forbidden: Missing required permission(s)");
    }
  } else {
    // User must have at least ONE permission
    const hasAnyPerm = await hasAnyPermission(session.user.id, permissions);
    if (!hasAnyPerm) {
      throw new Error("Forbidden: Missing required permission(s)");
    }
  }

  return session;
}

/**
 * Shortcut for requiring admin role
 */
export async function requireAdmin() {
  return requireRole("admin");
}

/**
 * Get current user with their roles
 */
export async function getCurrentUserWithRoles() {
  const session = await requireAuth();
  const roles = await getUserRoles(session.user.id);

  return {
    ...session,
    roles,
  };
}

/**
 * Get current user with their permissions
 */
export async function getCurrentUserWithPermissions() {
  const session = await requireAuth();
  const permissions = await getUserPermissions(session.user.id);

  return {
    ...session,
    permissions,
  };
}

/**
 * Get current user with their accessible menus
 */
export async function getCurrentUserWithMenus() {
  const session = await requireAuth();
  const menus = await getUserMenus(session.user.id);

  return {
    ...session,
    menus,
  };
}

/**
 * Get current user with full RBAC data
 */
export async function getCurrentUserWithRBAC() {
  const session = await requireAuth();
  const [roles, permissions, menus] = await Promise.all([
    getUserRoles(session.user.id),
    getUserPermissions(session.user.id),
    getUserMenus(session.user.id),
  ]);

  return {
    ...session,
    roles,
    permissions,
    menus,
  };
}
