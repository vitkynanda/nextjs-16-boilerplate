"use client";

import { DataTable } from "@/components/data-table";
import { columns } from "@/components/data-table-demo/columns";
import { fetchUsers } from "@/components/data-table-demo/data";
import { DemoTableToolbar } from "@/components/data-table-demo/data-table-toolbar";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { File, PlusCircle } from "lucide-react";
import { getExpandedRowModel } from "@tanstack/react-table";

function ExpandedRow({ row }: { row: any }) {
  const user = row.original;
  return (
    <div className="p-4 bg-muted/50 rounded-md">
      <h4 className="font-semibold mb-2">User Details</h4>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="font-medium">ID:</span> {user.id}
        </div>
        <div>
          <span className="font-medium">Email:</span> {user.email}
        </div>
        <div>
          <span className="font-medium">Role:</span> {user.role}
        </div>
        <div>
          <span className="font-medium">Status:</span> {user.status}
        </div>
      </div>
    </div>
  );
}

export default function DataTableDemoPage() {
  return (
    <div className="container mx-auto space-y-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Users</h2>
          <p className="text-muted-foreground">
            Manage your users and their permissions here.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" className="h-8 gap-1">
            <File className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Export
            </span>
          </Button>
          <Button size="sm" className="h-8 gap-1">
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Add User
            </span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <div className="flex items-center">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="inactive">Inactive</TabsTrigger>
            <TabsTrigger value="pending" className="hidden sm:flex">
              Pending
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="all" className="mt-4 space-y-4">
          <div>
            <h3 className="text-lg font-medium">All Users</h3>
            <p className="text-sm text-muted-foreground">
              Manage your users and view their details.
            </p>
          </div>
          <DataTable
            columns={columns}
            fetchFunction={fetchUsers}
            queryKey="users-demo-all"
            tableName="users-demo-table"
            Toolbar={DemoTableToolbar}
            defaultServerSide={false}
            pageSize={10}
            SubComponent={ExpandedRow}
          />
        </TabsContent>
        <TabsContent value="active" className="mt-4 space-y-4">
          <div>
            <h3 className="text-lg font-medium">Active Users</h3>
            <p className="text-sm text-muted-foreground">
              View only currently active users.
            </p>
          </div>
          <DataTable
            columns={columns}
            fetchFunction={(query) => fetchUsers(`${query}&searchTerms=active`)} // Simple mock filter
            queryKey="users-demo-active"
            tableName="users-demo-table-active"
            Toolbar={DemoTableToolbar}
            defaultServerSide={false}
            pageSize={10}
            SubComponent={ExpandedRow}
          />
        </TabsContent>
        <TabsContent value="inactive" className="mt-4 space-y-4">
          <div>
            <h3 className="text-lg font-medium">Inactive Users</h3>
            <p className="text-sm text-muted-foreground">
              View users who are currently inactive.
            </p>
          </div>
          <DataTable
            columns={columns}
            fetchFunction={(query) =>
              fetchUsers(`${query}&searchTerms=inactive`)
            }
            queryKey="users-demo-inactive"
            tableName="users-demo-table-inactive"
            Toolbar={DemoTableToolbar}
            defaultServerSide={false}
            pageSize={10}
            tableProps={{
              getExpandedRowModel: getExpandedRowModel(),
              getRowCanExpand: () => true,
              autoResetExpanded: false,
            }}
            SubComponent={ExpandedRow}
          />
        </TabsContent>
        <TabsContent value="pending" className="mt-4 space-y-4">
          <div>
            <h3 className="text-lg font-medium">Pending Users</h3>
            <p className="text-sm text-muted-foreground">
              View users awaiting approval.
            </p>
          </div>
          <DataTable
            columns={columns}
            fetchFunction={(query) =>
              fetchUsers(`${query}&searchTerms=pending`)
            } // Simple mock filter
            queryKey="users-demo-pending"
            tableName="users-demo-table-pending"
            Toolbar={DemoTableToolbar}
            defaultServerSide={false}
            pageSize={10}
            SubComponent={ExpandedRow}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
