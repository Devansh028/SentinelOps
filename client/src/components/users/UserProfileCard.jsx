import React from "react";
import RoleBadge from "../ui/RoleBadge";
import { Mail, Calendar, Shield, Award, CheckCircle, Clock } from "lucide-react";

const UserProfileCard = ({ user, stats }) => {
  const initials = (user.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString([], {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const displayStats = stats || {
    assignedIncidents: 0,
    resolvedIncidents: 0,
    avgResolutionTime: 0
  };

  const formatTtr = (seconds) => {
    if (!seconds) return "0 mins";
    const mins = Math.round(seconds / 60);
    if (mins < 60) return `${mins} mins`;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m`;
  };

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
      
      {/* Col 1: Main User Profile Card */}
      <div className="glass-panel border border-white/5 rounded-2xl p-6 flex flex-col items-center text-center shadow-2xl relative">
        <span className={`absolute top-4 right-4 w-2.5 h-2.5 rounded-full ${
          user.isActive ? "bg-success shadow-[0_0_8px_#22C55E]" : "bg-text-secondary/40"
        }`} />

        {/* Initials Avatar */}
        <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/25 text-primary flex items-center justify-center font-bold text-2xl shadow-[0_0_20px_rgba(37,99,255,0.15)] mb-4">
          {initials}
        </div>

        <h2 className="text-xl font-display font-extrabold text-text-primary truncate w-full">
          {user.name}
        </h2>
        <p className="text-text-secondary text-xs truncate w-full mt-1 font-mono">{user.email}</p>

        <div className="mt-5 w-full pt-5 border-t border-white/5 space-y-4 text-left">
          {/* Role */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-text-secondary font-semibold">User Role</span>
            <RoleBadge role={user.role} />
          </div>

          {/* Assigned Team */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-text-secondary font-semibold">Assigned Team</span>
            <span className="text-xs font-bold text-text-primary">
              {user.team?.name || "No Team"}
            </span>
          </div>

          {/* Member Since */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-text-secondary font-semibold flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 opacity-60" />
              Member Since
            </span>
            <span className="text-xs font-semibold text-text-primary">
              {formatDate(user.createdAt)}
            </span>
          </div>
        </div>
      </div>

      {/* Col 2 & 3: Statistics Dashboard Grid */}
      <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Assigned */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 flex flex-col justify-between shadow-2xl relative hover:border-primary/20 transition-all duration-300">
          <div className="p-2 bg-primary/10 border border-primary/20 text-primary rounded-xl w-10 h-10 flex items-center justify-center shadow-[0_0_12px_rgba(37,99,255,0.1)]">
            <Shield className="h-5 w-5" />
          </div>
          <div className="mt-6">
            <span className="text-3xl font-display font-extrabold text-text-primary block">
              {displayStats.assignedIncidents}
            </span>
            <span className="text-xs text-text-secondary font-semibold mt-1 block">
              Assigned Incidents
            </span>
          </div>
        </div>

        {/* Resolved */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 flex flex-col justify-between shadow-2xl relative hover:border-success/20 transition-all duration-300">
          <div className="p-2 bg-success/10 border border-success/20 text-success rounded-xl w-10 h-10 flex items-center justify-center shadow-[0_0_12px_rgba(34,197,94,0.1)]">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div className="mt-6">
            <span className="text-3xl font-display font-extrabold text-text-primary block">
              {displayStats.resolvedIncidents}
            </span>
            <span className="text-xs text-text-secondary font-semibold mt-1 block">
              Resolved Incidents
            </span>
          </div>
        </div>

        {/* Average MTTR */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 flex flex-col justify-between shadow-2xl relative hover:border-warning/20 transition-all duration-300">
          <div className="p-2 bg-warning/10 border border-warning/20 text-warning rounded-xl w-10 h-10 flex items-center justify-center shadow-[0_0_12px_rgba(245,158,11,0.1)]">
            <Clock className="h-5 w-5" />
          </div>
          <div className="mt-6">
            <span className="text-3xl font-display font-extrabold text-text-primary block">
              {formatTtr(displayStats.avgResolutionTime)}
            </span>
            <span className="text-xs text-text-secondary font-semibold mt-1 block">
              Average Resolve Time
            </span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default UserProfileCard;
