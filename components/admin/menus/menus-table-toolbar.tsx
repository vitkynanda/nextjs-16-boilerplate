"use client";

import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";

interface MenusTableToolbarProps {
  table: any;
}

export function MenusTableToolbar({ table }: MenusTableToolbarProps) {
  return (
    <DataTableToolbar
      table={table}
      searchKey="displayName"
      searchPlaceholder="Search menus..."
      filterableColumns={[
        {
          id: "isActive",
          title: "Status",
          options: [
            { label: "Active", value: true, icon: undefined },
            { label: "Inactive", value: false, icon: undefined },
          ],
        },
      ]}
    />
  );
}
