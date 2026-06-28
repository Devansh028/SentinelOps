import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertCircle, Clock } from "lucide-react";

const RecentIncidents = ({ incidents }) => {
  // Mock fallback data matching the exact reference requirements
  const defaultIncidents = [
    {
      id: "INC-101",
      title: "Payment Gateway Timeout",
      severity: "P1",
      service: "Payments Service",
      time: "2m ago",
      status: "Active"
    },
    {
      id: "INC-102",
      title: "Database Connection Failure",
      severity: "P1",
      service: "Database Cluster",
      time: "15m ago",
      status: "Investigating"
    },
    {
      id: "INC-103",
      title: "API Latency High",
      severity: "P2",
      service: "API Gateway",
      time: "42m ago",
      status: "Acknowledged"
    },
    {
      id: "INC-104",
      title: "Cache Service Warning",
      severity: "P3",
      service: "Redis Cluster",
      time: "1h ago",
      status: "Resolved"
    }
  ];

  const items = incidents && incidents.length > 0
    ? incidents.map(inc => {
        const relativeTime = (dateStr) => {
          const diffMs = new Date() - new Date(dateStr);
          const diffMin = Math.floor(diffMs / 1000 / 60);
          if (diffMin < 60) return `${diffMin}m ago`;
          const diffHr = Math.floor(diffMin / 60);
          if (diffHr < 24) return `${diffHr}h ago`;
          return `${Math.floor(diffHr / 24)}d ago`;
        };
        return {
          id: `INC-${inc._id.substring(18)}`,
          title: inc.title,
          severity: inc.severity,
          service: inc.team?.name || "Infrastructure",
          time: relativeTime(inc.createdAt),
          status: inc.status === "Triggered" ? "Active" : inc.status
        };
      })
    : defaultIncidents;

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden flex flex-col h-full select-none">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-display font-semibold text-text-primary">Recent Incidents</h3>
          <p className="text-text-secondary text-[11px] mt-0.5">Active anomalies and outages</p>
        </div>
        <Link to="/incidents">
          <button className="text-[11px] px-3 py-1.5 font-bold bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 hover:border-primary/30 rounded-xl transition-all duration-200 cursor-pointer shadow-[0_0_12px_rgba(37,99,255,0.05)]">
            View All
          </button>
        </Link>
      </div>

      <div className="space-y-3 flex-1">
        {items.map((inc, index) => (
          <motion.div
            key={inc.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: index * 0.08 }}
            className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-secondary-bg/50 dark:bg-surface/30 hover:bg-secondary-bg/80 dark:hover:bg-surface/50 border border-border-custom hover:border-primary/10 rounded-xl transition-all duration-300 gap-3"
          >
            <div className="flex items-start gap-3">
              {/* Severity Badge */}
              <div className={`mt-0.5 px-2 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border flex-shrink-0 ${
                inc.severity === "P1" ? "bg-danger/10 text-danger border-danger/25 shadow-[0_0_10px_rgba(239,68,68,0.1)]" :
                inc.severity === "P2" ? "bg-warning/10 text-warning border-warning/25 shadow-[0_0_10px_rgba(245,158,11,0.1)]" :
                "bg-success/10 text-success border-success/25"
              }`}>
                {inc.severity}
              </div>
              
              <div>
                <Link to={`/incidents`} className="text-xs font-bold text-text-primary hover:text-primary transition-colors">
                  {inc.title}
                </Link>
                <div className="flex items-center gap-2 text-[10px] text-text-secondary mt-1">
                  <span className="font-mono text-[9px] text-text-secondary/60">{inc.id}</span>
                  <span>•</span>
                  <span>{inc.service}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4">
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${
                  inc.status === "Active" || inc.status === "Triggered" ? "bg-danger animate-pulse shadow-[0_0_8px_#EF4444]" :
                  inc.status === "Resolved" || inc.status === "Closed" ? "bg-success shadow-[0_0_8px_#22C55E]" :
                  "bg-warning shadow-[0_0_8px_#F59E0B]"
                }`} />
                <span className="text-[11px] font-semibold text-text-secondary">{inc.status}</span>
              </div>
              
              <div className="flex items-center gap-1 text-[10px] text-text-secondary/60">
                <Clock className="h-3 w-3" />
                <span>{inc.time}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default RecentIncidents;
