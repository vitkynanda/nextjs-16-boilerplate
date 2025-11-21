"use client";

import { MenuItem } from "@/services/rbac-service";
import { Badge } from "@/components/ui/badge";
import { Folder, File } from "lucide-react";
import { EditMenuDialog } from "./edit-menu-dialog";

interface MenuTreeProps {
  menu: MenuItem;
  level?: number;
}

function MenuTreeNode({ node, level = 0 }: { node: MenuItem; level?: number }) {
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="select-none">
      <div
        className="flex items-center gap-2 rounded-md border p-2 hover:bg-accent/50 group"
        style={{ marginLeft: `${level * 24}px` }}
      >
        {hasChildren ? (
          <Folder className="h-4 w-4 text-blue-500 flex-shrink-0" />
        ) : (
          <File className="h-4 w-4 text-gray-500 flex-shrink-0" />
        )}
        <span className="font-medium">{node.displayName}</span>
        <span className="text-xs text-muted-foreground">({node.name})</span>
        {node.path && (
          <Badge variant="outline" className="font-mono text-xs ml-2">
            {node.path}
          </Badge>
        )}
        {node.icon && (
          <span className="text-xs bg-secondary px-1.5 py-0.5 rounded">
            {node.icon}
          </span>
        )}
        <div className="ml-auto flex items-center gap-2">
          <Badge
            variant={node.isActive ? "default" : "secondary"}
            className={
              node.isActive
                ? "bg-green-500/15 text-green-700 border-green-500/20"
                : ""
            }
          >
            {node.isActive ? "Active" : "Inactive"}
          </Badge>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <EditMenuDialog menu={node} />
          </div>
        </div>
      </div>
      {hasChildren && (
        <div className="mt-1 space-y-1">
          {node.children!.map((child) => (
            <MenuTreeNode key={child.id} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function MenuTree({ menu, level = 0 }: MenuTreeProps) {
  return (
    <div className="p-4 bg-muted/30 rounded-md">
      <h4 className="font-semibold mb-3 text-sm">Menu Structure</h4>
      <div className="space-y-1">
        <MenuTreeNode node={menu} level={level} />
      </div>
    </div>
  );
}
