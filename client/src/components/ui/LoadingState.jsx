import React from "react";
import { Loader2 } from "lucide-react";

const LoadingState = ({ message = "Loading dashboard data...", className = "" }) => {
  return (
    <div className={`flex flex-col items-center justify-center min-h-[300px] gap-3 ${className}`}>
      <Loader2 className="h-8 w-8 text-primary animate-spin glow-text-blue" />
      <span className="text-text-secondary text-sm font-medium tracking-wide">
        {message}
      </span>
    </div>
  );
};

export default LoadingState;
