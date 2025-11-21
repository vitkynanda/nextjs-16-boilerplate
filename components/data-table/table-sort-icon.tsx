"use client";

import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { SortDirection } from "@tanstack/react-table";

interface TableSortIconProps {
  sorted: false | SortDirection;
}

export function TableSortIcon({ sorted }: TableSortIconProps) {
  if (sorted === "asc") {
    return <ArrowUp className="h-3 w-3" />;
  }

  if (sorted === "desc") {
    return <ArrowDown className="h-3 w-3" />;
  }

  return <ArrowUpDown className="h-3 w-3 opacity-50" />;
}
