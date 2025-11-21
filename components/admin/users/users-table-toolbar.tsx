"use client";

import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { useQuery } from "@tanstack/react-query";
import { rbacService } from "@/services/rbac-service";

interface UsersTableToolbarProps {
  table: any;
}

export function UsersTableToolbar({ table }: UsersTableToolbarProps) {
  const { data: roles } = useQuery({
    queryKey: ["roles"],
    queryFn: rbacService.getRoles,
  });

  const roleOptions =
    roles?.map((role) => ({
      label: role.displayName,
      value: role.name,
      icon: undefined,
    })) || [];

  return (
    <DataTableToolbar
      table={table}
      searchKey="name"
      searchPlaceholder="Search users..."
      filterableColumns={[
        {
          id: "roles",
          title: "Role",
          options: roleOptions,
        },
      ]}
    />
  );
}
