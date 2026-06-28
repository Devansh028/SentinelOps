import React from "react";
import { Clock, User, ShieldAlert, GitCommit } from "lucide-react";

const IncidentTimeline = ({ timeline = [] }) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  };

  const getActionColor = (action) => {
    const act = action.toLowerCase();
    if (act.includes("created") || act.includes("trigger")) return "text-danger border-danger/30 bg-danger/10";
    if (act.includes("acknowledge")) return "text-warning border-warning/30 bg-warning/10";
    if (act.includes("investigat")) return "text-purple-400 border-purple-500/30 bg-purple-500/10";
    if (act.includes("resolve")) return "text-success border-success/30 bg-success/10";
    if (act.includes("close")) return "text-text-secondary border-white/10 bg-white/5";
    return "text-primary border-primary/30 bg-primary/10";
  };

  if (timeline.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-6 border border-white/5 text-center">
        <Clock className="h-8 w-8 text-text-secondary/50 mx-auto mb-3" />
        <p className="text-text-secondary text-sm">No timeline events recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-6 shadow-2xl relative">
      <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-3">
        <Clock className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-display font-semibold text-text-primary">Incident Timeline</h3>
      </div>

      <div className="relative pl-6 border-l border-white/10 space-y-6 ml-3">
        {timeline.map((event, idx) => (
          <div key={event._id || idx} className="relative group text-left">
            {/* Timeline Dot Indicator */}
            <span className={`absolute -left-[31px] top-1.5 w-4 h-4 rounded-full border flex items-center justify-center transition-all duration-300 ${getActionColor(event.action)}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
            </span>

            {/* Event Body */}
            <div className="p-4 bg-surface/30 hover:bg-surface/50 border border-white/5 hover:border-primary/10 rounded-xl transition-all duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-sm font-semibold text-text-primary">
                  {event.action}
                </span>
                <span className="text-[10px] text-text-secondary font-semibold font-mono">
                  {formatDate(event.timestamp)}
                </span>
              </div>

              {/* Performed By & Changes info */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary mt-2">
                <span className="flex items-center gap-1">
                  <User className="h-3.5 w-3.5 text-text-secondary/70" />
                  {event.performedBy?.name || "System"}
                </span>

                {(event.oldValue !== undefined || event.newValue !== undefined) && (
                  <>
                    <span>•</span>
                    <span className="bg-white/5 px-2 py-0.5 rounded border border-white/5 font-mono text-[10px]">
                      {String(event.oldValue || "None")} → {String(event.newValue || "None")}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IncidentTimeline;
