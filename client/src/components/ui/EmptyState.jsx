import React from "react";
import { Database } from "lucide-react";

const EmptyState = ({ icon: Icon = Database, title = "No data available", description = "Try adjusting your filters or query parameters.", action, className = "" }) => {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 glass-panel rounded-xl border border-white/5 ${className}`}>
      <div className="p-4 bg-white/5 text-text-secondary rounded-full mb-4">
        <Icon className="h-8 w-8 text-text-secondary/80" />
      </div>
      <h3 className="text-lg font-display font-semibold text-text-primary mb-2">
        {title}
      </h3>
      <p className="text-text-secondary text-sm max-w-md mb-6 leading-relaxed">
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
