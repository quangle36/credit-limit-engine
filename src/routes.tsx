import type { ComponentType } from "react";
import { FormulaManagementPage } from "./pages/formula-management/FormulaManagementPage";
import { ParameterManagementPage } from "./pages/parameter-management/ParameterManagementPage";

export type AppRouteId = "parameters" | "formulas";

export type AppRoute = {
  id: AppRouteId;
  path: string;
  element: ComponentType;
};

export const appRoutes: AppRoute[] = [
  {
    id: "parameters",
    path: "/parameters",
    element: ParameterManagementPage
  },
  {
    id: "formulas",
    path: "/formulas",
    element: FormulaManagementPage
  }
];

export const defaultRoutePath = "/parameters";
