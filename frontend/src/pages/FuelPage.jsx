import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import { HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fuelLogApi, vehicleApi, driverApi } from "../services/api/entityApis";
import { tripApi } from "../services/api/tripApi";
import { queryKeys } from "../services/queries/queryKeys";
import { PageHeader } from "../components/common/PageHeader";
import { DataTable } from "../components/common/DataTable";
import { EmptyState } from "../components/common/EmptyState";
import { Modal } from "../components/common/Modal";
import { FormField } from "../components/common/FormField";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { PaginationControls } from "../components/common/PaginationControls";
import { StatCard } from "../components/common/StatCard";
import { extractErrorMessage } from "../utils/http";
import { formatCurrency, formatDateTime, formatNumber } from "../utils/format";
import { Spinner } from "../components/common/Spinner";

const defaultFuel = {
  vehicleId: "",
  driverId: "",
  tripId: "",
  fuelVolumeLiters: "",
  cost: "",
  odometerKm: "",
  filledAt: "",
  stationName: "",
  notes: ""
};

export const FuelPage = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams({ page: "1", limit: "10" });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const params = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const form = useForm({ defaultValues: defaultFuel });

  const fuelQuery = useQuery({ queryKey: queryKeys.resourceList("fuel-logs", params), queryFn: () => fuelLogApi.list(params) });
  const vehiclesQuery = useQuery({ queryKey: ["fuel-form", "vehicles"], queryFn: () => vehicleApi.list({ page: 1, limit: 100 }) });
  const driversQuery = useQuery({ queryKey: ["fuel-form", "drivers"], queryFn: () => driverApi.list({ page: 1, limit: 100 }) });
  const tripsQuery = useQuery({ queryKey: ["fuel-form", "trips"], queryFn: () => tripApi.list({ page: 1, limit: 100 }) });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["fuel-logs"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["reports"] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? fuelLogApi.update(editing.id, payload) : fuelLogApi.create(payload)),
    onSuccess: () => {
      toast.success(editing ? "Fuel log updated successfully" : "Fuel log created successfully");
      setModalOpen(false);
      setEditing(null);
      form.reset(defaultFuel);
      invalidate();
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => fuelLogApi.remove(id),
    onSuccess: () => {
      toast.success("Fuel log deleted successfully");
      setDeleting(null);
      invalidate();
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const rows = fuelQuery.data?.data || [];
  const totals = rows.reduce(
    (acc, item) => {
      acc.liters += Number(item.fuelVolumeLiters || 0);
      acc.cost += Number(item.cost || 0);
      return acc;
    },
    { liters: 0, cost: 0 }
  );

  const chartData = rows
    .slice()
    .reverse()
    .slice(-8)
    .map((item) => ({
      label: item.vehicle?.registrationNumber || item.tripNumber || `#${item.id}`,
      liters: Number(item.fuelVolumeLiters || 0)
    }));

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.set("page", "1");
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fuel"
        title="Fuel Logs"
        description="Track fuel usage, fill history, vehicle mileage, and station spend."
        actions={<button type="button" className="btn-primary" onClick={() => { setEditing(null); form.reset(defaultFuel); setModalOpen(true); }}><HiOutlinePlus />Add Fuel Log</button>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Liters" value={formatNumber(totals.liters)} />
        <StatCard label="Total Fuel Cost" value={formatCurrency(totals.cost)} />
        <StatCard label="Average Cost / L" value={totals.liters ? formatCurrency(totals.cost / totals.liters) : formatCurrency(0)} />
      </div>

      <div className="panel p-5">
        <h3 className="text-lg font-bold">Recent Consumption</h3>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="liters" fill="#64DFDF" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="panel p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <input className="input" placeholder="Search vehicle, driver, station..." value={params.search || ""} onChange={(e) => updateParam("search", e.target.value)} />
          <input type="date" className="input" value={params.startDate || ""} onChange={(e) => updateParam("startDate", e.target.value)} />
          <input type="date" className="input" value={params.endDate || ""} onChange={(e) => updateParam("endDate", e.target.value)} />
          <select className="input" value={params.vehicleId || ""} onChange={(e) => updateParam("vehicleId", e.target.value)}>
            <option value="">All vehicles</option>
            {(vehiclesQuery.data?.data || []).map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.registrationNumber}</option>)}
          </select>
        </div>
      </div>

      <DataTable
        loading={fuelQuery.isLoading}
        columns={[
          { key: "vehicle", label: "Vehicle", render: (row) => row.vehicle?.registrationNumber || "—" },
          { key: "driver", label: "Driver", render: (row) => row.driver?.fullName || "—" },
          { key: "tripNumber", label: "Trip" },
          { key: "fuelVolumeLiters", label: "Volume", render: (row) => `${formatNumber(row.fuelVolumeLiters)} L` },
          { key: "cost", label: "Cost", render: (row) => formatCurrency(row.cost) },
          { key: "filledAt", label: "Filled At", render: (row) => formatDateTime(row.filledAt) }
        ]}
        rows={rows}
        emptyState={<EmptyState title="No fuel logs found" description="Add the first fuel log to begin monitoring fuel spend." action={<button type="button" className="btn-primary" onClick={() => setModalOpen(true)}>Add Fuel Log</button>} />}
        actions={(row) => (
          <div className="flex gap-2">
            <button type="button" className="btn-secondary !px-3 !py-2" onClick={() => { setEditing(row); form.reset({ ...row, vehicleId: String(row.vehicleId), driverId: row.driverId ? String(row.driverId) : "", tripId: row.tripId ? String(row.tripId) : "", filledAt: row.filledAt?.slice(0, 16) || "" }); setModalOpen(true); }}>
              <HiOutlinePencilSquare />
            </button>
            <button type="button" className="btn-secondary !px-3 !py-2 text-[rgb(var(--danger))]" onClick={() => setDeleting(row)}>
              <HiOutlineTrash />
            </button>
          </div>
        )}
      />

      <PaginationControls meta={fuelQuery.data?.meta} onPageChange={(page) => updateParam("page", String(page))} />

      <Modal open={modalOpen} title={editing ? "Edit Fuel Log" : "Add Fuel Log"} onClose={() => setModalOpen(false)}>
        <form className="grid gap-5 md:grid-cols-2" onSubmit={form.handleSubmit((values) => saveMutation.mutate({ ...values, vehicleId: Number(values.vehicleId), driverId: values.driverId ? Number(values.driverId) : null, tripId: values.tripId ? Number(values.tripId) : null, fuelVolumeLiters: Number(values.fuelVolumeLiters), cost: Number(values.cost), odometerKm: Number(values.odometerKm) }))}>
          <FormField label="Vehicle">
            <select className="input" {...form.register("vehicleId", { required: "Vehicle is required" })}>
              <option value="">Select vehicle</option>
              {(vehiclesQuery.data?.data || []).map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.registrationNumber}</option>)}
            </select>
          </FormField>
          <FormField label="Driver">
            <select className="input" {...form.register("driverId")}>
              <option value="">Select driver</option>
              {(driversQuery.data?.data || []).map((driver) => <option key={driver.id} value={driver.id}>{driver.fullName}</option>)}
            </select>
          </FormField>
          <FormField label="Trip">
            <select className="input" {...form.register("tripId")}>
              <option value="">Select trip</option>
              {(tripsQuery.data?.data || []).map((trip) => <option key={trip.id} value={trip.id}>{trip.tripNumber}</option>)}
            </select>
          </FormField>
          <FormField label="Fuel Volume (L)">
            <input type="number" className="input" {...form.register("fuelVolumeLiters", { required: "Fuel volume is required" })} />
          </FormField>
          <FormField label="Cost">
            <input type="number" className="input" {...form.register("cost", { required: "Cost is required" })} />
          </FormField>
          <FormField label="Odometer (km)">
            <input type="number" className="input" {...form.register("odometerKm", { required: "Odometer is required" })} />
          </FormField>
          <FormField label="Filled At">
            <input type="datetime-local" className="input" {...form.register("filledAt", { required: "Filled at is required" })} />
          </FormField>
          <FormField label="Station Name">
            <input className="input" {...form.register("stationName")} />
          </FormField>
          <div className="md:col-span-2">
            <FormField label="Notes">
              <textarea className="input min-h-24 py-3" {...form.register("notes")} />
            </FormField>
          </div>
          <div className="md:col-span-2 flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? <Spinner /> : null}
              {editing ? "Save Changes" : "Create Fuel Log"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Fuel Log"
        description="This action permanently removes the selected fuel log."
        confirmLabel="Delete Fuel Log"
        tone="danger"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
};
