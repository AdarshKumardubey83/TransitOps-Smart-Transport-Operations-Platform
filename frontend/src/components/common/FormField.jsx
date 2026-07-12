export const FormField = ({ label, error, children }) => (
  <div>
    <label className="label">{label}</label>
    {children}
    {error ? <p className="mt-2 text-sm text-[rgb(var(--danger))]">{error}</p> : null}
  </div>
);
