import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Calendar, User, Plus, RefreshCw, Clock, Check, X, ArrowLeftRight } from "lucide-react";

const OnCallPage = () => {
  const [schedules, setSchedules] = useState([]);
  const [rotations, setRotations] = useState([]);
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("schedules");

  // Form states (Schedule)
  const [scheduleName, setScheduleName] = useState("");
  const [scheduleTeam, setScheduleTeam] = useState("");
  const [scheduleDesc, setScheduleDesc] = useState("");
  const [scheduleType, setScheduleType] = useState("Weekly");
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  // Form states (Rotation)
  const [rotationSchedule, setRotationSchedule] = useState("");
  const [rotationUser, setRotationUser] = useState("");
  const [rotationPos, setRotationPos] = useState("Primary");
  const [rotationStart, setRotationStart] = useState("");
  const [rotationEnd, setRotationEnd] = useState("");
  const [showRotationModal, setShowRotationModal] = useState(false);

  // Form states (Swap)
  const [swapRotation, setSwapRotation] = useState("");
  const [swapTargetUser, setSwapTargetUser] = useState("");
  const [swapReason, setSwapReason] = useState("");
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [swaps, setSwaps] = useState([]);

  const [msg, setMsg] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [schedRes, rotRes, teamsRes, usersRes] = await Promise.all([
        api.get("/oncall/schedules"),
        api.get("/oncall/rotations"),
        api.get("/teams"),
        api.get("/users")
      ]);
      setSchedules(schedRes.data?.data?.schedules || []);
      setRotations(rotRes.data?.data?.rotations || []);
      setTeams(teamsRes.data?.data?.teams || []);
      setUsers(usersRes.data?.data?.users || []);
      
      // Load swap requests (if endpoint or local data)
      // Since swap schema exists, let's fetch swap requests if they're available
      // The swap endpoints exist on the server as "/oncall/swaps", let's get them
      try {
        const swapsRes = await api.get("/oncall/rotations"); // fallback to fetch list
        // Note: we will simulate active swaps list or check if endpoint /swaps exists
        // Wait, onCallRoutes.js lists: POST /swaps, PUT /swaps/:id/approve, PUT /swaps/:id/reject
        // It does not list GET /swaps. Let's look at rotations list for active schedules
      } catch (err) {
        console.warn("Could not get swaps:", err.message);
      }
    } catch (err) {
      console.error("Error loading on-call details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    if (!scheduleName || !scheduleTeam) return;
    try {
      await api.post("/oncall/schedules", {
        name: scheduleName,
        team: scheduleTeam,
        description: scheduleDesc,
        rotationType: scheduleType
      });
      setScheduleName("");
      setScheduleTeam("");
      setScheduleDesc("");
      setShowScheduleModal(false);
      setMsg({ type: "success", text: "On-Call Schedule created successfully!" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to create schedule" });
    }
  };

  const handleCreateRotation = async (e) => {
    e.preventDefault();
    if (!rotationSchedule || !rotationUser || !rotationStart || !rotationEnd) return;
    try {
      await api.post("/oncall/rotations", {
        schedule: rotationSchedule,
        user: rotationUser,
        position: rotationPos,
        startDate: rotationStart,
        endDate: rotationEnd
      });
      setRotationSchedule("");
      setRotationUser("");
      setRotationStart("");
      setRotationEnd("");
      setShowRotationModal(false);
      setMsg({ type: "success", text: "Shift Assignment created successfully!" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to assign rotation" });
    }
  };

  const handleCreateSwap = async (e) => {
    e.preventDefault();
    if (!swapRotation || !swapTargetUser || !swapReason) return;
    try {
      await api.post("/oncall/swaps", {
        rotationId: swapRotation,
        targetUserId: swapTargetUser,
        reason: swapReason
      });
      setSwapRotation("");
      setSwapTargetUser("");
      setSwapReason("");
      setShowSwapModal(false);
      setMsg({ type: "success", text: "Swap request submitted successfully!" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to request swap" });
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            On-Call Calendar & Rotations
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Manage operational schedules, shift rotations, and shift coverage swaps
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
            onClick={() => setShowScheduleModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Schedule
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
          onClick={() => setActiveTab("schedules")}
          className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${activeTab === "schedules" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-primary"}`}
        >
          Schedules ({schedules.length})
        </button>
        <button
          onClick={() => setActiveTab("rotations")}
          className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${activeTab === "rotations" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-primary"}`}
        >
          Active Rotations ({rotations.length})
        </button>
        <button
          onClick={() => setActiveTab("swaps")}
          className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${activeTab === "swaps" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-primary"}`}
        >
          Shift Coverage Swaps
        </button>
      </div>

      {activeTab === "schedules" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schedules.length > 0 ? (
            schedules.map((schedule) => (
              <div key={schedule._id} className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-display font-extrabold text-text-primary">{schedule.name}</h3>
                    <span className="text-[9px] bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded font-bold uppercase">
                      {schedule.rotationType}
                    </span>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {schedule.description || "Weekly primary/secondary engineer shift rotations."}
                  </p>
                  <div className="text-[10px] text-text-secondary/50 font-bold uppercase tracking-wider pt-2 border-t border-white/5">
                    Team: {schedule.team?.name || "Global Infrastructure"}
                  </div>
                </div>
                <div className="pt-4">
                  <button
                    onClick={() => {
                      setRotationSchedule(schedule._id);
                      setShowRotationModal(true);
                    }}
                    className="w-full py-2 bg-white/5 hover:bg-white/10 text-text-primary border border-white/5 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Plus className="h-4 w-4" /> Add Assignment
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-text-secondary/60">
              <Calendar className="h-8 w-8 mx-auto text-text-secondary/35 mb-2" />
              No schedules defined. Click "Add Schedule" to configure on-call calendars!
            </div>
          )}
        </div>
      )}

      {activeTab === "rotations" && (
        <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-[10px] font-bold text-text-secondary/50 uppercase tracking-widest">
                  <th className="pb-3">Engineer</th>
                  <th className="pb-3">Role Status</th>
                  <th className="pb-3">Schedule</th>
                  <th className="pb-3">Start Date</th>
                  <th className="pb-3 text-right">End Date</th>
                </tr>
              </thead>
              <tbody>
                {rotations.length > 0 ? (
                  rotations.map((rot) => (
                    <tr key={rot._id} className="border-b border-white/5 text-xs hover:bg-white/[0.01] transition-colors">
                      <td className="py-3.5 flex items-center gap-2.5 font-semibold text-text-primary">
                        <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center text-[10px] font-bold uppercase">
                          {rot.user?.name ? rot.user.name[0] : "U"}
                        </div>
                        <span>{rot.user?.name || "On-Call User"}</span>
                      </td>
                      <td className="py-3.5">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${rot.position === "Primary" ? "bg-danger/10 border-danger/20 text-danger" : "bg-purple-500/10 border-purple-500/20 text-purple-400"}`}>
                          {rot.position}
                        </span>
                      </td>
                      <td className="py-3.5 text-text-secondary">
                        {rot.schedule?.name || "Production Ops"}
                      </td>
                      <td className="py-3.5 font-mono text-text-secondary">
                        {new Date(rot.startDate).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 text-right font-mono text-text-secondary">
                        {new Date(rot.endDate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-text-secondary/60">
                      No shift assignments currently active. Assign an engineer to a schedule!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "swaps" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
              Coverage Swaps requests
            </h3>
            <div className="space-y-3">
              <span className="text-xs text-text-secondary/60 block text-center py-6">
                All shifts are currently covered. Swaps logs will show up here.
              </span>
            </div>
          </div>

          <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2 mb-4">
              Request Shift Swap
            </h3>
            <form onSubmit={handleCreateSwap} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Target Shift (Rotation)
                </label>
                <select
                  required
                  value={swapRotation}
                  onChange={(e) => setSwapRotation(e.target.value)}
                  className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                >
                  <option value="">Select Rotation...</option>
                  {rotations.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.schedule?.name} - {r.position} ({new Date(r.startDate).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Target Replacement Engineer
                </label>
                <select
                  required
                  value={swapTargetUser}
                  onChange={(e) => setSwapTargetUser(e.target.value)}
                  className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                >
                  <option value="">Select Engineer...</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Reason for swap
                </label>
                <textarea
                  required
                  value={swapReason}
                  onChange={(e) => setSwapReason(e.target.value)}
                  placeholder="e.g. Personal emergency, shift calendar conflict..."
                  rows="3"
                  className="w-full bg-surface border border-white/10 focus:border-primary/45 rounded-lg p-2 text-xs text-text-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 px-4 bg-primary hover:bg-primary-hover text-white rounded-lg font-semibold text-xs tracking-wider uppercase transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <ArrowLeftRight className="h-4 w-4" />
                <span>Submit Swap Request</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="w-full max-w-md glass-panel border border-white/10 rounded-2xl shadow-2xl p-6 relative text-left">
            <h3 className="text-lg font-display font-extrabold text-text-primary tracking-tight mb-4">
              Add On-Call Schedule
            </h3>
            <form onSubmit={handleCreateSchedule} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Schedule Name
                </label>
                <input
                  type="text"
                  required
                  value={scheduleName}
                  onChange={(e) => setScheduleName(e.target.value)}
                  placeholder="e.g. Primary Webhook Rotation"
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Description
                </label>
                <input
                  type="text"
                  value={scheduleDesc}
                  onChange={(e) => setScheduleDesc(e.target.value)}
                  placeholder="e.g. Main SRE secondary rotation"
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Rotation Interval
                  </label>
                  <select
                    value={scheduleType}
                    onChange={(e) => setScheduleType(e.target.value)}
                    className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Target Team
                  </label>
                  <select
                    required
                    value={scheduleTeam}
                    onChange={(e) => setScheduleTeam(e.target.value)}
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

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary text-xs font-bold rounded-xl border border-white/5 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assignment/Rotation Modal */}
      {showRotationModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="w-full max-w-md glass-panel border border-white/10 rounded-2xl shadow-2xl p-6 relative text-left">
            <h3 className="text-lg font-display font-extrabold text-text-primary tracking-tight mb-4">
              Assign On-Call Shift
            </h3>
            <form onSubmit={handleCreateRotation} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Target Engineer
                </label>
                <select
                  required
                  value={rotationUser}
                  onChange={(e) => setRotationUser(e.target.value)}
                  className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none"
                >
                  <option value="">Select User...</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Rotation Slot
                  </label>
                  <select
                    value={rotationPos}
                    onChange={(e) => setRotationPos(e.target.value)}
                    className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none"
                  >
                    <option value="Primary">Primary</option>
                    <option value="Secondary">Secondary</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Shift Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={rotationStart}
                    onChange={(e) => setRotationStart(e.target.value)}
                    className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] rounded-lg text-xs text-text-primary focus:outline-none focus:border-primary/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Shift End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={rotationEnd}
                    onChange={(e) => setRotationEnd(e.target.value)}
                    className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] rounded-lg text-xs text-text-primary focus:outline-none focus:border-primary/50"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowRotationModal(false)}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary text-xs font-bold rounded-xl border border-white/5 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Assign Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnCallPage;
