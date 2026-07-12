export const Modal = ({ open, title, children, onClose, width = "max-w-3xl" }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className={`mx-auto mt-10 w-full ${width}`}>
        <div className="panel p-6">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h3 className="text-xl font-bold">{title}</h3>
            <button type="button" className="btn-secondary !px-3 !py-2" onClick={onClose}>
              Close
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};
