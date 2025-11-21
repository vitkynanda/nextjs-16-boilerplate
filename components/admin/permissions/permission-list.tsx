"use client";

import { Permission } from "@/services/rbac-service";
import { Badge } from "@/components/ui/badge";
import { EditPermissionDialog } from "./edit-permission-dialog";

interface PermissionListProps {
  permissions: Permission[];
}

export function PermissionList({ permissions }: PermissionListProps) {
  return (
    <div className="p-4 bg-muted/30 rounded-md">
      <h4 className="font-semibold mb-3 text-sm">
        Permissions ({permissions.length})
      </h4>
      <div className="space-y-2">
        {permissions.map((permission) => (
          <div
            key={permission.id}
            className="flex items-center gap-3 rounded-md border p-3 bg-background hover:bg-accent/50 group"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm">
                  {permission.displayName}
                </span>
                <Badge variant="secondary" className="text-xs">
                  {permission.action}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-mono">
                  {permission.name}
                </span>
                {permission.description && (
                  <span className="text-xs text-muted-foreground">
                    • {permission.description}
                  </span>
                )}
              </div>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              <EditPermissionDialog permission={permission} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
