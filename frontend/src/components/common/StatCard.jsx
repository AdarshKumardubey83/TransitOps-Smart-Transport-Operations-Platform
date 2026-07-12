import { motion } from "framer-motion";

export const StatCard = ({ label, value, icon: Icon, hint }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="panel p-5"
  >
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm text-[rgb(var(--text-soft))]">{label}</p>
        <h3 className="mt-3 text-3xl font-extrabold">{value}</h3>
        {hint ? <p className="mt-2 text-xs text-[rgb(var(--text-soft))]">{hint}</p> : null}
      </div>
      {Icon ? (
        <div className="rounded-2xl bg-[rgba(94,96,206,0.12)] p-3 text-xl text-[rgb(var(--primary))]">
          <Icon />
        </div>
      ) : null}
    </div>
  </motion.div>
);
