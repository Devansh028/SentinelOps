import React from "react";

const StatusBadge = ({ status, className = "" }) => {
  const styles = {
    Triggered: "bg-danger/10 text-danger border-danger/25 shadow-[0_0_10px_rgba(239,68,68,0.15)]",
    Acknowledged: "bg-warning/10 text-warning border-warning/25 shadow-[0_0_10px_rgba(245,158,11,0.15)]",
    Investigating: "bg-purple-500/10 text-purple-400 border-purple-500/25 shadow-[0_0_10px_rgba(168,85,247,0.15)]",
    Resolved: "bg-success/10 text-success border-success/25 shadow-[0_0_10px_rgba(34,197,94,0.15)]",
    Closed: "bg-white/5 text-text-secondary border-white/10 shadow-none"
  };

  const styleClass = styles[status] || styles.Closed;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${styleClass} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
        status === "Triggered" ? "bg-danger animate-ping" :
        status === "Acknowledged" ? "bg-warning" :
        status === "Investigating" ? "bg-purple-400 animate-pulse" :
        status === "Resolved" ? "bg-success" :
        "bg-text-secondary"
      }`} />
      {status}
    </span>
  );
};

export default StatusBadge;
