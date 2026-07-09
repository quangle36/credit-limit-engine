import type { ReactNode } from "react";
import { Plus, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

type SelectConfig = {
  label: string;
  options: Array<{ label: string; value: string }>;
  value: string;
  onValueChange: (value: string) => void;
};

type ToolbarProps = {
  searchPlaceholder: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  selects: SelectConfig[];
  dateLabel?: string;
  primaryLabel?: string;
  onPrimary?: () => void;
  showReset?: boolean;
  onReset?: () => void;
  children?: ReactNode;
};

export function Toolbar({
  searchPlaceholder,
  searchValue,
  onSearchChange,
  selects,
  dateLabel,
  primaryLabel,
  onPrimary,
  showReset = false,
  onReset,
  children
}: ToolbarProps) {
  return (
    <Card className="rounded-lg border-cle-border bg-white py-0 shadow-card">
      <CardContent className="p-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-72 flex-1">
          <span className="sr-only">Tìm kiếm</span>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
          <Input
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-10 w-full rounded border border-cle-border bg-white pl-9 pr-3 text-sm outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100"
            placeholder={searchPlaceholder}
          />
        </label>
        {selects.map((select) => (
          <Select key={select.label} value={select.value} onValueChange={select.onValueChange}>
            <SelectTrigger aria-label={select.label} className="h-10 min-w-40 rounded border-cle-border bg-white text-sm text-slate-700 focus:border-cle-blue focus:ring-2 focus:ring-blue-100">
              <SelectValue placeholder={select.label} />
            </SelectTrigger>
            <SelectContent>
              {select.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}
        {dateLabel && (
          <Input
            className="h-10 min-w-44 rounded border border-cle-border bg-white px-3 text-sm text-slate-500 outline-none focus:border-cle-blue focus:ring-2 focus:ring-blue-100"
            placeholder={dateLabel}
          />
        )}
        {showReset && onReset && (
          <Button type="button" variant="ghost" onClick={onReset} className="inline-flex h-10 items-center gap-2 rounded px-2 text-sm font-semibold text-cle-blue hover:bg-blue-50">
            <RotateCcw size={16} /> Đặt lại
          </Button>
        )}
        {primaryLabel && onPrimary && (
          <Button
            onClick={onPrimary}
            className="inline-flex h-10 items-center gap-2 rounded bg-cle-blue px-4 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={17} /> {primaryLabel}
          </Button>
        )}
        {children}
      </div>
      </CardContent>
    </Card>
  );
}
