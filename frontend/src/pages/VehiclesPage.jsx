import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import { HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { PageHeader } from "../components/common/PageHeader";
import { DataTable } from "../components/common/DataTable";
import { EmptyState } from "../components/common/EmptyState";
import { Modal } from "../components/common/Modal";
import { FormField } from "../components/common/FormField";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { PaginationControls } from "../components/common/PaginationControls";
import { StatusBadge } from "../components/common/StatusBadge";
import { queryKeys } from "../services/queries/queryKeys";
import { searchApi } from "../services/api/searchApi";
import { vehicleApi } from "../services/api/entityApis";
import { VEHICLE_STATUS_COLORS } from "../constants/statuses";
import { formatDate, formatNumber } from "../utils/format";
import { Spinner } from "../components/common/Spinner";
import { extractErrorMessage } from "../utils/http";

const defaultVehicle = {
  registrationNumber: "",
  type: "",
  make: "",
  model: "",
  manufactureYear: "",
  capacityKg: "",
  fuelType: "",
  status: "available",
  odometerKm: "",
  assignedDepot: "",
  insuranceExpiry: "",
  permitExpiry: "",
  isActive: true
};

export const VehiclesPage = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams({ page: "1", limit: "10" });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const filtersQuery = useQuery({ queryKey: queryKeys.filters, queryFn: searchApi.filters });
  const params = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);

  const form = useForm({ defaultValues: defaultVehicle });

  const vehiclesQuery = useQuery({
    queryKey: queryKeys.resourceList("vehicles", params),
    queryFn: () => vehicleApi.list(params)
  });

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? vehicleApi.update(editing.id, payload) : vehicleApi.create(payload)),
    onSuccess: () => {
      toast.success(editing ? "Vehicle updated successfully" : "Vehicle created successfully");
      setModalOpen(false);
      setEditing(null);
      form.reset(defaultVehicle);
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => vehicleApi.remove(id),
    onSuccess: () => {
      toast.success("Vehicle archived successfully");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const openCreate = () => {
    setEditing(null);
    form.reset(defaultVehicle);
    setModalOpen(true);
  };

  const openEdit = (vehicle) => {
    setEditing(vehicle);
    form.reset({
      ...vehicle,
      manufactureYear: vehicle.manufactureYear || "",
      capacityKg: vehicle.capacityKg || "",
      odometerKm: vehicle.odometerKm || "",
      insuranceExpiry: vehicle.insuranceExpiry?.slice(0, 10) || "",
      permitExpiry: vehicle.permitExpiry?.slice(0, 10) || ""
    });
    setModalOpen(true);
  };

  const columns = [
    { key: "registrationNumber", label: "Registration" },
    {
      key: "vehicle",
      label: "Vehicle",
      render: (row) => (
        <div>
          <p className="font-semibold">{row.make} {row.model}</p>
          <p className="text-sm text-[rgb(var(--text-soft))]">{row.type}</p>
        </div>
      )
    },
    { key: "capacityKg", label: "Capacity", render: (row) => `${formatNumber(row.capacityKg)} kg` },
    { key: "odometerKm", label: "Odometer", render: (row) => `${formatNumber(row.odometerKm)} km` },
    { key: "assignedDepot", label: "Depot" },
    { key: "insuranceExpiry", label: "Insurance", render: (row) => formatDate(row.insuranceExpiry) },
    { key: "status", label: "Status", render: (row) => <StatusBadge value={row.status} toneMap={VEHICLE_STATUS_COLORS} /> }
  ];

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.set("page", "1");
    setSearchParams(next);
  };

  const onSubmit = form.handleSubmit((values) =>
    saveMutation.mutate({
      ...values,
      manufactureYear: Number(values.manufactureYear),
      capacityKg: Number(values.capacityKg),
      odometerKm: Number(values.odometerKm || 0),
      isActive: values.isActive === true || values.isActive === "true"
    })
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet"
        title="Vehicle Management"
        description="Manage fleet readiness, status, capacity, and compliance from one operational view."
        actions={<button type="button" className="btn-primary" onClick={openCreate}><HiOutlinePlus />Add Vehicle</button>}
      />

      <div className="panel p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <input className="input" placeholder="Search registration, make, model..." value={params.search || ""} onChange={(e) => updateParam("search", e.target.value)} />
          <select className="input" value={params.status || ""} onChange={(e) => updateParam("status", e.target.value)}>
            <option value="">All statuses</option>
            <option value="available">Available</option>
            <option value="on_trip">On Trip</option>
            <option value="in_shop">In Shop</option>
            <option value="retired">Retired</option>
          </select>
          <select className="input" value={params.type || ""} onChange={(e) => updateParam("type", e.target.value)}>
            <option value="">All vehicle types</option>
            {(filtersQuery.data?.data?.vehicleTypes || []).map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
          <select className="input" value={params.assignedDepot || ""} onChange={(e) => updateParam("assignedDepot", e.target.value)}>
            <option value="">All depots</option>
            {(filtersQuery.data?.data?.depots || []).map((depot) => <option key={depot} value={depot}>{depot}</option>)}
          </select>
        </div>
      </div>

      <DataTable
        loading={vehiclesQuery.isLoading}
        columns={columns}
        rows={vehiclesQuery.data?.data || []}
        emptyState={
          <EmptyState
            title="No vehicles found"
            description="Add your first vehicle or widen the current filters."
            action={<button type="button" className="btn-primary" onClick={openCreate}>Add Vehicle</button>}
          />
        }
        actions={(row) => (
          <div className="flex gap-2">
            <button type="button" className="btn-secondary !px-3 !py-2" onClick={() => openEdit(row)}>
              <HiOutlinePencilSquare />
            </button>
            <button type="button" className="btn-secondary !px-3 !py-2 text-[rgb(var(--danger))]" onClick={() => setDeleting(row)}>
              <HiOutlineTrash />
            </button>
          </div>
        )}
      />

      <PaginationControls meta={vehiclesQuery.data?.meta} onPageChange={(page) => updateParam("page", String(page))} />

      <Modal open={modalOpen} title={editing ? "Edit Vehicle" : "Add Vehicle"} onClose={() => setModalOpen(false)}>
        <form className="grid gap-5 md:grid-cols-2" onSubmit={onSubmit}>
          {[
            ["registrationNumber", "Registration Number"],
            ["type", "Vehicle Type"],
            ["make", "Make"],
            ["model", "Model"],
            ["manufactureYear", "Manufacture Year"],
            ["capacityKg", "Capacity (kg)"],
            ["fuelType", "Fuel Type"],
            ["odometerKm", "Odometer (km)"],
            ["assignedDepot", "Assigned Depot"],
            ["insuranceExpiry", "Insurance Expiry"],
            ["permitExpiry", "Permit Expiry"]
          ].map(([key, label]) => (
            <FormField key={key} label={label}>
              <input
                type={key.includes("Expiry") || key.includes("Year") ? (key.includes("Expiry") ? "date" : "number") : "text"}
                className="input"
                {...form.register(key, { required: ["registrationNumber", "type", "make", "model", "manufactureYear", "capacityKg", "fuelType"].includes(key) ? `${label} is required` : false })}
              />
            </FormField>
          ))}
          <FormField label="Status">
            <select className="input" {...form.register("status")}>
              <option value="available">Available</option>
              <option value="on_trip">On Trip</option>
              <option value="in_shop">In Shop</option>
              <option value="retired">Retired</option>
            </select>
          </FormField>
          <FormField label="Active">
            <select className="input" {...form.register("isActive")}>
              <option value={true}>Active</option>
              <option value={false}>Inactive</option>
            </select>
          </FormField>
          <div className="md:col-span-2 flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? <Spinner /> : null}
              {editing ? "Save Changes" : "Create Vehicle"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Archive Vehicle"
        description={`This will deactivate ${deleting?.registrationNumber}. Vehicles on trip cannot be deleted.`}
        confirmLabel="Archive Vehicle"
        tone="danger"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
};
