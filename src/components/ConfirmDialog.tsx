import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  text: string;
  children: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel: string;
};

export function ConfirmDialog({
  open,
  title,
  text,
  children,
  onCancel,
  onConfirm,
  confirmLabel
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onCancel()}>
      <DialogContent className="max-w-md gap-0 border-cle-border bg-white p-0">
        <DialogHeader className="flex flex-row items-start gap-3 border-b border-cle-border p-5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded bg-red-50 text-red-700">
            <AlertTriangle size={20} />
          </div>
          <div>
            <DialogTitle className="text-lg font-bold text-cle-ink">{title}</DialogTitle>
            <DialogDescription className="mt-1 text-sm text-slate-600">{text}</DialogDescription>
          </div>
        </DialogHeader>
        <div className="p-5">{children}</div>
        <DialogFooter className="mx-0 mb-0 flex-row justify-end gap-3 rounded-none border-t border-cle-border bg-white px-5 py-4">
          <Button
            variant="outline"
            onClick={onCancel}
            className="h-10 rounded border-cle-border px-4 text-sm font-semibold text-slate-700 hover:bg-cle-surface"
          >
            Hủy
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            className="h-10 rounded bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
