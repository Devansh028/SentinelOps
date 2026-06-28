import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Award, Plus, RefreshCw, AlertTriangle, ShieldCheck, Clock, Trash2 } from "lucide-react";
import SeverityBadge from "../../components/ui/SeverityBadge";

const SLOsPage = () => {
  const [policies, setPolicies] = useState([]);
  const [trackings, setTrackings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  // Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState("");
  const [severity, setSeverity] = useState("P1");
  const [responseTimeMinutes, setResponseTimeMinutes] = useState(15);
  const [resolutionTimeMinutes, setResolutionTimeMinutes] = useState(60);

  const loadData = async () => {
    setLoading(true);
    try {
      const [policiesRes, trackingsRes] = await Promise.all([
        api.get("/slas"),
        api.get("/slas/tracking")
      ]);
      setPolicies(policiesRes.data?.data?.policies || []);
      setTrackings(trackingsRes.data?.data?.trackings || []);
    } catch (err) {
      console.error("Error fetching SLA/SLO details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreatePolicy = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      await api.post("/slas", {
        name,
        severity,
        responseTimeMinutes: Number(responseTimeMinutes),
        resolutionTimeMinutes: Number(resolutionTimeMinutes),
        isActive: true
      });
      setName("");
      setResponseTimeMinutes(15);
      setResolutionTimeMinutes(60);
      setShowAddModal(false);
      setMsg({ type: "success", text: "SLA Policy successfully registered!" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to create SLA policy" });
    }
  };

  const handleDeletePolicy = async (id) => {
    if (!window.confirm("Are you sure you want to deactivate this SLA policy?")) return;
    try {
      await api.delete(`/slas/${id}`);
      setMsg({ type: "success", text: "SLA Policy deactivated" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: "Failed to deactivate policy" });
    }
  };

  const getComplianceStatus = (item) => {
    if (item.responseBreached || item.resolutionBreached) {
      return { label: "Breached", class: "bg-danger/10 border-danger/20 text-danger", icon: AlertTriangle };
    }
    return { label: "Compliant", class: "bg-success/10 border-success/20 text-success", icon: ShieldCheck };
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            SLA Policies & SLO Targets
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Specify recovery deadlines, inspect breach histories, and track real-time SLO error budgets compliance
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_12px_rgba(37,99,255,0.25)]"
          >
            <Plus className="h-4 w-4" />
            <span>Create Policy</span>
          </button>
          <button
            onClick={loadData}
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

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Active SLA Policies */}
        <div className="lg:col-span-1 glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
            Target SLA Policies
          </h3>
          <div className="space-y-3">
            {loading ? (
              <span className="text-xs text-text-secondary">Loading policies...</span>
            ) : policies.length > 0 ? (
              policies.map((pol) => (
                <div key={pol._id} className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-3 hover:border-white/10 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-text-primary block">{pol.name}</span>
                      <span className={`text-[9px] font-bold mt-1 inline-block uppercase px-2 py-0.5 rounded-full ${pol.isActive ? "bg-success/10 text-success" : "bg-white/5 text-text-secondary"}`}>
                        {pol.isActive ? "Active Policy" : "Inactive"}
                      </span>
                    </div>
                    {pol.isActive && (
                      <button
                        onClick={() => handleDeletePolicy(pol._id)}
                        className="p-1.5 bg-danger/10 hover:bg-danger/25 text-danger border border-danger/15 rounded-lg cursor-pointer transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-2 text-[10px] text-text-secondary">
                    <div>
                      <span className="block font-semibold">Response Limit</span>
                      <span className="text-xs font-bold text-text-primary font-mono">{pol.responseTimeMinutes} mins</span>
                    </div>
                    <div>
                      <span className="block font-semibold">Resolution Limit</span>
                      <span className="text-xs font-bold text-text-primary font-mono">{pol.resolutionTimeMinutes} mins</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-text-secondary/60 text-xs">
                No active SLA policies configured. Create one to enable auto tracking.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Dynamic Incident SLA Tracking Log */}
        <div className="lg:col-span-2 glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
            Incident Tracking Log
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-[10px] font-bold text-text-secondary/50 uppercase tracking-widest">
                  <th className="pb-3">Incident</th>
                  <th className="pb-3">Severity</th>
                  <th className="pb-3">SLA Status</th>
                  <th className="pb-3 text-right">Deadlines</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="text-center py-6 text-text-secondary">Loading records...</td>
                  </tr>
                ) : trackings.length > 0 ? (
                  trackings.map((item) => {
                    const status = getComplianceStatus(item);
                    const StatusIcon = status.icon;
                    return (
                      <tr key={item._id} className="border-b border-white/5 text-xs hover:bg-white/[0.01] transition-all">
                        <td className="py-4">
                          <span className="font-bold text-text-primary block truncate max-w-[180px]">
                            {item.incident?.title || "Internal Trigger"}
                          </span>
                          <span className="text-[10px] text-text-secondary/60 block mt-0.5 font-mono">
                            ID: {item.incident?._id ? `#INC-${item.incident._id.substring(item.incident._id.length - 4).toUpperCase()}` : "Global"}
                          </span>
                        </td>
                        <td className="py-4">
                          <SeverityBadge severity={item.incident?.severity || "P2"} />
                        </td>
                        <td className="py-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase border ${status.class}`}>
                            <StatusIcon className="h-3 w-3" />
                            {status.label}
                          </span>
                        </td>
                        <td className="py-4 text-right space-y-1 font-mono text-[10px] text-text-secondary">
                          <div className="flex justify-end gap-1.5">
                            <span>Resp:</span>
                            <span className={item.responseBreached ? "text-danger font-bold" : "text-text-primary"}>
                              {new Date(item.responseDueAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          <div className="flex justify-end gap-1.5">
                            <span>Reso:</span>
                            <span className={item.resolutionBreached ? "text-danger font-bold" : "text-text-primary"}>
                              {new Date(item.resolutionDueAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center py-8 text-text-secondary/60">
                      <Clock className="h-8 w-8 mx-auto text-text-secondary/35 mb-2" />
                      No incidents mapped to SLA objectives yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Policy Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel border border-white/5 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl relative">
            <h3 className="text-lg font-display font-extrabold text-text-primary border-b border-white/5 pb-2">
              Create SLA Target Policy
            </h3>
            
            <form onSubmit={handleCreatePolicy} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Policy Identifier Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Critical SLA Target"
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Severity
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                  >
                    <option value="P1">P1</option>
                    <option value="P2">P2</option>
                    <option value="P3">P3</option>
                    <option value="P4">P4</option>
                  </select>
                </div>

                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Response Min
                  </label>
                  <input
                    type="number"
                    required
                    value={responseTimeMinutes}
                    onChange={(e) => setResponseTimeMinutes(e.target.value)}
                    className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                  />
                </div>

                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Resolution Min
                  </label>
                  <input
                    type="number"
                    required
                    value={resolutionTimeMinutes}
                    onChange={(e) => setResolutionTimeMinutes(e.target.value)}
                    className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 border-t border-white/5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/5 text-text-secondary rounded-lg text-xs font-bold transition-all cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-[0_0_12px_rgba(37,99,255,0.25)]"
                >
                  Save Policy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SLOsPage;
