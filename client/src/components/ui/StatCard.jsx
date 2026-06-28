import React from "react";
import GlassCard from "./GlassCard";

const StatCard = ({ icon: Icon, title, value, subtext, type = "default", className = "" }) => {
  const borderColors = {
    default: "hover:border-primary/30",
    success: "hover:border-success/30",
    warning: "hover:border-warning/30",
    danger: "hover:border-danger/30"
  };

  const textColors = {
    default: "text-primary",
    success: "text-success",
    warning: "text-warning",
    danger: "text-danger"
  };

  return (
    <GlassCard
      interactive
      className={`relative overflow-hidden group ${borderColors[type]} ${className}`}
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-2xl group-hover:from-primary/10 transition-all duration-300" />
      
      <div className="flex items-center justify-between mb-4">
        <span className="text-text-secondary text-sm font-medium tracking-wide">{title}</span>
        {Icon && (
          <div className={`p-2 bg-white/5 rounded-lg ${textColors[type]} group-hover:scale-110 transition-transform duration-300`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      
      <div className="flex flex-col">
        <span className="text-3xl font-display font-semibold text-text-primary tracking-tight mb-1">
          {value}
        </span>
        {subtext && (
          <span className="text-xs text-text-secondary/80 font-normal">
            {subtext}
          </span>
        )}
      </div>
    </GlassCard>
  );
};

export default StatCard;
