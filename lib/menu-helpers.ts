import type { NavigationItem } from "@/lib/navigation-transformer";
import { getUserMenus, buildMenuTree } from "@/lib/rbac";
import * as LucideIcons from "lucide-react";
import type { LucideIcon } from "lucide-react";

// Type untuk menu dari database
export interface DBMenuItem {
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
  children?: DBMenuItem[];
}

/**
 * Convert menu dari database ke NavigationItem
 */
export function convertDBMenuToNavigationItem(
  dbMenu: DBMenuItem
): NavigationItem {
  // Get icon dari lucide-react
  let icon: LucideIcon | undefined;
  if (dbMenu.icon) {
    const iconName = dbMenu.icon as keyof typeof LucideIcons;
    icon = LucideIcons[iconName] as LucideIcon;
  }

  // Get metadata
  const metadata = dbMenu.metadata || {};
  const type = metadata.type || "NAV_TYPE_ITEM";
  const transKey = metadata.transKey || `navigation.${dbMenu.name}`;

  return {
    title: dbMenu.displayName,
    transKey,
    type,
    url: dbMenu.path || undefined,
    icon,
    isActive: dbMenu.isActive,
    badge: metadata.badge,
    childs: dbMenu.children
      ? dbMenu.children.map(convertDBMenuToNavigationItem)
      : undefined,
  };
}

/**
 * Get navigation items for user from database
 */
export async function getUserNavigation(
  userId: string
): Promise<NavigationItem[]> {
  // Get user menus from database
  const menus = await getUserMenus(userId);

  // Build tree structure
  const menuTree = buildMenuTree(menus);

  // Convert to NavigationItem
  return menuTree.map(convertDBMenuToNavigationItem);
}

/**
 * Merge database menus dengan static navigation
 * Fungsi ini berguna jika ingin combine menu dari database dengan menu static
 */
export function mergeNavigationItems(
  staticNav: NavigationItem[],
  dbNav: NavigationItem[]
): NavigationItem[] {
  // Simple merge - append db menus after static menus
  // Bisa dikustomisasi sesuai kebutuhan
  return [...staticNav, ...dbNav];
}

/**
 * Filter navigation berdasarkan user permissions
 * Ini alternatif jika tidak ingin full database-driven menu
 */
export function filterNavigationByPermissions(
  navigation: NavigationItem[],
  userPermissions: string[]
): NavigationItem[] {
  return navigation
    .map((item) => {
      // Filter children first
      const filteredChildren =
        item.childs && item.childs.length > 0
          ? filterNavigationByPermissions(item.childs, userPermissions)
          : undefined;

      // Keep item if it has children or no permission required
      return {
        ...item,
        childs: filteredChildren,
      };
    })
    .filter((item) => {
      // Keep title items
      if (item.type === "NAV_TYPE_TITLE") return true;

      // Keep items with children
      if (item.childs && item.childs.length > 0) return true;

      // Keep items without URL (separators, etc)
      if (!item.url) return true;

      // For items with URL, check permission
      // Ini bisa dikustomisasi sesuai logic permission checking
      return true;
    });
}
