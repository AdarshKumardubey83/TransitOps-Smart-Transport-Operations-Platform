import { NavLink } from "react-router-dom";
import { HiBars3BottomLeft, HiOutlineArrowRightOnRectangle } from "react-icons/hi2";
import { NAV_ITEMS } from "../../constants/navigation";
import { useAuth } from "../../context/AuthContext";
import { useUI } from "../../context/UIContext";
import { cn } from "../../utils/cn";
import { hasRoleAccess } from "../../utils/permissions";

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const { sidebarOpen, setSidebarOpen, sidebarCollapsed, setSidebarCollapsed } = useUI();

  const availableItems = NAV_ITEMS.filter((item) => hasRoleAccess(user, item.roles));

  return (
    <>
      <div
        className={cn("fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm lg:hidden", sidebarOpen ? "block" : "hidden")}
        onClick={() => setSidebarOpen(false)}
      />
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen flex-col border-r bg-[rgb(var(--bg-elevated))] px-4 py-5 shadow-panel transition-all duration-300",
          sidebarCollapsed ? "w-24" : "w-72",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between">
          <div className={cn("overflow-hidden", sidebarCollapsed && "lg:hidden")}>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[rgb(var(--primary))]">TransitOps</p>
            <h2 className="mt-2 text-xl font-extrabold">Operations Cloud</h2>
          </div>
          <button
            type="button"
            className="btn-secondary !px-3 !py-2"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setSidebarOpen(false);
              } else {
                setSidebarCollapsed((value) => !value);
              }
            }}
          >
            <HiBars3BottomLeft />
          </button>
        </div>

        <nav className="mt-8 flex-1 space-y-2">
          {availableItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition",
                    isActive
                      ? "bg-[rgb(var(--primary))] text-white shadow-glow"
                      : "text-[rgb(var(--text-soft))] hover:bg-[rgb(var(--bg-soft))] hover:text-[rgb(var(--text))]"
                  )
                }
              >
                <Icon className="text-lg" />
                <span className={cn(sidebarCollapsed && "lg:hidden")}>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="panel-glass p-4">
          <p className="text-xs text-[rgb(var(--text-soft))]">{user?.fullName}</p>
          <p className="mt-1 text-sm font-semibold capitalize">{String(user?.role || "").replaceAll("_", " ")}</p>
          <button type="button" className="btn-secondary mt-4 w-full" onClick={logout}>
            <HiOutlineArrowRightOnRectangle />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};
