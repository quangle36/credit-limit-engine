import { useState } from "react";
import type { ReactNode } from "react";
import type { Formula, Parameter, Status } from "../../types";
import { Button } from "@/components/ui/button";
import { ExpressionEditor } from "@/components/ExpressionEditor";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

type FormulaFormProps = {
  open: boolean;
  formula?: Formula | null;
  availableParameters: Parameter[];
  onOpenChange: (open: boolean) => void;
  onCancel: () => void;
  onSave: (formula: Formula) => void;
};

const inputClass =
  "h-10 w-full rounded border border-cle-border bg-white px-3 text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="block space-y-1.5">
      <Label className="text-sm font-semibold text-slate-700">{label}</Label>
      {children}
    </div>
  );
}

export function FormulaForm({
  open,
  formula,
  availableParameters,
  onOpenChange,
  onCancel,
  onSave,
}: FormulaFormProps) {
  const [tab, setTab] = useState("Công thức");
  const [form, setForm] = useState<Formula>(
    formula ?? {
      code: "",
      name: "",
      expression: "",
      version: "v1.0",
      status: "SIMULATING",
      isActive: false,
      schedule: "Draft",
      updatedAt: "",
      effectiveFrom: "",
      businessDescription: "",
      condition: "product_type in ('PL', 'CL') and customer_type = 'IND'",
    },
  );
  const [expressionValid, setExpressionValid] = useState<boolean | null>(null);
  const [conditionValid, setConditionValid] = useState<boolean | null>(null);

  const updateField = <K extends keyof Formula>(key: K, value: Formula[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };
  const hasExpressionErrors = expressionValid === false || conditionValid === false;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] w-[calc(66.666vw-12rem)] max-w-[calc(100vw-2rem)] min-w-[min(760px,calc(100vw-2rem))] flex-col gap-0 overflow-hidden border-cle-border bg-white p-0">
        <DialogHeader className="border-b border-cle-border px-6 py-5">
          <DialogTitle className="text-lg font-bold text-cle-ink">
            {formula ? "Sửa công thức" : "Tạo công thức"}
          </DialogTitle>
        </DialogHeader>
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            onSave(form);
          }}
        >
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-6 scrollbar-thin">
            <div className="min-w-0 space-y-5 pb-6">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Mã công thức">
                  <Input
                    className={inputClass}
                    value={form.code}
                    onChange={(event) =>
                      updateField("code", event.target.value)
                    }
                  />
                </Field>
                <Field label="Tên công thức">
                  <Input
                    className={inputClass}
                    value={form.name}
                    onChange={(event) =>
                      updateField("name", event.target.value)
                    }
                  />
                </Field>
                <Field label="Phiên bản">
                  <Input
                    className={inputClass}
                    value={form.version}
                    onChange={(event) =>
                      updateField("version", event.target.value)
                    }
                  />
                </Field>
                <Field label="Trạng thái">
                  <Select
                    value={form.status}
                    onValueChange={(value) =>
                      updateField("status", value as Status)
                    }
                  >
                    <SelectTrigger className={inputClass}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["ACTIVE", "SIMULATING"].map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Lịch áp dụng">
                  <Input
                    className={inputClass}
                    value={form.schedule}
                    onChange={(event) =>
                      updateField("schedule", event.target.value)
                    }
                  />
                </Field>
                <Field label="Hiệu lực từ ngày">
                  <Input
                    type="date"
                    className={inputClass}
                    value={form.effectiveFrom}
                    onChange={(event) =>
                      updateField("effectiveFrom", event.target.value)
                    }
                  />
                </Field>
              </div>

              {formula ? (
                <div className="flex items-center justify-between gap-4 rounded border border-cle-border bg-slate-50 px-4 py-3">
                  <div>
                    <Label htmlFor="formula-active" className="text-sm font-semibold text-slate-700">
                      Công thức active
                    </Label>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {form.isActive
                        ? "Công thức này đang được sử dụng làm công thức active."
                        : "Bật để đặt công thức này làm công thức active duy nhất."}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Switch
                      id="formula-active"
                      checked={form.isActive}
                      onCheckedChange={(checked) => updateField("isActive", checked)}
                      className="!h-8 !w-[51px] border-0 p-0.5 shadow-inner transition-colors duration-200 data-[state=checked]:bg-[#34c759] data-[state=unchecked]:bg-slate-300 data-[state=checked]:[&_[data-slot=switch-thumb]]:translate-x-[19px] data-[state=unchecked]:[&_[data-slot=switch-thumb]]:translate-x-0 [&_[data-slot=switch-thumb]]:!size-7 [&_[data-slot=switch-thumb]]:bg-white [&_[data-slot=switch-thumb]]:shadow-md [&_[data-slot=switch-thumb]]:transition-transform [&_[data-slot=switch-thumb]]:duration-200"
                    />
                  </div>
                </div>
              ) : null}

              <Field label="Mô tả nghiệp vụ">
                <Textarea
                  className="min-h-20 w-full rounded border border-cle-border bg-white px-3 py-2 text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100"
                  value={form.businessDescription}
                  onChange={(event) =>
                    updateField("businessDescription", event.target.value)
                  }
                />
              </Field>
              <Field label="Biểu thức tính toán">
                <ExpressionEditor
                  ariaLabel="Biểu thức tính toán formula"
                  parameters={availableParameters}
                  value={form.expression}
                  onChange={(value) => updateField("expression", value)}
                  onValidationChange={setExpressionValid}
                  placeholder="if @age >= 18 then min(@monthly_income * 4, @max_fa) else 0"
                  required
                />
              </Field>
              <Field label="Điều kiện áp dụng">
                <ExpressionEditor
                  ariaLabel="Điều kiện áp dụng formula"
                  parameters={availableParameters}
                  value={form.condition}
                  onChange={(value) => updateField("condition", value)}
                  onValidationChange={setConditionValid}
                  height={125}
                  placeholder="@product_type in ('PL', 'CL') and @customer_type = 'IND'"
                />
              </Field>
            </div>
          </div>
          <DialogFooter className="mx-0 mb-0 flex-row justify-end gap-3 rounded-none border-t border-cle-border bg-white px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="h-10 rounded border border-cle-border px-4 text-sm font-semibold text-slate-700 hover:bg-cle-surface"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={hasExpressionErrors}
              className="h-10 rounded bg-cle-blue px-5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Lưu
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
