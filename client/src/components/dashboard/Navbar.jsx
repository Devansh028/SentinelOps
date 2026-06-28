import React from "react";
import { Link } from "react-router-dom";
import GlowButton from "../ui/GlowButton";
import { Shield, Search, BookOpen, Activity, Disc, Terminal } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="h-[72px] w-full bg-background/60 backdrop-blur-md sticky top-0 border-b border-white/5 z-50 flex items-center">
      <div className="max-w-[1440px] mx-auto w-full px-6 flex items-center justify-between gap-4">
        
        {/* Left: SentinelOps Logo */}
        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
          <div className="w-9 h-9 bg-primary/15 rounded-xl flex items-center justify-center text-primary font-bold shadow-[0_0_15px_rgba(37,99,255,0.2)] group-hover:bg-primary/20 transition-all duration-300">
            <Shield className="h-5 w-5" />
          </div>
          <span className="font-display font-extrabold text-lg tracking-wide text-text-primary group-hover:text-primary transition-colors duration-300">
            SentinelOps
          </span>
        </Link>

        {/* Center: Search Bar */}
        <div className="relative w-full max-w-sm hidden md:block">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary/60">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search docs, guides, APIs..."
            className="w-full pl-9 pr-4 py-2 bg-surface/40 hover:bg-surface/60 focus:bg-surface/80 border border-white/5 focus:border-primary/30 rounded-xl text-xs text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-1 focus:ring-primary/10 transition-all duration-200"
          />
        </div>

        {/* Right: Links and CTA */}
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-5 text-sm font-semibold text-text-secondary">
            <a href="#docs" className="hover:text-text-primary transition-colors flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" />
              Docs
            </a>
            <a href="#status" className="hover:text-text-primary transition-colors flex items-center gap-1.5">
              <Activity className="h-4 w-4" />
              Status
            </a>
            <a href="#discord" className="hover:text-text-primary transition-colors flex items-center gap-1.5">
              <Disc className="h-4 w-4" />
              Discord
            </a>
            <a href="#github" className="hover:text-text-primary transition-colors flex items-center gap-1.5">
              <Terminal className="h-4 w-4" />
              GitHub
            </a>
          </div>
          
          <GlowButton className="text-xs px-4 py-2 font-bold">
            Get Started
          </GlowButton>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
