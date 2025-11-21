"use client";

import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Server, Laptop } from "lucide-react";
import { statusOptions, roleOptions } from "./constants";

interface DemoTableToolbarProps {
  table: any;
  isServerSide: boolean;
  onToggleServerSide: (checked: boolean) => void;
}

export function DemoTableToolbar({
  table,
  isServerSide,
  onToggleServerSide,
}: DemoTableToolbarProps) {
  return (
    <div className="space-y-4">
      <DataTableToolbar
        table={table}
        searchKey="name"
        searchPlaceholder="Search users..."
        filterableColumns={[
          {
            id: "status",
            title: "Status",
            options: statusOptions,
          },
          {
            id: "role",
            title: "Role",
            options: roleOptions,
          },
        ]}
      >
        {/* Server-side toggle */}
        <div className="flex items-center gap-2 rounded-md border px-3 py-1.5 bg-background">
          {isServerSide ? (
            <Server className="h-4 w-4 text-muted-foreground" />
          ) : (
            <Laptop className="h-4 w-4 text-muted-foreground" />
          )}
          <Label
            htmlFor="server-mode"
            className="text-sm font-normal cursor-pointer"
          >
            {isServerSide ? "Server" : "Client"}
          </Label>
          <Switch
            id="server-mode"
            checked={isServerSide}
            onCheckedChange={onToggleServerSide}
          />
        </div>
      </DataTableToolbar>

      {table.getFilteredSelectedRowModel().rows.length > 0 && (
        <div className="flex items-center justify-between rounded-md border bg-muted/50 px-4 py-2">
          <span className="text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} row(s) selected
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => table.resetRowSelection()}
          >
            Clear selection
          </Button>
        </div>
      )}
    </div>
  );
}
