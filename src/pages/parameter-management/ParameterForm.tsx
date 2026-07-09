import type {
  Parameter,
  ParameterDataType,
  ParameterMode,
  ParameterValue
} from "../../types";
import { useMemo, useState, type ReactNode } from "react";
import { ExpressionEditor, ReadOnlyExpressionEditor } from "@/components/ExpressionEditor";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { sortParameterGroups } from "@/lib/parameter-groups";
import { isSystemInputParameterCode } from "@/lib/system-input-parameters";

type ParameterFormProps = {
  open: boolean;
  parameter?: Parameter | null;
  availableParameters: Parameter[];
  lockProtectedFields?: boolean;
  readOnly?: boolean;
  onOpenChange: (open: boolean) => void;
  onCancel: () => void;
  onSave: (parameter: Parameter) => void;
};

function Field({
  label,
  children
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="block space-y-1.5">
      <Label className="text-sm font-semibold text-slate-700">{label}</Label>
      {children}
    </div>
  );
}

const inputClass =
  "h-10 w-full rounded border border-cle-border bg-white px-3 text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100";

const parameterDataTypes: ParameterDataType[] = [
  "Number",
  "String",
  "Boolean",
  "String Array",
  "Number Array",
  "Date"
];

function formatParameterValue(value: ParameterValue, dataType: ParameterDataType) {
  if (value === null) return "";
  if (dataType === "String Array" || dataType === "Number Array") {
    return Array.isArray(value) ? value.join(", ") : String(value);
  }
  return String(value);
}

function parseParameterValue(value: string, dataType: ParameterDataType): ParameterValue {
  const trimmedValue = value.trim();

  if (dataType === "Number") {
    if (!trimmedValue) return null;
    const numberValue = Number(trimmedValue);
    if (!Number.isFinite(numberValue)) throw new Error("Giá trị phải là một số hợp lệ.");
    return numberValue;
  }
  if (dataType === "Boolean") return trimmedValue === "true";
  if (dataType === "String Array") {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  if (dataType === "Number Array") {
    const numberValues = value.split(",").map((item) => item.trim()).filter(Boolean).map(Number);
    if (numberValues.some((item) => !Number.isFinite(item))) {
      throw new Error("Number Array chỉ nhận các số phân tách bằng dấu phẩy.");
    }
    return numberValues;
  }
  return value;
}

export function ParameterForm({
  open,
  parameter,
  availableParameters,
  lockProtectedFields = false,
  readOnly = false,
  onOpenChange,
  onCancel,
  onSave
}: ParameterFormProps) {
  const [form, setForm] = useState<Parameter>(
    parameter ?? {
      code: "",
      name: "",
      group: "",
      dataType: "Number",
      mode: "FIXED",
      value: null,
      status: "ACTIVE",
      updatedAt: "",
      description: "",
      ruleMapping: "",
      effectiveFrom: ""
    }
  );
  const [valueDraft, setValueDraft] = useState(() => formatParameterValue(form.value, form.dataType));
  const [valueError, setValueError] = useState<string | null>(null);
  const [modeError, setModeError] = useState<string | null>(null);
  const [isExpressionValid, setIsExpressionValid] = useState<boolean | null>(null);
  const isSystemInput = Boolean(parameter && isSystemInputParameterCode(parameter.code));

  const updateField = <K extends keyof Parameter>(key: K, value: Parameter[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };
  const expressionParameters = useMemo(
    () => availableParameters.filter((item) => item.code !== form.code),
    [availableParameters, form.code]
  );
  const parameterGroups = useMemo(
    () => sortParameterGroups(
      Array.from(new Set(availableParameters.map((item) => item.group.trim()).filter(Boolean)))
    ),
    [availableParameters]
  );

  const handleDataTypeChange = (dataType: ParameterDataType) => {
    updateField("dataType", dataType);
    setValueDraft(dataType === "Boolean" ? "false" : "");
    setValueError(null);
  };

  const handleModeChange = (mode: ParameterMode) => {
    updateField("mode", mode);
    setValueError(null);
    setModeError(null);
    setIsExpressionValid(null);
  };

  const renderValueInput = () => {
    if (form.dataType === "Boolean") {
      return (
        <Select disabled={readOnly} value={valueDraft || "false"} onValueChange={(value) => {
          setValueDraft(value);
          setValueError(null);
        }}>
          <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="true">true</SelectItem>
            <SelectItem value="false">false</SelectItem>
          </SelectContent>
        </Select>
      );
    }

    if (["String Array", "Number Array"].includes(form.dataType)) {
      const placeholder = form.dataType === "String Array"
        ? "VIP, PRIORITY, STANDARD"
        : "10, 20, 30";

      return (
        <Textarea
          disabled={readOnly}
          className="min-h-20 w-full rounded border border-cle-border bg-white px-3 py-2 font-mono text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100"
          value={valueDraft}
          placeholder={placeholder}
          onChange={(event) => {
            setValueDraft(event.target.value);
            setValueError(null);
          }}
        />
      );
    }

    return (
      <Input
        disabled={readOnly}
        type={form.dataType === "Number" ? "number" : form.dataType === "Date" ? "date" : "text"}
        className={inputClass}
        value={valueDraft}
        onChange={(event) => {
          setValueDraft(event.target.value);
          setValueError(null);
        }}
      />
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[88vh] w-[calc(66.666vw-12rem)] max-w-[calc(100vw-2rem)] min-w-[min(720px,calc(100vw-2rem))] flex-col gap-0 overflow-hidden border-cle-border bg-white p-0"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader className="border-b border-cle-border px-6 py-5">
          <DialogTitle className="text-lg font-bold text-cle-ink">
            {readOnly ? "Xem tham số" : parameter ? "Sửa tham số" : "Thêm tham số"}
          </DialogTitle>
        </DialogHeader>
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            if (readOnly) return;

            if (form.mode === "EXPRESSION") {
              if (!form.ruleMapping.trim()) {
                setModeError("Vui lòng nhập công thức tính biến.");
                return;
              }
              setModeError(null);
              onSave({ ...form, value: null });
              return;
            }

            try {
              const value = parseParameterValue(valueDraft, form.dataType);
              if (value === null || value === "") {
                throw new Error("Vui lòng nhập giá trị cố định.");
              }
              setValueError(null);
              setModeError(null);
              onSave({ ...form, value, ruleMapping: "" });
            } catch (error) {
              setValueError(error instanceof Error ? error.message : "Giá trị tham số không hợp lệ.");
            }
          }}
        >
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-6 scrollbar-thin">
            <div className="min-w-0 space-y-5 pb-6">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Mã tham số">
                  <Input
                    disabled={Boolean(parameter) || readOnly}
                    className={inputClass}
                    value={form.code}
                    onChange={(event) => updateField("code", event.target.value)}
                  />
                </Field>
                <Field label="Tên hiển thị">
                  <Input disabled={readOnly} className={inputClass} value={form.name} onChange={(event) => updateField("name", event.target.value)} />
                </Field>
                <Field label="Nhóm tham số">
                  <Select disabled={readOnly} value={form.group} onValueChange={(value) => updateField("group", value)}>
                    <SelectTrigger className={inputClass}>
                      <SelectValue placeholder="Chọn nhóm tham số" />
                    </SelectTrigger>
                    <SelectContent>
                      {parameterGroups.map((group) => (
                        <SelectItem key={group} value={group}>{group}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Kiểu dữ liệu">
                  <Select disabled={readOnly || lockProtectedFields} value={form.dataType} onValueChange={(value) => handleDataTypeChange(value as ParameterDataType)}>
                    <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {parameterDataTypes.map((item) => (
                        <SelectItem key={item} value={item}>{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Hiệu lực từ ngày">
                  <Input disabled={readOnly || lockProtectedFields} type="date" className={inputClass} value={form.effectiveFrom} onChange={(event) => updateField("effectiveFrom", event.target.value)} />
                </Field>
              </div>
              <Field label="Cơ chế xác định biến">
                {isSystemInput ? (
                  <Badge variant="outline" className="rounded bg-blue-50 text-cle-blue ring-blue-200">
                    Biến dữ liệu đầu vào của hệ thống
                  </Badge>
                ) : null}
                <div className="flex items-center justify-between gap-4 rounded border border-cle-border bg-slate-50 px-4 py-3">
                  <div className={form.mode === "FIXED" ? "text-cle-blue" : "text-slate-500"}>
                    <div className="text-sm font-semibold">Dựa vào giá trị cố định</div>
                    <div className="text-xs">Nhập trực tiếp giá trị theo kiểu dữ liệu.</div>
                  </div>
                  <Switch
                    disabled={readOnly || lockProtectedFields}
                    checked={form.mode === "EXPRESSION"}
                    onCheckedChange={(checked) => handleModeChange(checked ? "EXPRESSION" : "FIXED")}
                    aria-label="Chuyển giữa giá trị cố định và công thức tính biến"
                  />
                  <div className={form.mode === "EXPRESSION" ? "text-cle-blue" : "text-slate-500"}>
                    <div className="text-sm font-semibold">Dựa vào công thức</div>
                    <div className="text-xs">Nhập biểu thức dựa vào các tham số khác.</div>
                  </div>
                </div>
              </Field>
              {form.mode === "FIXED" ? (
                <Field label="Giá trị cố định">
                  {renderValueInput()}
                  <p className="text-xs text-slate-500">
                    {form.dataType.endsWith("Array")
                        ? "Phân tách các phần tử bằng dấu phẩy."
                        : form.dataType === "Date"
                          ? "Định dạng YYYY-MM-DD."
                          : "Giá trị được lưu theo đúng kiểu dữ liệu đã chọn."}
                  </p>
                  {valueError ? <p className="text-xs font-semibold text-red-600" role="alert">{valueError}</p> : null}
                </Field>
              ) : null}
              <Field label="Mô tả">
                <Textarea
                  disabled={readOnly}
                  className="min-h-24 w-full rounded border border-cle-border bg-white px-3 py-2 text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100"
                  value={form.description}
                  onChange={(event) => updateField("description", event.target.value)}
                />
              </Field>
              {form.mode === "EXPRESSION" ? (
                <Field label="Công thức tính biến">
                  {readOnly ? (
                    <ReadOnlyExpressionEditor
                      ariaLabel="Công thức tính biến parameter"
                      value={form.ruleMapping}
                    />
                  ) : (
                    <ExpressionEditor
                      ariaLabel="Công thức tính biến parameter"
                      currentParameterCode={form.code}
                      parameters={expressionParameters}
                      value={form.ruleMapping}
                      onChange={(value) => {
                        updateField("ruleMapping", value);
                        setModeError(null);
                      }}
                      onValidationChange={setIsExpressionValid}
                      placeholder="IF(@age >= 18, (@monthly_income - @total_outstanding_debt) / 12, 0)"
                      required
                    />
                  )}
                  {modeError ? <p className="text-xs font-semibold text-red-600" role="alert">{modeError}</p> : null}
                </Field>
              ) : null}
            </div>
          </div>
          <DialogFooter className="mx-0 mb-0 flex-row justify-end gap-3 rounded-none border-t border-cle-border bg-white px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="h-10 rounded border border-cle-border px-4 text-sm font-semibold text-slate-700 hover:bg-cle-surface"
            >
              {readOnly ? "Đóng" : "Hủy"}
            </Button>
            {!readOnly ? (
              <Button disabled={form.mode === "EXPRESSION" && isExpressionValid === false} type="submit" className="h-10 rounded bg-cle-blue px-5 text-sm font-semibold text-white hover:bg-blue-700">
                Lưu
              </Button>
            ) : null}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
