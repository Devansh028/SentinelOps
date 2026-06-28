import React from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";

const SearchBar = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="w-full max-w-[700px] mx-auto px-6 mb-16"
    >
      <div className="relative glass-panel rounded-2xl flex items-center border border-white/5 hover:border-primary/30 focus-within:border-primary/40 focus-within:shadow-[0_0_25px_rgba(37,99,255,0.15)] transition-all duration-300 shadow-[0_10px_35px_rgba(0,0,0,0.5)]">
        <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-secondary/60">
          <Search className="h-5 w-5" />
        </span>
        <input
          type="text"
          placeholder="Search incidents, runbooks, integrations..."
          className="w-full bg-transparent pl-12 pr-20 py-4 text-sm text-text-primary placeholder-text-secondary/50 focus:outline-none"
        />
        <div className="absolute right-4 flex items-center gap-1 px-2 py-0.5 bg-white/5 border border-white/10 rounded-lg text-[10px] font-bold text-text-secondary/80 select-none">
          <span>⌘</span>
          <span>K</span>
        </div>
      </div>
    </motion.div>
  );
};

export default SearchBar;
