import React from "react";
import { Link } from "react-router-dom";
import { MessageSquare, ArrowLeft, Zap, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const ComingSoonPage = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center relative px-4 overflow-hidden select-none">
      {/* Background glow elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-primary/10 rounded-full blur-[90px] pointer-events-none -z-10" />

      {/* Decorative Floating Sparkles */}
      <div className="absolute top-1/4 left-1/3 text-primary/30 animate-pulse">
        <Sparkles className="h-5 w-5" />
      </div>
      <div className="absolute bottom-1/4 right-1/3 text-purple-500/20 animate-bounce duration-5000">
        <Zap className="h-6 w-6" />
      </div>

      <div className="max-w-md w-full text-center space-y-8 glass-panel p-8 md:p-12 rounded-3xl relative z-10">
        {/* Pulsing and spinning Discord / Message Icon Container */}
        <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-primary/15 rounded-3xl blur-md"
          />
          <div className="w-20 h-20 bg-gradient-to-tr from-primary/10 to-primary/25 border-2 border-primary/30 rounded-3xl flex items-center justify-center text-primary shadow-[0_0_40px_rgba(37,99,255,0.25)]">
            <MessageSquare className="h-10 w-10 text-primary" />
          </div>
        </div>

        {/* Text Details */}
        <div className="space-y-3">
          <span className="text-[10px] bg-primary/10 border border-primary/20 text-primary px-3 py-1 rounded-full font-bold uppercase tracking-widest inline-block shadow-[0_0_15px_rgba(37,99,255,0.1)]">
            Feature Request
          </span>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            Discord Integration
          </h1>
          <p className="text-sm text-text-secondary leading-relaxed">
            We are building a real-time incident alerting and chat synchronization system for Discord. Live chat channels, custom commands, and alert escalation bots are coming soon!
          </p>
        </div>

        {/* Progress indicator */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-[11px] font-bold text-text-secondary/70">
            <span>Development Progress</span>
            <span>85%</span>
          </div>
          <div className="w-full h-2 bg-white/[0.04] dark:bg-black/20 border border-border-custom rounded-full overflow-hidden relative">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "85%" }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-primary to-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
            />
          </div>
        </div>

        {/* Back Link */}
        <div className="pt-4 border-t border-border-custom">
          <Link to="/dashboard">
            <button className="inline-flex items-center gap-2 text-xs font-bold text-text-secondary hover:text-text-primary transition-colors cursor-pointer group">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Return to Dashboard
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonPage;
