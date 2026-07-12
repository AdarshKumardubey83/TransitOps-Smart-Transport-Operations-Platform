import { Link } from "react-router-dom";

export const NotFoundPage = () => (
  <div className="flex min-h-screen items-center justify-center px-4">
    <div className="panel max-w-xl p-10 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[rgb(var(--primary))]">404</p>
      <h1 className="mt-4 text-4xl font-extrabold">Page not found.</h1>
      <p className="mt-3 text-sm text-[rgb(var(--text-soft))]">
        The page you requested does not exist or has moved.
      </p>
      <Link to="/dashboard" className="btn-primary mt-6">
        Go to Dashboard
      </Link>
    </div>
  </div>
);
