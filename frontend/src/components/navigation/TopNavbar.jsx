import { HiMagnifyingGlass, HiMoon, HiSun } from "react-icons/hi2";
import { useTheme } from "../../context/ThemeContext";
import { useUI } from "../../context/UIContext";

export const TopNavbar = () => {
  const { theme, toggleTheme } = useTheme();
  const { setSidebarOpen, setCommandOpen } = useUI();

  return (
    <header className="sticky top-0 z-20 border-b bg-[rgb(var(--bg))]/80 px-4 py-4 backdrop-blur md:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" className="btn-secondary lg:hidden" onClick={() => setSidebarOpen(true)}>
            Menu
          </button>
          <button
            type="button"
            className="panel-glass hidden min-w-72 items-center gap-3 px-4 py-3 text-sm text-[rgb(var(--text-soft))] md:flex"
            onClick={() => setCommandOpen(true)}
          >
            <HiMagnifyingGlass />
            Search vehicles, drivers, trips...
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button type="button" className="btn-secondary !px-3 !py-2 md:hidden" onClick={() => setCommandOpen(true)}>
            <HiMagnifyingGlass />
          </button>
          <button type="button" className="btn-secondary !px-3 !py-2" onClick={toggleTheme}>
            {theme === "dark" ? <HiSun /> : <HiMoon />}
          </button>
        </div>
      </div>
    </header>
  );
};
