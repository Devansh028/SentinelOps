import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Users, Plus, Trash2, ShieldAlert, Award, Star, RefreshCw, UserMinus, UserPlus, Info } from "lucide-react";

const TeamsPage = () => {
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [msg, setMsg] = useState(null);

  // Modals / Form State
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamDesc, setNewTeamDesc] = useState("");
  const [selectedUserToAdd, setSelectedUserToAdd] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [teamsRes, usersRes] = await Promise.all([
        api.get("/teams"),
        api.get("/users").catch(err => {
          console.warn("User query restricted:", err.message);
          return { data: { data: { users: [] } } };
        })
      ]);
      const fetchedTeams = teamsRes.data?.data?.teams || [];
      setTeams(fetchedTeams);
      setUsers(usersRes.data?.data?.users || []);
      
      // Keep selected team active if it was open
      if (selectedTeam) {
        const updated = fetchedTeams.find(t => t._id === selectedTeam._id);
        setSelectedTeam(updated || fetchedTeams[0] || null);
      } else if (fetchedTeams.length > 0) {
        setSelectedTeam(fetchedTeams[0]);
      }
    } catch (err) {
      console.error("Error loading team directory:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;

    try {
      const payload = {
        name: newTeamName,
        description: newTeamDesc,
        teamLead: selectedLeadId || undefined
      };
      await api.post("/teams", payload);
      setNewTeamName("");
      setNewTeamDesc("");
      setSelectedLeadId("");
      setShowAddTeamModal(false);
      setMsg({ type: "success", text: "New engineering team registered successfully!" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to create team" });
    }
  };

  const handleDeleteTeam = async (id) => {
    if (!window.confirm("Are you sure you want to delete this team? All assignments will be unlinked.")) return;
    try {
      await api.delete(`/teams/${id}`);
      setSelectedTeam(null);
      setMsg({ type: "success", text: "Team deleted successfully" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: "Failed to delete team source" });
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedTeam || !selectedUserToAdd) return;

    try {
      await api.post(`/teams/${selectedTeam._id}/members`, { userId: selectedUserToAdd });
      setSelectedUserToAdd("");
      setMsg({ type: "success", text: "Team member added successfully" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to add member" });
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!selectedTeam) return;
    if (!window.confirm("Are you sure you want to remove this member from the team?")) return;

    try {
      await api.delete(`/teams/${selectedTeam._id}/members/${userId}`);
      setMsg({ type: "success", text: "Member removed from team" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: "Failed to remove member" });
    }
  };

  const handleAssignLead = async (userId) => {
    if (!selectedTeam) return;
    try {
      await api.put(`/teams/${selectedTeam._id}/lead`, { teamLeadId: userId });
      setMsg({ type: "success", text: "Team lead assigned successfully" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to assign team lead" });
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            Engineering Teams Directory
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Manage incident response units, assign on-call engineers, and analyze SLA resolution times by team
          </p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddTeamModal(true)}
            className="px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_12px_rgba(37,99,255,0.25)]"
          >
            <Plus className="h-4 w-4" />
            <span>Register Team</span>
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
        {/* Teams List (Left Panel) */}
        <div className="lg:col-span-1 glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
            Active Units
          </h3>

          <div className="space-y-3">
            {loading ? (
              <span className="text-xs text-text-secondary">Loading teams...</span>
            ) : teams.length > 0 ? (
              teams.map((t) => (
                <button
                  key={t._id}
                  onClick={() => setSelectedTeam(t)}
                  className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer block ${
                    selectedTeam?._id === t._id 
                      ? "bg-primary/10 border-primary/45 shadow-[0_0_15px_rgba(37,99,255,0.1)]" 
                      : "bg-white/[0.01] border-white/5 hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-text-primary block">{t.name}</span>
                    <span className="text-[9px] bg-white/5 text-text-secondary px-2 py-0.5 rounded font-bold uppercase font-mono">
                      {t.members?.length || 0} Members
                    </span>
                  </div>
                  <p className="text-[11px] text-text-secondary/75 line-clamp-2 mt-2 leading-relaxed">
                    {t.description || "Production infrastructure SRE response unit."}
                  </p>
                  {t.teamLead && (
                    <div className="flex items-center gap-1.5 mt-3 text-[10px] text-text-secondary font-mono">
                      <Star className="h-3 w-3 text-warning fill-current" />
                      <span>Lead: {t.teamLead.name}</span>
                    </div>
                  )}
                </button>
              ))
            ) : (
              <div className="text-center py-8 text-text-secondary/60 text-xs">
                <Users className="h-8 w-8 mx-auto text-text-secondary/35 mb-2" />
                No teams registered. Let's create your first team.
              </div>
            )}
          </div>
        </div>

        {/* Selected Team Details (Right Panel) */}
        <div className="lg:col-span-2 space-y-6">
          {selectedTeam ? (
            <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
                <div>
                  <h2 className="text-xl font-display font-extrabold text-text-primary">{selectedTeam.name}</h2>
                  <p className="text-xs text-text-secondary mt-1">{selectedTeam.description || "No description provided."}</p>
                </div>
                <button
                  onClick={() => handleDeleteTeam(selectedTeam._id)}
                  className="px-3.5 py-2 bg-danger/10 hover:bg-danger/25 text-danger border border-danger/20 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Delete Team
                </button>
              </div>

              {/* Add Member form */}
              <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl space-y-4">
                <h4 className="text-xs font-bold text-text-primary uppercase flex items-center gap-1.5">
                  <UserPlus className="h-4 w-4 text-primary" /> Add Team Member
                </h4>
                <form onSubmit={handleAddMember} className="flex flex-col sm:flex-row gap-3">
                  <select
                    required
                    value={selectedUserToAdd}
                    onChange={(e) => setSelectedUserToAdd(e.target.value)}
                    className="flex-grow h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                  >
                    <option value="">Select User...</option>
                    {users
                      .filter((u) => !selectedTeam.members?.some((m) => m._id === u._id))
                      .map((u) => (
                        <option key={u._id} value={u._id}>
                          {u.name} ({u.email})
                        </option>
                      ))}
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 h-10 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Add to Team</span>
                  </button>
                </form>
              </div>

              {/* Members List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-text-primary uppercase">Team Personnel ({selectedTeam.members?.length || 0})</h4>
                
                <div className="space-y-2">
                  {selectedTeam.members && selectedTeam.members.length > 0 ? (
                    selectedTeam.members.map((member) => {
                      const isLead = selectedTeam.teamLead?._id === member._id;
                      return (
                        <div key={member._id} className="p-3.5 bg-white/[0.01] border border-white/5 rounded-xl flex justify-between items-center hover:border-white/10 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-primary text-xs uppercase">
                              {member.name ? member.name.substring(0, 2) : "OP"}
                            </div>
                            <div>
                              <span className="text-xs font-bold text-text-primary block flex items-center gap-1.5">
                                {member.name}
                                {isLead && (
                                  <span className="inline-flex items-center gap-1 text-[8px] bg-warning/15 border border-warning/20 text-warning px-1.5 py-0.5 rounded font-bold uppercase">
                                    <Star className="h-2 w-2 fill-current" /> Lead
                                  </span>
                                )}
                              </span>
                              <span className="text-[10px] text-text-secondary block font-mono">{member.email}</span>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            {!isLead && (
                              <button
                                onClick={() => handleAssignLead(member._id)}
                                className="px-2.5 py-1.5 bg-warning/10 hover:bg-warning/20 text-warning border border-warning/15 rounded-lg text-[9px] font-bold uppercase cursor-pointer transition-colors"
                              >
                                Set Lead
                              </button>
                            )}
                            <button
                              onClick={() => handleRemoveMember(member._id)}
                              className="p-1.5 bg-danger/10 hover:bg-danger/25 text-danger border border-danger/15 rounded-lg cursor-pointer transition-colors"
                              title="Remove Member"
                            >
                              <UserMinus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <span className="text-xs text-text-secondary/65 block text-center py-4">No members assigned yet. Use form above to add engineers.</span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel border border-white/5 rounded-2xl p-8 shadow-xl text-center text-text-secondary/60">
              <Info className="h-10 w-10 mx-auto text-text-secondary/30 mb-2" />
              Select an engineering team SRE unit to configure members and leads.
            </div>
          )}
        </div>
      </div>

      {/* Register Team Modal */}
      {showAddTeamModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel border border-white/5 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl relative">
            <h3 className="text-lg font-display font-extrabold text-text-primary border-b border-white/5 pb-2">
              Register Engineering Team
            </h3>

            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Team Identifier Name
                </label>
                <input
                  type="text"
                  required
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="e.g. Core Database Operations"
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  SRE Description
                </label>
                <textarea
                  value={newTeamDesc}
                  onChange={(e) => setNewTeamDesc(e.target.value)}
                  rows="3"
                  placeholder="Responsibilities, service ownership scopes..."
                  className="block w-full px-3 py-2 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Initial Team Lead
                </label>
                <select
                  value={selectedLeadId}
                  onChange={(e) => setSelectedLeadId(e.target.value)}
                  className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                >
                  <option value="">Select Lead...</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 border-t border-white/5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddTeamModal(false)}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/5 text-text-secondary rounded-lg text-xs font-bold transition-all cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-[0_0_12px_rgba(37,99,255,0.25)]"
                >
                  Save Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamsPage;
