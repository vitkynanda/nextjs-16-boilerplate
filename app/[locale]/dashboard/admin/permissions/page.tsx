"use client";

import { DataTable } from "@/components/data-table";
import { columns, PermissionGroup } from "@/components/admin/permissions/columns";
import { PermissionsTableToolbar } from "@/components/admin/permissions/permissions-table-toolbar";
import { PermissionList } from "@/components/admin/permissions/permission-list";
import { rbacService, Permission } from "@/services/rbac-service";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getExpandedRowModel } from "@tanstack/react-table";

// Group permissions by resource
const groupPermissionsByResource = (permissions: Permission[]): PermissionGroup[] => {
  const grouped = permissions.reduce((acc, permission) => {
    const resource = permission.resource;
    if (!acc[resource]) {
      acc[resource] = [];
    }
    acc[resource].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

  return Object.entries(grouped).map(([resource, perms]) => ({
    resource,
    permissions: perms,
    count: perms.length,
  }));
};

const fetchPermissions = async (queryString: string) => {
  console.log(queryString);
  const permissions = await rbacService.getPermissions();
  const grouped = groupPermissionsByResource(permissions);
  return {
    data: grouped,
    pagination: null,
  };
};

// Expanded row component showing permissions list
function ExpandedRow({ row }: { row: any }) {
  const group = row.original as PermissionGroup;
  return <PermissionList permissions={group.permissions} />;
}

export default function PermissionsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Permission Management
          </h2>
          <p className="text-muted-foreground">
            Define granular permissions for resources.
          </p>
        </div>
        <CreatePermissionDialog />
      </div>

      <DataTable
        columns={columns}
        fetchFunction={fetchPermissions}
        queryKey="permissions-table"
        tableName="permissions-table"
        Toolbar={PermissionsTableToolbar}
        defaultServerSide={false}
        enableServerSide={false}
        pageSize={10}
        SubComponent={ExpandedRow}
        tableProps={{
          getExpandedRowModel: getExpandedRowModel(),
          getRowCanExpand: () => true,
          autoResetExpanded: false,
        }}
      />
    </div>
  );
}

function CreatePermissionDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: "",
    displayName: "",
    description: "",
    resource: "",
    action: "",
  });

  const { mutate, isPending } = useMutation({
    mutationFn: rbacService.createPermission,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["permissions-table"] });
      setOpen(false);
      toast.success("Permission created successfully");
      setFormData({
        name: "",
        displayName: "",
        description: "",
        resource: "",
        action: "",
      });
    },
    onError: () => {
      toast.error("Failed to create permission");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Permission
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Permission</DialogTitle>
          <DialogDescription>
            Add a new permission to the system.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Name (Unique ID)</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="users.create"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              value={formData.displayName}
              onChange={(e) =>
                setFormData({ ...formData, displayName: e.target.value })
              }
              placeholder="Create Users"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="resource">Resource</Label>
              <Input
                id="resource"
                value={formData.resource}
                onChange={(e) =>
                  setFormData({ ...formData, resource: e.target.value })
                }
                placeholder="users"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="action">Action</Label>
              <Input
                id="action"
                value={formData.action}
                onChange={(e) =>
                  setFormData({ ...formData, action: e.target.value })
                }
                placeholder="create"
                required
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Allows creating new users"
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Permission"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
