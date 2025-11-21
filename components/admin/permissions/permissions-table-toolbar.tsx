"use client";

import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { useQuery } from "@tanstack/react-query";
import { rbacService } from "@/services/rbac-service";

interface PermissionsTableToolbarProps {
  table: any;
}

export function PermissionsTableToolbar({
  table,
}: PermissionsTableToolbarProps) {
  const { data: permissions } = useQuery({
    queryKey: ["permissions"],
    queryFn: rbacService.getPermissions,
  });

  const uniqueResources = Array.from(
    new Set(permissions?.map((p) => p.resource) || [])
  );
  const uniqueActions = Array.from(
    new Set(permissions?.map((p) => p.action) || [])
  );

  const resourceOptions = uniqueResources.map((resource) => ({
    label: resource,
    value: resource,
    icon: undefined,
  }));

  const actionOptions = uniqueActions.map((action) => ({
    label: action,
    value: action,
    icon: undefined,
  }));

  return (
    <DataTableToolbar
      table={table}
      searchKey="displayName"
      searchPlaceholder="Search permissions..."
      filterableColumns={[
        {
          id: "resource",
          title: "Resource",
          options: resourceOptions,
        },
        {
          id: "action",
          title: "Action",
          options: actionOptions,
        },
      ]}
    />
  );
}
