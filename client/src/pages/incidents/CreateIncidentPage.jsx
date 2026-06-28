import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { createIncident } from "../../redux/slices/incidentSlice";
import api from "../../services/api";
import { AlertCircle, ChevronLeft, ShieldAlert } from "lucide-react";

const CreateIncidentPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector((state) => state.incidents.loading);

  const [teams, setTeams] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    severity: "P3",
    team: "",
    assignedTo: "",
    tags: "",
    affectedServices: ""
  });

  // Load teams
  useEffect(() => {
    api.get("/teams?limit=100")
      .then((res) => {
        if (res.data?.success) {
          setTeams(res.data.data.teams || []);
        }
      })
      .catch((err) => console.error("Error loading teams:", err));
  }, []);

  // Update team members dropdown on team change
  useEffect(() => {
    if (formData.team) {
      const selectedTeam = teams.find((t) => t._id === formData.team);
      if (selectedTeam) {
        setTeamMembers(selectedTeam.members || []);
      } else {
        setTeamMembers([]);
      }
    } else {
      setTeamMembers([]);
    }
    setFormData((prev) => ({ ...prev, assignedTo: "" }));
  }, [formData.team, teams]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim()) {
      setError("Incident title is required.");
      return;
    }
    if (!formData.description.trim()) {
      setError("Incident description is required.");
      return;
    }

    const formattedData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      severity: formData.severity,
      tags: formData.tags ? formData.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
      affectedServices: formData.affectedServices ? formData.affectedServices.split(",").map((s) => s.trim()).filter(Boolean) : []
    };

    if (formData.team) formattedData.team = formData.team;
    if (formData.assignedTo) formattedData.assignedTo = formData.assignedTo;

    const result = await dispatch(createIncident(formattedData));
    if (createIncident.fulfilled.match(result)) {
      navigate(`/incidents/${result.payload._id}`);
    } else {
      setError(result.payload || "Failed to create incident.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left">
      
      {/* Back to list link */}
      <div>
        <Link
          to="/incidents"
          className="inline-flex items-center gap-1 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Incident List
        </Link>
      </div>

      {/* Header Info */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-danger/10 text-danger flex items-center justify-center border border-danger/25 shadow-[0_0_15px_rgba(239,68,68,0.15)]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            Trigger Incident
          </h1>
          <p className="text-text-secondary text-sm">Declare a new production system outage or service degradation alert.</p>
        </div>
      </div>

      {/* Main glass box form container */}
      <div className="glass-panel border border-white/5 rounded-2xl p-6 md:p-8 shadow-2xl relative">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="px-4 py-3 bg-danger/10 border border-danger/25 text-danger text-xs rounded-xl flex items-center gap-2.5">
              <AlertCircle className="h-4.5 w-4.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-text-secondary">Incident Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Stripe webhook handler returning HTTP 500 error logs"
              className="w-full bg-surface border border-white/5 focus:border-primary/45 rounded-xl px-4 py-3 text-xs text-text-primary placeholder-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all duration-300"
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-text-secondary">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Provide exact details of the incident. Paste trace files, error dumps, stack logs or customer feedback details..."
              rows="5"
              className="w-full bg-surface border border-white/5 focus:border-primary/45 rounded-xl px-4 py-3 text-xs text-text-primary placeholder-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all duration-300 resize-none"
            />
          </div>

          {/* Severity & Team */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Severity */}
            <div className="space-y-1">
              <label className="text-sm font-semibold text-text-secondary">Severity Level *</label>
              <select
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                className="w-full bg-surface text-text-primary border border-white/5 rounded-xl px-3 py-3 text-xs focus:outline-none focus:border-primary/45 cursor-pointer"
              >
                <option value="P1">P1 - Critical Outage (SLA Breach Target: 30m)</option>
                <option value="P2">P2 - Major Degradation (SLA Breach Target: 2h)</option>
                <option value="P3">P3 - Minor Incident (SLA Breach Target: 8h)</option>
                <option value="P4">P4 - Low Severity (SLA Breach Target: 24h)</option>
              </select>
            </div>

            {/* Team */}
            <div className="space-y-1">
              <label className="text-sm font-semibold text-text-secondary">Escalate to Team</label>
              <select
                name="team"
                value={formData.team}
                onChange={handleChange}
                className="w-full bg-surface text-text-primary border border-white/5 rounded-xl px-3 py-3 text-xs focus:outline-none focus:border-primary/45 cursor-pointer"
              >
                <option value="">Select Team (Default Auto-Assigns On-Call)</option>
                {teams.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Direct Assignee */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-text-secondary">Assign Directly to Engineer</label>
            <select
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
              disabled={!formData.team}
              className="w-full bg-surface text-text-primary border border-white/5 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl px-3 py-3 text-xs focus:outline-none focus:border-primary/45 cursor-pointer"
            >
              <option value="">Select Assignee User (Optional)</option>
              {teamMembers.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Tags & Affected Services */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tags */}
            <div className="space-y-1">
              <label className="text-sm font-semibold text-text-secondary">Tags (Comma Separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="database, replication-error, pg"
                className="w-full bg-surface border border-white/5 focus:border-primary/45 rounded-xl px-4 py-3 text-xs text-text-primary placeholder-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all duration-300"
              />
            </div>

            {/* Affected Services */}
            <div className="space-y-1">
              <label className="text-sm font-semibold text-text-secondary">Affected Services (Comma Separated)</label>
              <input
                type="text"
                name="affectedServices"
                value={formData.affectedServices}
                onChange={handleChange}
                placeholder="billing-web, core-postgres"
                className="w-full bg-surface border border-white/5 focus:border-primary/45 rounded-xl px-4 py-3 text-xs text-text-primary placeholder-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all duration-300"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 border-t border-white/5 pt-6">
            <Link
              to="/incidents"
              className="px-5 py-3 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary text-xs font-bold rounded-xl border border-white/5 transition-colors cursor-pointer"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 bg-danger hover:bg-danger/80 text-white text-xs font-bold rounded-xl transition-all duration-300 disabled:opacity-40 cursor-pointer shadow-[0_0_15px_rgba(239,68,68,0.2)]"
            >
              {loading ? "Triggering..." : "Trigger Incident"}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};

export default CreateIncidentPage;
