import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateUser } from "../../redux/slices/userSlice";
import { X, AlertCircle } from "lucide-react";

const AssignRoleModal = ({ isOpen, onClose, user, onSuccess }) => {
  const dispatch = useDispatch();
  const loading = useSelector((state) => state.users.loading);
  const currentUser = useSelector((state) => state.auth.user);

  const [role, setRole] = useState("Developer");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && user) {
      setRole(user.role || "Developer");
      setIsActive(user.isActive !== false);
      setError(null);
    }
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Manager cannot promote to Admin
    if (currentUser.role === "Manager" && role === "Admin") {
      setError("Forbidden: Managers cannot assign Admin roles.");
      return;
    }

    const payload = {
      role,
      isActive
    };

    const res = await dispatch(updateUser({ id: user._id, userData: payload }));
    if (updateUser.fulfilled.match(res)) {
      if (onSuccess) onSuccess(res.payload);
      onClose();
    } else {
      setError(res.payload || "Failed to update user profile.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      {/* Modal Box */}
      <div className="w-full max-w-md bg-secondary-bg border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-white/5 bg-white/[0.01]">
          <h3 className="text-lg font-display font-bold text-text-primary">Manage Access: {user.name}</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/5 rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left">
          {error && (
            <div className="px-4 py-3 bg-danger/10 border border-danger/25 text-danger text-xs rounded-xl flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Role selection */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-secondary">System Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-surface text-text-primary border border-white/5 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary/45 cursor-pointer"
            >
              {currentUser.role === "Admin" && (
                <option value="Admin">Admin (Full Access & RBAC Controls)</option>
              )}
              <option value="Manager">Manager (Escalate & Team Operations)</option>
              <option value="OnCallEngineer">On-Call Engineer (Triage & TTR Action)</option>
              <option value="Developer">Developer (Triage & Acknowledge)</option>
              <option value="Viewer">Viewer (Read-Only Telemetry)</option>
            </select>
          </div>

          {/* Active status toggle checkbox */}
          <div className="flex items-center gap-3 py-3 border-t border-white/5 mt-4">
            <input
              type="checkbox"
              id="isActiveToggle"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded border-white/10 bg-surface accent-primary focus:ring-primary/20 text-primary cursor-pointer"
            />
            <div className="text-left">
              <label htmlFor="isActiveToggle" className="text-xs font-semibold text-text-primary cursor-pointer block">
                Active Member Status
              </label>
              <span className="text-[10px] text-text-secondary">
                Deactivated users cannot authenticate or access dashboard reports
              </span>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/5 bg-white/[0.01] flex justify-end gap-3">
          <button
            onClick={onClose}
            type="button"
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary text-xs font-semibold rounded-xl border border-white/5 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            type="submit"
            className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl transition-all duration-300 disabled:opacity-40 cursor-pointer shadow-[0_0_15px_rgba(37,99,255,0.25)]"
          >
            {loading ? "Saving..." : "Save Settings"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default AssignRoleModal;
