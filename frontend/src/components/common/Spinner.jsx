export const Spinner = ({ className = "h-5 w-5" }) => (
  <div
    className={`${className} animate-spin rounded-full border-2 border-[rgba(94,96,206,0.18)] border-t-[rgb(var(--primary))]`}
  />
);
