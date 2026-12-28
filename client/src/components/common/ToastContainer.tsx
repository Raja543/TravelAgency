import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useToastStore } from "../../store/toastStore";

export default function ToastContainer() {
  const { toasts, remove } = useToastStore();

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] flex flex-col gap-2 w-full max-w-sm px-4 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => {
          const styles =
            t.type === "error"
              ? "bg-rose-600 text-white"
              : t.type === "info"
              ? "bg-[#151d3f] text-white"
              : "bg-[#151d3f] text-white border border-[#30cf77]/40";
          const Icon =
            t.type === "error"
              ? AlertCircle
              : t.type === "info"
              ? Info
              : CheckCircle2;
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl text-sm font-medium ${styles}`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  t.type === "success" ? "text-[#47da93]" : ""
                }`}
              />
              <span className="flex-1">{t.message}</span>
              <button
                onClick={() => remove(t.id)}
                className="opacity-70 hover:opacity-100"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
