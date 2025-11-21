import {
  NAV_TYPE_TITLE,
  NAV_TYPE_ITEM,
  NAV_TYPE_COLLAPSE,
} from "@/constants/navigation";
import type { LucideIcon } from "lucide-react";
import { MenuItem } from "@/services/rbac-service";
import { getIcon } from "@/lib/icons";

/**
 * Navigation item structure from centralized navigation
 */
export interface NavigationItem {
  title: string;
  transKey: string;
  type: string;
  url?: string;
  icon?: LucideIcon;
  isActive?: boolean;
  badge?: string | number;
  childs?: NavigationItem[];
}

/**
 * Tree menu item structure for sidebar
 */
export interface TreeMenuItem {
  title: string;
  transKey: string;
  url?: string;
  icon?: LucideIcon;
  isActive?: boolean;
  badge?: string | number;
  items?: TreeMenuItem[];
  type?: string; // Untuk mengetahui tipe item (TITLE, COLLAPSE, ITEM, etc.)
}

/**
 * Search item structure
 */
export interface SearchItem {
  id: string;
  label: string;
  transKey?: string;
  icon?: LucideIcon;
  url: string;
}

/**
 * Transform navigation item to tree menu item for sidebar
 */
export function transformToTreeMenuItem(navItem: NavigationItem): TreeMenuItem {
  const hasChildren = navItem.childs && navItem.childs.length > 0;

  return {
    transKey: navItem.transKey,
    title: navItem.title,
    url: navItem.url, // Bisa undefined untuk TITLE atau COLLAPSE tanpa URL
    icon: navItem.icon,
    isActive: navItem.isActive,
    badge: navItem.badge,
    type: navItem.type, // Simpan type untuk render logic
    items: hasChildren
      ? navItem?.childs?.map(transformToTreeMenuItem)
      : undefined,
  };
}

/**
 * Transform navigation array to tree menu items
 */
export function transformToTreeMenuItems(
  navigation: NavigationItem[]
): TreeMenuItem[] {
  return navigation.map(transformToTreeMenuItem);
}

/**
 * Search group structure
 */
export interface SearchGroup {
  heading: string;
  transKey?: string;
  items: SearchItem[];
}

/**
 * Flatten navigation items for search
 */
export function flattenNavigationForSearch(
  items: NavigationItem[],
  onlyLeafNodes = true
): SearchItem[] {
  const result: SearchItem[] = [];

  function flatten(navItems: NavigationItem[]) {
    navItems.forEach((item) => {
      // Skip items without URL (TITLE, COLLAPSE tanpa URL, etc.)
      if (!item.url) {
        // Tapi tetap cek children nya
        if (item.childs && item.childs.length > 0) {
          flatten(item.childs);
        }
        return;
      }

      // Type guard: from this point, item.url is guaranteed to be string
      const itemUrl: string = item.url;
      const hasChildren = item.childs && item.childs.length > 0;

      if (!onlyLeafNodes || !hasChildren) {
        result.push({
          id: itemUrl,
          label: item.title,
          transKey: item.transKey,
          icon: item.icon,
          url: itemUrl,
        });
      }

      // Recursively flatten children
      if (hasChildren) {
        flatten(item.childs!);
      }
    });
  }

  flatten(items);
  return result;
}

/**
 * Group navigation items for search berdasarkan NAV_TYPE_TITLE
 */
export function groupNavigationForSearch(
  items: NavigationItem[],
  onlyLeafNodes = true
): SearchGroup[] {
  const groups: SearchGroup[] = [];
  let currentGroup: SearchGroup | null | any = null;

  function processItems(navItems: NavigationItem[]) {
    navItems.forEach((item) => {
      // Handle NAV_TYPE_TITLE - ini jadi heading group
      if (item.type === NAV_TYPE_TITLE) {
        // Save previous group jika ada
        if (currentGroup && currentGroup.items.length > 0) {
          groups.push(currentGroup);
        }
        // Start new group
        currentGroup = {
          heading: item.title,
          transKey: item.transKey,
          items: [],
        };
        return;
      }

      // Skip items without URL
      if (!item.url) {
        // Tapi tetap cek children nya
        if (item.childs && item.childs.length > 0) {
          processItems(item.childs);
        }
        return;
      }

      const itemUrl: string = item.url;
      const hasChildren = item.childs && item.childs.length > 0;

      // Add to current group
      if (!onlyLeafNodes || !hasChildren) {
        const searchItem: SearchItem = {
          id: itemUrl,
          label: item.title,
          transKey: item.transKey,
          icon: item.icon,
          url: itemUrl,
        };

        if (currentGroup) {
          currentGroup.items.push(searchItem);
        } else {
          // No group yet, create default
          currentGroup = {
            heading: "Menu",
            items: [searchItem],
          };
        }
      }

      // Recursively process children
      if (hasChildren) {
        processItems(item.childs!);
      }
    });
  }

  processItems(items);

  // Add last group if exists
  if (currentGroup?.items && currentGroup?.items?.length > 0) {
    groups.push(currentGroup);
  }

  return groups;
}

/**
 * Get active navigation path based on current URL
 */
export function getActiveNavigationPath(
  items: NavigationItem[],
  currentPath: string
): string[] {
  const path: string[] = [];

  function search(
    navItems: NavigationItem[],
    parentPath: string[] = []
  ): boolean {
    for (const item of navItems) {
      // Skip items tanpa URL
      if (!item.url) {
        if (item.childs && item.childs.length > 0) {
          if (search(item.childs, parentPath)) {
            return true;
          }
        }
        continue;
      }

      const currentItemPath = [...parentPath, item.url];

      if (item.url === currentPath) {
        path.push(...currentItemPath);
        return true;
      }

      if (item.childs && item.childs.length > 0) {
        if (search(item.childs, currentItemPath)) {
          return true;
        }
      }
    }
    return false;
  }

  search(items);
  return path;
}

/**
 * Mark navigation items as active based on current path
 * - Exact match untuk leaf items (items tanpa children)
 * - Path includes untuk parent items (untuk highlight hierarchy)
 */
export function markActiveNavigationItems(
  items: NavigationItem[],
  currentPath: string
): NavigationItem[] {
  return items.map((item) => {
    // Item tanpa URL tidak bisa active
    if (!item.url) {
      const hasChildren = item.childs && item.childs.length > 0;
      return {
        ...item,
        isActive: false,
        childs: hasChildren
          ? markActiveNavigationItems(item.childs!, currentPath)
          : undefined,
      };
    }

    const hasChildren = item.childs && item.childs.length > 0;

    // Untuk leaf items (tanpa children): exact match
    // Untuk parent items: path includes (agar parent juga highlight ketika child active)
    const isActive = hasChildren
      ? currentPath.startsWith(item.url) // Parent active jika path dimulai dengan URL nya
      : currentPath === item.url; // Leaf active hanya jika exact match

    return {
      ...item,
      isActive,
      childs: hasChildren
        ? markActiveNavigationItems(item.childs!, currentPath)
        : undefined,
    };
  });
}

/**
 * Breadcrumb item structure
 */
export interface BreadcrumbItem {
  title: string;
  type?: string;
  url: string;
  isLast: boolean;
}

/**
 * Get the first child URL from a navigation item recursively
 */
function getFirstChildUrl(item: NavigationItem): string | undefined {
  if (!item.childs || item.childs.length === 0) {
    return item.url;
  }

  // Recursively find the first leaf node
  for (const child of item.childs) {
    const childUrl = getFirstChildUrl(child);
    if (childUrl) {
      return childUrl;
    }
  }

  return item.url;
}

/**
 * Get breadcrumb trail for the current path
 */
export function getBreadcrumbsFromPath(
  items: NavigationItem[],
  currentPath: string
): BreadcrumbItem[] {
  const breadcrumbs: BreadcrumbItem[] = [];

  function search(navItems: NavigationItem[]): boolean {
    for (const item of navItems) {
      // Skip items tanpa URL (seperti TITLE)
      if (!item.url) {
        // Tetap cek children
        if (item.childs && item.childs.length > 0) {
          if (search(item.childs)) {
            return true;
          }
        }
        continue;
      }

      // Determine the URL for breadcrumb link
      // If item has children, link to the first child instead of parent
      const hasChildren = item.childs && item.childs.length > 0;
      const breadcrumbUrl = hasChildren
        ? getFirstChildUrl(item) || item.url
        : item.url;

      // Add current item to breadcrumbs (hanya yang punya URL)
      breadcrumbs.push({
        type: item.type,
        title: item.title,
        url: breadcrumbUrl,
        isLast: false,
      });

      // If this is the current path, we found it
      if (item.url === currentPath) {
        breadcrumbs[breadcrumbs.length - 1].isLast = true;
        return true;
      }

      // Search in children
      if (item.childs && item.childs.length > 0) {
        if (search(item.childs)) {
          return true;
        }
      }

      // Not found in this branch, remove from breadcrumbs
      breadcrumbs.pop();
    }
    return false;
  }

  search(items);
  return breadcrumbs;
}

/**
 * Get breadcrumb trail from URL segments (fallback when navigation structure is not available)
 */
export function getBreadcrumbsFromSegments(
  pathname: string,
  segmentLabels?: Record<string, string>
): BreadcrumbItem[] {
  // Remove leading/trailing slashes and split
  const segments = pathname.replace(/^\/|\/$/g, "").split("/");
  const breadcrumbs: BreadcrumbItem[] = [];

  segments.forEach((segment, index) => {
    const url = "/" + segments.slice(0, index + 1).join("/");
    const label = segmentLabels?.[segment] || formatSegmentLabel(segment);

    breadcrumbs.push({
      title: label,
      url,
      isLast: index === segments.length - 1,
    });
  });

  return breadcrumbs;
}

/**
 * Format segment label from URL slug
 */
function formatSegmentLabel(segment: string): string {
  return segment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Transform API MenuItems to NavigationItems
 */
export function transformMenuItemsToNavigationItems(
  menuItems: MenuItem[]
): NavigationItem[] {
  return menuItems.map((item) => {
    const hasChildren = item.children && item.children.length > 0;

    // Infer type
    let type = NAV_TYPE_ITEM;
    if (hasChildren) {
      type = NAV_TYPE_COLLAPSE;
    }
    // If it is a root item (no parent) and has no path, it might be a TITLE
    if (!item.parentId && !item.path && !item.icon) {
      type = NAV_TYPE_TITLE;
    }

    return {
      title: item.displayName,
      transKey: item.metadata?.transKey || item.name, // Use metadata.transKey if available, fallback to name
      type: type,
      url: item.path,
      icon: getIcon(item.icon),
      isActive: item.isActive,
      childs: hasChildren
        ? transformMenuItemsToNavigationItems(item.children!)
        : undefined,
    };
  });
}
