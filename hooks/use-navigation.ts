"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { navigation as staticNavigation } from "@/navigation";
import {
  markActiveNavigationItems,
  transformToTreeMenuItems,
  transformMenuItemsToNavigationItems,
  type NavigationItem,
  type TreeMenuItem,
} from "@/lib/navigation-transformer";
import { useQuery } from "@tanstack/react-query";
import { rbacService } from "@/services/rbac-service";

/**
 * Hook untuk mendapatkan navigation items dengan active state
 * berdasarkan current path
 */
export function useNavigation() {
  const pathname = usePathname();

  const { data: menuItems, isLoading } = useQuery({
    queryKey: ["menus"],
    queryFn: rbacService.getMenus,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const activeNavigation = useMemo(() => {
    let navItems: NavigationItem[] = [];

    if (menuItems && menuItems.length > 0) {
      navItems = transformMenuItemsToNavigationItems(menuItems);
    } else {
      // Fallback to static navigation if no menus from API
      navItems = staticNavigation.flat();
    }

    return markActiveNavigationItems(navItems, pathname);
  }, [pathname, menuItems]);

  const treeMenuItems = useMemo(() => {
    return transformToTreeMenuItems(activeNavigation);
  }, [activeNavigation]);

  return {
    /** Navigation items dengan active state */
    navigation: activeNavigation,
    /** Tree menu items untuk sidebar */
    treeMenuItems,
    /** Current pathname */
    pathname,
    isLoading,
  };
}

/**
 * Hook untuk check apakah path tertentu active
 */
export function useIsPathActive(path: string) {
  const pathname = usePathname();
  return pathname === path || pathname.startsWith(path + "/");
}
