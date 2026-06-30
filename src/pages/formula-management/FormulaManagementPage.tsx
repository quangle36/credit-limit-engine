import { CheckCircle2, FileCode2, GitPullRequest, Plus, Radio } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { DataTable, type Column } from "../../components/DataTable";
import { FormulaForm } from "./FormulaForm";
import { StatCard } from "../../components/StatCard";
import { StatusBadge } from "../../components/StatusBadge";
import { useCleData } from "../../state/CleDataContext";
import type { Formula, Parameter } from "../../types";
import { Button } from "@/components/ui/button";
import { ReadOnlyExpressionEditor, type ExpressionHighlight } from "@/components/ExpressionEditor";

function formatToday() {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date());
}

function getReferencedParameters(expression: string, parameters: Parameter[]) {
  const parameterByCode = new Map(parameters.map((parameter) => [parameter.code.toLowerCase(), parameter]));
  const matches = Array.from(expression.matchAll(/@?([A-Za-z_][\w]*)/g));
  const seenCodes = new Set<string>();

  return matches.reduce<Parameter[]>((referenced, match) => {
    const parameter = parameterByCode.get(match[1].toLowerCase());

    if (!parameter || seenCodes.has(parameter.code)) {
      return referenced;
    }

    seenCodes.add(parameter.code);
    referenced.push(parameter);
    return referenced;
  }, []);
}

type CalculatedExpansion = {
  parameter: Parameter;
  replacement: string;
};

function expandCalculatedParameters(
  expression: string,
  parameters: Parameter[],
  expansions: Map<string, CalculatedExpansion>,
  resolving = new Set<string>()
): string {
  const parameterByCode = new Map(parameters.map((parameter) => [parameter.code.toLowerCase(), parameter]));

  return expression
    .split(/(@?[A-Za-z_][\w]*)/g)
    .filter(Boolean)
    .map((token) => {
      const code = token.startsWith("@") ? token.slice(1) : token;
      const parameter = parameterByCode.get(code.toLowerCase());
      const isCalculatedParameter = parameter
        ? getReferencedParameters(parameter.ruleMapping, parameters).some((source) => source.code !== parameter.code)
        : false;

      if (!parameter || !isCalculatedParameter || resolving.has(parameter.code)) {
        return token;
      }

      const nextResolving = new Set(resolving).add(parameter.code);
      const replacement = `(${expandCalculatedParameters(parameter.ruleMapping, parameters, expansions, nextResolving)})`;
      expansions.set(parameter.code, { parameter, replacement });
      return replacement;
    })
    .join("");
}

function formatConditionalExpression(expression: string) {
  return expression
    .replace(/\s*\b(if|then|else)\b\s*/gi, (_, keyword: string) => `\n${keyword.toLowerCase()} `)
    .trim();
}

function buildActiveExpression(expression: string, parameters: Parameter[]) {
  const expansions = new Map<string, CalculatedExpansion>();
  const expandedExpression = expandCalculatedParameters(expression, parameters, expansions);
  const value = formatConditionalExpression(expandedExpression);
  const highlights: ExpressionHighlight[] = [];

  expansions.forEach(({ parameter, replacement }) => {
    const formattedReplacement = formatConditionalExpression(replacement);
    let searchFrom = 0;

    while (searchFrom < value.length) {
      const start = value.indexOf(formattedReplacement, searchFrom);
      if (start < 0) break;
      highlights.push({
        start,
        end: start + formattedReplacement.length,
        code: parameter.code,
        name: parameter.name
      });
      searchFrom = start + formattedReplacement.length;
    }
  });

  return { value, highlights };
}

function buildVariableTooltipExpression(expression: string, parameters: Parameter[]) {
  const value = formatConditionalExpression(expression);
  const parameterByCode = new Map(parameters.map((parameter) => [parameter.code.toLowerCase(), parameter]));
  const highlights: ExpressionHighlight[] = [];

  for (const match of value.matchAll(/@?([A-Za-z_][\w]*)/g)) {
    const parameter = parameterByCode.get(match[1].toLowerCase());
    const isCalculatedParameter = parameter
      ? getReferencedParameters(parameter.ruleMapping, parameters).some((source) => source.code !== parameter.code)
      : false;

    if (!parameter || !isCalculatedParameter || match.index === undefined) continue;
    highlights.push({
      start: match.index,
      end: match.index + match[0].length,
      code: parameter.code,
      name: parameter.name,
      detail: formatConditionalExpression(parameter.ruleMapping)
    });
  }

  return { value, highlights };
}

function ActiveExpression({
  expression,
  parameters,
  mode
}: {
  expression: string;
  parameters: Parameter[];
  mode: "expanded" | "variable-tooltip";
}) {
  const activeExpression = useMemo(
    () => mode === "expanded"
      ? buildActiveExpression(expression, parameters)
      : buildVariableTooltipExpression(expression, parameters),
    [expression, mode, parameters]
  );

  return (
    <ReadOnlyExpressionEditor
      ariaLabel="Công thức active"
      highlights={activeExpression.highlights}
      value={activeExpression.value}
    />
  );
}

type FormulaManagementPageProps = {
  activeExpressionMode?: "expanded" | "variable-tooltip";
  pageTitle?: string;
};

export function FormulaManagementPage({
  activeExpressionMode = "expanded",
  pageTitle = "Quản trị công thức"
}: FormulaManagementPageProps = {}) {
  const { formulas, parameters, setFormulas } = useCleData();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Formula | null>(null);
  const [deleting, setDeleting] = useState<Formula | null>(null);
  const activeFormula = formulas.find((formula) => formula.isActive);

  const handleSave = (formula: Formula) => {
    const savedFormula = {
      ...formula,
      code: formula.code.trim(),
      name: formula.name.trim(),
      createdBy: editing?.createdBy ?? formula.createdBy ?? "admin.cle",
      updatedBy: "admin.cle",
      updatedAt: formatToday()
    };

    setFormulas((current) => {
      if (!editing) {
        return [savedFormula, ...current];
      }

      return current.map((item) => {
        if (item.code === editing.code) {
          return savedFormula;
        }

        return savedFormula.isActive ? { ...item, isActive: false } : item;
      });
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
              Active
            </span>
          ) : (
            <span className="text-xs font-medium text-slate-400">Inactive</span>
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
      { key: "status", header: "Trạng thái", getSortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
      { key: "schedule", header: "Lịch áp dụng", getSortValue: (row) => row.schedule, render: (row) => row.schedule },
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
        <div className="text-sm text-slate-500">Tham số / {pageTitle}</div>
        <h1 className="mt-1 text-2xl font-bold text-cle-ink">{pageTitle}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Quản lý, xây dựng và triển khai các công thức tính điểm và hạn mức tín dụng.
        </p>
      </div>

      {/* <div className="grid grid-cols-3 gap-4">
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
      </div> */}

      {activeFormula && (
        <div className="space-y-3">
          <section className="rounded border border-emerald-200 bg-emerald-50 px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <CheckCircle2 size={17} />
                Công thức active
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-emerald-900">
                <span className="font-mono font-bold">{activeFormula.code}</span>
                <span>{activeFormula.name}</span>
                <span className="text-emerald-700">{activeFormula.version}</span>
              </div>
            </div>
          </section>
          <ActiveExpression
            expression={activeFormula.expression}
            mode={activeExpressionMode}
            parameters={parameters}
          />
        </div>
      )}

      <div className="flex items-center justify-end gap-3">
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

      <DataTable
        columns={columns}
        rows={formulas}
        rowKey={(row) => row.code}
      />

      <FormulaForm
        key={editing?.code ?? "new-formula"}
        open={formOpen}
        formula={editing}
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

export function FormulaManagementPage2() {
  return (
    <FormulaManagementPage
      activeExpressionMode="variable-tooltip"
      pageTitle="Quản trị công thức 2"
    />
  );
}
