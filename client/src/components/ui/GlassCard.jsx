import React from "react";
import { motion } from "framer-motion";

const GlassCard = ({ children, className = "", hoverEffect = true, onClick, ...props }) => {
  return (
    <motion.div
      onClick={onClick}
      className={`glass-panel rounded-2xl p-6 relative overflow-hidden transition-colors duration-300 ${
        hoverEffect ? "hover:border-primary/40 hover:shadow-[0_0_30px_rgba(37,99,255,0.15)] cursor-pointer" : ""
      } ${className}`}
      whileHover={hoverEffect ? { y: -6, scale: 1.03 } : {}}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      {...props}
    >
      {/* Subtle background glow highlight */}
      {hoverEffect && (
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      )}
      {children}
    </motion.div>
  );
};

export default GlassCard;
