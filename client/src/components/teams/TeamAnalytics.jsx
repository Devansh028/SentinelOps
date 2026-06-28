import React from "react";
import { Activity, ShieldAlert, CheckCircle, Clock, Zap } from "lucide-react";

const TeamAnalytics = ({ stats, incidents = [] }) => {
  const displayStats = stats || {
    incidentsHandled: 0,
    avgResolutionTime: 0,
    avgAcknowledgementTime: 0,
    escalationsReceived: 0
  };

  const openCount = incidents.filter((inc) =>
    ["Triggered", "Acknowledged", "Investigating"].includes(inc.status)
  ).length;

  const resolvedCount = incidents.filter((inc) =>
    ["Resolved", "Closed"].includes(inc.status)
  ).length;

  const formatDuration = (seconds) => {
    if (!seconds) return "0 mins";
    const mins = Math.round(seconds / 60);
    if (mins < 60) return `${mins} mins`;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m`;
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-display font-semibold text-text-primary">Team Analytics</h3>
        <p className="text-text-secondary text-xs">Performance statistics and SLA resolution compliance metrics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Incidents Handled */}
        <div className="glass-panel border border-white/5 rounded-2xl p-5 hover:border-primary/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">Incidents Handled</span>
            <Activity className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-display font-extrabold text-text-primary">
              {displayStats.incidentsHandled}
            </span>
          </div>
        </div>

        {/* Open Incidents */}
        <div className="glass-panel border border-white/5 rounded-2xl p-5 hover:border-danger/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">Active Incidents</span>
            <ShieldAlert className="h-4 w-4 text-danger" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-display font-extrabold text-text-primary">
              {openCount}
            </span>
          </div>
        </div>

        {/* Resolved */}
        <div className="glass-panel border border-white/5 rounded-2xl p-5 hover:border-success/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">Resolved Cases</span>
            <CheckCircle className="h-4 w-4 text-success" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-display font-extrabold text-text-primary">
              {resolvedCount}
            </span>
          </div>
        </div>

        {/* Avg MTTR */}
        <div className="glass-panel border border-white/5 rounded-2xl p-5 hover:border-warning/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">Average MTTR</span>
            <Clock className="h-4 w-4 text-warning" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-display font-extrabold text-text-primary">
              {formatDuration(displayStats.avgResolutionTime)}
            </span>
          </div>
        </div>

        {/* Escalations Received */}
        <div className="glass-panel border border-white/5 rounded-2xl p-5 hover:border-purple-500/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">Escalations</span>
            <Zap className="h-4 w-4 text-purple-400" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-display font-extrabold text-text-primary">
              {displayStats.escalationsReceived}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamAnalytics;
