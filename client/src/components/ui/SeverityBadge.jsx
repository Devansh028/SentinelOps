import React from "react";

const SeverityBadge = ({ severity, className = "" }) => {
  const styles = {
    P1: "bg-danger/10 text-danger border-danger/30 shadow-[0_0_12px_rgba(239,68,68,0.25)]",
    P2: "bg-warning/10 text-warning border-warning/30 shadow-[0_0_12px_rgba(245,158,11,0.25)]",
    P3: "bg-primary/10 text-primary border-primary/30 shadow-[0_0_12px_rgba(37,99,255,0.25)]",
    P4: "bg-text-secondary/15 text-text-secondary border-white/10 shadow-none"
  };

  const styleClass = styles[severity] || styles.P4;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold font-display tracking-wider border uppercase ${styleClass} ${className}`}
    >
      <span className={`w-1 h-1 rounded-full mr-1.5 ${
        severity === "P1" ? "bg-danger animate-pulse" :
        severity === "P2" ? "bg-warning" :
        severity === "P3" ? "bg-primary" :
        "bg-text-secondary"
      }`} />
      {severity}
    </span>
  );
};

export default SeverityBadge;
