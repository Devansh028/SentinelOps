import React from "react";
import { motion } from "framer-motion";
import GlassCard from "../ui/GlassCard";
import { AlertTriangle, AlertCircle, ShieldCheck, Clock, TrendingUp, TrendingDown } from "lucide-react";

const MetricsSection = ({ data }) => {
  const activeIncidents = data?.activeIncidents ?? 24;
  const criticalAlerts = data?.criticalAlerts ?? 4;
  const uptime = data?.uptime ?? "98.7%";
  const mttr = data?.mttr ?? "28m";

  const metrics = [
    {
      id: "active-incidents",
      icon: AlertTriangle,
      label: "Active Incidents",
      value: activeIncidents,
      supporting: "+12% from yesterday",
      trend: "up",
      colorClass: "text-blue-500 dark:text-blue-400 bg-blue-500/10 shadow-[0_0_12px_rgba(37,99,255,0.05)] dark:shadow-[0_0_15px_rgba(59,130,246,0.15)]",
      textColor: "text-blue-600 dark:text-blue-400"
    },
    {
      id: "critical-alerts",
      icon: AlertCircle,
      label: "Critical Alerts",
      value: criticalAlerts,
      supporting: "Needs immediate attention",
      trend: "none",
      colorClass: "text-red-500 dark:text-red-400 bg-red-500/10 shadow-[0_0_12px_rgba(239,68,68,0.05)] dark:shadow-[0_0_15px_rgba(239,68,68,0.15)]",
      textColor: "text-red-500 dark:text-red-400"
    },
    {
      id: "system-uptime",
      icon: ShieldCheck,
      label: "System Uptime",
      value: uptime,
      supporting: "Last 30 days",
      trend: "none",
      colorClass: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 shadow-[0_0_12px_rgba(16,185,129,0.05)] dark:shadow-[0_0_15px_rgba(16,185,129,0.15)]",
      textColor: "text-emerald-600 dark:text-emerald-400"
    },
    {
      id: "mttr",
      icon: Clock,
      label: "MTTR (Avg)",
      value: mttr,
      supporting: "+18% from last 30 days",
      trend: "up",
      colorClass: "text-purple-600 dark:text-purple-400 bg-purple-500/10 shadow-[0_0_12px_rgba(168,85,247,0.05)] dark:shadow-[0_0_15px_rgba(168,85,247,0.15)]",
      textColor: "text-purple-600 dark:text-purple-400"
    }
  ];

  if (!data) {
    return (
      <div className="w-full">
        <div className="glass-panel rounded-2xl p-0 divide-y lg:divide-y-0 lg:divide-x divide-border-custom grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="p-8 flex flex-col justify-between animate-pulse">
              <div className="flex items-center justify-between mb-4">
                <div className="h-3 w-20 bg-white/10 dark:bg-white/5 rounded" />
                <div className="w-8 h-8 rounded bg-white/10 dark:bg-white/5" />
              </div>
              <div className="my-2">
                <div className="h-8 w-24 bg-white/10 dark:bg-white/5 rounded" />
              </div>
              <div className="h-3 w-32 bg-white/10 dark:bg-white/5 rounded mt-3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full"
    >
      <div className="glass-panel rounded-2xl p-0 divide-y lg:divide-y-0 lg:divide-x divide-border-custom grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 overflow-hidden">
        {metrics.map((item, index) => (
          <motion.div
            variants={itemVariants}
            key={item.id}
            className="p-8 flex flex-col justify-between hover:bg-black/[0.01] dark:hover:bg-white/[0.01] transition-colors duration-300 text-left"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                {item.label}
              </span>
              <div className={`p-2 rounded-lg ${item.colorClass}`}>
                <item.icon className="h-4.5 w-4.5" />
              </div>
            </div>

            <div className="my-2">
              <h2 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
                {item.value}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-text-secondary mt-3">
              {item.trend === "up" && <TrendingUp className="h-3.5 w-3.5 text-danger" />}
              {item.trend === "down" && <TrendingDown className="h-3.5 w-3.5 text-success" />}
              <span className={`${item.textColor && item.trend !== "none" ? "font-semibold text-text-primary" : ""}`}>
                {item.supporting}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default MetricsSection;
