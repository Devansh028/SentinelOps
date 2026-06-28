import React from "react";

const SectionHeader = ({ title, description, action, className = "" }) => {
  return (
    <div className={`flex items-center justify-between mb-4 ${className}`}>
      <div>
        <h2 className="text-lg font-display font-semibold text-text-primary tracking-tight">
          {title}
        </h2>
        {description && (
          <p className="text-text-secondary text-xs mt-0.5">
            {description}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};

export default SectionHeader;
