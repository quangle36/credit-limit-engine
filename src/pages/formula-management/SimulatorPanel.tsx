import { useEffect, useMemo, useState } from "react";
import { Calculator, Play } from "lucide-react";
import { parameters } from "../../data/mockData";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type SimulatorPanelProps = {
  expression: string;
};

type SimulationVariable = {
  code: string;
  name: string;
  dataType: string;
};

type Token =
  | { type: "number"; value: number }
  | { type: "identifier"; value: string }
  | { type: "operator"; value: "+" | "-" | "*" | "/" | "%" }
  | { type: "paren"; value: "(" | ")" }
  | { type: "comma"; value: "," };

const inputClass =
  "h-9 w-full rounded border border-cle-border bg-white px-3 text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100";

const functionMap: Record<string, (...values: number[]) => number> = {
  abs: Math.abs,
  ceil: Math.ceil,
  floor: Math.floor,
  max: Math.max,
  min: Math.min,
  round: Math.round
};

const defaultValues: Record<string, string> = {
  age: "32",
  base_limit: "80000000",
  base_score: "620",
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
  product_limit_cap: "150000000",
  promo_multiplier: "1.1",
  proposed_limit: "135000000",
  risk_multiplier: "0.85",
  total_outstanding_debt: "60000000"
};

function extractIdentifiers(expression: string) {
  const reservedWords = new Set(["if", "then", "else", "and", "or", "not", "in", "is", "null"]);
  const matches = expression.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) ?? [];
  return Array.from(
    new Set(
      matches.filter((item) => !reservedWords.has(item.toLowerCase()) && !functionMap[item])
    )
  );
}

function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;

  while (index < expression.length) {
    const char = expression[index];

    if (/\s/.test(char)) {
      index += 1;
      continue;
    }

    if (/[0-9.]/.test(char)) {
      let value = char;
      index += 1;
      while (index < expression.length && /[0-9.]/.test(expression[index])) {
        value += expression[index];
        index += 1;
      }
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) {
        throw new Error(`Giá trị số không hợp lệ: ${value}`);
      }
      tokens.push({ type: "number", value: parsed });
      continue;
    }

    if (/[a-zA-Z_]/.test(char)) {
      let value = char;
      index += 1;
      while (index < expression.length && /[a-zA-Z0-9_]/.test(expression[index])) {
        value += expression[index];
        index += 1;
      }
      tokens.push({ type: "identifier", value });
      continue;
    }

    if ("+-*/%".includes(char)) {
      tokens.push({ type: "operator", value: char as "+" | "-" | "*" | "/" | "%" });
      index += 1;
      continue;
    }

    if (char === "(" || char === ")") {
      tokens.push({ type: "paren", value: char });
      index += 1;
      continue;
    }

    if (char === ",") {
      tokens.push({ type: "comma", value: "," });
      index += 1;
      continue;
    }

    throw new Error(`Ký tự chưa hỗ trợ trong simulator: ${char}`);
  }

  return tokens;
}

function evaluateExpression(expression: string, values: Record<string, number>) {
  const tokens = tokenize(expression);
  let index = 0;

  const current = () => tokens[index];
  const consume = () => tokens[index++];

  const parseExpression = (): number => {
    let value = parseTerm();

    while (
      current()?.type === "operator" &&
      (current().value === "+" || current().value === "-")
    ) {
      const operator = consume().value;
      const nextValue = parseTerm();
      value = operator === "+" ? value + nextValue : value - nextValue;
    }

    return value;
  };

  const parseTerm = (): number => {
    let value = parseFactor();

    while (
      current()?.type === "operator" &&
      (current().value === "*" || current().value === "/" || current().value === "%")
    ) {
      const operator = consume().value;
      const nextValue = parseFactor();
      if (operator === "*") value *= nextValue;
      if (operator === "/") value /= nextValue;
      if (operator === "%") value %= nextValue;
    }

    return value;
  };

  const parseFactor = (): number => {
    const token = consume();

    if (!token) {
      throw new Error("Công thức chưa hoàn chỉnh.");
    }

    if (token.type === "operator" && token.value === "-") {
      return -parseFactor();
    }

    if (token.type === "number") {
      return token.value;
    }

    if (token.type === "identifier") {
      if (current()?.type === "paren" && current().value === "(") {
        consume();
        const args: number[] = [];

        if (!(current()?.type === "paren" && current().value === ")")) {
          args.push(parseExpression());
          while (current()?.type === "comma") {
            consume();
            args.push(parseExpression());
          }
        }

        if (!(current()?.type === "paren" && current().value === ")")) {
          throw new Error(`Thiếu dấu đóng ngoặc cho hàm ${token.value}.`);
        }
        consume();

        const fn = functionMap[token.value];
        if (!fn) {
          throw new Error(`Simulator chưa hỗ trợ hàm ${token.value}().`);
        }
        return fn(...args);
      }

      if (!(token.value in values)) {
        throw new Error(`Thiếu giá trị cho parameter ${token.value}.`);
      }
      return values[token.value];
    }

    if (token.type === "paren" && token.value === "(") {
      const value = parseExpression();
      if (!(current()?.type === "paren" && current().value === ")")) {
        throw new Error("Thiếu dấu đóng ngoặc.");
      }
      consume();
      return value;
    }

    throw new Error("Công thức không hợp lệ.");
  };

  const result = parseExpression();
  if (index < tokens.length) {
    throw new Error("Công thức còn phần chưa xử lý được.");
  }
  if (!Number.isFinite(result)) {
    throw new Error("Kết quả không hợp lệ.");
  }
  return result;
}

function formatResult(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 4
  }).format(value);
}

export function SimulatorPanel({ expression }: SimulatorPanelProps) {
  const expressionVariables = useMemo(() => extractIdentifiers(expression), [expression]);
  const availableVariables = useMemo<SimulationVariable[]>(() => {
    return expressionVariables.map((code) => {
      const parameter = parameters.find((item) => item.code === code);

      return {
        code,
        name: parameter?.name ?? code,
        dataType: parameter?.dataType ?? "Number"
      };
    });
  }, [expressionVariables]);

  const [selectedCodes, setSelectedCodes] = useState<string[]>(() => expressionVariables);
  const [inputValues, setInputValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      availableVariables.map((variable) => [variable.code, defaultValues[variable.code] ?? "0"])
    )
  );
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (expressionVariables.length === 0) {
      return;
    }

    setSelectedCodes(expressionVariables);
    setInputValues((current) => ({
      ...Object.fromEntries(
        expressionVariables.map((code) => [code, defaultValues[code] ?? current[code] ?? "0"])
      ),
      ...current
    }));
    setResult(null);
    setError(null);
  }, [expressionVariables]);

  const selectedVariables = availableVariables.filter((variable) =>
    selectedCodes.includes(variable.code)
  );

  const updateSelected = (code: string, checked: boolean) => {
    setSelectedCodes((current) =>
      checked ? Array.from(new Set([...current, code])) : current.filter((item) => item !== code)
    );
    setResult(null);
    setError(null);
  };

  const runSimulation = () => {
    const values: Record<string, number> = {};

    for (const variable of selectedVariables) {
      const value = Number(inputValues[variable.code]);
      if (!Number.isFinite(value)) {
        setResult(null);
        setError(`Giá trị của ${variable.code} không hợp lệ.`);
        return;
      }
      values[variable.code] = value;
    }

    try {
      setResult(evaluateExpression(expression, values));
      setError(null);
    } catch (simulationError) {
      setResult(null);
      setError(simulationError instanceof Error ? simulationError.message : "Không thể tính toán.");
    }
  };

  return (
    <Card className="rounded-lg border-cle-border bg-slate-50 py-0">
      <CardContent className="space-y-4 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-cle-navy">Simulator</h3>
            <p className="mt-1 text-xs text-slate-500">
              Chọn parameter, nhập giá trị và chạy mô phỏng theo biểu thức hiện tại.
            </p>
          </div>
          <Button
            type="button"
            onClick={runSimulation}
            className="inline-flex h-9 items-center gap-2 rounded bg-cle-blue px-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Play size={15} /> Chạy Simulator
          </Button>
        </div>

        <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4">
          <div className="rounded border border-cle-border bg-white p-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Parameter đầu vào
            </div>
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {availableVariables.length === 0 && (
                <div className="rounded border border-dashed border-cle-border px-3 py-4 text-xs text-slate-500">
                  Biểu thức hiện tại chưa có parameter đầu vào.
                </div>
              )}
              {availableVariables.map((variable) => (
                <Label
                  key={variable.code}
                  className="flex cursor-pointer items-start gap-2 rounded px-2 py-1.5 hover:bg-slate-50"
                >
                  <Checkbox
                    checked={selectedCodes.includes(variable.code)}
                    onCheckedChange={(checked) => updateSelected(variable.code, checked === true)}
                    className="mt-0.5"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-mono text-xs font-semibold text-cle-blue">
                      {variable.code}
                    </span>
                    <span className="block truncate text-xs text-slate-500">{variable.name}</span>
                  </span>
                </Label>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              {selectedVariables.length === 0 && (
                <div className="col-span-2 rounded border border-dashed border-cle-border bg-white px-3 py-4 text-sm text-slate-500">
                  Chưa có parameter để nhập giá trị.
                </div>
              )}
              {selectedVariables.map((variable) => (
                <Label key={variable.code} className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600">{variable.code}</span>
                  <Input
                    type="number"
                    className={inputClass}
                    value={inputValues[variable.code] ?? ""}
                    onChange={(event) => {
                      setInputValues((current) => ({
                        ...current,
                        [variable.code]: event.target.value
                      }));
                      setResult(null);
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
                  {result === null ? "-" : formatResult(result)}
                </div>
                {error && <div className="mt-2 text-xs font-semibold text-red-600">{error}</div>}
              </CardContent>
            </Card>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
