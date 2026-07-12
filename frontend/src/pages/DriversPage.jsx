import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import { HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { driverApi } from "../services/api/entityApis";
import { queryKeys } from "../services/queries/queryKeys";
import { useAuth } from "../context/AuthContext";
import { PageHeader } from "../components/common/PageHeader";
import { DataTable } from "../components/common/DataTable";
import { EmptyState } from "../components/common/EmptyState";
import { Modal } from "../components/common/Modal";
import { FormField } from "../components/common/FormField";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { PaginationControls } from "../components/common/PaginationControls";
import { StatusBadge } from "../components/common/StatusBadge";
import { DRIVER_STATUS_COLORS } from "../constants/statuses";
import { daysUntil, formatDate } from "../utils/format";
import { extractErrorMessage } from "../utils/http";
import { Spinner } from "../components/common/Spinner";
import { ROLES } from "../constants/roles";

const defaultDriver = {
  fullName: "",
  employeeId: "",
  phone: "",
  licenseNumber: "",
  licenseExpiry: "",
  status: "available",
  address: "",
  dateOfJoining: "",
  isActive: true
};

export const DriversPage = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams({ page: "1", limit: "10" });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const params = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const form = useForm({ defaultValues: defaultDriver });
  const canManageDrivers = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER].includes(user?.role);

  const driversQuery = useQuery({
    queryKey: queryKeys.resourceList("drivers", params),
    queryFn: () => driverApi.list(params)
  });

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? driverApi.update(editing.id, payload) : driverApi.create(payload)),
    onSuccess: () => {
      toast.success(editing ? "Driver updated successfully" : "Driver created successfully");
      setModalOpen(false);
      setEditing(null);
      form.reset(defaultDriver);
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => driverApi.remove(id),
    onSuccess: () => {
      toast.success("Driver archived successfully");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const openCreate = () => {
    setEditing(null);
    form.reset(defaultDriver);
    setModalOpen(true);
  };

  const openEdit = (driver) => {
    setEditing(driver);
    form.reset({
      ...driver,
      licenseExpiry: driver.licenseExpiry?.slice(0, 10) || "",
      dateOfJoining: driver.dateOfJoining?.slice(0, 10) || ""
    });
    setModalOpen(true);
  };

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.set("page", "1");
    setSearchParams(next);
  };

  const columns = [
    { key: "fullName", label: "Driver" },
    { key: "employeeId", label: "Employee ID" },
    { key: "phone", label: "Phone" },
    {
      key: "licenseExpiry",
      label: "License",
      render: (row) => {
        const remaining = daysUntil(row.licenseExpiry);
        return (
          <div>
            <p>{formatDate(row.licenseExpiry)}</p>
            <p className={`text-xs ${remaining <= 7 ? "text-rose-600" : remaining <= 30 ? "text-amber-600" : "text-[rgb(var(--text-soft))]"}`}>
              {remaining} days remaining
            </p>
          </div>
        );
      }
    },
    { key: "status", label: "Status", render: (row) => <StatusBadge value={row.status} toneMap={DRIVER_STATUS_COLORS} /> }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Driver Management"
        description="Track driver readiness, license health, and dispatch eligibility."
        actions={canManageDrivers ? <button type="button" className="btn-primary" onClick={openCreate}><HiOutlinePlus />Add Driver</button> : null}
      />

      <div className="panel p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <input className="input" placeholder="Search name, employee ID, license..." value={params.search || ""} onChange={(e) => updateParam("search", e.target.value)} />
          <select className="input" value={params.status || ""} onChange={(e) => updateParam("status", e.target.value)}>
            <option value="">All statuses</option>
            <option value="available">Available</option>
            <option value="on_trip">On Trip</option>
            <option value="suspended">Suspended</option>
            <option value="inactive">Inactive</option>
          </select>
          <select className="input" value={params.isActive || ""} onChange={(e) => updateParam("isActive", e.target.value)}>
            <option value="">All active states</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </div>

      <DataTable
        loading={driversQuery.isLoading}
        columns={columns}
        rows={driversQuery.data?.data || []}
        emptyState={<EmptyState title="No drivers found" description="Add a driver or widen the current filters." action={canManageDrivers ? <button type="button" className="btn-primary" onClick={openCreate}>Add Driver</button> : null} />}
        actions={canManageDrivers ? (row) => (
          <div className="flex gap-2">
            <button type="button" className="btn-secondary !px-3 !py-2" onClick={() => openEdit(row)}>
              <HiOutlinePencilSquare />
            </button>
            <button type="button" className="btn-secondary !px-3 !py-2 text-[rgb(var(--danger))]" onClick={() => setDeleting(row)}>
              <HiOutlineTrash />
            </button>
          </div>
        ) : null}
      />

      <PaginationControls meta={driversQuery.data?.meta} onPageChange={(page) => updateParam("page", String(page))} />

      <Modal open={modalOpen} title={editing ? "Edit Driver" : "Add Driver"} onClose={() => setModalOpen(false)}>
        <form className="grid gap-5 md:grid-cols-2" onSubmit={form.handleSubmit((values) => saveMutation.mutate({ ...values, isActive: values.isActive === true || values.isActive === "true" }))}>
          {[
            ["fullName", "Full Name", "text"],
            ["employeeId", "Employee ID", "text"],
            ["phone", "Phone", "text"],
            ["licenseNumber", "License Number", "text"],
            ["licenseExpiry", "License Expiry", "date"],
            ["dateOfJoining", "Date Of Joining", "date"]
          ].map(([key, label, type]) => (
            <FormField key={key} label={label}>
              <input className="input" type={type} {...form.register(key, { required: `${label} is required` })} />
            </FormField>
          ))}
          <FormField label="Status">
            <select className="input" {...form.register("status")}>
              <option value="available">Available</option>
              <option value="on_trip">On Trip</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
            </select>
          </FormField>
          <FormField label="Active">
            <select className="input" {...form.register("isActive")}>
              <option value={true}>Active</option>
              <option value={false}>Inactive</option>
            </select>
          </FormField>
          <FormField label="Address">
            <textarea className="input min-h-24 py-3" {...form.register("address")} />
          </FormField>
          <div className="md:col-span-2 flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? <Spinner /> : null}
              {editing ? "Save Changes" : "Create Driver"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Archive Driver"
        description={`This will deactivate ${deleting?.fullName}. Drivers on trip cannot be deleted.`}
        confirmLabel="Archive Driver"
        tone="danger"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
};
