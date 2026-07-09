import { useCallback, useState } from "react";
import { FormulaTableSection } from "@/pages/formula-management/FormulaTableSection";
import { SimulatorPanel } from "@/pages/formula-management/SimulatorPanel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import type { Formula } from "@/types";

export function FormulaSimulationPage() {
  const [simulatingFormula, setSimulatingFormula] = useState<Formula | null>(null);
  const handleSimulate = useCallback((formula: Formula) => setSimulatingFormula(formula), []);

  return (
    <div className="flex h-full min-h-0 flex-col gap-5">
      <div className="shrink-0">
        <h1 className="mt-1 text-2xl font-bold text-cle-ink">Quản trị công thức giả lập</h1>
        <p className="mt-1 text-sm text-slate-600">
          Tạo, quản lý và giả lập công thức với dữ liệu đầu vào.
        </p>
      </div>

      <FormulaTableSection
        activeStatusOverride="SIMULATING"
        formulaScope="all"
        onSimulate={handleSimulate}
        showCreateButton
        showSearchAndFilters
      />

      <Dialog
        open={Boolean(simulatingFormula)}
        onOpenChange={(open) => {
          if (!open) setSimulatingFormula(null);
        }}
      >
        <DialogContent className="flex max-h-[92vh] w-[75vw] max-w-[75vw] flex-col gap-0 overflow-hidden border-cle-border bg-white p-0 sm:max-w-[75vw]">
          <DialogHeader className="shrink-0 border-b border-cle-border px-6 py-5 pr-14">
            <DialogTitle className="text-lg font-bold text-cle-ink">
              Giả lập công thức
            </DialogTitle>
            <DialogDescription className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
              <span className="font-mono font-semibold text-cle-blue">{simulatingFormula?.code}</span>
              <span aria-hidden="true">·</span>
              <span>{simulatingFormula?.name}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50 p-4 scrollbar-thin">
            {simulatingFormula ? (
              <SimulatorPanel
                key={simulatingFormula.code}
                expression={simulatingFormula.expression}
                formulaCode={simulatingFormula.code}
              />
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
