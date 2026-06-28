import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const MiniTrendLine = ({ colorClass = "text-success", trendPath = "M0 20 Q15 15, 30 22 T60 10 T90 5 T100 8" }) => (
  <svg className={`h-5 w-16 opacity-90 hidden sm:block ${colorClass}`} viewBox="0 0 100 30" fill="none">
    <motion.path
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 1.2, ease: "easeInOut" }}
      d={trendPath}
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

const SystemHealth = () => {
  const services = [
    {
      name: "API Service",
      uptime: "99.9%",
      status: "Healthy",
      colorClass: "text-success",
      trendPath: "M0 20 Q15 12, 30 18 T60 8 T90 5 T100 8"
    },
    {
      name: "Database",
      uptime: "100%",
      status: "Healthy",
      colorClass: "text-success",
      trendPath: "M0 10 Q15 10, 30 10 T60 10 T90 10 T100 10" // Flat stable line
    },
    {
      name: "Redis Queue",
      uptime: "99.7%",
      status: "Healthy",
      colorClass: "text-success",
      trendPath: "M0 15 Q15 18, 30 12 T60 15 T90 10 T100 12"
    },
    {
      name: "Storage",
      uptime: "97.2%",
      status: "Warning",
      colorClass: "text-warning",
      trendPath: "M0 8 Q15 12, 30 15 T60 25 T90 28 T100 24" // Degraded descending line
    },
    {
      name: "WebSocket",
      uptime: "99.9%",
      status: "Healthy",
      colorClass: "text-success",
      trendPath: "M0 18 Q15 12, 30 15 T60 8 T90 10 T100 8"
    }
  ];

  return (
    <div className="glass-panel rounded-2xl p-6 shadow-2xl relative overflow-hidden flex flex-col h-full select-none">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-display font-semibold text-text-primary">System Health</h3>
          <p className="text-text-secondary text-[11px] mt-0.5">Live service performance status</p>
        </div>
        <Link to="/services">
          <button className="text-[11px] px-3 py-1.5 font-bold bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 hover:border-primary/30 rounded-xl transition-all duration-200 cursor-pointer shadow-[0_0_12px_rgba(37,99,255,0.05)]">
            View All
          </button>
        </Link>
      </div>

      <div className="space-y-3 flex-1">
        {services.map((service, index) => (
          <motion.div
            key={service.name}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: index * 0.08 }}
            className="flex items-center justify-between p-3.5 bg-secondary-bg/50 dark:bg-surface/30 hover:bg-secondary-bg/80 dark:hover:bg-surface/50 border border-border-custom hover:border-primary/10 rounded-xl transition-all duration-300 gap-4"
          >
            <div className="flex items-center gap-3">
              {/* Status Indicator pulse dot */}
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  service.status === "Healthy" ? "bg-success" : "bg-warning"
                }`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${
                  service.status === "Healthy" ? "bg-success" : "bg-warning"
                }`} />
              </span>
              
              <span className="text-xs font-bold text-text-primary">
                {service.name}
              </span>
            </div>

            <div className="flex items-center gap-6">
              {/* Customizable Trend Line */}
              <MiniTrendLine colorClass={service.colorClass} trendPath={service.trendPath} />

              {/* Uptime percentage */}
              <div className="text-right">
                <span className="text-xs font-display font-extrabold text-text-primary">
                  {service.uptime}
                </span>
                <span className="text-[9px] text-text-secondary block font-semibold uppercase tracking-wider">
                  Uptime
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default SystemHealth;
