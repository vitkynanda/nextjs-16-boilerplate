"use client";

import { Table as TanstackTable } from "@tanstack/react-table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface ServerPagination {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface PaginationSectionProps<TData> {
  table: TanstackTable<TData>;
  pagination?: ServerPagination | null;
  isLoading?: boolean;
}

export function PaginationSection<TData>({
  table,
  pagination,
  isLoading = false,
}: PaginationSectionProps<TData>) {
  const paginationState = table.getState().pagination;
  const isMobile = useIsMobile();

  // Check if using server-side pagination
  const isServerSide = !!pagination;

  let totalEntries: number;
  let currentPageRows: any[];
  let startEntry: number;
  let endEntry: number;
  let pageCount: number;
  let currentPage: number;

  if (isServerSide && pagination) {
    // Server-side pagination data
    totalEntries = pagination.totalItems;
    currentPageRows = table.getRowModel().rows;
    currentPage = pagination.currentPage;
    pageCount = pagination.totalPages;

    // Calculate range for server-side pagination
    startEntry =
      totalEntries > 0
        ? (pagination.currentPage - 1) * pagination.pageSize + 1
        : 0;
    endEntry = Math.min(startEntry + currentPageRows.length - 1, totalEntries);
  } else {
    // Client-side pagination (fallback)
    const filteredRowModel = table.getFilteredRowModel();
    currentPageRows = table.getRowModel().rows;

    totalEntries = filteredRowModel.rows.length;
    currentPage = paginationState.pageIndex + 1;
    pageCount = table.getPageCount();

    // Calculate range for client-side pagination
    startEntry =
      totalEntries > 0
        ? paginationState.pageIndex * paginationState.pageSize + 1
        : 0;
    endEntry = Math.min(startEntry + currentPageRows.length - 1, totalEntries);
  }

  // Handle page size change
  const handlePageSizeChange = (newPageSize: string) => {
    table.setPageSize(Number(newPageSize));
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= pageCount && !isLoading) {
      table.setPageIndex(page - 1);
    }
  };

  // Check if pagination should be disabled
  const isPaginationDisabled = isLoading || pageCount <= 1;
  const canGoPrevious = currentPage > 1 && !isLoading;
  const canGoNext = currentPage < pageCount && !isLoading;

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    const siblingCount = isMobile ? 0 : 1;
    const totalPageNumbers = siblingCount + 5;

    // Case 1: If the number of pages is less than the page numbers we want to show in our
    // paginationComponent, we return the range [1..totalPageCount]
    if (pageCount <= totalPageNumbers) {
      for (let i = 1; i <= pageCount; i++) {
        pages.push(i);
      }
      return pages;
    }

    // Calculate left and right sibling index and make sure they are within range 1 and totalPageCount
    const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
    const rightSiblingIndex = Math.min(currentPage + siblingCount, pageCount);

    // We do not show dots just when there is just one page number to be inserted between the extremes of sibling and the page limits
    // i.e 1 and leftSiblingIndex and rightSiblingIndex and totalPageCount
    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < pageCount - 2;

    const firstPageIndex = 1;
    const lastPageIndex = pageCount;

    // Case 2: No left dots to show, but rights dots to be shown
    if (!shouldShowLeftDots && shouldShowRightDots) {
      const leftItemCount = 3 + 2 * siblingCount;
      const leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);

      return [...leftRange, "ellipsis", pageCount];
    }

    // Case 3: No right dots to show, but left dots to be shown
    if (shouldShowLeftDots && !shouldShowRightDots) {
      const rightItemCount = 3 + 2 * siblingCount;
      const rightRange = Array.from(
        { length: rightItemCount },
        (_, i) => pageCount - rightItemCount + i + 1
      );
      return [firstPageIndex, "ellipsis", ...rightRange];
    }

    // Case 4: Both left and right dots to be shown
    if (shouldShowLeftDots && shouldShowRightDots) {
      const middleRange = Array.from(
        { length: rightSiblingIndex - leftSiblingIndex + 1 },
        (_, i) => leftSiblingIndex + i
      );
      return [
        firstPageIndex,
        "ellipsis",
        ...middleRange,
        "ellipsis",
        lastPageIndex,
      ];
    }

    return pages;
  };

  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      {/* Page size selector */}
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Show</span>
        <Select
          value={String(paginationState.pageSize)}
          onValueChange={handlePageSizeChange}
          disabled={isLoading}
        >
          <SelectTrigger className="h-8 w-[70px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[10, 20, 30, 40, 50, 100].map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-muted-foreground">entries</span>
        {isLoading && (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>

      {/* Pagination controls */}
      {pageCount > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() =>
                  canGoPrevious && handlePageChange(currentPage - 1)
                }
                className={
                  !canGoPrevious
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>

            {getPageNumbers().map((page, index) =>
              page === "ellipsis" ? (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={page}>
                  <PaginationLink
                    onClick={() => handlePageChange(page)}
                    isActive={currentPage === page}
                    className={
                      isPaginationDisabled
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              )
            )}

            <PaginationItem>
              <PaginationNext
                onClick={() => canGoNext && handlePageChange(currentPage + 1)}
                className={
                  !canGoNext
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      {/* Entry count */}
      <div className="text-sm text-muted-foreground">
        {totalEntries > 0 ? (
          <>
            {startEntry} - {endEntry} of {totalEntries} entries
          </>
        ) : (
          "No entries found"
        )}
      </div>
    </div>
  );
}
