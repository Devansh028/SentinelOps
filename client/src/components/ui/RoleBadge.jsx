import React from "react";

const RoleBadge = ({ role, className = "" }) => {
  const styles = {
    Admin: "bg-red-500/10 text-red-400 border-red-500/25 shadow-[0_0_10px_rgba(239,68,68,0.15)]",
    Manager: "bg-purple-500/10 text-purple-400 border-purple-500/25 shadow-[0_0_10px_rgba(168,85,247,0.15)]",
    OnCallEngineer: "bg-warning/10 text-warning border-warning/25 shadow-[0_0_10px_rgba(245,158,11,0.15)]",
    Developer: "bg-primary/10 text-primary border-primary/25 shadow-[0_0_10px_rgba(37,99,255,0.15)]",
    Viewer: "bg-white/5 text-text-secondary border-white/10"
  };

  const styleClass = styles[role] || styles.Viewer;
  
  // Human readable label mapping
  const labels = {
    Admin: "Admin",
    Manager: "Manager",
    OnCallEngineer: "On-Call Engineer",
    Developer: "Developer",
    Viewer: "Viewer"
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border uppercase tracking-wider text-[10px] ${styleClass} ${className}`}
    >
      {labels[role] || role}
    </span>
  );
};

export default RoleBadge;
