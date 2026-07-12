import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiMagnifyingGlass } from "react-icons/hi2";
import { useUI } from "../../context/UIContext";
import { useDebounce } from "../../hooks/useDebounce";
import { searchApi } from "../../services/api/searchApi";
import { queryKeys } from "../../services/queries/queryKeys";
import { StatusBadge } from "../../components/common/StatusBadge";
import {
  DRIVER_STATUS_COLORS,
  TRIP_STATUS_COLORS,
  VEHICLE_STATUS_COLORS
} from "../../constants/statuses";

export const CommandPalette = () => {
  const navigate = useNavigate();
  const { commandOpen, setCommandOpen } = useUI();
  const [term, setTerm] = useState("");
  const debouncedTerm = useDebounce(term);

  useEffect(() => {
    const handler = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [setCommandOpen]);

  const { data } = useQuery({
    queryKey: queryKeys.globalSearch(debouncedTerm),
    queryFn: () => searchApi.global(debouncedTerm),
    enabled: commandOpen && debouncedTerm.trim().length >= 2
  });

  const sections = useMemo(
    () => [
      { key: "vehicles", label: "Vehicles", toneMap: VEHICLE_STATUS_COLORS, to: "/vehicles" },
      { key: "drivers", label: "Drivers", toneMap: DRIVER_STATUS_COLORS, to: "/drivers" },
      { key: "trips", label: "Trips", toneMap: TRIP_STATUS_COLORS, to: "/trips" }
    ],
    []
  );

  if (!commandOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="mx-auto mt-12 w-full max-w-3xl panel p-4">
        <div className="flex items-center gap-3 rounded-2xl border px-4 py-3">
          <HiMagnifyingGlass className="text-[rgb(var(--text-soft))]" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            className="w-full bg-transparent text-sm outline-none"
            placeholder="Search vehicles, drivers, trips..."
            autoFocus
          />
          <button type="button" className="btn-secondary !px-3 !py-2" onClick={() => setCommandOpen(false)}>
            Close
          </button>
        </div>

        <div className="mt-4 max-h-[65vh] overflow-y-auto">
          {sections.map((section) => {
            const items = data?.data?.[section.key] || [];
            if (!items.length) return null;

            return (
              <div key={section.key} className="mb-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[rgb(var(--text-soft))]">
                  {section.label}
                </p>
                <div className="space-y-2">
                  {items.map((item) => (
                    <button
                      key={`${section.key}-${item.id}`}
                      type="button"
                      className="flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition hover:bg-[rgb(var(--bg-soft))]"
                      onClick={() => {
                        navigate(section.to);
                        setCommandOpen(false);
                      }}
                    >
                      <div>
                        <p className="font-semibold">
                          {item.registrationNumber || item.fullName || item.tripNumber}
                        </p>
                        <p className="text-sm text-[rgb(var(--text-soft))]">
                          {item.employeeId || item.origin || item.destination || ""}
                        </p>
                      </div>
                      <StatusBadge value={item.status} toneMap={section.toneMap} />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}

          {!data?.data?.vehicles?.length && !data?.data?.drivers?.length && !data?.data?.trips?.length ? (
            <div className="px-2 py-10 text-center text-sm text-[rgb(var(--text-soft))]">
              Type at least 2 characters to search live backend records.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
