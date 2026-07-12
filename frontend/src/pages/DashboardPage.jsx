import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  HiOutlineClipboardDocumentList,
  HiOutlineCurrencyDollar,
  HiOutlineTruck,
  HiOutlineUserGroup,
  HiOutlineWrenchScrewdriver
} from "react-icons/hi2";
import { PageHeader } from "../components/common/PageHeader";
import { StatCard } from "../components/common/StatCard";
import { StatusBadge } from "../components/common/StatusBadge";
import { dashboardApi } from "../services/api/dashboardApi";
import { expenseApi, fuelLogApi } from "../services/api/entityApis";
import { tripApi } from "../services/api/tripApi";
import { driverApi } from "../services/api/entityApis";
import { maintenanceApi } from "../services/api/maintenanceApi";
import { queryKeys } from "../services/queries/queryKeys";
import { formatCurrency, formatDate, formatNumber, daysUntil } from "../utils/format";
import { EmptyState } from "../components/common/EmptyState";
import {
  DRIVER_STATUS_COLORS,
  MAINTENANCE_STATUS_COLORS,
  TRIP_STATUS_COLORS,
  VEHICLE_STATUS_COLORS
} from "../constants/statuses";

const pieColors = ["#5E60CE", "#64DFDF", "#FFD166", "#EF476F"];

export const DashboardPage = () => {
  const summaryQuery = useQuery({ queryKey: queryKeys.dashboard.summary, queryFn: dashboardApi.summary });
  const fleetQuery = useQuery({ queryKey: queryKeys.dashboard.fleetUtilization, queryFn: dashboardApi.fleetUtilization });
  const fuelEfficiencyQuery = useQuery({ queryKey: queryKeys.dashboard.fuelEfficiency, queryFn: dashboardApi.fuelEfficiency });
  const expensesQuery = useQuery({ queryKey: ["dashboard", "expenses"], queryFn: () => expenseApi.list({ page: 1, limit: 100, sortBy: "expense_date", sortOrder: "DESC" }) });
  const fuelQuery = useQuery({ queryKey: ["dashboard", "fuel"], queryFn: () => fuelLogApi.list({ page: 1, limit: 100, sortBy: "filled_at", sortOrder: "DESC" }) });
  const tripsQuery = useQuery({ queryKey: ["dashboard", "trips"], queryFn: () => tripApi.list({ page: 1, limit: 100, sortBy: "scheduled_start", sortOrder: "DESC" }) });
  const driversQuery = useQuery({ queryKey: ["dashboard", "drivers"], queryFn: () => driverApi.list({ page: 1, limit: 100, sortBy: "license_expiry", sortOrder: "ASC" }) });
  const maintenanceQuery = useQuery({ queryKey: ["dashboard", "maintenance"], queryFn: () => maintenanceApi.list({ page: 1, limit: 20, sortBy: "opened_at", sortOrder: "DESC" }) });

  const summary = summaryQuery.data?.data;

  const vehicleStatusData = useMemo(() => {
    const fleet = summary?.fleet;
    if (!fleet) return [];
    return [
      { name: "Available", value: Number(fleet.availableVehicles || 0) },
      { name: "On Trip", value: Number(fleet.activeTrips || 0) },
      { name: "In Shop", value: Number(fleet.openMaintenance || 0) },
      {
        name: "Other",
        value: Math.max(Number(fleet.totalVehicles || 0) - Number(fleet.availableVehicles || 0) - Number(fleet.activeTrips || 0) - Number(fleet.openMaintenance || 0), 0)
      }
    ];
  }, [summary]);

  const monthlyExpenses = useMemo(() => {
    const items = expensesQuery.data?.data || [];
    const groups = items.reduce((acc, item) => {
      const month = new Date(item.expenseDate).toLocaleString("en-IN", { month: "short" });
      acc[month] = (acc[month] || 0) + Number(item.amount || 0);
      return acc;
    }, {});
    return Object.entries(groups).map(([month, amount]) => ({ month, amount }));
  }, [expensesQuery.data]);

  const monthlyFuel = useMemo(() => {
    const items = fuelQuery.data?.data || [];
    const groups = items.reduce((acc, item) => {
      const month = new Date(item.filledAt).toLocaleString("en-IN", { month: "short" });
      acc[month] = (acc[month] || 0) + Number(item.fuelVolumeLiters || 0);
      return acc;
    }, {});
    return Object.entries(groups).map(([month, liters]) => ({ month, liters }));
  }, [fuelQuery.data]);

  const tripTrend = useMemo(() => {
    const items = tripsQuery.data?.data || [];
    const groups = items.reduce((acc, item) => {
      const day = new Date(item.scheduledStart).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
      acc[day] = (acc[day] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(groups).slice(-8).map(([day, trips]) => ({ day, trips }));
  }, [tripsQuery.data]);

  const licenseAlerts = useMemo(
    () =>
      (driversQuery.data?.data || [])
        .map((driver) => ({ ...driver, daysUntilExpiry: daysUntil(driver.licenseExpiry) }))
        .filter((driver) => driver.daysUntilExpiry !== null && driver.daysUntilExpiry <= 30)
        .slice(0, 5),
    [driversQuery.data]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations Overview"
        title="Enterprise Fleet Command"
        description="A live operational overview across dispatch, maintenance, driver readiness, and cost efficiency."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Vehicles" value={summary?.fleet?.totalVehicles || 0} icon={HiOutlineTruck} />
        <StatCard label="Available Vehicles" value={summary?.fleet?.availableVehicles || 0} icon={HiOutlineTruck} />
        <StatCard label="Active Trips" value={summary?.fleet?.activeTrips || 0} icon={HiOutlineClipboardDocumentList} />
        <StatCard label="Open Maintenance" value={summary?.fleet?.openMaintenance || 0} icon={HiOutlineWrenchScrewdriver} />
        <StatCard label="Total Drivers" value={summary?.fleet?.totalDrivers || 0} icon={HiOutlineUserGroup} />
        <StatCard label="Available Drivers" value={summary?.fleet?.availableDrivers || 0} icon={HiOutlineUserGroup} />
        <StatCard label="Fuel Spend" value={formatCurrency(summary?.finance?.totalFuelSpend)} icon={HiOutlineCurrencyDollar} />
        <StatCard label="Expenses" value={formatCurrency(summary?.finance?.totalExpenses)} icon={HiOutlineCurrencyDollar} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="panel p-5">
            <h3 className="text-lg font-bold">Vehicle Status Mix</h3>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={vehicleStatusData} dataKey="value" outerRadius={96} innerRadius={54}>
                    {vehicleStatusData.map((entry, index) => (
                      <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="panel p-5">
            <h3 className="text-lg font-bold">Monthly Expense Trend</h3>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyExpenses}>
                  <defs>
                    <linearGradient id="expenseFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="5%" stopColor="#5E60CE" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#5E60CE" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="amount" stroke="#5E60CE" fill="url(#expenseFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="panel p-5">
            <h3 className="text-lg font-bold">Fuel Consumption</h3>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyFuel}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="liters" fill="#64DFDF" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="panel p-5">
            <h3 className="text-lg font-bold">Trip Completion Trend</h3>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={tripTrend}>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="trips" stroke="#06D6A0" fill="rgba(6,214,160,0.2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="panel p-5">
            <h3 className="text-lg font-bold">License Expiry Alerts</h3>
            <div className="mt-4 space-y-3">
              {licenseAlerts.length ? (
                licenseAlerts.map((driver) => (
                  <div key={driver.id} className="rounded-2xl border p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold">{driver.fullName}</p>
                        <p className="text-sm text-[rgb(var(--text-soft))]">
                          License expires on {formatDate(driver.licenseExpiry)}
                        </p>
                      </div>
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                        {driver.daysUntilExpiry} days
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[rgb(var(--text-soft))]">No immediate license expiries.</p>
              )}
            </div>
          </section>

          <section className="panel p-5">
            <h3 className="text-lg font-bold">Recent Maintenance</h3>
            <div className="mt-4 space-y-3">
              {(maintenanceQuery.data?.data || []).slice(0, 4).map((record) => (
                <div key={record.id} className="rounded-2xl border p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">{record.vehicle?.registrationNumber}</p>
                      <p className="text-sm text-[rgb(var(--text-soft))]">{record.issue}</p>
                    </div>
                    <StatusBadge value={record.status} toneMap={MAINTENANCE_STATUS_COLORS} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel p-5">
            <h3 className="text-lg font-bold">Recent Trips</h3>
            <div className="mt-4 space-y-3">
              {(tripsQuery.data?.data || []).slice(0, 4).map((trip) => (
                <div key={trip.id} className="rounded-2xl border p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">{trip.tripNumber}</p>
                      <p className="text-sm text-[rgb(var(--text-soft))]">
                        {trip.origin} to {trip.destination}
                      </p>
                    </div>
                    <StatusBadge value={trip.status} toneMap={TRIP_STATUS_COLORS} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="panel p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Top Fuel Efficiency Vehicles</h3>
          <p className="text-sm text-[rgb(var(--text-soft))]">Based on completed trip distance versus logged fuel usage</p>
        </div>

        {fuelEfficiencyQuery.data?.data?.length ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {fuelEfficiencyQuery.data.data.slice(0, 6).map((item) => (
              <div key={item.vehicleId} className="rounded-2xl border p-4">
                <div className="flex items-center justify-between">
                  <p className="font-bold">{item.registrationNumber}</p>
                  <StatusBadge value="available" toneMap={VEHICLE_STATUS_COLORS} />
                </div>
                <p className="mt-3 text-3xl font-extrabold">{formatNumber(item.kmPerLiter)} km/l</p>
                <p className="mt-2 text-sm text-[rgb(var(--text-soft))]">
                  {formatNumber(item.totalDistanceKm)} km total distance • {formatNumber(item.totalFuelLiters)} L fuel
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState
              title="No analytics available yet"
              description="Add trips and fuel logs to unlock fleet performance analytics."
            />
          </div>
        )}
      </section>
    </div>
  );
};
