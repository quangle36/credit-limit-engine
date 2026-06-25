import type { ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle
} from "@/components/ui/sheet";

type DrawerProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Drawer({ open, title, onClose, children }: DrawerProps) {
  return (
    <Sheet open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <SheetContent className="w-[560px] max-w-[92vw] gap-0 bg-white p-0 sm:max-w-[560px]">
        <SheetHeader className="border-b border-cle-border px-6 py-5">
          <SheetTitle className="text-lg font-bold text-cle-ink">{title}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
