"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Role } from "@/services/rbac-service";
import { EditRoleDialog } from "./edit-role-dialog";

export const columns: ColumnDef<Role>[] = [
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
    accessorKey: "description",
    header: "Description",
    size: 300,
    cell: ({ row }) => {
      const description = row.getValue("description") as string;
      return <span>{description || "-"}</span>;
    },
  },
  {
    accessorKey: "isSystem",
    header: "Type",
    size: 120,
    cell: ({ row }) => {
      const isSystem = row.getValue("isSystem") as boolean;
      return isSystem ? (
        <Badge variant="secondary">System</Badge>
      ) : (
        <Badge variant="outline">Custom</Badge>
      );
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <EditRoleDialog role={row.original} />,
    size: 80,
    meta: {
      sticky: "right",
    },
  },
];
