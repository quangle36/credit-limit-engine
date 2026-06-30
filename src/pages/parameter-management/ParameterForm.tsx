import type { Parameter, Status } from "../../types";
import { useMemo, useState, type ReactNode } from "react";
import { ExpressionEditor } from "@/components/ExpressionEditor";
import { Button } from "@/components/ui/button";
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

type ParameterFormProps = {
  open: boolean;
  parameter?: Parameter | null;
  availableParameters: Parameter[];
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

export function ParameterForm({
  open,
  parameter,
  availableParameters,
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
      status: "ACTIVE",
      updatedAt: "",
      description: "",
      ruleMapping: "",
      effectiveFrom: ""
    }
  );
  const [isExpressionValid, setIsExpressionValid] = useState<boolean | null>(null);

  const updateField = <K extends keyof Parameter>(key: K, value: Parameter[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };
  const expressionParameters = useMemo(
    () => availableParameters.filter((item) => item.code !== form.code),
    [availableParameters, form.code]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] w-[calc(66.666vw-12rem)] max-w-[calc(100vw-2rem)] min-w-[min(720px,calc(100vw-2rem))] flex-col gap-0 overflow-hidden border-cle-border bg-white p-0">
        <DialogHeader className="border-b border-cle-border px-6 py-5">
          <DialogTitle className="text-lg font-bold text-cle-ink">
            Thêm / Sửa tham số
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
                <Field label="Mã tham số">
                  <Input className={inputClass} value={form.code} onChange={(event) => updateField("code", event.target.value)} />
                </Field>
                <Field label="Tên hiển thị">
                  <Input className={inputClass} value={form.name} onChange={(event) => updateField("name", event.target.value)} />
                </Field>
                <Field label="Nhóm tham số">
                  <Input className={inputClass} value={form.group} onChange={(event) => updateField("group", event.target.value)} />
                </Field>
                <Field label="Kiểu dữ liệu">
                  <Select value={form.dataType} onValueChange={(value) => updateField("dataType", value)}>
                    <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Number", "String", "Boolean", "String Array", "Number Array"].map((item) => (
                        <SelectItem key={item} value={item}>{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Trạng thái">
                  <Select value={form.status} onValueChange={(value) => updateField("status", value as Status)}>
                    <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["ACTIVE", "PENDING", "INACTIVE"].map((item) => (
                        <SelectItem key={item} value={item}>{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Hiệu lực từ ngày">
                  <Input type="date" className={inputClass} value={form.effectiveFrom} onChange={(event) => updateField("effectiveFrom", event.target.value)} />
                </Field>
              </div>
              <Field label="Mô tả">
                <Textarea
                  className="min-h-24 w-full rounded border border-cle-border bg-white px-3 py-2 text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100"
                  value={form.description}
                  onChange={(event) => updateField("description", event.target.value)}
                />
              </Field>
              <Field label="Công thức tính biến">
                <ExpressionEditor
                  ariaLabel="Công thức tính biến parameter"
                  currentParameterCode={form.code}
                  parameters={expressionParameters}
                  value={form.ruleMapping}
                  onChange={(value) => updateField("ruleMapping", value)}
                  onValidationChange={setIsExpressionValid}
                  placeholder="if @age >= 18 then (@monthly_income - @total_outstanding_debt) / 12 else 0"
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
            <Button disabled={isExpressionValid === false} type="submit" className="h-10 rounded bg-cle-blue px-5 text-sm font-semibold text-white hover:bg-blue-700">
              Lưu
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
