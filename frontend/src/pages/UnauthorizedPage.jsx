import { Link } from "react-router-dom";

export const UnauthorizedPage = () => (
  <div className="flex min-h-screen items-center justify-center px-4">
    <div className="panel max-w-xl p-10 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[rgb(var(--primary))]">Unauthorized</p>
      <h1 className="mt-4 text-4xl font-extrabold">You do not have access to this area.</h1>
      <p className="mt-3 text-sm text-[rgb(var(--text-soft))]">
        Your current role does not permit access to the requested resource.
      </p>
      <Link to="/dashboard" className="btn-primary mt-6">
        Return to Dashboard
      </Link>
    </div>
  </div>
);
