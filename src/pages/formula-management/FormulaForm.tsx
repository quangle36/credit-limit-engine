import { useState } from "react";
import type { ReactNode } from "react";
import type { Formula, Status } from "../../types";
import { Button } from "@/components/ui/button";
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

type FormulaFormProps = {
  open: boolean;
  formula?: Formula | null;
  onOpenChange: (open: boolean) => void;
  onCancel: () => void;
  onSave: (formula: Formula) => void;
};

const inputClass =
  "h-10 w-full rounded border border-cle-border bg-white px-3 text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Label className="block space-y-1.5">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      {children}
    </Label>
  );
}

export function FormulaForm({
  open,
  formula,
  onOpenChange,
  onCancel,
  onSave,
}: FormulaFormProps) {
  const [tab, setTab] = useState("Công thức");
  const [form, setForm] = useState<Formula>(
    formula ?? {
      code: "",
      name: "",
      expression:
        "base_score + cic_score_band + income_band - delinquency_penalty",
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

  const updateField = <K extends keyof Formula>(key: K, value: Formula[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] w-[calc(66.666vw-12rem)] max-w-[calc(100vw-2rem)] min-w-[min(760px,calc(100vw-2rem))] flex-col gap-0 overflow-hidden border-cle-border bg-white p-0">
        <DialogHeader className="border-b border-cle-border px-6 py-5">
          <DialogTitle className="text-lg font-bold text-cle-ink">
            Thêm / Sửa công thức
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
                <Textarea
                  className="min-h-24 w-full rounded border border-cle-border bg-white px-3 py-2 font-mono text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100"
                  value={form.expression}
                  onChange={(event) =>
                    updateField("expression", event.target.value)
                  }
                />
              </Field>
              <Field label="Điều kiện áp dụng">
                <Textarea
                  className="min-h-20 w-full rounded border border-cle-border bg-white px-3 py-2 font-mono text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100"
                  value={form.condition}
                  onChange={(event) =>
                    updateField("condition", event.target.value)
                  }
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
