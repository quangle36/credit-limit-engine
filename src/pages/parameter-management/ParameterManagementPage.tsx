import { Database, Hourglass, ListChecks, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { DataTable, type Column } from "../../components/DataTable";
import { ParameterForm } from "./ParameterForm";
import { StatCard } from "../../components/StatCard";
import { StatusBadge } from "../../components/StatusBadge";
import { Toolbar } from "../../components/Toolbar";
import { Button } from "@/components/ui/button";
import { useCleData } from "../../state/CleDataContext";
import type { Parameter } from "../../types";

function formatToday() {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date());
}

export function ParameterManagementPage() {
  const { parameters, setParameters } = useCleData();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Parameter | null>(null);
  const [deleting, setDeleting] = useState<Parameter | null>(null);

  const activeCount = parameters.filter((parameter) => parameter.status === "ACTIVE").length;
  const pendingCount = parameters.filter((parameter) => parameter.status === "PENDING").length;

  const handleSave = (parameter: Parameter) => {
    const savedParameter = {
      ...parameter,
      code: parameter.code.trim(),
      name: parameter.name.trim(),
      createdBy: editing?.createdBy ?? parameter.createdBy ?? "admin.cle",
      updatedBy: "admin.cle",
      updatedAt: formatToday()
    };

    setParameters((current) => {
      if (!editing) {
        return [savedParameter, ...current];
      }

      return current.map((item) => (item.code === editing.code ? savedParameter : item));
    });

    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleting) {
      return;
    }

    setParameters((current) => current.filter((parameter) => parameter.code !== deleting.code));
    setDeleting(null);
  };

  const columns = useMemo<Column<Parameter>[]>(
    () => [
      {
        key: "code",
        header: "Mã tham số",
        getSortValue: (row) => row.code,
        render: (row) => <span className="font-mono font-semibold text-cle-blue">{row.code}</span>
      },
      { key: "name", header: "Tên tham số", getSortValue: (row) => row.name, render: (row) => row.name },
      {
        key: "group",
        header: "Nhóm",
        getFilterValue: (row) => row.group,
        getSortValue: (row) => row.group,
        render: (row) => row.group
      },
      {
        key: "ruleMapping",
        header: "Biểu thức rút gọn",
        render: (row) => (
          <span
            className="block max-w-72 truncate font-mono text-xs text-slate-600"
            title={row.ruleMapping || undefined}
          >
            {row.ruleMapping || "-"}
          </span>
        )
      },
      { key: "dataType", header: "Kiểu dữ liệu", getSortValue: (row) => row.dataType, render: (row) => row.dataType },
      { key: "status", header: "Trạng thái", getSortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
      { key: "createdBy", header: "Người tạo", getSortValue: (row) => row.createdBy, render: (row) => row.createdBy ?? "-" },
      { key: "updatedBy", header: "Người cập nhật", getSortValue: (row) => row.updatedBy, render: (row) => row.updatedBy ?? "-" },
      { key: "updatedAt", header: "Cập nhật gần nhất", getSortValue: (row) => row.updatedAt, render: (row) => row.updatedAt },
      {
        key: "actions",
        header: "Thao tác",
        render: (row) => (
          <div className="flex gap-2">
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
        <div className="text-sm text-slate-500">Tham số / Quản trị tham số</div>
        <h1 className="mt-1 text-2xl font-bold text-cle-ink">Quản trị tham số</h1>
        <p className="mt-1 text-sm text-slate-600">
          Quản lý danh mục tham số sử dụng trong tính toán hạn mức tín dụng.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Tổng tham số" value={String(parameters.length)} icon={Database} tone="blue" />
        <StatCard label="Activating" value={String(activeCount)} icon={ListChecks} tone="green" />
        <StatCard label="Chờ duyệt" value={String(pendingCount)} icon={Hourglass} tone="orange" />
      </div>

      <Toolbar
        searchPlaceholder="Tìm kiếm mã hoặc tên tham số..."
        selects={[
          { label: "Trạng thái", options: ["ACTIVE", "PENDING", "INACTIVE"] },
          { label: "Kiểu dữ liệu", options: ["Number", "String", "Boolean", "String Array", "Number Array"] }
        ]}
      />

      <div className="flex justify-end">
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="inline-flex h-10 items-center gap-2 rounded bg-cle-blue px-4 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={17} /> Thêm tham số
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={parameters}
        rowKey={(row) => row.code}
      />

      <ParameterForm
        key={editing?.code ?? "new-parameter"}
        open={formOpen}
        parameter={editing}
        availableParameters={parameters}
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
        title="Xóa tham số"
        text="Bạn có chắc muốn xóa tham số này?"
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
        confirmLabel="Xóa"
      >
        {deleting && (
          <div className="rounded border border-cle-border bg-slate-50 p-3 text-sm">
            <div className="font-mono font-bold text-cle-blue">{deleting.code}</div>
            <div className="mt-1 text-slate-700">{deleting.name}</div>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
