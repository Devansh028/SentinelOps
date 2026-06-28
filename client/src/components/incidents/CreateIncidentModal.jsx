import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createIncident } from "../../redux/slices/incidentSlice";
import api from "../../services/api";
import { X, AlertCircle } from "lucide-react";

const CreateIncidentModal = ({ isOpen, onClose, onSuccess }) => {
  const dispatch = useDispatch();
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

  useEffect(() => {
    if (isOpen) {
      // Fetch teams on modal open
      api.get("/teams?limit=100")
        .then((res) => {
          if (res.data?.success) {
            setTeams(res.data.data.teams || []);
          }
        })
        .catch((err) => console.error("Error fetching teams:", err));
      
      // Reset form
      setFormData({
        title: "",
        description: "",
        severity: "P3",
        team: "",
        assignedTo: "",
        tags: "",
        affectedServices: ""
      });
      setTeamMembers([]);
      setError(null);
    }
  }, [isOpen]);

  // Handle dependent dropdown: team -> team members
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

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Basic validation
    if (!formData.title.trim()) {
      setError("Incident title is required.");
      return;
    }
    if (!formData.description.trim()) {
      setError("Incident description is required.");
      return;
    }

    // Process tags and affectedServices comma-separated strings to arrays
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
      if (onSuccess) onSuccess(result.payload);
      onClose();
    } else {
      setError(result.payload || "Failed to create incident.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      {/* Modal Container */}
      <div className="w-full max-w-2xl bg-secondary-bg border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-white/5 bg-white/[0.01]">
          <h3 className="text-lg font-display font-bold text-text-primary">Trigger New Incident</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/5 rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body / Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          
          {error && (
            <div className="px-4 py-3 bg-danger/10 border border-danger/25 text-danger text-xs rounded-xl flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1 text-left">
            <label className="text-xs font-semibold text-text-secondary">Incident Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Memory Leak in cache-service cluster"
              className="w-full bg-surface border border-white/5 focus:border-primary/45 rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all duration-300"
            />
          </div>

          {/* Description */}
          <div className="space-y-1 text-left">
            <label className="text-xs font-semibold text-text-secondary">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Provide a detailed log summary or error trace details..."
              rows="4"
              className="w-full bg-surface border border-white/5 focus:border-primary/45 rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all duration-300 resize-none"
            />
          </div>

          {/* Severity and Team Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Severity */}
            <div className="space-y-1 text-left">
              <label className="text-xs font-semibold text-text-secondary">Severity *</label>
              <select
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                className="w-full bg-surface text-text-primary border border-white/5 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary/45 cursor-pointer"
              >
                <option value="P1">P1 - Critical Outage (SLA Breach Target: 30m)</option>
                <option value="P2">P2 - Major Degradation (SLA Breach Target: 2h)</option>
                <option value="P3">P3 - Minor Incident (SLA Breach Target: 8h)</option>
                <option value="P4">P4 - Low Severity (SLA Breach Target: 24h)</option>
              </select>
            </div>

            {/* Team */}
            <div className="space-y-1 text-left">
              <label className="text-xs font-semibold text-text-secondary">Assignee Team</label>
              <select
                name="team"
                value={formData.team}
                onChange={handleChange}
                className="w-full bg-surface text-text-primary border border-white/5 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary/45 cursor-pointer"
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

          {/* Assigned To (Filtered by Team members) */}
          <div className="space-y-1 text-left">
            <label className="text-xs font-semibold text-text-secondary">Assign Directly To</label>
            <select
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
              disabled={!formData.team}
              className="w-full bg-surface text-text-primary border border-white/5 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary/45 cursor-pointer"
            >
              <option value="">Select Assignee User (Optional)</option>
              {teamMembers.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>

          {/* Tags and Affected Services Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Tags */}
            <div className="space-y-1 text-left">
              <label className="text-xs font-semibold text-text-secondary">Tags (Comma Separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="e.g. database, redis, high-latency"
                className="w-full bg-surface border border-white/5 focus:border-primary/45 rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all duration-300"
              />
            </div>

            {/* Affected Services */}
            <div className="space-y-1 text-left">
              <label className="text-xs font-semibold text-text-secondary">Affected Services (Comma Separated)</label>
              <input
                type="text"
                name="affectedServices"
                value={formData.affectedServices}
                onChange={handleChange}
                placeholder="e.g. billing-api, user-session"
                className="w-full bg-surface border border-white/5 focus:border-primary/45 rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all duration-300"
              />
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-white/5 bg-white/[0.01] flex justify-end gap-3 flex-shrink-0">
          <button
            onClick={onClose}
            type="button"
            className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary text-xs font-semibold rounded-xl border border-white/5 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            type="submit"
            className="px-4 py-2.5 bg-danger hover:bg-danger/80 text-white text-xs font-semibold rounded-xl transition-all duration-300 disabled:opacity-40 cursor-pointer shadow-[0_0_15px_rgba(239,68,68,0.2)]"
          >
            {loading ? "Triggering..." : "Trigger Incident"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default CreateIncidentModal;
