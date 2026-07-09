import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function AppLayout() {
  return (
    <div className="flex h-dvh overflow-hidden bg-cle-surface">
      <Sidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header />
        <main className="min-h-0 min-w-0 flex-1 overflow-hidden px-6 py-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
