import { cn } from "../../utils/cn";
import { startCase } from "../../utils/format";

export const StatusBadge = ({ value, toneMap }) => (
  <span
    className={cn(
      "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
      toneMap?.[value] || "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300"
    )}
  >
    {startCase(value)}
  </span>
);
