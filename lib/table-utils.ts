import { FilterFn, Row } from "@tanstack/react-table";
import { rankItem } from "@tanstack/match-sorter-utils";

/**
 * Simple filter function for global filtering
 */
export const simpleFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemValue = row.getValue(columnId);

  if (itemValue == null) {
    return false;
  }

  const stringValue = String(itemValue).toLowerCase();
  const searchValue = String(value).toLowerCase();

  return stringValue.includes(searchValue);
};

/**
 * Fuzzy filter function using match-sorter
 */
export const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);

  addMeta({
    itemRank,
  });

  return itemRank.passed;
};

/**
 * Convert object to query parameters
 */
export function objectToQueryParam(params: Record<string, any>): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.append(key, String(value));
    }
  });

  return searchParams.toString();
}

/**
 * Date range filter function
 */
export const dateRangeFilter: FilterFn<any> = (row, columnId, value) => {
  const date = row.getValue(columnId) as Date;
  const [start, end] = value as [Date, Date];

  if (!start && !end) return true;
  if (!date) return false;

  const dateTime = new Date(date).getTime();

  if (start && end) {
    return dateTime >= start.getTime() && dateTime <= end.getTime();
  } else if (start) {
    return dateTime >= start.getTime();
  } else if (end) {
    return dateTime <= end.getTime();
  }

  return true;
};

/**
 * Number range filter function
 */
export const numberRangeFilter: FilterFn<any> = (row, columnId, value) => {
  const num = row.getValue(columnId) as number;
  const [min, max] = value as [number, number];

  if (min === undefined && max === undefined) return true;
  if (num === undefined || num === null) return false;

  if (min !== undefined && max !== undefined) {
    return num >= min && num <= max;
  } else if (min !== undefined) {
    return num >= min;
  } else if (max !== undefined) {
    return num <= max;
  }

  return true;
};
