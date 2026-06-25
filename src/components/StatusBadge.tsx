import type { Status } from "../types";
import { Badge } from "@/components/ui/badge";

const statusClasses: Record<Status, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  INACTIVE: "bg-red-50 text-red-700 ring-red-200",
  PENDING: "bg-orange-50 text-orange-700 ring-orange-200",
  SIMULATING: "bg-blue-50 text-blue-700 ring-blue-200"
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <Badge
      variant="outline"
      className={`inline-flex whitespace-nowrap rounded px-2 py-1 text-xs font-semibold ${statusClasses[status]}`}
    >
      {status}
    </Badge>
  );
}
