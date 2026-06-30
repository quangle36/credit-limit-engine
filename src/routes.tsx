import type { ComponentType } from "react";
import {
  FormulaManagementPage,
  FormulaManagementPage2
} from "./pages/formula-management/FormulaManagementPage";
import { FormulaSimulationPage } from "./pages/formula-simulation/FormulaSimulationPage";
import { ParameterManagementPage } from "./pages/parameter-management/ParameterManagementPage";

export type AppRouteId = "parameters" | "formulas" | "formulas2" | "formulaSimulation";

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
  },
  {
    id: "formulas2",
    path: "/formulas-2",
    element: FormulaManagementPage2
  },
  {
    id: "formulaSimulation",
    path: "/formula-simulation",
    element: FormulaSimulationPage
  }
];

export const defaultRoutePath = "/parameters";
