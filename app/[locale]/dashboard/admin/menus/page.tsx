"use client";

import { DataTable } from "@/components/data-table";
import { columns } from "@/components/admin/menus/columns";
import { MenusTableToolbar } from "@/components/admin/menus/menus-table-toolbar";
import { MenuTree } from "@/components/admin/menus/menu-tree";
import { SyncMenuDialog } from "@/components/admin/menus/sync-menu-dialog";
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
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getExpandedRowModel } from "@tanstack/react-table";

// Fetch function that returns only parent menus (no parentId)
const fetchMenus = async (queryString: string) => {
  console.log(queryString);
  const menus = await rbacService.getMenus();
  // Filter to get only parent menus
  const parentMenus = menus.filter((menu) => !menu.parentId);
  return {
    data: parentMenus,
    pagination: null,
  };
};

// Expanded row component showing menu tree
function ExpandedRow({ row }: { row: any }) {
  const menu = row.original;
  return <MenuTree menu={menu} />;
}

export default function MenusPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Menu Management</h2>
          <p className="text-muted-foreground">
            Manage sidebar navigation structure and access.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SyncMenuDialog />
          <CreateMenuDialog />
        </div>
      </div>

      <DataTable
        columns={columns}
        fetchFunction={fetchMenus}
        queryKey="menus-table"
        tableName="menus-table"
        Toolbar={MenusTableToolbar}
        defaultServerSide={false}
        enableServerSide={false}
        pageSize={10}
        SubComponent={ExpandedRow}
        tableProps={{
          getExpandedRowModel: getExpandedRowModel(),
          getRowCanExpand: (row) => {
            return !!(row.original.children && row.original.children.length > 0);
          },
          autoResetExpanded: false,
        }}
      />
    </div>
  );
}

function CreateMenuDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: "",
    displayName: "",
    path: "",
    icon: "",
    order: 0,
    isActive: true,
  });

  const { mutate, isPending } = useMutation({
    mutationFn: rbacService.createMenu,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menus-table"] });
      setOpen(false);
      toast.success("Menu created successfully");
      setFormData({
        name: "",
        displayName: "",
        path: "",
        icon: "",
        order: 0,
        isActive: true,
      });
    },
    onError: () => {
      toast.error("Failed to create menu");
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
          Add Menu
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Menu</DialogTitle>
          <DialogDescription>
            Add a new menu item to the sidebar navigation.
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
              placeholder="dashboard.users"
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
              placeholder="Users"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="path">Path (URL)</Label>
            <Input
              id="path"
              value={formData.path}
              onChange={(e) =>
                setFormData({ ...formData, path: e.target.value })
              }
              placeholder="/dashboard/users"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="icon">Icon (Lucide Name)</Label>
            <Input
              id="icon"
              value={formData.icon}
              onChange={(e) =>
                setFormData({ ...formData, icon: e.target.value })
              }
              placeholder="Users"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="order">Order</Label>
            <Input
              id="order"
              type="number"
              value={formData.order}
              onChange={(e) =>
                setFormData({ ...formData, order: parseInt(e.target.value) })
              }
              placeholder="0"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isActive: checked })
              }
            />
            <Label htmlFor="isActive">Active</Label>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Menu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
