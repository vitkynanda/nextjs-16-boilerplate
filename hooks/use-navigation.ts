"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { navigation } from "@/navigation";
import {
  markActiveNavigationItems,
  transformToTreeMenuItems,
  type NavigationItem,
  type TreeMenuItem,
} from "@/lib/navigation-transformer";

/**
 * Hook untuk mendapatkan navigation items dengan active state
 * berdasarkan current path
 */
export function useNavigation() {
  const pathname = usePathname();

  const activeNavigation = useMemo(() => {
    const flatNav = navigation.flat();
    return markActiveNavigationItems(flatNav, pathname);
  }, [pathname]);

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
  };
}

/**
 * Hook untuk check apakah path tertentu active
 */
export function useIsPathActive(path: string) {
  const pathname = usePathname();
  return pathname === path || pathname.startsWith(path + "/");
}
