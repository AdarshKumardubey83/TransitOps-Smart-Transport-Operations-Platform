import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import { HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { expenseApi, vehicleApi, driverApi } from "../services/api/entityApis";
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
import { StatusBadge } from "../components/common/StatusBadge";
import { EXPENSE_CATEGORY_COLORS } from "../constants/statuses";
import { extractErrorMessage } from "../utils/http";
import { formatCurrency, formatDate } from "../utils/format";
import { Spinner } from "../components/common/Spinner";

const pieColors = ["#5E60CE", "#64DFDF", "#06D6A0", "#FFD166", "#EF476F", "#64748B"];

const defaultExpense = {
  category: "other",
  vehicleId: "",
  driverId: "",
  tripId: "",
  amount: "",
  expenseDate: "",
  vendor: "",
  description: "",
  receiptNumber: ""
};

export const ExpensesPage = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams({ page: "1", limit: "10" });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const params = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const form = useForm({ defaultValues: defaultExpense });

  const expenseQuery = useQuery({ queryKey: queryKeys.resourceList("expenses", params), queryFn: () => expenseApi.list(params) });
  const vehiclesQuery = useQuery({ queryKey: ["expense-form", "vehicles"], queryFn: () => vehicleApi.list({ page: 1, limit: 100 }) });
  const driversQuery = useQuery({ queryKey: ["expense-form", "drivers"], queryFn: () => driverApi.list({ page: 1, limit: 100 }) });
  const tripsQuery = useQuery({ queryKey: ["expense-form", "trips"], queryFn: () => tripApi.list({ page: 1, limit: 100 }) });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["expenses"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["reports"] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? expenseApi.update(editing.id, payload) : expenseApi.create(payload)),
    onSuccess: () => {
      toast.success(editing ? "Expense updated successfully" : "Expense created successfully");
      setModalOpen(false);
      setEditing(null);
      form.reset(defaultExpense);
      invalidate();
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => expenseApi.remove(id),
    onSuccess: () => {
      toast.success("Expense deleted successfully");
      setDeleting(null);
      invalidate();
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  const rows = expenseQuery.data?.data || [];
  const totalAmount = rows.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const categoryData = Object.entries(
    rows.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + Number(item.amount || 0);
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const trendData = Object.entries(
    rows.reduce((acc, item) => {
      const label = new Date(item.expenseDate).toLocaleString("en-IN", { month: "short" });
      acc[label] = (acc[label] || 0) + Number(item.amount || 0);
      return acc;
    }, {})
  ).map(([month, amount]) => ({ month, amount }));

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
        eyebrow="Finance"
        title="Expense Management"
        description="Track tolls, repairs, permits, insurance, and other operating costs."
        actions={<button type="button" className="btn-primary" onClick={() => { setEditing(null); form.reset(defaultExpense); setModalOpen(true); }}><HiOutlinePlus />Add Expense</button>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Expenses" value={formatCurrency(totalAmount)} />
        <StatCard label="Records" value={rows.length} />
        <StatCard label="Average Expense" value={formatCurrency(rows.length ? totalAmount / rows.length : 0)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="panel p-5">
          <h3 className="text-lg font-bold">Expense Trend</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <XAxis dataKey="month" />
                <Tooltip />
                <Area type="monotone" dataKey="amount" stroke="#5E60CE" fill="rgba(94,96,206,0.18)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel p-5">
          <h3 className="text-lg font-bold">Category Mix</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" outerRadius={96}>
                  {categoryData.map((entry, index) => <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="panel p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <input className="input" placeholder="Search description, vendor, trip..." value={params.search || ""} onChange={(e) => updateParam("search", e.target.value)} />
          <select className="input" value={params.category || ""} onChange={(e) => updateParam("category", e.target.value)}>
            <option value="">All categories</option>
            {["toll", "repair", "permit", "salary", "insurance", "other"].map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
          <input type="date" className="input" value={params.startDate || ""} onChange={(e) => updateParam("startDate", e.target.value)} />
          <input type="date" className="input" value={params.endDate || ""} onChange={(e) => updateParam("endDate", e.target.value)} />
        </div>
      </div>

      <DataTable
        loading={expenseQuery.isLoading}
        columns={[
          { key: "category", label: "Category", render: (row) => <StatusBadge value={row.category} toneMap={EXPENSE_CATEGORY_COLORS} /> },
          { key: "description", label: "Description" },
          { key: "vehicle", label: "Vehicle", render: (row) => row.vehicle?.registrationNumber || "—" },
          { key: "driver", label: "Driver", render: (row) => row.driver?.fullName || "—" },
          { key: "amount", label: "Amount", render: (row) => formatCurrency(row.amount) },
          { key: "expenseDate", label: "Expense Date", render: (row) => formatDate(row.expenseDate) }
        ]}
        rows={rows}
        emptyState={<EmptyState title="No expenses found" description="Create the first expense record to begin cost tracking." action={<button type="button" className="btn-primary" onClick={() => setModalOpen(true)}>Add Expense</button>} />}
        actions={(row) => (
          <div className="flex gap-2">
            <button type="button" className="btn-secondary !px-3 !py-2" onClick={() => { setEditing(row); form.reset({ ...row, vehicleId: row.vehicleId ? String(row.vehicleId) : "", driverId: row.driverId ? String(row.driverId) : "", tripId: row.tripId ? String(row.tripId) : "", expenseDate: row.expenseDate?.slice(0, 10) || "" }); setModalOpen(true); }}>
              <HiOutlinePencilSquare />
            </button>
            <button type="button" className="btn-secondary !px-3 !py-2 text-[rgb(var(--danger))]" onClick={() => setDeleting(row)}>
              <HiOutlineTrash />
            </button>
          </div>
        )}
      />

      <PaginationControls meta={expenseQuery.data?.meta} onPageChange={(page) => updateParam("page", String(page))} />

      <Modal open={modalOpen} title={editing ? "Edit Expense" : "Add Expense"} onClose={() => setModalOpen(false)}>
        <form className="grid gap-5 md:grid-cols-2" onSubmit={form.handleSubmit((values) => saveMutation.mutate({ ...values, vehicleId: values.vehicleId ? Number(values.vehicleId) : null, driverId: values.driverId ? Number(values.driverId) : null, tripId: values.tripId ? Number(values.tripId) : null, amount: Number(values.amount) }))}>
          <FormField label="Category">
            <select className="input" {...form.register("category")}>
              {["toll", "repair", "permit", "salary", "insurance", "other"].map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </FormField>
          <FormField label="Amount">
            <input type="number" className="input" {...form.register("amount", { required: "Amount is required" })} />
          </FormField>
          <FormField label="Expense Date">
            <input type="date" className="input" {...form.register("expenseDate", { required: "Expense date is required" })} />
          </FormField>
          <FormField label="Vendor">
            <input className="input" {...form.register("vendor")} />
          </FormField>
          <FormField label="Vehicle">
            <select className="input" {...form.register("vehicleId")}>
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
          <FormField label="Receipt Number">
            <input className="input" {...form.register("receiptNumber")} />
          </FormField>
          <div className="md:col-span-2">
            <FormField label="Description">
              <textarea className="input min-h-24 py-3" {...form.register("description", { required: "Description is required" })} />
            </FormField>
          </div>
          <div className="md:col-span-2 flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? <Spinner /> : null}
              {editing ? "Save Changes" : "Create Expense"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Expense"
        description="This action permanently removes the selected expense record."
        confirmLabel="Delete Expense"
        tone="danger"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
};
