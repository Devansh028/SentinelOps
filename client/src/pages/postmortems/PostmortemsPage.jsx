import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { BookOpen, Plus, RefreshCw, FileText, Send, CheckCircle, Archive, AlertCircle, PlusCircle, Check, Trash2, Calendar, User } from "lucide-react";
import SeverityBadge from "../../components/ui/SeverityBadge";

const PostmortemsPage = () => {
  const [postmortems, setPostmortems] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPm, setSelectedPm] = useState(null);
  const [msg, setMsg] = useState(null);

  // Form State - Postmortem Creation
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [incidentId, setIncidentId] = useState("");
  const [pmTitle, setPmTitle] = useState("");
  const [pmSummary, setPmSummary] = useState("");
  const [pmRootCause, setPmRootCause] = useState("");
  const [pmImpact, setPmImpact] = useState("");
  const [pmLessons, setPmLessons] = useState("");

  // Form State - Action Items
  const [actionTitle, setActionTitle] = useState("");
  const [actionDesc, setActionDesc] = useState("");
  const [actionOwner, setActionOwner] = useState("");
  const [actionDueDate, setActionDueDate] = useState("");

  // Form State - Timeline Event
  const [timelineTime, setTimelineTime] = useState("");
  const [timelineEventName, setTimelineEventName] = useState("");
  const [timelineDesc, setTimelineDesc] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [pmRes, incidentsRes, usersRes] = await Promise.all([
        api.get("/postmortems"),
        api.get("/incidents"),
        api.get("/users").catch(() => ({ data: { data: { users: [] } } }))
      ]);
      const fetchedPms = pmRes.data?.data?.postmortems || [];
      setPostmortems(fetchedPms);
      setIncidents(incidentsRes.data?.data?.incidents || []);
      setUsers(usersRes.data?.data?.users || []);

      if (selectedPm) {
        // Refresh details for selected postmortem
        const updated = fetchedPms.find(p => p._id === selectedPm._id);
        if (updated) {
          // Fetch populated single postmortem details
          const singleRes = await api.get(`/postmortems/${selectedPm._id}`);
          setSelectedPm(singleRes.data?.data?.postmortem || updated);
        }
      } else if (fetchedPms.length > 0) {
        const firstPmDetails = await api.get(`/postmortems/${fetchedPms[0]._id}`);
        setSelectedPm(firstPmDetails.data?.data?.postmortem || fetchedPms[0]);
      }
    } catch (err) {
      console.error("Error loading postmortems data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectPm = async (pm) => {
    try {
      setLoading(true);
      const res = await api.get(`/postmortems/${pm._id}`);
      setSelectedPm(res.data?.data?.postmortem || pm);
    } catch (err) {
      setSelectedPm(pm);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePostmortem = async (e) => {
    e.preventDefault();
    if (!incidentId || !pmTitle || !pmSummary || !pmRootCause || !pmImpact) return;

    try {
      await api.post("/postmortems", {
        incident: incidentId,
        title: pmTitle,
        summary: pmSummary,
        rootCause: pmRootCause,
        impact: pmImpact,
        lessonsLearned: pmLessons
      });
      setIncidentId("");
      setPmTitle("");
      setPmSummary("");
      setPmRootCause("");
      setPmImpact("");
      setPmLessons("");
      setShowCreateModal(false);
      setMsg({ type: "success", text: "Postmortem draft compiled successfully!" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to create postmortem" });
    }
  };

  const handleTransition = async (action) => {
    if (!selectedPm) return;
    try {
      await api.put(`/postmortems/${selectedPm._id}/${action}`);
      setMsg({ type: "success", text: `Postmortem workflow updated: ${action.toUpperCase()}` });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || `Failed to ${action} postmortem` });
    }
  };

  const handleAddActionItem = async (e) => {
    e.preventDefault();
    if (!selectedPm || !actionTitle || !actionOwner || !actionDueDate) return;

    try {
      await api.post(`/postmortems/${selectedPm._id}/action-items`, {
        title: actionTitle,
        description: actionDesc,
        owner: actionOwner,
        dueDate: actionDueDate,
        status: "Open"
      });
      setActionTitle("");
      setActionDesc("");
      setActionOwner("");
      setActionDueDate("");
      setMsg({ type: "success", text: "Action item assigned successfully" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to add action item" });
    }
  };

  const handleToggleActionStatus = async (item) => {
    if (!selectedPm) return;
    const nextStatusMap = {
      "Open": "InProgress",
      "InProgress": "Completed",
      "Completed": "Blocked",
      "Blocked": "Open"
    };
    const nextStatus = nextStatusMap[item.status] || "Open";

    try {
      await api.put(`/postmortems/${selectedPm._id}/action-items/${item._id}`, {
        status: nextStatus
      });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: "Failed to update action item status" });
    }
  };

  const handleDeleteActionItem = async (itemId) => {
    if (!selectedPm) return;
    try {
      await api.delete(`/postmortems/${selectedPm._id}/action-items/${itemId}`);
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: "Failed to delete action item" });
    }
  };

  const handleAddTimelineEvent = async (e) => {
    e.preventDefault();
    if (!selectedPm || !timelineEventName || !timelineDesc || !timelineTime) return;

    try {
      const updatedTimeline = [
        ...(selectedPm.timeline || []),
        { timestamp: timelineTime, event: timelineEventName, description: timelineDesc }
      ];
      await api.put(`/postmortems/${selectedPm._id}`, {
        timeline: updatedTimeline
      });
      setTimelineEventName("");
      setTimelineDesc("");
      setTimelineTime("");
      setMsg({ type: "success", text: "Timeline event added to RCA" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: "Failed to update timeline events" });
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            Postmortems & RCAs
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Conduct Root Cause Analysis (RCA), map failure timelines, and track remediation action items
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_12px_rgba(37,99,255,0.25)]"
          >
            <Plus className="h-4 w-4" />
            <span>Draft RCA</span>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* RCA List Left */}
        <div className="lg:col-span-1 glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
            RCA Records
          </h3>

          <div className="space-y-3">
            {loading && postmortems.length === 0 ? (
              <span className="text-xs text-text-secondary">Loading reports...</span>
            ) : postmortems.length > 0 ? (
              postmortems.map((pm) => (
                <button
                  key={pm._id}
                  onClick={() => handleSelectPm(pm)}
                  className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer block ${
                    selectedPm?._id === pm._id 
                      ? "bg-primary/10 border-primary/45 shadow-[0_0_15px_rgba(37,99,255,0.1)]" 
                      : "bg-white/[0.01] border-white/5 hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-text-primary block truncate max-w-[150px]">{pm.title}</span>
                    <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase font-mono ${
                      pm.status === "Published" ? "bg-success/15 text-success" : pm.status === "UnderReview" ? "bg-warning/15 text-warning" : "bg-white/5 text-text-secondary"
                    }`}>
                      {pm.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-text-secondary mt-1.5 truncate">
                    Incident: {pm.incident?.title || "System Interruption"}
                  </p>
                  <div className="flex justify-between items-center mt-3 text-[9px] text-text-secondary/60">
                    <span>By: {pm.createdBy?.name || "SRE Lead"}</span>
                    <span>{new Date(pm.createdAt).toLocaleDateString()}</span>
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center py-8 text-text-secondary/60 text-xs">
                <BookOpen className="h-8 w-8 mx-auto text-text-secondary/35 mb-2" />
                No RCAs compiled yet.
              </div>
            )}
          </div>
        </div>

        {/* RCA Reader & Editor Right */}
        <div className="lg:col-span-2 space-y-6">
          {selectedPm ? (
            <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-6">
              {/* Header block */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-primary font-bold uppercase font-mono tracking-widest">
                      RCA REPORT
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                    <span className="text-[10px] bg-white/5 text-text-secondary px-2 py-0.5 rounded-full uppercase font-bold font-mono">
                      {selectedPm.status}
                    </span>
                  </div>
                  <h2 className="text-xl font-display font-extrabold text-text-primary mt-1">{selectedPm.title}</h2>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {selectedPm.status === "Draft" && (
                    <button
                      onClick={() => handleTransition("submit")}
                      className="px-3 py-1.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Send className="h-3.5 w-3.5" /> Submit Review
                    </button>
                  )}
                  {selectedPm.status === "UnderReview" && (
                    <button
                      onClick={() => handleTransition("approve")}
                      className="px-3 py-1.5 bg-success/20 hover:bg-success/30 text-success border border-success/30 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <CheckCircle className="h-3.5 w-3.5" /> Approve RCA
                    </button>
                  )}
                  {selectedPm.status === "Approved" && (
                    <button
                      onClick={() => handleTransition("publish")}
                      className="px-3 py-1.5 bg-success hover:bg-success-hover text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <CheckCircle className="h-3.5 w-3.5" /> Publish Executive
                    </button>
                  )}
                  {selectedPm.status === "Published" && (
                    <button
                      onClick={() => handleTransition("archive")}
                      className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-text-secondary border border-white/5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Archive className="h-3.5 w-3.5" /> Archive Report
                    </button>
                  )}
                </div>
              </div>

              {/* Core summary fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold text-text-primary uppercase tracking-wider text-[10px]">Executive Summary</h4>
                    <p className="text-text-secondary mt-1 bg-white/[0.01] border border-white/5 p-3 rounded-xl">{selectedPm.summary}</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-text-primary uppercase tracking-wider text-[10px]">Root Cause</h4>
                    <p className="text-text-secondary mt-1 bg-white/[0.01] border border-white/5 p-3 rounded-xl">{selectedPm.rootCause}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold text-text-primary uppercase tracking-wider text-[10px]">Business & Tech Impact</h4>
                    <p className="text-text-secondary mt-1 bg-white/[0.01] border border-white/5 p-3 rounded-xl">{selectedPm.impact}</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-text-primary uppercase tracking-wider text-[10px]">Lessons Learned</h4>
                    <p className="text-text-secondary mt-1 bg-white/[0.01] border border-white/5 p-3 rounded-xl">{selectedPm.lessonsLearned || "None recorded."}</p>
                  </div>
                </div>
              </div>

              {/* Incident Timeline construction */}
              <div className="border-t border-white/5 pt-6 space-y-4 text-xs">
                <h4 className="font-bold text-text-primary uppercase tracking-wider text-[10px]">Failure & Recovery Timeline</h4>
                
                {/* Timeline display */}
                <div className="space-y-3 bg-black/20 p-4 border border-white/5 rounded-xl">
                  {selectedPm.timeline && selectedPm.timeline.length > 0 ? (
                    selectedPm.timeline.map((event, idx) => (
                      <div key={idx} className="flex gap-4 items-start">
                        <span className="font-mono text-[10px] text-primary flex-shrink-0 mt-0.5">
                          {new Date(event.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        <div>
                          <strong className="text-text-primary">{event.event}</strong>
                          <p className="text-[11px] text-text-secondary mt-0.5">{event.description}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <span className="text-text-secondary/60 italic block">No timeline events constructed yet. Add one below.</span>
                  )}
                </div>

                {/* Add timeline event form */}
                <form onSubmit={handleAddTimelineEvent} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end p-4 bg-white/[0.01] border border-white/5 rounded-xl">
                  <div className="sm:col-span-1">
                    <label className="block text-[9px] font-bold text-text-secondary uppercase mb-1">Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={timelineTime}
                      onChange={(e) => setTimelineTime(e.target.value)}
                      className="w-full h-8 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-[10px]"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-[9px] font-bold text-text-secondary uppercase mb-1">Event Name</label>
                    <input
                      type="text"
                      required
                      value={timelineEventName}
                      onChange={(e) => setTimelineEventName(e.target.value)}
                      placeholder="e.g. CPU Load peak detected"
                      className="w-full h-8 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-[10px]"
                    />
                  </div>
                  <div className="sm:col-span-1 flex gap-2">
                    <div className="flex-grow">
                      <label className="block text-[9px] font-bold text-text-secondary uppercase mb-1">Description</label>
                      <input
                        type="text"
                        required
                        value={timelineDesc}
                        onChange={(e) => setTimelineDesc(e.target.value)}
                        placeholder="Details..."
                        className="w-full h-8 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-[10px]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-8 px-3 bg-primary hover:bg-primary-hover text-white rounded-lg text-[10px] font-bold flex items-center justify-center cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </form>
              </div>

              {/* Action Items management */}
              <div className="border-t border-white/5 pt-6 space-y-4 text-xs">
                <h4 className="font-bold text-text-primary uppercase tracking-wider text-[10px]">Action Items ({selectedPm.actionItems?.length || 0})</h4>

                <div className="space-y-2">
                  {selectedPm.actionItems && selectedPm.actionItems.length > 0 ? (
                    selectedPm.actionItems.map((item) => (
                      <div key={item._id} className="p-3 bg-white/[0.01] border border-white/5 rounded-xl flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-text-primary">{item.title}</span>
                            <button
                              onClick={() => handleToggleActionStatus(item)}
                              className={`text-[8px] px-2 py-0.5 rounded font-bold uppercase font-mono cursor-pointer border ${
                                item.status === "Completed" ? "bg-success/15 border-success/20 text-success" : item.status === "InProgress" ? "bg-warning/15 border-warning/20 text-warning" : "bg-white/5 border-white/5 text-text-secondary"
                              }`}
                            >
                              {item.status}
                            </button>
                          </div>
                          <p className="text-[10px] text-text-secondary mt-1">{item.description}</p>
                          <div className="flex gap-3 text-[9px] text-text-secondary/50 font-mono mt-2">
                            <span>Owner: {item.owner?.name || "Lead Engineer"}</span>
                            <span>Due: {new Date(item.dueDate).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteActionItem(item._id)}
                          className="p-1.5 bg-danger/10 hover:bg-danger/25 text-danger border border-danger/15 rounded-lg cursor-pointer transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <span className="text-text-secondary/60 italic block">No remediation action items mapped. Add one below.</span>
                  )}
                </div>

                {/* Add Action Item form */}
                <form onSubmit={handleAddActionItem} className="p-4 bg-white/[0.01] border border-white/5 rounded-xl space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-bold text-text-secondary uppercase mb-1">Title</label>
                      <input
                        type="text"
                        required
                        value={actionTitle}
                        onChange={(e) => setActionTitle(e.target.value)}
                        placeholder="e.g. Implement auto-scale policy"
                        className="w-full h-8 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-[10px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-text-secondary uppercase mb-1">Due Date</label>
                      <input
                        type="date"
                        required
                        value={actionDueDate}
                        onChange={(e) => setActionDueDate(e.target.value)}
                        className="w-full h-8 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-[10px]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-bold text-text-secondary uppercase mb-1">Owner</label>
                      <select
                        required
                        value={actionOwner}
                        onChange={(e) => setActionOwner(e.target.value)}
                        className="w-full h-8 px-2 bg-surface text-text-primary border border-white/5 rounded-lg text-[10px]"
                      >
                        <option value="">Select Owner...</option>
                        {users.map((u) => (
                          <option key={u._id} value={u._id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-text-secondary uppercase mb-1">Description (Optional)</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={actionDesc}
                          onChange={(e) => setActionDesc(e.target.value)}
                          placeholder="Action details..."
                          className="flex-grow h-8 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-[10px]"
                        />
                        <button
                          type="submit"
                          className="h-8 px-4 bg-primary hover:bg-primary-hover text-white rounded-lg text-[10px] font-bold flex items-center justify-center cursor-pointer flex-shrink-0"
                        >
                          Assign Item
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div className="glass-panel border border-white/5 rounded-2xl p-8 shadow-xl text-center text-text-secondary/60">
              <FileText className="h-10 w-10 mx-auto text-text-secondary/30 mb-2" />
              Select a root cause analysis report to inspect remediation details.
            </div>
          )}
        </div>
      </div>

      {/* Postmortem Draft Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel border border-white/5 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-display font-extrabold text-text-primary border-b border-white/5 pb-2">
              Draft Root Cause Analysis (RCA)
            </h3>

            <form onSubmit={handleCreatePostmortem} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Select Incident
                </label>
                <select
                  required
                  value={incidentId}
                  onChange={(e) => setIncidentId(e.target.value)}
                  className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                >
                  <option value="">Select Incident...</option>
                  {incidents.map((inc) => (
                    <option key={inc._id} value={inc._id}>
                      {inc.title} ({inc.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Report Title
                </label>
                <input
                  type="text"
                  required
                  value={pmTitle}
                  onChange={(e) => setPmTitle(e.target.value)}
                  placeholder="e.g. RCA-2026-06-24: Database Connection Peak Load"
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Executive Summary
                </label>
                <textarea
                  required
                  value={pmSummary}
                  onChange={(e) => setPmSummary(e.target.value)}
                  rows="2"
                  placeholder="High-level description of what occurred, detection mechanisms..."
                  className="block w-full px-3 py-2 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Root Cause Analysis
                </label>
                <textarea
                  required
                  value={pmRootCause}
                  onChange={(e) => setPmRootCause(e.target.value)}
                  rows="2"
                  placeholder="Underlying factors, why did this happen?"
                  className="block w-full px-3 py-2 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Outage Impact
                  </label>
                  <textarea
                    required
                    value={pmImpact}
                    onChange={(e) => setPmImpact(e.target.value)}
                    rows="2"
                    placeholder="Affected users, downtime..."
                    className="block w-full px-3 py-2 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Lessons Learned
                  </label>
                  <textarea
                    value={pmLessons}
                    onChange={(e) => setPmLessons(e.target.value)}
                    rows="2"
                    placeholder="Prevention steps for future sprints..."
                    className="block w-full px-3 py-2 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 border-t border-white/5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/5 text-text-secondary rounded-lg text-xs font-bold transition-all cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-[0_0_12px_rgba(37,99,255,0.25)]"
                >
                  Create Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostmortemsPage;
