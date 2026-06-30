import { CheckCircle2, FlaskConical, Radio, Zap } from "lucide-react";
import { useState } from "react";
import { SimulatorPanel } from "@/pages/formula-management/SimulatorPanel";
import { useCleData } from "@/state/CleDataContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

export function FormulaSimulationPage() {
  const { formulas, setFormulas } = useCleData();
  const activeFormula = formulas.find((formula) => formula.isActive);
  const [selectedFormulaCode, setSelectedFormulaCode] = useState(
    activeFormula?.code ?? formulas[0]?.code ?? ""
  );
  const [activationMessage, setActivationMessage] = useState<string | null>(null);
  const selectedFormula =
    formulas.find((formula) => formula.code === selectedFormulaCode) ?? activeFormula ?? formulas[0];

  const handleFormulaChange = (formulaCode: string) => {
    setSelectedFormulaCode(formulaCode);
    setActivationMessage(null);
  };

  const handleSetActive = () => {
    if (!selectedFormula || selectedFormula.isActive) return;

    setFormulas((current) =>
      current.map((formula) => ({
        ...formula,
        isActive: formula.code === selectedFormula.code
      }))
    );
    setActivationMessage(`Đã đặt ${selectedFormula.code} làm công thức active.`);
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="text-sm text-slate-500">Tham số / Quản trị công thức giả lập</div>
        <h1 className="mt-1 text-2xl font-bold text-cle-ink">Quản trị công thức giả lập</h1>
        <p className="mt-1 text-sm text-slate-600">
          Chọn công thức, kiểm thử với dữ liệu đầu vào và kích hoạt ngay khi kết quả đạt yêu cầu.
        </p>
      </div>

      <Card className="rounded-lg border-cle-border bg-white py-0">
        <CardContent className="p-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)_auto] lg:items-end">
            <label className="min-w-0 space-y-1.5">
              <span className="text-sm font-semibold text-slate-700">Công thức giả lập</span>
              <Select value={selectedFormula?.code ?? ""} onValueChange={handleFormulaChange}>
                <SelectTrigger
                  title={selectedFormula ? `${selectedFormula.code} - ${selectedFormula.name}` : undefined}
                  className="h-10 w-full min-w-0 overflow-hidden rounded border-cle-border bg-white text-sm text-slate-700 focus:border-cle-blue focus:ring-2 focus:ring-blue-100"
                >
                  <SelectValue className="min-w-0 flex-1 truncate" placeholder="Chọn công thức" />
                </SelectTrigger>
                <SelectContent>
                  {formulas.map((formula) => (
                    <SelectItem key={formula.code} value={formula.code}>
                      {formula.code} - {formula.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>

            <div className="min-w-0 rounded border border-cle-border bg-slate-50 px-3 py-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <FlaskConical size={14} /> Biểu thức đang kiểm thử
              </div>
              <div className="mt-1 truncate font-mono text-sm text-cle-ink">
                {selectedFormula?.expression ?? "-"}
              </div>
            </div>

            <Button
              type="button"
              disabled={!selectedFormula || selectedFormula.isActive}
              onClick={handleSetActive}
              className="h-10 gap-2 rounded bg-emerald-600 px-4 font-semibold text-white hover:bg-emerald-700 disabled:bg-emerald-100 disabled:text-emerald-700"
            >
              {selectedFormula?.isActive ? <CheckCircle2 size={17} /> : <Zap size={17} />}
              {selectedFormula?.isActive ? "Đang active" : "Đặt làm active"}
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-cle-border pt-4 text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
              <Radio size={14} className="fill-emerald-500 text-emerald-500" /> Công thức active:
            </span>
            <span className="font-mono font-bold text-emerald-700">{activeFormula?.code ?? "Chưa có"}</span>
            {activeFormula ? <span className="text-slate-500">{activeFormula.name}</span> : null}
            {activationMessage ? (
              <span className="ml-auto font-semibold text-emerald-700" role="status">
                {activationMessage}
              </span>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {selectedFormula ? (
        <SimulatorPanel
          key={selectedFormula.code}
          expression={selectedFormula.expression}
          formulaCode={selectedFormula.code}
        />
      ) : (
        <Card className="rounded-lg border-dashed border-cle-border bg-white py-0">
          <CardContent className="p-8 text-center text-sm text-slate-500">
            Chưa có công thức để giả lập.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
