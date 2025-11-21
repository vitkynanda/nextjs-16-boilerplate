"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { useLocalStorage } from "./use-local-storage";
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFacetedMinMaxValues,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  ColumnDef,
  TableOptions,
  SortingState,
  VisibilityState,
  ColumnPinningState,
  PaginationState,
} from "@tanstack/react-table";
import { simpleFilter } from "@/lib/table-utils";
import { useLockScrollbar } from "./use-lock-scrollbar";

export interface TableSettings {
  enableFullScreen: boolean;
  enableRowDense: boolean;
  enableSorting?: boolean;
  enableColumnFilters?: boolean;
}

export interface UseDataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  tableName: string;
  metaOptions?: Record<string, any>;
  initialState?: Partial<TableOptions<TData>["initialState"]>;
  tableProps?: Partial<TableOptions<TData>>;
  pageSize?: number;
  hideColumns?: VisibilityState;
}

/**
 * Custom hook for client-side data table with pagination, filtering, and sorting
 *
 * Note: This hook uses TanStack Table's useReactTable which intentionally returns
 * non-memoized functions to prevent stale UI. The React Compiler warning is expected
 * and safe to ignore.
 */
export function useDataTable<TData>({
  columns,
  data: externalData,
  tableName,
  metaOptions = {},
  initialState = {},
  tableProps = {},
  pageSize = 10,
  hideColumns = {},
}: UseDataTableProps<TData>) {
  const [data, setData] = useState<TData[]>([]);
  const [tableSettings, setTableSettings] = useState<TableSettings>({
    enableFullScreen: false,
    enableRowDense: false,
    enableSorting: true,
    enableColumnFilters: true,
  });
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });
  const [viewType, setViewType] = useLocalStorage<string>(
    `${tableName}-table-view-type`,
    "list"
  );
  const [columnVisibility, setColumnVisibility] =
    useLocalStorage<VisibilityState>(`column-visibility-${tableName}`, {
      ...hideColumns,
    });
  const [columnPinning, setColumnPinning] = useLocalStorage<ColumnPinningState>(
    `column-pinning-${tableName}`,
    {}
  );

  const previousDataRef = useRef<TData[]>([]);

  // Update data only when it actually changes
  useEffect(() => {
    if (
      JSON.stringify(previousDataRef.current) !== JSON.stringify(externalData)
    ) {
      previousDataRef.current = externalData;
      setData(externalData);
    }
  }, [externalData]);

  // Memoize meta object
  const meta = useMemo(
    () => ({
      setTableSettings,
      setViewType,
      ...metaOptions,
    }),
    [setTableSettings, setViewType, metaOptions]
  );

  // Memoize filter functions
  const filterFns = useMemo(
    () => ({
      fuzzy: simpleFilter,
    }),
    []
  );

  // This warning is expected and safe - TanStack Table returns functions that shouldn't be memoized
  // to prevent stale UI. We can safely use it here.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    initialState: {
      pagination: {
        pageSize,
      },
      ...initialState,
    },
    state: {
      pagination,
      globalFilter,
      sorting,
      columnVisibility,
      columnPinning,
      // Custom state extensions
      tableSettings,
      viewType,
    } as any,
    meta,
    filterFns,
    enableSorting: tableSettings.enableSorting,
    enableColumnFilters: tableSettings.enableColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getRowCanExpand: () => true,
    onPaginationChange: setPagination,
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    globalFilterFn: simpleFilter,
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    ...tableProps,
  });

  useLockScrollbar(tableSettings.enableFullScreen);

  return { viewType, table, tableSettings, flexRender };
}
