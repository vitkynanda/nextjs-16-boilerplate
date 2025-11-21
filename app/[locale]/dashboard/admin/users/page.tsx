"use client";

import { DataTable } from "@/components/data-table";
import { columns } from "@/components/admin/users/columns";
import { UsersTableToolbar } from "@/components/admin/users/users-table-toolbar";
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
import { useState } from "react";

// Wrapper to match DataTable fetchFunction signature
const fetchUsers = async (queryString: string) => {
  console.log(queryString);
  // In a real app, we would pass queryString to the API for server-side filtering
  // For now, we fetch all users and let the client handle filtering if needed
  // or we can implement client-side filtering here if we want to simulate server-side
  const users = await rbacService.getUsers();
  return {
    data: users,
    // If we return null for pagination, the DataTable will handle it client-side
    pagination: null,
  };
};

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">User Management</h2>
          <p className="text-muted-foreground">
            Manage users and assign roles.
          </p>
        </div>
        <CreateUserDialog />
      </div>

      <DataTable
        columns={columns}
        fetchFunction={fetchUsers}
        queryKey="users-table"
        tableName="users-table"
        Toolbar={UsersTableToolbar}
        defaultServerSide={false}
        enableServerSide={false} // Disable server-side toggle for now as API doesn't support it
        pageSize={10}
      />
    </div>
  );
}

function CreateUserDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add User
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add User</DialogTitle>
          <DialogDescription>
            To add a new user, please use the registration page or invite
            system. (This feature is a placeholder for now).
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={() => setOpen(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
