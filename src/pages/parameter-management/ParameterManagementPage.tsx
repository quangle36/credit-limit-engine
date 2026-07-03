import { Database, Hourglass, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { DataTable, type Column } from "../../components/DataTable";
import { ParameterForm } from "./ParameterForm";
import { StatCard } from "../../components/StatCard";
import { Toolbar } from "../../components/Toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCleData } from "../../state/CleDataContext";
import type { Parameter, ParameterMode, ParameterValue } from "../../types";
import { getExpressionIdentifiers } from "@/lib/expression-language";

const parameterModeLabels: Record<ParameterMode, string> = {
  FIXED: "Giá trị cố định",
  EXPRESSION: "Biến biểu thức"
};

function formatParameterValue(value: ParameterValue) {
  if (value === null) return "-";
  if (Array.isArray(value)) return JSON.stringify(value);
  return String(value);
}

function formatToday() {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date());
}

function getActiveFormulaParameterCodes(expression: string, parameters: Parameter[]) {
  const parameterByCode = new Map(parameters.map((parameter) => [parameter.code.toLowerCase(), parameter]));
  const activeCodes = new Set<string>();

  const includeParameter = (code: string) => {
    const parameter = parameterByCode.get(code.toLowerCase());
    if (!parameter || activeCodes.has(parameter.code.toLowerCase())) return;

    activeCodes.add(parameter.code.toLowerCase());
    if (parameter.mode === "EXPRESSION") {
      getExpressionIdentifiers(parameter.ruleMapping).forEach(includeParameter);
    }
  };

  getExpressionIdentifiers(expression).forEach(includeParameter);
  return activeCodes;
}

export function ParameterManagementPage() {
  const { formulas, parameters, setParameters } = useCleData();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Parameter | null>(null);
  const [deleting, setDeleting] = useState<Parameter | null>(null);

  const pendingCount = parameters.filter((parameter) => parameter.status === "PENDING").length;
  const activeFormulaParameterCodes = useMemo(() => {
    const activeFormula = formulas.find((formula) => formula.isActive);
    return activeFormula ? getActiveFormulaParameterCodes(activeFormula.expression, parameters) : new Set<string>();
  }, [formulas, parameters]);

  const handleSave = (parameter: Parameter) => {
    const savedParameter = {
      ...parameter,
      code: parameter.code.trim(),
      name: parameter.name.trim(),
      createdBy: "Maker",
      updatedBy: "Checker",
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
        key: "kind",
        header: "Loại",
        getFilterValue: (row) => parameterModeLabels[row.mode],
        getSortValue: (row) => parameterModeLabels[row.mode],
        render: (row) => {
          return (
            <Badge
              variant="outline"
              className={row.mode === "FIXED"
                ? "rounded bg-slate-50 text-slate-700 ring-slate-200"
                : "rounded bg-blue-50 text-cle-blue ring-blue-200"}
            >
              {parameterModeLabels[row.mode]}
            </Badge>
          );
        }
      },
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
            title={row.mode === "EXPRESSION" ? row.ruleMapping || undefined : undefined}
          >
            {row.mode === "EXPRESSION" ? row.ruleMapping || "-" : "-"}
          </span>
        )
      },
      { key: "dataType", header: "Kiểu dữ liệu", getSortValue: (row) => row.dataType, render: (row) => row.dataType },
      {
        key: "value",
        header: "Giá trị",
        getSortValue: (row) => formatParameterValue(row.value),
        render: (row) => {
          const value = formatParameterValue(row.value);
          return <span className="block max-w-56 truncate font-mono text-xs" title={value}>{value}</span>;
        }
      },
      { key: "createdBy", header: "Người tạo", getSortValue: (row) => row.createdBy, render: (row) => row.createdBy ?? "-" },
      { key: "updatedBy", header: "Người phê duyệt", getSortValue: (row) => row.updatedBy, render: (row) => row.updatedBy ?? "-" },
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
        <h1 className="mt-1 text-2xl font-bold text-cle-ink">Quản trị tham số</h1>
        <p className="mt-1 text-sm text-slate-600">
          Quản lý danh mục tham số sử dụng trong tính toán hạn mức tín dụng.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Tổng tham số" value={String(parameters.length)} icon={Database} tone="blue" />
        <StatCard label="Chờ duyệt" value={String(pendingCount)} icon={Hourglass} tone="orange" />
      </div>

      <Toolbar
        searchPlaceholder="Tìm kiếm mã hoặc tên tham số..."
        selects={[
          { label: "Kiểu dữ liệu", options: ["Number", "String", "Boolean", "String Array", "Number Array", "Date"] }
        ]}
      />

      <div className="flex justify-start">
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
        lockProtectedFields={Boolean(editing && activeFormulaParameterCodes.has(editing.code.toLowerCase()))}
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
