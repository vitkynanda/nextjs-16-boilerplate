"use client";

import { SidebarGroup, SidebarMenu } from "@/components/ui/sidebar";
import {
  TreeMenuItemComponent,
  type TreeMenuItem,
} from "@/components/shared/sidebar/tree-menu-item";

export function NavMain({ items }: { items: TreeMenuItem[]; label?: string }) {
  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item) => (
          <TreeMenuItemComponent key={item.title} item={item} />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
