import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Server, Plus, RefreshCw, Layers, ArrowRight, ShieldAlert, CheckCircle } from "lucide-react";

const ServicesPage = () => {
  const [services, setServices] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Operational");
  const [owner, setOwner] = useState("");
  const [dependencies, setDependencies] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [msg, setMsg] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [servicesRes, teamsRes] = await Promise.all([
        api.get("/services"),
        api.get("/teams")
      ]);
      setServices(servicesRes.data?.data?.services || []);
      setTeams(teamsRes.data?.data?.teams || []);
    } catch (err) {
      console.error("Error loading services details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateService = async (e) => {
    e.preventDefault();
    if (!name || !owner) return;
    try {
      await api.post("/services", {
        name,
        description,
        status,
        owner,
        dependencies
      });
      setName("");
      setDescription("");
      setStatus("Operational");
      setOwner("");
      setDependencies([]);
      setShowCreateModal(false);
      setMsg({ type: "success", text: "Service registered successfully!" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to register service" });
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            Services Status Inventory
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Track microservice health, system ownership, and complex downstream dependency chains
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
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Service
          </button>
        </div>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl text-xs font-semibold border ${msg.type === "success" ? "bg-success/10 border-success/20 text-success" : "bg-danger/10 border-danger/20 text-danger"}`}>
          {msg.text}
        </div>
      )}

      {/* Grid of Services */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.length > 0 ? (
          services.map((service) => (
            <div key={service._id} className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center border ${service.status === "Operational" ? "bg-success/10 border-success/20 text-success shadow-[0_0_12px_rgba(34,197,94,0.15)]" : service.status === "Degraded" ? "bg-warning/10 border-warning/20 text-warning shadow-[0_0_12px_rgba(245,158,11,0.15)]" : "bg-danger/10 border-danger/20 text-danger shadow-[0_0_12px_rgba(239,68,68,0.15)]"}`}>
                      <Server className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-display font-extrabold text-text-primary">{service.name}</h3>
                      <span className="text-[9px] text-text-secondary/50 font-bold uppercase tracking-wider block">
                        Owner: {service.owner?.name || "Global"}
                      </span>
                    </div>
                  </div>
                  <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border ${service.status === "Operational" ? "bg-success/10 border-success/20 text-success" : service.status === "Degraded" ? "bg-warning/10 border-warning/20 text-warning" : "bg-danger/10 border-danger/20 text-danger"}`}>
                    {service.status}
                  </span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {service.description || "Microservice backend routing API pods."}
                </p>

                {/* Downstream Dependencies */}
                {service.dependencies && service.dependencies.length > 0 && (
                  <div className="pt-2 border-t border-white/5 space-y-1">
                    <span className="text-[9px] uppercase font-bold tracking-wider text-text-secondary flex items-center gap-1">
                      <Layers className="h-3 w-3" /> Downstream Dependencies
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {service.dependencies.map((dep) => (
                        <span key={dep._id} className={`text-[9px] font-bold px-2 py-0.5 rounded border flex items-center gap-1 ${dep.status === "Operational" ? "bg-success/10 border-success/20 text-success" : dep.status === "Degraded" ? "bg-warning/10 border-warning/20 text-warning" : "bg-danger/10 border-danger/20 text-danger"}`}>
                          <Server className="h-2.5 w-2.5" />
                          <span>{dep.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-text-secondary/60">
            <Server className="h-8 w-8 mx-auto text-text-secondary/35 mb-2" />
            No services registered. Click "Add Service" to start tracking microservice health.
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="w-full max-w-md glass-panel border border-white/10 rounded-2xl shadow-2xl p-6 relative text-left">
            <h3 className="text-lg font-display font-extrabold text-text-primary tracking-tight mb-4">
              Register Service
            </h3>
            <form onSubmit={handleCreateService} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Service Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. auth-service"
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. JWT Token generation & authentication endpoints"
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none"
                  >
                    <option value="Operational">Operational</option>
                    <option value="Degraded">Degraded</option>
                    <option value="MajorOutage">Major Outage</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Owner Team
                  </label>
                  <select
                    required
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none"
                  >
                    <option value="">Choose Team...</option>
                    {teams.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dependencies multiselect */}
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Downstream Dependencies
                </label>
                <div className="max-h-24 overflow-y-auto border border-white/5 rounded-xl p-2.5 space-y-1.5 bg-surface">
                  {services.map((svc) => (
                    <label key={svc._id} className="flex items-center gap-2 cursor-pointer text-xs text-text-secondary hover:text-text-primary">
                      <input
                        type="checkbox"
                        checked={dependencies.includes(svc._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setDependencies([...dependencies, svc._id]);
                          } else {
                            setDependencies(dependencies.filter((id) => id !== svc._id));
                          }
                        }}
                        className="rounded border-white/10"
                      />
                      <span>{svc.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary text-xs font-bold rounded-xl border border-white/5 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServicesPage;
