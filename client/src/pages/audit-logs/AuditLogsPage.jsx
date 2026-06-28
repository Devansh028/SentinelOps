import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { RefreshCw, Clipboard, ShieldAlert, ArrowRight, User, Settings, Info, Clock } from "lucide-react";

const AuditLogsPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState("");
  const [msg, setMsg] = useState(null);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedTeam) params.teamId = selectedTeam;
      
      const [historyRes, teamsRes] = await Promise.all([
        api.get("/escalations/history", { params }),
        api.get("/teams")
      ]);
      setHistory(historyRes.data?.data?.history || []);
      setTeams(teamsRes.data?.data?.teams || []);
    } catch (err) {
      console.error("Error loading audit logs:", err);
      setMsg({ type: "error", text: "Failed to query system logs. Ensure access role permissions." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [selectedTeam]);

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            System Audit Logs & History
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Immutable tracking feed of incident escalations, SRE rotations, reassignments, and state transitions
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
            className="h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
          >
            <option value="">All Teams</option>
            {teams.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </select>

          <button
            onClick={loadLogs}
            className="p-2.5 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary rounded-xl border border-white/5 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl text-xs font-semibold border ${msg.type === "success" ? "bg-success/10 border-success/20 text-success" : "bg-danger/10 border-danger/20 text-danger"}`}>
          {msg.text}
        </div>
      )}

      {/* Audit Feed List */}
      <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-6">
        <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
          Operational Event Feed
        </h3>

        {loading ? (
          <div className="text-center py-10 text-text-secondary">Loading audit trail...</div>
        ) : history.length > 0 ? (
          <div className="relative border-l border-white/5 ml-3 pl-6 space-y-6">
            {history.map((log) => (
              <div key={log._id} className="relative group">
                {/* Timeline node icon */}
                <div className="absolute -left-[31px] top-0.5 p-1 bg-background border border-white/10 rounded-full text-primary group-hover:border-primary/45 transition-colors">
                  <ShieldAlert className="h-3 w-3" />
                </div>

                <div className="space-y-1">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1">
                    <span className="text-xs font-bold text-text-primary">
                      {log.incident?.title || "SLA Escalation Action"}
                    </span>
                    <span className="text-[10px] text-text-secondary/50 font-mono">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs text-text-secondary leading-relaxed">
                    {log.reason || "System automatic level escalation timeout."}
                  </p>

                  <div className="flex flex-wrap gap-3 items-center pt-2 text-[10px] font-mono text-text-secondary/70">
                    <span className="bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded font-bold uppercase">
                      Level {log.level}
                    </span>

                    {log.escalatedFrom && (
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3 text-text-secondary/50" />
                        <span>From: {log.escalatedFrom.name}</span>
                      </div>
                    )}

                    {log.escalatedTo && (
                      <div className="flex items-center gap-1">
                        <ArrowRight className="h-3.5 w-3.5 text-text-secondary/40" />
                        <User className="h-3 w-3 text-primary" />
                        <span className="text-text-primary font-semibold">To: {log.escalatedTo.name}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-text-secondary/60">
            <Clipboard className="h-10 w-10 mx-auto text-text-secondary/30 mb-2" />
            <span>No escalation history logs found. Verify active incident rules.</span>
          </div>
        )}
      </div>

      {/* Info footer */}
      <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-xl bg-gradient-to-b from-white/[0.01] to-transparent flex gap-3 items-start">
        <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-text-primary uppercase">Immutable Compliance Trail</h4>
          <p className="text-xs text-text-secondary leading-relaxed mt-1">
            SentinelOps automatically records all actions taken on triggered incidents, including reassignments, manual reviews, status changes, and escalation timeouts. These logs serve as regulatory proof for system uptime requirements.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuditLogsPage;
