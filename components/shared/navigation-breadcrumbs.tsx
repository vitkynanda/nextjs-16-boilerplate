"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { navigation } from "@/navigation";
import {
  getBreadcrumbsFromPath,
  getBreadcrumbsFromSegments,
  type BreadcrumbItem as BreadcrumbItemType,
} from "@/lib/navigation-transformer";

interface NavigationBreadcrumbsProps {
  /**
   * Custom breadcrumb items (overrides automatic generation)
   */
  items?: BreadcrumbItemType[];
  /**
   * Show home icon as first item
   */
  showHome?: boolean;
  /**
   * Home URL (default: "/")
   */
  homeUrl?: string;
  /**
   * Custom segment labels when using URL-based breadcrumbs
   */
  segmentLabels?: Record<string, string>;
  /**
   * Use URL segments instead of navigation structure
   */
  useSegments?: boolean;
  /**
   * Maximum number of items to show (adds ellipsis for overflow)
   */
  maxItems?: number;
  /**
   * Custom separator component
   */
  separator?: React.ReactNode;
  /**
   * Class name for the breadcrumb container
   */
  className?: string;
}

export function NavigationBreadcrumbs({
  items: customItems,
  showHome = false,
  homeUrl = "/",
  segmentLabels,
  useSegments = false,
  maxItems = 10,
  separator,
  className,
}: NavigationBreadcrumbsProps) {
  const pathname = usePathname();

  // Generate breadcrumbs
  const breadcrumbItems = React.useMemo(() => {
    // Use custom items if provided
    if (customItems) {
      return customItems;
    }

    // Use URL segments if requested
    if (useSegments) {
      return getBreadcrumbsFromSegments(pathname, segmentLabels);
    }

    // Use navigation structure (default)
    return getBreadcrumbsFromPath(navigation.flat(), pathname);
  }, [pathname, customItems, useSegments, segmentLabels]);

  // Add home item if requested
  const items = React.useMemo(() => {
    if (showHome && breadcrumbItems.length > 0) {
      return [
        {
          title: "Home",
          url: homeUrl,
          isLast: false,
        },
        ...breadcrumbItems.map((item, index) => ({
          ...item,
          isLast: index === breadcrumbItems.length - 1,
        })),
      ];
    }
    return breadcrumbItems;
  }, [breadcrumbItems, showHome, homeUrl]);

  // Handle max items with ellipsis
  const displayItems = React.useMemo(() => {
    if (!maxItems || items.length <= maxItems) {
      return items;
    }

    // Keep first item, last item, and fill middle with ellipsis
    const first = items[0];
    const last = items[items.length - 1];
    const middle = items.slice(1, -1);
    const remainingSlots = maxItems - 2; // -2 for first and last

    if (remainingSlots <= 0) {
      return [first, last];
    }

    // Show last N items before the final item
    const visibleMiddle = middle.slice(-remainingSlots);

    return [first, ...visibleMiddle, last];
  }, [items, maxItems]);

  // Don't render if no items
  if (displayItems.length === 0) {
    return null;
  }

  const defaultSeparator = separator ?? (
    <ChevronRight className="h-3.5 w-3.5" />
  );

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList>
        {displayItems.map((item, index) => {
          const isHome = showHome && index === 0;
          const showSeparator = index < displayItems.length - 1;
          return (
            <React.Fragment key={index}>
              <BreadcrumbItem>
                {item.isLast ? (
                  <BreadcrumbPage>
                    {isHome ? <Home className="h-4 w-4" /> : item.title}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={item.url}>
                      {isHome ? <Home className="h-4 w-4" /> : item.title}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {showSeparator && (
                <BreadcrumbSeparator>{defaultSeparator}</BreadcrumbSeparator>
              )}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

/**
 * Compact breadcrumbs variant for mobile/small screens
 * Shows only home icon (if multiple items) and current page
 */
export function CompactBreadcrumbs({
  items: customItems,
  homeUrl = "/",
  segmentLabels,
  useSegments = false,
  className,
}: Omit<NavigationBreadcrumbsProps, "showHome" | "maxItems" | "separator">) {
  const pathname = usePathname();

  // Generate breadcrumbs using the same logic as NavigationBreadcrumbs
  const breadcrumbItems = React.useMemo(() => {
    // Use custom items if provided
    if (customItems) {
      return customItems;
    }

    // Use URL segments if requested
    if (useSegments) {
      return getBreadcrumbsFromSegments(pathname, segmentLabels);
    }

    // Use navigation structure (default)
    return getBreadcrumbsFromPath(navigation.flat(), pathname);
  }, [pathname, customItems, useSegments, segmentLabels]);

  // Don't render if no items
  if (breadcrumbItems.length === 0) {
    return null;
  }

  const lastItem = breadcrumbItems[breadcrumbItems.length - 1];
  const hasMultipleItems = breadcrumbItems.length > 1;

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList>
        {hasMultipleItems && (
          <>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={homeUrl}>
                  <Home className="h-4 w-4" />
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <ChevronRight className="h-3.5 w-3.5" />
            </BreadcrumbSeparator>
          </>
        )}
        <BreadcrumbItem>
          <BreadcrumbPage>{lastItem.title}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
