import { ArrowDown, ArrowUp, ArrowUpDown, Filter } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";

type SortDirection = "asc" | "desc";
type DataValue = string | number | boolean | Date | null | undefined;

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  getFilterValue?: (row: T) => DataValue;
  getFilterValues?: (row: T) => DataValue[];
  compareFilterOptions?: (left: string, right: string) => number;
  getSortValue?: (row: T) => DataValue;
  className?: string;
};

type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
};

function formatGroupValue(value: DataValue) {
  if (value instanceof Date) {
    return value.toLocaleDateString("vi-VN");
  }

  if (value === true) {
    return "Có";
  }

  if (value === false) {
    return "Không";
  }

  return value === null || value === undefined || value === "" ? "Chưa có dữ liệu" : String(value);
}

function normalizeSortValue(value: DataValue) {
  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }

  if (typeof value === "string") {
    const dateMatch = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

    if (dateMatch) {
      return new Date(Number(dateMatch[3]), Number(dateMatch[2]) - 1, Number(dateMatch[1])).getTime();
    }

    const isoDate = Date.parse(value);

    if (!Number.isNaN(isoDate) && /^\d{4}-\d{2}-\d{2}/.test(value)) {
      return isoDate;
    }

    return value.toLocaleLowerCase("vi");
  }

  return value ?? "";
}

function compareValues(left: DataValue, right: DataValue) {
  const normalizedLeft = normalizeSortValue(left);
  const normalizedRight = normalizeSortValue(right);

  if (typeof normalizedLeft === "number" && typeof normalizedRight === "number") {
    return normalizedLeft - normalizedRight;
  }

  return String(normalizedLeft).localeCompare(String(normalizedRight), "vi", {
    numeric: true,
    sensitivity: "base"
  });
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyMessage = "Không có dữ liệu."
}: DataTableProps<T>) {
  const [sort, setSort] = useState<{ columnKey: string; direction: SortDirection } | null>(null);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});

  const filterOptionsByColumn = useMemo(() => {
    const options = new Map<string, { label: string; value: string }[]>();

    columns.forEach((column) => {
      if (!column.getFilterValue && !column.getFilterValues) {
        return;
      }

      const columnOptions = new Map<string, { label: string; value: string }>();

      rows.forEach((row) => {
        const values = column.getFilterValues?.(row) ?? [column.getFilterValue?.(row)];

        values.forEach((value) => {
          const label = formatGroupValue(value);
          columnOptions.set(label, { label, value: label });
        });
      });

      options.set(
        column.key,
        Array.from(columnOptions.values()).sort((left, right) =>
          column.compareFilterOptions
            ? column.compareFilterOptions(left.label, right.label)
            : left.label.localeCompare(right.label, "vi", { numeric: true, sensitivity: "base" })
        )
      );
    });

    return options;
  }, [columns, rows]);

  const filteredRows = useMemo(() => {
    const activeFilters = Object.entries(columnFilters).filter(([, value]) => value && value !== "all");

    if (activeFilters.length === 0) {
      return rows;
    }

    return rows.filter((row) =>
      activeFilters.every(([columnKey, filterValue]) => {
        const column = columns.find((item) => item.key === columnKey);
        const values = column?.getFilterValues?.(row) ?? [column?.getFilterValue?.(row)];
        return values.some((value) => formatGroupValue(value) === filterValue);
      })
    );
  }, [columnFilters, columns, rows]);

  const visibleRows = useMemo(() => {
    if (!sort) {
      return filteredRows;
    }

    const sortColumn = columns.find((column) => column.key === sort.columnKey);

    if (!sortColumn?.getSortValue) {
      return filteredRows;
    }

    return [...filteredRows].sort((left, right) => {
      const result = compareValues(sortColumn.getSortValue?.(left), sortColumn.getSortValue?.(right));
      return sort.direction === "asc" ? result : -result;
    });
  }, [columns, filteredRows, sort]);

  const handleSort = (column: Column<T>) => {
    if (!column.getSortValue) {
      return;
    }

    setSort((current) => {
      if (current?.columnKey !== column.key) {
        return { columnKey: column.key, direction: "asc" };
      }

      if (current.direction === "asc") {
        return { columnKey: column.key, direction: "desc" };
      }

      return null;
    });
  };

  return (
    <div className="flex min-h-0 max-h-full shrink overflow-hidden rounded border border-cle-border bg-white shadow-card [&_[data-slot=table-container]]:max-h-full [&_[data-slot=table-container]]:overflow-auto">
        <Table className="w-full min-w-max border-collapse text-left text-sm">
          <TableHeader className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-slate-50">
            <TableRow>
              {columns.map((column) => {
                const sortable = Boolean(column.getSortValue);
                const filterOptions = filterOptionsByColumn.get(column.key) ?? [];
                const filterable = filterOptions.length > 0;
                const activeSort = sort?.columnKey === column.key ? sort.direction : null;
                const activeFilter = columnFilters[column.key];
                const SortIcon = activeSort === "asc" ? ArrowUp : activeSort === "desc" ? ArrowDown : ArrowUpDown;

                return (
                  <TableHead
                    key={column.key}
                    className={`whitespace-nowrap border-b border-cle-border px-4 py-3 ${column.className ?? ""}`}
                  >
                    <div className="flex items-center gap-2">
                      {sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(column)}
                          className="inline-flex items-center gap-1.5 rounded text-left transition-colors hover:text-cle-blue focus:outline-none focus:ring-2 focus:ring-blue-100"
                        >
                          <span>{column.header}</span>
                          <SortIcon size={14} className={activeSort ? "text-cle-blue" : "text-slate-400"} />
                        </button>
                      ) : (
                        <span>{column.header}</span>
                      )}
                      {filterable && (
                        <Select
                          value={activeFilter ?? "all"}
                          onValueChange={(value) =>
                            setColumnFilters((current) => ({
                              ...current,
                              [column.key]: value
                            }))
                          }
                        >
                          <SelectTrigger
                            aria-label={`Lọc ${column.header}`}
                            className="h-7 w-7 rounded border-cle-border bg-white p-0 text-slate-500 focus:border-cle-blue focus:ring-2 focus:ring-blue-100 [&>svg:last-child]:hidden"
                          >
                            <Filter size={14} className={activeFilter && activeFilter !== "all" ? "mx-auto text-cle-blue" : "mx-auto"} />
                          </SelectTrigger>
                          <SelectContent align="end">
                            <SelectItem value="all">Tất cả</SelectItem>
                            {filterOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-cle-border">
            {visibleRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="px-4 py-10 text-center text-sm text-slate-500">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : visibleRows.map((row) => (
              <TableRow key={rowKey(row)} className="hover:bg-slate-50">
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    className={`whitespace-nowrap px-4 py-3 align-middle text-slate-700 ${column.className ?? ""}`}
                  >
                    {column.render(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
    </div>
  );
}
