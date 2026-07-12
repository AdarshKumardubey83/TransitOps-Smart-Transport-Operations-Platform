export const EmptyState = ({ title, description, action }) => (
  <div className="panel flex flex-col items-center justify-center px-8 py-16 text-center">
    <div className="mb-5 rounded-full bg-[rgba(94,96,206,0.12)] p-4 text-[rgb(var(--primary))]">
      <div className="h-6 w-6 rounded-full bg-[rgb(var(--primary))]" />
    </div>
    <h3 className="text-xl font-bold">{title}</h3>
    <p className="mt-2 max-w-lg text-sm text-[rgb(var(--text-soft))]">{description}</p>
    {action ? <div className="mt-6">{action}</div> : null}
  </div>
);
