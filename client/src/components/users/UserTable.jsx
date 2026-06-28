import React from "react";
import { Link } from "react-router-dom";
import RoleBadge from "../ui/RoleBadge";
import { Eye, Edit2, ShieldOff, CheckCircle } from "lucide-react";

const UserTable = ({ users = [], onEditRole, onToggleStatus, currentUser }) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString([], {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  const isAdminOrManager = ["Admin", "Manager"].includes(currentUser?.role);

  return (
    <div className="w-full glass-panel rounded-2xl border border-white/5 overflow-hidden shadow-2xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 bg-white/[0.01] text-text-secondary text-[10px] font-bold uppercase tracking-wider">
              <th className="py-4.5 px-6">User</th>
              <th className="py-4.5 px-6">Email</th>
              <th className="py-4.5 px-6">Role</th>
              <th className="py-4.5 px-6">Team</th>
              <th className="py-4.5 px-6">Status</th>
              <th className="py-4.5 px-6">Created Date</th>
              <th className="py-4.5 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm">
            {users.map((u) => {
              const initials = (u.name || "U")
                .split(" ")
                .map((n) => n[0])
                .join("")
                .substring(0, 2)
                .toUpperCase();

              const canEditThisUser =
                isAdminOrManager &&
                (currentUser.role === "Admin" || u.role !== "Admin") &&
                currentUser._id !== u._id;

              return (
                <tr
                  key={u._id}
                  className="group hover:bg-white/[0.02] transition-colors duration-200"
                >
                  {/* Name / Avatar */}
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border ${
                        u.isActive
                          ? "bg-primary/10 border-primary/20 text-primary"
                          : "bg-white/5 border-white/10 text-text-secondary"
                      }`}>
                        {initials}
                      </div>
                      <div className="text-left">
                        <Link
                          to={`/users/${u._id}`}
                          className="font-semibold text-text-primary group-hover:text-primary transition-colors cursor-pointer block"
                        >
                          {u.name}
                        </Link>
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="py-4 px-6 text-text-secondary font-mono text-xs select-text">
                    {u.email}
                  </td>

                  {/* Role */}
                  <td className="py-4 px-6">
                    <RoleBadge role={u.role} />
                  </td>

                  {/* Team */}
                  <td className="py-4 px-6 text-text-secondary font-medium">
                    {u.team?.name || u.team || (
                      <span className="text-text-secondary/40 italic text-xs">No Team</span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary font-semibold">
                      <span className={`w-2 h-2 rounded-full ${
                        u.isActive
                          ? "bg-success shadow-[0_0_8px_#22C55E]"
                          : "bg-text-secondary/40"
                      }`} />
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  {/* Created At */}
                  <td className="py-4 px-6 text-text-secondary text-xs">
                    {formatDate(u.createdAt)}
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/users/${u._id}`}
                        className="p-1.5 bg-white/5 hover:bg-primary/10 border border-white/5 hover:border-primary/20 text-text-secondary hover:text-primary rounded-lg transition-all duration-300 cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>

                      {canEditThisUser && (
                        <>
                          <button
                            onClick={() => onEditRole(u)}
                            className="p-1.5 bg-white/5 hover:bg-warning/10 border border-white/5 hover:border-warning/20 text-text-secondary hover:text-warning rounded-lg transition-all duration-300 cursor-pointer"
                            title="Edit Role"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          
                          <button
                            onClick={() => onToggleStatus(u)}
                            className={`p-1.5 border rounded-lg transition-all duration-300 cursor-pointer ${
                              u.isActive
                                ? "bg-white/5 hover:bg-danger/10 border-white/5 hover:border-danger/20 text-text-secondary hover:text-danger"
                                : "bg-white/5 hover:bg-success/10 border-white/5 hover:border-success/20 text-text-secondary hover:text-success"
                            }`}
                            title={u.isActive ? "Deactivate User" : "Activate User"}
                          >
                            {u.isActive ? <ShieldOff className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserTable;
