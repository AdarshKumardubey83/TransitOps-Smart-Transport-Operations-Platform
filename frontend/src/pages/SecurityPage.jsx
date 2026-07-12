import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { changePassword } from "../services/api/authApi";
import { PageHeader } from "../components/common/PageHeader";
import { FormField } from "../components/common/FormField";
import { extractErrorMessage } from "../utils/http";
import { Spinner } from "../components/common/Spinner";

export const SecurityPage = () => {
  const form = useForm({
    defaultValues: {
      currentPassword: "",
      newPassword: ""
    }
  });

  const mutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      toast.success("Password updated successfully");
      form.reset();
    },
    onError: (error) => toast.error(extractErrorMessage(error))
  });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Settings" title="Security" description="Update your password and secure access to operational data." />
      <section className="panel max-w-2xl p-6">
        <form className="space-y-5" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <FormField label="Current Password">
            <input type="password" className="input" {...form.register("currentPassword", { required: "Current password is required" })} />
          </FormField>
          <FormField label="New Password">
            <input type="password" className="input" {...form.register("newPassword", { required: "New password is required" })} />
          </FormField>
          <div className="flex justify-end">
            <button type="submit" className="btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? <Spinner /> : null}
              Update Password
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
