import { useForm } from "react-hook-form";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { HiOutlineArrowRight } from "react-icons/hi2";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { FormField } from "../components/common/FormField";
import { Spinner } from "../components/common/Spinner";

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, extractErrorMessage } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      email: "admin@transitops.local",
      password: "Admin@123"
    }
  });

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (values) => {
    try {
      await login(values);
      navigate("/dashboard");
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
      <div className="hidden bg-[rgb(var(--primary))] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.4em] text-white/70">TransitOps</p>
          <h1 className="mt-6 max-w-xl text-5xl font-extrabold leading-tight">
            Smart transport operations for modern fleet teams.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/80">
            Monitor vehicles, dispatch drivers, track trips, control maintenance, and surface operational insights from one unified command center.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {["Fleet visibility", "Trip control", "Maintenance workflows", "Fuel analytics"].map((item) => (
            <div key={item} className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur">
              <p className="font-semibold">{item}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-12">
        <div className="panel w-full max-w-md p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[rgb(var(--primary))]">Welcome Back</p>
          <h2 className="mt-3 text-3xl font-extrabold">Sign in to TransitOps</h2>
          <p className="mt-2 text-sm text-[rgb(var(--text-soft))]">Use the seeded admin credentials or your registered account.</p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <FormField label="Email" error={errors.email?.message}>
              <input className="input" {...register("email", { required: "Email is required" })} />
            </FormField>
            <FormField label="Password" error={errors.password?.message}>
              <input
                type="password"
                className="input"
                {...register("password", { required: "Password is required" })}
              />
            </FormField>
            <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
              {isSubmitting ? <Spinner /> : <HiOutlineArrowRight />}
              Sign In
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[rgb(var(--text-soft))]">
            New here?{" "}
            <Link to="/register" className="font-semibold text-[rgb(var(--primary))] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
