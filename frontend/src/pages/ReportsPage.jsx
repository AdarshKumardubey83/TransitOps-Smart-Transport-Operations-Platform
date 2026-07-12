import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dashboardApi } from "../services/api/dashboardApi";
import { queryKeys } from "../services/queries/queryKeys";
import { PageHeader } from "../components/common/PageHeader";
import { EmptyState } from "../components/common/EmptyState";
import { formatCurrency, formatNumber } from "../utils/format";

const palette = ["#5E60CE", "#64DFDF", "#06D6A0", "#FFD166", "#EF476F", "#64748B"];

export const ReportsPage = () => {
  const fleetQuery = useQuery({ queryKey: queryKeys.dashboard.fleetUtilization, queryFn: dashboardApi.fleetUtilization });
  const fuelQuery = useQuery({ queryKey: queryKeys.dashboard.fuelEfficiency, queryFn: dashboardApi.fuelEfficiency });
  const roiQuery = useQuery({ queryKey: queryKeys.dashboard.vehicleRoi, queryFn: dashboardApi.vehicleRoi });

  const utilization = fleetQuery.data?.data?.summary;
  const fleetVehicles = fleetQuery.data?.data?.vehicles || [];
  const fuelRows = fuelQuery.data?.data || [];
  const roiRows = roiQuery.data?.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="Operational Reports"
        description="Fleet utilization, fuel efficiency, and vehicle operating cost intelligence from live backend analytics."
      />

      {!fleetVehicles.length && !fuelRows.length && !roiRows.length ? (
        <EmptyState
          title="No analytics data available"
          description="Add trips, fuel logs, maintenance, and expenses to generate operational reports."
        />
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-3">
            <section className="panel p-5">
              <h3 className="text-lg font-bold">Fleet Utilization</h3>
              <p className="mt-3 text-5xl font-extrabold">{formatNumber(utilization?.utilizationPercent)}%</p>
              <p className="mt-2 text-sm text-[rgb(var(--text-soft))]">
                {utilization?.onTripVehicles || 0} of {utilization?.totalVehicles || 0} vehicles currently on trip.
              </p>
            </section>

            <section className="panel p-5 xl:col-span-2">
              <h3 className="text-lg font-bold">Vehicle Utilization Snapshot</h3>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={fleetVehicles}>
                    <XAxis dataKey="registrationNumber" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="utilizationPercent" fill="#5E60CE" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="panel p-5">
              <h3 className="text-lg font-bold">Fuel Efficiency Ranking</h3>
              <div className="mt-4 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart layout="vertical" data={fuelRows.slice(0, 8)}>
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="registrationNumber" width={100} />
                    <Tooltip />
                    <Bar dataKey="kmPerLiter" fill="#06D6A0" radius={[0, 10, 10, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="panel p-5">
              <h3 className="text-lg font-bold">Vehicle ROI Cost Mix</h3>
              <div className="mt-4 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={roiRows.slice(0, 6).map((item) => ({ name: item.registrationNumber, value: item.totalOperatingCost }))}
                      dataKey="value"
                      outerRadius={110}
                    >
                      {roiRows.slice(0, 6).map((item, index) => (
                        <Cell key={item.vehicleId} fill={palette[index % palette.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <section className="panel p-5">
            <h3 className="text-lg font-bold">Vehicle Cost Breakdown</h3>
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[rgb(var(--bg-soft))] text-xs uppercase tracking-[0.2em] text-[rgb(var(--text-soft))]">
                  <tr>
                    <th className="px-4 py-3">Vehicle</th>
                    <th className="px-4 py-3">Fuel Cost</th>
                    <th className="px-4 py-3">Maintenance Cost</th>
                    <th className="px-4 py-3">Other Expenses</th>
                    <th className="px-4 py-3">Total Operating Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {roiRows.map((row) => (
                    <tr key={row.vehicleId}>
                      <td className="px-4 py-3 font-semibold">{row.registrationNumber}</td>
                      <td className="px-4 py-3">{formatCurrency(row.fuelCost)}</td>
                      <td className="px-4 py-3">{formatCurrency(row.maintenanceCost)}</td>
                      <td className="px-4 py-3">{formatCurrency(row.otherExpenseCost)}</td>
                      <td className="px-4 py-3 font-bold">{formatCurrency(row.totalOperatingCost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
