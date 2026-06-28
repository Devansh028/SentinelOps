import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import api from "../../services/api";
import { checkAuth } from "../../redux/slices/authSlice";
import { User, Shield, Key, Eye, UserX, RefreshCw, Trash2, Edit2, ShieldAlert } from "lucide-react";

const SettingsPage = () => {
  const currentUser = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();

  const [activeTab, setActiveTab] = useState("profile");
  const [msg, setMsg] = useState(null);

  // Profile Form state
  const [profileName, setProfileName] = useState("");
  const [profileAvatar, setProfileAvatar] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(false);

  // User list state (Admin/Manager)
  const [usersList, setUsersList] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [newRole, setNewRole] = useState("Viewer");

  // Sync profile details when currentUser changes
  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name || "");
      setProfileAvatar(currentUser.avatar || "");
    }
  }, [currentUser]);

  const loadUsers = async () => {
    if (currentUser?.role !== "Admin" && currentUser?.role !== "Manager") return;
    setLoadingUsers(true);
    try {
      const res = await api.get("/users");
      setUsersList(res.data?.data?.users || []);
    } catch (err) {
      console.error("Error fetching users list:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (activeTab === "users") {
      loadUsers();
    }
  }, [activeTab]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!profileName.trim()) return;

    setLoadingProfile(true);
    setMsg(null);
    try {
      await api.put(`/users/${currentUser._id}`, {
        name: profileName,
        avatar: profileAvatar
      });
      setMsg({ type: "success", text: "Profile updated successfully!" });
      dispatch(checkAuth());
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to update profile" });
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleToggleActive = async (userObj) => {
    try {
      await api.put(`/users/${userObj._id}`, { isActive: !userObj.isActive });
      setMsg({ type: "success", text: `User active status toggled for ${userObj.name}` });
      loadUsers();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to update status" });
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to deactivate/soft-delete this user account?")) return;
    try {
      await api.delete(`/users/${id}`);
      setMsg({ type: "success", text: "User deactivated successfully" });
      loadUsers();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to delete user" });
    }
  };

  const handleOpenRoleModal = (userObj) => {
    setSelectedUser(userObj);
    setNewRole(userObj.role || "Viewer");
    setShowRoleModal(true);
  };

  const handleSaveRole = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      await api.put(`/users/${selectedUser._id}`, { role: newRole });
      setShowRoleModal(false);
      setMsg({ type: "success", text: `Role updated to ${newRole} for ${selectedUser.name}` });
      loadUsers();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to assign role" });
    }
  };

  return (
    <div className="space-y-6 text-left max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
          System Settings & Control
        </h1>
        <p className="text-text-secondary text-sm mt-1">
          Configure security credentials, manage team access privileges, and assign user roles
        </p>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl text-xs font-semibold border ${msg.type === "success" ? "bg-success/10 border-success/20 text-success" : "bg-danger/10 border-danger/20 text-danger"}`}>
          {msg.text}
        </div>
      )}

      {/* Settings Navigation Tabs */}
      <div className="flex gap-4 border-b border-white/5 pb-px">
        <button
          onClick={() => setActiveTab("profile")}
          className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${
            activeTab === "profile" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-primary"
          }`}
        >
          Profile Settings
        </button>
        
        {(currentUser?.role === "Admin" || currentUser?.role === "Manager") && (
          <button
            onClick={() => setActiveTab("users")}
            className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-colors ${
              activeTab === "users" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            User Access Management
          </button>
        )}
      </div>

      {/* Profile Settings Tab */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-6">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
              Personal Information
            </h3>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={currentUser?.email || ""}
                    className="block w-full h-10 px-3 bg-white/[0.01] border border-white/5 rounded-lg text-xs text-text-secondary focus:outline-none cursor-not-allowed font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Avatar / Profile Picture URL
                </label>
                <input
                  type="text"
                  value={profileAvatar}
                  onChange={(e) => setProfileAvatar(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loadingProfile}
                className="py-2 px-4 bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white rounded-lg font-semibold text-xs tracking-wider uppercase transition-colors cursor-pointer shadow-[0_0_12px_rgba(37,99,255,0.2)]"
              >
                {loadingProfile ? "Saving changes..." : "Save Changes"}
              </button>
            </form>
          </div>

          {/* Quick profile info card */}
          <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl flex flex-col items-center text-center space-y-4">
            <div className="h-20 w-20 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center font-bold text-primary text-3xl uppercase overflow-hidden">
              {profileAvatar ? (
                <img src={profileAvatar} alt={currentUser?.name} className="h-full w-full object-cover" />
              ) : (
                currentUser?.name?.substring(0, 2)
              )}
            </div>
            <div>
              <h4 className="text-sm font-bold text-text-primary">{currentUser?.name}</h4>
              <span className="text-[10px] text-text-secondary block font-mono mt-1">{currentUser?.email}</span>
            </div>
            <div className="w-full border-t border-white/5 pt-4">
              <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold block">Assigned Security Role</span>
              <span className="inline-flex items-center gap-1 mt-2 text-xs bg-primary/10 border border-primary/20 text-primary px-3 py-1 rounded-full font-bold uppercase font-mono">
                <Shield className="h-3 w-3" />
                {currentUser?.role}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* User Access Management Tab */}
      {activeTab === "users" && (
        <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary">
              System Personnel Registry
            </h3>
            <button
              onClick={loadUsers}
              className="p-2.5 bg-white/5 hover:bg-white/10 text-text-secondary rounded-xl cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-[10px] font-bold text-text-secondary/50 uppercase tracking-widest">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">System Role</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadingUsers ? (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-text-secondary">Querying registry...</td>
                  </tr>
                ) : usersList.length > 0 ? (
                  usersList.map((userObj) => (
                    <tr key={userObj._id} className="border-b border-white/5 text-xs hover:bg-white/[0.01]">
                      <td className="py-4 font-semibold text-text-primary">{userObj.name}</td>
                      <td className="py-4 font-mono text-text-secondary">{userObj.email}</td>
                      <td className="py-4 font-mono font-bold uppercase text-primary text-[10px]">
                        {userObj.role}
                      </td>
                      <td className="py-4">
                        <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${userObj.isActive ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}>
                          {userObj.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td className="py-4 text-right space-x-1">
                        <button
                          onClick={() => handleOpenRoleModal(userObj)}
                          className="p-1.5 bg-white/5 hover:bg-white/10 text-text-primary rounded-lg border border-white/5 cursor-pointer"
                          title="Change Role"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleActive(userObj)}
                          className={`p-1.5 rounded-lg border cursor-pointer ${
                            userObj.isActive 
                              ? "bg-danger/10 hover:bg-danger/25 text-danger border-danger/15" 
                              : "bg-success/10 hover:bg-success/20 text-success border-success/15"
                          }`}
                          title={userObj.isActive ? "Deactivate User" : "Activate User"}
                        >
                          <UserX className="h-3.5 w-3.5" />
                        </button>
                        {currentUser?.role === "Admin" && (
                          <button
                            onClick={() => handleDeleteUser(userObj._id)}
                            className="p-1.5 bg-danger/10 hover:bg-danger/25 text-danger border border-danger/15 rounded-lg cursor-pointer"
                            title="Soft Delete User"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-text-secondary/65">No accounts found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Role Assignment Modal */}
      {showRoleModal && selectedUser && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel border border-white/5 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl relative">
            <h3 className="text-lg font-display font-extrabold text-text-primary border-b border-white/5 pb-2">
              Assign System Role
            </h3>

            <div className="p-3 bg-white/[0.01] border border-white/5 rounded-xl flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-primary uppercase">
                {selectedUser.name?.substring(0, 2)}
              </div>
              <div>
                <span className="text-xs font-bold text-text-primary block">{selectedUser.name}</span>
                <span className="text-[10px] text-text-secondary block font-mono">{selectedUser.email}</span>
              </div>
            </div>

            <form onSubmit={handleSaveRole} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Target Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                >
                  <option value="Admin">Admin (Full Control)</option>
                  <option value="Manager">Manager (Team Leader)</option>
                  <option value="OnCallEngineer">On-Call Engineer</option>
                  <option value="Viewer">Viewer (Read-only)</option>
                </select>
              </div>

              <div className="flex gap-3 border-t border-white/5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/5 text-text-secondary rounded-lg text-xs font-bold transition-all cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-[0_0_12px_rgba(37,99,255,0.25)]"
                >
                  Save Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
