"use client";

import { ReactNode } from "react";
import {
  useHasRole,
  useHasAnyRole,
  useHasAllRoles,
  useHasPermission,
  useHasAnyPermission,
  useHasAllPermissions,
} from "@/hooks/use-rbac";

// ==================== Role-based Components ====================

interface CanProps {
  children: ReactNode;
  fallback?: ReactNode;
  showLoading?: boolean;
  loadingComponent?: ReactNode;
}

/**
 * Component to show content only if user has a specific role
 */
export function CanRole({
  children,
  role,
  fallback = null,
  showLoading = false,
  loadingComponent = null,
}: CanProps & { role: string }) {
  const { hasRole, isLoading } = useHasRole(role);

  if (isLoading && showLoading) {
    return <>{loadingComponent}</>;
  }

  return hasRole ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component to show content only if user has any of the specified roles
 */
export function CanAnyRole({
  children,
  roles,
  fallback = null,
  showLoading = false,
  loadingComponent = null,
}: CanProps & { roles: string[] }) {
  const { hasAnyRole, isLoading } = useHasAnyRole(roles);

  if (isLoading && showLoading) {
    return <>{loadingComponent}</>;
  }

  return hasAnyRole ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component to show content only if user has all of the specified roles
 */
export function CanAllRoles({
  children,
  roles,
  fallback = null,
  showLoading = false,
  loadingComponent = null,
}: CanProps & { roles: string[] }) {
  const { hasAllRoles, isLoading } = useHasAllRoles(roles);

  if (isLoading && showLoading) {
    return <>{loadingComponent}</>;
  }

  return hasAllRoles ? <>{children}</> : <>{fallback}</>;
}

// ==================== Permission-based Components ====================

/**
 * Component to show content only if user has a specific permission
 */
export function Can({
  children,
  permission,
  fallback = null,
  showLoading = false,
  loadingComponent = null,
}: CanProps & { permission: string }) {
  const { hasPermission, isLoading } = useHasPermission(permission);

  if (isLoading && showLoading) {
    return <>{loadingComponent}</>;
  }

  return hasPermission ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component to show content only if user has any of the specified permissions
 */
export function CanAny({
  children,
  permissions,
  fallback = null,
  showLoading = false,
  loadingComponent = null,
}: CanProps & { permissions: string[] }) {
  const { hasAnyPermission, isLoading } = useHasAnyPermission(permissions);

  if (isLoading && showLoading) {
    return <>{loadingComponent}</>;
  }

  return hasAnyPermission ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component to show content only if user has all of the specified permissions
 */
export function CanAll({
  children,
  permissions,
  fallback = null,
  showLoading = false,
  loadingComponent = null,
}: CanProps & { permissions: string[] }) {
  const { hasAllPermissions, isLoading } = useHasAllPermissions(permissions);

  if (isLoading && showLoading) {
    return <>{loadingComponent}</>;
  }

  return hasAllPermissions ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component to show content only if user CANNOT perform an action
 */
export function Cannot({
  children,
  permission,
  fallback = null,
  showLoading = false,
  loadingComponent = null,
}: CanProps & { permission: string }) {
  const { hasPermission, isLoading } = useHasPermission(permission);

  if (isLoading && showLoading) {
    return <>{loadingComponent}</>;
  }

  return !hasPermission ? <>{children}</> : <>{fallback}</>;
}
