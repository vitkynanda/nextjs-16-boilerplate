"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { useDataTable } from "@/hooks/use-data-table";
import { useServerDataTable } from "@/hooks/use-server-data-table";
import { ListView } from "./list-view";
import { PaginationSection } from "./pagination-section";
import { objectToQueryParam } from "@/lib/table-utils";
import { cn } from "@/lib/utils";

interface ServerPaginationResponse {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  title?: string;
  fetchFunction: (queryString: string) => Promise<any>;
  queryKey: string;
  hideColumns?: Record<string, boolean>;
  tableName: string;
  dataSelector?: (json: any) => TData[];
  paginationSelector?: (json: any) => ServerPaginationResponse | null;
  tableProps?: any;
  Toolbar: React.ComponentType<{
    table: any;
    isServerSide: boolean;
    onToggleServerSide: (checked: boolean) => void;
  }>;
  SubComponent?: React.ComponentType<{ row: any }>;
  defaultServerSide?: boolean;
  enableServerSide?: boolean;
  pageSize?: number;
}

/**
 * DataTable - A table component that supports both server-side and client-side pagination
 */
export function DataTable<TData>({
  columns,
  title,
  fetchFunction,
  queryKey,
  hideColumns = {},
  tableName,
  dataSelector = (json) => json?.data || json?.response?.data || [],
  paginationSelector = (json) =>
    json?.pagination || json?.response?.info || null,
  tableProps = {},
  Toolbar,
  SubComponent,
  defaultServerSide = false,
  enableServerSide = true,
  pageSize = 10,
}: DataTableProps<TData>) {
  const [isServerSide, setIsServerSide] = useState(defaultServerSide);
  const [queryString, setQueryString] = useState(
    objectToQueryParam({ page: 1, pageSize })
  );

  // Fetch data using React Query
  const { data, refetch, error, isFetching, isPending } = useQuery({
    queryKey: [queryKey, isServerSide ? queryString : "all"],
    queryFn: () => fetchFunction(isServerSide ? queryString : ""),
    placeholderData: (previousData) => previousData,
    retry: false,
    select: (json) => {
      const selectedData = dataSelector(json);
      const selectedPagination = paginationSelector(json);
      return {
        data: Array.isArray(selectedData) ? selectedData : [],
        pagination: selectedPagination,
      };
    },
  });

  // Setup server-side table
  const serverTable = useServerDataTable({
    columns,
    data: data?.data || [],
    tableName,
    tableProps,
    hideColumns,
    pageSize,
    onParamsChange: (_params, queryStr) => {
      setQueryString(queryStr);
    },
  });

  // Setup client-side table
  const clientTable = useDataTable({
    columns,
    data: data?.data || [],
    tableName,
    tableProps,
    hideColumns,
    pageSize,
  });

  const { table, tableSettings } = isServerSide ? serverTable : clientTable;

  // Loading skeleton
  if (isPending) {
    return (
      <div className="w-full space-y-4 pb-5">
        <div className="h-10 animate-pulse rounded-md bg-muted" />
        <div className="h-[400px] animate-pulse rounded-md bg-muted" />
      </div>
    );
  }

  return (
    <div className="w-full pb-5 transition-all">
      <div
        className={cn(
          "flex h-full w-full flex-col gap-4",
          tableSettings.enableFullScreen &&
            "fixed inset-0 z-50 bg-background p-5"
        )}
      >
        {/* Title */}
        {title && <h1 className="text-2xl font-semibold">{title}</h1>}

        {/* Toolbar */}
        <Toolbar
          table={table}
          isServerSide={isServerSide && enableServerSide}
          onToggleServerSide={(checked) => setIsServerSide(checked)}
        />

        {/* Table Card */}
        <div
          className={cn(
            "relative flex flex-col",
            tableSettings.enableFullScreen && "flex-1 overflow-hidden"
          )}
        >
          <ListView
            table={table}
            isLoading={!isPending && isFetching}
            error={error as Error}
            onRetry={() => refetch()}
            SubComponent={SubComponent}
          />

          {/* Pagination */}
          {table.getRowModel().rows.length > 0 && (
            <div className=" p-4">
              <PaginationSection
                table={table}
                pagination={
                  isServerSide && data?.pagination
                    ? {
                        currentPage: data.pagination.currentPage,
                        pageSize: data.pagination.pageSize,
                        totalItems: data.pagination.totalItems,
                        totalPages: data.pagination.totalPages,
                        hasNextPage: data.pagination.hasNextPage,
                        hasPrevPage: data.pagination.hasPrevPage,
                      }
                    : null
                }
                isLoading={isFetching && isServerSide}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
