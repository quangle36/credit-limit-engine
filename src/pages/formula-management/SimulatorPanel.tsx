import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Calculator, Download, FileSpreadsheet, LoaderCircle, Play, RotateCcw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  evaluateExpression,
  getExpressionIdentifiers,
  type ExpressionValue
} from "@/lib/expression-language";
import { useCleData } from "@/state/CleDataContext";
import type { Parameter } from "@/types";

type SimulatorPanelProps = {
  expression: string;
  formulaCode: string;
};

type SimulationVariable = {
  code: string;
  name: string;
  dataType: string;
  value: Parameter["value"];
};

type ProcessedExcelFile = {
  bytes: Uint8Array;
  fileName: string;
  caseCount: number;
  errorCount: number;
};

const inputClass =
  "h-9 w-full rounded border border-cle-border bg-white px-3 text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100";

const defaultValues: Record<string, string> = {
  LOYALTY: "false",
  NTB: "true",
  age: "32",
  base_limit: "80000000",
  base_score: "620",
  behavior_score: "780",
  card_limit: "100000000",
  cic_score: "710",
  cic_score_band: "72",
  dpd_penalty: "18",
  existing_emi: "3500000",
  income_band: "58",
  limit_base: "120000000",
  loyalty_bonus: "15000000",
  max_fa: "120000000",
  monthly_income: "30000000",
  no_of_col_negative_remark: "0",
  product_limit_cap: "150000000",
  promo_multiplier: "1.1",
  proposed_limit: "135000000",
  risk_multiplier: "0.85",
  tenure_months: "36",
  test_cap_limit: "300000000",
  test_decimal_value: "123.456",
  test_divisor: "2",
  test_end_date: "2026-07-02",
  test_fallback_limit: "50000000",
  test_floor_limit: "100000000",
  test_multiplier: "0.8",
  test_multiple: "5",
  test_optional_value: "PRESENT",
  test_score: "750",
  test_segment: "VIP",
  test_start_date: "2026-01-01",
  test_status: "ACTIVE",
  test_value_a: "120",
  test_value_b: "30",
  test_value_c: "10",
  total_outstanding_debt: "60000000",
  verified_asset_value: "250000000"
};

function expandCalculatedParameters(
  expression: string,
  parameters: ReturnType<typeof useCleData>["parameters"],
  resolving = new Set<string>()
): string {
  const parameterByCode = new Map(parameters.map((parameter) => [parameter.code.toLowerCase(), parameter]));

  return expression.replace(/@?([A-Za-z_][\w]*)/g, (token, rawCode: string) => {
    const parameter = parameterByCode.get(rawCode.toLowerCase());
    if (!parameter || resolving.has(parameter.code)) return token;

    const referencedCodes = getExpressionIdentifiers(parameter.ruleMapping);
    const isCalculated = referencedCodes.some((code) =>
      parameterByCode.has(code.toLowerCase()) && code.toLowerCase() !== parameter.code.toLowerCase()
    );
    if (!isCalculated) return token;

    const nextResolving = new Set(resolving).add(parameter.code);
    return `(${expandCalculatedParameters(parameter.ruleMapping, parameters, nextResolving)})`;
  });
}

function getSimulationVariableCodes(expression: string, expandedExpression: string, parameters: Parameter[]) {
  const parameterByCode = new Map(parameters.map((parameter) => [parameter.code.toLowerCase(), parameter]));
  const directInputCodes = getExpressionIdentifiers(expression).filter((code) => {
    const parameter = parameterByCode.get(code.toLowerCase());
    if (!parameter) return true;

    return !getExpressionIdentifiers(parameter.ruleMapping).some((referencedCode) =>
      parameterByCode.has(referencedCode.toLowerCase())
      && referencedCode.toLowerCase() !== parameter.code.toLowerCase()
    );
  });

  return Array.from(new Set([
    ...directInputCodes,
    ...getExpressionIdentifiers(expandedExpression)
  ]));
}

function formatResult(value: ExpressionValue) {
  if (typeof value === "number") {
    return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 4 }).format(value);
  }
  if (Array.isArray(value)) return value.join(", ");
  if (value === null) return "null";
  return String(value);
}

function toExcelResult(value: ExpressionValue): string | number | boolean {
  if (Array.isArray(value)) return value.join(", ");
  if (value === null) return "null";
  return value;
}

function getDefaultInputValue(variable: SimulationVariable, currentValue?: string) {
  if (currentValue !== undefined) return currentValue;
  if (variable.value !== null) {
    if (Array.isArray(variable.value)) {
      return variable.value.join(", ");
    }
    return String(variable.value);
  }
  if (defaultValues[variable.code] !== undefined) return defaultValues[variable.code];
  if (variable.dataType === "Boolean") return "false";
  if (variable.dataType === "Number") return "0";
  return "";
}

function safeFileName(value: string) {
  return value.trim().replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "formula";
}

function parseSimulationValues(
  valuesSource: Record<string, string>,
  variables: SimulationVariable[]
): Record<string, ExpressionValue> {
  const values: Record<string, ExpressionValue> = {};

  for (const variable of variables) {
    const rawValue = valuesSource[variable.code]?.trim() ?? "";
    if (variable.dataType === "Number") {
      const numberValue = Number(rawValue);
      if (rawValue === "" || !Number.isFinite(numberValue)) {
        throw new Error(`Giá trị của ${variable.code} phải là số.`);
      }
      values[variable.code] = numberValue;
    } else if (variable.dataType === "Boolean") {
      if (!/^(true|false)$/i.test(rawValue)) {
        throw new Error(`Giá trị của ${variable.code} phải là true hoặc false.`);
      }
      values[variable.code] = rawValue.toLowerCase() === "true";
    } else if (variable.dataType.endsWith("Array")) {
      const arrayValue = rawValue
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item) => variable.dataType === "Number Array" ? Number(item) : item);
      if (variable.dataType === "Number Array" && arrayValue.some((item) => !Number.isFinite(item))) {
        throw new Error(`Giá trị của ${variable.code} phải là danh sách số, phân tách bằng dấu phẩy.`);
      }
      values[variable.code] = arrayValue;
    } else if (variable.dataType === "Auto") {
      if (/^(true|false)$/i.test(rawValue)) values[variable.code] = rawValue.toLowerCase() === "true";
      else if (rawValue.toLowerCase() === "null") values[variable.code] = null;
      else if (rawValue !== "" && Number.isFinite(Number(rawValue))) values[variable.code] = Number(rawValue);
      else values[variable.code] = rawValue;
    } else {
      values[variable.code] = rawValue;
    }
  }

  return values;
}

function downloadExcelBytes(bytes: Uint8Array, fileName: string) {
  const arrayBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(arrayBuffer).set(bytes);
  const blob = new Blob([arrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function SimulatorPanel({ expression, formulaCode }: SimulatorPanelProps) {
  const { parameters } = useCleData();
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const simulationExpression = useMemo(
    () => expandCalculatedParameters(expression, parameters),
    [expression, parameters]
  );
  const expressionVariables = useMemo(
    () => getSimulationVariableCodes(expression, simulationExpression, parameters),
    [expression, parameters, simulationExpression]
  );
  const availableVariables = useMemo<SimulationVariable[]>(() => {
    return expressionVariables.map((code) => {
      const parameter = parameters.find((item) => item.code === code);

      return {
        code,
        name: parameter?.name ?? code,
        dataType: parameter?.dataType ?? "Auto",
        value: parameter?.value ?? null
      };
    });
  }, [expressionVariables, parameters]);

  const [inputValues, setInputValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      availableVariables.map((variable) => [variable.code, getDefaultInputValue(variable)])
    )
  );
  const [result, setResult] = useState<ExpressionValue | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [excelAction, setExcelAction] = useState<"download" | "upload" | null>(null);
  const [processedExcelFile, setProcessedExcelFile] = useState<ProcessedExcelFile | null>(null);

  useEffect(() => {
    if (expressionVariables.length === 0) {
      return;
    }

    setInputValues((current) => ({
      ...Object.fromEntries(
        availableVariables.map((variable) => [
          variable.code,
          getDefaultInputValue(variable, current[variable.code])
        ])
      ),
      ...current
    }));
    setResult(undefined);
    setError(null);
    setImportMessage(null);
    setProcessedExcelFile(null);
  }, [availableVariables, expressionVariables]);

  const runSimulation = (
    valuesSource: Record<string, string> = inputValues,
    variables: SimulationVariable[] = availableVariables
  ) => {
    try {
      const values = parseSimulationValues(valuesSource, variables);
      setResult(evaluateExpression(simulationExpression, values));
      setError(null);
    } catch (simulationError) {
      setResult(undefined);
      setError(simulationError instanceof Error ? simulationError.message : "Không thể tính toán.");
    }
  };

  const clearAllInputs = () => {
    setInputValues(Object.fromEntries(availableVariables.map((variable) => [variable.code, ""])));
    setResult(undefined);
    setError(null);
    setImportMessage(null);
    setProcessedExcelFile(null);
  };

  const downloadTemplate = async () => {
    if (availableVariables.length === 0) {
      setError("Công thức hiện tại không có parameter để tạo template.");
      return;
    }

    setExcelAction("download");
    setError(null);
    setImportMessage(null);

    try {
      const { default: ExcelJS } = await import("exceljs");
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Credit Limit Engine";
      workbook.created = new Date();

      const worksheet = workbook.addWorksheet("Simulation Inputs", {
        views: [{ state: "frozen", ySplit: 1 }]
      });
      const headerRow = worksheet.addRow(availableVariables.map((variable) => variable.code));
      worksheet.addRow(availableVariables.map(() => null));

      headerRow.height = 24;
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2563EB" } };
        cell.alignment = { vertical: "middle", horizontal: "center" };
        cell.border = {
          top: { style: "thin", color: { argb: "FFBFDBFE" } },
          left: { style: "thin", color: { argb: "FFBFDBFE" } },
          bottom: { style: "thin", color: { argb: "FFBFDBFE" } },
          right: { style: "thin", color: { argb: "FFBFDBFE" } }
        };
      });
      worksheet.columns.forEach((column) => {
        column.width = 24;
      });
      worksheet.getRow(2).eachCell({ includeEmpty: true }, (cell) => {
        cell.numFmt = "0.00";
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEFF6FF" } };
      });
      worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: 2, column: availableVariables.length }
      };

      const buffer = await workbook.xlsx.writeBuffer();
      downloadExcelBytes(
        new Uint8Array(buffer),
        `${safeFileName(formulaCode)}-simulation-template.xlsx`
      );
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "Không thể tạo template Excel.");
    } finally {
      setExcelAction(null);
    }
  };

  const importTemplate = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setExcelAction("upload");
    setError(null);
    setImportMessage(null);
    setProcessedExcelFile(null);

    try {
      const { default: ExcelJS } = await import("exceljs");
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const worksheet = workbook.worksheets[0];

      if (!worksheet) {
        throw new Error("File Excel không có worksheet dữ liệu.");
      }

      const columnByCode = new Map<string, number>();
      worksheet.getRow(1).eachCell((cell, columnNumber) => {
        const header = cell.text.trim().toLowerCase();
        if (header) columnByCode.set(header, columnNumber);
      });

      const missingCodes = availableVariables
        .map((variable) => variable.code)
        .filter((code) => !columnByCode.has(code.toLowerCase()));
      if (missingCodes.length > 0) {
        throw new Error(`Template thiếu column: ${missingCodes.join(", ")}.`);
      }

      const caseRows: Array<{ rowNumber: number; values: Record<string, string> }> = [];
      for (let rowNumber = 2; rowNumber <= worksheet.actualRowCount; rowNumber += 1) {
        const values = Object.fromEntries(
          availableVariables.map((variable) => {
            const columnNumber = columnByCode.get(variable.code.toLowerCase());
            return [variable.code, columnNumber ? worksheet.getRow(rowNumber).getCell(columnNumber).text.trim() : ""];
          })
        );
        if (Object.values(values).some((value) => value !== "")) {
          caseRows.push({ rowNumber, values });
        }
      }

      if (caseRows.length === 0) {
        throw new Error("File Excel chưa có case dữ liệu nào từ dòng 2.");
      }

      let existingResultColumnNumber: number | undefined;
      worksheet.getRow(1).eachCell((cell, columnNumber) => {
        if (cell.text.trim().toLowerCase() === "kết quả") {
          existingResultColumnNumber = columnNumber;
        }
      });
      if (existingResultColumnNumber !== undefined) {
        worksheet.spliceColumns(existingResultColumnNumber, 1);
      }

      const resultColumnNumber = worksheet.actualColumnCount + 1;
      const resultHeader = worksheet.getRow(1).getCell(resultColumnNumber);
      resultHeader.value = "Kết quả";
      resultHeader.font = { bold: true, color: { argb: "FFFFFFFF" } };
      resultHeader.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF059669" } };
      resultHeader.alignment = { vertical: "middle", horizontal: "center" };
      resultHeader.border = {
        top: { style: "thin", color: { argb: "FFA7F3D0" } },
        left: { style: "thin", color: { argb: "FFA7F3D0" } },
        bottom: { style: "thin", color: { argb: "FFA7F3D0" } },
        right: { style: "thin", color: { argb: "FFA7F3D0" } }
      };
      worksheet.getColumn(resultColumnNumber).width = 28;

      let errorCount = 0;
      let firstCaseResult: ExpressionValue | undefined;

      for (const [caseIndex, caseRow] of caseRows.entries()) {
        const resultCell = worksheet.getRow(caseRow.rowNumber).getCell(resultColumnNumber);
        try {
          const parsedValues = parseSimulationValues(caseRow.values, availableVariables);
          const caseResult = evaluateExpression(simulationExpression, parsedValues);
          resultCell.value = toExcelResult(caseResult);
          resultCell.font = { color: { argb: "FF047857" } };
          resultCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFECFDF5" } };
          if (caseIndex === 0) firstCaseResult = caseResult;
        } catch (caseError) {
          errorCount += 1;
          resultCell.value = `Lỗi: ${caseError instanceof Error ? caseError.message : "Không thể tính toán."}`;
          resultCell.font = { color: { argb: "FFB91C1C" } };
          resultCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF2F2" } };
        }
        resultCell.alignment = { vertical: "middle", wrapText: true };
      }

      worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: Math.max(2, worksheet.actualRowCount), column: worksheet.actualColumnCount }
      };

      const outputBuffer = await workbook.xlsx.writeBuffer();
      const processedFile: ProcessedExcelFile = {
        bytes: new Uint8Array(outputBuffer),
        fileName: `${safeFileName(formulaCode)}-simulation-result.xlsx`,
        caseCount: caseRows.length,
        errorCount
      };
      setProcessedExcelFile(processedFile);

      setInputValues((current) => ({ ...current, ...caseRows[0].values }));
      setResult(firstCaseResult);
      setImportMessage(
        `Đã xử lý ${caseRows.length} case từ ${file.name}${errorCount > 0 ? `, có ${errorCount} case lỗi` : ""}.`
      );
    } catch (uploadError) {
      setResult(undefined);
      setError(uploadError instanceof Error ? uploadError.message : "Không thể đọc template Excel.");
    } finally {
      setExcelAction(null);
    }
  };

  return (
    <Card className="rounded-lg border-cle-border bg-slate-50 py-0">
      <CardContent className="space-y-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mt-1 text-xs text-slate-500">
              Chọn parameter, nhập giá trị và chạy mô phỏng theo biểu thức hiện tại.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={excelAction !== null || availableVariables.length === 0}
              onClick={downloadTemplate}
              className="h-9 gap-2 rounded border-cle-border bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-cle-blue"
            >
              {excelAction === "download" ? <LoaderCircle size={15} className="animate-spin" /> : <Download size={15} />}
              Download template
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={excelAction !== null || availableVariables.length === 0}
              onClick={() => uploadInputRef.current?.click()}
              className="h-9 gap-2 rounded border-cle-border bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-cle-blue"
            >
              {excelAction === "upload" ? <LoaderCircle size={15} className="animate-spin" /> : <Upload size={15} />}
              Upload
            </Button>
            {processedExcelFile ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => downloadExcelBytes(processedExcelFile.bytes, processedExcelFile.fileName)}
                className="h-9 gap-2 rounded border-emerald-300 bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800"
              >
                <Download size={15} /> Download kết quả
              </Button>
            ) : null}
            <input
              ref={uploadInputRef}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="sr-only"
              aria-label="Upload template simulator Excel"
              onChange={importTemplate}
            />
            <Button
              type="button"
              variant="outline"
              disabled={availableVariables.length === 0}
              onClick={clearAllInputs}
              className="h-9 gap-2 rounded border-cle-border bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-cle-ink"
            >
              <RotateCcw size={15} />Reset
            </Button>
            <Button
              type="button"
              onClick={() => runSimulation()}
              className="inline-flex h-9 items-center gap-2 rounded bg-cle-blue px-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Play size={15} /> Chạy Simulator
            </Button>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">
          <FileSpreadsheet size={15} className="mt-0.5 shrink-0" />
          Template dùng header là tên biến. Mỗi dòng từ dòng 2 tương ứng một case; sau khi upload,
          hệ thống sẽ thêm cột Kết quả ở ngoài cùng bên phải và cho phép tải file đã xử lý.
        </div>

        <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              {availableVariables.length === 0 && (
                <div className="col-span-3 rounded border border-dashed border-cle-border bg-white px-3 py-4 text-sm text-slate-500">
                  Chưa có parameter để nhập giá trị.
                </div>
              )}
              {availableVariables.map((variable) => (
                <Label key={variable.code} className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600">{variable.code}</span>
                  <Input
                    type={variable.dataType === "Number" ? "number" : "text"}
                    className={inputClass}
                    value={inputValues[variable.code] ?? ""}
                    onChange={(event) => {
                      setInputValues((current) => ({
                        ...current,
                        [variable.code]: event.target.value
                      }));
                      setResult(undefined);
                      setError(null);
                    }}
                  />
                </Label>
              ))}
            </div>

            <Card className="rounded border-cle-border bg-white py-0">
              <CardContent className="p-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Calculator size={14} />
                  Giá trị cuối cùng
                </div>
                <div className="mt-2 text-2xl font-bold text-cle-ink">
                  {result === undefined ? "-" : formatResult(result)}
                </div>
                {importMessage && <div className="mt-2 text-xs font-semibold text-emerald-700">{importMessage}</div>}
                {processedExcelFile && (
                  <div className="mt-1 text-xs text-slate-500">
                    {processedExcelFile.caseCount - processedExcelFile.errorCount} thành công · {processedExcelFile.errorCount} lỗi
                  </div>
                )}
                {error && <div className="mt-2 text-xs font-semibold text-red-600">{error}</div>}
              </CardContent>
            </Card>
        </div>
      </CardContent>
    </Card>
  );
}
