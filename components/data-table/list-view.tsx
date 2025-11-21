"use client";

import { Fragment } from "react";
import { Table as TanstackTable, flexRender } from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { TableSortIcon } from "./table-sort-icon";
import { AlertTriangle, RefreshCw, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import "@/lib/table-types"; // Import type augmentation

interface ListViewProps<TData> {
  table: TanstackTable<TData>;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  SubComponent?: React.ComponentType<{ row: any }>;
}

function NoDataView() {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 py-8">
      <Inbox className="h-16 w-16 text-muted-foreground" />
      <div className="text-center">
        <h3 className="text-lg font-semibold">No data found</h3>
        <p className="text-muted-foreground text-sm">
          There are no records to display at the moment.
        </p>
      </div>
    </div>
  );
}

function LoadingView() {
  return (
    <div className="flex min-h-[400px] flex-col gap-3 p-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <Skeleton className="h-12 w-full" />
        </div>
      ))}
    </div>
  );
}

function ErrorView({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 py-8">
      <AlertTriangle className="h-16 w-16 text-destructive" />
      <div className="text-center">
        <h3 className="text-lg font-semibold">Something went wrong</h3>
        <p className="text-muted-foreground text-sm">
          {error.message || "Failed to load data"}
        </p>
      </div>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" size="sm">
          <RefreshCw className="mr-2 h-4 w-4" />
          Try again
        </Button>
      )}
    </div>
  );
}

export function ListView<TData>({
  table,
  isLoading = false,
  error = null,
  onRetry,
  SubComponent,
}: ListViewProps<TData>) {
  // @ts-expect-error - custom state extension
  const tableSettings = table.getState().tableSettings || {
    enableFullScreen: false,
    enableRowDense: false,
  };
  const hasRows = table.getRowModel().rows.length > 0;

  const handleRetry = () => {
    table.resetColumnFilters();
    table.resetGlobalFilter();
    table.resetSorting();
    table.resetRowSelection();
    if (onRetry) {
      onRetry();
    }
  };

  return (
    <div className="relative w-full">
      {/* Error banner when there's an error but we still have data to show */}
      {error && hasRows && !isLoading && (
        <Alert variant="destructive" className="mb-4">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>Something went wrong while loading the data</span>
            <Button onClick={handleRetry} variant="outline" size="sm">
              <RefreshCw className="mr-1 h-3 w-3" />
              Refresh
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="bg-muted hover:bg-muted"
              >
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sticky = header.column.columnDef.meta?.sticky;
                  const isPinned = header.column.getIsPinned();

                  return (
                    <TableHead
                      key={header.id}
                      style={{
                        width: header.getSize(),
                        minWidth: header.column.columnDef.minSize,
                        maxWidth: header.column.columnDef.maxSize,
                      }}
                      className={cn(
                        sticky === "left" &&
                          "sticky left-0 z-10 bg-muted shadow-[1px_0_0_0_hsl(var(--border))]",
                        sticky === "right" &&
                          "sticky right-0 z-10 bg-muted shadow-[-1px_0_0_0_hsl(var(--border))]",
                        isPinned === "left" &&
                          "sticky left-0 z-10 bg-muted shadow-[1px_0_0_0_hsl(var(--border))]",
                        isPinned === "right" &&
                          "sticky right-0 z-10 bg-muted shadow-[-1px_0_0_0_hsl(var(--border))]"
                      )}
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={cn(
                            "flex items-center gap-2 rounded-md py-1 px-2 -ml-2",
                            canSort &&
                              "cursor-pointer select-none hover:bg-accent hover:text-accent-foreground"
                          )}
                          onClick={
                            canSort
                              ? header.column.getToggleSortingHandler()
                              : undefined
                          }
                        >
                          <span className="flex-1">
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                          </span>
                          {canSort && (
                            <TableSortIcon
                              sorted={header.column.getIsSorted()}
                            />
                          )}
                        </div>
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {/* Progress bar for refresh/reload when data exists */}
            {isLoading && hasRows && (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={table.getAllColumns().length}
                  className="p-0 h-1"
                >
                  <Progress
                    value={undefined}
                    className="h-1 w-full rounded-none bg-transparent"
                  />
                </TableCell>
              </TableRow>
            )}
            {/* Error state - full error view */}
            {error && !isLoading && !hasRows ? (
              <TableRow>
                <TableCell
                  colSpan={table.getAllColumns().length}
                  className="h-[400px] p-0"
                >
                  <ErrorView error={error} onRetry={handleRetry} />
                </TableCell>
              </TableRow>
            ) : /* Loading state - show full loading view when no data exists yet */
            isLoading && !hasRows ? (
              <TableRow>
                <TableCell
                  colSpan={table.getAllColumns().length}
                  className="h-[400px] p-0"
                >
                  <LoadingView />
                </TableCell>
              </TableRow>
            ) : /* No data state - show when not loading, no error, and no rows */
            !isLoading && !error && !hasRows ? (
              <TableRow>
                <TableCell
                  colSpan={table.getAllColumns().length}
                  className="p-0"
                >
                  <NoDataView />
                </TableCell>
              </TableRow>
            ) : (
              /* Data rows */
              table.getRowModel().rows.map((row) => (
                <Fragment key={row.id}>
                  <TableRow
                    data-state={row.getIsSelected() && "selected"}
                    className={cn(
                      tableSettings.enableRowDense && "h-10",
                      error && "opacity-75"
                    )}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const sticky = cell.column.columnDef.meta?.sticky;
                      const isPinned = cell.column.getIsPinned();

                      return (
                        <TableCell
                          key={cell.id}
                          style={{
                            width: cell.column.getSize(),
                            minWidth: cell.column.columnDef.minSize,
                            maxWidth: cell.column.columnDef.maxSize,
                          }}
                          className={cn(
                            sticky === "left" &&
                              "sticky left-0 z-10 bg-background shadow-[1px_0_0_0_hsl(var(--border))]",
                            sticky === "right" &&
                              "sticky right-0 z-10 bg-background shadow-[-1px_0_0_0_hsl(var(--border))]",
                            isPinned === "left" &&
                              "sticky left-0 z-10 bg-background shadow-[1px_0_0_0_hsl(var(--border))]",
                            isPinned === "right" &&
                              "sticky right-0 z-10 bg-background shadow-[-1px_0_0_0_hsl(var(--border))]"
                          )}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  {SubComponent && (
                    <TableRow className="hover:bg-transparent border-0">
                      <TableCell
                        colSpan={row.getVisibleCells().length}
                        className="p-0 border-0"
                      >
                        <Collapsible open={row.getIsExpanded()}>
                          <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                            <SubComponent row={row} />
                          </CollapsibleContent>
                        </Collapsible>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
