"use client";

import { DataTable } from "@/components/data-table";
import { columns } from "@/components/admin/roles/columns";
import { RolesTableToolbar } from "@/components/admin/roles/roles-table-toolbar";
import { rbacService } from "@/services/rbac-service";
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

const fetchRoles = async (queryString: string) => {
  console.log(queryString);
  const roles = await rbacService.getRoles();
  return {
    data: roles,
    pagination: null,
  };
};

export default function RolesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Role Management</h2>
          <p className="text-muted-foreground">
            Define roles and their permissions.
          </p>
        </div>
        <CreateRoleDialog />
      </div>

      <DataTable
        columns={columns}
        fetchFunction={fetchRoles}
        queryKey="roles-table"
        tableName="roles-table"
        Toolbar={RolesTableToolbar}
        defaultServerSide={false}
        enableServerSide={false}
        pageSize={10}
      />
    </div>
  );
}

function CreateRoleDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: "",
    displayName: "",
    description: "",
  });

  const { mutate, isPending } = useMutation({
    mutationFn: rbacService.createRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles-table"] });
      setOpen(false);
      toast.success("Role created successfully");
      setFormData({
        name: "",
        displayName: "",
        description: "",
      });
    },
    onError: () => {
      toast.error("Failed to create role");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({ ...formData, isSystem: false });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Role
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Role</DialogTitle>
          <DialogDescription>Add a new role to the system.</DialogDescription>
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
              placeholder="editor"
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
              placeholder="Editor"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Can edit content"
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
