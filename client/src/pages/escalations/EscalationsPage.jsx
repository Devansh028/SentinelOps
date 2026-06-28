import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { CornerRightDown, Plus, RefreshCw, Clock, ArrowRight, User, AlertTriangle } from "lucide-react";

const EscalationsPage = () => {
  const [policies, setPolicies] = useState([]);
  const [history, setHistory] = useState([]);
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("policies");

  // Form states
  const [name, setName] = useState("");
  const [team, setTeam] = useState("");
  const [levels, setLevels] = useState([{ level: 1, users: [""], timeoutMinutes: 15 }]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [msg, setMsg] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [policiesRes, historyRes, teamsRes, usersRes] = await Promise.all([
        api.get("/escalation-policies"),
        api.get("/escalations/history"),
        api.get("/teams"),
        api.get("/users")
      ]);
      setPolicies(policiesRes.data?.data?.policies || []);
      setHistory(historyRes.data?.data?.history || []);
      setTeams(teamsRes.data?.data?.teams || []);
      // Extract users array since it comes in {users, pagination} format
      setUsers(usersRes.data?.data?.users || []);
    } catch (err) {
      console.error("Error loading escalation details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddLevel = () => {
    setLevels([...levels, { level: levels.length + 1, users: [""], timeoutMinutes: 15 }]);
  };

  const handleRemoveLevel = (index) => {
    const updated = levels.filter((_, idx) => idx !== index).map((lvl, idx) => ({ ...lvl, level: idx + 1 }));
    setLevels(updated);
  };

  const handleLevelUserChange = (lvlIdx, userIdx, value) => {
    const updated = [...levels];
    updated[lvlIdx].users[userIdx] = value;
    setLevels(updated);
  };

  const handleLevelTimeoutChange = (lvlIdx, value) => {
    const updated = [...levels];
    updated[lvlIdx].timeoutMinutes = parseInt(value) || 15;
    setLevels(updated);
  };

  const handleCreatePolicy = async (e) => {
    e.preventDefault();
    if (!name || !team) return;

    // Filter out levels without valid users
    const cleanedLevels = levels.map((lvl) => ({
      level: lvl.level,
      users: lvl.users.filter((u) => u !== ""),
      timeoutMinutes: lvl.timeoutMinutes
    })).filter((lvl) => lvl.users.length > 0);

    if (cleanedLevels.length === 0) {
      setMsg({ type: "error", text: "At least one escalation level with a target user is required." });
      return;
    }

    try {
      await api.post("/escalation-policies", {
        name,
        team,
        levels: cleanedLevels
      });
      setName("");
      setTeam("");
      setLevels([{ level: 1, users: [""], timeoutMinutes: 15 }]);
      setShowCreateModal(false);
      setMsg({ type: "success", text: "Escalation Policy created successfully!" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to create policy" });
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            Escalation Policies
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Configure multi-tier backup alert levels and monitor operational dispatch triggers
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="p-2.5 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary rounded-xl border border-white/5 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-all duration-300 shadow-[0_0_15px_rgba(37,99,255,0.2)] hover:shadow-[0_0_20px_rgba(37,99,255,0.3)] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Policy
          </button>
        </div>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl text-xs font-semibold border ${msg.type === "success" ? "bg-success/10 border-success/20 text-success" : "bg-danger/10 border-danger/20 text-danger"}`}>
          {msg.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/5 pb-px">
        <button
          onClick={() => setActiveTab("policies")}
          className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${activeTab === "policies" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-primary"}`}
        >
          Active Policies ({policies.length})
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${activeTab === "history" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-primary"}`}
        >
          Trigger History ({history.length})
        </button>
      </div>

      {activeTab === "policies" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {policies.length > 0 ? (
            policies.map((policy) => (
              <div key={policy._id} className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-display font-extrabold text-text-primary">{policy.name}</h3>
                    <span className="text-[9px] bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded font-bold uppercase">
                      {policy.team?.name || "Global"}
                    </span>
                  </div>
                  <p className="text-[10px] text-text-secondary/50 font-bold uppercase tracking-wider pt-2 border-t border-white/5">
                    Escalation Chain
                  </p>
                  <div className="space-y-3">
                    {policy.levels.map((lvl, index) => (
                      <div key={lvl._id || index} className="flex items-center gap-3 text-xs">
                        <div className="w-5 h-5 bg-white/5 border border-white/5 rounded-full flex items-center justify-center font-bold text-[10px] text-text-primary">
                          {lvl.level}
                        </div>
                        <div className="flex-1 text-text-secondary font-medium">
                          {lvl.users.map((u) => u.name || u).join(", ")}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-text-secondary/50 font-mono">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{lvl.timeoutMinutes}m</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-text-secondary/60">
              <CornerRightDown className="h-8 w-8 mx-auto text-text-secondary/35 mb-2 animate-bounce" />
              No Escalation Policies configured. Click "Create Policy" to define alert response workflows.
            </div>
          )}
        </div>
      )}

      {activeTab === "history" && (
        <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl">
          <div className="relative border-l border-white/5 ml-4 space-y-6 py-2">
            {history.length > 0 ? (
              history.map((log) => (
                <div key={log._id} className="relative pl-6">
                  {/* Dot */}
                  <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-warning border border-background shadow-[0_0_8px_#F59E0B]" />
                  <div className="space-y-1">
                    <span className="text-[10px] text-text-secondary/50 font-mono block">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                    <span className="text-xs font-semibold text-text-primary block flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-warning" />
                      Incident {log.incident ? `#INC-${log.incident.substring(log.incident.length - 6).toUpperCase()}` : "Manual Trigger"} Escalated to Level {log.level}
                    </span>
                    <span className="text-[11px] text-text-secondary block">
                      Notifying: <strong className="text-text-primary">{log.notifiedUsers?.map((u) => u.name || u).join(", ") || "On-Call Engineers"}</strong>
                    </span>
                    {log.actionTaken && (
                      <span className="text-[10px] text-primary block italic font-medium">
                        Action: {log.actionTaken}
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <span className="text-xs text-text-secondary/60 block text-center py-6">
                No escalation events logged.
              </span>
            )}
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="w-full max-w-lg glass-panel border border-white/10 rounded-2xl shadow-2xl p-6 relative text-left">
            <h3 className="text-lg font-display font-extrabold text-text-primary tracking-tight mb-4">
              Create Escalation Policy
            </h3>
            <form onSubmit={handleCreatePolicy} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Policy Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Critical DB Policy"
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Escalate to Team
                </label>
                <select
                  required
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                >
                  <option value="">Select Team...</option>
                  {teams.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Levels Builder */}
              <div className="space-y-3">
                <span className="block text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                  Escalation Levels Chain
                </span>
                <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                  {levels.map((lvl, lvlIdx) => (
                    <div key={lvlIdx} className="p-3 bg-white/[0.02] border border-white/5 rounded-xl space-y-2 relative">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-primary uppercase">Level {lvl.level}</span>
                        {levels.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLevel(lvlIdx)}
                            className="text-[10px] text-danger hover:underline cursor-pointer bg-transparent border-none"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {/* Notify User selection */}
                        <div className="col-span-2 select-none">
                          <select
                            required
                            value={lvl.users[0] || ""}
                            onChange={(e) => handleLevelUserChange(lvlIdx, 0, e.target.value)}
                            className="w-full h-8 px-2 bg-surface text-text-primary border border-white/5 rounded-lg text-[11px] focus:outline-none"
                          >
                            <option value="">Select Engineer...</option>
                            {users.map((u) => (
                              <option key={u._id} value={u._id}>
                                {u.name} ({u.role})
                              </option>
                            ))}
                          </select>
                        </div>
                        {/* Timeout min */}
                        <div>
                          <input
                            type="number"
                            required
                            min="1"
                            value={lvl.timeoutMinutes}
                            onChange={(e) => handleLevelTimeoutChange(lvlIdx, e.target.value)}
                            placeholder="Mins"
                            className="w-full h-8 px-2 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-[11px] text-text-primary focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleAddLevel}
                  className="text-xs text-primary hover:underline font-bold flex items-center gap-1 cursor-pointer bg-transparent border-none"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Level
                </button>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setName("");
                    setTeam("");
                    setLevels([{ level: 1, users: [""], timeoutMinutes: 15 }]);
                    setShowCreateModal(false);
                  }}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary text-xs font-bold rounded-xl border border-white/5 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EscalationsPage;
