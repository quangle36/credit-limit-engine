import { Play, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { DataTable, type Column } from "@/components/DataTable";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { useCleData } from "@/state/CleDataContext";
import type { Formula } from "@/types";
import { FormulaForm } from "./FormulaForm";

type FormulaTableSectionProps = {
  onSimulate?: (formula: Formula) => void;
  showConditionField?: boolean;
  showCreateButton?: boolean;
};

function formatToday() {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date());
}

export function FormulaTableSection({
  onSimulate,
  showConditionField = false,
  showCreateButton = true
}: FormulaTableSectionProps) {
  const { formulas, parameters, setFormulas } = useCleData();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Formula | null>(null);
  const [deleting, setDeleting] = useState<Formula | null>(null);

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
      { key: "status", header: "Trạng thái", getSortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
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
    [onSimulate]
  );

  return (
    <div className="space-y-4">
      {/* {showCreateButton ? (
        <div className="flex justify-end">
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 rounded bg-cle-blue px-4 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={17} /> Tạo công thức
          </Button>
        </div>
      ) : null} */}

      <DataTable columns={columns} rows={formulas} rowKey={(row) => row.code} />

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
