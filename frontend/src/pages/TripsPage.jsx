import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import { HiOutlineBolt, HiOutlineCheckCircle, HiOutlineNoSymbol, HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { tripApi } from "../services/api/tripApi";
import { vehicleApi, driverApi } from "../services/api/entityApis";
import { queryKeys } from "../services/queries/queryKeys";
import { PageHeader } from "../components/common/PageHeader";
import { DataTable } from "../components/common/DataTable";
import { EmptyState } from "../components/common/EmptyState";
import { Modal } from "../components/common/Modal";
import { FormField } from "../components/common/FormField";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { PaginationControls } from "../components/common/PaginationControls";
import { StatusBadge } from "../components/common/StatusBadge";
import { TRIP_STATUS_COLORS } from "../constants/statuses";
import { extractErrorMessage } from "../utils/http";
import { formatDateTime, formatNumber } from "../utils/format";
import { Spinner } from "../components/common/Spinner";

const defaultTrip = {
  tripNumber: "",
  vehicleId: "",
  driverId: "",
  origin: "",
  destination: "",
  cargoType: "",
  cargoWeightKg: "",
  distanceKm: "",
  scheduledStart: "",
  scheduledEnd: "",
  notes: ""
};

export const TripsPage = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams({ page: "1", limit: "10" });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [actionTrip, setActionTrip] = useState(null);
  const [actionType, setActionType] = useState(null);
  const params = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const form = useForm({ defaultValues: defaultTrip });
  const actionForm = useForm({ defaultValues: { notes: "", actualEnd: "", reason: "" } });

  const tripsQuery = useQuery({
    queryKey: queryKeys.resourceList("trips", params),
    queryFn: () => tripApi.list(params)
  });
  const vehiclesQuery = useQuery({ queryKey: ["trip-form", "vehicles"], queryFn: () => vehicleApi.list({ page: 1, limit: 100 }) });
  const driversQuery = useQuery({ queryKey: ["trip-form", "drivers"], queryFn: () => driverApi.list({ page: 1, limit: 100 }) });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["trips"] });
    queryClient.invalidateQueries({ queryKey: ["vehicles"] });
    queryClient.invalidateQueries({ queryKey: ["drivers"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? tripApi.update(editing.id, payload) : tripApi.create(payload)),
    onSuccess: () => {
      toast.success(editing ? "Trip updated successfully" : "Trip created successfully");
      setModalOpen(false);
      setEditing(null);
      form.reset(defaultTrip);
      invalidate();
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, type, payload }) => {
      if (type === "dispatch") return tripApi.dispatch(id);
      if (type === "complete") return tripApi.complete(id, payload);
      return tripApi.cancel(id, payload);
    },
    onSuccess: (_, variables) => {
      toast.success(`Trip ${variables.type}ed successfully`.replace("canceled", "cancelled"));
      setActionTrip(null);
      setActionType(null);
      actionForm.reset({ notes: "", actualEnd: "", reason: "" });
      invalidate();
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => tripApi.remove(id),
    onSuccess: () => {
      toast.success("Trip deleted successfully");
      setDeleting(null);
      invalidate();
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.set("page", "1");
    setSearchParams(next);
  };

  const openEdit = (trip) => {
    setEditing(trip);
    form.reset({
      ...trip,
      vehicleId: String(trip.vehicleId),
      driverId: String(trip.driverId),
      scheduledStart: trip.scheduledStart?.slice(0, 16) || "",
      scheduledEnd: trip.scheduledEnd?.slice(0, 16) || ""
    });
    setModalOpen(true);
  };

  const columns = [
    { key: "tripNumber", label: "Trip" },
    {
      key: "route",
      label: "Route",
      render: (row) => (
        <div>
          <p className="font-semibold">{row.origin} → {row.destination}</p>
          <p className="text-sm text-[rgb(var(--text-soft))]">{row.cargoType}</p>
        </div>
      )
    },
    { key: "vehicle", label: "Vehicle", render: (row) => row.vehicle?.registrationNumber || "—" },
    { key: "driver", label: "Driver", render: (row) => row.driver?.fullName || "—" },
    { key: "distanceKm", label: "Distance", render: (row) => `${formatNumber(row.distanceKm)} km` },
    { key: "scheduledStart", label: "Scheduled", render: (row) => formatDateTime(row.scheduledStart) },
    { key: "status", label: "Status", render: (row) => <StatusBadge value={row.status} toneMap={TRIP_STATUS_COLORS} /> }
  ];

  const tripRows = tripsQuery.data?.data || [];
  const vehicleOptions = vehiclesQuery.data?.data || [];
  const driverOptions = driversQuery.data?.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Movement"
        title="Trip Operations"
        description="Create, dispatch, complete, and cancel trips while enforcing backend dispatch rules."
        actions={<button type="button" className="btn-primary" onClick={() => { setEditing(null); form.reset(defaultTrip); setModalOpen(true); }}><HiOutlinePlus />Create Trip</button>}
      />

      <div className="panel p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <input className="input" placeholder="Search trip, route, cargo..." value={params.search || ""} onChange={(e) => updateParam("search", e.target.value)} />
          <select className="input" value={params.status || ""} onChange={(e) => updateParam("status", e.target.value)}>
            <option value="">All statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="dispatched">Dispatched</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <input type="date" className="input" value={params.startDate || ""} onChange={(e) => updateParam("startDate", e.target.value)} />
          <input type="date" className="input" value={params.endDate || ""} onChange={(e) => updateParam("endDate", e.target.value)} />
        </div>
      </div>

      <DataTable
        loading={tripsQuery.isLoading}
        columns={columns}
        rows={tripRows}
        emptyState={<EmptyState title="No trips found" description="Create a trip or broaden your filters." action={<button type="button" className="btn-primary" onClick={() => setModalOpen(true)}>Create Trip</button>} />}
        actions={(row) => (
          <div className="flex flex-wrap gap-2">
            {row.status === "scheduled" ? (
              <button type="button" className="btn-secondary !px-3 !py-2 text-[rgb(var(--primary))]" onClick={() => { setActionTrip(row); setActionType("dispatch"); }}>
                <HiOutlineBolt />
              </button>
            ) : null}
            {["dispatched", "in_progress"].includes(row.status) ? (
              <>
                <button type="button" className="btn-secondary !px-3 !py-2 text-emerald-600" onClick={() => { setActionTrip(row); setActionType("complete"); }}>
                  <HiOutlineCheckCircle />
                </button>
                <button type="button" className="btn-secondary !px-3 !py-2 text-amber-600" onClick={() => { setActionTrip(row); setActionType("cancel"); }}>
                  <HiOutlineNoSymbol />
                </button>
              </>
            ) : null}
            {["scheduled", "cancelled"].includes(row.status) ? (
              <>
                <button type="button" className="btn-secondary !px-3 !py-2" onClick={() => openEdit(row)}>
                  <HiOutlinePencilSquare />
                </button>
                <button type="button" className="btn-secondary !px-3 !py-2 text-[rgb(var(--danger))]" onClick={() => setDeleting(row)}>
                  <HiOutlineTrash />
                </button>
              </>
            ) : null}
          </div>
        )}
      />

      <PaginationControls meta={tripsQuery.data?.meta} onPageChange={(page) => updateParam("page", String(page))} />

      <Modal open={modalOpen} title={editing ? "Edit Trip" : "Create Trip"} onClose={() => setModalOpen(false)}>
        <form className="grid gap-5 md:grid-cols-2" onSubmit={form.handleSubmit((values) => saveMutation.mutate({ ...values, vehicleId: Number(values.vehicleId), driverId: Number(values.driverId), cargoWeightKg: Number(values.cargoWeightKg), distanceKm: Number(values.distanceKm) }))}>
          <FormField label="Trip Number">
            <input className="input" {...form.register("tripNumber")} />
          </FormField>
          <FormField label="Vehicle">
            <select className="input" {...form.register("vehicleId", { required: "Vehicle is required" })}>
              <option value="">Select vehicle</option>
              {vehicleOptions.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.registrationNumber}</option>)}
            </select>
          </FormField>
          <FormField label="Driver">
            <select className="input" {...form.register("driverId", { required: "Driver is required" })}>
              <option value="">Select driver</option>
              {driverOptions.map((driver) => <option key={driver.id} value={driver.id}>{driver.fullName}</option>)}
            </select>
          </FormField>
          <FormField label="Origin">
            <input className="input" {...form.register("origin", { required: "Origin is required" })} />
          </FormField>
          <FormField label="Destination">
            <input className="input" {...form.register("destination", { required: "Destination is required" })} />
          </FormField>
          <FormField label="Cargo Type">
            <input className="input" {...form.register("cargoType", { required: "Cargo type is required" })} />
          </FormField>
          <FormField label="Cargo Weight (kg)">
            <input type="number" className="input" {...form.register("cargoWeightKg", { required: "Cargo weight is required" })} />
          </FormField>
          <FormField label="Distance (km)">
            <input type="number" className="input" {...form.register("distanceKm", { required: "Distance is required" })} />
          </FormField>
          <FormField label="Scheduled Start">
            <input type="datetime-local" className="input" {...form.register("scheduledStart", { required: "Scheduled start is required" })} />
          </FormField>
          <FormField label="Scheduled End">
            <input type="datetime-local" className="input" {...form.register("scheduledEnd", { required: "Scheduled end is required" })} />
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
              {editing ? "Save Changes" : "Create Trip"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(actionTrip) && ["complete", "cancel"].includes(actionType)} title={actionType === "complete" ? "Complete Trip" : "Cancel Trip"} onClose={() => { setActionTrip(null); setActionType(null); }}>
        <form className="space-y-5" onSubmit={actionForm.handleSubmit((values) => actionMutation.mutate({ id: actionTrip.id, type: actionType, payload: actionType === "complete" ? { actualEnd: values.actualEnd, notes: values.notes } : { reason: values.reason } }))}>
          {actionType === "complete" ? (
            <>
              <FormField label="Actual End">
                <input type="datetime-local" className="input" {...actionForm.register("actualEnd")} />
              </FormField>
              <FormField label="Notes">
                <textarea className="input min-h-24 py-3" {...actionForm.register("notes")} />
              </FormField>
            </>
          ) : (
            <FormField label="Cancellation Reason">
              <textarea className="input min-h-24 py-3" {...actionForm.register("reason", { required: "Cancellation reason is required" })} />
            </FormField>
          )}
          <div className="flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => { setActionTrip(null); setActionType(null); }}>Close</button>
            <button type="submit" className="btn-primary" disabled={actionMutation.isPending}>
              {actionMutation.isPending ? <Spinner /> : null}
              {actionType === "complete" ? "Complete Trip" : "Cancel Trip"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(actionTrip) && actionType === "dispatch"}
        title="Dispatch Trip"
        description={`Dispatch ${actionTrip?.tripNumber}. The backend will validate vehicle readiness, driver status, maintenance blocks, and cargo capacity.`}
        confirmLabel="Dispatch"
        loading={actionMutation.isPending}
        onConfirm={() => actionMutation.mutate({ id: actionTrip.id, type: "dispatch" })}
        onClose={() => { setActionTrip(null); setActionType(null); }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Trip"
        description={`Delete ${deleting?.tripNumber}. Only scheduled or cancelled trips can be deleted.`}
        confirmLabel="Delete Trip"
        tone="danger"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
};
