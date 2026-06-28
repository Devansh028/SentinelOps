import React from "react";

const PageHeader = ({ title, subtitle, action, className = "" }) => {
  return (
    <div className={`flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 ${className}`}>
      <div>
        <h1 className="text-2xl font-display font-bold text-text-primary tracking-tight mb-1">
          {title}
        </h1>
        {subtitle && (
          <p className="text-text-secondary text-sm font-normal">
            {subtitle}
          </p>
        )}
      </div>
      {action && (
        <div className="flex items-center gap-3">
          {action}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
