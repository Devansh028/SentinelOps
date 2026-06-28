import React from "react";
import { Link } from "react-router-dom";
import GlassCard from "../ui/GlassCard";
import { Users, User, ShieldAlert, ArrowRight } from "lucide-react";

const TeamCard = ({ team, activeIncidentsCount = 0 }) => {
  return (
    <Link to={`/teams/${team._id}`} className="block group">
      <GlassCard
        hoverEffect={true}
        className="h-full flex flex-col justify-between border border-white/5 hover:border-primary/20 p-6 relative overflow-hidden"
      >
        {/* Status Indicator */}
        <span className={`absolute top-4 right-4 w-2 h-2 rounded-full ${
          team.isActive !== false ? "bg-success shadow-[0_0_8px_#22C55E]" : "bg-text-secondary/40"
        }`} />

        <div className="space-y-4">
          {/* Header */}
          <div className="text-left">
            <h3 className="text-lg font-display font-extrabold text-text-primary group-hover:text-primary transition-colors duration-300 truncate w-full">
              {team.name}
            </h3>
            <p className="text-text-secondary text-xs line-clamp-2 mt-1 min-h-[32px] leading-relaxed">
              {team.description || "No description provided."}
            </p>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/5 text-left">
            {/* Team Lead */}
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary flex items-center gap-1">
                <User className="h-3 w-3 opacity-60" /> Lead
              </span>
              <span className="text-xs font-semibold text-text-primary truncate block">
                {team.teamLead?.name || "No Lead Assigned"}
              </span>
            </div>

            {/* Member Count */}
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary flex items-center gap-1">
                <Users className="h-3 w-3 opacity-60" /> Members
              </span>
              <span className="text-xs font-semibold text-text-primary">
                {team.memberCount || team.members?.length || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom row: active incidents & link chevron */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
          <div className="flex items-center gap-1.5 text-xs text-text-secondary">
            <ShieldAlert className={`h-4 w-4 ${activeIncidentsCount > 0 ? "text-danger animate-pulse" : "opacity-60"}`} />
            <span className="font-semibold">
              <span className={activeIncidentsCount > 0 ? "text-text-primary font-bold" : ""}>
                {activeIncidentsCount}
              </span>{" "}
              Active Incidents
            </span>
          </div>

          <div className="text-text-secondary/60 group-hover:text-primary transition-all duration-300 group-hover:translate-x-1">
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>

      </GlassCard>
    </Link>
  );
};

export default TeamCard;
