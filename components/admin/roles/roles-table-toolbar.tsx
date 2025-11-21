"use client";

import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";

interface RolesTableToolbarProps {
  table: any;
}

export function RolesTableToolbar({ table }: RolesTableToolbarProps) {
  return (
    <DataTableToolbar
      table={table}
      searchKey="displayName"
      searchPlaceholder="Search roles..."
      filterableColumns={[
        {
          id: "isSystem",
          title: "Type",
          options: [
            { label: "System", value: true, icon: undefined },
            { label: "Custom", value: false, icon: undefined },
          ],
        },
      ]}
    />
  );
}
