import {
  BarChart3,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Database,
  FileChartColumn,
  FlaskConical,
  Gauge,
  GitBranch,
  Layers3,
  ListTree,
  MonitorCog,
  Settings,
  SlidersHorizontal
} from "lucide-react";
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { appRoutes } from "../routes";
import type { AppRouteId } from "../routes";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";

const baseItem =
  "flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm font-medium transition-all duration-200 ease-out";

const routePath = (id: AppRouteId) =>
  appRoutes.find((route) => route.id === id)?.path ?? "/";

export function Sidebar() {
  const location = useLocation();
  const activePage = location.pathname.startsWith("/formulas-2")
    ? "formulas2"
    : location.pathname.startsWith("/formula-simulation")
      ? "formulaSimulation"
    : location.pathname.startsWith("/formulas")
      ? "formulas"
      : "parameters";
  const [openGroups, setOpenGroups] = useState({
    parameters: activePage === "parameters" || activePage === "formulas" || activePage === "formulas2" || activePage === "formulaSimulation"
  });

  const itemClass = (active: boolean) =>
    `${baseItem} justify-start rounded ${
      active ? "bg-blue-50 text-cle-blue hover:bg-blue-50" : "text-slate-700 hover:bg-cle-surface"
    }`;

  const parentClass = (active: boolean) =>
    `${baseItem} justify-between rounded data-[state=open]:shadow-[inset_3px_0_0_#0F5EB8] ${
      active ? "bg-blue-50 text-cle-blue hover:bg-blue-50" : "text-slate-700 hover:bg-cle-surface"
    }`;

  const parametersOpen = openGroups.parameters;
  const parametersActive = activePage === "parameters" || activePage === "formulas" || activePage === "formulas2" || activePage === "formulaSimulation";

  return (
    <aside className="sticky top-0 flex h-screen w-72 shrink-0 self-start flex-col border-r border-cle-border bg-white">
      <div className="border-b border-cle-border px-5 py-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Credit Platform
        </div>
        <div className="mt-1 text-lg font-bold text-cle-navy">CLE Admin</div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <Button variant="ghost" className={itemClass(false)}>
          <Gauge size={17} /> Tổng quan
        </Button>
        <Button asChild variant="ghost" className={itemClass(activePage === "formulas" || activePage === "formulas2")}>
          <NavLink to={routePath("formulas")}>
            <BookOpen size={17} /> Quy tắc & Công thức
          </NavLink>
        </Button>

        <Collapsible
          open={parametersOpen}
          onOpenChange={(open) => setOpenGroups((groups) => ({ ...groups, parameters: open }))}
          className="pt-2"
        >
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              aria-label={parametersOpen ? "Thu gọn Tham số" : "Mở rộng Tham số"}
              className={parentClass(parametersActive)}
            >
              <span className="flex items-center gap-3">
                <SlidersHorizontal size={17} /> Tham số
              </span>
              <ChevronDown
                size={16}
                className={`transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  parametersOpen ? "rotate-180 text-cle-blue" : ""
                }`}
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent
            forceMount
            className="sidebar-collapsible-content"
          >
            <div className="mt-1 space-y-1 pl-5">
            <Button asChild variant="ghost" className={itemClass(activePage === "parameters")}>
              <NavLink to={routePath("parameters")}>
                <ListTree size={16} /> Quản trị tham số
              </NavLink>
            </Button>
            <Button asChild variant="ghost" className={itemClass(activePage === "formulas")}>
              <NavLink to={routePath("formulas")}>
                <Layers3 size={16} /> Quản trị công thức
              </NavLink>
            </Button>
            <Button asChild variant="ghost" className={itemClass(activePage === "formulas2")}>
              <NavLink to={routePath("formulas2")}>
                <Layers3 size={16} /> Quản trị công thức 2
              </NavLink>
            </Button>
            <Button asChild variant="ghost" className={itemClass(activePage === "formulaSimulation")}>
              <NavLink to={routePath("formulaSimulation")}>
                <FlaskConical size={16} /> Quản trị công thức giả lập
              </NavLink>
            </Button>
            <Button variant="ghost" className={itemClass(false)}>
              <BarChart3 size={16} /> Nhóm tham số
            </Button>
            <Button variant="ghost" className={itemClass(false)}>
              <GitBranch size={16} /> Rule mapping
            </Button>
            </div>
          </CollapsibleContent>
        </Collapsible>

        <Button variant="ghost" className={itemClass(false)}>
          <Database size={17} /> Nguồn dữ liệu
        </Button>
        <Button variant="ghost" className={itemClass(false)}>
          <ClipboardCheck size={17} /> Duyệt thay đổi
        </Button>
        <Button variant="ghost" className={itemClass(false)}>
          <MonitorCog size={17} /> Giám sát & Nhật ký
        </Button>
        <Button variant="ghost" className={itemClass(false)}>
          <FileChartColumn size={17} /> Báo cáo
        </Button>
        <Button variant="ghost" className={itemClass(false)}>
          <Settings size={17} /> Cấu hình hệ thống
        </Button>
      </nav>
    </aside>
  );
}
