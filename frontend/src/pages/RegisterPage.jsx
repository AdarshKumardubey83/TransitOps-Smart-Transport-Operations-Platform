import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { HiOutlineArrowRight } from "react-icons/hi2";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { FormField } from "../components/common/FormField";
import { Spinner } from "../components/common/Spinner";
import {
  register as requestRegisterOtp,
  verifyRegisterOtp,
} from "../services/api/authApi";
import { PUBLIC_REGISTRATION_ROLES, ROLE_LABELS } from "../constants/roles";

const ROLE_DISPLAY_LABELS = {
  viewer: "User account",
  driver: "Driver account",
  dispatcher: "Dispatcher account",
  fleet_manager: "Fleet Manager account",
  maintenance_manager: "Maintenance Manager account",
  accountant: "Accountant account",
};

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, extractErrorMessage } = useAuth();
  const [otpRequested, setOtpRequested] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      role: PUBLIC_REGISTRATION_ROLES[0],
      password: "",
      confirmPassword: "",
      otp: "",
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onRequestOtp = async ({ confirmPassword, otp, ...values }) => {
    if (values.password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const response = await requestRegisterOtp(values);
      setPendingEmail(values.email);
      setOtpRequested(true);
      setDevOtp(response?.data?.otp || "");
      toast.success("OTP sent. Check your email and enter the code here.");
      if (response?.data?.otp) {
        toast.success(`Dev OTP: ${response.data.otp}`);
      }
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  const onVerifyOtp = async ({ otp }) => {
    try {
      await verifyRegisterOtp({ email: pendingEmail, otp });
      toast.success("Account created. Sign in to continue.");
      navigate("/login");
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <div className="flex items-center justify-center px-4 py-12">
        <div className="panel w-full max-w-md p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[rgb(var(--primary))]">
            Create Account
          </p>
          <h2 className="mt-3 text-3xl font-extrabold">
            Register for TransitOps
          </h2>
          <p className="mt-2 text-sm text-[rgb(var(--text-soft))]">
            Create your account and choose the access role you need.
          </p>

          <form
            className="mt-8 space-y-5"
            onSubmit={handleSubmit(otpRequested ? onVerifyOtp : onRequestOtp)}
          >
            {!otpRequested ? (
              <>
                <FormField label="Full Name" error={errors.fullName?.message}>
                  <input
                    className="input"
                    {...register("fullName", {
                      required: "Full name is required",
                    })}
                  />
                </FormField>
                <FormField label="Email" error={errors.email?.message}>
                  <input
                    type="email"
                    className="input"
                    {...register("email", { required: "Email is required" })}
                  />
                </FormField>
                <FormField label="Phone" error={errors.phone?.message}>
                  <input
                    type="tel"
                    inputMode="numeric"
                    className="input"
                    {...register("phone", {
                      validate: (value) => {
                        if (!value) return true;
                        return (
                          /^\d{10,20}$/.test(String(value)) ||
                          "Phone must be 10 to 20 digits"
                        );
                      },
                    })}
                  />
                </FormField>
                <FormField label="Role" error={errors.role?.message}>
                  <select
                    className="input"
                    {...register("role", { required: "Please choose a role" })}
                  >
                    {PUBLIC_REGISTRATION_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {ROLE_DISPLAY_LABELS[role] || ROLE_LABELS[role]}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Password" error={errors.password?.message}>
                  <input
                    type="password"
                    className="input"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 8,
                        message: "Password must be at least 8 characters long",
                      },
                      validate: {
                        lower: (value) =>
                          /[a-z]/.test(value) ||
                          "Password must include a lowercase letter",
                        upper: (value) =>
                          /[A-Z]/.test(value) ||
                          "Password must include an uppercase letter",
                        number: (value) =>
                          /[0-9]/.test(value) ||
                          "Password must include a number",
                        special: (value) =>
                          /[^A-Za-z0-9]/.test(value) ||
                          "Password must include a special character",
                      },
                    })}
                  />
                </FormField>
                <FormField
                  label="Confirm Password"
                  error={errors.confirmPassword?.message}
                >
                  <input
                    type="password"
                    className="input"
                    {...register("confirmPassword", {
                      required: "Please confirm your password",
                    })}
                  />
                </FormField>
              </>
            ) : (
              <>
                <p className="rounded-2xl border border-[rgba(94,96,206,0.2)] bg-[rgba(94,96,206,0.06)] p-4 text-sm text-[rgb(var(--text-soft))]">
                  OTP sent to{" "}
                  <span className="font-semibold text-[rgb(var(--text))]">
                    {pendingEmail}
                  </span>
                  . Enter the code to finish registration.
                  {devOtp ? (
                    <span className="mt-2 block font-semibold text-[rgb(var(--primary))]">
                      Dev OTP: {devOtp}
                    </span>
                  ) : null}
                </p>
                <FormField label="OTP" error={errors.otp?.message}>
                  <input
                    inputMode="numeric"
                    className="input"
                    {...register("otp", {
                      required: "OTP is required",
                      minLength: { value: 6, message: "OTP must be 6 digits" },
                      maxLength: { value: 6, message: "OTP must be 6 digits" },
                    })}
                  />
                </FormField>
              </>
            )}
            <button
              type="submit"
              className="btn-primary w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? <Spinner /> : <HiOutlineArrowRight />}
              {otpRequested ? "Verify OTP" : "Send OTP"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[rgb(var(--text-soft))]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[rgb(var(--primary))] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden bg-[rgb(var(--primary))] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.4em] text-white/70">
            TransitOps
          </p>
          <h1 className="mt-6 max-w-xl text-5xl font-extrabold leading-tight">
            Get onboarded in minutes and start tracking operations.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/80">
            Register a lightweight account to review vehicles, trips,
            maintenance, and reporting dashboards.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            "Fast registration",
            "Viewer access",
            "Secure sign in",
            "Operational insights",
          ].map((item) => (
            <div
              key={item}
              className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur"
            >
              <p className="font-semibold">{item}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
