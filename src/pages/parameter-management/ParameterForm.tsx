import type { Parameter, Status } from "../../types";
import { useMemo, useRef, useState, type ReactNode } from "react";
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

type ExpressionBuilderProps = {
  currentCode: string;
  parameters: Parameter[];
  value: string;
  onChange: (value: string) => void;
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

const calculatorButtons = [
  "(",
  ")",
  "+",
  "-",
  "*",
  "/",
  ">",
  ">=",
  "<",
  "<=",
  "=",
  "!="
];

const logicButtons = ["if", "then", "else", "and", "or"];

function ExpressionBuilder({
  currentCode,
  parameters,
  value,
  onChange
}: ExpressionBuilderProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [cursorPosition, setCursorPosition] = useState(value.length);
  const mentionQuery = useMemo(() => {
    const beforeCursor = value.slice(0, cursorPosition);
    return beforeCursor.match(/@([\w]*)$/)?.[1] ?? null;
  }, [cursorPosition, value]);

  const mentionableParameters = useMemo(
    () =>
      parameters.filter(
        (item) =>
          item.code &&
          item.code !== currentCode &&
          item.status !== "INACTIVE" &&
          item.code.toLowerCase().includes((mentionQuery ?? "").toLowerCase())
      ),
    [currentCode, mentionQuery, parameters]
  );

  const mentionedCodes = useMemo(() => {
    const matches = value.matchAll(/@([A-Za-z_][\w]*)/g);
    return Array.from(new Set(Array.from(matches, (match) => match[1])));
  }, [value]);

  const focusAt = (position: number) => {
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(position, position);
      setCursorPosition(position);
    });
  };

  const replaceSelection = (text: string) => {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? value.length;
    const end = textarea?.selectionEnd ?? value.length;
    const nextValue = `${value.slice(0, start)}${text}${value.slice(end)}`;
    onChange(nextValue);
    focusAt(start + text.length);
  };

  const insertToken = (token: string) => {
    const paddedToken = logicButtons.includes(token)
      ? `${token} `
      : ` ${token} `;
    replaceSelection(paddedToken);
  };

  const insertMention = (code: string) => {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? cursorPosition;
    const beforeCursor = value.slice(0, start);
    const mentionStart = beforeCursor.search(/@[\w]*$/);
    const insertAt = mentionStart >= 0 ? mentionStart : start;
    const nextToken = `@${code}`;
    const nextValue = `${value.slice(0, insertAt)}${nextToken}${value.slice(start)}`;
    onChange(nextValue);
    focusAt(insertAt + nextToken.length);
  };

  const applyAgeCalExample = () => {
    const nextValue =
      "if @age >= 18 then (@monthly_income - @total_outstanding_debt) / 12 else 0";
    onChange(nextValue);
    focusAt(nextValue.length);
  };

  return (
    <div className="grid gap-3 rounded border border-cle-border bg-slate-50 p-3">
      <div className="grid grid-cols-[minmax(0,1fr)_184px] gap-3">
        <div className="relative min-w-0">
          <Textarea
            ref={textareaRef}
            className="min-h-32 h-full w-full rounded border border-cle-border bg-white px-3 py-2 font-mono text-sm text-cle-ink outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100"
            value={value}
            placeholder="if @age >= 18 then (@monthly_income - @total_outstanding_debt) / 12 else 0"
            onChange={(event) => {
              onChange(event.target.value);
              setCursorPosition(event.target.selectionStart);
            }}
            onClick={(event) => setCursorPosition(event.currentTarget.selectionStart)}
            onKeyUp={(event) => setCursorPosition(event.currentTarget.selectionStart)}
          />

          {mentionQuery !== null && mentionableParameters.length > 0 && (
            <div className="absolute left-0 top-[-0.5rem] z-50 max-h-64 w-[min(520px,100%)] -translate-y-full overflow-y-auto rounded border border-cle-border bg-white p-1 shadow-lg">
              {mentionableParameters.slice(0, 8).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  className="flex w-full items-center justify-between gap-3 rounded px-2 py-2 text-left text-sm hover:bg-blue-50"
                  onClick={() => insertMention(item.code)}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-mono font-semibold text-cle-blue">
                      @{item.code}
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      {item.name}
                    </span>
                  </span>
                  <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {item.dataType}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {calculatorButtons.map((token) => (
            <Button
              key={token}
              type="button"
              variant="outline"
              className="h-9 rounded border-cle-border bg-white px-0 font-mono text-sm font-semibold hover:bg-cle-surface"
              onClick={() => insertToken(token)}
            >
              {token}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {logicButtons.map((token) => (
          <Button
            key={token}
            type="button"
            variant="outline"
            className="h-8 rounded border-cle-border bg-white px-3 font-mono text-xs font-semibold uppercase text-slate-700 hover:bg-blue-50 hover:text-cle-blue"
            onClick={() => insertToken(token)}
          >
            {token}
          </Button>
        ))}
        <Button
          type="button"
          variant="outline"
          className="h-8 rounded border-cle-border bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-cle-blue"
          onClick={applyAgeCalExample}
        >
          Ví dụ ageCal
        </Button>
      </div>

      <div className="min-h-6 text-xs text-slate-500">
        {mentionedCodes.length > 0
          ? `Đang dùng: ${mentionedCodes.map((code) => `@${code}`).join(", ")}`
          : "Gõ @ để mention tham số hiện hữu trong công thức."}
      </div>
    </div>
  );
}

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

  const updateField = <K extends keyof Parameter>(key: K, value: Parameter[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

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
                <ExpressionBuilder
                  currentCode={form.code}
                  parameters={availableParameters}
                  value={form.ruleMapping}
                  onChange={(value) => updateField("ruleMapping", value)}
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
            <Button type="submit" className="h-10 rounded bg-cle-blue px-5 text-sm font-semibold text-white hover:bg-blue-700">
              Lưu
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
