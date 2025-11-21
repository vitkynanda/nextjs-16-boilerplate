"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroupLabel,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { NAV_TYPE_TITLE } from "@/constants/navigation";
import type { TreeMenuItem } from "@/lib/navigation-transformer";
import { useTranslations } from "next-intl";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Re-export the type for convenience
export type { TreeMenuItem };

interface TreeMenuItemProps {
  item: TreeMenuItem;
  level?: number;
  defaultOpen?: boolean;
}

export function TreeMenuItemComponent({
  item,
  level = 0,
  defaultOpen,
}: TreeMenuItemProps) {
  const t = useTranslations();
  const { isMobile, state } = useSidebar();

  const title = item.transKey ? t(item.transKey) : item.title;
  const hasChildren = item.items && item.items.length > 0;

  if (item.type === NAV_TYPE_TITLE) {
    return <SidebarGroupLabel>{title}</SidebarGroupLabel>;
  }

  // If the item has children, render as collapsible
  if (hasChildren) {
    return (
      <Collapsible
        defaultOpen={defaultOpen ?? item.isActive}
        className="group/collapsible"
      >
        <SidebarMenuItem>
          <Tooltip>
            <TooltipTrigger asChild>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton isActive={item.isActive}>
                  {item.icon && <item.icon />}
                  <span>{title}</span>
                  {item.badge && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-md bg-sidebar-primary px-1 text-xs text-sidebar-primary-foreground">
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
            </TooltipTrigger>
            <TooltipContent
              side="right"
              align="center"
              hidden={state !== "collapsed" || isMobile}
            >
              {title}
            </TooltipContent>
          </Tooltip>
          <CollapsibleContent className="overflow-hidden transition-all duration-200 data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
            <SidebarMenuSub>
              {item.items?.map((subItem) => (
                <TreeMenuItemComponent
                  key={subItem.title}
                  item={subItem}
                  level={level + 1}
                />
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    );
  }

  // If the item is a leaf node (no children)
  if (level === 0) {
    // Top level items without children
    return (
      <SidebarMenuItem>
        {item.url ? (
          <SidebarMenuButton asChild tooltip={title} isActive={item.isActive}>
            <Link href={item.url}>
              {item.icon && <item.icon />}
              <span>{title}</span>
              {item.badge && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-md bg-sidebar-primary px-1 text-xs text-sidebar-primary-foreground">
                  {item.badge}
                </span>
              )}
            </Link>
          </SidebarMenuButton>
        ) : (
          <SidebarMenuButton tooltip={title}>
            {item.icon && <item.icon />}
            <span>{title}</span>
            {item.badge && (
              <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-md bg-sidebar-primary px-1 text-xs text-sidebar-primary-foreground">
                {item.badge}
              </span>
            )}
          </SidebarMenuButton>
        )}
      </SidebarMenuItem>
    );
  }

  // Nested leaf items
  return (
    <SidebarMenuSubItem>
      {item.url ? (
        <SidebarMenuSubButton asChild isActive={item.isActive}>
          <Link href={item.url}>
            {item.icon && <item.icon className="h-4 w-4" />}
            <span>{title}</span>
            {item.badge && (
              <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-sm bg-sidebar-primary px-1 text-xs text-sidebar-primary-foreground">
                {item.badge}
              </span>
            )}
          </Link>
        </SidebarMenuSubButton>
      ) : (
        <SidebarMenuSubButton>
          {item.icon && <item.icon className="h-4 w-4" />}
          <span>{title}</span>
          {item.badge && (
            <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-sm bg-sidebar-primary px-1 text-xs text-sidebar-primary-foreground">
              {item.badge}
            </span>
          )}
        </SidebarMenuSubButton>
      )}
    </SidebarMenuSubItem>
  );
}
