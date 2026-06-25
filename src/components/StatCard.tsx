import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "blue" | "green" | "orange" | "purple";
};

const tones = {
  blue: "bg-blue-50 text-cle-blue",
  green: "bg-emerald-50 text-emerald-700",
  orange: "bg-orange-50 text-orange-700",
  purple: "bg-purple-50 text-purple-700"
};

export function StatCard({ label, value, icon: Icon, tone = "blue" }: StatCardProps) {
  return (
    <Card className="rounded-lg border-cle-border bg-white py-0 shadow-card">
      <CardContent className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-slate-500">{label}</div>
          <div className="mt-2 text-2xl font-bold text-cle-ink">{value}</div>
        </div>
        <div className={`grid h-10 w-10 place-items-center rounded ${tones[tone]}`}>
          <Icon size={19} />
        </div>
      </div>
      </CardContent>
    </Card>
  );
}
