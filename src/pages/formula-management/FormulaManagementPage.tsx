import { CheckCircle2, Eye, EyeOff } from "lucide-react";
import { useMemo, useState } from "react";
import { useCleData } from "../../state/CleDataContext";
import type { Parameter } from "../../types";
import { Button } from "@/components/ui/button";
import { ReadOnlyExpressionEditor, type ExpressionHighlight } from "@/components/ExpressionEditor";
import { FormulaTableSection } from "./FormulaTableSection";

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

type FormulaManagementContentProps = {
  showConditionField: boolean;
  showCreateButton: boolean;
  title: string;
};

function FormulaManagementContent({
  showConditionField,
  showCreateButton,
  title
}: FormulaManagementContentProps) {
  const { formulas, parameters } = useCleData();
  const [showActiveDetails, setShowActiveDetails] = useState(false);
  const activeFormula = formulas.find((formula) => formula.isActive);

  return (
    <div className="flex h-full min-h-0 flex-col gap-5">
      <div className="shrink-0">
        <h1 className="mt-1 text-2xl font-bold text-cle-ink">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Cài đặt công thức. 
        </p>
      </div>

      {activeFormula && (
        <div className="shrink-0 space-y-3">
          <section className="rounded border border-emerald-200 bg-emerald-50 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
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
              <Button
                type="button"
                variant="outline"
                aria-expanded={showActiveDetails}
                onClick={() => setShowActiveDetails((current) => !current)}
                className="h-9 gap-2 rounded border-emerald-300 bg-white px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800"
              >
                {showActiveDetails ? <EyeOff size={15} /> : <Eye size={15} />}
                {showActiveDetails ? "Ẩn chi tiết" : "Hiển thị chi tiết"}
              </Button>
            </div>
          </section>
          <ActiveExpression
            expression={activeFormula.expression}
            mode={showActiveDetails ? "expanded" : "variable-tooltip"}
            parameters={parameters}
          />
        </div>
      )}

      <FormulaTableSection
        formulaScope="active"
        showConditionField={showConditionField}
        showCreateButton={showCreateButton}
      />
    </div>
  );
}

export function FormulaManagementPage() {
  return (
    <FormulaManagementContent
      title="Quản trị công thức"
      showConditionField={false}
      showCreateButton={false}
    />
  );
}

export function FormulaManagementPage2() {
  return (
    <FormulaManagementContent
      title="Quản trị công thức 2"
      showConditionField
      showCreateButton
    />
  );
}
