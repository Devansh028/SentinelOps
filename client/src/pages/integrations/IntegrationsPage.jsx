import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Link2, Plus, RefreshCw, Power, Trash2, Key, Copy, Check, Info, Server, AlertCircle } from "lucide-react";

const IntegrationsPage = () => {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  
  // Form State
  const [name, setName] = useState("");
  const [provider, setProvider] = useState("Prometheus");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const loadSources = async () => {
    setLoading(true);
    try {
      const res = await api.get("/integrations/sources");
      setSources(res.data?.data?.sources || []);
    } catch (err) {
      console.error("Error fetching integration sources:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSources();
  }, []);

  const handleCreateSource = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const secretToUse = webhookSecret.trim() || Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    try {
      await api.post("/integrations/sources", {
        name,
        provider,
        webhookSecret: secretToUse,
        isActive: true
      });
      setName("");
      setWebhookSecret("");
      setMsg({ type: "success", text: "Integration source created successfully!" });
      loadSources();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to create source" });
    }
  };

  const handleToggleSource = async (id, currentStatus) => {
    try {
      await api.put(`/integrations/sources/${id}`, { isActive: !currentStatus });
      setMsg({ type: "success", text: "Integration status updated" });
      loadSources();
    } catch (err) {
      setMsg({ type: "error", text: "Failed to toggle integration status" });
    }
  };

  const handleDeleteSource = async (id) => {
    if (!window.confirm("Are you sure you want to deactivate/delete this integration?")) return;
    try {
      await api.delete(`/integrations/sources/${id}`);
      setMsg({ type: "success", text: "Integration deactivated successfully" });
      loadSources();
    } catch (err) {
      setMsg({ type: "error", text: "Failed to delete integration source" });
    }
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getWebhookUrl = (providerName) => {
    return `${window.location.protocol}//${window.location.host.split(":")[0]}:5000/api/v1/integrations/webhooks/${providerName.toLowerCase()}`;
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            Integrations & Monitoring Sources
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Connect external monitoring tools and configure webhook endpoints to automatically ingest alerts
          </p>
        </div>
        <button
          onClick={loadSources}
          className="p-2.5 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary rounded-xl border border-white/5 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl text-xs font-semibold border ${msg.type === "success" ? "bg-success/10 border-success/20 text-success" : "bg-danger/10 border-danger/20 text-danger"}`}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sources List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
              Configured Webhook Ingests
            </h3>

            {loading ? (
              <div className="text-center py-10 text-text-secondary">Loading sources...</div>
            ) : sources.length > 0 ? (
              <div className="space-y-4">
                {sources.map((src) => (
                  <div key={src._id} className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl hover:border-white/10 transition-all space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-xl text-primary border border-primary/20">
                          <Server className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-text-primary">{src.name}</h4>
                          <div className="flex gap-2 items-center mt-1">
                            <span className="text-[10px] bg-white/5 text-text-secondary px-2.5 py-0.5 rounded-full font-semibold">
                              {src.provider}
                            </span>
                            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${src.isActive ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}>
                              {src.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleSource(src._id, src.isActive)}
                          className={`p-2 rounded-xl transition-all cursor-pointer ${src.isActive ? "bg-success/10 text-success hover:bg-success/20 border border-success/15" : "bg-white/5 text-text-secondary hover:bg-white/10 border border-white/5"}`}
                          title={src.isActive ? "Deactivate Source" : "Activate Source"}
                        >
                          <Power className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSource(src._id)}
                          className="p-2 bg-danger/10 hover:bg-danger/25 text-danger border border-danger/20 rounded-xl transition-all cursor-pointer"
                          title="Delete Source"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Setup Code block */}
                    {src.isActive && (
                      <div className="space-y-2 border-t border-white/5 pt-4">
                        <div className="flex justify-between items-center text-[10px] text-text-secondary uppercase font-semibold">
                          <span>Target Webhook Endpoint</span>
                          <button
                            onClick={() => copyToClipboard(getWebhookUrl(src.provider), `url-${src._id}`)}
                            className="flex items-center gap-1 text-primary hover:text-primary-hover cursor-pointer"
                          >
                            {copiedId === `url-${src._id}` ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                            <span>{copiedId === `url-${src._id}` ? "Copied" : "Copy URL"}</span>
                          </button>
                        </div>
                        <div className="p-3 bg-black/40 border border-white/5 rounded-xl font-mono text-[10px] text-text-primary break-all select-all">
                          {getWebhookUrl(src.provider)}
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-text-secondary uppercase font-semibold mt-2">
                          <span>Authorization header value (x-webhook-secret)</span>
                          <button
                            onClick={() => copyToClipboard(src.webhookSecret, `sec-${src._id}`)}
                            className="flex items-center gap-1 text-primary hover:text-primary-hover cursor-pointer"
                          >
                            {copiedId === `sec-${src._id}` ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                            <span>{copiedId === `sec-${src._id}` ? "Copied" : "Copy Secret"}</span>
                          </button>
                        </div>
                        <div className="p-3 bg-black/40 border border-white/5 rounded-xl font-mono text-[10px] text-text-primary flex items-center justify-between">
                          <span className="truncate select-all">{src.webhookSecret}</span>
                          <Key className="h-3.5 w-3.5 text-text-secondary/50 flex-shrink-0" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-text-secondary/60">
                <Link2 className="h-10 w-10 mx-auto text-text-secondary/35 mb-2" />
                No monitoring sources configured yet. Create a webhook entry to begin.
              </div>
            )}
          </div>
        </div>

        {/* Integration configuration panel */}
        <div className="space-y-6">
          <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2 mb-4">
              Add Monitoring Source
            </h3>
            
            <form onSubmit={handleCreateSource} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Source Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Production Prometheus Cluster"
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Provider System
                </label>
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                >
                  <option value="Prometheus">Prometheus</option>
                  <option value="Grafana">Grafana</option>
                  <option value="Datadog">Datadog</option>
                  <option value="Custom">Custom / Generic Webhook</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Webhook Secret (Optional)
                </label>
                <input
                  type="text"
                  value={webhookSecret}
                  onChange={(e) => setWebhookSecret(e.target.value)}
                  placeholder="Leave blank to auto-generate"
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-primary hover:bg-primary-hover text-white rounded-xl font-semibold text-xs tracking-wider uppercase transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(37,99,255,0.25)]"
              >
                <Plus className="h-4 w-4" />
                <span>Create Webhook</span>
              </button>
            </form>
          </div>

          {/* Quick Info card */}
          <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-xl bg-gradient-to-b from-white/[0.01] to-transparent space-y-3">
            <h4 className="text-xs font-bold text-text-primary flex items-center gap-1.5">
              <Info className="h-4 w-4 text-primary" /> Setup Instruction
            </h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              To hook up tools like Prometheus Alertmanager, set your receiver configuration URL to the target endpoint, and set the request headers to include:
            </p>
            <div className="p-3 bg-black/40 border border-white/5 rounded-lg font-mono text-[9px] text-text-primary space-y-1">
              <div>headers:</div>
              <div className="text-primary">  x-webhook-secret: "&lt;your_secret&gt;"</div>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Our backend processes incoming webhook payloads, matches active rules patterns, and triggers alerts dynamically.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationsPage;
