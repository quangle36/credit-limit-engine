import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { appRoutes, defaultRoutePath } from "./routes";
import { CleDataProvider } from "./state/CleDataContext";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function App() {
  return (
    <TooltipProvider>
      <CleDataProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to={defaultRoutePath} replace />} />
            {appRoutes.map(({ path, element: Page }) => (
              <Route key={path} path={path} element={<Page />} />
            ))}
            <Route path="*" element={<Navigate to={defaultRoutePath} replace />} />
          </Route>
        </Routes>
      </CleDataProvider>
    </TooltipProvider>
  );
}
