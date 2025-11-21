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
import { useSession } from "@/hooks/use-session";

/**
 * Hook untuk mendapatkan navigation items dengan active state
 * berdasarkan current path
 */
export function useNavigation() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const userId = session?.user?.id;

  const { data: menuItems, isLoading } = useQuery({
    queryKey: ["menus", userId],
    queryFn: () =>
      userId ? rbacService.getUserMenus(userId) : Promise.resolve([]),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const activeNavigation = useMemo(() => {
    let navItems: NavigationItem[] = [];

    // If we have menu items from API (even empty array), use them
    if (menuItems) {
      navItems = transformMenuItemsToNavigationItems(menuItems);
    } else {
      // Fallback to static navigation ONLY if we haven't fetched anything yet
      // or if there is no user session (public access?)
      // But since this is dashboard, we probably want to show nothing or static if loading?
      // To avoid hydration mismatch, we should default to staticNavigation on server/initial render
      // and then switch to menuItems when available.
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
