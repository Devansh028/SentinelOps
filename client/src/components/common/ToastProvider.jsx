import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle, AlertTriangle, AlertCircle, Info, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info", duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      removeToast(id);
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toastHelpers = {
    success: (msg, dur) => addToast(msg, "success", dur),
    error: (msg, dur) => addToast(msg, "error", dur),
    warn: (msg, dur) => addToast(msg, "warning", dur),
    info: (msg, dur) => addToast(msg, "info", dur),
    show: addToast,
    remove: removeToast
  };

  const getToastIcon = (type) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-4.5 w-4.5 text-emerald-400" />;
      case "error":
        return <AlertCircle className="h-4.5 w-4.5 text-red-400" />;
      case "warning":
        return <AlertTriangle className="h-4.5 w-4.5 text-amber-400" />;
      default:
        return <Info className="h-4.5 w-4.5 text-blue-400" />;
    }
  };

  const getToastColors = (type) => {
    switch (type) {
      case "success":
        return "bg-emerald-500/10 border-emerald-500/20 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.1)]";
      case "error":
        return "bg-red-500/10 border-red-500/20 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.1)]";
      case "warning":
        return "bg-amber-500/10 border-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.1)]";
      default:
        return "bg-primary/10 border-primary/20 text-blue-300 shadow-[0_0_15px_rgba(37,99,255,0.1)]";
    }
  };

  return (
    <ToastContext.Provider value={toastHelpers}>
      {children}
      
      {/* Toast container overlay */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none select-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className={`p-4 rounded-xl border flex items-start justify-between gap-3 pointer-events-auto backdrop-blur-md ${getToastColors(
                toast.type
              )}`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="mt-0.5 flex-shrink-0">
                  {getToastIcon(toast.type)}
                </div>
                <p className="text-xs font-semibold leading-relaxed break-words text-left">
                  {toast.message}
                </p>
              </div>
              
              <button
                onClick={() => removeToast(toast.id)}
                className="text-text-secondary/60 hover:text-text-primary p-0.5 hover:bg-white/5 rounded-md transition-colors cursor-pointer flex-shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
