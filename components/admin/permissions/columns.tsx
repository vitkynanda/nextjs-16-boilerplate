"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ChevronRight, Folder } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PermissionGroup {
  resource: string;
  permissions: any[];
  count: number;
}

export const columns: ColumnDef<PermissionGroup>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
        className="translate-y-0.5"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        className="translate-y-0.5"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
  },
  {
    id: "expander",
    header: () => null,
    cell: ({ row }) => {
      return (
        <Button
          variant="ghost"
          onClick={row.getToggleExpandedHandler()}
          className="h-8 w-8 p-0"
        >
          <ChevronRight
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              row.getIsExpanded() && "rotate-90"
            )}
          />
          <span className="sr-only">Expand row</span>
        </Button>
      );
    },
    enableSorting: false,
    enableHiding: false,
    size: 40,
  },
  {
    accessorKey: "resource",
    header: "Resource",
    size: 250,
    cell: ({ row }) => {
      const resource = row.getValue("resource") as string;
      return (
        <div className="flex items-center gap-3">
          <Folder className="h-4 w-4 text-blue-500 flex-shrink-0" />
          <span className="font-medium">{resource}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "count",
    header: "Permissions",
    size: 150,
    cell: ({ row }) => {
      const count = row.getValue("count") as number;
      return (
        <Badge variant="secondary" className="font-mono">
          {count} {count === 1 ? "permission" : "permissions"}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    size: 200,
    cell: ({ row }) => {
      const permissions = row.original.permissions;
      const actions = Array.from(
        new Set(permissions.map((p: any) => p.action))
      ).sort();

      return (
        <div className="flex flex-wrap gap-1">
          {actions.slice(0, 3).map((action) => (
            <Badge key={action} variant="outline" className="text-xs">
              {action}
            </Badge>
          ))}
          {actions.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{actions.length - 3} more
            </Badge>
          )}
        </div>
      );
    },
  },
];
