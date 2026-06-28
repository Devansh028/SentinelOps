import React from "react";
import { Link } from "react-router-dom";
import GlassCard from "../ui/GlassCard";
import RoleBadge from "../ui/RoleBadge";
import { Mail, Shield, Users } from "lucide-react";

const UserCard = ({ user }) => {
  const initials = (user.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <Link to={`/users/${user._id}`} className="block group">
      <GlassCard
        hoverEffect={true}
        className="h-full flex flex-col items-center text-center p-6 border border-white/5 hover:border-primary/20 relative"
      >
        {/* Status Dot */}
        <span className={`absolute top-4 right-4 w-2 h-2 rounded-full ${
          user.isActive ? "bg-success shadow-[0_0_8px_#22C55E]" : "bg-text-secondary/40"
        }`} />

        {/* User Initials Circle */}
        <div className={`w-16 h-16 rounded-full flex items-center justify-center font-bold text-lg border mb-4 ${
          user.isActive
            ? "bg-primary/10 border-primary/20 text-primary shadow-[0_0_15px_rgba(37,99,255,0.1)] group-hover:bg-primary/15"
            : "bg-white/5 border-white/10 text-text-secondary"
        } transition-all duration-300`}>
          {initials}
        </div>

        {/* Name and Email */}
        <h4 className="font-display font-bold text-text-primary text-base group-hover:text-primary transition-colors truncate w-full">
          {user.name}
        </h4>
        
        <p className="text-text-secondary text-xs truncate w-full mt-1 flex items-center justify-center gap-1">
          <Mail className="h-3.5 w-3.5 opacity-60" />
          <span className="truncate">{user.email}</span>
        </p>

        {/* Badges Panel */}
        <div className="flex flex-col items-center gap-2.5 mt-5 w-full pt-4 border-t border-white/5">
          <RoleBadge role={user.role} />
          
          <span className="text-xs font-semibold text-text-secondary flex items-center gap-1 truncate max-w-full">
            <Users className="h-3.5 w-3.5 text-text-secondary/60" />
            <span className="truncate">{user.team?.name || "No Team Assigned"}</span>
          </span>
        </div>
      </GlassCard>
    </Link>
  );
};

export default UserCard;
