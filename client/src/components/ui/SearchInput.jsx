import React from "react";
import { Search } from "lucide-react";

const SearchInput = ({ className = "", ...props }) => {
  return (
    <div className={`relative w-full ${className}`}>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary">
        <Search className="h-5 w-5" />
      </div>
      <input
        type="text"
        className="block w-full pl-10 pr-4 py-3 bg-surface/50 border border-white/5 focus:border-primary/50 text-text-primary placeholder-text-secondary/70 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary/20 backdrop-blur-md shadow-inner transition-all duration-300"
        {...props}
      />
    </div>
  );
};

export default SearchInput;
