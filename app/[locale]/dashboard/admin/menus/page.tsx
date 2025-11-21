"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rbacService, MenuItem } from "@/services/rbac-service";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plus, Folder, File, Trash2, Edit } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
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
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";

export default function MenusPage() {
  const { data: menus, isLoading } = useQuery({
    queryKey: ["menus"],
    queryFn: rbacService.getMenus,
  });

  const { data: roles } = useQuery({
    queryKey: ["roles"],
    queryFn: rbacService.getRoles,
  });

  // API now returns a tree structure, so we don't need to build it on client
  const tree = menus || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Menu Management</h2>
          <p className="text-muted-foreground">
            Manage sidebar navigation structure and access.
          </p>
        </div>
        <CreateMenuDialog />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Menu Structure</CardTitle>
          <CardDescription>
            Drag and drop to reorder (coming soon). Currently showing hierarchy.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full ml-4" />
              <Skeleton className="h-10 w-full ml-8" />
            </div>
          ) : (
            <div className="space-y-1">
              {tree.map((node) => (
                <MenuNode
                  key={node.id}
                  node={node}
                  level={0}
                  roles={roles || []}
                />
              ))}
              {tree.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No menus found. Create one to get started.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function MenuNode({
  node,
  level,
  roles,
}: {
  node: MenuItem;
  level: number;
  roles: any[];
}) {
  return (
    <div className="select-none">
      <div
        className="flex items-center gap-2 rounded-md border p-2 hover:bg-accent"
        style={{ marginLeft: `${level * 24}px` }}
      >
        {node.children && node.children.length > 0 ? (
          <Folder className="h-4 w-4 text-blue-500" />
        ) : (
          <File className="h-4 w-4 text-gray-500" />
        )}
        <span className="font-medium">{node.displayName}</span>
        <span className="text-xs text-muted-foreground ml-2">
          ({node.name})
        </span>
        {node.path && (
          <span className="text-xs bg-secondary px-1.5 py-0.5 rounded">
            {node.path}
          </span>
        )}
        <div className="ml-auto flex items-center gap-2">
          <EditMenuDialog menu={node} roles={roles} />
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-destructive"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
      {node.children && node.children.length > 0 && (
        <div className="mt-1 space-y-1">
          {node.children.map((child) => (
            <MenuNode
              key={child.id}
              node={child}
              level={level + 1}
              roles={roles}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function EditMenuDialog({ menu, roles }: { menu: MenuItem; roles: any[] }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: menu.name,
    displayName: menu.displayName,
    path: menu.path || "",
    icon: menu.icon || "",
    order: menu.order,
    isActive: menu.isActive,
    roles: (menu as any).roles?.map((r: any) => r.role.id) || [],
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (data: any) => rbacService.updateMenu(menu.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menus"] });
      setOpen(false);
      toast.success("Menu updated successfully");
    },
    onError: () => {
      toast.error("Failed to update menu");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate(formData);
  };

  const toggleRole = (roleId: string) => {
    setFormData((prev) => {
      const roles = prev.roles.includes(roleId)
        ? prev.roles.filter((id: string) => id !== roleId)
        : [...prev.roles, roleId];
      return { ...prev, roles };
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-6 w-6">
          <Edit className="h-3 w-3" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Menu</DialogTitle>
          <DialogDescription>
            Update menu details and role access.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name (Unique ID)</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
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
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="order">Order</Label>
                <Input
                  id="order"
                  type="number"
                  value={formData.order}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      order: parseInt(e.target.value),
                    })
                  }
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
            </div>

            <div className="space-y-4">
              <Label>Role Access</Label>
              <ScrollArea className="h-[300px] rounded-md border p-4">
                <div className="space-y-4">
                  {roles.map((role) => (
                    <div key={role.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`role-${role.id}`}
                        checked={formData.roles.includes(role.id)}
                        onCheckedChange={() => toggleRole(role.id)}
                      />
                      <Label
                        htmlFor={`role-${role.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {role.displayName}
                      </Label>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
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
      queryClient.invalidateQueries({ queryKey: ["menus"] });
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
