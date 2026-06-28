import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchIncidentById,
  acknowledgeIncident,
  investigateIncident,
  resolveIncident,
  closeIncident,
  assignIncident
} from "../../redux/slices/incidentSlice";
import { getSocket } from "../../sockets";
import api from "../../services/api";

import SeverityBadge from "../../components/ui/SeverityBadge";
import StatusBadge from "../../components/ui/StatusBadge";
import IncidentTimeline from "../../components/incidents/IncidentTimeline";
import CommentSection from "../../components/incidents/CommentSection";

import {
  ChevronLeft,
  User,
  Users,
  Shield,
  Tag,
  Layers,
  ArrowRight,
  UserCheck,
  AlertCircle,
  FileCheck2,
  Lock,
  Activity,
  CheckCircle,
  Clock
} from "lucide-react";

const IncidentDetailsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const incident = useSelector((state) => state.incidents.selectedIncident);
  const loading = useSelector((state) => state.incidents.loading);
  const error = useSelector((state) => state.incidents.error);
  const currentUser = useSelector((state) => state.auth.user);

  const [teamMembers, setTeamMembers] = useState([]);
  const [assigneeId, setAssigneeId] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [showResolveForm, setShowResolveForm] = useState(false);
  const [actionError, setActionError] = useState(null);

  // Load incident details
  const loadIncident = () => {
    dispatch(fetchIncidentById(id));
  };

  useEffect(() => {
    if (id) {
      loadIncident();
    }
  }, [id, dispatch]);

  // Load team members for assignee dropdown once incident is retrieved
  useEffect(() => {
    if (incident?.team?._id) {
      api.get(`/teams/${incident.team._id}`)
        .then((res) => {
          if (res.data?.success) {
            setTeamMembers(res.data.data.team.members || []);
          }
        })
        .catch((err) => console.error("Error loading team members:", err));
    }
  }, [incident?.team?._id]);

  // Synchronize Socket.IO updates for the details view
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleIncidentUpdate = (updatedIncident) => {
      if (updatedIncident._id === id) {
        console.log("[IncidentDetail] Live incident update received via socket, reloading...");
        loadIncident();
      }
    };

    socket.on("incident:updated", handleIncidentUpdate);
    socket.on("incident:assigned", handleIncidentUpdate);
    socket.on("incident:acknowledged", handleIncidentUpdate);
    socket.on("incident:resolved", handleIncidentUpdate);
    socket.on("incident:closed", handleIncidentUpdate);

    return () => {
      socket.off("incident:updated", handleIncidentUpdate);
      socket.off("incident:assigned", handleIncidentUpdate);
      socket.off("incident:acknowledged", handleIncidentUpdate);
      socket.off("incident:resolved", handleIncidentUpdate);
      socket.off("incident:closed", handleIncidentUpdate);
    };
  }, [id]);

  if (loading && !incident) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Activity className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="glass-panel p-8 rounded-2xl border border-white/5 text-center">
        <AlertCircle className="h-10 w-10 text-danger mx-auto mb-3" />
        <h2 className="text-xl font-bold text-text-primary">Incident Not Found</h2>
        <p className="text-text-secondary text-sm mt-1">This incident might have been deleted or doesn't exist.</p>
        <Link to="/incidents" className="mt-4 inline-block text-primary hover:underline text-sm font-semibold">
          Back to Incident List
        </Link>
      </div>
    );
  }

  const formatId = (oid) => {
    return `#INC-${oid.substring(oid.length - 6).toUpperCase()}`;
  };

  const handleAcknowledge = async () => {
    setActionError(null);
    const res = await dispatch(acknowledgeIncident(id));
    if (!acknowledgeIncident.fulfilled.match(res)) {
      setActionError(res.payload || "Failed to acknowledge incident.");
    }
  };

  const handleInvestigate = async () => {
    setActionError(null);
    const res = await dispatch(investigateIncident(id));
    if (!investigateIncident.fulfilled.match(res)) {
      setActionError(res.payload || "Failed to start investigation.");
    }
  };

  const handleResolve = async (e) => {
    e.preventDefault();
    setActionError(null);
    if (!resolutionNotes.trim()) {
      setActionError("Resolution notes are required to resolve the incident.");
      return;
    }

    const res = await dispatch(resolveIncident({ id, resolutionNotes: resolutionNotes.trim() }));
    if (resolveIncident.fulfilled.match(res)) {
      setShowResolveForm(false);
      setResolutionNotes("");
    } else {
      setActionError(res.payload || "Failed to resolve incident.");
    }
  };

  const handleClose = async () => {
    setActionError(null);
    const res = await dispatch(closeIncident(id));
    if (!closeIncident.fulfilled.match(res)) {
      setActionError(res.payload || "Failed to close incident.");
    }
  };

  const handleAssign = async (e) => {
    const val = e.target.value;
    setAssigneeId(val);
    if (!val) return;

    setActionError(null);
    const res = await dispatch(assignIncident({ id, assignedTo: val }));
    if (!assignIncident.fulfilled.match(res)) {
      setActionError(res.payload || "Failed to assign incident.");
    }
  };

  const isAdminOrManager = ["Admin", "Manager"].includes(currentUser?.role);
  const isAssignee = incident.assignedTo?._id === currentUser?._id;

  return (
    <div className="space-y-6 text-left">
      
      {/* Top Header Section */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/incidents"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Incident List
        </Link>

        {/* Real-time indicator */}
        <div className="flex items-center gap-2 px-3 py-1 bg-success/10 border border-success/20 text-success text-[10px] font-bold tracking-wider uppercase rounded-full shadow-[0_0_10px_rgba(34,197,94,0.1)]">
          <span className="w-1.5 h-1.5 bg-success rounded-full animate-ping" />
          Live Connected
        </div>
      </div>

      {/* Main Title Banner */}
      <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-2xl relative flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-hidden">
        <div className="space-y-3 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs font-bold text-text-secondary bg-white/5 border border-white/5 px-2 py-0.5 rounded">
              {formatId(incident._id)}
            </span>
            <SeverityBadge severity={incident.severity} />
            <StatusBadge status={incident.status} />
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-extrabold tracking-tight text-text-primary">
            {incident.title}
          </h1>
          <p className="text-text-secondary text-sm max-w-3xl leading-relaxed">
            {incident.description}
          </p>
        </div>

        {/* Action Controls Panel */}
        <div className="flex flex-col gap-2 min-w-[200px]">
          {actionError && (
            <div className="text-[11px] text-danger bg-danger/10 border border-danger/25 px-3 py-1.5 rounded-xl text-left flex items-start gap-1">
              <AlertCircle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
              <span>{actionError}</span>
            </div>
          )}

          {/* Triggered -> Acknowledge */}
          {incident.status === "Triggered" && (
            <button
              onClick={handleAcknowledge}
              className="w-full py-2.5 bg-warning hover:bg-warning/80 text-black text-xs font-bold rounded-xl transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.2)] cursor-pointer"
            >
              Acknowledge Incident
            </button>
          )}

          {/* Acknowledged -> Investigate */}
          {incident.status === "Acknowledged" && (
            <button
              onClick={handleInvestigate}
              className="w-full py-2.5 bg-purple-500 hover:bg-purple-600 text-white text-xs font-bold rounded-xl transition-all duration-300 shadow-[0_0_15px_rgba(168,85,247,0.2)] cursor-pointer"
            >
              Start Investigation
            </button>
          )}

          {/* Investigating -> Resolve notes form toggle */}
          {incident.status === "Investigating" && !showResolveForm && (
            <button
              onClick={() => setShowResolveForm(true)}
              className="w-full py-2.5 bg-success hover:bg-success/80 text-white text-xs font-bold rounded-xl transition-all duration-300 shadow-[0_0_15px_rgba(34,197,94,0.2)] cursor-pointer"
            >
              Resolve Incident
            </button>
          )}

          {/* Inline Resolution Notes form */}
          {showResolveForm && (
            <form onSubmit={handleResolve} className="space-y-2 text-left">
              <textarea
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Resolution details (e.g. Cleared Redis locks, restarted pods)..."
                rows="3"
                className="w-full bg-surface border border-white/10 focus:border-primary/45 rounded-xl p-2.5 text-xs text-text-primary focus:outline-none placeholder-text-secondary/40"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowResolveForm(false);
                    setResolutionNotes("");
                  }}
                  className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary text-[10px] font-bold rounded-lg border border-white/5 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 bg-success hover:bg-success/80 text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            </form>
          )}

          {/* Resolved -> Close (Admin/Manager only) */}
          {incident.status === "Resolved" && isAdminOrManager && (
            <button
              onClick={handleClose}
              className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-text-primary text-xs font-bold rounded-xl border border-white/10 transition-colors cursor-pointer"
            >
              Close Incident
            </button>
          )}

          {/* Show Lock status when Closed */}
          {incident.status === "Closed" && (
            <div className="w-full py-2.5 bg-white/5 text-text-secondary text-xs font-semibold rounded-xl border border-white/5 text-center flex items-center justify-center gap-1.5">
              <Lock className="h-4 w-4" />
              Incident Closed
            </div>
          )}

          {/* Assign Dropdown (Admin/Manager only) */}
          {isAdminOrManager && incident.status !== "Closed" && (
            <div className="space-y-1 mt-2">
              <label className="text-[10px] uppercase font-bold tracking-wider text-text-secondary flex items-center gap-1">
                <UserCheck className="h-3 w-3" /> Assign/Reassign
              </label>
              <select
                value={assigneeId}
                onChange={handleAssign}
                className="w-full bg-surface text-text-primary border border-white/5 rounded-xl px-2.5 py-2 text-xs focus:outline-none focus:border-primary/45 cursor-pointer"
              >
                <option value="">Choose Engineer...</option>
                {teamMembers.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Grid splits: Content vs Side details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (2/3 width): Timeline and Comments */}
        <div className="lg:col-span-2 space-y-8">
          {/* Chronological Timeline logs */}
          <IncidentTimeline timeline={incident.timeline} />

          {/* Discussion feed */}
          <CommentSection incidentId={incident._id} />
        </div>

        {/* Right Column (1/3 width): Metadata parameters */}
        <div className="space-y-6">
          <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-6 shadow-2xl">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-3">
              Incident Metadata
            </h3>

            {/* Metadata Rows */}
            <div className="space-y-4">
              {/* Assignee */}
              <div className="flex items-start gap-3 text-left">
                <div className="p-2 bg-white/5 rounded-xl text-text-secondary border border-white/5">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary block">Assigned Engineer</span>
                  <span className="text-sm font-semibold text-text-primary">
                    {incident.assignedTo ? incident.assignedTo.name : "Unassigned"}
                  </span>
                </div>
              </div>

              {/* Escalated Team */}
              <div className="flex items-start gap-3 text-left">
                <div className="p-2 bg-white/5 rounded-xl text-text-secondary border border-white/5">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary block">Assigned Team</span>
                  <span className="text-sm font-semibold text-text-primary">
                    {incident.team ? incident.team.name : "Global Infrastructure"}
                  </span>
                </div>
              </div>

              {/* Creator details */}
              <div className="flex items-start gap-3 text-left">
                <div className="p-2 bg-white/5 rounded-xl text-text-secondary border border-white/5">
                  <Shield className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary block">Declared By</span>
                  <span className="text-sm font-semibold text-text-primary">
                    {incident.createdBy ? incident.createdBy.name : "System / Agent"}
                  </span>
                </div>
              </div>

              {/* Created At */}
              <div className="flex items-start gap-3 text-left">
                <div className="p-2 bg-white/5 rounded-xl text-text-secondary border border-white/5">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary block">Declared Time</span>
                  <span className="text-xs font-semibold text-text-primary font-mono">
                    {new Date(incident.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Affected Services */}
            {incident.affectedServices && incident.affectedServices.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-white/5 text-left">
                <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5" /> Affected Services
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {incident.affectedServices.map((svc) => (
                    <span
                      key={svc}
                      className="text-xs px-2.5 py-1 bg-white/5 border border-white/5 rounded-lg text-text-primary font-medium"
                    >
                      {svc}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {incident.tags && incident.tags.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-white/5 text-left">
                <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" /> Tags
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {incident.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-1 bg-primary/10 border border-primary/20 rounded-lg text-primary font-bold font-display"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Resolution Notes section */}
            {incident.resolutionNotes && (
              <div className="space-y-2 pt-3 border-t border-white/5 text-left bg-success/5 p-4 rounded-2xl border border-success/10">
                <span className="text-[10px] uppercase font-bold tracking-wider text-success flex items-center gap-1.5">
                  <CheckCircle className="h-3.5 w-3.5" /> Resolution Notes
                </span>
                <p className="text-xs text-text-primary leading-relaxed whitespace-pre-wrap italic">
                  "{incident.resolutionNotes}"
                </p>
                {incident.resolvedAt && (
                  <span className="text-[9px] text-text-secondary block font-semibold mt-1">
                    Resolved: {new Date(incident.resolvedAt).toLocaleString()}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default IncidentDetailsPage;
