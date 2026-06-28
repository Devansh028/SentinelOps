import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Bell, ShieldAlert, Plus, Power, RefreshCw, Terminal, Play } from "lucide-react";
import SeverityBadge from "../../components/ui/SeverityBadge";

const AlertsPage = () => {
  const [alerts, setAlerts] = useState([]);
  const [rules, setRules] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ruleName, setRuleName] = useState("");
  const [ruleCondition, setRuleCondition] = useState("");
  const [ruleSeverity, setRuleSeverity] = useState("P2");
  const [ruleTeam, setRuleTeam] = useState("");
  const [testPayload, setTestPayload] = useState('{\n  "status": "firing",\n  "alerts": [\n    {\n      "labels": {\n        "alertname": "HighCPUUsage",\n        "severity": "critical"\n      },\n      "annotations": {\n        "summary": "CPU usage exceeded 90% on production-api-pod"\n      }\n    }\n  ]\n}');
  const [activeTab, setActiveTab] = useState("alerts");
  const [msg, setMsg] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [alertsRes, rulesRes, teamsRes] = await Promise.all([
        api.get("/integrations/alerts"),
        api.get("/integrations/rules"),
        api.get("/teams")
      ]);
      setAlerts(alertsRes.data?.data?.alerts || []);
      setRules(rulesRes.data?.data?.rules || []);
      setTeams(teamsRes.data?.data?.teams || []);
    } catch (err) {
      console.error("Error loading alerts details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateRule = async (e) => {
    e.preventDefault();
    if (!ruleName || !ruleCondition || !ruleTeam) return;
    try {
      await api.post("/integrations/rules", {
        name: ruleName,
        condition: ruleCondition,
        severity: ruleSeverity,
        team: ruleTeam
      });
      setRuleName("");
      setRuleCondition("");
      setRuleTeam("");
      setMsg({ type: "success", text: "Alert Rule created successfully!" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to create rule" });
    }
  };

  const handleToggleRule = async (id, currentStatus) => {
    try {
      await api.put(`/integrations/rules/${id}`, { isActive: !currentStatus });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerTestAlert = async () => {
    try {
      let parsed;
      try {
        parsed = JSON.parse(testPayload);
      } catch (e) {
        setMsg({ type: "error", text: "Invalid JSON format in test payload" });
        return;
      }
      const res = await api.post("/integrations/webhooks/prometheus", parsed);
      setMsg({ type: "success", text: `Test webhook ingested: ${res.data?.message || "Success"}` });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Webhook ingestion failed" });
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            Alert & Ingest Configuration
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Configure system rules and test external monitoring system webhooks
          </p>
        </div>
        <button
          onClick={loadData}
          className="p-2.5 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-text-secondary hover:text-text-primary rounded-xl border border-border-custom cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl text-xs font-semibold border ${msg.type === "success" ? "bg-success/10 border-success/20 text-success" : "bg-danger/10 border-danger/20 text-danger"}`}>
          {msg.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4 border-b border-border-custom pb-px">
        <button
          onClick={() => setActiveTab("alerts")}
          className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${activeTab === "alerts" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-primary"}`}
        >
          Alert Inbox ({alerts.length})
        </button>
        <button
          onClick={() => setActiveTab("rules")}
          className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${activeTab === "rules" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-primary"}`}
        >
          Rule Definitions ({rules.length})
        </button>
        <button
          onClick={() => setActiveTab("sandbox")}
          className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${activeTab === "sandbox" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-primary"}`}
        >
          Webhook Testing
        </button>
      </div>

      {activeTab === "alerts" && (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-custom text-[10px] font-bold text-text-secondary/50 uppercase tracking-widest">
                  <th className="pb-3">Source ID</th>
                  <th className="pb-3">Condition</th>
                  <th className="pb-3">Severity</th>
                  <th className="pb-3">Raw Payload</th>
                  <th className="pb-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody>
                {alerts.length > 0 ? (
                  alerts.map((a) => (
                    <tr key={a._id} className="border-b border-border-custom text-xs hover:bg-black/[0.01] dark:hover:bg-white/[0.01] transition-colors">
                      <td className="py-3.5 font-mono text-text-secondary font-bold">
                        {a.source ? `#SRC-${a.source.substring(a.source.length - 4).toUpperCase()}` : "Webhook"}
                      </td>
                      <td className="py-3.5 font-semibold text-text-primary">
                        {a.details?.alertname || a.details?.summary || "CPU Load Peak"}
                      </td>
                      <td className="py-3.5">
                        <SeverityBadge severity={a.details?.severity || "P2"} />
                      </td>
                      <td className="py-3.5 font-mono text-[10px] text-text-secondary/70 truncate max-w-[200px]" title={JSON.stringify(a.details)}>
                        {JSON.stringify(a.details)}
                      </td>
                      <td className="py-3.5 text-right font-mono text-text-secondary">
                        {new Date(a.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-text-secondary/60">
                      <Bell className="h-8 w-8 mx-auto text-text-secondary/35 mb-2" />
                      No alerts triggered yet. Run webhook tests to simulate Prometheus notifications!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "rules" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Rules List */}
          <div className="lg:col-span-2 glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-border-custom pb-2">
              Active Mappings
            </h3>
            <div className="space-y-3">
              {rules.length > 0 ? (
                rules.map((rule) => (
                  <div key={rule._id} className="p-4 bg-secondary-bg/50 dark:bg-white/[0.02] border border-border-custom rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-text-primary block">{rule.name}</span>
                      <span className="text-[10px] text-text-secondary block mt-1 font-mono">
                        If payload contains: "{rule.condition}"
                      </span>
                      <div className="flex gap-2 mt-2">
                        <SeverityBadge severity={rule.severity} />
                        <span className="text-[9px] bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded font-bold uppercase">
                          {rule.team?.name || "Global SRE"}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggleRule(rule._id, rule.isActive)}
                      className={`p-2 rounded-xl transition-all duration-200 cursor-pointer ${rule.isActive ? "bg-success/15 border border-success/20 text-success hover:bg-success/25" : "bg-black/5 dark:bg-white/5 border border-border-custom text-text-secondary/50 hover:bg-black/10 dark:hover:bg-white/10"}`}
                    >
                      <Power className="h-4 w-4" />
                    </button>
                  </div>
                ))
              ) : (
                <span className="text-xs text-text-secondary/60 block text-center py-6">
                  No alert rules defined. Create one below!
                </span>
              )}
            </div>
          </div>

          {/* New Rule form */}
          <div className="glass-panel rounded-2xl p-6">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-border-custom pb-2 mb-4">
              Add Alert Rule
            </h3>
            <form onSubmit={handleCreateRule} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Rule Name
                </label>
                <input
                  type="text"
                  required
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  placeholder="e.g. CPU Load High Alert"
                  className="block w-full h-10 px-3 bg-secondary-bg/30 dark:bg-white/[0.03] border border-border-custom focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Match Condition Pattern
                </label>
                <input
                  type="text"
                  required
                  value={ruleCondition}
                  onChange={(e) => setRuleCondition(e.target.value)}
                  placeholder="e.g. HighCPUUsage"
                  className="block w-full h-10 px-3 bg-secondary-bg/30 dark:bg-white/[0.03] border border-border-custom focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Incident Severity
                  </label>
                  <select
                    value={ruleSeverity}
                    onChange={(e) => setRuleSeverity(e.target.value)}
                    className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-border-custom rounded-lg text-xs focus:outline-none focus:border-primary/45"
                  >
                    <option value="P1">P1 (Critical)</option>
                    <option value="P2">P2 (Major)</option>
                    <option value="P3">P3 (Minor)</option>
                    <option value="P4">P4 (Trivial)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Target Team
                  </label>
                  <select
                    required
                    value={ruleTeam}
                    onChange={(e) => setRuleTeam(e.target.value)}
                    className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-border-custom rounded-lg text-xs focus:outline-none focus:border-primary/45"
                  >
                    <option value="">Select Team...</option>
                    {teams.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 px-4 bg-primary hover:bg-primary-hover text-white rounded-lg font-semibold text-xs tracking-wider uppercase transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                <span>Save Rule</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === "sandbox" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Editor */}
          <div className="lg:col-span-2 glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border-custom pb-2">
              <span className="text-xs font-bold text-text-primary uppercase flex items-center gap-1.5">
                <Terminal className="h-4 w-4 text-primary" /> Webhook Payload Editor (Prometheus Format)
              </span>
            </div>
            <textarea
              value={testPayload}
              onChange={(e) => setTestPayload(e.target.value)}
              rows="12"
              className="w-full bg-secondary-bg/80 dark:bg-[#030712] border border-border-custom focus:border-primary/45 rounded-xl p-4 font-mono text-xs text-text-primary focus:outline-none leading-relaxed"
            />
            <button
              onClick={handleTriggerTestAlert}
              className="px-4 py-2.5 bg-danger hover:bg-danger/80 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_12px_rgba(239,68,68,0.2)]"
            >
              <Play className="h-4 w-4" />
              <span>Simulate Webhook Trigger</span>
            </button>
          </div>

          {/* Sandbox Info */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-border-custom pb-2">
              Integration Setup
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              External systems ingest alerts using standard JSON formats. 
              Our Prometheus integration listens at:
            </p>
            <div className="p-3 bg-secondary-bg/80 dark:bg-black/40 border border-border-custom rounded-xl font-mono text-[10px] text-primary select-all break-all leading-relaxed">
              POST http://localhost:5000/api/v1/integrations/webhooks/prometheus
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              If an ingested payload contains an alert name that matches an active 
              <strong> Rule Pattern</strong> condition, an incident is instantly auto-created and escalated to the target team.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlertsPage;
