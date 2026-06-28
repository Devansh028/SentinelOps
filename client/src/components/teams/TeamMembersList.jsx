import React from "react";
import RoleBadge from "../ui/RoleBadge";
import { UserMinus, Award, ShieldAlert, Star } from "lucide-react";

const TeamMembersList = ({ members = [], teamLeadId, onRemoveMember, onAssignLead, currentUser }) => {
  const isAdminOrManager = ["Admin", "Manager"].includes(currentUser?.role);

  if (members.length === 0) {
    return (
      <div className="glass-panel border border-white/5 rounded-2xl p-8 text-center text-text-secondary/60">
        <Users className="h-8 w-8 mx-auto mb-2 opacity-40" />
        <p className="text-sm">No members registered in this team yet.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
      <div className="px-6 py-4 border-b border-white/5 bg-white/[0.01] flex items-center justify-between">
        <h3 className="font-display font-semibold text-sm text-text-primary">Team Members Roster</h3>
        <span className="text-xs px-2 py-0.5 bg-primary/10 border border-primary/20 text-primary rounded-full font-bold">
          {members.length} Members
        </span>
      </div>

      <div className="divide-y divide-white/5">
        {members.map((member) => {
          const isLead = teamLeadId?.toString() === member._id?.toString();
          const initials = (member.name || "U")
            .split(" ")
            .map((n) => n[0])
            .join("")
            .substring(0, 2)
            .toUpperCase();

          const canManage = isAdminOrManager && currentUser._id !== member._id;

          return (
            <div
              key={member._id}
              className="flex items-center justify-between p-4 hover:bg-white/[0.01] transition-all duration-200 gap-4"
            >
              <div className="flex items-center gap-3">
                {/* Initials Circle */}
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border ${
                  isLead
                    ? "bg-warning/15 border-warning/30 text-warning shadow-[0_0_15px_rgba(245,158,11,0.15)] animate-pulse"
                    : member.isActive ? "bg-primary/10 border-primary/20 text-primary" : "bg-white/5 border-white/10 text-text-secondary"
                }`}>
                  {initials}
                </div>

                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-text-primary text-sm hover:text-primary transition-colors cursor-pointer">
                      {member.name}
                    </span>
                    {isLead && (
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-warning bg-warning/10 px-1.5 py-0.2 rounded border border-warning/20 uppercase tracking-wider">
                        <Star className="h-2.5 w-2.5 fill-current" /> Lead
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-text-secondary font-mono block mt-0.5">
                    {member.email}
                  </span>
                </div>
              </div>

              {/* Badges and Actions */}
              <div className="flex items-center gap-4">
                <RoleBadge role={member.role} className="hidden sm:inline-flex" />

                {/* Status indicator */}
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-text-secondary font-semibold">
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    member.isActive ? "bg-success" : "bg-text-secondary/40"
                  }`} />
                  {member.isActive ? "Active" : "Inactive"}
                </span>

                {/* Actions */}
                {canManage && (
                  <div className="flex items-center gap-1 border-l border-white/5 pl-4">
                    {/* Make Lead */}
                    {!isLead && member.isActive && (
                      <button
                        onClick={() => onAssignLead(member._id)}
                        className="p-1.5 hover:bg-warning/10 text-text-secondary hover:text-warning rounded-lg border border-transparent hover:border-warning/20 transition-all duration-200 cursor-pointer"
                        title="Promote to Team Lead"
                      >
                        <Award className="h-4 w-4" />
                      </button>
                    )}

                    {/* Remove Member */}
                    <button
                      onClick={() => onRemoveMember(member)}
                      className="p-1.5 hover:bg-danger/10 text-text-secondary hover:text-danger rounded-lg border border-transparent hover:border-danger/20 transition-all duration-200 cursor-pointer"
                      title="Remove from Team"
                    >
                      <UserMinus className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TeamMembersList;
