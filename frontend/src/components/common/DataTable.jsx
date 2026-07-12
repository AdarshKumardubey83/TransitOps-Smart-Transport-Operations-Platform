import { Skeleton } from "./Skeleton";

export const DataTable = ({ columns, rows, loading, emptyState, actions }) => {
  if (loading) {
    return (
      <div className="panel overflow-hidden">
        <div className="grid gap-3 p-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!rows.length) {
    return emptyState;
  }

  return (
    <div className="panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[rgb(var(--bg-soft))] text-xs uppercase tracking-[0.2em] text-[rgb(var(--text-soft))]">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-4 font-semibold">
                  {column.label}
                </th>
              ))}
              {actions ? <th className="px-4 py-4 font-semibold">Actions</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row) => (
              <tr key={row.id} className="align-top transition hover:bg-[rgb(var(--bg-soft))]/60">
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-4">
                    {column.render ? column.render(row) : row[column.key] ?? "—"}
                  </td>
                ))}
                {actions ? <td className="px-4 py-4">{actions(row)}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
