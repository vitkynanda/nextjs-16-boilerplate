"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { MenuItem } from "@/services/rbac-service";
import { EditMenuDialog } from "./edit-menu-dialog";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const columns: ColumnDef<MenuItem>[] = [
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
      const hasChildren = row.original.children && row.original.children.length > 0;
      if (!hasChildren) return null;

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
    accessorKey: "name",
    header: "Name",
    size: 200,
    cell: ({ row }) => {
      return <span className="font-medium">{row.getValue("name")}</span>;
    },
  },
  {
    accessorKey: "displayName",
    header: "Display Name",
    size: 200,
  },
  {
    accessorKey: "path",
    header: "Path",
    size: 250,
    cell: ({ row }) => {
      const path = row.getValue("path") as string;
      return path ? (
        <Badge variant="outline" className="font-mono text-xs">
          {path}
        </Badge>
      ) : (
        <span className="text-muted-foreground">-</span>
      );
    },
  },
  {
    accessorKey: "order",
    header: "Order",
    size: 80,
    cell: ({ row }) => {
      return <span className="text-muted-foreground">{row.getValue("order")}</span>;
    },
  },
  {
    accessorKey: "isActive",
    header: "Status",
    size: 100,
    cell: ({ row }) => {
      const isActive = row.getValue("isActive") as boolean;
      return isActive ? (
        <Badge variant="default" className="bg-green-500/15 text-green-700 hover:bg-green-500/25 border-green-500/20">
          Active
        </Badge>
      ) : (
        <Badge variant="secondary">Inactive</Badge>
      );
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <EditMenuDialog menu={row.original} />,
    size: 80,
    meta: {
      sticky: "right",
    },
  },
];
