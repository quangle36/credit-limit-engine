import { Bell, CircleHelp } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/components/ui/tooltip";

export function Header() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-cle-border bg-white px-6">
      <div className="flex items-center gap-4">
        {/* <div className="flex h-9 items-center rounded border border-cle-blue px-3 text-sm font-bold tracking-wide text-cle-blue">
          HD SAISON
        </div>
        <div>
          <div className="text-sm font-semibold text-cle-ink">Credit Limit Engine (CLE)</div>
          <div className="text-xs text-slate-500">Admin console</div>
        </div>
        <Badge variant="outline" className="rounded bg-blue-50 px-2.5 py-1 text-xs font-semibold text-cle-blue">
          ADMIN
        </Badge> */}
      </div>
      <div className="flex items-center gap-3">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon-lg" className="rounded border-cle-border text-slate-600 hover:bg-cle-surface">
              <Bell size={17} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Thông báo</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon-lg" className="rounded border-cle-border text-slate-600 hover:bg-cle-surface">
              <CircleHelp size={17} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Trợ giúp</TooltipContent>
        </Tooltip>
        <Separator orientation="vertical" className="h-8" />
        <div className="flex items-center gap-2">
          <Avatar className="h-9 w-9 bg-cle-blue text-white">
            <AvatarFallback className="bg-cle-blue text-sm font-bold text-white">A</AvatarFallback>
          </Avatar>
          <span className="text-sm font-semibold text-cle-ink">admin</span>
        </div>
      </div>
    </header>
  );
}
