import { CheckCircle2, FileCode2, FlaskConical, GitPullRequest, Plus, Radio } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { DataTable, type Column } from "../../components/DataTable";
import { FormulaForm } from "./FormulaForm";
import { SimulatorPanel } from "./SimulatorPanel";
import { StatCard } from "../../components/StatCard";
import { StatusBadge } from "../../components/StatusBadge";
import { formulas as mockFormulas } from "../../data/mockData";
import type { Formula } from "../../types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

function formatToday() {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date());
}

export function FormulaManagementPage() {
  const [formulas, setFormulas] = useState<Formula[]>(mockFormulas);
  const [formOpen, setFormOpen] = useState(false);
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [simulatorFormulaCode, setSimulatorFormulaCode] = useState(
    mockFormulas.find((formula) => formula.isActive)?.code ?? mockFormulas[0]?.code ?? ""
  );
  const [editing, setEditing] = useState<Formula | null>(null);
  const [deleting, setDeleting] = useState<Formula | null>(null);
  const activeFormula = formulas.find((formula) => formula.isActive);
  const simulatorFormula =
    formulas.find((formula) => formula.code === simulatorFormulaCode) ?? activeFormula ?? formulas[0];

  const setActiveFormula = (code: string) => {
    setFormulas((current) =>
      current.map((formula) => ({
        ...formula,
        isActive: formula.code === code
      }))
    );
  };

  const handleSave = (formula: Formula) => {
    const savedFormula = {
      ...formula,
      code: formula.code.trim(),
      name: formula.name.trim(),
      isActive: editing?.isActive ?? formula.isActive,
      updatedAt: formatToday()
    };

    setFormulas((current) => {
      if (!editing) {
        return [savedFormula, ...current];
      }

      return current.map((item) => (item.code === editing.code ? savedFormula : item));
    });

    setSimulatorFormulaCode((currentCode) => {
      if (editing?.code === currentCode) {
        return savedFormula.code;
      }

      return currentCode || savedFormula.code;
    });
    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleting) {
      return;
    }

    const deletingCode = deleting.code;

    setFormulas((current) => current.filter((formula) => formula.code !== deletingCode));

    if (deletingCode === simulatorFormulaCode) {
      const nextFormulas = formulas.filter((formula) => formula.code !== deletingCode);
      setSimulatorFormulaCode(nextFormulas.find((formula) => formula.isActive)?.code ?? nextFormulas[0]?.code ?? "");
    }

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
        key: "active",
        header: "Active",
        getSortValue: (row) => row.isActive,
        render: (row) =>
          row.isActive ? (
            <span className="inline-flex items-center gap-1.5 rounded bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <Radio size={13} className="fill-emerald-500 text-emerald-500" />
              Đang active
            </span>
          ) : (
            <span className="text-xs font-medium text-slate-400">Không active</span>
          )
      },
      {
        key: "expression",
        header: "Biểu thức rút gọn",
        render: (row) => (
          <span className="block max-w-72 truncate font-mono text-xs text-slate-600">
            {row.expression}
          </span>
        )
      },
      { key: "version", header: "Phiên bản", getSortValue: (row) => row.version, render: (row) => row.version },
      { key: "status", header: "Trạng thái", getSortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
      { key: "schedule", header: "Lịch áp dụng", getSortValue: (row) => row.schedule, render: (row) => row.schedule },
      { key: "updatedAt", header: "Cập nhật gần nhất", getSortValue: (row) => row.updatedAt, render: (row) => row.updatedAt },
      {
        key: "actions",
        header: "Thao tác",
        render: (row) => (
          <div className="flex gap-2">
            <Button
              variant="ghost"
              disabled={row.isActive}
              onClick={() => setActiveFormula(row.code)}
              className="h-8 rounded px-2 py-1 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 disabled:text-slate-400"
            >
              {row.isActive ? "Đang active" : "Đặt active"}
            </Button>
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
    []
  );

  return (
    <div className="space-y-5">
      <div>
        <div className="text-sm text-slate-500">Tham số / Quản trị công thức</div>
        <h1 className="mt-1 text-2xl font-bold text-cle-ink">Quản trị công thức</h1>
        <p className="mt-1 text-sm text-slate-600">
          Quản lý, xây dựng và triển khai các công thức tính điểm và hạn mức tín dụng.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Tổng công thức" value={String(formulas.length)} icon={FileCode2} tone="blue" />
        <StatCard
          label="Công thức active"
          value={activeFormula?.code ?? "-"}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Simulating"
          value={String(formulas.filter((formula) => formula.status === "SIMULATING").length)}
          icon={GitPullRequest}
          tone="orange"
        />
      </div>

      {activeFormula && (
        <section className="rounded border border-emerald-200 bg-emerald-50 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <CheckCircle2 size={17} />
                Công thức đang active
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-emerald-900">
                <span className="font-mono font-bold">{activeFormula.code}</span>
                <span>{activeFormula.name}</span>
                <span className="text-emerald-700">{activeFormula.version}</span>
              </div>
            </div>
            <span className="max-w-full truncate font-mono text-xs text-emerald-800">
              {activeFormula.expression}
            </span>
          </div>
        </section>
      )}

      <div className="flex items-center justify-between gap-3">
        <Button
          onClick={() => {
            setSimulatorFormulaCode(activeFormula?.code ?? formulas[0]?.code ?? "");
            setSimulatorOpen(true);
          }}
          className="inline-flex h-10 items-center gap-2 rounded border border-cle-border bg-white px-4 text-sm font-semibold text-cle-blue hover:bg-blue-50"
        >
          <FlaskConical size={17} /> Simulate
        </Button>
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

      <DataTable
        columns={columns}
        rows={formulas}
        rowKey={(row) => row.code}
      />

      <FormulaForm
        key={editing?.code ?? "new-formula"}
        open={formOpen}
        formula={editing}
        onOpenChange={(nextOpen) => {
          setFormOpen(nextOpen);

          if (!nextOpen) {
            setEditing(null);
          }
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

      <Dialog open={simulatorOpen} onOpenChange={setSimulatorOpen}>
        <DialogContent className="max-h-[88vh] w-[50vw] min-w-[760px] max-w-[calc(100vw-2rem)] gap-0 overflow-hidden border-cle-border bg-white p-0">
          <DialogHeader className="border-b border-cle-border px-6 py-5">
            <DialogTitle className="text-lg font-bold text-cle-ink">Simulate công thức</DialogTitle>
            <DialogDescription className="mt-1 text-sm text-slate-600">
              Chọn công thức, nhập giá trị parameter và chạy mô phỏng kết quả cuối cùng.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[calc(88vh-97px)] space-y-4 overflow-y-auto p-6 scrollbar-thin">
            <div className="grid grid-cols-[minmax(0,320px)_minmax(0,1fr)] gap-4">
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-slate-700">Công thức simulate</span>
                <Select value={simulatorFormula?.code ?? ""} onValueChange={setSimulatorFormulaCode}>
                  <SelectTrigger className="h-10 w-full rounded border-cle-border bg-white text-sm text-slate-700 focus:border-cle-blue focus:ring-2 focus:ring-blue-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {formulas.map((formula) => (
                      <SelectItem key={formula.code} value={formula.code}>
                        {formula.code} - {formula.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <div className="min-w-0 rounded border border-cle-border bg-slate-50 px-3 py-2">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Biểu thức
                </div>
                <div className="mt-1 truncate font-mono text-sm text-cle-ink">
                  {simulatorFormula?.expression ?? "-"}
                </div>
              </div>
            </div>

            {simulatorFormula && (
              <SimulatorPanel
                key={simulatorFormula.code}
                expression={simulatorFormula.expression}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
