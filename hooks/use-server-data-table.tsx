"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { useLocalStorage } from "./use-local-storage";
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFacetedMinMaxValues,
  getFacetedUniqueValues,
  getSortedRowModel,
  useReactTable,
  ColumnDef,
  TableOptions,
  SortingState,
  ColumnFiltersState,
  PaginationState,
  VisibilityState,
  ColumnPinningState,
} from "@tanstack/react-table";
import { useLockScrollbar } from "./use-lock-scrollbar";
import { objectToQueryParam } from "@/lib/table-utils";

export interface TableSettings {
  enableFullScreen: boolean;
  enableRowDense: boolean;
  enableSorting?: boolean;
  enableColumnFilters?: boolean;
}

export interface UseServerDataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  tableName: string;
  metaOptions?: Record<string, any>;
  initialState?: Partial<TableOptions<TData>["initialState"]>;
  tableProps?: Partial<TableOptions<TData>>;
  pageSize?: number;
  hideColumns?: VisibilityState;
  onParamsChange?: (params: Record<string, any>, queryString: string) => void;
}

/**
 * Custom hook for server-side data table with pagination, filtering, and sorting
 *
 * Note: This hook uses TanStack Table's useReactTable which intentionally returns
 * non-memoized functions to prevent stale UI. The React Compiler warning is expected
 * and safe to ignore.
 */
export function useServerDataTable<TData>({
  columns,
  data: externalData,
  tableName,
  metaOptions = {},
  initialState = {},
  tableProps = {},
  pageSize = 10,
  hideColumns = {},
  onParamsChange,
}: UseServerDataTableProps<TData>) {
  const [data, setData] = useState<TData[]>([]);
  const [tableSettings, setTableSettings] = useState<TableSettings>({
    enableFullScreen: false,
    enableRowDense: false,
    enableSorting: true,
    enableColumnFilters: true,
  });
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: pageSize,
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

  const buildQueryParams = useCallback(() => {
    const params: Record<string, any> = {
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
    };

    if (globalFilter) {
      params.searchTerms = globalFilter;
    }

    columnFilters.forEach((filter) => {
      params[filter.id] = filter.value;
    });

    if (sorting.length > 0) {
      const sortField = sorting[0].id;
      const sortOrder = sorting[0].desc ? "desc" : "asc";
      params.sortBy = sortField;
      params.sortOrder = sortOrder;
    }

    return params;
  }, [pagination, globalFilter, columnFilters, sorting]);

  useEffect(() => {
    if (onParamsChange) {
      const params = buildQueryParams();
      const queryString = objectToQueryParam(params);
      onParamsChange(params, queryString);
    }
  }, [buildQueryParams, onParamsChange]);

  const handleGlobalFilterChange = useCallback((value: string) => {
    setGlobalFilter(value);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  const handleColumnFiltersChange = useCallback(
    (
      updaterOrValue:
        | ColumnFiltersState
        | ((old: ColumnFiltersState) => ColumnFiltersState)
    ) => {
      setColumnFilters(updaterOrValue);
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    []
  );

  const handleSortingChange = useCallback(
    (updaterOrValue: SortingState | ((old: SortingState) => SortingState)) => {
      setSorting(updaterOrValue);
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    []
  );

  // Memoize meta object
  const meta = useMemo(
    () => ({
      setTableSettings,
      setViewType,
      ...metaOptions,
    }),
    [setTableSettings, setViewType, metaOptions]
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
      globalFilter,
      sorting,
      columnFilters,
      columnVisibility,
      columnPinning,
      pagination,
      // Custom state extensions
      tableSettings,
      viewType,
    } as any,
    meta,
    // Server-side pagination settings
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
    enableSorting: tableSettings.enableSorting,
    enableColumnFilters: tableSettings.enableColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getRowCanExpand: () => true,
    getSortedRowModel: getSortedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    onGlobalFilterChange: handleGlobalFilterChange,
    onColumnFiltersChange: handleColumnFiltersChange,
    onSortingChange: handleSortingChange,
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    ...tableProps,
  });

  useLockScrollbar(tableSettings.enableFullScreen);

  return {
    viewType,
    table,
    tableSettings,
    flexRender,
    queryParams: buildQueryParams(),
  };
}
