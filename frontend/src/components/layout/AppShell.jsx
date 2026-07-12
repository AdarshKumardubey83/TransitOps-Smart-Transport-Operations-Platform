import { Outlet } from "react-router-dom";
import { Sidebar } from "../navigation/Sidebar";
import { TopNavbar } from "../navigation/TopNavbar";
import { useUI } from "../../context/UIContext";
import { cn } from "../../utils/cn";

export const AppShell = () => {
  const { sidebarCollapsed } = useUI();

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className={cn("transition-all duration-300 lg:pl-72", sidebarCollapsed && "lg:pl-24")}>
        <TopNavbar />
        <main className="px-4 pb-10 pt-6 md:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
