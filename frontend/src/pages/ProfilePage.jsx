import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { PageHeader } from "../components/common/PageHeader";
import { FormField } from "../components/common/FormField";
import { useAuth } from "../context/AuthContext";
import { userApi } from "../services/api/entityApis";
import { ROLE_LABELS } from "../constants/roles";
import { extractErrorMessage } from "../utils/http";
import { Spinner } from "../components/common/Spinner";

export const ProfilePage = () => {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuth();
  const form = useForm({
    values: {
      fullName: user?.fullName || "",
      phone: user?.phone || ""
    }
  });

  const mutation = useMutation({
    mutationFn: (payload) => userApi.update(user.id, payload),
    onSuccess: (response) => {
      setUser(response.data);
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      toast.success("Profile updated successfully");
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Settings" title="Profile" description="Manage your account profile and contact information." />
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <section className="panel p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[rgb(var(--primary))]">Role</p>
          <h3 className="mt-3 text-2xl font-extrabold">{ROLE_LABELS[user?.role] || user?.role}</h3>
          <p className="mt-2 text-sm text-[rgb(var(--text-soft))]">{user?.email}</p>
        </section>
        <section className="panel p-6">
          <form className="grid gap-5 md:grid-cols-2" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
            <FormField label="Full Name">
              <input className="input" {...form.register("fullName", { required: "Full name is required" })} />
            </FormField>
            <FormField label="Phone">
              <input className="input" {...form.register("phone")} />
            </FormField>
            <div className="md:col-span-2 flex justify-end">
              <button type="submit" className="btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? <Spinner /> : null}
                Save Profile
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
