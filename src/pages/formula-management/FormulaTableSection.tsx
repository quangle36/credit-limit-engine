import { Plus, RotateCcw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { DataTable, type Column } from "@/components/DataTable";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useCleData } from "@/state/CleDataContext";
import type { Formula } from "@/types";
import { FormulaForm } from "./FormulaForm";

type FormulaTableSectionProps = {
  activeStatusOverride?: Formula["status"];
  formulaScope?: "active" | "non-active" | "all";
  onSimulate?: (formula: Formula) => void;
  showConditionField?: boolean;
  showCreateButton?: boolean;
  showSearchAndFilters?: boolean;
};

function formatToday() {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date());
}

export function FormulaTableSection({
  activeStatusOverride,
  formulaScope = "all",
  onSimulate,
  showConditionField = false,
  showCreateButton = true,
  showSearchAndFilters = false
}: FormulaTableSectionProps) {
  const { formulas, parameters, setFormulas } = useCleData();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Formula | null>(null);
  const [deleting, setDeleting] = useState<Formula | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const scopedFormulas = useMemo(
    () => {
      if (formulaScope === "active") {
        return formulas.filter((formula) => formula.isActive);
      }

      if (formulaScope === "non-active") {
        return formulas.filter((formula) => !formula.isActive);
      }

      return formulas;
    },
    [formulaScope, formulas]
  );

  const statusOptions = useMemo(
    () => Array.from(new Set(scopedFormulas.map((formula) =>
      formula.isActive && activeStatusOverride ? activeStatusOverride : formula.status
    ))).sort(),
    [activeStatusOverride, scopedFormulas]
  );
  const visibleFormulas = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase("vi");

    return scopedFormulas.filter((formula) => {
      const matchesSearch = !normalizedQuery || [formula.code, formula.name, formula.expression]
        .some((value) => value.toLocaleLowerCase("vi").includes(normalizedQuery));
      const displayStatus = formula.isActive && activeStatusOverride
        ? activeStatusOverride
        : formula.status;
      const matchesStatus = statusFilter === "all" || displayStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [activeStatusOverride, scopedFormulas, searchQuery, statusFilter]);

  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== "all";

  const handleSave = (formula: Formula) => {
    const savedFormula = {
      ...formula,
      code: formula.code.trim(),
      name: formula.name.trim(),
      createdBy: "Maker",
      updatedBy: "Checker",
      updatedAt: formatToday()
    };

    setFormulas((current) => {
      if (!editing) return [savedFormula, ...current];

      return current.map((item) => {
        if (item.code === editing.code) return savedFormula;
        return savedFormula.isActive ? { ...item, isActive: false } : item;
      });
    });

    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleting) return;
    setFormulas((current) => current.filter((formula) => formula.code !== deleting.code));
    setDeleting(null);
  };

  const columns = useMemo<Column<Formula>[]>(
    () => [
      {
        key: "code",
        header: "Mã công thức",
        getSortValue: (row) => row.code,
        render: (row) => <span className="font-mono font-semibold text-cle-blue">{row.code}</span>
      },
      { key: "name", header: "Tên công thức", getSortValue: (row) => row.name, render: (row) => row.name },
      {
        key: "expression",
        header: "Biểu thức rút gọn",
        className: "normal-case",
        render: (row) => (
          <span className="block max-w-72 truncate font-mono text-xs text-slate-600" title={row.expression}>
            {row.expression}
          </span>
        )
      },
      {
        key: "status",
        header: "Trạng thái",
        getSortValue: (row) => row.isActive && activeStatusOverride ? activeStatusOverride : row.status,
        render: (row) => (
          <StatusBadge status={row.isActive && activeStatusOverride ? activeStatusOverride : row.status} />
        )
      },
      { key: "schedule", header: "Lịch áp dụng", getSortValue: (row) => row.schedule, render: (row) => row.schedule },
      { key: "createdBy", header: "Người tạo", getSortValue: (row) => row.createdBy, render: (row) => row.createdBy ?? "-" },
      { key: "updatedBy", header: "Người phê duyệt", getSortValue: (row) => row.updatedBy, render: (row) => row.updatedBy ?? "-" },
      { key: "updatedAt", header: "Cập nhật gần nhất", getSortValue: (row) => row.updatedAt, render: (row) => row.updatedAt },
      {
        key: "actions",
        header: "Thao tác",
        className: "normal-case",
        render: (row) => (
          <div className="flex items-center gap-1">
            {onSimulate ? (
              <Button
                variant="ghost"
                onClick={() => onSimulate(row)}
                className="h-8 gap-1.5 rounded px-2 py-1 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
               Giả lập
              </Button>
            ) : null}
            <Button
              variant="ghost"
              onClick={() => {
                setEditing(row);
                setFormOpen(true);
              }}
              className="h-8 rounded px-2 py-1 text-sm font-semibold text-cle-blue hover:bg-blue-50"
            >
              Sửa
            </Button>
            <Button
              variant="ghost"
              onClick={() => setDeleting(row)}
              className="h-8 rounded px-2 py-1 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              Xóa
            </Button>
          </div>
        )
      }
    ],
    [activeStatusOverride, onSimulate]
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      {showSearchAndFilters ? (
        <div className="flex shrink-0 flex-wrap items-center gap-3 rounded-lg border border-cle-border bg-white p-4 shadow-card">
          <label className="relative min-w-64 flex-1">
            <span className="sr-only">Tìm kiếm công thức</span>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="h-10 w-full rounded border-cle-border bg-white pl-9 pr-3 text-sm focus:border-cle-blue focus:ring-2 focus:ring-blue-100"
              placeholder="Tìm theo mã, tên hoặc biểu thức..."
            />
          </label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger aria-label="Lọc theo trạng thái" className="h-10 min-w-44 rounded border-cle-border bg-white text-sm">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả trạng thái</SelectItem>
              {statusOptions.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}
            </SelectContent>
          </Select>
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
              className="h-10 gap-2 rounded px-3 text-sm font-semibold text-cle-blue hover:bg-blue-50"
            >
              <RotateCcw size={16} /> Đặt lại
            </Button>
          ) : null}
        </div>
      ) : null}

      {showSearchAndFilters && showCreateButton ? (
        <div className="flex shrink-0 justify-start">
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 rounded bg-cle-blue px-4 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={17} /> Thêm công thức
          </Button>
        </div>
      ) : null}

      <DataTable
        columns={columns}
        rows={visibleFormulas}
        rowKey={(row) => row.code}
        emptyMessage={hasActiveFilters ? "Không tìm thấy công thức phù hợp." : "Chưa có công thức."}
      />

      <FormulaForm
        key={editing?.code ?? "new-formula"}
        open={formOpen}
        formula={editing}
        availableParameters={parameters}
        showConditionField={showConditionField}
        onOpenChange={(nextOpen) => {
          setFormOpen(nextOpen);
          if (!nextOpen) setEditing(null);
        }}
        onCancel={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Xóa công thức"
        text="Bạn có chắc muốn xóa công thức này?"
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
        confirmLabel="Xóa"
      >
        {deleting && (
          <div className="rounded border border-cle-border bg-slate-50 p-3 text-sm">
            <div className="font-mono font-bold text-cle-blue">{deleting.code}</div>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
