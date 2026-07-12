import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import { HiOutlineCheckCircle, HiOutlinePencilSquare, HiOutlinePlus } from "react-icons/hi2";
import { maintenanceApi } from "../services/api/maintenanceApi";
import { vehicleApi } from "../services/api/entityApis";
import { queryKeys } from "../services/queries/queryKeys";
import { PageHeader } from "../components/common/PageHeader";
import { DataTable } from "../components/common/DataTable";
import { EmptyState } from "../components/common/EmptyState";
import { Modal } from "../components/common/Modal";
import { FormField } from "../components/common/FormField";
import { PaginationControls } from "../components/common/PaginationControls";
import { StatusBadge } from "../components/common/StatusBadge";
import { MAINTENANCE_STATUS_COLORS } from "../constants/statuses";
import { extractErrorMessage } from "../utils/http";
import { formatCurrency, formatDateTime } from "../utils/format";
import { Spinner } from "../components/common/Spinner";

const defaultMaintenance = {
  vehicleId: "",
  type: "preventive",
  issue: "",
  status: "open",
  cost: "",
  vendor: "",
  notes: ""
};

export const MaintenancePage = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams({ page: "1", limit: "10" });
  const [modalOpen, setModalOpen] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [closing, setClosing] = useState(null);
  const params = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const form = useForm({ defaultValues: defaultMaintenance });
  const closeForm = useForm({ defaultValues: { closedAt: "", cost: "", vendor: "", notes: "" } });

  const maintenanceQuery = useQuery({
    queryKey: queryKeys.resourceList("maintenance", params),
    queryFn: () => maintenanceApi.list(params)
  });
  const vehiclesQuery = useQuery({ queryKey: ["maintenance-form", "vehicles"], queryFn: () => vehicleApi.list({ page: 1, limit: 100 }) });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["maintenance"] });
    queryClient.invalidateQueries({ queryKey: ["vehicles"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? maintenanceApi.update(editing.id, payload) : maintenanceApi.create(payload)),
    onSuccess: () => {
      toast.success(editing ? "Maintenance updated successfully" : "Maintenance opened successfully");
      setModalOpen(false);
      setEditing(null);
      form.reset(defaultMaintenance);
      invalidate();
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const closeMutation = useMutation({
    mutationFn: ({ id, payload }) => maintenanceApi.close(id, payload),
    onSuccess: () => {
      toast.success("Maintenance closed successfully");
      setCloseOpen(false);
      setClosing(null);
      closeForm.reset({ closedAt: "", cost: "", vendor: "", notes: "" });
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

  const rows = maintenanceQuery.data?.data || [];
  const vehicles = vehiclesQuery.data?.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reliability"
        title="Maintenance Control"
        description="Track open shop work, service history, and vehicle maintenance workflow."
        actions={<button type="button" className="btn-primary" onClick={() => { setEditing(null); form.reset(defaultMaintenance); setModalOpen(true); }}><HiOutlinePlus />Open Maintenance</button>}
      />

      <div className="panel p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <input className="input" placeholder="Search vehicle, vendor, issue..." value={params.search || ""} onChange={(e) => updateParam("search", e.target.value)} />
          <select className="input" value={params.status || ""} onChange={(e) => updateParam("status", e.target.value)}>
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="closed">Closed</option>
          </select>
          <select className="input" value={params.type || ""} onChange={(e) => updateParam("type", e.target.value)}>
            <option value="">All types</option>
            <option value="preventive">Preventive</option>
            <option value="corrective">Corrective</option>
            <option value="inspection">Inspection</option>
            <option value="emergency">Emergency</option>
          </select>
        </div>
      </div>

      <DataTable
        loading={maintenanceQuery.isLoading}
        columns={[
          { key: "vehicle", label: "Vehicle", render: (row) => row.vehicle?.registrationNumber || "—" },
          { key: "type", label: "Type" },
          { key: "issue", label: "Issue" },
          { key: "openedAt", label: "Opened", render: (row) => formatDateTime(row.openedAt) },
          { key: "cost", label: "Cost", render: (row) => formatCurrency(row.cost) },
          { key: "status", label: "Status", render: (row) => <StatusBadge value={row.status} toneMap={MAINTENANCE_STATUS_COLORS} /> }
        ]}
        rows={rows}
        emptyState={<EmptyState title="No maintenance records found" description="Open maintenance for a vehicle to track service work." action={<button type="button" className="btn-primary" onClick={() => setModalOpen(true)}>Open Maintenance</button>} />}
        actions={(row) => (
          <div className="flex gap-2">
            {row.status !== "closed" ? (
              <>
                <button type="button" className="btn-secondary !px-3 !py-2" onClick={() => { setEditing(row); form.reset({ ...row, vehicleId: String(row.vehicleId) }); setModalOpen(true); }}>
                  <HiOutlinePencilSquare />
                </button>
                <button type="button" className="btn-secondary !px-3 !py-2 text-emerald-600" onClick={() => { setClosing(row); setCloseOpen(true); }}>
                  <HiOutlineCheckCircle />
                </button>
              </>
            ) : null}
          </div>
        )}
      />

      <PaginationControls meta={maintenanceQuery.data?.meta} onPageChange={(page) => updateParam("page", String(page))} />

      <Modal open={modalOpen} title={editing ? "Edit Maintenance" : "Open Maintenance"} onClose={() => setModalOpen(false)}>
        <form className="grid gap-5 md:grid-cols-2" onSubmit={form.handleSubmit((values) => saveMutation.mutate({ ...values, vehicleId: Number(values.vehicleId), cost: Number(values.cost || 0) }))}>
          <FormField label="Vehicle">
            <select className="input" {...form.register("vehicleId", { required: "Vehicle is required" })}>
              <option value="">Select vehicle</option>
              {vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.registrationNumber}</option>)}
            </select>
          </FormField>
          <FormField label="Type">
            <select className="input" {...form.register("type")}>
              <option value="preventive">Preventive</option>
              <option value="corrective">Corrective</option>
              <option value="inspection">Inspection</option>
              <option value="emergency">Emergency</option>
            </select>
          </FormField>
          <div className="md:col-span-2">
            <FormField label="Issue">
              <textarea className="input min-h-24 py-3" {...form.register("issue", { required: "Issue is required" })} />
            </FormField>
          </div>
          <FormField label="Status">
            <select className="input" {...form.register("status")}>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
            </select>
          </FormField>
          <FormField label="Vendor">
            <input className="input" {...form.register("vendor")} />
          </FormField>
          <FormField label="Cost">
            <input type="number" className="input" {...form.register("cost")} />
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
              {editing ? "Save Changes" : "Open Maintenance"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={closeOpen} title="Close Maintenance" onClose={() => setCloseOpen(false)}>
        <form className="grid gap-5 md:grid-cols-2" onSubmit={closeForm.handleSubmit((values) => closeMutation.mutate({ id: closing.id, payload: { ...values, cost: Number(values.cost || 0) } }))}>
          <FormField label="Closed At">
            <input type="datetime-local" className="input" {...closeForm.register("closedAt")} />
          </FormField>
          <FormField label="Vendor">
            <input className="input" {...closeForm.register("vendor")} />
          </FormField>
          <FormField label="Final Cost">
            <input type="number" className="input" {...closeForm.register("cost")} />
          </FormField>
          <div className="md:col-span-2">
            <FormField label="Notes">
              <textarea className="input min-h-24 py-3" {...closeForm.register("notes")} />
            </FormField>
          </div>
          <div className="md:col-span-2 flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setCloseOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={closeMutation.isPending}>
              {closeMutation.isPending ? <Spinner /> : null}
              Close Maintenance
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
