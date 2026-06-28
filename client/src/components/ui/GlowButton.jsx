import React from "react";
import { motion } from "framer-motion";

const GlowButton = ({ children, className = "", ...props }) => {
  return (
    <motion.button
      whileHover={{ scale: 1.03, translateY: -1 }}
      whileTap={{ scale: 0.98 }}
      className={`px-5 py-2.5 bg-primary hover:bg-primary-hover text-text-primary font-semibold rounded-xl shadow-[0_0_15px_rgba(37,99,255,0.25)] hover:shadow-[0_0_25px_rgba(37,99,255,0.5)] transition-all duration-300 cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default GlowButton;
